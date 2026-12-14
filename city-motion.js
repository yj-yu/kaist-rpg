// Walking response adapted from Tokyo Platform src/walk.ts, (c) 2026 norio.
// MIT notice in TOKYO-PLATFORM-LICENSE.txt. World units are metres and seconds.
// Building outlines, collision exceptions, doors and terrain remain game-owned.
(() => {
  "use strict";
  const radius=.248;
  const ring=Array.from({length:8},(_,i)=>[Math.cos(i*Math.PI/4),Math.sin(i*Math.PI/4)]);
  const clamp=(v,a,b)=>Math.max(a,Math.min(v,b));
  const approach=(a,b,rate,dt)=>a+(b-a)*(-Math.expm1(-rate*dt));
  function stride(){
    let vx=0,vz=0,cycle=0,weight=0;
    return {
      reset(){vx=vz=cycle=weight=0;},
      stop(){vx=vz=0;},
      advance(x,z,dt){
        // Integrate the exponential over the interval, including short key taps.
        const rate=x||z?10:14;
        const ax=approach(vx,x,rate,dt),az=approach(vz,z,rate,dt);
        const dx=x*dt+(vx-ax)/rate,dz=z*dt+(vz-az)/rate;
        vx=ax;vz=az;
        if(!x && !z && vx*vx+vz*vz<.0001)vx=vz=0;
        return [dx,dz];
      },
      pose(distance,dt){
        const speed=distance/Math.max(.0001,dt);
        const step=.632+.086*speed;
        cycle=(cycle+distance*Math.PI/step)%(2*Math.PI);
        weight=approach(weight,clamp(speed/1.67,0,1.25),12,dt);
        const sway=Math.sin(cycle)*weight,bob=-Math.cos(cycle*2)*weight;
        return {side:.028*sway,up:.020*bob+.003*weight*Math.sin(4*cycle),roll:-.007*sway,pitch:.003*bob};
      }
    };
  }

  // Resolve a walking disc against a polygon edge, retaining tangential motion.
  // Find candidate rings through the same spatial indexes that handle passages.
  function slide(x,z,dx,dz,wallAt){
    const targetX=x+dx,targetZ=z+dz;
    const search=radius/Math.cos(Math.PI/8),reach=radius+Math.hypot(dx,dz);
    let seen,planes;
    for(const [u,v] of ring){
      const b=wallAt(targetX+search*u,targetZ+search*v);
      if(!b?.p || seen?.has(b))continue;
      (seen??=new Set()).add(b);
      for(const p of [b.p,...(b.holes||[])]){
        for(let i=0,j=p.length-1;i<p.length;j=i++){
          const [ax,az]=p[j],sx=p[i][0]-ax,sz=p[i][1]-az;
          const t=clamp(((x-ax)*sx+(z-az)*sz)/(sx*sx+sz*sz||1),0,1);
          const nx=x-ax-sx*t,nz=z-az-sz*t,len=Math.hypot(nx,nz);
          if(len<1e-7 || len>reach)continue;
          // Clamp inward travel at zero if a spawn is already within the margin.
          (planes??=[]).push([nx/len,nz/len,Math.max(0,len-radius)]);
        }
      }
    }
    if(!planes)return [targetX,targetZ];
    // Re-test the first wall after sliding along the second. A single nearest
    // edge pushes the disc through re-entrant corners under sustained input.
    for(let pass=0;pass<8;pass++){
      let valid=true;
      for(const [nx,nz,room] of planes){
        const overlap=-dx*nx-dz*nz-room;
        if(overlap<=1e-8)continue;
        dx+=nx*overlap;dz+=nz*overlap;valid=false;
      }
      if(valid)return [x+dx,z+dz];
    }
    return [x,z];
  }
  // Test wall segments even between the existing chassis probes. Each endpoint
  // is transformed to car space and clipped to the two slabs of the rectangle.
  function overlaps(p,x,z,yaw,w,l){
    const c=Math.cos(yaw),s=Math.sin(yaw);
    for(let i=0,j=p.length-1;i<p.length;j=i++){
      const ax=p[j][0]-x,az=p[j][1]-z,bx=p[i][0]-x,bz=p[i][1]-z;
      const u=c*ax-s*az,v=s*ax+c*az,du=c*bx-s*bz-u,dv=s*bx+c*bz-v;
      let t0=0,t1=1;
      if(Math.abs(du)<1e-9){if(Math.abs(u)>w)continue;}
      else{
        const a=(-w-u)/du,b=(w-u)/du;
        t0=Math.max(t0,Math.min(a,b));t1=Math.min(t1,Math.max(a,b));
      }
      if(t0>t1)continue;
      if(Math.abs(dv)<1e-9){if(Math.abs(v)>l)continue;}
      else{
        const a=(-l-v)/dv,b=(l-v)/dv;
        t0=Math.max(t0,Math.min(a,b));t1=Math.min(t1,Math.max(a,b));
      }
      if(t0<=t1)return true;
    }
    return false;
  }
  function hitsBuilding(K,x,z,yaw,w,l){
    const reach=Math.hypot(w,l);
    const check=b=>{
      const box=b.box;
      if(box && (box[0]>x+reach||box[2]<x-reach||box[1]>z+reach||box[3]<z-reach))return false;
      return overlaps(b.p,x,z,yaw,w,l)||(b.holes||[]).some(p=>overlaps(p,x,z,yaw,w,l));
    };
    // The campus has open ground floors, doorways and raised decks. Keep their
    // authoritative point tests and only refine the streamed extrusion outlines.
    for(const tile of K.daejeon?.active?.values()||[])
      if(tile.buildings?.someNear?.(x,z,reach,check))return true;
    return false;
  }
  function grip(speed,wet,steer,wheelbase,maxSteer){
    const water=clamp(wet||0,0,1);
    const curve=Math.tan(steer*maxSteer)/wheelbase;
    // Limit lateral acceleration on wet pavement without changing parking geometry.
    const limit=(13.5-5.2*water)/Math.max(1,speed*speed);
    return {brake:1-.28*water,curvature:clamp(curve,-limit,limit)};
  }
  const api={stride,slide,overlaps,hitsBuilding,grip,approach,radius};
  if(typeof module!=="undefined")module.exports=api;
  else window.KaistMotion=api;
})();
