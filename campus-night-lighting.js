/* Night scenery. Static campus-wide streetlamp ground glows and a bounded moving vehicle light pool. */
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
     const p={x:px,z:pz,y,yaw:Math.atan2(dx*side,dz*side)};sites.push(p);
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
 function instances(g,m,dy,oriented=false){
   const mesh=new T.InstancedMesh(g,m,sites.length);
   sites.forEach((p,i)=>{
     dummy.position.set(p.x,p.y+dy,p.z);
     dummy.rotation.set(0,oriented?(p.yaw||0):0,0);
     dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);
   });
   mesh.computeBoundingSphere();scene.add(mesh);return mesh;
 }
 // Slim galvanized pole with a short, gently rising outreach arm and flat LED head.
 const poleMat=new T.MeshStandardMaterial({color:0x697580,roughness:.82,metalness:.42});
 instances(new T.CylinderGeometry(.065,.105,6.2,10),poleMat,3.1);
 const armCurve=new T.CatmullRomCurve3([
   new T.Vector3(0,6.00,0),new T.Vector3(.38,6.04,0),
   new T.Vector3(.78,6.28,0),new T.Vector3(1.20,6.30,0)
 ]);
 const low=K.tier==="low";
 const armGeo=new T.TubeGeometry(armCurve,low?5:10,.043,low?4:7,false);
 instances(armGeo,poleMat,0,true);
 const lampHeadGeo=new T.BoxGeometry(.64,.13,.34);
 const lampHeadMat=new T.MeshStandardMaterial({color:0x4d5962,roughness:.62,metalness:.35});
 const lampHeads=new T.InstancedMesh(lampHeadGeo,lampHeadMat,sites.length);
 const lensGeo=new T.BoxGeometry(.51,.018,.255);
 const bulbMat=new T.MeshStandardMaterial({color:0xf3e7c8,emissive:0xffcf82,emissiveIntensity:0,roughness:.4});
 const lampLenses=new T.InstancedMesh(lensGeo,bulbMat,sites.length);
 sites.forEach((p,i)=>{
   const yaw=p.yaw||0,hx=p.x+Math.cos(yaw)*1.2,hz=p.z-Math.sin(yaw)*1.2;
   dummy.position.set(hx,p.y+6.27,hz);dummy.rotation.set(0,yaw,0);dummy.updateMatrix();lampHeads.setMatrixAt(i,dummy.matrix);
   dummy.position.set(hx,p.y+6.195,hz);dummy.rotation.set(0,yaw,0);dummy.updateMatrix();lampLenses.setMatrixAt(i,dummy.matrix);
 });
 lampHeads.computeBoundingSphere();lampLenses.computeBoundingSphere();scene.add(lampHeads,lampLenses);
 const canvas=document.createElement("canvas");canvas.width=canvas.height=64;const ctx=canvas.getContext("2d");const grad=ctx.createRadialGradient(32,32,0,32,32,32);grad.addColorStop(0,"rgba(255,230,170,0.95)");grad.addColorStop(.18,"rgba(255,205,115,0.4)");grad.addColorStop(1,"rgba(255,190,80,0)");ctx.fillStyle=grad;ctx.fillRect(0,0,64,64);
 const glowTex=new T.CanvasTexture(canvas),glowMat=new T.SpriteMaterial({map:glowTex,transparent:true,depthWrite:false,toneMapped:false,opacity:.9});
 const glowPositions=new Float32Array(sites.flatMap(p=>[p.x+Math.cos(p.yaw||0)*1.2,p.y+6.23,p.z-Math.sin(p.yaw||0)*1.2]));const glowGeo=new T.BufferGeometry();glowGeo.setAttribute("position",new T.BufferAttribute(glowPositions,3));glowGeo.computeBoundingSphere();const glows=new T.Points(glowGeo,new T.PointsMaterial({map:glowTex,size:1.7,transparent:true,depthWrite:false,toneMapped:false,opacity:.6}));scene.add(glows);glows.visible=false;
 // Permanent night-time ground light pools for every lamp. One batched mesh,
 // draped over the existing road/terrain surface; never culled by player distance.
 const gp=[],gu=[],gi=[];
 // The radial texture supplies the soft edge. Low quality needs fewer samples to follow the road.
 const radius=9, rings=low?4:8, segments=low?12:24;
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
 const groundMat=new T.MeshBasicMaterial({map:glowTex,color:0xffce82,transparent:true,opacity:.25,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
 const groundGlow=new T.Mesh(groundGeo,groundMat);groundGlow.name="campus-all-lamp-ground-light";groundGlow.visible=false;scene.add(groundGlow);
 // Streetlamps use only the campus-wide static ground mesh: no proximity-dependent point lights.
 // A fixed pool of actual forward lights plus terrain-projected beams on moving cars.
 const beams=Array.from({length:K.mobile?4:8},()=>{const l=new T.SpotLight(0xffefd2,0,15,.14,.68,2);scene.add(l,l.target);return l;});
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
   for(const v of cars){
     if(count===maxCars)break;
     const x=Math.sin(v.yaw),z=Math.cos(v.yaw),p=v.mesh.position,l=v.spec.length/2;
     for(let j=0;j<=strips;j++){
       const t=j/strips, radius=.4+t*13, spread=.145;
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
   l.target.position.set(p.x+x*(d+9)+dx,p.y-.35,p.z+z*(d+9)+dz);l.target.updateMatrixWorld();
 }
 // A single instanced draw carries all headlights, running lights and brake lamps.
 const lampMesh=new T.InstancedMesh(new T.BoxGeometry(1,1,1),
   new T.MeshBasicMaterial({toneMapped:false}),maxCars*4);
 lampMesh.name="fleet-lamp-strips";lampMesh.count=0;lampMesh.frustumCulled=false;
 lampMesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
 lampMesh.instanceColor=new T.InstancedBufferAttribute(new Float32Array(maxCars*4*3),3).setUsage(T.DynamicDrawUsage);
 scene.add(lampMesh);
 const white=new T.Color(0xfff2ce),red=new T.Color(0xaa2522),brakeRed=new T.Color(0xff5544),rearColor=new T.Color();
 const lampPose=new T.Matrix4(),layouts=new Map(),motion=new WeakMap();
 // Original body-local lens endpoints in metres, mirrored for the opposite side.
 const lenses={
  avante:[[.40,.64,2.43,.64,.64,2.38,.026],[.57,.78,-2.38,.70,.76,-2.31,.038]],
  tucson:[[.12,.89,2.42,.60,.89,2.38,.029],[.63,.94,-2.36,.75,.92,-2.32,.039]],
  grandeur:[[0,.70,2.61,.76,.72,2.47,.024],[0,.67,-2.60,.76,.70,-2.47,.029]],
  ray:[[.62,.57,1.84,.64,.70,1.82,.033],[.62,.58,-1.82,.62,.80,-1.82,.033]],
  sorento:[[.41,.93,2.50,.75,.94,2.44,.033],[.77,.64,-2.43,.77,.93,-2.43,.036]],
  sonata:[[0,.63,2.55,.77,.67,2.41,.022],[0,.69,-2.54,.77,.72,-2.40,.028]],
  bongo:[[.55,.76,2.61,.64,.90,2.57,.067],[.56,.65,-2.568,.72,.65,-2.568,.080]],
  modely:[[.58,.58,2.39,.70,.58,2.32,.025],[0,.90,-2.44,.67,.92,-2.36,.027]],
  cybertruck:[[0,1.02,2.88,.96,1.04,2.82,.031],[0,1.10,-2.89,.94,1.12,-2.83,.030]],
  cybercab:[[0,.58,2.24,.68,.60,2.16,.021],[0,.71,-2.25,.68,.73,-2.17,.028]],
  roadster:[[0,.465,2.323,.736,.467,2.289,.016],[0,.732,-2.327,.795,.736,-2.288,.020]],
  sl63:[[.37,.55,2.37,.60,.59,2.31,.025],[.26,.62,-2.39,.64,.67,-2.30,.024]],
  ioniq5police:[[.55,.794,2.337,.77,.789,2.291,.032],[.57,.913,-2.330,.81,.911,-2.299,.035]],
  pcx:[[.06,.84,.832,.16,.88,.767,.024],[.016,.63,-.91,.14,.64,-.84,.036]],
  // The legacy R-01's markers sit just beyond the ends of its 2.65-m chassis.
  rover:[[.448,.75,1.345,.688,.75,1.345,.12],[.448,.75,-1.345,.688,.75,-1.345,.10]]
 };
 function layout(v){
   if (layouts.has(v.modelId)) return layouts.get(v.modelId);
   const w=v.spec.width, end=v.spec.length/2;
   const pair=v.modelId==="shuttle" ? [
     [w*.31,.91,end+.055,w*.41,.91,end+.055,.087],
     [w*.39-.085,1.078,-end-.055,w*.39+.085,1.078,-end-.055,.082]
   ] : lenses[v.modelId];
   const matrices=[],axis=new T.Vector3(1,0,0);
   for (const [x1,y1,z1,x2,y2,z2,height] of pair) {
     for (const side of [-1,1]) {
       const pos=new T.Vector3(side*(x1+x2)/2,(y1+y2)/2,(z1+z2)/2);
       const direction=new T.Vector3(side*(x2-x1),y2-y1,z2-z1);
       const size=new T.Vector3(direction.length(),height,.016);
       const rotation=new T.Quaternion().setFromUnitVectors(axis,direction.normalize());
       matrices.push(new T.Matrix4().compose(pos,rotation,size));
     }
   }
   layouts.set(v.modelId,matrices);
   return matrices;
 }
 function updateBrake(v,dt,pedal){
   const speed=Math.abs(v.speed);
   let state=motion.get(v);
   if (!state) { state={speed,brake:0}; motion.set(v,state); }
   // Traffic and remote replicas expose speed. The local pedal also lights a car
   // held at a standstill and covers touch braking without polling the keyboard.
   const braking=pedal || state.speed-speed>3*dt;
   state.speed=speed;
   state.brake=braking ? 1 : Math.max(0,state.brake-dt*3);
   return state.brake;
 }
 const litCars=[],otherBeams=[];
 const distanceSq=v=>(v.x-P.pos.x)**2+(v.z-P.pos.z)**2;
 K.nightLights={sites,sky,moon,stars:sg,glows,groundGlow,headGround,beams,get enabled(){return sky.visible;}};
 let headAcc=1;
 K.onFrame(dt=>{
   const night=K.liveEnvironment?.night===true;
   const cover=Math.max(0,Math.min(1,(K.liveEnvironment?.weather?.cloud_cover||0)/100));
   sky.visible=night;glows.visible=night;groundGlow.visible=night;bulbMat.emissiveIntensity=night?1.6:0;sky.position.copy(K.camera.position);sm.opacity=.85*(1-cover*.65);moon.visible=cover<.98;
   const fleet=K.vehicles.fleet,active=K.vehicles.active;
   litCars.length=otherBeams.length=0;
   let count=0;
   for (const v of fleet) {
     const brake=updateBrake(v,dt,v===active && !K.vehicles.passenger && v.driverBraking);
     if (!running(v,active)) continue;
     if (night) {
       litCars.push(v);
       if (v!==active && distanceSq(v)<10000) otherBeams.push(v);
     }
     if ((!night && !brake) || !v.mesh.visible || count+4>maxCars*4) continue;
     const fixtures=layout(v);
     v.mesh.updateWorldMatrix(true,false);
     rearColor.copy(red).lerp(brakeRed,brake);
     for (let i=night?0:2;i<4;i++) {
       lampPose.multiplyMatrices(v.mesh.matrixWorld,fixtures[i]);
       lampMesh.setMatrixAt(count,lampPose);
       lampMesh.setColorAt(count++,i<2?white:rearColor);
     }
   }
   lampMesh.count=count;lampMesh.visible=count>0;
   if (count) {
     lampMesh.instanceMatrix.needsUpdate=true;
     lampMesh.instanceColor.needsUpdate=true;
   }
   headGround.visible=night&&litCars.length>0;
   // Project all running fleet headlights, regardless of player distance.
   headAcc+=dt;if(headGround.visible&&headAcc>=.05){headAcc=0;updateHeadGround(litCars);}
   let index=0;
   if(night&&active&&running(active,active)){
     aim(beams[index++],active,-active.spec.width*.28);aim(beams[index++],active,active.spec.width*.28);
   }
   otherBeams.sort((a,b)=>distanceSq(a)-distanceSq(b));
   for(let i=index;i<beams.length;i++)aim(beams[i],otherBeams[i-index]);
 });
});
})();
