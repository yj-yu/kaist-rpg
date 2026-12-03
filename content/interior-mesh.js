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
  const panes=[];
  function glass(x,y,d,w,h,angle=0) {panes.push([x,y,d,w,h,angle]);}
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
  const height=e.ceiling;
  const wall=e.colors?.wall||"#cfcac0",floor=e.colors?.floor||"#a0988c",ceil=e.colors?.ceiling||"#e6e2d6";
  const rings=e.floorRings.map(ring=>ring.map(([u,d])=>new T.Vector2(u,d)));
  const triangles=T.ShapeUtils.triangulateShape(rings[0],rings.slice(1)),vertices=rings.flat();
  // A single floor and ceiling span concave wings, leaving courtyards open.
  for(const [y,direction,color] of [[0,1,floor],[height,-1,ceil]]){
    const offset=pos.length/3,tint=new T.Color(color);
    for(const v of vertices){pos.push(v.x,y,-v.y);norm.push(0,direction,0);colors.push(tint.r,tint.g,tint.b);}
    for(const [a,b,c] of triangles){
      const p=vertices[a],q=vertices[b],r=vertices[c];
      const winding=(q.x-p.x)*(r.y-p.y)-(r.x-p.x)*(q.y-p.y);
      idx.push(offset+a,offset+(winding*direction>0?b:c),offset+(winding*direction>0?c:b));
    }
  }
  for(const edge of e.edges){
    if(edge.glazed)continue; // The exterior model supplies the fixed glass and transom in this bay.
    const u=(edge.a+edge.c)/2,d=(edge.b+edge.f)/2;
    const window=edge.opening?null:e.wallWindow?.(u,d);
    if(window)glass(u,(window[0]+window[1])/2,d,Math.sqrt(edge.len2),window[1]-window[0],Math.atan2(edge.dy,edge.dx));
    const panels=window?[[0,window[0]],[window[1],height]]:[[edge.opening?e.height:0,height]];
    for(const [base,top] of panels){
      if(top<=base)continue;
      box(u,(top+base)/2,d,Math.sqrt(edge.len2),top-base,.07,wall,Math.atan2(edge.dy,edge.dx));
    }
  }
  const obstacles=[...(e.obstacles||[])];
  function solid(left,right,near,far){obstacles.push([left,right,near,far]);}
  decorate({box,glass,sign,picture,solid});
  if(panes.length){
    const material=new T.MeshPhongMaterial({color:0x778f90,transparent:true,opacity:.35,
      shininess:80,side:T.DoubleSide,depthWrite:false});
    e.glaze?.(material);
    const windows=new T.InstancedMesh(new T.PlaneGeometry(),material,panes.length),pose=new T.Object3D();
    panes.forEach(([x,y,d,w,h,angle],i)=>{
      pose.position.set(x,y,-d);pose.rotation.y=angle;pose.scale.set(w,h,1);pose.updateMatrix();
      windows.setMatrixAt(i,pose.matrix);
    });
    windows.computeBoundingSphere();view.add(windows);
  }
  unit.dispose();
  const g=new T.BufferGeometry();
  g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setAttribute("normal",new T.Float32BufferAttribute(norm,3));
  g.setAttribute("color",new T.Float32BufferAttribute(colors,3));g.setIndex(idx);g.computeBoundingSphere();
  // Bake contact shading in floor coordinates once when the furnishings load.
  // The shader cost stays the same for a small foyer and a floor of reading tables.
  const [left,right,near,far]=e.extent,shade=document.createElement("canvas");
  const scale=Math.min(6,768/Math.max(right-left+2,far-near+2));
  shade.width=Math.ceil((right-left+2)*scale);shade.height=Math.ceil((far-near+2)*scale);
  const g2=shade.getContext("2d");
  g2.fillStyle="#000";g2.fillRect(0,0,shade.width,shade.height);
  g2.setTransform(scale,0,0,scale,(1-left)*scale,(1-near)*scale);
  const boundary=new Path2D(),fixtures=new Path2D();
  for(const v of e.edges)if(!v.opening){boundary.moveTo(v.a,v.b);boundary.lineTo(v.c,v.f);}
  for(const [a,b,c,f] of obstacles)fixtures.rect(a,c,b-a,f-c);
  g2.globalCompositeOperation="lighter";g2.lineJoin="round";
  for(const [width,amount] of [[.94,44],[.57,62],[.27,88],[.12,61]]){
    g2.lineWidth=width;
    g2.strokeStyle=`rgb(${amount},${amount},0)`;g2.stroke(boundary);
    g2.strokeStyle=`rgb(${amount},0,0)`;g2.stroke(fixtures);
  }
  const contact=new T.CanvasTexture(shade);contact.flipY=false;
  const inside={value:0};
  shared.onBeforeCompile=shader=>{
    shader.uniforms.insideFloor=inside;
    shader.uniforms.floorContact={value:contact};
    shader.uniforms.contactUV={value:new T.Vector4(1-left,1-near,scale/shade.width,scale/shade.height)};
    shader.uniforms.entryPlane={value:new T.Vector4(e.x,e.z,e.nx,e.nz)};
    shader.vertexShader="varying vec3 roomPoint;\n"+shader.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\nroomPoint=position;");
    shader.fragmentShader="varying vec3 roomPoint; uniform vec4 contactUV,entryPlane; uniform float insideFloor; uniform sampler2D floorContact;\n"+shader.fragmentShader;
    shader.fragmentShader=shader.fragmentShader.replace("#include <color_fragment>",`#include <color_fragment>
      vec3 q=roomPoint*vec3(1.,1.,-1.);
      vec2 shade=texture2D(floorContact,(q.xz+contactUV.xy)*contactUV.zw).rg;
      float skirt=shade.r*(1.-smoothstep(.04,.65,q.y));
      float corner=shade.g*smoothstep(${(height-.46).toFixed(3)},${height.toFixed(3)},q.y);
      float grain=fract(sin(dot(floor(q.xz*185.),vec2(11.73,37.13)))*437.54)-.5;
      float detail=1.-smoothstep(.003,.012,max(fwidth(q.x),fwidth(q.z)));
      diffuseColor.rgb*=1.-.28*skirt-.12*corner+.06*grain*detail*(1.-smoothstep(.04,.12,q.y));`);
    shader.fragmentShader=shader.fragmentShader.replace("#include <opaque_fragment>",
      `// The shaded lobby appears darker to an observer standing in daylight outside.
       float exterior=dot(cameraPosition.xz-entryPlane.xy,entryPlane.zw);
       outgoingLight=(outgoingLight+diffuseColor.rgb*.16)*mix(1.,.56,(1.-insideFloor)*smoothstep(-1.5,2.,exterior));
       #include <opaque_fragment>`);
  };
  // Each floor has its own ceiling height in the material.
  shared.customProgramCacheKey=()=>"lobby-"+e.id;
  const walls=new T.Mesh(g,shared);walls.castShadow=walls.receiveShadow=true;view.add(walls);
  walls.onBeforeRender=(renderer,scene,camera)=>{
    inside.value=e.containsFloor(camera.position.x,camera.position.z)?1:0;
  };
  e.obstacles=obstacles;
  return view;
}
