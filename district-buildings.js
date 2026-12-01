/* Shared street-scale materials for Eoeun-dong and Gung-dong. Distances are metres. */
window.KaistDistrictBuildings = function(K) {
  const T=K.T, chunks=new Map(), signs=[], meshes=[];
  const colors=new Map();
  function color(hex){
    if(!colors.has(hex))colors.set(hex,new T.Color(hex));
    return colors.get(hex);
  }
  const size=128, atlas=document.createElement("canvas");atlas.width=atlas.height=4*size;
  const pen=atlas.getContext("2d");
  const faces={plain:0,brick:1,stone:2,balcony:3,shop:4,side:5,door:6,tile:7,civic:8,glass:9,roof:10,end:11};
  function rect(x,y,w,h,c){pen.fillStyle=c;pen.fillRect(x,y,w,h);}
  function windowPane(x,y,w,h,columns,glass){
    rect(x-2,y-2,w+4,h+5,"#9c9a92");rect(x,y,w,h,"#414e51");
    const gradient=pen.createLinearGradient(0,y,0,y+h);
    gradient.addColorStop(0,glass);gradient.addColorStop(1,"#657579");
    rect(x+2,y+2,w-4,h-4,gradient);
    for(let i=1;i<columns;i++)rect(x+w*i/columns-1,y,2,h,"#c2c8c2");
    rect(x-2,y+h,w+4,3,"#cad0c8");
  }
  for(const [type,id] of Object.entries(faces)){
    pen.save();pen.translate((id%4)*size,Math.floor(id/4)*size);
    pen.beginPath();pen.rect(0,0,size,size);pen.clip();
    rect(0,0,128,128,"#f6f3ed");
    if(type==="brick"||type==="side"){
      rect(0,0,128,128,"#bca79b");
      for(let y=0;y<16;y++)for(let x=-1;x<5;x++){
        const light=178+((x+7)*(y+5)*17%31);
        rect(x*32+(y%2)*16,y*8,31,7,"rgb("+light+","+(light-39)+","+(light-56)+")");
      }
    }
    if(type==="stone"||type==="tile"||type==="civic"){
      for(let y=0;y<4;y++)for(let x=-1;x<3;x++){
        const c=218+(x+y+4)*3;rect(x*64+(y%2)*32,y*32,63,31,"rgb("+c+","+(c-2)+","+(c-5)+")");
      }
    }
    if(type==="brick"||type==="stone"){windowPane(25,29,76,54,2,"#95b0b3");rect(20,85,87,4,"#b5aca4");}
    if(type==="civic"){windowPane(7,17,114,69,3,"#88a3af");rect(0,97,128,5,"#c2c5bf");}
    if(type==="balcony"){
      rect(1,7,126,101,"#d8d7c9");windowPane(6,12,116,69,4,"#90b5ad");
      rect(6,81,116,19,"#b0bfba");rect(6,83,116,2,"#e3e4da");
      for(let x=10;x<120;x+=14)rect(x,85,2,13,"#c9d2c9");
      rect(0,102,128,9,"#f5f3e6");rect(0,111,128,4,"#a5aaa2");
    }
    if(type==="shop"||type==="glass"){windowPane(3,12,122,105,3,"#93b8bd");rect(4,26,120,3,"#d4d7cd");}
    if(type==="door"){rect(0,0,128,128,"#adb0a7");windowPane(15,9,98,118,2,"#718b8d");rect(60,66,2,14,"#e2dfcd");}
    if(type==="end"){rect(0,0,128,6,"#dcddd4");rect(84,0,22,128,"#bac0ba");windowPane(88,30,16,34,1,"#84a2a1");}
    if(type==="roof"){
      rect(0,0,128,128,"#d3d6cb");rect(0,1,128,1,"#b8c1b6");rect(2,0,1,128,"#bdc4b9");
    }
    pen.restore();
  }
  const texture=new T.CanvasTexture(atlas);texture.colorSpace=T.SRGBColorSpace;
  texture.anisotropy=Math.min(4,K.renderer.capabilities.getMaxAnisotropy());
  const material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  material.onBeforeCompile=s=>{
    s.uniforms.streetAtlas={value:texture};
    s.vertexShader="attribute float tileId;varying vec2 streetUv;varying float streetTile;\n"+s.vertexShader;
    s.vertexShader=s.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\nstreetUv=uv;streetTile=tileId;");
    s.fragmentShader="uniform sampler2D streetAtlas;varying vec2 streetUv;varying float streetTile;\n"+s.fragmentShader;
    s.fragmentShader=s.fragmentShader.replace("#include <color_fragment>",`#include <color_fragment>
      vec2 origin=vec2(mod(streetTile,4.),3.-floor(streetTile/4.));
      vec2 coord=(origin+(.012+.976*fract(streetUv)))*.25;
      vec4 sampleColor=textureGrad(streetAtlas,coord,dFdx(streetUv)*.244,dFdy(streetUv)*.244);
      diffuseColor.rgb*=sampleColor.rgb;`);
  };
  function buf(){return {pos:[],uv:[],rgb:[],tile:[],index:[]};}
  function chunk(x,z){
    const key=Math.floor(x/260)+","+Math.floor(z/260);
    if(!chunks.has(key))chunks.set(key,buf());return chunks.get(key);
  }
  function point(buf,p,uv,hex,tile) {
    const c=color(hex);buf.pos.push(...p);buf.uv.push(...uv);buf.rgb.push(c.r,c.g,c.b);buf.tile.push(tile);
  }
  function quad(buf,a,b,c,d,tile,tint,w=1,h=1){
    const i=buf.pos.length/3;
    for(const [v,uv] of [[a,[0,0]],[b,[w,0]],[c,[w,h]],[d,[0,h]]])point(buf,v,uv,tint,tile);
    buf.index.push(i,i+2,i+1,i,i+3,i+2);
  }
  function geom(b){
    const g=new T.BufferGeometry();
    for(const [name,arr,n] of [["position",b.pos,3],["uv",b.uv,2],["color",b.rgb,3],["tileId",b.tile,1]])
      g.setAttribute(name,new T.Float32BufferAttribute(arr,n));
    g.setIndex(b.index);g.computeVertexNormals();g.computeBoundingSphere();return g;
  }
  function mappedColor(value,fallback){
    if(!value)return fallback;
    return /^#[0-9a-f]{6}$/i.test(value)||Object.hasOwn(T.Color.NAMES,value.toLowerCase())?value:fallback;
  }
  function hash(str){let n=0;for(const c of String(str))n=(Math.imul(n,31)+c.charCodeAt(0))>>>0;return n;}
  const palettes={housing:["#e3ddd2","#e5d9c9","#e7dbd2","#dbd7ca"],shop:["#f2e8da","#e8e3d8","#d5d1c8"],
    civic:["#ece9df","#deddd2","#e8e4d9"],tower:["#f1eee0","#e4e5db"],utility:["#cecfc5","#c3c0b8"]};
  function add(b,p,holes,base,ground,top){
    const [x,z]=b.c, bucket=chunk(x,z),seed=hash(b.osm||b.n),style=b.style;
    const hanbit=b.district===0 && /^1\d\d(?:;|$)/.test(b.n);
    const office=b.n==="유성구청", hall=b.n==="정심화국제문화회관";
    const palette=palettes[style],tint=mappedColor(b.col,palette[seed%palette.length]);
    const brick=b.mat==="brick"||(!b.mat&&style==="housing"&&seed%3!==0);
    const roof=mappedColor(b.rcol,["#8d9794","#8e9d91","#93958c"][seed%3]);
    const height=top-ground, floors=Math.max(1,b.fl),floorHeight=height/floors;
    const gabled=["gabled","hipped"].includes(b.roof)&&p.length===4&&!holes.length;
    const eave=gabled?top-Math.min(2,height*.22):top;
    const lengths=p.map(([ax,az],i)=>Math.hypot(p[(i+1)%p.length][0]-ax,p[(i+1)%p.length][1]-az));
    const maxSide=Math.max(...lengths);
    function edge(a,c,i,inner){
      const dx=c[0]-a[0],dz=c[1]-a[1],len=Math.hypot(dx,dz);
      if(len<.05)return;
      const tx=dx/len,tz=dz/len,nx=tz,nz=-tx;
      const at=(s,y,out=0)=>[a[0]+tx*s+nx*out,y,a[1]+tz*s+nz*out];
      const face=(lo,hi,y0,y1,out,id,colour,w=1,h=1)=>quad(bucket,at(lo,y0,out),at(hi,y0,out),at(hi,y1,out),at(lo,y1,out),id,colour,w,h);
      const front=!inner&&i===b.front;
      const end=style==="tower" && len<maxSide*.58;
      const bays=Math.max(1,Math.round(len/(style==="tower"?3.35:style==="civic"?4.3:3.0)));
      const id=style==="tower"?(end?faces.end:faces.balcony):style==="utility"?faces.plain:
        style==="civic"?(hall&&front?faces.glass:faces.civic):len<2?faces.plain:brick?faces.brick:faces.stone;
      face(0,len,base,ground+.07,0,faces.plain,"#918d80");
      const shop=style==="shop"&&front&&len>2;
      const first=shop?Math.min(eave,ground+floorHeight):ground;
      if(shop)face(0,len,ground,first,0,faces.shop,"#ebebe3",Math.max(1,Math.round(len/3.5)));
      if(eave>first+.01)face(0,len,first,eave,0,id,tint,bays,Math.max(1,floors-(shop?1:0)));
      face(0,len,eave-.18,eave+.10,.045,faces.plain,style==="tower"?"#d1d0c4":"#b9b9ad");
      if(style==="tower" && !end && !inner && len>9){
        // One balcony slab per floor spans many bays. The enclosed glazing is inset behind its rim.
        for(let f=1;f<=floors;f++){
          const y=ground+height*f/floors;
          quad(bucket,at(0,y,.04),at(len,y,.04),at(len,y,.32),at(0,y,.32),faces.plain,"#e1e1d4");
          face(0,len,y-.13,y,.32,faces.plain,"#d3d5c9");
        }
      }
      if(hanbit && end){
        face(0,len,ground,ground+Math.min(6,height*.22),.04,faces.plain,"#a88973");
        if(len>7)signs.push({where:at(len*.47,top-height*.22,.15),tx,tz,w:Math.min(len*.8,8.8),h:3,text:"한빛 "+b.n.slice(0,3),bg:"#e9e6dc",fg:"#50575a"});
      }
      if(!front)return;
      const mapped=b.door?Math.max(0,Math.min(len,(b.door[0]-a[0])*tx+(b.door[1]-a[1])*tz)):len/2;
      const dw=Math.min(style==="civic"?2.3:1.25,len*.7);
      if(len>=1.35){
        const door=at(mapped,ground,.06),sill=Math.min(eave-1,K.roadAt?.(door[0]+nx,door[2]+nz)?.surfaceY??K.hAt(door[0]+nx,door[2]+nz));
        face(mapped-dw/2,mapped+dw/2,sill,sill+Math.min(2.35,height*.8),.065,faces.door,"#e9e7dd");
      }
      if((office||hall) && len>5){
        const width=Math.min(len-1,office?14:19),mid=len/2,cy=ground+Math.min(height*.72,3.8);
        const slices=office?8:1,depth=office?3:2.2;
        for(let t=0;t<slices;t++){
          const u=t/slices,v=(t+1)/slices,l=mid+width*(u-.5),r=mid+width*(v-.5);
          const h1=cy+(office?.85*Math.sin(Math.PI*u):0),h2=cy+(office?.85*Math.sin(Math.PI*v):0);
          quad(bucket,at(l,h1),at(r,h2),at(r,h2,depth),at(l,h1,depth),faces.plain,"#c8d5d4");
          quad(bucket,at(l,h1-.19,depth),at(r,h2-.19,depth),at(r,h2,depth),at(l,h1,depth),faces.plain,"#aaaead");
        }
      }
      if(b.address && len>3.2){
        const num=b.address.split(" ").at(-1);
        if(/^\d+[\d-]*$/.test(num))signs.push({where:at(Math.min(len-.35,mapped+dw*.65+.3),ground+2.05,.14),
          tx,tz,w:.48,h:.28,text:num,bg:"#25467a",fg:"#faf8eb"});
      }
      if(b.upper){
        const floors=new Map();
        for(const [f,name] of b.upper) {
          if(f<=b.fl){if(!floors.has(f))floors.set(f,[]);floors.get(f).push(name);}
        }
        for(const [f,names] of floors){
          const shown=names.slice(0,Math.max(1,Math.floor(len/4.4))),w=len/shown.length;
          shown.forEach((name,j)=>signs.push({where:at(w*(j+.5),ground+(f-1)*floorHeight+.52,.14),
            tx,tz,w:Math.min(w*.85,7.5),h:.67,text:name,bg:"#4b5154",fg:"#f5e8d6"}));
        }
      }
      const names=b.shops?.length?b.shops:(b.n&&!hanbit?[b.n]:[]);
      if(names.length && len>=2.5){
        const use=names.slice(0,Math.max(1,Math.floor(len/2.8))), step=len/use.length;
        use.forEach((s,i)=>signs.push({where:at(step*(i+.5),ground+Math.min(height*.78,shop?3.02:4.3),.13),
          tx,tz,w:Math.min(step*.91,Math.max(3.3,s.length*.67),16),h:shop?.83:.78,text:s,
          bg:shop?["#304d4a","#634335","#33404b","#ede4ce"][hash(s)%4]:"#43565b",
          fg:shop&&hash(s)%4===3?"#342f29":"#faf4e4"}));
      }
    }
    for(const r of [p,...holes])r.forEach((a,i)=>edge(a,r[(i+1)%r.length],i,r!==p));
    if(gabled){
      const i=lengths[0]<lengths[1]?0:1,v=[0,1,2,3].map(j=>p[(i+j)%4]);
      const mid=(a,c)=>[(a[0]+c[0])/2,top,(a[1]+c[1])/2],peak0=mid(v[0],v[1]),peak1=mid(v[2],v[3]),low=q=>[q[0],eave,q[1]];
      quad(bucket,low(v[1]),low(v[2]),peak1,peak0,faces.roof,roof);
      quad(bucket,low(v[3]),low(v[0]),peak0,peak1,faces.roof,roof);
      quad(bucket,low(v[0]),low(v[1]),peak0,peak0,faces.plain,tint);
      quad(bucket,low(v[2]),low(v[3]),peak1,peak1,faces.plain,tint);
    }else{
      const toVec=r=>r.map(q=>new T.Vector2(...q));
      const tris=T.ShapeUtils.triangulateShape(toVec(p),holes.map(toVec)),all=p.concat(...holes),start=bucket.pos.length/3;
      for(const q of all)point(bucket,[q[0],top,q[1]],[q[0]/6,q[1]/6],roof,faces.roof);
      for(const [a,c,d] of tris)bucket.index.push(start+a,start+d,start+c);
    }
  }

  // The orange marker at the university shopping street, by the mapped 151beon-gil junction.
  function rodeoMarker(){
    const corner=K.D.districtSigns && [-972.9,793.4];
    if(!corner)return;
    let x,z;
    for(const offset of [[5,5],[6,6],[7,7],[-6,6],[6,-6]]){
      const px=corner[0]+offset[0],pz=corner[1]+offset[1];
      if(!K.buildingAt(px,pz)&&!["residential","tertiary","secondary","service"].includes(K.roadAt(px,pz)?.type)){
        x=px;z=pz;break;
      }
    }
    if(x==null)return;
    const b=chunk(x,z),y=K.hAt(x,z),body=[[-.43,0],[.43,0],[.43,3.4],[.9,2.95],[1.23,3.3],[0,4.65],[-1.23,3.3],[-.9,2.95],[-.43,3.4]];
    const vertex=(a,d)=>[x+a[0],y+a[1],z+d];
    const tris=T.ShapeUtils.triangulateShape(body.map(q=>new T.Vector2(...q)),[]);
    for(const d of [-.18,.18])for(const t of tris){
      const i=b.pos.length/3;
      for(const k of t)point(b,vertex(body[k],d),[0,0],"#e98129",faces.plain);
      b.index.push(i,i+1,i+2);
    }
    body.forEach((a,i)=>{const c=body[(i+1)%body.length];quad(b,vertex(a,-.18),vertex(c,-.18),vertex(c,.18),vertex(a,.18),faces.plain,"#a9561e");});
    for(const d of [-.19,.19]){
      quad(b,vertex([-.43,0],d),vertex([.43,0],d),vertex([.43,.62],d),vertex([-.43,.62],d),faces.plain,"#ae3831");
    }
    [..."궁동로데오거리"].forEach((text,i)=>signs.push({where:[x,y+3.3-i*.39,z+.20],tx:1,tz:0,w:.37,h:.35,text,bg:"#dd7d2a",fg:"#242c2e",both:true}));
  }
  function streetSigns(){
    const drive=new Set(["primary","secondary","tertiary","unclassified","residential","service","living_street"]);
    for(const [x,z,names] of K.D.districtSigns||[]){
      let site;
      for(let r=3;r<=16&&!site;r+=1.5)for(let j=0;j<16;j++){
        const a=j*Math.PI/8,nx=Math.cos(a),nz=Math.sin(a),px=x+r*nx,pz=z+r*nz;
        if(K.buildingAt(px,pz)||drive.has(K.roadAt(px,pz)?.type)||K.waterAt?.(px,pz)!=null)continue;
        site=[px,pz,nx,nz];break;
      }
      if(!site)continue;
      const [px,pz,nx,nz]=site,y=K.hAt(px,pz),b=chunk(px,pz);
      for(let i=0;i<4;i++){
        const a=i*Math.PI/2, c=a+Math.PI/2;
        const q=(v,h)=>[px+.075*Math.cos(v),y+h,pz+.075*Math.sin(v)];
        quad(b,q(a,0),q(c,0),q(c,3.32),q(a,3.32),faces.plain,"#858d88");
      }
      names.slice(0,2).forEach((name,i)=>signs.push({where:[px,y+3.05-i*.38,pz],tx:i?nx:-nz,tz:i?nz:nx,
        w:Math.min(2.9,.21*name.length+.65),h:.34,text:name,bg:"#235680",fg:"#f6f4e2",both:true}));
    }
  }

  function furniture(){
    for(const [kind,x,z,name] of K.D.districtFurniture||[]){
      const y=K.hAt(x,z),b=chunk(x,z);
      function box(dx,dz,lo,hi,col){
        const p=[[-dx,-dz],[dx,-dz],[dx,dz],[-dx,dz]],at=(q,h)=>[x+q[0],y+h,z+q[1]];
        p.forEach((q,i)=>{const r=p[(i+1)%4];quad(b,at(q,lo),at(r,lo),at(r,hi),at(q,hi),faces.plain,col);});
        quad(b,at(p[0],hi),at(p[1],hi),at(p[2],hi),at(p[3],hi),faces.plain,col);
      }
      if(kind==="stop"){
        box(.055,.055,0,2.67,"#8a9898");
        signs.push({where:[x,y+2.35,z],tx:1,tz:0,w:1.45,h:.52,text:name||"버스정류장",bg:"#225c77",fg:"#fffcec",both:true});
      }else if(kind==="bollard"){
        box(.085,.085,0,.78,"#505556");box(.087,.087,.56,.65,"#ddcc94");
      }else{
        box(.48,.14,0,.40,"#686d6c");box(.9,.24,.40,.48,"#9b7f62");
      }
    }
  }
  function signage(){
    const cellH=32;
    for(let n=0;n<signs.length;){
      const page=document.createElement("canvas");page.width=page.height=1024;
      const ctx=page.getContext("2d"),pos=[],uv=[],indices=[];
      ctx.font='600 23px "Malgun Gothic",sans-serif';ctx.textAlign="center";ctx.textBaseline="middle";
      let left=0,top=0;
      for(;n<signs.length;n++){
        const s=signs[n],cellW=Math.min(264,Math.max(32,Math.ceil(ctx.measureText(s.text).width)+12));
        if(left+cellW>page.width){left=0;top+=cellH;}
        if(top+cellH>page.height)break;
        ctx.fillStyle=s.bg;ctx.fillRect(left,top,cellW,cellH);
        ctx.fillStyle=s.fg;
        ctx.fillText(s.text,left+cellW/2,top+cellH/2,cellW-14);
        const [x,y,z]=s.where,a=s.w/2,b=s.h/2;
        for(const dir of s.both?[1,-1]:[1]){
          const i=pos.length/3;
          for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
            pos.push(x+s.tx*u*a*dir+s.tz*dir*.007,y+b*v,z+s.tz*u*a*dir-s.tx*dir*.007);
            uv.push((left+2+(1-u)*.5*(cellW-4))/page.width,1-(top+2+(1-v)*.5*(cellH-4))/page.height);
          }
          indices.push(i,i+2,i+1,i,i+3,i+2);
        }
        left+=cellW;
      }
      const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setAttribute("uv",new T.Float32BufferAttribute(uv,2));g.setIndex(indices);
      const tex=new T.CanvasTexture(page);tex.colorSpace=T.SRGBColorSpace;
      const mesh=new T.Mesh(g,new T.MeshBasicMaterial({map:tex}));mesh.name="district-signs";meshes.push(mesh);
    }
  }
  function finish(){
    streetSigns();rodeoMarker();furniture();
    for(const [key,b] of chunks){
      const mesh=new T.Mesh(geom(b),material);mesh.name="district-buildings-"+key;
      mesh.receiveShadow=K.renderer.shadowMap.enabled;
      meshes.push(mesh);
    }
    signage();K.scene.add(...meshes);return meshes;
  }
  return {add,finish};
};
