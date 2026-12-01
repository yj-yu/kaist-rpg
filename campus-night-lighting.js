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
 const sites=[],cells=new Set();
 // Sample the road verge rather than the centre line. Layout is fictional, not a lamp survey.
 for(const r of K.D.r){
   if(!["tertiary","secondary","residential","unclassified","service","pedestrian","living_street","footway"].includes(r.t)||r.tu||r.p.length<2)continue;
   const pedestrian=["footway","pedestrian"].includes(r.t), gap=pedestrian?48:32, verge=pedestrian?2.1:r.t==="service"?3.2:5.5;
   let carry=0;
   for(let i=1;i<r.p.length;i++){
     const [ax,az]=r.p[i-1],[bx,bz]=r.p[i],dx=bx-ax,dz=bz-az,len=Math.hypot(dx,dz);
     if(len<.01)continue;
     for(let s=carry;s<len;s+=gap){
       const x=ax+dx*s/len-dz/len*verge,z=az+dz*s/len+dx/len*verge;
       const key=Math.round(x/23)+":"+Math.round(z/23);
       if(cells.has(key)||K.buildingAt(x,z)||K.waterAt(x,z)!=null)continue;
       if(!K.D.campus.some(poly=>{let inside=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])inside=!inside;}return inside;}))continue;
       cells.add(key);sites.push({x,z,y:K.walkHeightAt(x,z)});
     }
     carry=((carry-len)%gap+gap)%gap;
   }
 }
 const dummy=new T.Object3D();
 function instances(g,m,dy){const mesh=new T.InstancedMesh(g,m,sites.length);sites.forEach((p,i)=>{dummy.position.set(p.x,p.y+dy,p.z);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);});mesh.computeBoundingSphere();scene.add(mesh);return mesh;}
 const pole=instances(new T.CylinderGeometry(.10,.15,5.5,8),new T.MeshStandardMaterial({color:0x697580,roughness:.8}),2.75);
 const bulbMat=new T.MeshStandardMaterial({color:0xe5d4b4,emissive:0xffcf82,emissiveIntensity:0});
 instances(new T.SphereGeometry(.30,10,8),bulbMat,5.55);
 const canvas=document.createElement("canvas");canvas.width=canvas.height=64;const ctx=canvas.getContext("2d");const grad=ctx.createRadialGradient(32,32,0,32,32,32);grad.addColorStop(0,"rgba(255,230,170,0.95)");grad.addColorStop(.18,"rgba(255,205,115,0.4)");grad.addColorStop(1,"rgba(255,190,80,0)");ctx.fillStyle=grad;ctx.fillRect(0,0,64,64);
 const glowTex=new T.CanvasTexture(canvas),glowMat=new T.SpriteMaterial({map:glowTex,transparent:true,depthWrite:false,toneMapped:false,opacity:.9});
 const glows=new T.Group();scene.add(glows);for(const p of sites){const s=new T.Sprite(glowMat);s.position.set(p.x,p.y+5.55,p.z);s.scale.set(2.4,2.4,1);glows.add(s);}glows.visible=false;
 // Permanent night-time ground light pools for every lamp. One batched mesh,
 // draped over the existing road/terrain surface; never culled by player distance.
 const gp=[],gu=[],gi=[];
 const radius=12, rings=8, segments=24;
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
 const groundMat=new T.MeshBasicMaterial({map:glowTex,color:0xffce82,transparent:true,opacity:.34,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
 const groundGlow=new T.Mesh(groundGeo,groundMat);groundGlow.name="campus-all-lamp-ground-light";groundGlow.visible=false;scene.add(groundGlow);
 // Only the closest lamps cast real light, with no dynamic shadows.
 const pool=Array.from({length:K.mobile?3:6},()=>{const l=new T.PointLight(0xffd28a,0,19,2);scene.add(l);return l;});
 const beam=new T.SpotLight(0xffefd2,0,34,.48,.55,2);scene.add(beam,beam.target);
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
 K.nightLights={sites,sky,moon,stars:sg,glows,groundGlow,pool,get enabled(){return sky.visible;}};
 let acc=1;
 K.onFrame(dt=>{
   const night=K.liveEnvironment?.night===true;
   const cover=Math.max(0,Math.min(1,(K.liveEnvironment?.weather?.cloud_cover||0)/100));
   sky.visible=night;glows.visible=night;groundGlow.visible=night;sky.position.copy(K.camera.position);sm.opacity=.85*(1-cover*.65);moon.visible=cover<.98;
   const fleet=K.vehicles?.fleet||[],active=K.vehicles?.active;
   acc+=dt;if(acc>.25){acc=0;bulbMat.emissiveIntensity=night?2.5:0;
     const nearest=night?sites.map(s=>({s,d:Math.hypot(s.x-P.pos.x,s.z-P.pos.z)})).filter(x=>x.d<65).sort((a,b)=>a.d-b.d):[];
     pool.forEach((l,i)=>{const p=nearest[i]?.s;l.intensity=p?180:0;if(p)l.position.set(p.x,p.y+5.3,p.z);});
     const live=new Set(fleet);
     for(const [v,g] of carGroups){if(!live.has(v)){v.mesh.remove(g);carGroups.delete(v);}}
     for(const v of fleet){const near=Math.hypot(v.x-P.pos.x,v.z-P.pos.z)<180;
       let g=carGroups.get(v);if(night&&near&&!g)g=attach(v);if(g)g.visible=night&&near&&!v.exploded&&v.hp>0&&(v===active||v.mode!=="parked");
     }
   }
   const on=night&&active&&!active.exploded&&active.hp>0;
   beam.intensity=on?160:0;
   if(on){const a=active.yaw,x=Math.sin(a),z=Math.cos(a),p=active.mesh.position,l=active.spec.length/2;beam.position.set(p.x+x*l,p.y+.8,p.z+z*l);beam.target.position.set(p.x+x*(l+20),p.y-.4,p.z+z*(l+20));}
 });
});
})();
