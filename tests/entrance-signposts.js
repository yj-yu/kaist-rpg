// node tests/run.js tests/entrance-signposts.js
const assert=require("node:assert/strict");

module.exports=async({browser,base})=>{
  for(const touch of [false,true]){
    const viewport=touch?{width:390,height:780}:{width:900,height:640};
    const page=await browser.newPage({viewport,hasTouch:touch,isMobile:touch});
    try{
      await page.addInitScript(()=>{
        localStorage.setItem("kaist.worldLetter.v1","1");
        const raf=window.requestAnimationFrame.bind(window);
        window.requestAnimationFrame=cb=>{
          if(cb.name==="frame"){window.signFrame=cb;return 0;}
          return raf(cb);
        };
        const fill=CanvasRenderingContext2D.prototype.fillText,labels=new WeakMap();
        window.signLabels=labels;
        CanvasRenderingContext2D.prototype.fillText=function(value,x,y,...rest){
          if(this.canvas.width===1024 && this.canvas.height===1024 && /^\d+m$/.test(value)){
            if(!labels.has(this.canvas))labels.set(this.canvas,[]);
            labels.get(this.canvas)[Math.floor(y/48)*4+Math.floor(x/256)]=value;
          }
          return fill.call(this,value,x,y,...rest);
        };
      });
      await page.goto(base+"?gfx="+(touch?"low":"medium"),{waitUntil:"commit"});
      await page.waitForFunction(()=>window.__g?.signposts && __g.wayfinding,null,{timeout:120000});
      // Read the actual atlas-mapped panel vertices. Their mean is the centre of
      // the two printed faces, 0.62 m along the sign arm from its pole.
      const report=await page.evaluate(()=>{
        const K=__g;K.closeCard();K.renderer.render=()=>{};
        const mesh=K.scene.getObjectByName("campus-signposts");
        const {position,uv}=mesh.geometry.attributes,cells=[];
        for(let i=0;i<uv.count;i++){
          const row=Math.floor((1-uv.getY(i))*1024/48);
          if(row>=21)continue;
          const index=row*4+Math.floor(uv.getX(i)*4);
          const cell=cells[index]||={x:0,z:0,n:0};
          cell.x+=position.getX(i);cell.z+=position.getZ(i);cell.n++;
        }
        const distances=window.signLabels.get(mesh.material.map.image);
        let cell=0,checked=0,maxError=0,badDistances=0,example;
        for(const post of K.signposts.posts)for(const code of post.to){
          const face=cells[cell++];
          const room=K.interiors.entries.find(e=>e.building.d===code);
          if(!room)continue;
          const u=room.openings[0].x,dx=room.x+room.nz*u-post.x,dz=room.z-room.nx*u-post.z;
          if(distances[cell-1]!==Math.round(Math.hypot(dx,dz)/10)*10+"m")badDistances++;
          const angle=Math.atan2(face.z/face.n-post.z,face.x/face.n-post.x);
          const delta=angle-Math.atan2(dz,dx);
          const error=Math.abs(Math.atan2(Math.sin(delta),Math.cos(delta)))*180/Math.PI;
          const B=K.buildings.find(B=>B.b===room.building);
          const centerAngle=Math.atan2(B.c[1]-post.z,B.c[0]-post.x);
          const correction=Math.abs(Math.atan2(Math.sin(centerAngle-angle),Math.cos(centerAngle-angle)))*180/Math.PI;
          checked++;maxError=Math.max(maxError,error);
          if(!example || correction>example.correction)example={code,correction,x:dx+post.x,z:dz+post.z};
        }
        return {checked,maxError,badDistances,example,count:K.signposts.posts.length,cells:cell,atlas:[mesh.material.map.image.width,mesh.material.map.image.height]};
      });
      console.log(touch?"touch":"desktop",report);
      assert.equal(report.badDistances,0);assert(report.checked>0);assert(report.maxError<.02,"a sign points away from the marked door");
      assert(report.example.correction>5);assert(report.count<=28 && report.cells<=84);
      assert.deepEqual(report.atlas,[1024,1024]);
      const click=async locator=>touch?locator.tap():locator.click();
      await click(page.locator("#hx-map"));await click(page.locator("#gk-map-interiors"));
      await page.locator("#gk-map-search").fill(report.example.code);
      const item=page.locator("#gk-map-results button").filter({hasText:new RegExp("\\b"+report.example.code+"\\b")}).first();
      await click(item);await click(page.locator("#gk-guide-start"));
      const point=await page.evaluate(()=>__g.wayfinding.current().point);
      assert(Math.hypot(point[0]-report.example.x,point[1]-report.example.z)<.03);
      // Approach the signposted doorway with the normal keyboard or touch stick.
      await page.evaluate(async({code,x,z})=>{
        const K=__g,P=K.player,e=K.interiors.entries.find(e=>e.building.d===code);
        if(!await K.interiors.load(e))throw Error("Room load failed");
        const px=x+1.2*e.nx,pz=z+1.2*e.nz;
        P.pos.set(px,K.walkHeightAt(px,pz),pz);P.cam.yaw=Math.atan2(e.nx,e.nz);
        let now=performance.now();
        window.walkToSignDoor=()=>{
          for(let i=0;i<26;i++)window.signFrame(now=Math.max(now+1000/60,performance.now()));
          return K.interiors.roomAt(P.pos.x,P.pos.z)?.building.d;
        };
      },report.example);
      let arrived;
      if(touch){
        const cdp=await page.context().newCDPSession(page),box=await page.locator("#stick").boundingBox();
        await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:box.x+box.width/2,y:box.y+4}]});
        arrived=await page.evaluate(()=>walkToSignDoor());
        await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
      }else{
        await page.keyboard.down("w");arrived=await page.evaluate(()=>walkToSignDoor());await page.keyboard.up("w");
      }
      assert.equal(arrived,report.example.code,"the marked door admits the player");
    }finally{await page.close();}
  }
};
