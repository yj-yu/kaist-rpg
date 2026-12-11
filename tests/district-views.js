// 지정한 시점에서 게임 화면을 찍는다(건물 대조용). VIEWS=views.json node tests/run.js tests/district-views.js <출력폴더>
// views.json: [{"name":"..","x":0,"z":0,"tx":0,"tz":0,"eye":1.6,"look":3,"fov":65,"figure":[x,z]}]
const fs=require("node:fs");
module.exports=async ({browser,base,out})=>{
  const views=JSON.parse(fs.readFileSync(process.env.VIEWS,"utf8"));
  const page=await browser.newPage({viewport:{width:Number(process.env.W||960),height:Number(process.env.H||600)}});
  const errors=[];page.on("pageerror",e=>errors.push(e.message));
  await page.addInitScript(()=>localStorage.setItem("kaist.worldLetter.v1","1"));
  await page.route("https://api.open-meteo.com/**",r=>r.fulfill({json:{current:{weather_code:0,temperature_2m:12}}}));
  await page.goto(base+"?gfx="+(process.env.GFX||"high")+"&area="+(process.env.AREA||"gung")+"&play=off&server=off",{waitUntil:"commit"});
  await page.waitForFunction(()=>window.__g?.districtMeshes,null,{timeout:180000});
  await page.evaluate(async()=>{await __g.ground.userData.ready;await __g.districtSurfaceReady;});
  // {"osm":"id","dirs":["N","E","S","W","top"],"dist":28}이면 건물 둘레에서 자동으로 시점을 만든다.
  const expanded=[];
  for(const v of views){
    if(!v.osm){expanded.push(v);continue;}
    const auto=await page.evaluate(v=>{
      const k=__g,B=k.buildings.find(o=>String(o.b.osm)===String(v.osm));
      if(!B)return [];
      const [cx,cz]=B.c,r=Math.max(B.box[2]-B.box[0],B.box[3]-B.box[1])/2,d=v.dist||Math.max(22,r*1.6+10);
      const h=Math.max(4,(B.top-B.y0)*.45),dir={N:[0,-1],S:[0,1],E:[1,0],W:[-1,0]};
      const views=[];
      for(const name of v.dirs||["N","E","S","W","top"]){
        if(name==="top"){views.push({name:v.name+"-top",x:cx+d*.7,z:cz+d*.7,y:k.hAt(cx,cz)+d*1.2+B.top-B.y0,tx:cx,tz:cz,ty:k.hAt(cx,cz)+h*.5,fov:55});continue;}
        const [dx,dz]=dir[name];let s=d;
        while(s>6 && k.buildingAt(cx+dx*s,cz+dz*s))s-=2; // 다른 건물 안에 서지 않게
        views.push({name:v.name+"-"+name,x:cx+dx*s,z:cz+dz*s,tx:cx,tz:cz,eye:1.6,look:h,figure:[cx+dx*(s*.5),cz+dz*(s*.5)],fov:v.fov||65});
      }
      return views;
    },v);
    expanded.push(...auto);
  }
  views.length=0;views.push(...expanded);
  for(const v of views){
    const jpg=await page.evaluate(async v=>{
      const k=__g,r=k.renderer,c=k.camera,T=k.T;k.frameHooks.length=0;
      k.scene.background.set("#c6d8e3");k.scene.fog.color.copy(k.scene.background);
      k.scene.children.find(o=>o.isAmbientLight).intensity=.45;r.toneMappingExposure=1.05;
      k.hemi.intensity=1.2;k.sun.intensity=2.1;k.followShadow(v.x,v.z);
      let fig=null;
      if(v.figure){ // 1.75m 사람 크기 기준
        const [fx,fz]=v.figure,g=new T.Group(),m=new T.MeshStandardMaterial({color:"#d33"});
        const body=new T.Mesh(new T.CylinderGeometry(.2,.2,1.5,10),m);body.position.y=.75;
        const head=new T.Mesh(new T.SphereGeometry(.125,12,8),m);head.position.y=1.625;
        g.add(body,head);g.position.set(fx,(k.walkHeightAt?.(fx,fz)??k.hAt(fx,fz)),fz);k.scene.add(g);fig=g;
      }
      if(k.player?.mesh)k.player.mesh.visible=false;
      c.fov=v.fov||65;c.updateProjectionMatrix();
      const y=v.y??(k.hAt(v.x,v.z)+(v.eye??1.6));
      c.position.set(v.x,y,v.z);c.lookAt(v.tx,v.ty??(v.tyRel!=null?k.hAt(v.x,v.z)+v.tyRel:k.hAt(v.tx,v.tz)+(v.look??3)),v.tz);
      for(let i=0;i<3;i++){k.streamTick?.();await new Promise(r=>requestAnimationFrame(r));}
      c.position.set(v.x,y,v.z);c.lookAt(v.tx,v.ty??(v.tyRel!=null?k.hAt(v.x,v.z)+v.tyRel:k.hAt(v.tx,v.tz)+(v.look??3)),v.tz);
      r.render(k.scene,c);const d=r.domElement.toDataURL("image/jpeg",.86).split(",")[1];
      if(fig)k.scene.remove(fig);return d;
    },v);
    fs.writeFileSync(out+"/"+v.name+".jpg",Buffer.from(jpg,"base64"));
  }
  if(errors.length)console.log("page errors",errors.slice(0,5));
  await page.close();
};
