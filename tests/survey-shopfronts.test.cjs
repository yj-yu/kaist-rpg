// Targeted regression checks for surveyed businesses and road clearance.
const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const vm=require("node:vm");
const window={THREE:require("../three.min.js"),KaistRoadData:{planting:[],crossings:[],humps:[]}};
for(const file of ["street-elevations","district-map","realism-district-kit","realism-eoeun","realism-gung-east"]){
  vm.runInNewContext(fs.readFileSync(require.resolve("../"+file+".js"),"utf8"),{window});
}
const town=structuredClone(require("../content/districts/map.json"));
const city=window.KaistDistrictMap(structuredClone(require("../campus.json")),town);
const id="6bbe93e2-e5f0-4cfd-abd2-d8ee594d2b66";

test("Rodeo 19 aligns with the adjacent frontage and leaves the surveyed street clear",()=>{
  const matches=city.b.filter(b=>b.osm===id);
  assert.equal(matches.length,1);
  const b=matches[0];
  assert.equal(b.style,"shop");
  assert.equal(b.footprintSource,"streetview-estimate");
  assert.equal(b.fl,window.KAIST_REALISM.gungEast["osm:"+id].floors);
  const cam=require("./rodeo-cameras.cjs").find(v=>v.name==="rodeo-19");
  const xs=b.p.map(p=>p[0]),zs=b.p.map(p=>p[1]);
  assert(cam.z>Math.min(...zs)&&cam.z<Math.max(...zs));
  const setback=cam.x-Math.max(...xs);
  assert(setback>4.5&&setback<6.5);
  for(const c of city.b){
    if(c===b)continue;
    const px=c.p.map(p=>p[0]),pz=c.p.map(p=>p[1]);
    if(Math.min(...pz)>=Math.max(...zs)||Math.max(...pz)<=Math.min(...zs))continue;
    assert(Math.max(...px)<=Math.min(...xs)||Math.min(...px)>=Math.max(...xs),String(c.osm));
  }
});

test("Surveyed storefronts preserve separate tenants and residential entries",()=>{
  const {gungEast,eoeun}=window.KAIST_REALISM;
  for(const [key,labels] of [
    [492168258,["theVenti","RA-ON","TABLE TENNIS CLUB"]],[484476111,["Raon Bricks","Tap House"]],
    ["83ecfb6b-bd25-44fd-997b-965b57a46362",["Space Gravity","킹콩","오토바이","싸띠요가"]],
    [1531059559,["삼천리자전거","플라워디자인학원","10"]],[484476106,["EAT-TEN","GLAD Eoeun","18"]],
    [484476105,["SiLab","김치삼겹살","16"]],[484476107,["정직한커피","Roastery Cafe","20"]],
    ["0adf9271-2b52-4120-b460-d6bd5be01c21",["SUBWAY","MAD BURGER","Gong cha","왕건카레"]],
    [id,["OLIVE","YOUNG"]],["addr-3020012200104100012009070",["baskin","BR","robbins"]],
    ["addr-3020012200104220005010918",["크라운","호프"]],
    ["addr-3020012200104060001010898",["우:가"]],
    ["addr-3020012200103930000009267",["RIM STUDY","HAND","DRIP"]],
    [476615327,["정통중화요리","왕 비 성","23"]],
    [476615325,["웨 스 턴","Margarita","Set Menus"]],
    [484476109,["엉클 부대찌개","곱창기획","26"]],
    ["addr-3020012300101000013011586",["M   잡화","HANVIE"]],
    [476612781,["GS25"]],[476612787,["MAMMOTH COFFEE","よしだ"]],[476612796,["아 람 빌"]]
  ]){
    const spec=(gungEast["osm:"+key]||eoeun["osm:"+key]);
    const b=city.b.find(b=>b.osm===key);
    const printed=[],displayed=[];
    const noop=()=>{};
    spec.detail({...spec,polygon:b.p,localPoint:(x,z)=>[x,z],width:18,depth:18,
      groundAt:()=>0,groundOffset:()=>0,walkAt:()=>0,face:noop,box:noop,cylinder:noop,
      sign(s,x,y,z,w,h,colors){
        printed.push(s);
        if(["정통중화요리","왕 비 성","웨 스 턴","Margarita","Set Menus"].includes(s))
          assert.equal(colors.paper,null,s+" should use the underlying fascia");
      },display:(p,s)=>displayed.push(s),glazing:noop,shopGlass:noop});
    for(const label of labels)assert(printed.includes(label),label);
    if(key===476612796||key==='addr-3020012200104060001010898')assert.equal(displayed.length,0);
    else assert(displayed.length>0,String(key));
  }
});

test("Daehak-ro 163 driveway stays open without moving the south corner",()=>{
  const b=city.b.find(b=>b.osm==="addr-3020012200104060001010898");
  assert.equal(b.footprintSource,"streetview-estimate");
  assert(Math.min(...b.p.map(p=>p[1]))>882);
  assert.equal(Math.max(...b.p.map(p=>p[1])),893.8);
  for(let i=0;i<2;i++)
    assert(Math.abs(b.c[i]-b.p.reduce((sum,p)=>sum+p[i]/4,0))<1e-6);
});

test("Gungdong-ro 18beon-gil 14 separates the two shops and stops yellow trim below the sign",()=>{
  const b=city.b.find(b=>b.osm==="04ebc37c-99b8-4416-949f-3dbc96a1bf41");
  const {stores,piers,signHeight,fascia,openings}=b.elevation;
  const top=b.h*fascia/100;
  assert.deepEqual(Array.from(stores,s=>s[3]),["TOAST","봉구스 밥버거"]);
  assert(stores[0][1]<stores[1][0]);
  assert(Math.abs(top-4.35)<.1 && Math.abs(top-signHeight-2.86)<.1);
  assert(piers.every(([a,z,,pct])=>a<z && pct*b.h/100<=top-signHeight));
  assert(openings.every(([a,z,lo,hi])=>a<z && lo>=fascia && hi>lo));
});

test("Hanbit planting keeps the driveway clear and the taller tree among smaller ones",()=>{
  const trees=window.KaistRoadData.planting.filter(p=>p.kind==="tree_row" &&
    p.p[0][0]<-720 && p.p[0][0]>-723 && p.p[0][1]>602 && p.p[0][1]<614);
  assert.equal(trees.length,4);
  assert.equal(trees.filter(p=>p.height>8).length,1);
  for(const {p:[[x,z]],widthScale} of trees){
    const u=(x+722.5)*.364+(z-579.6)*.931;
    assert(u>20.5 && u<42.5);
    assert(widthScale>0 && widthScale<1);
  }
});

test("No. 14 retains the shop widths and opens the alley beside no. 8",()=>{
  const shop=city.b.find(b=>b.osm==="04ebc37c-99b8-4416-949f-3dbc96a1bf41");
  const next=city.b.find(b=>b.osm==="0adf9271-2b52-4120-b460-d6bd5be01c21");
  const {edge,stores,openings,numberPier}=shop.elevation;
  assert.deepEqual(Array.from(numberPier),Array.from(shop.elevation.piers[0].slice(0,2)));
  const [x,z]=shop.p[edge], [end,z1]=shop.p[edge+1];
  assert.equal(shop.footprintSource,"streetview-estimate");
  assert.equal(z,z1);
  assert(x-Math.max(...next.p.map(p=>p[0]))>4);
  assert(end-x>7.7 && end-x<8);
  const widths=stores.map(([a,b])=>(b-a)*(end-x)/100);
  assert(Math.abs(widths[0]-1.8)<.05 && Math.abs(widths[1]-5.7)<.1);
  assert(openings.every(([a,b])=>a>=0 && b<=100));
});

test("School forecourt follows the ground and the rail carries both speed notices",()=>{
  const b=city.b.find(b=>b.osm===663363275);
  const spec=window.KAIST_REALISM.eoeun["osm:"+b.osm];
  const notices=[],panels=[];
  const slope=(x,z)=>(x+760)*.016+(z-515)*.006;
  const noop=()=>{};
  spec.detail({...spec,polygon:b.p,localPoint:(x,z)=>[x,z],width:18,depth:18,
    groundAt:slope,groundOffset:slope,walkAt:slope,box:noop,cylinder:noop,glazing:noop,
    sign(label,x,y,z){if(label==="30")notices.push([x,z]);},
    face(points){
      // Separate the wide pedestrian panels from their narrow expansion joints.
      if(points.length!==4 || !points.every(([x,y,z])=>Math.abs(y-slope(x,z)-.135)<1e-6))return;
      const [[x,,z],[a,,b],[u,,v]]=points;
      if(Math.hypot(a-x,b-z)>1 && Math.hypot(u-a,v-b)>2)panels.push(points);
    }});
  assert.equal(notices.length,2);
  assert.equal(panels.length,14);
  assert(Math.hypot(notices[0][0]-notices[1][0],notices[0][1]-notices[1][1])>8);
});

test("Tree grates sit on finished paving without adding steps or raising the walk",()=>{
  const slope=(x,z)=>.07*x-.035*z;
  const faces=[];
  const c={apronAt:slope,walkAt:()=>0,sillReturn(points){faces.push(points);}};
  window.KaistDistrictKit.treeWell({at:(u,h,d)=>[d,h,-u],c},2,5,.46);
  assert.equal(faces.filter(p=>p.length===3).length,12);
  assert.equal(faces.filter(f=>f.every(([x,y,z])=>Math.abs(y-slope(x,z)-.041)<1e-7)).length,48);
  for(const [a,b,d] of faces)
    assert((b[2]-a[2])*(d[0]-a[0])>(b[0]-a[0])*(d[2]-a[2]));
  for(const [x,y,z] of faces.flat()){
    const radius=Math.hypot(x-5,z+2),gap=y-slope(x,z);
    assert(radius<=.460001);
    if(radius>.459)assert(Math.abs(gap-.003)<1e-6);
    else assert(gap>.035 && gap<.042);
  }
});

test("Pruned street trees follow the local pavement and keep stable silhouettes",()=>{
  function build(leaves,seed=.62){
    const faces=[];
    const e={at:(u,h,d)=>[u,h,d],c:{
      walkAt:(x,z)=>.2*x-.05*z,
      face(points,color){faces.push({points,color});}
    }};
    window.KaistDistrictKit.streetTree(e,3,4,6,1.8,seed,leaves);
    return faces;
  }
  const bare=build(false),autumn=build(true);
  assert.deepEqual(bare,build(false));
  assert.notDeepEqual(bare,build(false,1.82));
  const shoots=bare.filter(({points:[a,b]})=>Math.abs(Math.hypot(a[0]-b[0],a[2]-b[2])-.024)<1e-7);
  assert.equal(shoots.length,21);
  for(const {points:[,,c,d]} of shoots)
    assert(bare.some(({points:[p,q]})=>p===d && q===c));
  assert.deepEqual(autumn,build(true));
  assert(bare.length<autumn.length && autumn.length<220);
  const points=autumn.flatMap(f=>f.points);
  assert(points.flat().every(Number.isFinite));
  assert(Math.abs(Math.min(...points.map(p=>p[1]))-.36)<1e-6);
  assert(Math.max(...points.map(p=>p[1]))<6.5);
});

test("Eoeun 5 uses the upper board scan without repainting the coffee sign",()=>{
  const b=city.b.find(b=>b.osm===492168258),spec=window.KAIST_REALISM.eoeun["osm:"+b.osm];
  const noop=()=>{},boards=[],rails=[],returns=[],pulls=[],sills=[];
  spec.detail({...spec,elevation:b.elevation,polygon:b.p,localPoint:(x,z)=>[x,z],width:18,depth:18,
    groundAt:()=>0,groundOffset:()=>0,walkAt:()=>0,box:noop,cylinder:noop,
    sign:noop,display:noop,shopGlass:noop,glazing:noop,
    face(p,tint){
      if(tint==="#453f42")rails.push(p);
      if(tint==="#473d47")returns.push(p);
      if(tint==="#817781")sills.push(p);
      if(tint==="#c4c6c1" && p[0][1]===.77)pulls.push(p);
      if(p[0][1]===3.14 || p[0][1]===4.41)boards.push([p[0][1],tint]);
    }});
  assert(boards.some(([h,c])=>h===4.41 && c===b.elevation.fasciaScan[1][0][2]));
  assert(boards.some(([h,c])=>h===3.14 && c==="#71459c"));
  assert.equal(rails.length,6);
  assert.equal(returns.length,6);
  assert.equal(sills.length,1);
  assert(Math.abs(Math.hypot(sills[0][0][0]-sills[0][1][0],sills[0][0][2]-sills[0][1][2])-2.92)<1e-6);
  assert(pulls.length>0);
  for(const [[x,,z]] of pulls)
    assert(Math.abs((x+310.2)*4.6+(z-788.5)*.6)>.35*4.64,"pull behind menu");
  for(const [a,,,d] of rails)
    assert(Math.abs(Math.hypot(d[0]-a[0],d[2]-a[2])-(a[1]===10.35?.07:.19))<1e-6);
});

test("Eoeun 16 pairs both sliding frames with four equal panes on each floor",()=>{
  const b=city.b.find(b=>b.osm===484476105),spec=window.KAIST_REALISM.eoeun["osm:"+b.osm];
  const noop=()=>{},panes=[];
  const [[x,z],[a,d]]=b.p,len=Math.hypot(x-a,z-d);
  spec.detail({...spec,polygon:b.p,localPoint:(x,z)=>[x,z],width:18,depth:18,
    groundAt:()=>0,groundOffset:()=>0,walkAt:()=>0,box:noop,cylinder:noop,
    sign:noop,display:noop,shopGlass:noop,face:noop,
    glazing(u,y,v,w){
      if(y>4.74 && Math.abs((u-a)*(z-d)-(v-d)*(x-a))<len*.15)
        panes.push({s:((u-a)*(x-a)+(v-d)*(z-d))/len,y,w});
    }});
  for(const [l,r] of [[1.09,3.78],[4.8,8.2]]){
    const set=panes.filter(p=>p.s>l && p.s<r);
    assert.equal(set.length,8);
    assert.equal(new Set(set.map(p=>p.y)).size,2);
    for(const p of set){
      assert(Math.abs(p.w-(r-l)/4)<1e-7);
      const i=(p.s-l)/p.w-.5;
      assert(Math.abs(i-Math.round(i))<1e-7);
    }
  }
});

test("Eoeun 20 service cables finish inside the three wall sockets above the drive",()=>{
  const b=city.b.find(b=>b.osm===484476107),spec=window.KAIST_REALISM.eoeun["osm:"+b.osm];
  const e=window.KaistDistrictKit.edges({polygon:b.p})[0];
  const noop=()=>{},ends=[],bases=[],socket=[];
  spec.detail({...spec,polygon:b.p,localPoint:(x,z)=>[x,z],width:18,depth:18,
    groundAt:()=>0,groundOffset:()=>0,walkAt:()=>.18,apronAt:()=>.235,box:noop,cylinder:noop,
    sign:noop,display:noop,shopGlass:noop,glazing:noop,
    face(points,tint){
      if(tint==="#575655")bases.push(points);
      if(tint==="#a29b8e")socket.push(points);
      if(tint!=="#303033")return;
      const [x,y,z]=points[1],dx=x-b.p[1][0],dz=z-b.p[1][1];
      if(Math.abs(dx*e.dir[0]+dz*e.dir[1]+8.12)<.001){
        assert(Math.abs(dx*e.n[0]+dz*e.n[1]-.2)<.015);
        ends.push(y);
      }
    }});
  assert.equal(bases.length,16);
  assert.equal(socket.length,9);
  socket.forEach(([a,b,c,d],i)=>{
    assert(Math.abs(a[1]-.325)<1e-7 && Math.abs(b[1]-.38)<1e-7);
    for(const [p,q] of [[d,socket[(i+1)%9][0]],[c,socket[(i+1)%9][1]]])
      assert(p.every((v,k)=>Math.abs(v-q[k])<1e-7));
  });
  assert.equal(ends.length,3);
  for(const [i,h] of [5.2,5.34,6.87].entries())
    assert(Math.abs(ends[i]-(.18-.08+h+1.15))<.045);
});

test("Eoeun 20 has a clear entrance and no second window behind the curtain",()=>{
  const b=city.b.find(b=>b.osm===484476107),spec=window.KAIST_REALISM.eoeun["osm:"+b.osm];
  const e=window.KaistDistrictKit.edges({polygon:b.p})[0];
  const project=([x,y,z])=>{
    const dx=x-b.p[1][0],dz=z-b.p[1][1];
    return [-dx*e.dir[0]-dz*e.dir[1],y,dx*e.n[0]+dz*e.n[1]];
  };
  const panes=[],lids=[],mat=[],slots=[],cups=[],caps=[],channels=[],outer=[],inner=[],noop=()=>{};
  spec.detail({...spec,polygon:b.p,localPoint:(x,z)=>[x,z],width:18,depth:18,
    groundAt:()=>0,groundOffset:()=>0,walkAt:()=>0,box:noop,cylinder:noop,
    sign:noop,display:noop,shopGlass:p=>panes.push(p.map(project)),
    face(p,tint){
      if(tint==='#595045')outer.push(p);
      if(tint==='#4c463e')inner.push(p);
      if(tint==='#89867f')caps.push(p.map(project));
      if(tint==='#807f79')channels.push(p.map(project));
      if(tint==='#49392e')lids.push(p.map(project));
      if(tint==='#211f1e')slots.push(p.map(project));
      if(tint==='#e4d6bf')cups.push(p.map(project));
      if(tint==='#37332e')mat.push(p.map(project));
    },
    glazing(x,y,z){
      const [u,,depth]=project([x,y,z]);
      assert(y>3.3 || u<2.78 || u>7.38 || Math.abs(depth)>.5,"duplicate pane");
    }});
  const [a,bp]=panes.find(([a,b])=>Math.abs(a[2]-b[2])>.75);
  const closedEnd=a[0]+Math.hypot(bp[0]-a[0],bp[2]-a[2]);
  const fixed=panes.filter(([a,b])=>Math.abs(a[2]-b[2])<1e-6 && a[1]<2.94);
  assert.equal(fixed.length,2);
  assert(Math.abs(Math.min(...fixed.flat().map(p=>p[0]))-closedEnd)<1e-6);
  assert.equal(outer.length,4);
  assert.equal(inner.length,4);
  outer.forEach(([a,b,c,d],i)=>{
    assert.deepEqual(inner[i][0],a);
    assert.deepEqual(inner[i][1],b);
    assert(d.every((v,j)=>Math.abs(v+inner[i][3][j]-2*a[j])<1e-7));
  });
  assert.equal(caps.length,12);
  assert.equal(channels.length,12);
  for(const [i,[a,b,c,d]] of caps.entries()){
    assert(Math.abs(a[2]-.035)<1e-7 && Math.abs(b[2]+.115)<1e-7);
    assert(c[1]>a[1] && Math.abs(d[1]-c[1])<1e-7);
    assert(channels[i].every(p=>Math.abs(p[1]-a[1]-.045)<1e-7));
  }
  assert.equal(lids.length,7);
  assert.equal(slots.length,4);
  assert.equal(cups.length,16);
  for(const [a,b,c,d] of cups){
    assert([a,b].every(([,y,z])=>y===1.11 && z>-.73 && z<-.67));
    assert([c,d].every(([,y,z])=>y<1.252 && y>1.11 && z>-.725));
  }
  assert(slots.flat().every(([u,y,d])=>u>5.162 && u<7.33 && y>.166 && y<.215 && d>.042));
  assert(lids.flat().every(([u,y,d])=>u>2.87 && u<3.85 && y>1.3 && y<2.1 && d> -1.85 && d< -1.605));
  assert.equal(mat.length,1);
  assert(mat[0].every(([u,y,d])=>u>2.82 && u<closedEnd && y<.09 && d<0));
});

test("Eoeun 20 door shoe clears the apron at the rising outer end",()=>{
  const b=city.b.find(b=>b.osm===484476107),spec=window.KAIST_REALISM.eoeun["osm:"+b.osm];
  const e=window.KaistDistrictKit.edges({polygon:b.p})[0],noop=()=>{};
  const depth=(x,z)=>(x-b.p[0][0])*e.n[0]+(z-b.p[0][1])*e.n[1];
  const panes=[];
  const slope=(x,z)=>.08*depth(x,z);
  spec.detail({...spec,polygon:b.p,localPoint:(x,z)=>[x,z],width:18,depth:18,
    groundAt:slope,groundOffset:slope,walkAt:slope,box:noop,cylinder:noop,
    sign:noop,display:noop,face:noop,shopGlass:p=>panes.push(p),glazing:noop});
  const [a,r]=panes.find(([a,b])=>depth(b[0],b[2])-depth(a[0],a[2])>.75);
  assert.equal(a[1],r[1]);
  assert(Math.abs(r[1]-.05-slope(r[0],r[2])-.085-.011)<1e-7);
  assert(Math.abs(depth(...spec.anchor))<.001);
  assert(Math.abs(Math.hypot(...b.p[1].map((v,i)=>v-spec.anchor[i]))-3.32)<.001);
});

test("Eoeun 18 and 20 keep the recessed passages free of storefront glazing",()=>{
  for(const [osm,left,right,depth] of [[484476106,5.32,8.39,3.3],[484476107,.04,2.72,3.7]]){
    const spec=window.KAIST_REALISM.eoeun["osm:"+osm];
    const b=city.b.find(b=>b.osm===osm);
    const [[x,z],[a,d]]=b.p, length=Math.hypot(x-a,z-d);
    const local=([u,y,v])=>[((u-a)*(x-a)+(v-d)*(z-d))/length,y,
      ((u-a)*(z-d)-(v-d)*(x-a))/length];
    const noop=()=>{},floors=[],shopPanes=[],fabric=[],tones=[],rim=[],mounts=[],hems=[],pivots=[],tape=[];
    const sign=[],equipment=[];
    spec.detail({...spec,elevation:b.elevation,polygon:b.p,localPoint:(x,z)=>[x,z],width:18,depth:18,
      groundAt:()=>0,groundOffset:()=>0,walkAt:()=>0,box:noop,cylinder:noop,
      sign:noop,display:noop,
      shopGlass(points){
        const span=points.map(p=>local(p)[0]);
        assert(Math.max(...span)<=left+.01 || Math.min(...span)>=right-.01);
        shopPanes.push(points);
      },
      glazing(x,y,z,w){
        const [u,,offset]=local([x,y,z]);
        if(y<2.6 && Math.abs(offset)<.6)assert(u+w/2<=left+.01 || u-w/2>=right-.01);
      },
      face(points,color){
        assert(points.flat().every(Number.isFinite));
        if(color==="#938c82")hems.push(points.map(local));
        if(color==="#a8a08f"||color==="#b7ae9b")tape.push(points.map(local));
        if(color===b.elevation?.fasciaScan?.[1][0][2])sign.push(points.map(local));
        if(color==="#685b50"||color==="#332e29")equipment.push(...points.map(local));
        if(color==="#6e655a")pivots.push(points.map(local));
        if(color==="#595045")mounts.push(points);
        if(["#9d968c","#a39c91","#a9a296","#ada69a","#b1aa9e","#87817a"].includes(color)){
          fabric.push(points.map(local));
          if(color!=="#87817a")tones.push(color);
        }
        if(color==="#463c39")rim.push(points.map(local));
        if(points.length!==4 || !points.every(p=>p[1]===0))return;
        const coords=points.map(local);
        if(Math.abs(coords[0][0]-left)<.001 && Math.abs(coords[1][0]-right)<.001)
          floors.push(Math.max(...coords.map(p=>Math.abs(p[2]))));
      }});
    assert(floors.some(v=>Math.abs(v-depth)<.001),String(osm));
    if(osm===484476106){
      assert.equal(rim.length,16);
      for(const strip of rim)assert(Math.abs(Math.abs(strip[0][2]-strip[3][2])-.16)<1e-6);
    }
    if(osm===484476107){
      assert(sign.some(p=>Math.abs(p[0][0]-p[1][0])>8 && p[0][1]===3.3));
      assert(equipment.length>0);
      assert(equipment.every(([x,y,z])=>x>=3.8 && x<=4.7 && y>=1.015 && z>.62));
      assert.equal(fabric.length,72);
      assert.equal(tape.length,24);
      for(const [i,[a,b,c,d]] of tape.entries()){
        assert(a[1]===3.115&&d[1]===3.174&&a[0]<b[0]);
        if(i)assert.deepEqual([a,d],[tape[i-1][1],tape[i-1][2]]);
        assert([a,b,c,d].every(p=>p[2]>.12&&p[2]<.30));
      }
      assert.equal(hems.length,24);
      for(let j=0;j<hems.length;j++){
        const [a,b,c,d]=hems[j];
        assert(a[0]<b[0] && a[1]===.215 && d[1]===.273);
        // Positive local depth points into this shop.
        assert(hems[j].every(p=>p[2]>.15));
        if(j)assert.deepEqual([a,d],[hems[j-1][1],hems[j-1][2]]);
      }
      assert.equal(pivots.length,2);
      assert(pivots.flat().every(([x,y,z])=>x>2.72&&x<3 && y>0 && y<2.94 && z<0));
      assert(new Set(tones).size>=4);
      assert.notDeepEqual(tones.slice(0,8),tones.slice(8,16));
      for(let i=0;i<fabric.length;i+=3){
        const [a,b,c,d]=fabric[i],upper=fabric[i+1],header=fabric[i+2];
        assert(a[0]<b[0] && d[0]<c[0]);
        assert.deepEqual([d,c],[upper[0],upper[1]]);
        assert.deepEqual([upper[3],upper[2]],[header[0],header[1]]);
        assert([...fabric[i],...upper,...header].every(([u,,depth])=>u>5.11&&u<7.39&&depth>.12&&depth<.31));
        if(i===36)assert(d[2]<a[2]-.015 && d[2]<upper[3][2]-.015);
      }
      const door=shopPanes.find(p=>Math.abs(local(p[1])[2]-local(p[0])[2])>.75);
      assert(door,"open door");
      // Two sides at each of two mounting heights, normal to the leaf.
      assert.equal(mounts.length,4);
      const [[x,,z],[u,,v]]=door,dx=u-x,dz=v-z;
      for(const [a,,c,d] of mounts){
        assert(Math.abs((a[0]-x)*dz-(a[2]-z)*dx)<1e-7);
        assert(Math.abs((d[0]-a[0])*dx+(d[2]-a[2])*dz)<1e-7);
        assert(Math.abs(Math.hypot(d[0]-a[0],d[2]-a[2])-.076)<1e-7);
        assert(Math.abs(d[1]-a[1])<1e-7 && c[1]>d[1]);
      }
      assert(shopPanes.some(p=>Math.abs(local(p[1])[0]-local(p[0])[0])>2.2),"curtain glazing");
    }
  }
});

test("Nongdae-ro 19 retains its two staggered sash heights and barred gate",()=>{
  const id="4f2fc6d9-faa7-49ba-8845-474bbe8204ed";
  const b=city.b.find(b=>b.osm===id);
  const spec=window.KAIST_REALISM.gungEast["osm:"+id];
  const panes=[],notices=[],bars=[],returns=[],caps=[];
  const noop=()=>{};
  spec.detail({...spec,polygon:b.p,localPoint:(x,z)=>[x,z],width:18,depth:18,
    groundAt:()=>0,groundOffset:()=>0,walkAt:()=>0,box:noop,cylinder:noop,glazing:noop,
    shopGlass(points){panes.push(points);},
    sign(label,x,y,z){if(label==="주차금지")notices.push([x,z]);},
    face(points,color,finish){
      if(finish!=="metal")return;
      const [[x,y,z],[a,,c],[,top]]=points;
      if(y===0 && top===3 && Math.hypot(a-x,c-z)<.04)bars.push(points);
      if(color==="#aaa19b")caps.push(points);
      if(color==="#766963")returns.push([y,top,Math.hypot(a-x,c-z)]);
    }});
  assert.deepEqual(panes.map(p=>p[0][1]),[3.89,8.18]);
  assert.equal(caps.length,2);
  for(const [a,b,c,d] of caps){
    assert(Math.abs(Math.hypot(a[0]-b[0],a[2]-b[2])-2.24)<1e-6);
    assert(d[1]<a[1] && c[1]<b[1]);
    assert(Math.abs(d[1]-c[1])<1e-6);
  }
  assert.equal(returns.length,4);
  for(const [y,top,depth] of returns){
    assert(panes.some(p=>p[0][1]===y&&p[2][1]===top));
    assert(Math.abs(depth-.097)<1e-6);
  }
  assert.equal(bars.length,13);
  assert.equal(notices.length,2);
  assert(Math.abs(Math.hypot(notices[0][0]-notices[1][0],notices[0][1]-notices[1][1])-3.95)<1e-5);
});

test("Nongdae-ro 3 keeps the rear, neighbouring plot and street clear",()=>{
  const building=city.b.find(b=>b.osm==="83ecfb6b-bd25-44fd-997b-965b57a46362");
  const source=require("../content/districts/map.json").b.find(b=>b.osm===building.osm);
  const neighbour=city.b.find(b=>b.osm==="addr-3020012200104330010011901");
  assert.equal(building.footprintSource,"streetview-estimate");
  assert.deepEqual(Array.from(building.p.slice(2)),source.p.slice(2));
  const [[x,z],[a,b]]=source.p;
  const len=Math.hypot(x-a,z-b);
  for(const [u,v] of building.p.slice(0,2)){
    assert(Math.abs((u-a)*(z-b)-(v-b)*(x-a))/len<.01,"same wall plane");
  }
  const road=town.r.find(r=>r.n==="궁동로2번길" && r.p.some(([x,z])=>x===-664.4 && z===1012.6));
  const [start,end]=road.p.slice(1,3);
  const dx=end[0]-start[0],dz=end[1]-start[1];
  for(const [u,v] of building.p){
    assert(((v-start[1])*dx-(u-start[0])*dz)/Math.hypot(dx,dz)>5.7/2+.45);
    assert(u< -664.8-2.1/2,"corner crossing");
  }
  assert(Math.min(...building.p.map(p=>p[0]))>Math.max(...neighbour.p.map(p=>p[0])));
});

test("Nongdae shop grades are sampled at the mapped doors on opposite sides of the road",()=>{
  for(const [id,edge,f] of [[1531059559,3,1-.395*.75],["99e0ecdc-239d-46f2-9a00-85344c6da5b3",0,.49]]){
    const {p}=city.b.find(b=>b.osm===id);
    const {anchor}=window.KAIST_REALISM.gungEast["osm:"+id];
    const a=p[(edge+1)%p.length],b=p[edge];
    assert(Math.hypot(...a.map((v,i)=>v+f*(b[i]-v)-anchor[i]))<.001);
  }
});

test("Nongdae 10 closes the gap above its shop sign and sheds water past its face",()=>{
  const b=city.b.find(b=>b.osm===1531059559),spec=window.KAIST_REALISM.gungEast["osm:"+b.osm];
  const noop=()=>{},faces=[];
  spec.detail({...spec,polygon:b.p,localPoint:(x,z)=>[x,z],width:18,depth:18,
    groundAt:()=>0,groundOffset:()=>0,walkAt:()=>0,box:noop,cylinder:noop,
    sign:noop,display:noop,shopGlass:noop,glazing:noop,face:(p,c)=>faces.push([c,p])});
  const panel=faces.find(([c,p])=>c==="#e8e4eb" && p[2][1]>p[0][1])[1];
  const backing=faces.find(([c])=>c==="#777770")[1];
  const cap=faces.find(([c])=>c==="#a9a8a1")[1];
  const width=([a,b])=>Math.hypot(a[0]-b[0],a[2]-b[2]);
  assert(backing[0][1]<panel[0][1] && backing[2][1]===4.13);
  assert(width(backing)>width(cap) && width(cap)>width(panel));
  assert(cap[0][1]>cap[3][1] && cap[3][1]>panel[2][1]);
  assert(width([cap[0],cap[3]])>.32);
});

test("Eoeun 23 keeps the two dark door panes between stiles with pulls in front",()=>{
  const b=city.b.find(b=>b.osm===476615327),spec=window.KAIST_REALISM.eoeun["osm:"+b.osm];
  const e=window.KaistDistrictKit.edges({polygon:b.p}).find(e=>e.index===3);
  const project=([x,y,z])=>{
    const dx=x-b.p[0][0],dz=z-b.p[0][1];
    return [-dx*e.dir[0]-dz*e.dir[1],y,dx*e.n[0]+dz*e.n[1]];
  };
  const noop=()=>{},panes=[],highlights=[],shade=[],welt=[];
  spec.detail({...spec,elevation:b.elevation,polygon:b.p,localPoint:(x,z)=>[x,z],width:18,depth:18,
    groundAt:()=>0,groundOffset:()=>0,walkAt:()=>0,box:noop,cylinder:noop,
    sign:noop,glazing:noop,display:noop,shopGlass:points=>panes.push(points.map(project)),
    face(points,tint){
      if(tint==='#e2d5bc')highlights.push(points.map(project));
      if(tint==='#b1797a')shade.push(Array.from(points,project));
      if(tint==='#e0beab')welt.push(Array.from(points,project));
    }});
  assert.equal(welt.length,3);
  for(const end of welt.slice(1)){
    assert(Math.abs(end[0][2])<1e-7);
    assert(Math.abs(end[1][2]-welt[0][0][2])<1e-7);
    assert.equal(end[2][1],welt[0][2][1]);
  }
  assert.equal(shade.length,10);
  for(let i=0;i<9;i+=3){
    const [a,b,c,d]=shade[i];
    assert.deepEqual([a,d],shade[i+1].slice(0,2));
    assert.deepEqual([b,c],shade[i+2].slice(0,2));
    assert(a[1]>d[1] && d[2]>a[2]);
  }
  const doors=panes.filter(p=>p.every(v=>Math.abs(v[2]-.175)<1e-7));
  assert.equal(doors.length,2);
  assert.equal(highlights.length,2);
  doors.forEach(([a,b,c],i)=>{
    assert(Math.abs(a[0]-[3.07,3.96][i])<1e-7 && Math.abs(b[0]-[3.92,4.81][i])<1e-7);
    assert(highlights[i].every(([u,h,d])=>u>a[0]&&u<b[0]&&h>a[1]&&h<c[1]&&d>a[2]));
  });
});

test("The print-shop shade stays above the door and the bicycle sits in the display",()=>{
  function inspect(id){
    const b=city.b.find(b=>b.osm===id),spec=window.KAIST_REALISM.gungEast["osm:"+id];
    const noop=()=>{},faces=[],panes=[];
    spec.detail({...spec,elevation:b.elevation,polygon:b.p,localPoint:(x,z)=>[x,z],width:18,depth:18,
      groundAt:()=>0,groundOffset:()=>0,walkAt:()=>0,box:noop,cylinder:noop,
      sign:noop,glazing:noop,display:noop,shopGlass:points=>panes.push(points),
      face(points,tint,finish){
        assert(points.flat().every(Number.isFinite));
        faces.push({points,tint,finish});
      }});
    return {panes,faces};
  }
  const print=inspect("99e0ecdc-239d-46f2-9a00-85344c6da5b3");
  const strokes=print.faces.filter(f=>f.tint==='#bdc6d6');
  assert.equal(strokes.length,20);
  assert(strokes.every(f=>f.points.every(p=>p[1]>=3.8 && p[1]<3.92)));
  assert.equal(print.faces.filter(f=>f.tint==='#455771').length,2);
  const liners=print.faces.filter(f=>['#48575d','#687073'].includes(f.tint));
  assert.equal(liners.length,5);
  assert(liners.every(f=>f.finish==='paint'));
  const pulls=print.faces.filter(f=>f.tint==='#625f5a' && f.points[0][1]===.95);
  assert.equal(pulls.length,2);
  assert(pulls.every(f=>f.points[2][1]===1.47));
  const stairGlass=print.faces.filter(f=>f.tint==='#54758b');
  assert.deepEqual(stairGlass.map(f=>[f.points[0][1],f.points[2][1]]),[[.14,2.18],[2.24,2.706]]);
  assert(!print.faces.some(f=>f.tint==='#d8d6cf' && f.points[0][1]===2.5));
  const door=print.panes.find(p=>p[0][1]===.12 && p[2][1]===2.7);
  assert(door);
  const sheets=print.panes.filter(p=>p[0][1]===.8 && p[2][1]===2.54);
  const backing=print.faces.filter(({tint,points:[a,b,c]})=>tint==="#577e95" &&
    a[1]===.77 && c[1]===2.55 && Math.hypot(a[0]-b[0],a[2]-b[2])>.5);
  assert.equal(backing.length,2);
  assert.equal(sheets.length,3);
  const lights=print.panes.filter(p=>p[0][1]===2.55 && p[2][1]===2.752);
  assert.equal(lights.length,3);
  assert(!print.panes.some(p=>p[0][1]===.25 && p[2][1]>2.7),"no full shop pane behind the doors");
  assert(!print.faces.some(f=>f.tint==="#a07a55"),"no restaurant tables behind the printed panels");
  const axis=([x,,z])=>{
    const [[a,,b],[c,,d]]=door;
    return ((x-a)*(c-a)+(z-b)*(d-b))/((c-a)**2+(d-b)**2);
  };
  for(const pane of [...sheets,...lights]){
    const u=pane.map(axis);
    assert(Math.max(...u)<0 || Math.min(...u)>1);
  }
  const panels=print.faces.filter(f=>f.tint==="#71605a").map(f=>f.points);
  const welts=print.faces.filter(f=>f.tint==="#977962");
  assert.equal(welts.length,44);
  for(const [j,{points}] of welts.entries()){
    const panel=panels[Math.floor(j/11)];
    assert(points.every((p,k)=>Math.abs(p[1]-panel[k][1]-.007)<1e-7));
    if(j>=11)assert.deepEqual(points.slice(0,2),welts[j-11].points.slice(2).reverse());
  }
  const folds=print.faces.filter(f=>['#766056','#bd9076'].includes(f.tint)&&f.points[0][1]===2.85);
  assert.equal(folds.length,96);
  for(let i=1;i<folds.length;i++){
    assert.deepEqual(folds[i-1].points[1],folds[i].points[0]);
    assert.deepEqual(folds[i-1].points[2],folds[i].points[3]);
  }
  const braces=print.faces.filter(f=>f.tint==='#433f39');
  assert.equal(braces.length,4);
  for(const {points:[p,,q]} of braces)assert(Math.abs(q[1]-p[1]-.33)<1e-7);
  assert(panels.length>1);
  const ribs=print.faces.filter(f=>f.tint==='#5c5751');
  assert.equal(ribs.length,32);
  ribs.forEach(({points:[a,b,c,d]},i)=>{
    const panel=panels[Math.floor(i/2)%4];
    assert.equal(a[1],panel[0][1]);
    assert.equal(b[1],panel[3][1]);
    assert(Math.abs(a[1]-d[1]-.036)<1e-7 && Math.abs(b[1]-c[1]-.036)<1e-7);
  });
  assert(Math.min(...panels.flat().map(p=>p[1]))>door[2][1]);
  for(let i=1;i<panels.length;i++){
    assert.deepEqual(panels[i][0],panels[i-1][3]);
    assert.deepEqual(panels[i][1],panels[i-1][2]);
  }
  const ends=print.faces.filter(f=>f.tint==="#785d4d");
  assert.equal(ends.length,8);
  for(const [i,face] of ends.entries()){
    const panel=panels[i%4];
    const [a,b,c,d]=face.points;
    assert.deepEqual(a,panel[i<4?0:1]);
    assert.deepEqual(b,panel[i<4?3:2]);
    assert(c[1]===2.85 && d[1]===2.85 && c[1]>door[2][1]);
  }
  const stock=inspect("83ecfb6b-bd25-44fd-997b-965b57a46362");
  assert.equal(stock.faces.filter(f=>f.tint==="#d8ad6e").length,15);
  assert(stock.panes.some(p=>p[0][1]===.14&&p[2][1]===2.18));
  const bike=inspect(1531059559);
  const roofLight=bike.panes.filter(p=>p.length===3);
  assert.equal(roofLight.length,1);
  assert.deepEqual(Array.from(roofLight[0],p=>p[1]),[4.13,4.13,6.49]);
  assert.equal(bike.faces.filter(f=>f.tint==='#636261').length,2);
  const cable=bike.faces.filter(f=>f.tint==='#39393b');
  assert.equal(cable.length,6);
  for(let i=1;i<cable.length;i++){
    const [a,b,c,d]=cable[i-1].points,[e,,,h]=cable[i].points;
    assert(b.every((v,k)=>Math.abs(v+c[k]-e[k]-h[k])<1e-7));
  }
  assert.equal(bike.faces.filter(f=>f.tint==='#c8bdb4').length,2);
  const windows=bike.faces.filter(f=>['#34445b','#323c49','#425267','#364558','#252a35'].includes(f.tint));
  assert.equal(windows.length,6);
  assert(windows.every(f=>f.finish==='shelteredGlass'));
  const inserts=bike.faces.filter(({points:[p,q],tint})=>tint==='#454440' && Math.abs(Math.hypot(p[0]-q[0],p[2]-q[2])-.99)<1e-6);
  assert.equal(inserts.length,9);
  inserts.forEach(({points},i)=>assert(points.every(p=>Math.abs(p[1]-(i+1)*.18-.003)<1e-7)));
  const shadow=bike.faces.find(f=>f.tint==='#433f3d').points[0][1];
  const tyres=bike.faces.filter(f=>f.tint==='#292728' && f.points.length===3);
  assert.equal(tyres.length,24);
  const contacts=new Set();
  for(const {points:[p,q,hub]} of tyres){
    for(const v of [p,q]){
      assert(Math.abs(Math.hypot(...v.map((x,i)=>x-hub[i]))-.26)<1e-6);
      assert(v[1]>=shadow-1e-6);
      if(Math.abs(v[1]-shadow)<1e-6)contacts.add(v.join(','));
    }
  }
  assert.equal(contacts.size,4);
  const landing=bike.faces.find(f=>f.tint==='#887f74').points;
  assert(landing.every(p=>Math.abs(p[1]-9*.18)<1e-8));
  assert(Math.abs(Math.hypot(landing[0][0]-landing[3][0],landing[0][2]-landing[3][2])-.05)<1e-8);
  const beads=bike.faces.filter(f=>f.tint==='#a9aaa4');
  assert.equal(beads.length,4);
  assert(beads.every(f=>f.points.every(p=>p[1]<=4.86 || p[1]>=4.935)));
  const slats=bike.faces.filter(f=>f.tint==="#97948c");
  assert.equal(slats.length,6);
  const lips=bike.faces.filter(f=>f.tint==='#bcb8ac');
  assert.equal(lips.length,slats.length);
  for(const [i,{points:[a,b]}] of lips.entries())
    assert.deepEqual([a,b],[slats[i].points[3],slats[i].points[2]]);
  assert(slats.every(f=>f.points.every(p=>p[1]>=2.56 && p[1]<=3.04)));
  const [left,right,peak]=bike.faces.find(f=>f.tint==="#72989c"&&f.points.length===3).points;
  const center=peak.map((n,i)=>(left[i]+right[i])/2);
  const width=Math.hypot(left[0]-right[0],left[2]-right[2]);
  const posts=bike.faces.filter(f=>f.tint==="#454748");
  assert.equal(posts.length,5);
  // Ignore the normal offset and intersect the centre line with the rake.
  for(const {points:[a,b,c]} of posts){
    const offset=Math.abs(((a[0]+b[0])/2-center[0])*(right[0]-left[0])+
      ((a[2]+b[2])/2-center[2])*(right[2]-left[2]))/width;
    const top=peak[1]-2*offset/width*(peak[1]-left[1]);
    assert(Math.abs(c[1]-top)<1e-7);
  }
  const lining=bike.faces.filter(f=>["#756d65","#645e5a"].includes(f.tint));
  assert.equal(lining.length,2);
  const [one,two]=lining.map(f=>f.points[0]);
  assert(Math.abs(Math.hypot(one[0]-two[0],one[2]-two[2])-1)<1e-6);
  const spokes=bike.faces.filter(f=>f.tint==="#a3a6a6");
  assert.equal(spokes.length,16);
  assert(spokes.every(f=>f.points.every(p=>p[1]>1.5&&p[1]<2.2)));
  const [a,b]=bike.panes.find(([p,q])=>p[1]===.25&&q[1]===.25);
  const dx=b[0]-a[0],dz=b[2]-a[2],len=Math.hypot(dx,dz);
  const depth=([x,,z])=>((x-a[0])*dz-(z-a[2])*dx)/len;
  const tread=bike.faces.filter(f=>f.tint==='#222326').flatMap(f=>f.points);
  const rack=bike.faces.filter(f=>f.tint==='#787774').flatMap(f=>f.points);
  assert.equal(tread.length,128);
  assert([...tread,...rack,...spokes.flatMap(f=>f.points)].every(p=>depth(p)<-.28));
  const seat=Math.max(...rack.map(p=>p[1]));
  const feet=tread.filter(p=>Math.abs(p[1]-seat)<1e-6);
  assert.equal(feet.length,8);
  assert(tread.every(p=>p[1]>=seat-1e-6));
  assert(!bike.faces.some(f=>f.tint==='#a07a55'),"restaurant tables in the shop");
});

test("Surveyed awning labels fit the hems and return condensers clear the sill",()=>{
  const noop=()=>{};
  function inspect(osm){
    const b=city.b.find(b=>b.osm===osm),spec=window.KAIST_REALISM.eoeun["osm:"+osm];
    const labels=new Map(),grille=[];
    spec.detail({...spec,polygon:b.p,localPoint:(x,z)=>[x,z],width:18,depth:18,
      groundAt:()=>0,groundOffset:()=>0,walkAt:()=>0,box:noop,cylinder:noop,
      display:noop,glazing:noop,shopGlass:noop,
      sign(s,x,y,z,w,h){labels.set(s,[y-h/2,y+h/2]);},
      face(points,tint){
        assert(points.flat().every(Number.isFinite));
        if(tint==="#a6a7a7")grille.push(points);
      }});
    return {labels,grille};
  }
  const {labels}=inspect(484476105);
  for(const [text,top] of [["SiLab",3.03],["솥뚜껑김치삼겹살",3.13]]){
    const [bottom,head]=labels.get(text);
    assert(bottom>=top-.22 && head<=top);
  }
  const {grille}=inspect(484476111);
  assert.equal(grille.length,24);
  for(const [,y] of grille.flat())assert(y>4.51 && y<4.51+3.28*.3);
});

test("garage and cafe approaches meet the paving in a continuous strip without sampling their own faces",()=>{
  for(const drain of [true,false]){
    const bands=[],bars=[];
    const e={at:(u,y,d)=>[u,y,d],c:{
      apronAt(x,z){assert.equal(bands.length,0);return z>0?.09+x*.02:0;},
      walkFace(p){bands.push(p);},
      face(p,tint){if(tint==="#969897")bars.push(p);}
    }};
    window.KaistDistrictKit.driveSill(e,1,4,.012,drain);
    bands.sort((a,b)=>a[0][2]-b[0][2]);
    for(let i=1;i<bands.length;i++){
      assert.deepEqual(bands[i-1][3],bands[i][0]);
      assert.deepEqual(bands[i-1][2],bands[i][1]);
    }
    assert.equal(bands[0][0][1],.016);
    for(const [x,y,z] of bands.at(-1).slice(2)){
      assert.equal(z,.035);
      assert(Math.abs(y-(.094+x*.02))<1e-8);
    }
    assert(drain?bars.length>20:bars.length===0);
    if(drain){
      const [a,b,c,d]=bands.find(p=>p[0][2]===-.22);
      for(const poly of bars){
        const sides=poly.map(([x,y,z])=>{
          assert(x>=1 && x<=4 && z>-.22 && z<-.065);
          const s=(x-1)/3,t=(z+.22)/.155;
          const height=s>t?a[1]*(1-s)+b[1]*(s-t)+c[1]*t:a[1]*(1-t)+d[1]*(t-s)+c[1]*s;
          assert(Math.abs(y-height-.007)<1e-8);
          return s-t;
        });
        assert(Math.min(...sides)>-1e-8 || Math.max(...sides)<1e-8);
      }
    }
  }
});

test("Print shop ramp keeps its rise above sloping paving and stays within the doorway",()=>{
  const osm="99e0ecdc-239d-46f2-9a00-85344c6da5b3";
  const spec=window.KAIST_REALISM.gungEast["osm:"+osm];
  const building=city.b.find(b=>b.osm===osm),noop=()=>{};
  const slope=(x,z)=>.14+.026*(x+700)-.019*(z-945);
  for(const rise of [0,.16]){
    const panels=[];
    spec.detail({...spec,polygon:building.p,localPoint:(x,z)=>[x,z],width:18,depth:18,
      groundAt:slope,groundOffset:slope,walkAt:(x,z)=>slope(x,z)+rise,box:noop,cylinder:noop,
      sign:noop,glazing:noop,display:noop,shopGlass:noop,
      face(points,color){if(color==="#979088")panels.push(points);}});
    assert.equal(panels.length,1);
    for(const [i,[x,y,z]] of panels[0].entries())
      assert(Math.abs(y-slope(x,z)-Math.max(.085,rise)-(i<2?.087:.017))<1e-6);
    const [[x,,z],[u,,v]]=panels[0];
    assert(Math.abs(Math.hypot(x-u,z-v)-.16*Math.hypot(...building.p[0].map((a,i)=>a-building.p[1][i])))<1e-6);
  }
});

test("street prop supports follow the finished walk in local axes without moving their footprint",()=>{
  const T=window.THREE,context={window:{THREE:T}};
  vm.runInNewContext(fs.readFileSync(require.resolve("../campus-props-kit.js"),"utf8"),context);
  const P=context.window.KaistProps;
  const K={scene:new T.Scene(),camera:new T.PerspectiveCamera(),onFrame(){},tier:"high",
    walkHeightAt:(x,z)=>7+.08*x-.12*z};
  for(const yaw of [0,.61,Math.PI/2,3.5])for(const [w,d] of [[.21,.17],[0,.62]]){
    const i={x:-5,y:2,z:9,yaw};
    P.seatOnWalk(K,i,w,d);
    P.near(K,new T.BoxGeometry(),[i]);
    assert.deepEqual([i.x,i.z,i.yaw],[-5,9,yaw]);
    for(const u of [-w,w])for(const v of [-d,d]){
      const p=new T.Vector3(u,0,v).applyMatrix4(i.m);
      assert(Math.abs(p.y-K.walkHeightAt(p.x,p.z))<.001);
    }
  }
  const item={x:0,z:0,yaw:0,y:4};
  P.seatOnWalk({walkHeightAt:()=>NaN},item,.21,.17);
  assert.equal(item.y,4);
  P.seatOnWalk({walkHeightAt:x=>x>0?1:0},item,.21,.17);
  assert(Math.abs(item.roll)<=Math.atan(.2)+1e-9);
});

test("Sidewalk signs meet at the hinge, brace their spread and carry outward-facing print",()=>{
  const T=window.THREE;
  for(const tier of ["low","high"]){
    const K={tier,D:{r:[],b:[],bounds:[-100,-100,100,100]}};
    const context={window:{THREE:T,KRPG:{onBuilt:fn=>fn(K)}}};
    vm.runInNewContext(fs.readFileSync(require.resolve("../campus-props-kit.js"),"utf8"),context);
    const props=context.window.KaistProps,build=props.build;
    let geo;
    props.build=(fn,indexed)=>{
      const original=build(fn,indexed);
      geo=original;
      if(indexed){
        assert(original.index.count===780 && original.attributes.position.count<600);
        const plain=build(fn);
        geo=original.toNonIndexed();
        for(const key of Object.keys(plain.attributes))
          assert.deepEqual(geo.attributes[key].array,plain.attributes[key].array,key);
      }
      return original;
    };
    props.near=()=>({});
    props.solid=null;
    vm.runInNewContext(fs.readFileSync(require.resolve("../district-street-props.js"),"utf8"),context);
    const {position:p,normal:n,color:c,surfaceClass}=geo.attributes;
    const paper=new T.Color("#eee6d3");
    assert.equal(p.count/3,tier==="low"?44:260);
    const uv=geo.attributes.printUV;
    if(tier==="low")assert.equal(uv,undefined);
    else {
      assert.equal(uv.count,p.count);
      for(let i=0;i<p.count;i++){
        const printed=Math.abs(c.getX(i)-paper.r)<1e-6;
        assert.equal(uv.getX(i)>=0,printed);
        if(printed){
          assert.equal(uv.getX(i),p.getX(i)*p.getZ(i)>0?1:0);
          assert.equal(uv.getY(i),p.getY(i)>.45?1:0);
        }
      }
    }
    if(tier==="high"){
      // Two screw heads per leaf, with the bright slot seated on top.
      const screw=new T.Color("#514e48");
      for(const side of [-1,1]){
        const heads=[];
        for(let j=0;j<p.count;j++)if(Math.abs(c.getX(j)-screw.r)<1e-6 && p.getZ(j)*side>0)
          heads.push(p.getX(j));
        assert.equal(heads.length,36);
        assert(heads.every(x=>Math.abs(Math.abs(x)-.173)<.011));
      }
      // Test the cut ends in each sloping leaf's coordinate system.
      // Dropping the end caps is safe only while the leaf covers them.
      const braces=["#373936","#736e65"].map(hex=>new T.Color(hex).r);
      const retainer=new T.Color("#99978b").r;
      const hits=[0,0],edges=new Set();
      for(let i=0;i<p.count;i++){
        const x=p.getX(i),z=p.getZ(i);
        const d=(Math.abs(z)-.0125)*Math.cos(.18)+(p.getY(i)-.003)*Math.sin(.18)
          -.9*Math.sin(.18)*Math.cos(.18);
        const k=braces.findIndex(red=>Math.abs(red-c.getX(i))<1e-6);
        if(k!==-1){
          hits[k]++;
          assert(Math.abs(x)<.25 && Math.abs(d)<.0125);
        }
        if(Math.abs(retainer-c.getX(i))<1e-6 && Math.abs(Math.abs(x)-.203)<1e-6){
          assert(Math.abs(d-.0155)<1e-6);
          edges.add(Math.sign(x)+"/"+Math.sign(z));
        }
      }
      assert.deepEqual(hits,[48,48]);
      assert.equal(edges.size,4);
      const rubber=[];
      for(let i=0;i<p.count;i++)if(surfaceClass.getX(i)===2)rubber.push([p.getX(i),p.getY(i),p.getZ(i)]);
      assert.equal(rubber.length,192);
      assert(Math.abs(Math.min(...rubber.map(p=>p[1])))<.001);
      // The restraining webbing crosses the inner gap while the four shoes
      // remain at the two outward bottom edges.
      assert(rubber.some(([x,y,z])=>Math.abs(x)>.2&&y>.33&&y<.37&&z<-.09));
      assert(rubber.some(([x,y,z])=>Math.abs(x)>.2&&y>.33&&y<.37&&z>.09));
      assert(rubber.filter(([,y,z])=>y<.08&&Math.abs(z)>.12).length>=48);
      let leftCap=false,rightCap=false;
      for(let i=0;i<p.count;i++){
        if(Math.abs(p.getY(i)-.902)>.032)continue;
        leftCap||=p.getX(i)<-.27;rightCap||=p.getX(i)>.27;
      }
      assert(leftCap&&rightCap);
    }
    for(const side of [-1,1]){
      const bottom=[],top=[],sheet=[];
      for(let i=0;i<p.count;i++){
        const z=p.getZ(i)*side;
        if(z<=0)continue;
        if(c.getX(i)===1)(p.getY(i)>.45?top:bottom).push(z);
        if(Math.abs(c.getX(i)-paper.r)<1e-6){
          assert(n.getZ(i)*side>.95);
          sheet.push(z*Math.cos(.18)+p.getY(i)*Math.sin(.18));
        }
      }
      assert(top.length && bottom.length);
      assert(Math.max(...top)<.03 && Math.min(...bottom)>.15);
      assert.equal(sheet.length,6);
      assert(Math.max(...sheet)-Math.min(...sheet)<1e-6);
      assert(sheet[0]>Math.max(...bottom)*Math.cos(.18)+.006*Math.sin(.18));
    }
  }
});

test("Eoeun projecting sign arms bridge the wall gap without covering the lettering",()=>{
  const osm=484476105,b=city.b.find(b=>b.osm===osm),spec=window.KAIST_REALISM.eoeun["osm:"+osm];
  const noop=()=>{},mounts=[],trim=[];
  spec.detail({...spec,polygon:b.p,localPoint:(x,z)=>[x,z],width:18,depth:18,
    groundAt:()=>0,groundOffset:()=>0,walkAt:()=>0,box:noop,cylinder:noop,
    sign:noop,display:noop,glazing:noop,shopGlass:noop,
    face(points,color){
      if(color==='#706c66')mounts.push(points);
      if(color==='#898482')trim.push(points);
    }});
  assert.equal(mounts.length,12);
  assert.equal(trim.length,4);
  for(const start of [0,6]){
    const [[x,y,z]]=mounts[start], [,back]=mounts[start+1];
    assert(Math.abs(Math.hypot(x-back[0],z-back[2])-.262)<1e-7);
    assert(y>4.98&&y+.072<8.36);
  }
  for(const [[x,,z],[a,,c]] of trim)
    assert(Math.abs(Math.hypot(x-a,z-c)-.028)<1e-7);
});

test("delivery scooters keep mechanical cues and street tables retain their contacts",()=>{
  const T=window.THREE;
  for(const tier of ["low","high"]){
    const K={tier,D:{poi:[]},districtStreetProps:{list:{boards:[]}}};
    const context={window:{THREE:T,KRPG:{onBuilt:fn=>fn(K)}}};
    vm.runInNewContext(fs.readFileSync(require.resolve("../campus-props-kit.js"),"utf8"),context);
    const props=context.window.KaistProps,build=props.build,geos=[];
    props.build=(fn,indexed)=>{
      const geo=build(fn,indexed),expanded=geo.index?geo.toNonIndexed():geo;
      assert.equal(Boolean(geo.index),tier==="high");
      if(indexed){
        const plain=build(fn);
        for(const name in plain.attributes)
          assert.deepEqual(expanded.attributes[name].array,plain.attributes[name].array);
        const size=g=>Object.values(g.attributes).reduce((n,b)=>n+b.array.byteLength,0);
        const bytes=size(geo)+geo.index.array.byteLength;
        assert(bytes<size(plain));
        console.log("street geometry",size(plain),bytes);
      }
      geos.push(expanded);
      return geo;
    };
    vm.runInNewContext(fs.readFileSync(require.resolve("../district-shopfronts.js"),"utf8"),context);
    const [bike,table,stool]=geos;
    bike.computeBoundingBox();
    const {min,max}=bike.boundingBox,p=bike.attributes.position;
    assert(min.x>=-.31 && max.x<=.311 && min.z>=-.911 && max.z<=.911);
    assert(min.y>=-1e-6 && max.y<1.31);
    assert.equal(p.count/3,tier==="low"?264:862);
    for(const sign of [-1,1]){
      let contact=false;
      for(let i=0;i<p.count;i++)
        if(Math.abs(p.getZ(i)-sign*.62)<1e-6&&Math.abs(p.getY(i))<1e-6)contact=true;
      assert(contact);
    }
    for(const a of Object.values(bike.attributes))assert(a.array.every(Number.isFinite));
    if(tier==="high"){
      const c=bike.attributes.color;
      const count=color=>{
        const target=new T.Color(color);let n=0;
        for(let i=0;i<c.count;i++)if(Math.abs(c.getX(i)-target.r)<1e-6&&
          Math.abs(c.getY(i)-target.g)<1e-6&&Math.abs(c.getZ(i)-target.b)<1e-6)n++;
        return n;
      };
      assert.deepEqual(["#6b7072","#313638","#565b5d","#aeb3b4","#3e4344","#c5c8c4"].map(count),
        [96,96,30,72,36,36]);
      assert.equal(bike.attributes.surfaceClass.count,p.count);
    }
    table.computeBoundingBox();
    const q=table.attributes.position,box=table.boundingBox;
    assert(box.min.x>=-.951&&box.max.x<=.951&&box.min.z>=-.951&&box.max.z<=.951);
    assert(box.min.y>=-.026&&box.max.y<.97,{min:box.min.y,max:box.max.y});
    assert.equal(q.count,tier==="low"?228:1332);
    stool.computeBoundingBox();
    const seat=stool.attributes.position;
    assert(stool.boundingBox.min.y>=-.003&&stool.boundingBox.max.y<.43);
    for(const x of [-.124,.124])for(const z of [-.124,.124]){
      let contacts=0;
      for(let j=0;j<seat.count;j++)if(seat.getY(j)<.003 &&
        Math.hypot(seat.getX(j)-x,seat.getZ(j)-z)<.031)contacts++;
      assert(contacts>0);
    }
    if(tier==="high"){
      let apron=0,seatRim=0,footRing=0,bottles=0;
      for(let i=0;i<seat.count;i++){
        const y=seat.getY(i),r=Math.hypot(seat.getX(i),seat.getZ(i));
        if(y>.398&&y<.438&&r>.16)seatRim++;
        if(y<.02&&r>.14)footRing++;
      }
      for(let i=0;i<q.count;i++){
        const x=q.getX(i),y=q.getY(i),z=q.getZ(i);
        if(y>.6&&y<.7&&(Math.abs(x)>.35||Math.abs(z)>.35))apron++;
        if(y>.72&&y<.89&&Math.abs(x)<.23&&Math.abs(z)<.2)bottles++;
      }
      assert(apron>100&&seatRim>200&&footRing>120&&bottles>100,
        {apron,seatRim,footRing,bottles});
      const colors=table.attributes.color,count=color=>{
        const target=new T.Color(color);let n=0;
        for(let i=0;i<colors.count;i++)if(Math.abs(colors.getX(i)-target.r)<1e-6&&
          Math.abs(colors.getY(i)-target.g)<1e-6&&Math.abs(colors.getZ(i)-target.b)<1e-6)n++;
        return n;
      };
      assert.deepEqual(["#d7d4cc","#4b4a47","#f4f1e9","#a9afb0","#9ca2a3","#b89463"].map(count),
        [36,36,36,60,180,96]);
      assert.equal(table.attributes.surfaceClass.count,q.count);
    }
  }
});

function shopFacesByColor(id){
  const b=city.b.find(b=>b.osm===id),key='osm:'+id;
  const spec=window.KAIST_REALISM.gungEast[key]||window.KAIST_REALISM.eoeun[key];
  const noop=()=>{},faces=[];
  spec.detail({...spec,polygon:b.p,localPoint:(x,z)=>[x,z],width:18,depth:18,
    groundAt:()=>0,groundOffset:()=>0,walkAt:()=>0,box:noop,cylinder:noop,
    sign:noop,glazing:noop,display:noop,shopGlass:noop,
    face(points,color){faces.push({points,color});}});
  return color=>faces.filter(f=>f.color===color).map(f=>f.points);
}

test("Nongdae head returns and Eoeun upper rails meet the recessed panes",()=>{
  const print=shopFacesByColor("99e0ecdc-239d-46f2-9a00-85344c6da5b3");
  const academy=shopFacesByColor(1531059559);
  const cafe=shopFacesByColor(484476107);
  const distance=([x,,z],[u,,v])=>Math.hypot(x-u,z-v);
  for(const [panels,count,depth,vertical] of [
    [print("#353e42"),6,.027,true],[print("#a5aaa6"),2,.042],
    [academy("#333d3d"),4,.017,true],[cafe("#4b4844"),12,.127]
  ]){
    assert.equal(panels.length,count);
    for(const [a,b,c,d] of panels){
      assert(Math.abs(distance(a,vertical?b:d)-depth)<1e-7);
      assert(Math.abs(distance(c,vertical?d:b)-depth)<1e-7);
    }
  }
  for(const [a,,,d] of print("#a5aaa6"))assert(Math.abs(d[1]-a[1]-.027)<1e-7);
  const seals=cafe("#363739");
  assert.equal(seals.length,12);
  for(const [a,b] of cafe("#4b4844")){
    // The facade quad runs in the opposite direction to the underside.
    assert(seals.some(([,,right,left])=>Math.abs(a[1]-right[1])<1e-7 &&
      Math.abs(distance(a,right)-.116)<1e-7 && Math.abs(distance(b,left)-.116)<1e-7));
  }
});

test('Gung awning folds meet the shade and each gym transom reaches the glazing plane',()=>{
  const tea=shopFacesByColor("0adf9271-2b52-4120-b460-d6bd5be01c21");
  const [roof,hem,left,right]=tea('#d66c70');
  const seams=tea('#ae5154');
  assert(seams.length>=2);
  for(const [start,,,end] of seams){
    assert(Math.abs(start[1]-roof[0][1]-.005)<1e-7);
    assert(Math.abs(end[1]-roof[3][1]-.005)<1e-7);
    assert(Math.abs(Math.hypot(start[0]-end[0],start[2]-end[2])-.49)<1e-7);
  }
  for(const [i,end] of [left,right].entries()){
    assert.deepEqual(end[0],roof[i]);
    assert.deepEqual(end[1],roof[3-i]);
    assert.deepEqual(end[2],hem[i]);
    assert.equal(end[2][1],end[3][1]);
  }
  const gym=shopFacesByColor(663363275),under=gym('#646867');
  assert.equal(under.length,24);
  for(const [a,b,c,d] of under){
    assert([3.29,4.25,5.19].includes(a[1]));
    assert([b,c,d].every(p=>p[1]===a[1]));
    assert(Math.abs(Math.hypot(a[0]-d[0],a[2]-d[2])-.155)<1e-6);
    assert(Math.abs(Math.hypot(a[0]-b[0],a[2]-b[2])-2.86)<1e-6);
  }
});

test('tree feet follow the apron and all seven winter leader shoots meet their stem',()=>{
  const faces=[],apronAt=(x,z)=>.05*x-.03*z;
  const e={at:(u,h,d)=>[u,h,d],c:{walkAt:()=>0,apronAt,face:p=>faces.push(p)}};
  window.KaistDistrictKit.streetTree(e,0,0,7.82,2.08,.22,false);
  for(const [[x,y,z]] of faces.slice(0,7)){
    assert(Math.abs(y-apronAt(x,z)+.04)<1e-8);
    assert(Math.hypot(x,z)<.46*.46);
  }
  const width=([a,b])=>Math.hypot(a[0]-b[0],a[2]-b[2]);
  const starts=faces.filter(f=>Math.abs(width(f)-.024)<1e-7);
  assert.equal(starts.length,21);
  for(let i=1;i<starts.length;i+=3){
    const [p,q]=starts[i],end=faces.indexOf(starts[i]);
    const sides=faces.slice(end-3,end);
    for(let k=0;k<3;k++){
      const center=sides.reduce((sum,[a,b])=>sum+a[k]+b[k],0)/6;
      assert(Math.abs(center-(p[k]+q[k])/2)<1e-7);
    }
  }
});

test('winter spurs and crown twigs rotate with their street edge',()=>{
  function crown(rotated){
    const result=[];
    const edge={at:(u,h,d)=>rotated?[80-d,h,50+u]:[u,h,d],c:{walkAt:()=>0,
      face(points){if(points.length===4 && points.every(p=>p[1]>4.3)){
        const [a,b]=points;
        if(Math.hypot(a[0]-b[0],a[2]-b[2])<=.0241)result.push(...points);
      }}}};
    window.KaistDistrictKit.streetTree(edge,3,2,7.82,2.08,.22,false);
    return result;
  }
  const a=crown(false),b=crown(true);
  assert.equal(a.length,84*4);
  assert.equal(b.length,a.length);
  a.forEach(([x,y,z],i)=>assert(Math.hypot(80-z-b[i][0],y-b[i][1],50+x-b[i][2])<1e-7));
});

test('every hanging leaf starts on a pruned twig, with a connected lower trunk',()=>{
  const faces=[];
  const edge={at:(u,h,d)=>[u,h,d],c:{walkAt:()=>0,face(points,color){faces.push({points,color});}}};
  window.KaistDistrictKit.streetTree(edge,0,0,5.35,1.46,.57,true);
  const mid=(a,b)=>a.map((s,i)=>(s+b[i])/2);
  const twigs=faces.filter(f=>{
    const [a,b]=f.points;
    return Math.abs(Math.hypot(a[0]-b[0],a[2]-b[2])-.016)<1e-6;
  }).map(({points:[a,b,c,d]})=>[mid(a,b),mid(c,d)]);
  assert.equal(twigs.length,42);
  const leaves=faces.filter(f=>['#a18a44','#be9b41','#847038'].includes(f.color));
  assert.equal(leaves.length,63);
  for(const {points:[stem,,tip]} of leaves){
    assert(tip[1]<stem[1]);
    assert(twigs.some(([a,b])=>{
      const t=(stem[1]-a[1])/(b[1]-a[1]);
      return t>=0 && t<=1+1e-7 && a.every((s,i)=>Math.abs(s+t*(b[i]-s)-stem[i])<1e-7);
    }));
  }
  for(let i=0;i<7;i++){
    const [a,b,c,d]=faces[i].points;
    assert.deepEqual(d,faces[(i+1)%7].points[0]);
    assert.deepEqual(b,faces[i+7].points[0]);
    assert.deepEqual(c,faces[i+7].points[3]);
    assert(a[1]<0);
  }
});

test('utility assemblies keep their wire seats, sleeve fit and triangle budgets',()=>{
  const T=window.THREE;
  const source=fs.readFileSync(require.resolve('../district-street-props.js'),'utf8');
  const seatStart=source.indexOf('  function utilityWireSeats(');
  const seatEnd=source.indexOf('\n  const STEP =',seatStart);
  assert(seatStart>=0&&seatEnd>seatStart);
  const wireSeats=new Function(source.slice(seatStart,seatEnd)+'; return utilityWireSeats;')();
  assert.deepEqual(wireSeats(true),[[-.8,9.51,.55],[0,10.18,.62],[.8,9.51,.55]]);
  assert.deepEqual(wireSeats(false).slice(0,3).map(a=>a.slice(0,3)),wireSeats(true));
  for(const tier of ['low','high']){
    const K={tier,D:{r:[],b:[],bounds:[-100,-100,100,100]},onFrame:()=>{}};
    const ctx={window:{THREE:T,KRPG:{onBuilt:fn=>fn(K)}}};
    const load=file=>vm.runInNewContext(fs.readFileSync(require.resolve('../'+file),'utf8'),ctx);
    load('campus-props-kit.js');
    const P=ctx.window.KaistProps,build=P.build,parts=[];
    P.near=()=>({});P.solid=null;
    P.build=fn=>{const mesh=build(fn);parts.push(mesh);return mesh;};
    load('district-street-props.js');
    for(const [i,mesh] of parts.slice(0,2).entries()){
      const p=mesh.attributes.position;
      assert.equal(p.count/3,(tier==='low'?[96,138]:[394,470])[i]);
      for(const a of Object.values(mesh.attributes))assert(a.array.every(Number.isFinite));
      const tips=new Set(),levels=new Map(),skirts=[];
      for(let j=0;j<p.count;j++){
        const x=p.getX(j),y=p.getY(j),z=p.getZ(j);
        if(Math.abs(z)<1e-6&&((Math.abs(y-9.51)<1e-6&&Math.abs(Math.abs(x)-.8)<1e-6)||
          (Math.abs(y-10.18)<1e-6&&Math.abs(x)<1e-6)))tips.add(x+':'+y);
        const radial=Math.min(...[-.8,0,.8].map(cx=>Math.hypot(x-cx,z)));
        if(y>9.39&&y<10.14&&radial>.053&&radial<.075)skirts.push([x,y,z]);
        if(y>.5&&y<1.36){
          assert(Math.abs(Math.hypot(x,z)-(.197-.006*y))<1e-6);
          if(z>.17)levels.set(y,(levels.get(y)||0)+1);
        }
      }
      assert.equal(tips.size,3);
      if(tier==='high'){
        assert.equal(levels.size,6);
        assert(skirts.length>20);
      }
    }
  }
});

test('projecting window aprons close back to the wall and meet both ends',()=>{
  for(const [osm,tint,depth] of [['99e0ecdc-239d-46f2-9a00-85344c6da5b3','#767570',.1],[484476107,'#797772',.06]]){
    const b=city.b.find(b=>b.osm===osm);
    const spec=window.KAIST_REALISM[b.district?'gungEast':'eoeun']['osm:'+osm];
    const faces=[],noop=()=>{};
    spec.detail({...spec,polygon:b.p,elevation:b.elevation,localPoint:(x,z)=>[x,z],width:18,depth:18,
      groundAt:()=>0,groundOffset:()=>0,walkAt:()=>0,box:noop,cylinder:noop,sign:noop,
      glazing:noop,display:noop,shopGlass:noop,face(points,color){faces.push({points,color});}});
    const same=(a,b)=>a.every((v,i)=>Math.abs(v-b[i])<1e-6);
    const bottoms=faces.filter(f=>f.color===tint && f.points[0][1]>4 &&
      Math.abs(Math.hypot(...f.points[0].map((x,i)=>x-f.points[3][i]))-depth)<1e-6);
    assert(bottoms.length>0,String(osm));
    for(const {points:p} of bottoms){
      assert(p.every(v=>v[1]===p[0][1]));
      for(const [a,b] of [[0,3],[1,2],[2,3]]){
        assert(faces.some(({points:q})=>q!==p && q.some(v=>same(v,p[a])) &&
          q.some(v=>same(v,p[b])) && q.some(v=>v[1]>p[0][1])),String(osm));
      }
    }
  }
});

test("only frosted surfaces emit on the Nongdae and Eoeun shop fixtures",()=>{
  for(const [id,expected] of [
    ["99e0ecdc-239d-46f2-9a00-85344c6da5b3",6],[1531059559,1],[484476107,42]
  ]){
    const b=city.b.find(b=>b.osm===id),key="osm:"+id;
    const spec=window.KAIST_REALISM.gungEast[key]||window.KAIST_REALISM.eoeun[key];
    const noop=()=>{},lights=[],guards=[],caps=[],returns=[];
    spec.detail({...spec,elevation:b.elevation,polygon:b.p,localPoint:(x,z)=>[x,z],
      width:18,depth:18,groundAt:()=>0,groundOffset:()=>0,walkAt:()=>0,
      box:noop,cylinder:noop,sign:noop,glazing:noop,display:noop,shopGlass:noop,
      face(points,color,finish){
        if(finish==="diffuser")lights.push(points);
        if(color==="#785c39"&&finish==="metal")guards.push(points);
        if(color==="#866b4e"&&finish==="metal")caps.push(points);
        if(color==="#aba89d"&&finish==="metal")returns.push(points);
      }});
    assert.equal(lights.length,expected);
    assert(lights.flat().every(([x,y,z])=>Number.isFinite(x+y+z)&&y>2.7&&y<3.3));
    assert.equal(guards.length,id===484476107?10:0);
    if(id===484476107){
      assert.equal(caps.length,20);
      assert(caps.flat().every(p=>p[1]===3.03));
    }
    if(typeof id==="string"){
      assert.equal(returns.length,6);
      for(const [a,b,c,d] of returns){
        assert.equal(c[1],2.748);
        assert.equal(d[1],2.748);
        assert(lights.some(p=>[0,1].some(i=>
          p[i].every((v,k)=>v===a[k]) && p[3-i].every((v,k)=>v===b[k]))));
      }
    }
  }
});
