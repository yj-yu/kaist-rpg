// Street furniture in metre coordinates. Build one reusable fixture per design and instance by sector.
window.KaistStreetLamps = function (K, campusSites, districtSites) {
  const T = K.T, low = K.tier === "low", sector = 150;
  const shapes = {
    campus: {arm:1.2, radius:.10, finish:"#78848c", pool:9},
    avenue: {arm:2.25, radius:.15, finish:"#a9afb0", pool:13},
    lane: {arm:.90, radius:.095, finish:"#596770", pool:10},
    utility: {arm:1.35, radius:.16, finish:"#a6a093", pool:10},
    plaza: {arm:.36, radius:.08, finish:"#596068", pool:8}
  };
  const fixtureMaterial = new T.MeshLambertMaterial({vertexColors:true});
  function fixture(kind, shape) {
    // Model coordinates are in metres at a nominal six-metre luminaire height.
    const positions=[], normals=[], colors=[], indices=[];
    function part(g, tint) {
      const c=new T.Color(tint), offset=positions.length/3;
      positions.push(...g.attributes.position.array);
      normals.push(...g.attributes.normal.array);
      for(let i=0;i<g.attributes.position.count;i++) colors.push(c.r,c.g,c.b);
      for(const i of g.index.array) indices.push(offset+i);
      g.dispose();
    }
    const arm=shape.arm, poleTop=kind==="utility"?8.0:5.8;
    part(new T.CylinderGeometry(shape.radius*.65,shape.radius,poleTop,low?6:9).translate(0,poleTop/2,0),shape.finish);
    const bar=(from,to,r,tint)=>{
      const a=new T.Vector3(...from), b=new T.Vector3(...to), axis=b.clone().sub(a);
      const g=new T.CylinderGeometry(r,r,axis.length(),6);
      g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),axis.normalize()));
      a.lerp(b,.5); part(g.translate(a.x,a.y,a.z),tint);
    };
    bar([0,5.63,0],[arm*.68,6,0],.046,shape.finish);
    bar([arm*.68,6,0],[arm,6,0],.043,shape.finish);
    if(kind==="lane") bar([0,4.75,0],[.55,4.75,0],.028,shape.finish);
    if(kind==="utility") part(new T.CylinderGeometry(.16,.16,.12,8).translate(0,5.64,0),"#616968");
    if(!low){
      // Close-range street furniture details are folded into the reusable
      // fixture buffer. They therefore add no mesh, material or draw call per
      // lamp and disappear with the existing low-quality fixture.
      part(new T.CylinderGeometry(shape.radius*1.02,shape.radius*1.42,.16,9)
        .translate(0,.08,0),"#4f5658");
      part(new T.BoxGeometry(shape.radius*1.15,.32,.025)
        .translate(0,.72,shape.radius+.012),"#30383b");
      if(kind!=="plaza")bar([0,5.30,0],[arm*.42,5.77,0],.024,"#515b60");
      part(new T.BoxGeometry(.67,.045,.31).translate(arm,6.087,0),"#3e474c");
    }
    part(new T.BoxGeometry(.63,.13,.29).translate(arm,6,0),"#515d65");
    part(new T.BoxGeometry(.54,.025,.245).translate(arm,5.922,0),"#fff2d5");
    const g=new T.BufferGeometry();
    for(const [name,a] of [["position",positions],["normal",normals],["color",colors]]) g.setAttribute(name,new T.Float32BufferAttribute(a,3));
    g.setIndex(indices);return g;
  }
  const fixtures=new Map(), tiles=new Map();
  for(const site of [...campusSites,...districtSites]){
    const key=Math.floor(site.x/sector)+":"+Math.floor(site.z/sector);
    if(!tiles.has(key))tiles.set(key,[]);
    tiles.get(key).push(site);
  }
  const canvas=document.createElement("canvas");canvas.width=canvas.height=64;
  const ctx=canvas.getContext("2d"), grad=ctx.createRadialGradient(32,32,0,32,32,32);
  grad.addColorStop(0,"rgba(255,247,221,1)");grad.addColorStop(.30,"rgba(255,235,199,.69)");
  grad.addColorStop(.65,"rgba(255,226,181,.25)");grad.addColorStop(1,"rgba(255,226,181,0)");
  ctx.fillStyle=grad;ctx.fillRect(0,0,64,64);
  const tex=new T.CanvasTexture(canvas);
  const halo=new T.PointsMaterial({map:tex,size:1.45,transparent:true,opacity:.86,depthWrite:false,toneMapped:false});
  const pools=new T.MeshBasicMaterial({map:tex,vertexColors:true,transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
  // Scale the lit pavement by its existing colour so painted lines and stone remain legible.
  pools.blending=T.CustomBlending;pools.blendSrc=T.DstColorFactor;pools.blendDst=T.OneFactor;
  pools.onBeforeCompile=shader=>{
    // Encode the warm footprint in source alpha for the destination-colour blend.
    shader.fragmentShader=shader.fragmentShader.replace("#include <dithering_fragment>",
      "#include <dithering_fragment>\n gl_FragColor.rgb *= gl_FragColor.a;");
  };
  pools.forceSinglePass=true;
  const group=new T.Group(), glows=new T.Group(), groundGlow=new T.Group(), batches=[];
  K.scene.add(group,glows,groundGlow);
  glows.visible=groundGlow.visible=false; // Before the first clock update, use the default daylight state.
  const dummy=new T.Object3D(), segments=low?10:16, rings=low?3:5;
  for(const [key,sites] of tiles){
    const pts=[],pos=[],uv=[],index=[],color=[], kinds=new Map();
    for(const s of sites) {
      const kind=s.kind||"campus", shape=shapes[kind], yaw=s.yaw||0, h=s.height||6.27;
      if(!kinds.has(kind))kinds.set(kind,[]);
      kinds.get(kind).push(s);
      const x=s.x+Math.cos(yaw)*shape.arm,z=s.z-Math.sin(yaw)*shape.arm, radius=shape.pool;
      pts.push(x,s.y+h*.988,z);
      const base=pos.length/3;
      const col=kind==="campus"?[.38,.30,.18]:[1,.83,.55];
      for(let j=0;j<=rings;j++)for(let i=0;i<=segments;i++){
        const a=i*Math.PI*2/segments,u=Math.cos(a)*j/rings,v=Math.sin(a)*j/rings;
        const wx=x+radius*u,wz=z+radius*v;
        pos.push(wx,Math.max(K.hAt(wx,wz),K.roadAt(wx,wz)?.surfaceY??-Infinity)+.085,wz);
        uv.push(.5+u*.5,.5+v*.5);color.push(...col);
        if(i<segments&&j<rings){const t=base+j*(segments+1)+i,b=t+segments+1;index.push(t,b,t+1,t+1,b,b+1);}
      }
    }
    const tile=new T.Group();group.add(tile);
    for(const [kind,list] of kinds){
      if(!fixtures.has(kind))fixtures.set(kind,fixture(kind,shapes[kind]));
      const m=new T.InstancedMesh(fixtures.get(kind),fixtureMaterial,list.length);
      list.forEach((s,i)=>{dummy.position.set(s.x,s.y,s.z);dummy.rotation.y=s.yaw||0;dummy.scale.y=(s.height||6.27)/6;dummy.updateMatrix();m.setMatrixAt(i,dummy.matrix);});
      m.computeBoundingSphere();tile.add(m);
    }
    const g=new T.BufferGeometry();
    for(const [name,array,n] of [["position",pos,3],["uv",uv,2],["color",color,3]])g.setAttribute(name,new T.Float32BufferAttribute(array,n));
    g.setIndex(index);g.computeBoundingSphere();
    const pool=new T.Mesh(g,pools);groundGlow.add(pool);
    const heads=new T.BufferGeometry();heads.setAttribute("position",new T.Float32BufferAttribute(pts,3));
    const glow=new T.Points(heads,halo);glows.add(glow);
    const [ix,iz]=key.split(":").map(Number);
    batches.push({tile,pool,glow,cx:(ix+.5)*sector,cz:(iz+.5)*sector});
  }
  let lastX=Infinity,lastZ=Infinity;
  function update(night,position){
    glows.visible=groundGlow.visible=night;
    if(Math.abs(position.x-lastX)+Math.abs(position.z-lastZ)<8)return;
    lastX=position.x;lastZ=position.z;
    for(const {tile,pool,glow,cx,cz} of batches){
      const dx=Math.max(0,Math.abs(cx-lastX)-sector*.5),dz=Math.max(0,Math.abs(cz-lastZ)-sector*.5),d=dx*dx+dz*dz;
      tile.visible=d<(low?300:500)**2;glow.visible=d<600**2;pool.visible=d<(low?190:280)**2;
    }
  }
  return {glows,groundGlow,update};
};
