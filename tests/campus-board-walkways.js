// Verify the actual painted, world-space campus map board on desktop and touch.
const assert=require("node:assert/strict");
module.exports=async({browser,base})=>{
  for(const touch of [false,true]){
    const page=await browser.newPage({viewport:touch?{width:390,height:780}:{width:900,height:600},hasTouch:touch,isMobile:touch});
    try{
      await page.addInitScript(()=>{
        localStorage.setItem("kaist.worldLetter.v1","1");
        // Keep the real scene and inputs; the assertions inspect the board texture and mesh directly.
        const raf=window.requestAnimationFrame.bind(window);
        window.requestAnimationFrame=cb=>{
          if(cb.name==="frame"){window.boardFrame=cb;return 0;}
          return raf(cb);
        };
        const C=CanvasRenderingContext2D.prototype;
        const traces=window.boardRoads=new WeakMap(),paths=new WeakMap();
        const labels=window.boardLabels=new WeakMap();
        const fill=C.fillText,move=C.moveTo,line=C.lineTo,stroke=C.stroke;
        C.fillText=function(value,...args){
          if(value==="KAIST 캠퍼스 안내도" || value==="KAIST Campus Map"){
            traces.set(this.canvas,[]);labels.set(this.canvas,new Set());
          }
          labels.get(this.canvas)?.add(value);
          return fill.call(this,value,...args);
        };
        C.moveTo=function(x,y){if(traces.has(this.canvas))paths.set(this,[[x,y]]);return move.call(this,x,y);};
        C.lineTo=function(x,y){paths.get(this)?.push([x,y]);return line.call(this,x,y);};
        C.stroke=function(...args){
          const p=paths.get(this);
          if(p?.length>1 && ["#ffffff","#f3e6c8"].includes(this.strokeStyle)){
            traces.get(this.canvas).push(p);
          }
          return stroke.apply(this,args);
        };
      });
      await page.goto(base+"?gfx="+(touch?"low":"medium")+"&play=off",{waitUntil:"commit"});
      await page.waitForFunction(()=>window.__g?.player && window.boardFrame,null,{timeout:120000});
      await page.evaluate(()=>{
        __g.renderer.render=()=>{};
        const now=performance.now();window.boardFrame(now);window.boardFrame(now+20);window.boardFrame(now+40);
      });
      const report=await page.evaluate(()=>{
        const K=__g;K.closeCard();K.renderer.render=()=>{};
        const mesh=K.scene.getObjectByName("campus-map-boards"),cv=mesh.material.map.image;
        const ctx=cv.getContext("2d"),pixels=ctx.getImageData(0,0,1024,1024).data;
        const ring=K.D.campus[0],xs=ring.map(p=>p[0]),zs=ring.map(p=>p[1]);
        const w=Math.max(...xs)-Math.min(...xs)+60,h=Math.max(...zs)-Math.min(...zs)+60;
        const s=Math.min(992/w,936/h),left=Math.min(...xs)-30,top=Math.min(...zs)-30;
        const project=([x,z])=>[16+(992-w*s)/2+(x-left)*s,72+(936-h*s)/2+(z-top)*s];
        const holes=[];
        for(const B of K.buildings.filter(b=>b.b.in)){
          for(const hole of B.holes){
            const shape=new Path2D(),points=hole.map(project);
            points.forEach(([x,y],i)=>shape[i?"lineTo":"moveTo"](x,y));shape.closePath();
            let outdoor=0,samples=0;
            const min=Math.floor(Math.min(...points.map(p=>p[0]))),max=Math.ceil(Math.max(...points.map(p=>p[0])));
            const first=Math.floor(Math.min(...points.map(p=>p[1]))),last=Math.ceil(Math.max(...points.map(p=>p[1])));
            for(let y=first;y<last;y++)for(let x=min;x<max;x++){
              if(!ctx.isPointInPath(shape,x+.5,y+.5))continue;
              const i=(x+y*1024)*4,r=pixels[i],g=pixels[i+1],b=pixels[i+2];samples++;
              // Exact colours of outdoor ground, planting and pedestrian paths.
              if((r===219 && g===232 && b===207) || (r===196 && g===221 && b===176) ||
                (r===243 && g===230 && b===200) || (r===238 && g===241 && b===230))outdoor++;
            }
            if(samples>=4)holes.push({code:B.b.d||B.b.n,samples,outdoor});
          }
        }
        const key=points=>points.map(([x,y])=>x.toFixed(2)+","+y.toFixed(2)).join(";");
        const painted=new Set(window.boardRoads.get(cv).map(key));
        const tunnels=K.D.r.filter(r=>r.tu && r.p.length>1 && r.t!=="waterway" && r.t!=="corridor");
        const shown=tunnels.filter(r=>painted.has(key(r.p.map(project))));
        const next=window.boardFrame;
        let now=performance.now();
        const board=K.mapBoards.sites.find(b=>[1,1.5,2,2.5,3,3.5,4].every(d=>{
          const x=b.x+Math.sin(b.yaw)*d,z=b.z+Math.cos(b.yaw)*d;
          return !K.player.blocked(x,z) && !K.vehicles.occupiedAt(x,z);
        }));
        if(!board)throw Error("Expected a board beside a walkable approach");
        const dx=Math.sin(board.yaw),dz=Math.cos(board.yaw),startX=board.x+4*dx,startZ=board.z+4*dz;
        K.player.pos.set(startX,K.walkHeightAt(startX,startZ),startZ);K.player.cam.yaw=board.yaw;
        window.walkToBoard=()=>{
          for(let i=0;i<10;i++)next(now=Math.max(performance.now(),now+1000/60));
          const p=K.player.pos,aim=new K.T.Vector3(board.x,window.KaistProps.ground(K,board.x,board.z)+1.75,board.z);
          const eye=new K.T.Vector3(p.x,p.y+1.65,p.z),ray=new K.T.Raycaster(eye,aim.sub(eye).normalize(),0,5);
          mesh.updateMatrixWorld();
          return {travel:Math.hypot(p.x-startX,p.z-startZ),visible:ray.intersectObject(mesh,false).length>0};
        };
        return {holes,labeled:holes.every(h=>window.boardLabels.get(cv).has(h.code)),paintedTunnels:shown.length,sourceTunnels:tunnels.length,sites:K.mapBoards.sites.length,
          atlas:[cv.width,cv.height],meshes:K.scene.children.filter(m=>m.name==="campus-map-boards").length};
      });
      console.log(touch?"touch boards":"desktop boards",report);
      assert(report.holes.some(h=>h.samples>50));assert(report.holes.filter(h=>h.samples>50).every(h=>h.outdoor>h.samples*.5));
      assert(report.sourceTunnels>0);assert.equal(report.paintedTunnels,0);
      assert(report.labeled,"codes stay legible beside the courtyards");
      let approach;
      if(touch){
        const cdp=await page.context().newCDPSession(page),box=await page.locator("#stick").boundingBox();
        await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:box.x+box.width/2,y:box.y+4}]});
        approach=await page.evaluate(()=>walkToBoard());
        await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
      }else{
        await page.keyboard.down("w");approach=await page.evaluate(()=>walkToBoard());await page.keyboard.up("w");
      }
      assert(approach.visible && approach.travel>.4);
      assert(report.sites>0);assert.equal(report.meshes,1);assert.deepEqual(report.atlas,[1024,1024]);
    }finally{await page.close();}
  }
};
