/* A double-action hinge in threshold-local metres. X spans the opening, Y is up and Z points outside. */
(function () {
  "use strict";
  const radius = .22, halfDepth = .026, stopAngle = Math.PI * .49;
  const clamp = (v,a,b) => Math.max(a,Math.min(b,v));

  // Coordinates on the moving leaf: u from the hinge, v perpendicular to the panel.
  function contact(leaf,x,z,angle=leaf.angle) {
    const dx=x-leaf.hingeX,c=leaf.side*Math.cos(angle),s=leaf.side*Math.sin(angle);
    const u=dx*c+z*s, v=-dx*s+z*c;
    return {u,v, distance:Math.hypot(u-clamp(u,0,leaf.width),v)};
  }

  // A segment swept against a finite panel thickened by the pedestrian radius.
  // The flat faces and both round ends matter close to the centre of a door pair.
  function sweep(a,b,width,r) {
    const du=b.u-a.u, dv=b.v-a.v, travel=du*du+dv*dv;
    if (!travel) return false;
    if (a.distance<=r && a.v*b.v>=0 && b.distance>a.distance+1e-7) return false;
    if (a.distance<=r || b.distance<=r) return true;
    if (a.v*b.v<=0 && dv) {
      const u=a.u-a.v*du/dv;
      if (u>=0 && u<=width) return true;
    }
    for (const end of [0,width]) {
      const t=clamp(((end-a.u)*du-a.v*dv)/travel,0,1);
      if (Math.hypot(a.u+du*t-end,a.v+dv*t)<=r) return true;
    }
    return false;
  }

  function makeLeaf(T,side,w,h,metal,glass,frameColor) {
    const pivot=new T.Group(),cube=new T.BoxGeometry(),positions=[],normals=[],colors=[],indices=[];
    const corners=cube.attributes.position,faces=cube.attributes.normal;
    function rail(x,y,z,sx,sy,sz,color=frameColor) {
      const at=positions.length/3, tint=new T.Color(color);
      for(let i=0;i<corners.count;i++){
        positions.push(side*x+sx*corners.getX(i),y+sy*corners.getY(i),z+sz*corners.getZ(i));
        normals.push(faces.getX(i),faces.getY(i),faces.getZ(i));
        colors.push(tint.r,tint.g,tint.b);
      }
      for(const index of cube.index.array)indices.push(at+index);
    }
    const stile=.044, head=.07, bottom=.10, gap=.012;
    for(const x of [stile*.5,w-stile*.5])rail(x,(h+gap)*.5,0,stile,h-gap,2*halfDepth);
    rail(w*.5,h-head*.5,0,w-2*stile,head,2*halfDepth);
    rail(w*.5,gap+bottom*.5,0,w-2*stile,bottom,2*halfDepth);
    // Glazing beads, two-sided pulls, and small exposed hinge knuckles all rotate with the frame.
    for(const x of [stile+.006,w-stile-.006])rail(x,(h-head+bottom+gap)*.5,0,.012,h-head-bottom-gap,.032,"#475250");
    const handle=w-Math.min(.115,w*.18);
    for(const sideZ of [-1,1]){
      for(const y of [.90,1.17])rail(handle,y,sideZ*.060,.021,.021,.078,"#89928e");
      rail(handle,1.035,sideZ*.095,.026,.304,.027,"#c5cbc8");
    }
    for(const y of [.28,h-.30])rail(.014,y,0,.030,.085,.071,"#8d9896");
    const frame=new T.BufferGeometry();
    frame.setAttribute("position",new T.Float32BufferAttribute(positions,3));
    frame.setAttribute("normal",new T.Float32BufferAttribute(normals,3));
    frame.setAttribute("color",new T.Float32BufferAttribute(colors,3));frame.setIndex(indices);
    const bars=new T.Mesh(frame,metal);
    bars.name="door-frame-and-pulls";bars.castShadow=true;bars.receiveShadow=true;
    const pane=new T.Mesh(cube,glass);
    pane.name="door-glass";pane.position.set(side*w*.5,(h-head+bottom+gap)*.5,0);
    pane.scale.set(w-2*stile,h-head-bottom-gap,.009);
    pivot.add(bars,pane);
    return pivot;
  }

  function create(T,parent,{width,height,leaves:count=2,hinge="left",frameColor="#b7bebb",glassColor="#78948f"}) {
    if (!(width>.4 && height>1.3 && [1,2].includes(count))) throw Error("Invalid push door dimensions");
    const group=new T.Group(),leaves=[];
    group.name="push-door";parent.add(group);
    const metal=new T.MeshStandardMaterial({vertexColors:true,roughness:.42,metalness:.37});
    const glass=new T.MeshStandardMaterial({color:glassColor,roughness:.21,metalness:.05,transparent:true,opacity:.23,depthWrite:false});
    for(let i=0;i<count;i++){
      const side=(count===2 ? i===0 : hinge==="left") ? 1 : -1;
      const hingeX=-side*(width*.5-.008),w=width/count-.016;
      const mesh=makeLeaf(T,side,w,height,metal,glass,frameColor);
      mesh.position.x=hingeX;mesh.name=side===1?"left-leaf":"right-leaf";group.add(mesh);
      // Moment of inertia of a rectangular panel about its edge, in kg m².
      const mass=18*w*height;
      leaves.push({hingeX,side,width:w,inertia:mass*w*w/3,angle:0,omega:0,mesh});
    }
    function blocks(x,z,bodyRadius=radius) {
      return leaves.some(leaf=>contact(leaf,x,z).distance < bodyRadius+halfDepth);
    }
    function blocksMove(x0,z0,x1,z1,bodyRadius=radius) {
      return leaves.some(leaf=>sweep(contact(leaf,x0,z0),contact(leaf,x1,z1),leaf.width,bodyRadius+halfDepth));
    }
    // Submit the intended movement once, before testing full/axis collision candidates.
    // An impulse requires contact and motion into the leaf. Proximity alone does nothing.
    function push(x0,z0,x1,z1,seconds) {
      let pushed=false;
      if (!(seconds>0)) return false;
      for(const leaf of leaves){
        const a=contact(leaf,x0,z0),b=contact(leaf,x1,z1),normalTravel=b.v-a.v;
        if (!normalTravel || a.v*normalTravel>0 || !sweep(a,b,leaf.width,radius+halfDepth)) continue;
        const touchTime=clamp((Math.sign(a.v)*(radius+halfDepth)-a.v)/normalTravel,0,1);
        const arm=clamp(a.u+(b.u-a.u)*touchTime,0,leaf.width);
        const speed=normalTravel/seconds,relative=speed-leaf.omega*arm;
        if(relative*speed<=0)continue;
        const force=clamp(relative*165,-500,500);
        leaf.omega=clamp(leaf.omega+arm*force*seconds/leaf.inertia,-5.2,5.2);
        if(arm>.005)pushed=true;
      }
      return pushed;
    }
    function obstructs(leaf,next,x,z) {
      if(!Number.isFinite(x)||!Number.isFinite(z))return false;
      const after=contact(leaf,x,z,next).distance;
      return after<radius+halfDepth && after<contact(leaf,x,z).distance;
    }
    // Ease toward the touching player's most recent hinge sample between room snapshots.
    function follow(sample,age,dt,x,z,others) {
      const blend=1-Math.exp(-25*dt);
      leaves.forEach((leaf,i)=>{
        const velocity=sample[3+2*i]*.1;
        const target=clamp(sample[2+2*i]*.01+age*velocity,-stopAngle,stopAngle);
        const next=leaf.angle+(target-leaf.angle)*blend;
        if(obstructs(leaf,next,x,z) || others?.some(p=>obstructs(leaf,next,p.x,p.z)))return;
        leaf.angle=next;leaf.omega+=(velocity-leaf.omega)*blend;leaf.mesh.rotation.y=-next;
      });
    }
    // Older relays omit hinge samples. The interpolated visitor already occupies the next
    // position, so turn the leaf far enough ahead of that shoulder along the observed crossing.
    function replay(x,z,dz,direction,dt,viewerX,viewerZ) {
      const progress=z*direction;
      for(const leaf of leaves){
        const along=(x-leaf.hingeX)*leaf.side,sign=direction*leaf.side;
        if(along<0 || along>leaf.width+radius || progress< -radius-.08 || progress>leaf.width+radius)continue;
        const advance=progress+Math.min(.18,Math.abs(dz)*2);
        const target=clamp(Math.atan2(advance,along)+Math.asin(Math.min(.99,(radius+halfDepth)/Math.hypot(advance,along))),0,stopAngle);
        const current=sign*leaf.angle;
        if(current<-.18 || target<=current)continue;
        const speed=Math.min(5.2,(target-current)/dt);
        const next=leaf.angle+sign*speed*dt;
        if(obstructs(leaf,next,viewerX,viewerZ))continue;
        leaf.angle=next;leaf.omega=sign*Math.max(sign*leaf.omega,speed);leaf.mesh.rotation.y=-next;
      }
    }
    function tick(seconds,x,z,others) {
      if (!(seconds>0))return;
      const steps=Math.ceil(Math.min(.1,seconds)*120),dt=Math.min(.1,seconds)/steps;
      for(const leaf of leaves){
        if(!leaf.angle && !leaf.omega)continue;
        for(let i=0;i<steps;i++){
          // A damped closer slows the return as the door approaches the jamb.
          leaf.omega+=(-4.7*leaf.angle-2.8*leaf.omega)*dt;
          let next=leaf.angle+leaf.omega*dt;
          if(Math.abs(next)>stopAngle){next=Math.sign(next)*stopAngle;leaf.omega=0;}
          if(obstructs(leaf,next,x,z)||others?.some(p=>obstructs(leaf,next,p.x,p.z))){leaf.omega=0;break;}
          if(leaf.angle*next<0 || (Math.abs(next)<.0009 && Math.abs(leaf.omega)<.003)){
            leaf.angle=0;leaf.omega=0;break;
          }
          leaf.angle=next;
        }
        leaf.mesh.rotation.y=-leaf.angle;
      }
    }
    function dispose() {
      group.removeFromParent();
      group.traverse(object=>object.geometry?.dispose());
      metal.dispose();glass.dispose();
    }
    return {group,leaves,push,blocks,blocksMove,tick,follow,replay,dispose};
  }
  window.KaistPushDoors={create};
})();
