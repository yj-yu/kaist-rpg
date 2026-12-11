const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

module.exports = async ({browser,base,out}) => {
  const page=await browser.newPage({viewport:{width:700,height:420}});
  try {
    await page.addInitScript(()=>{
      localStorage.setItem("kaist.worldLetter.v1","1");
      // Record atlas labels, then identify the actual rendered quads through their UVs.
      window.streetSignCells=new WeakMap();
      const fill=CanvasRenderingContext2D.prototype.fillText;
      CanvasRenderingContext2D.prototype.fillText=function(text,x,y,...args){
        if(this.fillStyle==="#f6f4e2"){
          if(!window.streetSignCells.has(this.canvas))window.streetSignCells.set(this.canvas,new Map());
          window.streetSignCells.get(this.canvas).set(Math.round(2*x)+","+Math.round(2*y),String(text));
        }
        return fill.call(this,text,x,y,...args);
      };
    });
    await page.goto(base+"?gfx=low&area=eoeunroad",{waitUntil:"commit"});
    await page.waitForFunction(()=>window.__g?.scene.getObjectByName("district-signs"),null,{timeout:120000});
    const measured=await page.evaluate(()=>{
      const K=window.__g, boards=[];
      K.scene.traverse(mesh=>{
        if(mesh.name!=="district-signs")return;
        const atlas=mesh.material.map.image, cells=window.streetSignCells.get(atlas);
        if(!cells)return;
        const p=mesh.geometry.attributes.position, uv=mesh.geometry.attributes.uv;
        for(let i=0;i<p.count;i+=4){
          const u=Math.round((uv.getX(i)+uv.getX(i+2))*atlas.width);
          const v=Math.round((2-uv.getY(i)-uv.getY(i+2))*atlas.height);
          const name=cells.get(u+","+v);
          if(name) boards.push({name,x:(p.getX(i)+p.getX(i+2))/2,y:(p.getY(i)+p.getY(i+2))/2,
            z:(p.getZ(i)+p.getZ(i+2))/2,dx:p.getX(i+1)-p.getX(i),dz:p.getZ(i+1)-p.getZ(i)});
        }
      });
      const intersections=K.D.districtSigns.filter(([, ,names])=>names.length===3);
      const verified=intersections.map(([x,z,names])=>names.map(name=>{
        const faces=boards.filter(b=>b.name===name&&Math.hypot(b.x-x,b.z-z)<=16.1);
        if(faces.length!==2) throw Error(name+" at "+x+","+z+" / faces "+faces.length);
        const [a,b]=faces,length=Math.hypot(a.dx,a.dz);
        const alignments=[];
        for(const r of K.D.r.filter(r=>r.n===name&&!r.tu)){
          for(let i=0;i<r.p.length;i++){
            const p=r.p[i];
            if(Math.hypot(p[0]-x,p[1]-z)>.2)continue;
            for(const q of [r.p[i-1],r.p[i+1]]){
              if(!q)continue;
              const dx=q[0]-p[0],dz=q[1]-p[1];
              alignments.push(Math.abs(dx*a.dx+dz*a.dz)/(Math.hypot(dx,dz)*length));
            }
          }
        }
        return {name,alignment:Math.max(...alignments),frontBack:a.dx*b.dx+a.dz*b.dz,
          x:(a.x+b.x)/2,z:(a.z+b.z)/2,dx:a.dx/length,dz:a.dz/length,width:length};
      }));
      const board=boards.find(b=>b.name==="어은로58번길"&&Math.hypot(b.x+400.2,b.z-744.8)<16.1);
      const camera=K.camera.clone(),len=Math.hypot(board.dx,board.dz);
      const x=board.x+board.dz/len*4,z=board.z-board.dx/len*4;
      camera.position.set(x,K.hAt(x,z)+1.6,z);
      camera.lookAt(board.x,board.y+.2,board.z);
      K.renderer.render(K.scene,camera);
      return {verified,boards:boards.length/2,shot:K.renderer.domElement.toDataURL("image/png")};
    });
    assert.equal(measured.verified.length,5);
    for(const intersection of measured.verified){
      assert.equal(intersection.length,3);
      // The three road axes intersect at the pole. Its body must end at the board margin.
      const [a]=intersection;
      const cross=(ax,az,bx,bz)=>ax*bz-az*bx;
      const other=intersection.find(b=>Math.abs(cross(a.dx,a.dz,b.dx,b.dz))>.2);
      assert.ok(other);
      const t=cross(other.x-a.x,other.z-a.z,other.dx,other.dz)/cross(a.dx,a.dz,other.dx,other.dz);
      const poleX=a.x+t*a.dx,poleZ=a.z+t*a.dz;
      for(const b of intersection){
        const edgeGap=Math.hypot(b.x-poleX,b.z-poleZ)-b.width/2;
        assert.ok(edgeGap>.04 && edgeGap<.06,b.name+" pole intrudes on lettering or detached");
        assert.ok(b.alignment>.99,b.name+" axis departs from mapped street");
        assert.ok(b.frontBack<0,b.name+" reverse face");
      }
    }
    console.log("Mapped signboards rendered:",measured.boards,"verified both faces and road axes at five three-name junctions");
    if(out)fs.writeFileSync(path.join(out,"eoeun-street-signs.png"),Buffer.from(measured.shot.split(",")[1],"base64"));
  }finally{await page.close();}
};
