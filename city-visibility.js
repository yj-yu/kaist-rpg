// Static draw spans adapted from Tokyo Platform src/visibility.ts.
// Copyright (c) 2026 norio. MIT notice in TOKYO-PLATFORM-LICENSE.txt.
// No extra mesh, material or draw per strip. The CPU and shadows retain the full geometry.
(() => {
  "use strict";
  const enabled=new URLSearchParams(location.search).get("ranges")!=="off";
  function partition(T,mesh,trim) {
    const g=mesh.geometry,p=g.attributes.position,src=g.index?.array,count=src?.length||p.count;
    // An existing finite range belongs to its source layer and may have its own LOD.
    if(count<3000 || g.drawRange.count!==Infinity || mesh.isInstancedMesh || g.groups.length || mesh.material.transparent)return;
    if(!g.boundingBox)g.computeBoundingBox();
    const box=g.boundingBox;
    const axis=box.max.x-box.min.x>box.max.z-box.min.z?"x":"z";
    const lo=box.min[axis],width=box.max[axis]-lo;
    if(!(width>0))return;
    const rows=Math.min(16,Math.max(2,Math.ceil(width/45)));
    const point=p.array,component=axis==="x"?0:2;
    const tags=new Uint8Array(count/3),offset=new Uint32Array(rows*2+1);
    const k=rows/(3*width);
    let cursor=0;
    for(let i=0;i<count;i+=3){
      const a=src?src[i]:i,b=src?src[i+1]:i+1,c=src?src[i+2]:i+2;
      const mean=point[a*3+component]+point[b*3+component]+point[c*3+component]-3*lo;
      let row=Math.max(0,Math.min(rows-1,Math.floor(mean*k)));
      if(trim){
        while(cursor<trim.length && i>=trim[cursor+1])cursor+=2;
        if(cursor<trim.length && i>=trim[cursor])row+=rows;
      }
      tags[i/3]=row;
      offset[row+1]+=3;
    }
    for(let i=1;i<offset.length;i++)offset[i]+=offset[i-1];
    const head=offset.slice(),indices=p.count>65534 ? new Uint32Array(count) : new Uint16Array(count);
    for(let i=0;i<count;i+=3){
      const tag=tags[i/3],j=head[tag];
      indices[j]=src?src[i]:i;
      indices[j+1]=src?src[i+1]:i+1;
      indices[j+2]=src?src[i+2]:i+2;
      head[tag]+=3;
    }
    const v=new T.Vector3(),spans=[];
    let coarse=0;
    for(let i=0;i<rows*2;i++){
      const start=offset[i],end=offset[i+1];
      if(start===end)continue;
      const bound=new T.Box3();
      for(let j=start;j<end;j++)bound.expandByPoint(v.fromBufferAttribute(p,indices[j]));
      // Bounds use the full vertices, so a long beam crossing a strip still draws.
      spans.push({box:bound.expandByScalar(.04),start,end});
      if(i<rows)coarse++;
    }
    if(spans.length<2)return;
    g.setIndex(new T.BufferAttribute(indices,1));
    const frustum=new T.Frustum(),clip=new T.Matrix4(),local=new T.Vector3();
    const before=mesh.onBeforeRender,after=mesh.onAfterRender;
    mesh.onBeforeRender=function(renderer,scene,camera){
      before.apply(this,arguments);
      clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(this.matrixWorld);
      frustum.setFromProjectionMatrix(clip,T.WebGLCoordinateSystem,camera.reversedDepth);
      let first=0,last=spans.length-1;
      if(coarse<spans.length && camera.isPerspectiveCamera){
        local.setFromMatrixPosition(camera.matrixWorld).applyMatrix4(clip.copy(this.matrixWorld).invert());
        const pixels=renderer.domElement.height*camera.projectionMatrix.elements[5]*.5;
        if(box.distanceToPoint(local)>Math.max(700,pixels))last=coarse-1;
      }
      while(first<=last && !frustum.intersectsBox(spans[first].box))first++;
      while(last>first && !frustum.intersectsBox(spans[last].box))last--;
      if(first===0 && last===spans.length-1)return;
      if(first>last){g.setDrawRange(0,0);return;}
      g.setDrawRange(spans[first].start,spans[last].end-spans[first].start);
    };
    mesh.onAfterRender=function(){
      g.setDrawRange(0,Infinity);
      after.apply(this,arguments);
    };
  }
  if(enabled)window.KaistDrawRanges=partition;
})();
