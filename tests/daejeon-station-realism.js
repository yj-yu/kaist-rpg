const assert = require("node:assert/strict");
const station = require("../content/daejeon/tiles/13_8.json").b.find(b=>b.id==="kr:80:273:229");

module.exports = async ({browser,base,out})=>{
  function coordinate(p) {
    return [(p.lon-127.361)*111320*Math.cos(36.37*Math.PI/180),(36.37-p.lat)*110574];
  }
  const [westX,westZ]=coordinate({lat:36.331935,lon:127.432731});
  const mark={x:westX,z:westZ,pan:63};
  for (const version of ["before","after"]) {
    const page=await browser.newPage({viewport:{width:1200,height:800}});
    try {
      await page.addInitScript(({version,mark})=>{
        localStorage.setItem("kaist.pos",JSON.stringify({...mark,yaw:mark.pan*Math.PI/180-Math.PI,t:Date.now()}));
        localStorage.setItem("kaist.worldLetter.v1","1");
        if (version==="before") Object.defineProperty(window,"KaistDaejeonRealism",{get:()=>undefined,set:()=>{}});
      },{version,mark});
      await page.goto(base+"?gfx=mid&server=off");
      await page.waitForFunction(()=>window.__g?.daejeon?.prepare && __g.player?.pos,null,{timeout:90000});
      const record=await page.evaluate(async ({mark,id})=>{
        const K=__g;
        K.player.pos.x=mark.x;
        K.player.pos.z=mark.z;
        const ready=await K.daejeon.prepare(mark.x,mark.z);
        const tile=K.daejeon.active.get("13_8");
        const building=tile?.buildings.buildings.find(({i})=>i===id);
        const board=tile?.storefronts.find(({sign})=>sign.id==="realism:daejeon-station-west");
        return {ready,building:!!building,sign:board?.sign.name,normal:board?.sign.n,
          boardHeight:board && board.y-building.grade};
      },{mark,id:station.id});
      assert.ok(record.ready && record.building,version+" station tile");
      if (version==="after") {
        assert.equal(record.sign,"대전역");
        assert.ok(record.normal[0]<-.9 && record.normal[1]>.35);
        assert.ok(record.boardHeight>10 && record.boardHeight<11);
      } else assert.equal(record.sign,undefined);

      if(await page.locator("#c-close").isVisible())await page.locator("#c-close").click();
      await page.waitForTimeout(800);
      const [cx,cz]=station.c;
      const views=[["street",mark.x,mark.z,1.75,mark.pan]];
      if (version==="after") views.push(
        ["west",cx-114,cz,4],["east",cx+112,cz,4],
        ["north",cx,cz-122,6],["south",cx,cz+122,6],["roof",cx,cz+1,180],["scale",mark.x+8,mark.z-4,1.75,mark.pan]);
      for (const [name,x,z,lift,heading] of views) {
        await page.evaluate(({name,x,z,lift,heading,cx,cz})=>{
          const K=__g,T=K.T,y=K.hAt(x,z)+lift;
          document.getElementById("hud").style.visibility="hidden";
          K.frameHooks.splice(0);
          K.camera.position.set(x,y,z);
          if (heading!==undefined) {
            const bearing=heading*Math.PI/180;
            K.camera.lookAt(x+Math.sin(bearing)*100,y,z-Math.cos(bearing)*100);
          } else K.camera.lookAt(cx,K.hAt(cx,cz)+6,cz);
          if (name==="scale") {
            const [px,pz]=[x+Math.sin(heading*Math.PI/180)*4,z-Math.cos(heading*Math.PI/180)*4];
            const person=new T.Group(), material=new T.MeshBasicMaterial({color:0xe29f55});
            const pieces=[[.16,.77,.19, .105,.385],[.16,.77,.19,-.105,.385],
              [.41,.55,.23,0,1.045],[.14,.49,.17,.275,1.04],[.14,.49,.17,-.275,1.04]];
            for (const [w,h,d,side,height] of pieces) {
              const part=new T.Mesh(new T.BoxGeometry(w,h,d),material);
              part.position.set(side,height,0);
              person.add(part);
            }
            const head=new T.Mesh(new T.SphereGeometry(.17,12,8),material);
            head.position.y=1.58;
            person.add(head);
            person.rotation.y=heading*Math.PI/180;
            person.position.set(px,K.hAt(px,pz),pz);
            K.scene.add(person);
            const box=new T.Box3().setFromObject(person);
            if(Math.abs(box.max.y-box.min.y-1.75)>.005)throw Error("Scale figure is not 1.75 m");
          }
        },{name,x,z,lift,heading,cx,cz});
        await page.waitForTimeout(180);
        await page.screenshot({path:out+"/"+version+"-"+name+".png"});
      }
    } finally {await page.close();}
  }
  const district=await browser.newPage({viewport:{width:1200,height:800}});
  try {
    await district.goto(base+"?city=daejeon-station&gfx=mid&server=off");
    await district.waitForFunction(()=>window.__g?.cityWalk?.stream,null,{timeout:90000});
    await district.evaluate(async ({x,z})=>{
      const K=__g;
      K.player.pos.x=x;
      K.player.pos.z=z;
      K.cityWalk.stream.update(x,z);
      await K.cityWalk.stream.whenIdle();
    },mark);
    await district.waitForFunction(()=>{
      const K=__g;
      return K.scene.getObjectsByProperty("name","daejeon-building-facades").some(mesh=>
        mesh.parent?.parent?.name.startsWith("daejeon-80,273-")) &&
        K.scene.getObjectsByProperty("name","daejeon-street-signs").some(mesh=>
          mesh.userData.names.includes("대전역"));
    },null,{timeout:20000});
  } finally {await district.close();}
};
