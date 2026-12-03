export default function makeRoom(T,e,decorate) {
  const view=new T.Group(), unit=new T.BoxGeometry(),pos=[],norm=[],colors=[],idx=[];
  const shared=new T.MeshLambertMaterial({vertexColors:true});
  view.name=e.id+"-lobby";
  function box(x,y,depth,w,h,t,col,angle=0,roll=0) {
    const tint=new T.Color(col),c=Math.cos(angle),s=Math.sin(angle);
    const cr=Math.cos(roll),sr=Math.sin(roll);
    const off=pos.length/3, v=unit.attributes.position,n=unit.attributes.normal;
    for(let i=0;i<v.count;i++) {
      const vx=v.getX(i)*w,vy=v.getY(i)*h,vz=v.getZ(i)*t;
      const lx=cr*vx-sr*vy,nx=cr*n.getX(i)-sr*n.getY(i);
      pos.push(x+c*lx+s*vz,y+sr*vx+cr*vy,-depth-s*lx+c*vz);
      norm.push(c*nx+s*n.getZ(i),sr*n.getX(i)+cr*n.getY(i),-s*nx+c*n.getZ(i));
      colors.push(tint.r,tint.g,tint.b);
    }
    for(const k of unit.index.array)idx.push(off+k);
  }
  let glassMaterial;
  function glass(x,y,d,w,h,angle=0) {
    if(!glassMaterial) {
      glassMaterial=new T.MeshPhongMaterial({color:0x778f90,transparent:true,opacity:.35,
        shininess:80,side:T.DoubleSide,depthWrite:false});
      e.glaze?.(glassMaterial);
    }
    const pane=new T.Mesh(new T.PlaneGeometry(w,h),glassMaterial);
    pane.position.set(x,y,-d);pane.rotation.y=angle;view.add(pane);
  }
  function sign(text,x,y,d,w,h,style={},angle=0) {
    const canvas=document.createElement("canvas"),p=canvas.getContext("2d");
    const density=Math.min(145,768/w,300/h);
    canvas.width=Math.max(24,Math.round(w*density));canvas.height=Math.max(12,Math.round(h*density));
    if(style.paper){p.fillStyle=style.paper;p.fillRect(0,0,canvas.width,canvas.height);}
    let size=Math.floor(canvas.height*.72);
    p.font='600 '+size+'px system-ui,sans-serif';
    size=Math.min(size,Math.floor(size*canvas.width*.92/Math.max(1,p.measureText(text).width)));
    p.font='600 '+size+'px system-ui,sans-serif';
    p.fillStyle=style.ink||"#edede7";p.textAlign="center";p.textBaseline="middle";
    p.fillText(text,canvas.width*.5,canvas.height*.50);
    picture(canvas,x,y,d,w,h,angle);
  }
  function picture(canvas,x,y,d,w,h,angle=0) {
    const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
    const label=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}));
    label.position.set(x,y,-d);label.rotation.y=angle;view.add(label);
  }
  const [left,right,depth]=e.room,height=e.ceiling;
  const wall=e.colors?.wall||"#cfcac0",floor=e.colors?.floor||"#a0988c",ceil=e.colors?.ceiling||"#e6e2d6";
  let startDepth=0;
  for(const [i,[l,r,end]] of e.bands.entries()){
    const span=r-l,length=end-startDepth,center=(startDepth+end)/2;
    box((l+r)/2,-.065,center,span,.13,length,floor);
    box((l+r)/2,height+.06,center,span+.2,.12,length,ceil);
    for(const edge of [l-.065,r+.065])box(edge,height*.5,center,.13,height,length,wall);
    if(i){
      const [oldLeft,oldRight]=e.bands[i-1];
      // Only the shoulders of a setback get end walls. The overlapping bay
      // is an open passage, with the same floor height on both sides.
      for(const [a,b] of [[oldLeft,l],[oldRight,r]]){
        if(a!==b)box((a+b)/2,height/2,startDepth,Math.abs(b-a),height,.13,wall);
      }
    }
    startDepth=end;
  }
  const [backLeft,backRight]=e.bands.at(-1);
  box((backLeft+backRight)/2,height*.5,depth+.065,backRight-backLeft+.23,height,.13,wall);
  if(e.frontWall!==false){
    let start=left;
    for(const {x,width} of e.openings){
      const a=x-width*.5,b=x+width*.5;
      if(a>start)box((start+a)/2,height/2,.02,a-start,height,.07,wall);
      box(x,(height+e.height)/2,.02,width,height-e.height,.07,wall);
      start=b;
    }
    if(right>start)box((start+right)/2,height/2,.02,right-start,height,.07,wall);
  }
  decorate({box,glass,sign,picture});
  unit.dispose();
  const g=new T.BufferGeometry();
  g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setAttribute("normal",new T.Float32BufferAttribute(norm,3));
  g.setAttribute("color",new T.Float32BufferAttribute(colors,3));g.setIndex(idx);g.computeBoundingSphere();
  // Soft contact at the skirting and furniture feet ties the furnishings to the floor.
  // Shade in room metres, independent of the camera and the outdoor shadow tier.
  shared.onBeforeCompile=shader=>{
    shader.uniforms.bounds={value:new T.Vector4(left,right,depth,height)};
    shader.uniforms.entryPlane={value:new T.Vector4(e.x,e.z,e.nx,e.nz)};
    shader.vertexShader="varying vec3 roomPoint;\n"+shader.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\nroomPoint=position;");
    shader.fragmentShader="varying vec3 roomPoint; uniform vec4 bounds,entryPlane;\n"+shader.fragmentShader;
    const obstacles=(e.obstacles||[]).map(([a,b,c,f])=>
      `contact=min(contact,length(max(max(vec2(${a.toFixed(3)},${c.toFixed(3)})-q.xz,q.xz-vec2(${b.toFixed(3)},${f.toFixed(3)})),0.)));`
    ).join("\n");
    shader.fragmentShader=shader.fragmentShader.replace("#include <color_fragment>",`#include <color_fragment>
      vec3 q=roomPoint*vec3(1.,1.,-1.);
      vec2 sideWalls=bounds.xy;
      ${e.bands.slice(1).map(([l,r],i)=>
        `if(q.z>${e.bands[i][2].toFixed(3)})sideWalls=vec2(${l.toFixed(3)},${r.toFixed(3)});`).join("\n")}
      float edge=max(0.,min(min(q.x-sideWalls.x,sideWalls.y-q.x),bounds.z-q.z));
      float contact=edge;
      ${obstacles}
      float skirt=(1.-smoothstep(.025,.62,contact))*(1.-smoothstep(.04,.65,q.y));
      float corner=(1.-smoothstep(.04,.48,edge))*(1.-smoothstep(.02,.46,bounds.w-q.y));
      float grain=fract(sin(dot(floor(q.xz*185.),vec2(11.73,37.13)))*437.54)-.5;
      float detail=1.-smoothstep(.003,.012,max(fwidth(q.x),fwidth(q.z)));
      diffuseColor.rgb*=1.-.28*skirt-.12*corner+.06*grain*detail*(1.-smoothstep(.04,.12,q.y));`);
    shader.fragmentShader=shader.fragmentShader.replace("#include <opaque_fragment>",
      `// The shaded lobby appears darker to an observer standing in daylight outside.
       float exterior=dot(cameraPosition.xz-entryPlane.xy,entryPlane.zw);
       outgoingLight=(outgoingLight+diffuseColor.rgb*.16)*mix(1.,.56,smoothstep(-1.5,2.,exterior));
       #include <opaque_fragment>`);
  };
  // Each room bakes different obstacle footprints into its material.
  shared.customProgramCacheKey=()=>"lobby-"+e.id;
  const walls=new T.Mesh(g,shared);walls.castShadow=walls.receiveShadow=true;view.add(walls);
  return view;
}
