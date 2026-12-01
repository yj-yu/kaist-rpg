/* Night scenery. Shared meshes and a fixed light pool keep the render budget bounded. */
(function(){
"use strict";
const K=window.KRPG;
K.onBuilt(()=>{
 const T=K.T,scene=K.scene,P=K.player;
 const sky=new T.Group();scene.add(sky);sky.visible=false;
 const moon=new T.Mesh(new T.SphereGeometry(26,24,16),new T.MeshBasicMaterial({color:0xfff3cf,fog:false,toneMapped:false}));
 moon.position.set(-900,270,-1100);sky.add(moon);
 let seed=17891;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 const stars=new Float32Array((K.mobile?160:420)*3);
 for(let i=0;i<stars.length;i+=3){const a=random()*Math.PI*2,h=.015+random()*.80,r=1800*Math.sqrt(1-h*h);stars[i]=Math.cos(a)*r;stars[i+1]=1800*h;stars[i+2]=Math.sin(a)*r;}
 const sg=new T.BufferGeometry();sg.setAttribute("position",new T.BufferAttribute(stars,3));
 const sm=new T.PointsMaterial({color:0xe5edff,size:2.4,sizeAttenuation:false,fog:false,toneMapped:false,transparent:true,opacity:.8,depthWrite:false});
 sky.add(new T.Points(sg,sm));
 const sites=[],cells=new Map(),minGap=15;
 const types=["primary","primary_link","secondary","secondary_link","tertiary","tertiary_link","residential","unclassified","living_street","service","pedestrian","footway","cycleway","path"];
 function campusContains(x,z){return K.D.campus.some(poly=>{let inside=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])inside=!inside;}return inside;});}
 function placeLamp(x,z,side,dx,dz,verge){
   for(const extra of [0,.8,1.6,2.4]){
     const px=x-dz*side*(verge+extra),pz=z+dx*side*(verge+extra);
     if(!campusContains(px,pz)||K.buildingAt(px,pz)||K.waterAt(px,pz)!=null)continue;
     // Keep the whole pole footprint clear of every mapped paved road or path, including junctions.
     if([[0,0],[.6,0],[-.6,0],[0,.6],[0,-.6],[.42,.42],[-.42,.42],[.42,-.42],[-.42,-.42]].some(([ox,oz])=>K.roadAt(px+ox,pz+oz)))continue;
     const ix=Math.floor(px/minGap),iz=Math.floor(pz/minGap);
     let close=false;
     for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)for(const q of cells.get((ix+a)+":"+(iz+b))||[]){if(Math.hypot(px-q.x,pz-q.z)<minGap)close=true;}
     if(close)return;
     const y=K.walkHeightAt(px,pz);if(!Number.isFinite(y))continue;
     const p={x:px,z:pz,y};sites.push(p);
     const key=ix+":"+iz;if(!cells.has(key))cells.set(key,[]);cells.get(key).push(p);return;
   }
 }
 // Main roads first, then smaller paths; both verges.
 for(const r of K.D.r.slice().sort((a,b)=>types.indexOf(a.t)-types.indexOf(b.t))){
   if(!types.includes(r.t)||r.tu||r.p.length<2||["cycleway","path"].includes(r.t))continue;
   const length=r.p.reduce((sum,p,i)=>i?sum+Math.hypot(p[0]-r.p[i-1][0],p[1]-r.p[i-1][1]):sum,0);
   if(length<18)continue;
   const pedestrian=["footway","pedestrian","cycleway","path"].includes(r.t);
   const gap=pedestrian?64:r.t==="service"?56:44,verge=pedestrian?2.1:r.t==="service"?3.8:r.t.startsWith("primary")?8:6;
   for(const side of [-1,1]){
     let carry=side===1?gap*.5:0;
     for(let i=1;i<r.p.length;i++){
       const [ax,az]=r.p[i-1],[bx,bz]=r.p[i],dx=bx-ax,dz=bz-az,len=Math.hypot(dx,dz);
       if(len<.01)continue;
       for(let s=carry;s<len;s+=gap)placeLamp(ax+dx*s/len,az+dz*s/len,side,dx/len,dz/len,verge);
       carry=((carry-len)%gap+gap)%gap;
     }
   }
 }
 const dummy=new T.Object3D();
 function instances(g,m,dy){const mesh=new T.InstancedMesh(g,m,sites.length);sites.forEach((p,i)=>{dummy.position.set(p.x,p.y+dy,p.z);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);});mesh.computeBoundingSphere();scene.add(mesh);return mesh;}
 const pole=instances(new T.CylinderGeometry(.10,.15,5.5,8),new T.MeshStandardMaterial({color:0x697580,roughness:.8}),2.75);
 const bulbMat=new T.MeshStandardMaterial({color:0xe5d4b4,emissive:0xffcf82,emissiveIntensity:0});
 instances(new T.SphereGeometry(.30,10,8),bulbMat,5.55);
 const canvas=document.createElement("canvas");canvas.width=canvas.height=64;const ctx=canvas.getContext("2d");const grad=ctx.createRadialGradient(32,32,0,32,32,32);grad.addColorStop(0,"rgba(255,230,170,0.95)");grad.addColorStop(.18,"rgba(255,205,115,0.4)");grad.addColorStop(1,"rgba(255,190,80,0)");ctx.fillStyle=grad;ctx.fillRect(0,0,64,64);
 const glowTex=new T.CanvasTexture(canvas),glowMat=new T.SpriteMaterial({map:glowTex,transparent:true,depthWrite:false,toneMapped:false,opacity:.9});
 const glowPositions=new Float32Array(sites.flatMap(p=>[p.x,p.y+5.55,p.z]));const glowGeo=new T.BufferGeometry();glowGeo.setAttribute("position",new T.BufferAttribute(glowPositions,3));glowGeo.computeBoundingSphere();const glows=new T.Points(glowGeo,new T.PointsMaterial({map:glowTex,size:1.7,transparent:true,depthWrite:false,toneMapped:false,opacity:.6}));scene.add(glows);glows.visible=false;
 // Permanent night-time ground light pools for every lamp. One batched mesh,
 // draped over the existing road/terrain surface; never culled by player distance.
 const gp=[],gu=[],gi=[];
 const radius=9, rings=8, segments=24;
 for(const p of sites){
   const base=gp.length/3;
   for(let j=0;j<=rings;j++){
     const r=radius*j/rings;
     for(let k=0;k<=segments;k++){
       const a=k*2*Math.PI/segments,dx=Math.cos(a)*r,dz=Math.sin(a)*r;
       const x=p.x+dx,z=p.z+dz;
       const y=Math.max(K.hAt(x,z),K.roadAt(x,z)?.surfaceY??-Infinity)+.09;
       gp.push(x,y,z);gu.push(.5+dx/(radius*2),.5+dz/(radius*2));
     }
   }
   for(let j=0;j<rings;j++)for(let k=0;k<segments;k++){
     const a=base+j*(segments+1)+k,b=a+segments+1;
     gi.push(a,b,a+1,a+1,b,b+1);
   }
 }
 const groundGeo=new T.BufferGeometry();
 groundGeo.setAttribute("position",new T.Float32BufferAttribute(gp,3));
 groundGeo.setAttribute("uv",new T.Float32BufferAttribute(gu,2));
 groundGeo.setIndex(gi);groundGeo.computeBoundingSphere();
 const groundMat=new T.MeshBasicMaterial({map:glowTex,color:0xffce82,transparent:true,opacity:.17,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
 const groundGlow=new T.Mesh(groundGeo,groundMat);groundGlow.name="campus-all-lamp-ground-light";groundGlow.visible=false;scene.add(groundGlow);
 // Only the closest lamps cast real light, with no dynamic shadows.
 const pool=Array.from({length:K.mobile?3:6},()=>{const l=new T.PointLight(0xffd28a,0,13,2);scene.add(l);return l;});
 // A fixed pool of actual forward lights plus terrain-projected beams on moving cars.
 const beams=Array.from({length:K.mobile?4:8},()=>{const l=new T.SpotLight(0xffefd2,0,20,.11,.68,2);scene.add(l,l.target);return l;});
 const strips=14, across=8, verts=(strips+1)*(across+1);
 const maxCars=Math.max(128,(K.vehicles?.fleet?.length||0)+64);
 const hp=new Float32Array(maxCars*verts*3), hc=new Float32Array(maxCars*verts*3), hi=[];
 for(let n=0;n<maxCars;n++)for(let j=0;j<strips;j++)for(let k=0;k<across;k++){const a=n*verts+j*(across+1)+k,b=a+across+1;hi.push(a,b,a+1,a+1,b,b+1);}
 const headGeo=new T.BufferGeometry();
 headGeo.setAttribute("position",new T.BufferAttribute(hp,3).setUsage(T.DynamicDrawUsage));
 headGeo.setAttribute("color",new T.BufferAttribute(hc,3).setUsage(T.DynamicDrawUsage));
 headGeo.setIndex(hi);headGeo.setDrawRange(0,0);
 const headMat=new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.23,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
 const headGround=new T.Mesh(headGeo,headMat);headGround.frustumCulled=false;headGround.visible=false;scene.add(headGround);
 function running(v,active){return !v.exploded&&v.hp>0&&(v===active||v.mode!=="parked");}
 function updateHeadGround(cars){
   let count=0;
   for(const v of cars.slice(0,maxCars)){
     const x=Math.sin(v.yaw),z=Math.cos(v.yaw),p=v.mesh.position,l=v.spec.length/2;
     for(let j=0;j<=strips;j++){
       const t=j/strips, radius=.4+t*18, spread=.105;
       for(let k=0;k<=across;k++){
         const s=k/across*2-1, angle=s*spread;
         const d=radius*Math.cos(angle), lateral=radius*Math.sin(angle)+s*v.spec.width*.28;
         const wx=p.x+x*(l+d)+z*lateral,wz=p.z+z*(l+d)-x*lateral;
         const y=K.roadAt(wx,wz)?.surfaceY??K.hAt(wx,wz);
         const i=(count*verts+j*(across+1)+k)*3;
         hp[i]=wx;hp[i+1]=y+.12;hp[i+2]=wz;
         const power=Math.sin(Math.PI*Math.pow(t,.6))*Math.pow(Math.max(0,1-s*s),1.8)*.48;
         const light=K.buildingAt(wx,wz)?0:power;
         hc[i]=light;hc[i+1]=light*.92;hc[i+2]=light*.72;
       }
     }
     count++;
   }
   headGeo.setDrawRange(0,count*strips*across*6);headGeo.attributes.position.needsUpdate=true;headGeo.attributes.color.needsUpdate=true;
 }
 function aim(l,v,side=0){
   if(!v){l.intensity=0;return;}
   const x=Math.sin(v.yaw),z=Math.cos(v.yaw),p=v.mesh.position,d=v.spec.length/2,dx=z*side,dz=-x*side;
   l.intensity=side?30:45;l.position.set(p.x+x*d+dx,p.y+.8,p.z+z*d+dz);
   l.target.position.set(p.x+x*(d+12)+dx,p.y-.35,p.z+z*(d+12)+dz);l.target.updateMatrixWorld();
 }
 const white=new T.MeshBasicMaterial({color:0xfff2ce,toneMapped:false}),red=new T.MeshBasicMaterial({color:0xff4434,toneMapped:false});
 const box=new T.BoxGeometry(1,1,1),carGroups=new Map();
 function attach(v){
   const g=new T.Group(),w=v.spec.width,l=v.spec.length;
   const y=v.type==="shuttle"?1.13:v.type==="suv"?.87:.70;
   for(const side of [-1,1]){
     for(const rear of [false,true]){
       const m=new T.Mesh(box,rear?red:white);
       m.scale.set(w*(rear?.20:.23),rear?.14:v.type==="shuttle"?.17:.11,.052);
       m.position.set(side*w*(rear?.35:.33),y-(rear?.01:0),(rear?-1:1)*(l/2+.046));g.add(m);
     }
   }
   v.mesh.add(g);carGroups.set(v,g);return g;
 }
 K.nightLights={sites,sky,moon,stars:sg,glows,groundGlow,headGround,beams,pool,get enabled(){return sky.visible;}};
 let acc=1,headAcc=1;
 K.onFrame(dt=>{
   const night=K.liveEnvironment?.night===true;
   const cover=Math.max(0,Math.min(1,(K.liveEnvironment?.weather?.cloud_cover||0)/100));
   sky.visible=night;glows.visible=night;groundGlow.visible=night;sky.position.copy(K.camera.position);sm.opacity=.85*(1-cover*.65);moon.visible=cover<.98;
   const fleet=K.vehicles?.fleet||[],active=K.vehicles?.active;
   acc+=dt;if(acc>.25){acc=0;bulbMat.emissiveIntensity=night?1.3:0;
     const nearest=night?sites.map(s=>({s,d:Math.hypot(s.x-P.pos.x,s.z-P.pos.z)})).filter(x=>x.d<65).sort((a,b)=>a.d-b.d):[];
     pool.forEach((l,i)=>{const p=nearest[i]?.s;l.intensity=p?65:0;if(p)l.position.set(p.x,p.y+5.3,p.z);});
     const live=new Set(fleet);
     for(const [v,g] of carGroups){if(!live.has(v)){v.mesh.remove(g);carGroups.delete(v);}}
     for(const v of fleet){let g=carGroups.get(v);if(night&&!g)g=attach(v);if(g)g.visible=night&&running(v,active);
     }
   }
   const cars=night?fleet.filter(v=>running(v,active)).sort((a,b)=>a===active?-1:b===active?1:Math.hypot(a.x-P.pos.x,a.z-P.pos.z)-Math.hypot(b.x-P.pos.x,b.z-P.pos.z)):[];
   headGround.visible=night&&cars.length>0;
   // Project all running fleet headlights, regardless of player distance.
   headAcc+=dt;if(headGround.visible&&headAcc>=.05){headAcc=0;updateHeadGround(cars);}
   const nearCars=cars.filter(v=>v===active||Math.hypot(v.x-P.pos.x,v.z-P.pos.z)<100);
   const driving=night&&active&&running(active,active);
   let index=0;
   if(driving){aim(beams[index++],active,-active.spec.width*.28);aim(beams[index++],active,active.spec.width*.28);}
   const others=nearCars.filter(v=>v!==active);
   for(let i=index;i<beams.length;i++)aim(beams[i],others[i-index]);
 });
});
})();
