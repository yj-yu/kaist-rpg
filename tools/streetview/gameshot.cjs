// usage: node gameshot.js recs.json outdir   (recs: index records with pano.game, pan, tilt, fov, file)
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const [,,rfile,outdir,place='dunsan-tanbang',gfx='high']=process.argv;
const recs=JSON.parse(fs.readFileSync(rfile));fs.mkdirSync(outdir,{recursive:true});
(async()=>{
 const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const p=await b.newPage({viewport:{width:1280,height:720}});
 p.on('pageerror',e=>console.log('pageerror',e.message.slice(0,200)));
 await p.addInitScript(()=>{localStorage.setItem("kaist.worldLetter.v1","1");});
 await p.goto(`http://localhost:8090/?gfx=${gfx}&play=off&avatar=classic`,{waitUntil:'commit'});
 await p.waitForFunction(()=>window.__g?.daejeon,null,{timeout:180000});
 await p.waitForTimeout(3000);
 for(const r of recs){
  const [x,z]=r.pano.game;
  const fo=path.join(outdir,path.basename(r.file).replace('.jpg','_game.jpg'));if(fs.existsSync(fo))continue;
  const ok=await p.evaluate(async ({x,z,pan,tilt,fov,fovAxis})=>{
    const K=window.__g,T=K.T;
    for(let k=0;k<40&&!(await K.daejeon.prepare(x,z));k++)await new Promise(r=>setTimeout(r,500));
    K.player.pos.x=x;K.player.pos.z=z;
    let last=-1,stable=0;
    for(let i=0;i<400&&stable<15;i++){await new Promise(r=>requestAnimationFrame(r));const n=K.daejeon.active.size;stable=n===last?stable+1:0;last=n;}
    const y=K.hAt(x,z)+2.5;
    const W=innerWidth,H=innerHeight;
    const vf=fovAxis==="vertical"?fov:2*Math.atan(Math.tan(fov*Math.PI/360)*H/W)*180/Math.PI;
    const cam=new T.PerspectiveCamera(vf,W/H,0.3,3000);
    cam.position.set(x,y,z);
    const h=pan*Math.PI/180,t=tilt*Math.PI/180;
    cam.lookAt(x+Math.sin(h)*Math.cos(t)*10,y+Math.sin(t)*10,z-Math.cos(h)*Math.cos(t)*10);
    K.player.mesh&&(K.player.mesh.visible=false);
    K.renderer.render(K.scene,cam);
    window.__shot=K.renderer.domElement.toDataURL('image/jpeg',0.8);
    return true;
  },{x,z,pan:r.pan,tilt:r.tilt,fov:r.fov,fovAxis:r.fovAxis});
  const data=await p.evaluate(()=>window.__shot.split(',')[1]);
  const f=path.join(outdir,path.basename(r.file).replace('.jpg','_game.jpg'));
  fs.writeFileSync(f,Buffer.from(data,'base64'));console.log('shot',f);
 }
 await b.close();
})();
