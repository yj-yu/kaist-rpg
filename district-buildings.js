/* Shared street-scale materials for Eoeun-dong and Gung-dong. Distances are metres. */
window.KaistDistrictBuildings = function(K) {
  const T=K.T, chunks=new Map(), signs=[], meshes=[];
  const colors=new Map();
  function color(hex){
    if(!colors.has(hex))colors.set(hex,new T.Color(hex));
    return colors.get(hex);
  }
  const size=128, atlas=document.createElement("canvas");atlas.width=8*size;atlas.height=4*size;
  const pen=atlas.getContext("2d");
  const faces={plain:0,brick:1,stone:2,balcony:3,shop:4,side:5,door:6,tile:7,civic:8,glass:9,roof:10,end:11,display:12,ribbon:13,curtain:14,pavers:15,blockwork:16,cladding:17,sash:18,picture:19,storeglass:20,garage:21,condenser:22,curtained:23};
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
    pen.save();pen.translate((id%8)*size,Math.floor(id/8)*size);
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
    if(type==="display"){
      rect(0,0,128,128,"#8c9896");
      for(let i=0;i<3;i++){
        const x=4+i*41;
        const glass=pen.createLinearGradient(0,0,28,115);
        glass.addColorStop(0,"#a7bcbb");glass.addColorStop(.37,"#7b8987");glass.addColorStop(1,"#4f5d5a");
        rect(x,4,38,115,glass);rect(x+3,14,28,2,"#e4dfc0");
        for(let row=0;row<3;row++){
          for(let j=0;j<6;j++){
            const h=5+(i+row+j)%4;
            rect(x+j*6+1,67+row*14-h,4,h,["#d7c69e","#958d6f","#baa09a","#899f94"][(i+row+j)%4]);
          }
          rect(x,68+row*14,38,2,"#b2aca0");
        }
        rect(x+26,4,3,110,"#aebbb65c");
        rect(x+2,104,34,10,"#616866");
        if(i===0){rect(x+4,45,13,17,"#c9c3a7");rect(x+6,49,9,2,"#977c69");}
        if(i===2){rect(x+7,50,15,12,"#a6bcbd");rect(x+9,53,9,3,"#788a8c");}
      }
      rect(0,119,128,9,"#686765");
    }
    if(type==="ribbon"){
      rect(0,0,128,128,"#666667");windowPane(2,14,124,86,4,"#566c75");
      rect(0,106,128,14,"#bdbbb7");rect(0,119,128,9,"#656464");
    }
    if(type==="curtain"){
      rect(0,0,128,128,"#c9d5cd");
      for(let i=0;i<4;i++){
        const x=i*32;rect(x+2,1,29,126,i%2?"#5a9aa3":"#6aaab2");
        const y=i%2?68:43;rect(x+2,y+2,29,29,"#548692");rect(x,y,32,2,"#ced7cd");
        rect(x+4,4,3,120,"#b4d4d045");
      }
    }
    if(type==="pavers"){
      rect(0,0,128,128,"#a5a49e");
      for(let row=0;row<8;row++)for(let j=-1;j<5;j++){
        const v=207+(row*9+j*7+14)%20;
        rect(j*32+(row%2)*16,row*16,31,15,"rgb("+v+","+v+","+(v-3)+")");
      }
    }
    if(type==="blockwork" || type==="cladding"){
      const brick=type==="blockwork",width=brick?32:64,height=brick?9:34;
      rect(0,0,128,128,brick?"#bdb9b5":"#c6c4c0");
      for(let row=0;row*height<128;row++)for(let j=-1;j*width<128;j++){
        const value=231+(row*7+j*3+17)%16;
        rect(j*width+(brick && row%2?width/2:0),row*height,width-1,height-1,"rgb("+value+","+value+","+value+")");
      }
    }
    if(type==="sash" || type==="picture" || type==="storeglass"){
      rect(0,0,128,128,"#b3b3b0");
      rect(2,2,124,121,"#464c4e");
      const glass=pen.createLinearGradient(0,0,30,128);
      glass.addColorStop(0,"#d8e3e6");glass.addColorStop(.53,"#a6b8bd");glass.addColorStop(1,"#798387");
      rect(5,5,118,114,glass);
      pen.fillStyle="#f0f6f61c";pen.beginPath();pen.moveTo(36,5);pen.lineTo(55,5);
      pen.lineTo(19,119);pen.lineTo(6,119);pen.fill();
      if(type!=="picture"){rect(61,4,4,117,"#596063");rect(62,4,1,117,"#dddcd7");}
      if(type==="storeglass"){
        rect(5,6,118,111,"#525c59");
        const interior=pen.createLinearGradient(0,18,0,117);
        interior.addColorStop(0,"#7b8279");interior.addColorStop(.56,"#535f5e");interior.addColorStop(1,"#918778");
        rect(6,19,116,96,interior);rect(9,21,21,4,"#d3c8a5");rect(77,21,13,3,"#ccc2a3");
        rect(8,70,36,3,"#989082");rect(14,73,3,18,"#636563");rect(36,73,3,17,"#666763");
        rect(81,67,36,11,"#8f8471");rect(83,79,33,8,"#787769");
        rect(9,7,112,111,"#b2c8ca28");rect(5,5,118,12,"#94a5a4");
        rect(4,25,120,3,"#747d7a");rect(60,4,4,117,"#616c6a");
        rect(63,4,1,117,"#c6cbc4");rect(66,71,2,18,"#dadbd2");
      }
      rect(0,123,128,5,"#d5d3cb");
    }
    if(type==="curtained"){
      rect(0,0,128,128,"#d0d0c8");rect(3,3,122,120,"#7b8280");
      const light=pen.createLinearGradient(0,0,42,128);
      light.addColorStop(0,"#e6e8dc");light.addColorStop(.46,"#c1d0ca");light.addColorStop(1,"#8da9a7");
      rect(6,6,116,112,light);rect(8,9,38,107,"#d5d9cc");rect(10,9,3,105,"#e4e3d6");
      for(const x of [18,27,38])rect(x,10,2,105,"#bdc6bb");
      rect(62,5,4,115,"#eef0e5");rect(65,5,1,116,"#838d89");rect(1,122,126,5,"#e4dfd2");
    }
    if(type==="garage"){
      const shade=pen.createLinearGradient(0,0,0,128);
      shade.addColorStop(0,"#2b3031");shade.addColorStop(.73,"#494c4a");shade.addColorStop(1,"#8e8c82");rect(0,0,128,128,shade);
      rect(14,24,4,66,"#686a61");rect(90,20,8,69,"#595c58");rect(0,0,128,6,"#5c5d58");
      rect(35,18,18,2,"#aaa99b");rect(0,118,128,10,"#9a978c");
    }
    if(type==="condenser"){
      rect(0,0,128,128,"#a6a5a1");rect(3,3,122,118,"#dedad0");
      pen.fillStyle="#858887";pen.beginPath();pen.arc(85,60,35,0,Math.PI*2);pen.fill();
      for(let i=18;i<112;i+=8)rect(7,i,112,2,"#bcbcb4");
    }
    if(type==="roof"){
      rect(0,0,128,128,"#d3d6cb");rect(0,1,128,1,"#b8c1b6");rect(2,0,1,128,"#bdc4b9");
    }
    pen.restore();
  }
  const texture=new T.CanvasTexture(atlas);texture.colorSpace=T.SRGBColorSpace;
  texture.anisotropy=Math.min(K.tier==="low"?1:4,K.renderer.capabilities.getMaxAnisotropy());
  const material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  material.onBeforeCompile=s=>{
    s.uniforms.streetAtlas={value:texture};
    s.vertexShader="attribute float tileId;varying vec2 streetUv;varying float streetTile;\n"+s.vertexShader;
    s.vertexShader=s.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\nstreetUv=uv;streetTile=tileId;");
    s.fragmentShader="uniform sampler2D streetAtlas;varying vec2 streetUv;varying float streetTile;\n"+s.fragmentShader;
    s.fragmentShader=s.fragmentShader.replace("#include <color_fragment>",`#include <color_fragment>
      float tile=floor(streetTile+.5);
      vec2 origin=vec2(mod(tile,8.),3.-floor(tile/8.));
      vec2 coord=(origin+(.012+.976*fract(streetUv)))/vec2(8.,4.);
      vec4 sampleColor=textureGrad(streetAtlas,coord,dFdx(streetUv)*vec2(.122,.244),dFdy(streetUv)*vec2(.122,.244));
      diffuseColor.rgb*=sampleColor.rgb;`);
  };
  function buf(){return {pos:[],uv:[],rgb:[],tile:[],index:[]};}
  function chunk(x,z){
    const key=Math.floor(x/260)+","+Math.floor(z/260);
    if(!chunks.has(key))chunks.set(key,Object.assign(buf(),{far:buf()}));return chunks.get(key);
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
  const wallColors=["#e5e1d8","#c7c2b7","#a7a59e","#706f70","#393c41","#d8c8ac","#c5ae94",
    "#b99279","#a27b6b","#896b61","#c9cdd1","#a9b1b5","#939ea7","#8aafad","#ccaaaa","#ae4752","#47676a","#3c536b","#9f9b85"];
  const glassColors=["#849399","#7596a0","#819a8e","#9f908c","#9296a2"];
  function add(b,p,holes,base,ground,top){
    const [x,z]=b.c, bucket=chunk(x,z),seed=hash(b.osm||b.n),style=b.style;
    const hanbit=b.district===0 && /^1\d\d(?:;|$)/.test(b.n);
    const office=b.n==="유성구청", hall=b.n==="정심화국제문화회관";
    const palette=palettes[style],tint=mappedColor(b.col,palette[seed%palette.length]);
    const brick=b.mat==="brick"||(!b.mat&&style==="housing"&&seed%3!==0);
    const roof=mappedColor(b.rcol,["#8d9794","#8e9d91","#93958c"][seed%3]);
    const height=top-ground, floors=Math.max(1,b.fl),floorHeight=height/floors;
    const observedGable=b.elevation?.gable;
    const gabled=(observedGable||["gabled","hipped"].includes(b.roof))&&p.length===4&&!holes.length;
    const eave=gabled?top-(observedGable?height*observedGable[3]/100:Math.min(2,height*.22)):top;
    const lengths=p.map(([ax,az],i)=>Math.hypot(p[(i+1)%p.length][0]-ax,p[(i+1)%p.length][1]-az));
    const maxSide=Math.max(...lengths);
    const rodeo=b.streetModel==="rodeo-corner",gym=b.streetModel==="gym-red";
    const annyeong=b.streetModel==="annyeong",eatery=b.streetModel==="eoeun-corner";
    function edge(a,c,i,inner){
      const dx=c[0]-a[0],dz=c[1]-a[1],len=Math.hypot(dx,dz);
      if(len<.05)return;
      const tx=dx/len,tz=dz/len,nx=tz,nz=-tx;
      const at=(s,y,out=0)=>[a[0]+tx*s+nx*out,y,a[1]+tz*s+nz*out];
      const face=(lo,hi,y0,y1,out,id,colour,w=1,h=1)=>quad(bucket,at(lo,y0,out),at(hi,y0,out),at(hi,y1,out),at(lo,y1,out),id,colour,w,h);
      const front=!inner&&i===b.front;
      const survey=!inner && i===b.elevation?.edge ? b.elevation : null;
      const end=style==="tower" && len<maxSide*.58;
      const bays=Math.max(1,Math.round(len/(style==="tower"?3.35:style==="civic"?4.3:3.0)));
      const id=style==="tower"?(end?faces.end:faces.balcony):style==="utility"?faces.plain:
        style==="civic"?(hall&&front?faces.glass:faces.civic):len<2?faces.plain:brick?faces.brick:faces.stone;
      quad(bucket.far,at(0,base),at(len,base),at(len,eave),at(0,eave),id,survey?wallColors[survey.wall]:tint,bays,floors);
      face(0,len,base,ground,0,faces.plain,"#aaa59c");
      function panel(s,y,w,h,text,bg,fg,depth=.16){
        signs.push({where:at(s,y,depth),tx,tz,w,h,text,bg,fg});
      }
      function awning(lo,hi,y,depth,col){
        quad(bucket,at(lo,y,.03),at(hi,y,.03),at(hi,y-.34,depth),at(lo,y-.34,depth),faces.plain,col);
        face(lo,hi,y-.54,y-.34,depth,faces.plain,col);
      }
      if(annyeong && front){
        // The plaza-facing wall has a projecting glazed middle bay above the recessed entrance.
        face(0,len,ground,top,0,faces.tile,"#d5cba9",7,2);
        face(0,len,ground,ground+3.0,.05,faces.stone,"#9d9a8a",7);
        face(len*.25,len*.69,ground+.07,ground+2.9,.09,faces.display,"#dae0d8",3);
        face(len*.32,len*.67,ground+2.85,top+.47,.16,faces.plain,"#e9e2c4");
        face(len*.35,len*.64,ground+3.23,top+.19,.2,faces.curtain,"#e0ece4");
        for(const frac of [.12,.80,.90])face(len*frac-1,len*frac+.55,ground+4.6,ground+6.1,.06,faces.door,"#a5b1aa");
        panel(len*.88,top-.72,3.6,.65,"안녕센터","#e2d8b8","#554d40");
        return;
      }
      const cornerFace=rodeo && i<=2 || gym && i>=1 && i<=3 || eatery && (front || i===1);
      if(cornerFace && !inner){
        const storey=height/floors,wide=len>4;
        face(0,len,ground,ground+storey,0,faces.display,"#f0ece0",Math.max(1,Math.round(len/3.4)));
        face(0,len,ground+storey,top,0,eatery?faces.stone:faces.ribbon,eatery?"#e3d6b5":gym?"#707179":"#e0ded3",bays,floors-1);
        face(0,len,ground+storey-.96,ground+storey+.04,.09,faces.plain,rodeo?"#31343a":gym?"#7f7a77":"#ece7dc");
        if(rodeo){
          face(0,len,ground+storey,ground+storey*1.42,.07,faces.tile,"#c4b9ad",Math.max(1,len/3));
          face(0,len,ground+storey*1.42,ground+storey*1.82,.07,faces.plain,"#dbd0ab");
          if(i===1){
            face(len*.08,len*.92,ground+.05,ground+storey-.98,.10,faces.door,"#d4dcd6");
          }else if(wide){
            const door=i===0?len*.81:len*.12;
            face(door-1.04,door+1.04,ground+.04,ground+storey-1.02,.10,faces.door,"#e3e4d9");
            if(i===0)awning(door-1.9,door+1.8,ground+2.53,.68,"#7a8981");
            for(let n=1;n<4;n++){
              const post=n*len/4;
              face(post-.085,post+.085,ground,ground+storey-.98,.1,faces.plain,"#afa9a1");
            }
          }
          face(0,len,ground+storey*2.12,ground+storey*2.88,.08,faces.plain,"#a24053");
          if(wide){
            panel(len*(i===0?.75:.26),ground+storey-.45,Math.min(4.1,len*.6),.8,"GS25","#282c35","#addef4");
            panel(len*.55,ground+storey*1.58,Math.min(8,len*.8),1.06,"아이센스리그 PC방","#d8bd69","#344b70");
            panel(len*.51,ground+storey*2.52,Math.min(9,len*.88),1.55,"보드게임카페  Red Button","#a24053","#fff2e3");
          }
        }else if(gym){
          for(let f=2;f<=floors;f++)face(0,len,ground+f*storey-.32,ground+f*storey-.18,.09,faces.plain,"#b13843");
          awning(0,len*.75,ground+2.72,.93,"#be3945");
          if(wide){
            panel(len*.40,ground+storey-.43,Math.min(9,len*.75),.82,"솥뚜껑 감자탕","#908c87","#332d2d");
            panel(len*.52,ground+2.7*storey,len*.77,1.17,"GYM RED","#28282c","#f7f7ef");
          }
        }else{
          awning(0,len,ground+2.7,.80,"#a94046");
          if(front)panel(len*.51,ground+storey-.42,len*.9,.82,"앞에 있는 그 대패집","#eee9df","#594646");
          else panel(len*.58,ground+storey-.43,Math.min(4.2,len*.83),.84,"수 노래방","#322d38","#f4cc70");
        }
        return;
      }
      const shop=style==="shop"&&front&&len>2;
      const first=shop?Math.min(eave,ground+floorHeight):ground;
      if(survey){
        const wall=wallColors[survey.wall],span=eave-ground;
        const surface=survey.brick?faces.blockwork:faces.cladding;
        const garageTop=ground+floorHeight*.77;
        const wallStart=survey.parking?garageTop:ground;
        face(0,len,wallStart,eave,0,surface,wall,Math.max(1,len/4),Math.max(1,(eave-wallStart)/3.5));
        // The stored window spans follow the footprint edge. Hand-drawn features run left to right from the street.
        const along=(lo,hi,y0,y1,out,tile,col,w=1)=>face(len*(1-hi/100),len*(1-lo/100),y0,y1,out,tile,col,w);
        const level=y=>ground+span*y/100;
        const glaze=glassColors[survey.glazing??0];
        survey.rows.forEach((pairs,f)=>{
          const [lo,hi]=survey.sills[f],fy=ground+span*f/floors,fh=span/floors;
          if((survey.openings && f>0) || (survey.parking && f===0))return;
          for(let n=0;n<pairs.length;n+=2){
            const x0=len*pairs[n]/100,x1=len*pairs[n+1]/100;
            const tile=f===0 && (shop||survey.stores)?faces.storeglass:(x1-x0<1.25?faces.picture:faces.sash);
            face(x0,x1,fy+fh*lo/100,fy+fh*hi/100,.055,tile,glaze,Math.max(1,Math.round((x1-x0)/2.7)));
          }
        });
        for(const [lo,hi,y0,y1,panes] of survey.openings||[]){
          const width=len*(hi-lo)/100,middle=len*(1-(lo+hi)/200),sill=level(y0),cap=level(y1);
          face(middle-width/2-.06,middle+width/2+.06,sill-.06,cap+.06,.071,faces.plain,"#d4d1c9");
          along(lo,hi,sill,cap,.085,panes>1?faces.curtained:faces.picture,"#e9ece4",Math.max(1,Math.round(panes/2)));
          face(middle-width/2-.14,middle+width/2+.14,sill-.12,sill,.15,faces.plain,"#cccac5");
        }
        for(const [lo,hi,col] of survey.piers||[])along(lo,hi,ground,eave,.085,faces.cladding,col);
        for(const [lo,hi,col] of survey.bands||[])face(0,len,level(lo),level(hi),.10,faces.plain,col);
        for(const [lo,hi,y0,y1] of survey.glass||[])along(lo,hi,level(y0),level(y1),.12,faces.curtain,"#a9bfc3",Math.max(1,Math.round(len*(hi-lo)/900)));
        const fasciaY=survey.fascia?level(survey.fascia):ground+Math.min(span*.82,floorHeight*.97);
        for(const [lo,hi,col,label] of survey.stores||[]){
          const width=len*(hi-lo)/100;
          along(lo,hi,ground+.10,fasciaY-.76,.075,faces.storeglass,"#99a6a4",Math.max(1,Math.round(width/2.65)));
          along(lo,hi,fasciaY-.76,fasciaY,.14,faces.plain,col);
          const frame=survey.storeFrame;
          if(frame && hi-lo>35){
            const left=len*(1-hi/100),right=len*(1-lo/100),door=left+width*.47;
            face(left,left+.10,ground,fasciaY-.76,.12,faces.plain,frame);
            face(right-.10,right,ground,fasciaY-.76,.12,faces.plain,frame);
            face(door-.49,door+.49,ground,fasciaY-.82,.11,faces.door,"#c9ceca");
            face(left,right,ground+.02,ground+.13,.12,faces.plain,frame);
          }
          if(label){
            panel(len*(1-(lo+hi)/200),fasciaY-.38,Math.min(width*.94,label.length*.78),.7,label,col,color(col).getHSL({}).l>.42?"#39373b":"#f3eee3",.16);
            const sign=signs[signs.length-1];sign.inks=survey.inks;
            if(survey.shopMark){sign.bg=survey.shopMark;sign.fg="#f8e9d9";}
            else sign.inkOnly=true;
          }
        }
        if(survey.apron){
          const [lo,hi,col]=survey.apron,left=len*(1-hi/100),right=len*(1-lo/100);
          quad(bucket,at(left,ground+.055,.09),at(right,ground+.055,.09),at(right,ground+.045,.92),at(left,ground+.045,.92),faces.plain,col);
        }
        if(survey.parking){
          const baseColor=survey.parkingBase||wall;
          if(survey.parkingBase)face(0,len,garageTop,level(45),.024,surface,baseColor,Math.max(1,len/4));
          let previous=0;
          for(const [lo,hi] of survey.parking){
            const left=len*(1-hi/100),right=len*(1-lo/100),depth=-Math.min(2.1,(right-left)*.35);
            if(lo>previous)along(previous,lo,ground,garageTop,0,surface,baseColor);
            face(left,right,ground,garageTop,depth,faces.garage,"#d5d4cc");
            for(const x of [left,right])quad(bucket,at(x,ground),at(x,ground,depth),at(x,garageTop,depth),at(x,garageTop),faces.plain,"#a6a499");
            quad(bucket,at(left,garageTop),at(right,garageTop),at(right,garageTop,depth),at(left,garageTop,depth),faces.plain,"#8d8a82");
            previous=hi;
          }
          if(previous<100)along(previous,100,ground,garageTop,0,surface,baseColor);
        }
        for(const [cx,cy] of survey.ac||[]){
          const center=len*(1-cx/100),y=level(cy);
          face(center-.42,center+.42,y-.28,y+.28,.17,faces.condenser,"#e5e0d6");
        }
        if(survey.rounded){
          const [lo,hi,col]=survey.rounded;
          for(let f=1;f<floors;f++){
            const y=ground+span*f/floors,fh=span/floors;
            for(let j=0;j<5;j++){
              const left=len*(1-hi/100)+len*(hi-lo)*j/500,right=left+len*(hi-lo)/500;
              const d0=.12+.52*Math.sin(Math.PI*j/5),d1=.12+.52*Math.sin(Math.PI*(j+1)/5);
              for(const [bot,cap,tile,tint] of [[0,.28,faces.cladding,col],[.28,.84,faces.picture,glaze],[.84,1,faces.cladding,col]])
                quad(bucket,at(left,y+fh*bot,d0),at(right,y+fh*bot,d1),at(right,y+fh*cap,d1),at(left,y+fh*cap,d0),tile,tint);
            }
          }
        }
        if(survey.upperLabel){
          const [lo,hi,cy,label,bg,fg]=survey.upperLabel;
          panel(len*(1-(lo+hi)/200),level(cy),len*(hi-lo)/100,Math.min(1.12,floorHeight*.36),label,bg,fg,.18);
        }
        if(survey.awning){
          const [lo,hi,col]=survey.awning;awning(len*(1-hi/100),len*(1-lo/100),fasciaY-.68,.87,col);
        }
        if(survey.gable && !gabled){
          const [lo,mid,hi,rise,col]=survey.gable,outline=q=>len*(1-q/100),tip=at(outline(mid),eave,.10);
          quad(bucket,at(outline(hi),level(100-rise),.1),at(outline(lo),level(100-rise),.1),tip,tip,faces.blockwork,col);
        }
      }else if(shop){
        face(0,len,ground,first,0,faces.display,"#ebebe3",Math.max(1,Math.round(len/3.5)));
        face(0,len,ground+floorHeight*.74,first,.03,faces.plain,["#435050","#e4ddd2","#696059"][seed%3]);
      }
      if(!survey && eave>first+.01)face(0,len,first,eave,0,id,tint,bays,Math.max(1,floors-(shop?1:0)));
      face(0,len,eave-.18,eave+.10,.045,faces.plain,style==="tower"?"#d1d0c4":"#b9b9ad");
      if(style==="tower" && !end && !inner && len>9){
        if(hanbit){
          const groups=Math.max(1,Math.round(len/13.5)),span=len/groups;
          for(let j=0;j<groups;j++){
            const start=(j+.57)*span;
            face(start,start+span*.37,ground,top,.048,faces.stone,"#f2f1e9",2,floors);
          }
        }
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
      if(!survey && style==="housing" && front && len>7 && floors>=2){
        // A single stairwell reads continuously through the separate flats.
        const atBay=len*.20,width=Math.min(1.48,len*.14);
        face(atBay-width/2-.14,atBay+width/2+.14,ground+.22,eave-.42,.045,faces.tile,"#c6beb2",1,floors);
        face(atBay-width/2,atBay+width/2,ground+.48,eave-.60,.071,faces.door,"#afbab7",1,floors);
      }
      if(!front)return;
      const mapped=b.door?Math.max(0,Math.min(len,(b.door[0]-a[0])*tx+(b.door[1]-a[1])*tz)):len/2;
      const dw=Math.min(style==="civic"?2.3:1.25,len*.7);
      const doorPercent=100*(1-mapped/len);
      const inParking=survey?.parking?.some(([lo,hi])=>doorPercent>=lo && doorPercent<=hi);
      if(len>=1.35 && !inParking && !survey?.storeFrame){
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
      const retailStrip=style==="shop" && b.address?.startsWith("대학로151번길 ") && z>=780 && z<=925;
      if(!survey && retailStrip && len>4 && !cornerFace){
        const width=Math.min(len*.82,7.4),mid=len*.53;
        if(seed%3!==0)awning(mid-width/2,mid+width/2,ground+2.68,.75,["#536f65","#a54e47","#b4a17c"][seed%3]);
        const blade=b.upper?.[0]?.[1] || b.shops?.[0];
        if(blade){
          const size=Math.min(2.2,.55+blade.length*.20);
          signs.push({where:at(len-.26,ground+Math.min(5.3,height*.75),size*.52),tx:nx,tz:nz,w:size,h:.80,
            text:blade,bg:"#3c454d",fg:"#ffefd2",both:true});
        }
      }
      if(b.upper && !b.elevation?.stores && !b.elevation?.upperLabel){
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
      const names=(b.shops?.length?b.shops:(b.n&&!hanbit?[b.n]:[])).filter(name=>name!==b.elevation?.upperLabel?.[3]);
      // Older business lists can disagree with the photographed storefront or refer to another wall.
      if(names.length && len>=2.5 && !(b.elevation?.stores?.length)){
        const use=names.slice(0,Math.max(1,Math.floor(len/2.8))), step=len/use.length;
        use.forEach((s,i)=>signs.push({where:at(step*(i+.5),ground+Math.min(height*.78,shop?3.02:4.3),.13),
          tx,tz,w:Math.min(step*.91,Math.max(3.3,s.length*.67),16),h:shop?.83:.78,text:s,
          bg:shop?["#304d4a","#634335","#33404b","#ede4ce"][hash(s)%4]:"#43565b",
          fg:shop&&hash(s)%4===3?"#342f29":"#faf4e4"}));
      }
    }
    for(const r of [p,...holes])r.forEach((a,i)=>edge(a,r[(i+1)%r.length],i,r!==p));
    if(hanbit && maxSide>24){
      // Hanbit's long blocks have small white lift overruns above the stair cores.
      const side=lengths.indexOf(maxSide),a=p[side],c=p[(side+1)%p.length];
      const tx=(c[0]-a[0])/maxSide,tz=(c[1]-a[1])/maxSide;
      for(const f of maxSide>48?[.25,.74]:[.5]){
        const cx=a[0]+(c[0]-a[0])*f-tz*4,cz=a[1]+(c[1]-a[1])*f+tx*4;
        const v=(u,h,d)=>[cx+tx*u-tz*d,top+h,cz+tz*u+tx*d];
        const corners=[[-2.55,-1.7],[2.55,-1.7],[2.55,1.7],[-2.55,1.7]];
        corners.forEach(([u,d],j)=>{const [uu,dd]=corners[(j+1)%4];quad(bucket,v(u,0,d),v(uu,0,dd),v(uu,1.9,dd),v(u,1.9,d),faces.plain,"#dfdfd8");});
        quad(bucket,...corners.map(([u,d])=>v(u,1.9,d)),faces.plain,"#a4aaa6");
      }
    }
    const roofStart=bucket.index.length;
    if(gabled){
      const i=observedGable?b.elevation.edge:(lengths[0]<lengths[1]?0:1),v=[0,1,2,3].map(j=>p[(i+j)%4]);
      const mid=(a,c)=>[(a[0]+c[0])/2,top,(a[1]+c[1])/2],peak0=mid(v[0],v[1]),peak1=mid(v[2],v[3]),low=q=>[q[0],eave,q[1]];
      quad(bucket,low(v[1]),low(v[2]),peak1,peak0,faces.roof,roof);
      quad(bucket,low(v[3]),low(v[0]),peak0,peak1,faces.roof,roof);
      quad(bucket,low(v[0]),low(v[1]),peak0,peak0,observedGable?faces.blockwork:faces.plain,observedGable?.[4]||tint);
      quad(bucket,low(v[2]),low(v[3]),peak1,peak1,faces.plain,tint);
    }else{
      const toVec=r=>r.map(q=>new T.Vector2(...q));
      const tris=T.ShapeUtils.triangulateShape(toVec(p),holes.map(toVec)),all=p.concat(...holes),start=bucket.pos.length/3;
      for(const q of all)point(bucket,[q[0],top,q[1]],[q[0]/6,q[1]/6],roof,faces.roof);
      for(const [a,c,d] of tris)bucket.index.push(start+a,start+d,start+c);
    }
    // Reuse the detailed roof triangles without duplicating the triangulation.
    const remap=new Map(),far=bucket.far;
    for(let i=roofStart;i<bucket.index.length;i++){
      const k=bucket.index[i];
      if(!remap.has(k)){
        remap.set(k,far.tile.length);far.tile.push(bucket.tile[k]);
        far.pos.push(...bucket.pos.slice(3*k,3*k+3));far.rgb.push(...bucket.rgb.slice(3*k,3*k+3));
        far.uv.push(bucket.uv[2*k],bucket.uv[2*k+1]);
      }
      far.index.push(remap.get(k));
    }
  }

  // The orange marker at the university shopping street, by the mapped 151beon-gil junction.
  function rodeoMarker(){
    const corner=K.D.districtSigns && [-972.9,793.4];
    if(!corner)return;
    let x,z;
    for(const offset of [[-3.9,3.8],[-4.2,4.4],[-4.5,4.8]]){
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
    for(const side of [-1,1])for(const [i,text] of [..."궁동로데오거리"].entries())
      signs.push({where:[x,y+3.3-i*.39,z+side*.20],tx:-side,tz:0,w:.37,h:.35,text,bg:"#dd7d2a",fg:"#242c2e"});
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

  // Prisms share the same sector buffer as the walls, including cables above the road.
  function beam(bucket,from,to,r,colour,sides=4){
    const axis=new T.Vector3(...to).sub(new T.Vector3(...from)).normalize();
    const u=new T.Vector3().crossVectors(axis,Math.abs(axis.y)>.9?new T.Vector3(1,0,0):new T.Vector3(0,1,0)).normalize();
    const v=new T.Vector3().crossVectors(axis,u);
    const rim=(p,i)=>{const a=i*Math.PI*2/sides;return p.map((val,k)=>val+r*(u.getComponent(k)*Math.cos(a)+v.getComponent(k)*Math.sin(a)));};
    for(let i=0;i<sides;i++)quad(bucket,rim(from,i),rim(from,i+1),rim(to,i+1),rim(to,i),faces.plain,colour);
  }
  function rodeoUtilities(){
    // The surveyed block runs north–south. Keep the approximation on the verge;
    // streets and mapped shop entrances remain passable at ground level.
    const posts=[];
    for(const [x,z] of [[-976.5,797.2],[-976.6,833],[-976.7,869],[-976.9,904.6]]){
      if(K.buildingAt(x,z))continue;
      const y=K.hAt(x,z),b=chunk(x,z),h=y+8.1;
      beam(b,[x,y-.1,z],[x,h,z],.16,"#a49f90",6);
      beam(b,[x-.9,h-.33,z],[x+.9,h-.33,z],.075,"#707474");
      for(const d of [-.75,0,.75])beam(b,[x+d,h-.4,z],[x+d,h,z],.09,"#a3aeac");
      posts.push([x,h,z]);
    }
    for(let i=1;i<posts.length;i++){
      const a=posts[i-1],c=posts[i],b=chunk(a[0],a[2]);
      for(const [side,drop] of [[-.75,0],[0,0],[.75,0],[-.32,1.55]]){
        let last=[a[0]+side,a[1]-drop,a[2]];
        for(let j=1;j<=4;j++){
          const t=j/4,next=[a[0]+(c[0]-a[0])*t+side,a[1]+(c[1]-a[1])*t-drop-2.6*t*(1-t),a[2]+(c[2]-a[2])*t];
          beam(b,last,next,drop?.041:.023,"#383b3b",3);last=next;
        }
      }
    }
  }
  function annyeongPlaza(){
    const cx=-471.4,cz=815.0,b=chunk(cx,cz);
    const center=(u,d)=>[cx+.906*u+.423*d,cz-.423*u+.906*d];
    const ground=(u,d,h)=>{const [x,z]=center(u,d);return [x,K.hAt(x,z)+h,z];};
    const bands=[[0,3.4,"#aaa69f"],[3.4,4.0,"#d4d1c9"],[4.0,7.5,"#b8887c"],[7.5,8.1,"#dad7cf"],[8.1,10.3,"#999a99"]];
    const radial=(r,theta)=>ground(r*Math.cos(theta),r*Math.sin(theta),.13);
    // A continuous stone apron connects the circular bands to the entrance.
    for(let u=-16;u<16;u+=4)for(let d=-13;d<13;d+=2){
      quad(b,ground(u,d,.06),ground(u+4,d,.06),ground(u+4,d+2,.06),ground(u,d+2,.06),faces.pavers,"#b7b9b6",2,1);
    }
    for(const [lo,hi,colour] of bands){
      for(let j=0;j<40;j++){
        const a=j*Math.PI/20,c=(j+1)*Math.PI/20;
        quad(b,radial(lo,a),radial(lo,c),radial(hi,c),radial(hi,a),faces.pavers,colour,1,Math.max(1,hi-lo));
      }
    }
    for(const u of [-6,-1.7,2.6]){
      for(const shift of [-.65,.65])beam(b,ground(u+shift,10.8,.05),ground(u+shift,10.8,.5),.085,"#525652");
      for(const d of [10.58,10.76,10.94])beam(b,ground(u-.96,d,.52),ground(u+.96,d,.52),.115,"#906f55");
      for(const h of [.72,.86])beam(b,ground(u-.96,11.03,h),ground(u+.96,11.03,h),.10,"#8c6c53");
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
    // Keep consecutive atlas pages local so off-screen blocks can be culled together.
    const sector=s=>Math.floor(s.where[0]/200)*32+Math.floor(s.where[2]/200);
    signs.sort((a,b)=>sector(a)-sector(b));
    const cellH=32;
    for(let n=0;n<signs.length;){
      const page=document.createElement("canvas");page.width=page.height=1024;
      const ctx=page.getContext("2d"),pos=[],uv=[],indices=[];
      ctx.font='600 23px "Malgun Gothic",sans-serif';ctx.textAlign="center";ctx.textBaseline="middle";
      let left=0,top=0;
      for(;n<signs.length;n++){
        const s=signs[n],cellW=Math.min(264,Math.max(32,Math.ceil(ctx.measureText(s.text).width)+9));
        if(left+cellW>page.width){left=0;top+=cellH;}
        if(top+cellH>page.height)break;
        if(!s.inkOnly){ctx.fillStyle=s.bg;ctx.fillRect(left,top,cellW,cellH);}
        ctx.fillStyle=s.fg;
        if(s.inks){
          let cursor=left+(cellW-ctx.measureText(s.text).width)/2;
          [...s.text].forEach((char,j)=>{
            const width=ctx.measureText(char).width;ctx.fillStyle=s.inks[j]||s.fg;
            ctx.fillText(char,cursor+width/2,top+cellH/2);cursor+=width;
          });
        }else ctx.fillText(s.text,left+cellW/2,top+cellH/2,cellW-9);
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
      const mesh=new T.Mesh(g,new T.MeshBasicMaterial({map:tex,alphaTest:.32}));mesh.name="district-signs";meshes.push(mesh);
    }
  }
  function finish(){
    streetSigns();rodeoMarker();rodeoUtilities();annyeongPlaza();furniture();
    for(const [key,b] of chunks){
      const mesh=new T.Mesh(geom(b),material);mesh.name="district-buildings-"+key;
      mesh.receiveShadow=K.renderer.shadowMap.enabled;
      const far=new T.Mesh(geom(b.far),material);
      far.receiveShadow=mesh.receiveShadow;
      const sector=new T.LOD(),center=mesh.geometry.boundingSphere.center;
      sector.position.copy(center);mesh.position.copy(center).negate();far.position.copy(mesh.position);
      sector.name=mesh.name;
      sector.addLevel(mesh,0);
      sector.addLevel(far,mesh.geometry.boundingSphere.radius+(K.tier==="high"?380:230),.08);
      K.scene.add(sector);meshes.push(mesh);
    }
    const firstSign=meshes.length;
    signage();K.scene.add(...meshes.slice(firstSign));return meshes;
  }
  return {add,finish};
};
