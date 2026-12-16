const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const vm=require("node:vm");
const town=require("../content/districts/map.json");
const window={THREE:require("../three.min.js")};
for(const file of ["street-elevations","realism-district-kit","realism-eoeun","realism-gung-east"]){
  vm.runInNewContext(fs.readFileSync(path.join(__dirname,"..",file+".js"),"utf8"),{window});
}

function build(b,survey){
  const key="osm:"+b.osm;
  const {eoeun,gungEast}=window.KAIST_REALISM;
  const spec=eoeun[key]||gungEast[key];
  if(!spec)return;
  const windows=[],displays=[],glass=[],signs=[];
  function valid(...args){
    for(const n of args.flat(3)) if(typeof n==="number")assert(Number.isFinite(n),key);
  }
  // Feed the actual footprint to each custom model with a flat ground plane.
  spec.detail({...spec,polygon:b.p,localPoint:(x,z)=>[x,z],width:18,depth:18,
    elevation:survey,groundAt:()=>0,groundOffset:()=>0,walkAt:()=>0,
    face:valid,box:valid,cylinder:valid,sign(...args){valid(args);signs.push(args[0]);},
    glazing(...args){valid(args);windows.push(args.slice(0,5));},
    display(points){valid(points);displays.push(points);},
    shopGlass(points){valid(points);glass.push(points);}
  });
  return {windows,displays,glass,signs};
}

test("Gung and Eoeun display planes have finite coordinates and sit in front of the interior",()=>{
  const shops=[0,0];
  for(const b of town.b){
    const m=build(b,window.KaistStreetElevations[b.osm]);
    if(!m?.displays.length)continue;
    shops[b.district]++;
    assert(m.glass.length>=m.displays.length,b.osm);
    for(const display of m.displays){
      const [a,b,c]=display;
      assert(c[1]>b[1] && Math.hypot(a[0]-b[0],a[2]-b[2])>.2);
      assert(m.glass.some(([p,q])=>{
        const dx=b[0]-a[0],dz=b[2]-a[2],len=Math.hypot(dx,dz);
        const distance=((p[0]-a[0])*dz-(p[2]-a[2])*dx)/len;
        return distance>0 && Math.abs(Math.hypot(p[0]-q[0],p[2]-q[2])-len)<.01;
      }));
    }
  }
  assert(shops.every(n=>n>0));
});

test("Eoeun reads separate floors and falls back when floor counts disagree",()=>{
  const b=town.b.find(b=>b.osm==="0814abb8-b5cf-4a85-9d2f-762cf95c19b6");
  const scan=window.KaistStreetElevations[b.osm],fallback=build(b,null);
  const actual=build(b,scan);
  assert.notDeepEqual(actual.windows,fallback.windows);
  assert.deepEqual(build(b,{...scan,rows:scan.rows.slice(1)}).windows,fallback.windows);
  assert.deepEqual(build(b,{...scan,rows:[[],[91,10],[]]}).windows,fallback.windows);
});

test("Nongdae print shop retains its title and separate service panels",()=>{
  const b=town.b.find(b=>b.osm==="99e0ecdc-239d-46f2-9a00-85344c6da5b3");
  const {signs}=build(b,window.KaistStreetElevations[b.osm]);
  assert(signs.includes("천 마 문 화 사"));
  assert(signs.includes("실사출력"));
  assert(signs.includes("제안서제작   칼라복사"));
});

test("Eoeun gym keeps the tall west windows above the covered walkway",()=>{
  const b=town.b.find(b=>b.osm===663363275);
  const {windows,signs}=build(b,window.KaistStreetElevations[b.osm]);
  assert(signs.includes("어린이보호구역"));
  const panes=windows.filter(([x,y,z,w,h])=>h>3.5);
  assert.equal(panes.length,8*4);
  assert(panes.every(([x,y,z,w,h])=>y-h/2>2 && y+h/2<7));
});

test("walk height follows the rendered apron across grid lines but leaves the driveway and higher paths alone",()=>{
  const pen=new Proxy({}, {get:()=>()=>pen});
  const env={window:{THREE:window.THREE},document:{createElement:()=>({getContext:()=>pen})},Image:class{}};
  for(const file of ["campus-realism","district-buildings"]){
    const src=fs.readFileSync(require.resolve("../"+file+".js"),"utf8");
    vm.runInNewContext(src.replace("return {add,finish,display,apron};","return {apron,chunk};"),env);
  }
  for(const tier of ["low","mid","high"]){
    const K={T:window.THREE,tier,hAt:(x,z)=>x*z*.004,
      renderer:{capabilities:{getMaxAnisotropy:()=>1}}};
    const {walkHeightAt}=env.window.KaistCampusFacades(K);
    const api=env.window.KaistDistrictBuildings(K);
    api.apron({osm:1,c:[12,1],elevation:{edge:0,apronDepths:[2,3,0,2,1]}},[[6,1],[16,1],[16,6],[6,6]]);
    const m=api.chunk(12,1);
    let checked=0;
    for(let i=0;i<m.index.length;i+=3){
      const ids=m.index.slice(i,i+3);
      if(m.tile[ids[0]]!==24)continue;
      const [x,y,z]=[0,1,2].map(k=>ids.reduce((sum,id)=>sum+m.pos[3*id+k]/3,0));
      assert(Math.abs(walkHeightAt(x,z)-y)<1e-8);
      checked++;
    }
    assert.equal(checked,tier==="low"?8:12);
    assert.equal(walkHeightAt(11,-1),K.hAt(11,-1));
    assert.equal(walkHeightAt(7,1.01),K.hAt(7,1.01));
    // A 60 cm storefront apron should fall uniformly up to its bevel.
    // Probe at a survey station so the DEM slope along the street cancels.
    api.apron({osm:2,c:[12,6],elevation:{edge:0,apronDepths:[.6,.6,.6,.6,.6]}},
      [[6,6],[16,6],[16,11],[6,11]]);
    const lift=d=>walkHeightAt(11,6-d)-K.hAt(11,6-d);
    const stop=tier==="low"?.6:.564;
    assert(Math.abs(lift(.02)-.085)<1e-8);
    assert(Math.abs(lift(.6)-.065)<1e-8);
    for(const d of [.1,.32,.39,.51])
      assert(Math.abs(lift(d)-(.085+(lift(stop)-.085)*(d-.02)/(stop-.02)))<1e-8);
    // The 1.2 m strips on Eoeun-ro 51beon-gil had a kink at 62 cm.
    api.apron({osm:3,c:[12,12],elevation:{edge:0,apronDepths:Array(5).fill(1.2)}},
      [[6,12],[16,12],[16,17],[6,17]]);
    const run=tier==="low"?1.2:1.135;
    const rise=d=>walkHeightAt(11,12-d)-K.hAt(11,12-d);
    for(const d of [.4,.62,.9])
      assert(Math.abs(rise(d)-(.085+(rise(run)-.085)*(d-.02)/(run-.02)))<1e-8);
    K.roadAt=()=>({surfaceY:4});
    assert.equal(walkHeightAt(7,0),4);
  }
});

test("paving follows raised paths, ignores a bridge and clears a corner between two measured depths",()=>{
  const pen=new Proxy({}, {get:()=>()=>pen});
  const env={window:{},document:{createElement:()=>({getContext:()=>pen})},Image:class{}};
  const src=fs.readFileSync(require.resolve("../district-buildings.js"),"utf8");
  vm.runInNewContext(src.replace("return {add,finish,display,apron};","return {apron,chunk};"),env);
  const corner=(x,z)=>z< -1.5-Math.abs(x-12)*.25;
  const api=env.window.KaistDistrictBuildings({T:window.THREE,tier:"high",hAt:()=>0,
    roadAt:(x,z)=>z<-.35?{type:"footway",surfaceY:x<6?.15:4,bridge:x>=6}:null,
    surveyedCarriageway:corner,renderer:{capabilities:{getMaxAnisotropy:()=>1}}});
  api.apron({osm:42,c:[20,0],elevation:{edge:0,apronDepths:[1,2,2,2,2]}},[[0,0],[40,0],[40,8],[0,8]]);
  const m=api.chunk(20,0);
  let lifted=false,nearCorner=false;
  for(let i=0;i<m.tile.length;i++)if(m.tile[i]===24){
    const [x,y,z]=m.pos.slice(3*i,3*i+3);
    if(x<6 && z<-.35){assert(y>.15);lifted=true;}
    if(x>=6)assert(y<=.085);
    if(Math.abs(x-12)<.21)nearCorner=true;
    assert(!corner(x,z));
  }
  assert(lifted && nearCorner);
  // The last 23 cm of a coarse query cell are clear. Recover that paving
  // to within 2–2.4 cm of the road, without duplicate strips or overshoot.
  const curb=env.window.KaistDistrictBuildings({T:window.THREE,tier:"high",hAt:()=>0,
    surveyedCarriageway:(x,z)=>z<=-1.98,renderer:{capabilities:{getMaxAnisotropy:()=>1}}});
  curb.apron({osm:52,c:[5,0],elevation:{edge:0,apronDepths:[2,2,2,2,2]}},[[0,0],[10,0],[10,8],[0,8]]);
  const slab=curb.chunk(5,0),outer=[];
  slab.tile.forEach((tile,i)=>{
    if(tile===24 && slab.pos[3*i+2]<-1.92)outer.push(-slab.pos[3*i+2]);
  });
  assert.equal(outer.length,5);
  assert(outer.every(d=>d>1.956 && d<=1.96));
  // A wide panel spanning a sharp grade break must not bridge the hollow.
  const ground=x=>Math.max(0,15-x)*.38;
  const hill=env.window.KaistDistrictBuildings({T:window.THREE,tier:"high",hAt:ground,
    renderer:{capabilities:{getMaxAnisotropy:()=>1}}});
  hill.apron({osm:43,c:[20,0],elevation:{edge:0,apronDepths:[0,1,1,0,0]}},[[0,0],[40,0],[40,8],[0,8]]);
  const slope=hill.chunk(20,0);
  assert(slope.tile.includes(24));
  for(let i=0;i<slope.index.length;i+=3){
    const ids=slope.index.slice(i,i+3);
    if(slope.tile[ids[0]]!==24)continue;
    const mean=k=>ids.reduce((sum,id)=>sum+slope.pos[3*id+k]/3,0);
    assert(mean(1)-ground(mean(0))<.13);
  }
});

test("apron grates follow both triangles, continuous slabs share vertices and gaps stay open",()=>{
  const noop=()=>{},pen=new Proxy({createLinearGradient:()=>({addColorStop:noop})},
    {get:(obj,name)=>obj[name]||noop});
  const env={window:{},document:{createElement:()=>({getContext:()=>pen})},Image:class{}};
  // Inspect only the apron buffer, before unrelated signs and street furniture are added.
  const src=fs.readFileSync(require.resolve("../district-buildings.js"),"utf8");
  vm.runInNewContext(src.replace('return {add,finish,display,apron};','return {apron,chunk};'),env);
  const build=(depths,osm,tier="low")=>{
    const api=env.window.KaistDistrictBuildings({T:window.THREE,tier,hAt:(x,z)=>.08*x*z+.12*z*z,
      renderer:{capabilities:{getMaxAnisotropy:()=>1}}});
    api.apron({osm,c:[5,0],elevation:{edge:0,apronDepths:depths}},[[0,0],[10,0],[10,5],[0,5]]);
    return api.chunk(5,0);
  };
  const depths=[2,2,3.4,3,2];
  const mesh=build(depths,10),other=build(depths,11);
  assert.deepEqual(mesh.uv,build(depths,10).uv);
  assert.deepEqual(mesh.pos,other.pos);
  assert.deepEqual(mesh.index,other.index);
  const phase=other.uv[0]-mesh.uv[0];
  assert.notEqual(phase,0);
  for(let i=0;i<mesh.tile.length;i++){
    const delta=other.uv[2*i]-mesh.uv[2*i];
    assert(Math.abs(delta-(mesh.tile[i]===24?phase:0))<1e-8);
    assert.equal(other.uv[2*i+1],mesh.uv[2*i+1]);
  }
  assert.equal(mesh.tile.filter(t=>t===24).length,15);
  assert(mesh.index.every(i=>i>=0&&i<mesh.tile.length));
  function checkDrain(mesh){
    const drains=[];
    for(let i=0;i<mesh.tile.length;i++)if([25,27].includes(mesh.tile[i])){
      const [x,y,z]=mesh.pos.slice(i*3,i*3+3);
      drains.push([x,y,z]);
      assert(mesh.uv.slice(2*i,2*i+2).every(v=>v>=-1e-8&&v<=1+1e-8));
      // Independent barycentric check against the triangles actually submitted.
      let found=false;
      for(let k=0;k<mesh.index.length;k+=3){
        const ids=mesh.index.slice(k,k+3);
        if(ids.some(j=>mesh.tile[j]!==24))continue;
        const [a,b,c]=ids.map(j=>mesh.pos.slice(j*3,j*3+3));
        const cross=(a,b,c)=>(b[0]-a[0])*(c[2]-a[2])-(c[0]-a[0])*(b[2]-a[2]);
        const p=[x,y,z],den=cross(a,b,c);
        const u=cross(p,b,c)/den,v=cross(a,p,c)/den,w=1-u-v;
        if(Math.min(u,v,w)<-1e-8)continue;
        const lift=y-u*a[1]-v*b[1]-w*c[1];
        if(mesh.tile[i]===25)assert(Math.abs(lift-.004)<1e-7);
        else assert([.008,.009,.011].some(h=>Math.abs(lift-h)<1e-7));
        found=true;
      }
      assert(found);
    }
    assert(drains.length>4,"grate crosses the panel diagonal");
  }
  checkDrain(mesh);
  const detailed=build(depths,10,"high");
  checkDrain(detailed);
  // Check the unclipped path as well. Each rib must share the plate UV,
  // including the 1/16 pitch used by the raised casting's atlas cell.
  const level=build([2,2,2,2,2],10,"high");
  const ribs=new Set();
  for(let i=0;i<level.tile.length;i++)if(level.tile[i]===27){
    const u=level.uv[2*i],v=level.uv[2*i+1];
    assert(Math.abs(level.pos[i*3]-3.75-(u-.5)*.58)<1e-8);
    if(Math.abs(v-.095)<1e-8)ribs.add(Math.round(16*u));
  }
  assert.deepEqual([...ribs].sort((a,b)=>a-b),Array.from({length:15},(_,i)=>i+1));
  assert(detailed.tile.filter(t=>t===27).length>=80);
  assert(!mesh.tile.includes(27) && !build(depths,10,"mid").tile.includes(27));
  for(const tier of ["mid","high"]){
    const m=build([.15,2,0,3,.25],10,tier);
    const vertices=new Set();
    for(let i=0;i<m.tile.length;i++)if(m.tile[i]===24){
      const [x,y,z]=m.pos.slice(3*i,3*i+3);
      assert(Math.abs(m.uv[2*i+1]+z/2)<1e-9);
      assert(x<=2.5||x>=7.5);
      vertices.add([x,y,z].join());
    }
    assert.equal(vertices.size,16);
    // Every point on the exposed ends has a matching skirting vertex,
    // including the grade break and both ends of the bevel.
    const skirt=new Set();
    for(let i=0;i<m.tile.length;i++)if(m.tile[i]===41)
      skirt.add(m.pos.slice(3*i,3*i+3).join());
    for(const p of vertices)assert(skirt.has(p));
  }
  const split=build([2,2,0,2,2]);
  assert.equal(split.tile.filter(t=>t===24).length,12);
  assert(!split.tile.includes(25));
  for(let k=0;k<split.index.length;k+=3){
    const xs=split.index.slice(k,k+3).map(j=>split.pos[j*3]);
    assert(Math.max(...xs)<=2.5||Math.min(...xs)>=7.5);
  }
});

test('surveyed apron edges gain an inward chamfer only above low quality',()=>{
  const pen=new Proxy({}, {get:()=>()=>pen});
  const src=fs.readFileSync(require.resolve('../district-buildings.js'),'utf8');
  const surveyed=town.b.filter(b=>{
    const depths=window.KaistStreetElevations[b.osm]?.apronDepths;
    return depths?.some((d,j)=>j&&Math.min(depths[j-1]||0,d||0)>=.15);
  });
  const panels=[0,0],buildings=[0,0];
  for(const b of surveyed){
    buildings[b.district]++;
    const depths=window.KaistStreetElevations[b.osm].apronDepths;
    for(let j=1;j<5;j++)if(Math.min(depths[j-1]||0,depths[j]||0)>=.15)panels[b.district]++;
  }
  assert.deepEqual(buildings,[93,165]);
  assert.deepEqual(panels,[357,621]);
  const build=tier=>{
    const env={window:{},document:{createElement:()=>({getContext:()=>pen})},Image:class{}};
    vm.runInNewContext(src.replace('return {add,finish,display,apron};','return {apron,chunks};'),env);
    const api=env.window.KaistDistrictBuildings({T:window.THREE,tier,hAt:(x,z)=>x*.003+z*.002,
      renderer:{capabilities:{getMaxAnisotropy:()=>1}}});
    for(const b of surveyed)api.apron({...b,elevation:window.KaistStreetElevations[b.osm]},b.p);
    let triangles=0,positions=0;
    for(const chunk of api.chunks.values()){
      triangles+=chunk.index.filter(i=>chunk.tile[i]===24).length/3;
      positions+=chunk.tile.filter(t=>t===24).length;
    }
    return {triangles,positions};
  };
  const count=panels[0]+panels[1],high=build('high'),low=build('low');
  assert.equal(low.triangles,4*count);
  assert.equal(high.triangles,6*count);
  assert.equal(high.positions,low.positions/3*4);
  assert(high.positions<low.positions+count*4,"no duplicate bevel quads");
  assert.deepEqual(build('mid'),high);
});

test("clipped and reversed kerbs share the cap station on every vertical segment",()=>{
  const src=fs.readFileSync(require.resolve('../campus-roads.js'),'utf8')
    .replace('pavementMaterial(T, K.renderer, K.tier)','new T.MeshLambertMaterial()')
    .replace('    const survey = window.KaistDistrictRoadSurvey','    return {border,chunks};\n    const survey = window.KaistDistrictRoadSurvey');
  const env={window:{}};
  vm.runInNewContext(fs.readFileSync(require.resolve('../campus-surface-mesh.js'),'utf8'),env);
  vm.runInNewContext(src,env);
  for(const sign of [-1,1]){
    const {border,chunks}=env.window.KaistCampusRoads({
      T:window.THREE,ground:{userData:{}},hAt:(x,z)=>x*.03+z*.01,
      drapeGround:(poly,emit)=>emit(poly)
    },{bounds:[0,0,40,40]});
    const edge=[[4,5],[14,5]];
    if(sign<0)edge.reverse();
    const uv=([x,z])=>[z-5,32+sign*(x-4)];
    border({left:edge,feat:{height:([x,z])=>x*.03+z*.01+.15},uv},edge,
      [{p:[[8,4],[10,4],[10,6],[8,6]]}],false);
    const buf=[...chunks.values()][0];
    assert(buf.pavement.length>16);
    const cap=new Set(),side=new Set();
    for(let i=0;i<buf.pavement.length;i++){
      const [x,,z]=buf.position.slice(i*3,i*3+3);
      assert(x<=8.035001||x>=9.964999); // 35 mm overlap at a clip boundary
      assert(Math.abs(buf.course[i*2+1]-uv([x,z])[1])<1e-8);
      (buf.normal[i*3+1]===0?side:cap).add(x);
    }
    assert.equal(cap.size,4);
    for(const x of cap)assert(side.has(x));
  }
});

test("surveyed Gung and Eoeun manholes gain two raised rings above low quality",()=>{
  const src=fs.readFileSync(require.resolve('../campus-roads.js'),'utf8');
  const start=src.indexOf('  function surveyedLidRings('),end=src.indexOf('\n  const dot =',start);
  assert(start>=0&&end>start);
  const rings=new Function(src.slice(start,end)+'; return surveyedLidRings;')();
  const polygons=[],at=(u,v)=>[u,v];
  const emitted=rings(at,()=>1,(poly,height,material)=>polygons.push({poly,height,material}),13);
  assert.equal(emitted,32);
  assert.equal(polygons.length,32);
  assert(polygons.every(({poly,height,material})=>poly.length===4&&height()===1&&material===13));
  const radii=[...new Set(polygons.flatMap(({poly})=>poly.map(([x,z])=>
    Math.round(Math.hypot(x,z)*1000)/1000)))].sort((a,b)=>a-b);
  assert.deepEqual(radii,[.205,.225,.298,.345]);
  const context={window:{}};
  vm.runInNewContext(fs.readFileSync(require.resolve('../district-road-survey.js'),'utf8'),context);
  const lids=context.window.KaistDistrictRoadSurvey.marks.filter(mark=>mark[0]==='lid');
  assert.equal(lids.length,6);
  assert.deepEqual([lids.filter(([,x])=>x< -700).length,lids.filter(([,x])=>x>=-700).length],[2,4]);
  assert.match(src,/if\(K\.tier!=="low"\)surveyedLidRings/);
});

test("surveyed district drain grates and stone stops gain physical depth above low quality",()=>{
  const src=fs.readFileSync(require.resolve('../campus-roads.js'),'utf8');
  const start=src.indexOf('  function surveyedGrate('),end=src.indexOf('\n  const dot =',start);
  assert(start>=0&&end>start);
  const helpers=new Function(src.slice(start,end)+'; return {surveyedGrate,surveyedStoneStop};')();
  const panels=[],at=(u,v)=>[u,v],top=()=>2;
  const grateCount=helpers.surveyedGrate(at,top,
    (poly,height,material)=>panels.push({poly,height,material}),{recess:0,steel:13});
  assert.equal(grateCount,13);
  assert.equal(panels.length,13);
  assert.equal(panels.filter(p=>p.material===0&&p.height()===1.994).length,1);
  assert.equal(panels.filter(p=>p.material===13&&p.height()===2.004).length,12);
  const transverse=panels.filter(({poly})=>{
    const xs=poly.map(p=>p[0]),zs=poly.map(p=>p[1]);
    return Math.max(...xs)-Math.min(...xs)>.33&&Math.max(...zs)-Math.min(...zs)<.02;
  });
  assert.equal(transverse.length,7);

  const caps=[],walls=[];
  const stoneCount=helpers.surveyedStoneStop(at,top,
    (poly,height,material)=>caps.push({poly,height,material}),
    (a,b,lower,upper,material)=>walls.push({a,b,lower,upper,material}),14);
  assert.equal(stoneCount,9);
  assert.equal(caps.length,5);
  assert.equal(walls.length,4);
  assert(caps.every(p=>p.material===14)&&walls.every(p=>p.material===14));
  const topPanel=caps[0];
  assert.deepEqual([Math.min(...topPanel.poly.map(p=>p[0])),Math.max(...topPanel.poly.map(p=>p[0])),
    Math.min(...topPanel.poly.map(p=>p[1])),Math.max(...topPanel.poly.map(p=>p[1]))],[-.185,.185,-.62,.62]);
  assert.equal(topPanel.height(),2.34);
  assert.equal(walls[0].lower(),2);
  assert.equal(walls[0].upper(),2.06);
  assert.equal(caps[1].height(caps[1].poly[0]),2.06);
  assert.equal(caps[1].height(caps[1].poly[3]),2.34);

  const context={window:{}};
  vm.runInNewContext(fs.readFileSync(require.resolve('../district-road-survey.js'),'utf8'),context);
  const marks=context.window.KaistDistrictRoadSurvey.marks;
  const grates=marks.filter(mark=>mark[0]==='grate'),stones=marks.filter(mark=>mark[0]==='stone');
  assert.deepEqual([grates.length,grates.filter(([,x])=>x>=-700).length],[2,2]);
  assert.deepEqual([stones.length,stones.filter(([,x])=>x< -700).length],[5,5]);
  assert.match(src,/K\.tier==="low"[\s\S]*surveyedStoneStop\(at,top,drape,wall,kind\.stone\)/);
  assert.match(src,/K\.tier==="low"[\s\S]*surveyedGrate\(at,top,drape,\{recess:kind\.asphalt,steel:kind\.steel\}\)/);
});

test("surveyed Gung and Eoeun parking dividers gain T-shaped end caps above low quality",()=>{
  const src=fs.readFileSync(require.resolve('../campus-roads.js'),'utf8');
  const start=src.indexOf('  function surveyedBayCaps('),end=src.indexOf('\n  const dot =',start);
  assert(start>=0&&end>start);
  const caps=new Function(src.slice(start,end)+'; return surveyedBayCaps;')();
  const lines=[],at=(u,v)=>[u,v],top=()=>3;
  const emitted=caps(at,(a,b,width,material,height)=>lines.push({a,b,width,material,height}),8,top);
  assert.equal(emitted,2);
  assert.deepEqual(lines.map(({a,b})=>[a,b]),[
    [[-1.04,-.18],[-1.04,.18]],
    [[1.5,-.18],[1.5,.18]]
  ]);
  assert(lines.every(({width,material,height})=>width===.095&&material===8&&height===top));

  const context={window:{}};
  vm.runInNewContext(fs.readFileSync(require.resolve('../district-road-survey.js'),'utf8'),context);
  const bays=context.window.KaistDistrictRoadSurvey.marks.filter(mark=>mark[0]==='bay');
  assert.deepEqual([bays.length,bays.filter(([,x])=>x< -700).length,
    bays.filter(([,x])=>x>=-700).length],[4,1,3]);
  assert.match(src,/paint\(at\(-1\.04,0\),at\(1\.5,0\),\.095,kind\.white,top\);/);
  assert.match(src,/if\(K\.tier!=="low"\)surveyedBayCaps\(at,paint,kind\.white,top\);/);
});

test("surveyed Eoeun corner patches and Gung junction inlays retain only perimeter joints",()=>{
  const src=fs.readFileSync(require.resolve('../campus-roads.js'),'utf8');
  const start=src.indexOf('  function surveyedBoundaryJoints('),end=src.indexOf('\n  const dot =',start);
  assert(start>=0&&end>start);
  const joints=new Function(src.slice(start,end)+'; return surveyedBoundaryJoints;')();
  const lines=[],top=()=>2;
  const twoTriangles=[[[0,0],[2,0],[2,2]],[[0,0],[2,2],[0,2]]];
  assert.equal(joints(twoTriangles,(a,b,width,material,height)=>lines.push({a,b,width,material,height}),25,top),4);
  assert.equal(lines.length,4);
  assert(lines.every(({width,material,height})=>width===.035&&material===25&&height===top));
  assert(!lines.some(({a,b})=>[a,b].every(([x,z])=>x===z)));

  const context={window:{}};
  vm.runInNewContext(fs.readFileSync(require.resolve('../district-road-survey.js'),'utf8'),context);
  const survey=context.window.KaistDistrictRoadSurvey;
  assert.equal(joints(survey.corners.map(([,outline])=>outline),()=>{},25,top),16);
  assert(survey.corners.every(([,outline])=>outline.every(([x])=>x>=-700)));
  const junctions=survey.junctions.map(([pattern,x,z,r])=>pattern==='brick'
    ? [[x-r,z-r],[x+r,z-r],[x+r,z+r],[x-r,z+r]]
    : Array.from({length:32},(_,i)=>[x+r*Math.cos(i*Math.PI/16),z+r*Math.sin(i*Math.PI/16)]));
  assert.equal(joints(junctions,()=>{},25,top),72);
  assert(survey.junctions.every(([,x])=>x< -700));
  assert.match(src,/surveyedBoundaryJoints\(surveyedCorners,paint,kind\.joint,q=>flat\(q\)\+pad\+\.012\)/);
  assert.match(src,/surveyedBoundaryJoints\(surveyedJunctions,paint,kind\.joint,q=>flat\(q\)\+pad\+\.020\)/);
});

test("surveyed road paint erodes separately from cast-iron lid centres",()=>{
  const src=fs.readFileSync(require.resolve('../campus-roads.js'),'utf8');
  const context={window:{}};
  vm.runInNewContext(fs.readFileSync(require.resolve('../district-road-survey.js'),'utf8'),context);
  const marks=context.window.KaistDistrictRoadSurvey.marks;
  const painted=marks.filter(([type])=>['30','outline30','elder','child','hatch','arrow'].includes(type));
  const lids=marks.filter(([type])=>type==='lid');
  assert.deepEqual([painted.length,painted.filter(([,x])=>x< -700).length,
    painted.filter(([,x])=>x>=-700).length],[9,8,1]);
  assert.deepEqual([lids.length,lids.filter(([,x])=>x< -700).length,
    lids.filter(([,x])=>x>=-700).length],[6,2,4]);
  assert.match(src,/campus-pavement-pbr-v6/);
  assert.match(src,/bool lidStencil=alongRoad\.x>\.25 && alongRoad\.x<\.5 && alongRoad\.y<\.5;/);
  assert.match(src,/if\(lidStencil\)\{[\s\S]*float casting=dot[\s\S]*vec3\(\.205,\.215,\.218\)/);
  assert.match(src,/#ifdef STANDARD[\s\S]*float neighborAlpha=[\s\S]*float paintRim=[\s\S]*if\(edgeLoss>\.62\) discard;/);
});

test('district clipping keeps partial index runs, transforms and the full shadow range',()=>{
  const T=window.THREE;
  const pen=new Proxy({}, {get:()=>()=>pen});
  const env={window:{},document:{createElement:()=>({getContext:()=>pen})},Image:class{}};
  const src=fs.readFileSync(require.resolve('../district-buildings.js'),'utf8');
  vm.runInNewContext(src.replace('return {add,finish,display,apron};','return {clipStreetRuns};'),env);
  const api=env.window.KaistDistrictBuildings({T,renderer:{capabilities:{getMaxAnisotropy:()=>1}}});
  for(const stride of [8,16,48]){
    const pos=[],index=[];
    for(const [x,n] of [[0,stride],[100,stride],[50,1]]){
      const v=pos.length/3;
      pos.push(x,0,0,x+1,0,0,x,1,0);
      for(let j=0;j<n;j++)index.push(v,v+1,v+2);
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    g.setIndex(index);
    const mesh=new T.Mesh(g);
    mesh.position.x=12;mesh.updateMatrixWorld();
    api.clipStreetRuns(mesh,stride);
    for(const [x,half,start,count] of [[62,3,stride*2,1],[112,2,stride,stride],
      [37,28,0,2*stride+1],[150,2,0,0],[12,2,0,stride]]){
      const camera=new T.OrthographicCamera(-half,half,3,-3,.1,50);
      camera.position.set(x,0,10);camera.updateMatrixWorld();
      mesh.onBeforeRender(null,null,camera);
      assert.deepEqual(g.drawRange,{start:start*3,count:count*3});
      mesh.onAfterRender();
      assert.deepEqual(g.drawRange,{start:0,count:Infinity});
    }
  }
  // One pair in the middle of a short run is visible. Keep the final
  // unpaired triangle when looking the other way, then restore shadows.
  {
    const g=new T.BufferGeometry(),pos=[];
    for(const x of [-30,-30,0,0,30,30,60])
      pos.push(x,0,0,x+1,0,0,x,1,0);
    g.setAttribute("position",new T.Float32BufferAttribute(pos,3));
    g.setIndex(Array.from({length:21},(_,i)=>i));
    const mesh=new T.Mesh(g);api.clipStreetRuns(mesh,16);
    for(const [x,start,count] of [[0,6,6],[60,18,3],[15,0,0]]){
      const camera=new T.OrthographicCamera(-2,2,2,-2,.1,30);
      camera.position.set(x,0,10);camera.updateMatrixWorld();
      mesh.onBeforeRender(null,null,camera);
      assert.deepEqual(g.drawRange,{start,count});
      mesh.onAfterRender();
      assert.equal(g.drawRange.count,Infinity);
    }
  }
  // The first coarse run straddles the view, but every 8-triangle
  // slice in it is outside. Only the middle of the second run is visible.
  const xPositions=[-50,50,-50,50,-50,50, -50,0,50,50,50,-50, 30];
  const pos=[],index=[];
  for(const [i,x] of xPositions.entries()){
    pos.push(x,0,0,x+1,0,0,x,1,0);
    for(let j=0;j<(i===12?1:8);j++)index.push(3*i,3*i+1,3*i+2);
  }
  const g=new T.BufferGeometry();
  g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setIndex(index);
  const mesh=new T.Mesh(g);api.clipStreetRuns(mesh,48);
  for(const [x,start,count] of [[0,56,8],[30,96,1],[17,0,0],[-50,0,96],[50,8,80]]){
    const camera=new T.OrthographicCamera(-2,2,2,-2,.1,30);
    camera.position.set(x,0,10);camera.updateMatrixWorld();
    mesh.onBeforeRender(null,null,camera);
    assert.deepEqual(g.drawRange,{start:start*3,count:count*3});
    mesh.onAfterRender();
    assert.deepEqual(g.drawRange,{start:0,count:Infinity});
  }
});

test('a mapped door splits a straight wall without losing its opening on short edges',()=>{
  const pen=new Proxy({}, {get:()=>()=>pen});
  const env={window:{},document:{createElement:()=>({getContext:()=>pen})},Image:class{}};
  const src=fs.readFileSync(require.resolve('../district-buildings.js'),'utf8');
  vm.runInNewContext(src.replace('return {add,finish,display,apron};','return {add,chunk,room,faces};'),env);
  function lobby(p,style,door,walkHeightAt,roadAt,hAt=()=>1.25,drapeGround){
    const api=env.window.KaistDistrictBuildings({T:window.THREE,hAt,walkHeightAt,roadAt,drapeGround,
      renderer:{capabilities:{getMaxAnisotropy:()=>1}}});
    api.add({c:[4,2],osm:15,district:1,front:0,door,style,fl:3,n:""},p,[],.4,6,16);
    const {pos,tile}=api.chunk(4,2);
    assert(pos.every(Number.isFinite));
    const panes=tile.flatMap((t,i)=>t===api.room.lobby?[pos.slice(i*3,i*3+3)]:[]);
    panes.entryFloor=tile.flatMap((t,i)=>t===api.faces.entryMat?
      [pos.slice(i*3,i*3+3)]:[]);
    return panes;
  }
  const p=[[0,0],[.9,0],[8,.03],[8,5],[0,5]];
  const door=lobby(p,'housing',p[1]);
  assert.equal(door.length,4);
  assert.equal(Math.min(...door.map(v=>v[1])),1.25);
  assert(Math.abs((door[0][0]+door[1][0])/2-.9)<1e-6);
  assert.equal(door.entryFloor.length,4);
  assert.equal(new Set(door.entryFloor.map(v=>v[1])).size,1);
  assert(door.entryFloor.every(p=>Math.abs(p[1]-1.262)<1e-7));
  const grade=(x,z)=>1.25+.05*x-.03*z;
  const ramp=lobby(p,'housing',p[1],grade);
  assert.equal(ramp.entryFloor.length,4);
  for(const [x,h,z] of ramp.entryFloor)assert(Math.abs(h-grade(x,z)-.012)<1e-7);
  assert.deepEqual([...ramp],[...door]);
  const path=(x,z)=>z<-.7?{surfaceY:grade(x,z)+.082}:null;
  const paved=lobby(p,'housing',p[1],grade,path,grade);
  for(const [x,h,z] of paved.entryFloor)assert(Math.abs(h-grade(x,z)-.094)<1e-7);
  const bridge=lobby(p,'housing',p[1],grade,()=>({surfaceY:4}),grade);
  assert.deepEqual(bridge.entryFloor,ramp.entryFloor);
  const steep=x=>1+.2*x;
  const split=lobby(p,'housing',p[1],steep,x=>({surfaceY:steep(x)+.082}),steep,
    ([a,b,c,d],emit)=>{emit([a,b,c]);emit([a,c,d]);});
  assert.equal(split.entryFloor.length,6);
  for(const [x,y] of split.entryFloor)assert(Math.abs(y-steep(x)-.11)<1e-7);
  assert(Math.max(...door.entryFloor.map(v=>Math.abs(v[2])))-
    Math.min(...door.entryFloor.map(v=>Math.abs(v[2])))>.2);
  assert.equal(lobby(p,'housing',undefined).length,0);
  assert.equal(lobby([[0,0],[.9,0],[.9,5],[0,5]],'housing',p[1]).length,0);
  const civic=lobby([[0,0],[1.3,0],[4,0],[4,5],[0,5]],'civic',[1.3,0]);
  assert.equal(civic.length,4);
  assert(civic[1][0]-civic[0][0]>2);
});

test('both sides of a split housing entrance reserve masonry only at street level',()=>{
  const pen=new Proxy({}, {get:()=>()=>pen});
  const env={window:{},document:{createElement:()=>({getContext:()=>pen})},Image:class{}};
  const src=fs.readFileSync(require.resolve('../district-buildings.js'),'utf8');
  vm.runInNewContext(src.replace('return {add,finish,display,apron};','return {add,chunk,skin};'),env);
  for(const front of [0,4]){
    const api=env.window.KaistDistrictBuildings({T:window.THREE,tier:'high',hAt:()=>0,
      renderer:{capabilities:{getMaxAnisotropy:()=>1}}});
    const p=[[0,0],[4,0],[10,0],[10,6],[0,6]];
    if(front===4)p.push(p.shift());
    // A survey on a side wall must not suppress the entrance treatment.
    const elevation=front===0?window.KaistStreetElevations[1530567977]:undefined;
    api.add({c:[5,3],osm:15,district:1,front,door:[4,0],style:'housing',mat:'brick',fl:3,n:'',elevation},p,[],-.5,0,9);
    const {pos,tile,uv}=api.chunk(5,3),rows=[];
    const seam=tile.flatMap((t,i)=>t===29 && pos[3*i]===4 && pos[3*i+2]===0?[uv[2*i]]:[]);
    assert.equal(seam.length,4);
    assert(seam.every(u=>Math.abs(u)<1e-6));
    // The phone projects 28 mm at the stationary jamb. It must never
    // overlap the clear width of the leaf, even across the closing edge.
    const button=tile.flatMap((_,i)=>pos[3*i+2]===-.228?[pos[3*i]]:[]);
    assert(button.length>0 && button.every(x=>x<4-.625 && x>4-.625-.11));
    for(let i=0;i<tile.length;i+=4){
      if(tile[i]!==api.skin.brickWindows || pos[i*3+2]!==0 || pos[i*3+5]!==0)continue;
      rows.push([pos[i*3],pos[i*3+3],pos[i*3+1],pos[i*3+7]]);
    }
    assert.deepEqual(rows.filter(r=>r[2]===3).sort((a,b)=>a[0]-b[0]),[[0,4,3,9],[4,10,3,9]]);
    const ground=rows.filter(r=>r[2]===0);
    assert.equal(ground.length,2);
    assert(ground.every(([a,b,,h])=>h===3 && (b<3.2 || a>4.8)));
  }
});

test('high quality surveyed awnings gain an underside, closed ends and two support arms',()=>{
  const pen=new Proxy({}, {get:()=>()=>pen});
  const src=fs.readFileSync(require.resolve('../district-buildings.js'),'utf8');
  const build=tier=>{
    const env={window:{},document:{createElement:()=>({getContext:()=>pen})},Image:class{}};
    vm.runInNewContext(src.replace('return {add,finish,display,apron};','return {add,chunk};'),env);
    const b=town.b.find(b=>String(b.osm)==='1530780651');
    const survey=window.KaistStreetElevations[b.osm];
    assert(survey.awning);
    const api=env.window.KaistDistrictBuildings({T:window.THREE,tier,hAt:()=>0,
      renderer:{capabilities:{getMaxAnisotropy:()=>1}}});
    api.add({...b,elevation:{...survey,roofline:false,stores:[],fasciaScan:null}},b.p,[],0,9,9);
    const buf=api.chunk(b.c[0],b.c[1]);
    return {triangles:buf.index.length/3,positions:buf.pos.length/3};
  };
  const high=build('high'),low=build('low');
  assert.deepEqual(high,{triangles:low.triangles+10,positions:low.positions+20});
});

test('surveyed condenser locations retain estimated brackets and drain hoses only at high quality',()=>{
  const pen=new Proxy({}, {get:()=>()=>pen});
  const src=fs.readFileSync(require.resolve('../district-buildings.js'),'utf8');
  const build=tier=>{
    const env={window:{},document:{createElement:()=>({getContext:()=>pen})},Image:class{}};
    vm.runInNewContext(src.replace('return {add,finish,display,apron};','return {add,chunk};'),env);
    const b=town.b.find(b=>b.osm==='addr-3020012200103950012011209');
    const observed=window.KaistStreetElevations[b.osm];
    assert.equal(observed.ac.length,4);
    const api=env.window.KaistDistrictBuildings({T:window.THREE,tier,hAt:()=>0,
      renderer:{capabilities:{getMaxAnisotropy:()=>1}}});
    api.add({...b,elevation:{...observed,roofline:false,awning:null,glass:null,
      stores:[],fasciaScan:null}},b.p,[],0,9,9);
    const buf=api.chunk(b.c[0],b.c[1]);
    return {triangles:buf.index.length/3,positions:buf.pos.length/3};
  };
  const high=build('high'),low=build('low');
  assert.deepEqual(high,{triangles:low.triangles+96,positions:low.positions+192});
});

test('surveyed parking bays gain threshold drains and ceiling panels only at high quality',()=>{
  const pen=new Proxy({}, {get:()=>()=>pen});
  const src=fs.readFileSync(require.resolve('../district-buildings.js'),'utf8');
  const surveyed=town.b.filter(b=>window.KaistStreetElevations[b.osm]?.parking?.length);
  assert.deepEqual(surveyed.map(b=>b.district).sort(),[0,0,1,1,1]);
  assert.equal(surveyed.reduce((n,b)=>n+window.KaistStreetElevations[b.osm].parking.length,0),8);
  const build=tier=>{
    let triangles=0,positions=0;
    for(const b of surveyed){
      const env={window:{},document:{createElement:()=>({getContext:()=>pen})},Image:class{}};
      vm.runInNewContext(src.replace('return {add,finish,display,apron};','return {add,chunk};'),env);
      const observed=window.KaistStreetElevations[b.osm];
      const api=env.window.KaistDistrictBuildings({T:window.THREE,tier,hAt:()=>0,
        renderer:{capabilities:{getMaxAnisotropy:()=>1}}});
      api.add({...b,elevation:{...observed,roofline:false,rows:[],awning:null,ac:[],glass:null,
        piers:[],bands:[],stores:[],fasciaScan:null}},b.p,[],0,9,9);
      const buf=api.chunk(b.c[0],b.c[1]);
      triangles+=buf.index.length/3;positions+=buf.pos.length/3;
    }
    return {triangles,positions};
  };
  const high=build('high'),low=build('low');
  assert.deepEqual(high,{triangles:low.triangles+32,positions:low.positions+64});
});

test('surveyed glass walls gain perimeter rails and lower drip edges only at high quality',()=>{
  const pen=new Proxy({}, {get:()=>()=>pen});
  const src=fs.readFileSync(require.resolve('../district-buildings.js'),'utf8');
  const surveyed=town.b.filter(b=>window.KaistStreetElevations[b.osm]?.glass?.length);
  assert.deepEqual(surveyed.map(b=>b.district).sort(),[0,0,0,0,0,1,1,1]);
  assert.equal(surveyed.reduce((n,b)=>n+window.KaistStreetElevations[b.osm].glass.length,0),9);
  const build=tier=>{
    let triangles=0,positions=0;
    for(const b of surveyed){
      const env={window:{},document:{createElement:()=>({getContext:()=>pen})},Image:class{}};
      vm.runInNewContext(src.replace('return {add,finish,display,apron};','return {add,chunk};'),env);
      const observed=window.KaistStreetElevations[b.osm];
      const api=env.window.KaistDistrictBuildings({T:window.THREE,tier,hAt:()=>0,
        renderer:{capabilities:{getMaxAnisotropy:()=>1}}});
      api.add({...b,elevation:{...observed,roofline:false,rows:[],awning:null,ac:[],parking:null,
        piers:[],bands:[],stores:[],fasciaScan:null}},b.p,[],0,9,9);
      const buf=api.chunk(b.c[0],b.c[1]);
      triangles+=buf.index.length/3;positions+=buf.pos.length/3;
    }
    return {triangles,positions};
  };
  const high=build('high'),low=build('low');
  assert.deepEqual(high,{triangles:low.triangles+90,positions:low.positions+180});
});

test('surveyed window openings gain reveals and finished sill ends only at high quality',()=>{
  const pen=new Proxy({}, {get:()=>()=>pen});
  const src=fs.readFileSync(require.resolve('../district-buildings.js'),'utf8');
  const surveyed=town.b.filter(b=>window.KaistStreetElevations[b.osm]?.openings?.length);
  assert.equal(surveyed.filter(b=>b.district===0).length,10);
  assert.equal(surveyed.filter(b=>b.district===1).length,12);
  assert.equal(surveyed.reduce((n,b)=>n+window.KaistStreetElevations[b.osm].openings.length,0),64);
  const build=tier=>{
    let triangles=0,positions=0;
    for(const b of surveyed){
      const env={window:{},document:{createElement:()=>({getContext:()=>pen})},Image:class{}};
      vm.runInNewContext(src.replace('return {add,finish,display,apron};','return {add,chunk};'),env);
      const observed=window.KaistStreetElevations[b.osm];
      const elevation={...observed,roofline:false,rows:[],awning:null,ac:[],parking:null,glass:null,stores:[],fasciaScan:null,
        trimScan:null,piers:[],bands:[]};
      const api=env.window.KaistDistrictBuildings({T:window.THREE,tier,hAt:()=>0,
        renderer:{capabilities:{getMaxAnisotropy:()=>1}}});
      api.add({...b,elevation},b.p,[],0,0,9);
      const buf=api.chunk(b.c[0],b.c[1]);
      triangles+=buf.index.length/3;positions+=buf.pos.length/3;
    }
    return {triangles,positions};
  };
  const high=build('high'),low=build('low');
  assert.deepEqual(high,{triangles:low.triangles+640,positions:low.positions+1280});
});

test('surveyed facade piers and bands gain closed returns only at high quality',()=>{
  const pen=new Proxy({}, {get:()=>()=>pen});
  const src=fs.readFileSync(require.resolve('../district-buildings.js'),'utf8');
  const surveyed=town.b.filter(b=>{
    const s=window.KaistStreetElevations[b.osm];
    return s?.piers?.length || s?.bands?.length;
  });
  const items=surveyed.reduce((n,b)=>{
    const s=window.KaistStreetElevations[b.osm];
    return n+(s.piers?.length||0)+(s.bands?.length||0);
  },0);
  assert.equal(items,47);
  assert(surveyed.some(b=>b.district===0) && surveyed.some(b=>b.district===1));
  const build=tier=>{
    let triangles=0,positions=0;
    for(const b of surveyed){
      const env={window:{},document:{createElement:()=>({getContext:()=>pen})},Image:class{}};
      vm.runInNewContext(src.replace('return {add,finish,display,apron};','return {add,chunk};'),env);
      const observed=window.KaistStreetElevations[b.osm];
      const elevation={...observed,roofline:false,rows:[],awning:null,ac:[],parking:null,glass:null,openings:null,
        stores:[],fasciaScan:null,trimScan:null};
      const api=env.window.KaistDistrictBuildings({T:window.THREE,tier,hAt:()=>0,
        renderer:{capabilities:{getMaxAnisotropy:()=>1}}});
      api.add({...b,elevation},b.p,[],0,0,9);
      const buf=api.chunk(b.c[0],b.c[1]);
      triangles+=buf.index.length/3;positions+=buf.pos.length/3;
    }
    return {triangles,positions};
  };
  const high=build('high'),low=build('low');
  assert.deepEqual(high,{triangles:low.triangles+376,positions:low.positions+752});
});

test('surveyed horizontal mouldings gain undersides and end caps only at high quality',()=>{
  const pen=new Proxy({}, {get:()=>()=>pen});
  const src=fs.readFileSync(require.resolve('../district-buildings.js'),'utf8');
  const surveyed=town.b.filter(b=>window.KaistStreetElevations[b.osm]?.trimScan);
  assert.equal(surveyed.filter(b=>b.district===0).length,11);
  assert.equal(surveyed.filter(b=>b.district===1).length,21);
  const build=tier=>{
    let triangles=0,positions=0;
    for(const b of surveyed){
      const env={window:{},document:{createElement:()=>({getContext:()=>pen})},Image:class{}};
      vm.runInNewContext(src.replace('return {add,finish,display,apron};','return {add,chunk};'),env);
      const observed=window.KaistStreetElevations[b.osm];
      const elevation={...observed,roofline:false,rows:[],awning:null,ac:[],parking:null,glass:null,openings:null,
        piers:[],bands:[],stores:[],fasciaScan:null};
      const api=env.window.KaistDistrictBuildings({T:window.THREE,tier,hAt:()=>0,
        renderer:{capabilities:{getMaxAnisotropy:()=>1}}});
      api.add({...b,elevation},b.p,[],0,0,9);
      const buf=api.chunk(b.c[0],b.c[1]);
      triangles+=buf.index.length/3;positions+=buf.pos.length/3;
    }
    return {triangles,positions};
  };
  const high=build('high'),low=build('low');
  assert.deepEqual(high,{triangles:low.triangles+192,positions:low.positions+384});
});

test('surveyed storefront fascias gain top and end returns only at high quality',()=>{
  const pen=new Proxy({}, {get:()=>()=>pen});
  const src=fs.readFileSync(require.resolve('../district-buildings.js'),'utf8');
  const surveyed=town.b.filter(b=>window.KaistStreetElevations[b.osm]?.fasciaScan);
  assert.equal(surveyed.filter(b=>b.district===0).length,67);
  assert.equal(surveyed.filter(b=>b.district===1).length,141);
  assert.equal(surveyed.reduce((n,b)=>n+window.KaistStreetElevations[b.osm].fasciaScan[1].length,0),381);
  const build=(tier,caps=true)=>{
    let triangles=0,positions=0;
    for(const b of surveyed){
      const env={window:{},document:{createElement:()=>({getContext:()=>pen})},Image:class{}};
      const code=caps?src:src.replace('if(K.tier!=="low" && scan && !fasciaArt && width>=.24 && fasciaY-ground>=.45){',
        'if(false && scan && !fasciaArt && width>=.24 && fasciaY-ground>=.45){');
      vm.runInNewContext(code.replace('return {add,finish,display,apron};','return {add,chunk};'),env);
      const observed=window.KaistStreetElevations[b.osm];
      const elevation={...observed,awning:null,ac:[],parking:null,glass:null,openings:null,
        piers:[],bands:[],trimScan:null};
      const api=env.window.KaistDistrictBuildings({T:window.THREE,tier,hAt:()=>0,
        renderer:{capabilities:{getMaxAnisotropy:()=>1}}});
      api.add({...b,door:null,streetModel:null,elevation},b.p,[],0,0,9);
      const buf=api.chunk(b.c[0],b.c[1]);
      triangles+=buf.index.length/3;positions+=buf.pos.length/3;
    }
    return {triangles,positions};
  };
  const high=build('high'),withoutCaps=build('high',false),low=build('low'),baseLow=build('low',false);
  assert.deepEqual(high,{triangles:withoutCaps.triangles+2286,positions:withoutCaps.positions+4572});
  assert.deepEqual(low,baseLow);
});

test('generic shop pull is fixed to the first bay between the sill and transom',()=>{
  const pen=new Proxy({}, {get:()=>()=>pen});
  const src=fs.readFileSync(require.resolve('../district-buildings.js'),'utf8');
  function shop(tier,width,h){
    const env={window:{},document:{createElement:()=>({getContext:()=>pen})},Image:class{}};
    vm.runInNewContext(src.replace('return {add,finish,display,apron};','return {add,chunk};'),env);
    const api=env.window.KaistDistrictBuildings({T:window.THREE,tier,hAt:()=>0,
      renderer:{capabilities:{getMaxAnisotropy:()=>1}}});
    const b={osm:1,district:1,c:[0,0],style:'shop',fl:1,front:0,n:'test'};
    api.add(b,[[0,0],[width,0],[width,5],[0,5]],[],0,0,h);
    const buf=api.chunk(0,0),faces=[];
    for(let i=0;i<buf.pos.length;i+=12){
      const [x,y,z,r,,z1,,,z2,,t,z3]=buf.pos.slice(i,i+12);
      if(z===z1 && z===z2 && z===z3 && z<0)faces.push({x,y,r,t,d:-z});
    }
    return {faces,far:Array.from(buf.far.pos)};
  }
  for(const width of [2.01,2.65,5.43,10.88]){
    const {faces,far}=shop('high',width,4.5);
    const near=d=>faces.filter(f=>Math.abs(f.d-d)<1e-6);
    const pull=near(.171),bolts=near(.138),jambs=near(.051).filter(f=>f.t-f.y>1.8);
    assert.equal(pull.length,1);assert.equal(bolts.length,2);assert.equal(jambs.length,2);
    assert(jambs[0].x>0 && jambs[1].r<width/Math.round(width/1.75));
    assert.equal(jambs[1].t,near(.073)[0].y);
    for(const bolt of bolts){
      assert(bolt.x>=jambs[1].x && bolt.r<=jambs[1].r);
      assert(bolt.y>pull[0].y && bolt.t<pull[0].t);
    }
    for(const tier of ['low','medium']){
      const other=shop(tier,width,4.5);
      assert.deepEqual(other.far,far);
      assert(!other.faces.some(f=>Math.abs(f.d-.171)<1e-6));
    }
    assert(!shop('high',width,2.2).faces.some(f=>Math.abs(f.d-.171)<1e-6));
  }
});

test('Gung 14 keeps the menu and sliding door UVs continuous under one canopy',()=>{
  const pen=new Proxy({}, {get:()=>()=>pen});
  const env={window:{},document:{createElement:()=>({getContext:()=>pen})},Image:class{}};
  const src=fs.readFileSync(require.resolve('../district-buildings.js'),'utf8');
  vm.runInNewContext(src.replace('return {add,finish,display,apron};','return {add,chunk,signs};'),env);
  const b=town.b.find(b=>b.osm==='04ebc37c-99b8-4416-949f-3dbc96a1bf41');
  const elevation=window.KaistStreetElevations[b.osm];
  for(const tier of ['high','low']){
    const api=env.window.KaistDistrictBuildings({T:window.THREE,tier,hAt:()=>0,
      renderer:{capabilities:{getMaxAnisotropy:()=>1}}});
    api.add({...b,elevation},b.p,[],0,0,b.h);
    const number=api.signs.find(s=>s.text==='14');
    const letters=api.signs.filter(s=>!s.both && (s.text==='봉구스'||s.text==='밥'));
    assert(api.signs.some(s=>s.both && s.text==='밥' && s.where[1]>4));
    assert.equal(letters.length,4);
    assert(letters.every(s=>s.inkOnly && s.where[1]+s.h/2<number.where[1]-number.h/2));
    assert(letters.filter(s=>s.text==='봉구스').every(s=>s.w>=2*s.h));
    const m=api.chunk(...b.c),slices=[];
    for(let i=0;i<m.tile.length;i+=4)if(m.tile[i]===46){
      const v=m.uv[i*2+1];
      assert(v===0 || v===.75,'duplicate fabric under the custom shade');
      if(v===0)slices.push([m.uv[i*2],m.uv[i*2+2],m.pos[i*3+2]]);
    }
    assert.equal(slices.length,tier==='high'?3:1);
    assert.equal(slices[0][0],0);
    assert.equal(slices.at(-1)[1],1);
    for(let i=1;i<slices.length;i++)assert.equal(slices[i-1][1],slices[i][0]);
    if(tier==='high'){
      assert.equal(slices[0][2],slices[2][2]);
      assert(slices[1][2]-slices[0][2]>.2);
    }
  }
});

test('surveyed storefront glazing gains closed base shoes above low quality',()=>{
  const pen=new Proxy({}, {get:()=>()=>pen});
  const src=fs.readFileSync(require.resolve('../district-buildings.js'),'utf8');
  const surveyed=town.b.filter(b=>{
    const s=window.KaistStreetElevations[b.osm];
    return (s?.stores||s?.fasciaScan?.[1])?.length;
  });
  const buildings=[0,0],sections=[0,0];
  for(const b of surveyed){
    buildings[b.district]++;
    sections[b.district]+=(window.KaistStreetElevations[b.osm].stores||
      window.KaistStreetElevations[b.osm].fasciaScan[1]).length;
  }
  assert.deepEqual(buildings,[88,168]);
  assert.deepEqual(sections,[142,305]);
  const build=(tier,shoes=true)=>{
    let triangles=0,positions=0;
    for(const b of surveyed){
      const env={window:{},document:{createElement:()=>({getContext:()=>pen})},Image:class{}};
      const code=shoes?src:src.replace('if(K.tier!=="low" && width>=.24){','if(false && width>=.24){');
      vm.runInNewContext(code.replace('return {add,finish,display,apron};','return {add,chunk};'),env);
      const observed=window.KaistStreetElevations[b.osm];
      const stores=observed.stores||observed.fasciaScan[1];
      const elevation={...observed,roofline:false,rows:[],awning:null,ac:[],parking:null,
        glass:null,openings:null,piers:[],bands:[],trimScan:null,stores,fasciaScan:null};
      const api=env.window.KaistDistrictBuildings({T:window.THREE,tier,hAt:()=>0,
        renderer:{capabilities:{getMaxAnisotropy:()=>1}}});
      api.add({...b,door:null,streetModel:null,elevation},b.p,[],0,0,9);
      const buf=api.chunk(b.c[0],b.c[1]);
      triangles+=buf.index.length/3;positions+=buf.pos.length/3;
    }
    return {triangles,positions};
  };
  const count=sections[0]+sections[1],high=build('high'),without=build('high',false);
  const low=build('low'),baseLow=build('low',false);
  assert.deepEqual(high,{triangles:without.triangles+count*8,positions:without.positions+count*16});
  assert.deepEqual(low,baseLow);
});

test('surveyed upper window rows gain closed reveals and projecting sills above low quality',()=>{
  const pen=new Proxy({}, {get:()=>()=>pen});
  const src=fs.readFileSync(require.resolve('../district-buildings.js'),'utf8');
  const surveyed=town.b.filter(b=>{
    const s=window.KaistStreetElevations[b.osm];
    return s?.rows && !s.openings && s.rows.slice(2).some(pairs=>pairs?.length);
  });
  const observedSpans=surveyed.reduce((n,b)=>n+window.KaistStreetElevations[b.osm].rows.slice(2)
    .reduce((sum,pairs)=>sum+(pairs?.length||0)/2,0),0);
  const spans=surveyed.reduce((sum,b)=>{
    const s=window.KaistStreetElevations[b.osm],edge=s.edge??b.front??0;
    const a=b.p[edge],c=b.p[(edge+1)%b.p.length],len=Math.hypot(c[0]-a[0],c[1]-a[1]);
    for(const pairs of s.rows.slice(2))for(let n=0;n<(pairs?.length||0);n+=2)
      if(len*(pairs[n+1]-pairs[n])/100>.35)sum++;
    return sum;
  },0);
  assert.equal(surveyed.filter(b=>b.district===0).length,114);
  assert.equal(surveyed.filter(b=>b.district===1).length,432);
  assert.equal(observedSpans,1189);
  assert.equal(spans,1186);
  const build=(tier,sills=true)=>{
    let triangles=0,positions=0;
    for(const b of surveyed){
      const env={window:{},document:{createElement:()=>({getContext:()=>pen})},Image:class{}};
      const code=sills?src:src.replace('if(K.tier!=="low" && f>=2 && x1-x0>.35){',
        'if(false && f>=2 && x1-x0>.35){');
      vm.runInNewContext(code.replace('return {add,finish,display,apron};','return {add,chunk};'),env);
      const observed=window.KaistStreetElevations[b.osm];
      const elevation={...observed,awning:null,ac:[],parking:null,glass:null,openings:null,
        piers:[],bands:[],trimScan:null,stores:[],fasciaScan:null};
      const api=env.window.KaistDistrictBuildings({T:window.THREE,tier,hAt:()=>0,
        renderer:{capabilities:{getMaxAnisotropy:()=>1}}});
      api.add({...b,door:null,streetModel:null,elevation},b.p,[],0,0,9);
      const buf=api.chunk(b.c[0],b.c[1]);
      triangles+=buf.index.length/3;positions+=buf.pos.length/3;
    }
    return {triangles,positions};
  };
  const high=build('high'),withoutSills=build('high',false),low=build('low'),baseLow=build('low',false);
  assert.deepEqual(high,{triangles:withoutSills.triangles+spans*10,positions:withoutSills.positions+spans*20});
  assert.deepEqual(low,baseLow);
});

test('surveyed lower window rows gain closed reveals and sill ends only above low quality',()=>{
  const pen=new Proxy({}, {get:()=>()=>pen});
  const src=fs.readFileSync(require.resolve('../district-buildings.js'),'utf8');
  const surveyed=town.b.filter(b=>{
    const s=window.KaistStreetElevations[b.osm];
    if(!s?.rows)return false;
    const edge=s.edge,a=b.p[edge],c=b.p[(edge+1)%b.p.length],len=Math.hypot(c[0]-a[0],c[1]-a[1]);
    for(let f=0;f<Math.min(2,s.rows.length);f++){
      if((s.openings&&f>0)||(s.parking&&f===0))continue;
      for(let n=0;n<s.rows[f].length;n+=2){
        const x0=len*s.rows[f][n]/100,x1=len*s.rows[f][n+1]/100;
        if(f===0&&(s.stores||s.fasciaScan?.[1])?.some(([start,end])=>
          x1>len*(1-end/100)&&x0<len*(1-start/100)))continue;
        if(f===1 || f===0&&b.style==='shop'&&edge===b.front&&len>2)return true;
      }
    }
    return false;
  });
  const counts=[0,0],buildings=[new Set(),new Set()];
  for(const b of surveyed){
    const s=window.KaistStreetElevations[b.osm],edge=s.edge,a=b.p[edge],c=b.p[(edge+1)%b.p.length];
    const len=Math.hypot(c[0]-a[0],c[1]-a[1]);
    for(let f=0;f<Math.min(2,s.rows.length);f++){
      if((s.openings&&f>0)||(s.parking&&f===0))continue;
      for(let n=0;n<s.rows[f].length;n+=2){
        const x0=len*s.rows[f][n]/100,x1=len*s.rows[f][n+1]/100;
        if(f===0&&(s.stores||s.fasciaScan?.[1])?.some(([start,end])=>
          x1>len*(1-end/100)&&x0<len*(1-start/100)))continue;
        if(f===1 || f===0&&b.style==='shop'&&edge===b.front&&len>2){
          counts[b.district]++;buildings[b.district].add(b.osm);
        }
      }
    }
  }
  assert.deepEqual(buildings.map(s=>s.size),[175,546]);
  assert.deepEqual(counts,[390,1371]);
  const build=(tier,reveals=true)=>{
    const env={window:{},document:{createElement:()=>({getContext:()=>pen})},Image:class{}};
    const code=reveals?src:src.replace('if(observedRow && K.tier!=="low"){',
      'if(false && K.tier!=="low"){');
    vm.runInNewContext(code.replace('return {add,finish,display,apron};','return {add,chunks};'),env);
    const api=env.window.KaistDistrictBuildings({T:window.THREE,tier,hAt:()=>0,
      renderer:{capabilities:{getMaxAnisotropy:()=>1}}});
    for(const b of surveyed){
      const observed=window.KaistStreetElevations[b.osm];
      const elevation={...observed,awning:null,ac:[],parking:observed.parking,glass:null,
        piers:[],bands:[],trimScan:null,stores:observed.stores,fasciaScan:observed.fasciaScan};
      api.add({...b,door:null,streetModel:null,elevation},b.p,[],0,0,9);
    }
    let triangles=0,positions=0;
    for(const chunk of api.chunks.values()){
      triangles+=chunk.index.length/3;positions+=chunk.pos.length/3;
    }
    return {triangles,positions};
  };
  const spans=counts[0]+counts[1],high=build('high'),without=build('high',false);
  const low=build('low'),baseLow=build('low',false);
  assert.deepEqual(high,{triangles:without.triangles+spans*10,positions:without.positions+spans*20});
  assert.deepEqual(low,baseLow);
});

test('surveyed flat roof fronts gain near-only parapets above low quality',()=>{
  const pen=new Proxy({}, {get:()=>()=>pen});
  const src=fs.readFileSync(require.resolve('../district-buildings.js'),'utf8');
  const surveyed=town.b.filter(b=>{
    const s=window.KaistStreetElevations[b.osm];
    return s && !s.gable && !['gabled','hipped'].includes(b.roof);
  });
  assert.deepEqual([0,1].map(d=>surveyed.filter(b=>b.district===d).length),[209,644]);
  const build=(tier,parapets=true)=>{
    const env={window:{},document:{createElement:()=>({getContext:()=>pen})},Image:class{}};
    const code=parapets?src:src.replace(
      'if(K.tier!=="low" && b.elevation && b.elevation.roofline!==false && !gabled){','if(false){');
    vm.runInNewContext(code.replace('return {add,finish,display,apron};','return {add,chunks};'),env);
    const api=env.window.KaistDistrictBuildings({T:window.THREE,tier,hAt:()=>0,
      renderer:{capabilities:{getMaxAnisotropy:()=>1}}});
    for(const b of surveyed)api.add({...b,door:null,streetModel:null,
      elevation:window.KaistStreetElevations[b.osm]},b.p,[],0,0,9);
    let triangles=0,positions=0,farTriangles=0,farPositions=0;
    for(const chunk of api.chunks.values()){
      triangles+=chunk.index.length/3;positions+=chunk.pos.length/3;
      farTriangles+=chunk.far.index.length/3;farPositions+=chunk.far.pos.length/3;
    }
    return {triangles,positions,farTriangles,farPositions};
  };
  const high=build('high'),without=build('high',false),low=build('low'),baseLow=build('low',false);
  assert.deepEqual(high,{...without,triangles:without.triangles+surveyed.length*10,
    positions:without.positions+surveyed.length*20});
  assert.deepEqual(low,baseLow);
});

test('the glass leaf at the Nongdae bicycle shop reaches the metal shoe below the display plinth',()=>{
  const b=town.b.find(b=>b.osm===1531059559);
  const {glass}=build(b,window.KaistStreetElevations[b.osm]);
  const bottom=glass.filter(([a,,c])=>a[1]===.105 && c[1]===.25);
  assert.equal(bottom.length,1);
  const [[a,bottomRight,c,d]]=bottom;
  const pane=glass.find(([l,r])=>l[1]===.25 && r[1]===.25);
  assert(pane);
  const [l,r]=pane,dx=r[0]-l[0],dz=r[2]-l[2],len=Math.hypot(dx,dz);
  for(const p of [a,bottomRight,c,d]){
    const u=((p[0]-l[0])*dx+(p[2]-l[2])*dz)/len;
    assert(u>=-1e-6 && u<=len+1e-6);
    assert(Math.abs((p[0]-l[0])*dz-(p[2]-l[2])*dx)<1e-6);
  }
});

function photoWall(name,width,detail){
  const source=fs.readFileSync(require.resolve('../district-photos.js'),'utf8');
  const env={window:{KAIST_REALISM:window.KAIST_REALISM}};
  vm.runInNewContext(source.replace('  const specs=[','  window.paint='+name+'; const specs=['),env);
  const panels=[],faces=[];
  env.window.paint({width,detail,at:(...p)=>p,panel:(...p)=>panels.push(p),quad:(p,uv)=>faces.push({p,uv})});
  return {panels,faces};
}

test('Daehak keeps all nine openings registered with their stone cutouts and projecting stack',()=>{
  const b=town.b.find(b=>b.osm==='9bfacb73-8d92-4d0e-8243-5a5785a61205');
  const windows=build(b).windows;
  // The shared frame projects 10 cm. Its lip must finish below the
  // photograph, including when the texture loads after the building.
  for(let level=0;level<3;level++){
    for(const [row,count] of [[183,2],[151,1]]){
      const sill=4+level*3.2+3.2*(198-row)/196;
      assert.equal(windows.filter(([,y,,,h])=>Math.abs(y-h/2-sill)<1e-6).length,count);
    }
  }
  const {panels,faces}=photoWall('daehak',24.12,true);
  const joints=faces.filter(({p,uv})=>Math.abs(uv[3]-uv[1]-.85)<1e-8 &&
    Math.abs(p[2][2]-p[0][2]-.008)<1e-8 && p[2][1]>p[0][1]);
  assert.equal(joints.length,51);
  const grooves=faces.filter(({uv,p})=>uv[1]===125 && [116,164].includes(uv[2])
    && Math.abs(p[0][2]-p[1][2]-.006)<1e-8);
  assert.equal(grooves.length,18);
  for(const cut of grooves){
    const next=faces[faces.indexOf(cut)+1];
    assert.deepEqual([cut.p[1],cut.p[2]],[next.p[0],next.p[3]]);
    assert.equal(next.uv[0],cut.uv[2]);
    assert.equal(next.p[1][2],.18);
  }
  const strips=faces.filter(({uv})=>uv[0]===274 && uv[1]===65 && uv[3]===128);
  assert.equal(strips.length,3);
  for(const {p} of strips)assert(Math.abs(p[1][2]-p[0][2]-.014)<1e-8);
  const beads=panels.filter(p=>p[4]===.151);
  assert.equal(beads.length,9);
  for(const [l,r,lo,hi,,uv] of beads){
    const pane=panels.find(p=>p[4]===.105&&p[1]===r&&p[3]===hi);
    assert(pane && lo>pane[2] && uv[0]===155 && uv[2]===161);
    assert(Math.abs((r-l)/(r-pane[0])-6/(161-pane[5][0]))<1e-7);
  }
  const cafe=panels.filter(p=>p[4]===.105 && p[5][1]===59 && p[5][2]===161);
  assert.equal(cafe.length,9);
  for(const [a,b,lo,hi,d,uv] of cafe){
    assert.equal(uv[3],125);
    assert(Math.abs((hi-lo)/3.2-66/151.9)<1e-7);
    for(const u of [a,b])assert(faces.some(({p})=>p[0][0]===u && p[0][1]===lo &&
      p[0][2]===d && p[1][2]===.18 && p[2][1]===hi));
    assert(panels.some(p=>p[0]===b && p[2]===lo && p[3]===hi && p[5][0]===uv[2]));
  }
  const panes=panels.filter(([,,,,,uv])=>uv.join(',')==='261,55,378,151' || uv.join(',')==='437,73,525,183');
  assert.equal(panes.length,9);
  for(const [l,r,b,t,d,uv] of panes){
    const centre=uv[0]===261;
    assert(Math.abs(d-(centre?.346:.036))<1e-6);
    const bevel=faces.filter(f=>f.uv[0]===(centre?294:457) &&
      f.uv[2]===(centre?308:473) && f.p[0][0]>l && f.p[1][0]<r &&
      f.p[0][1]>b && f.p[2][1]<t && f.p[2][1]>f.p[0][1]);
    assert.equal(bevel.length,1);
    const {p:vertices,uv:source}=bevel[0];
    assert(Math.abs(vertices[1][2]-vertices[0][2]-.054)<1e-8);
    assert(Math.abs((vertices[1][0]-vertices[0][0])/(r-l)-
      (source[2]-source[0])/(uv[2]-uv[0]))<1e-8);
    const tracks=panels.filter(p=>p[6]===d && p[0]>l && p[1]<r && p[2]>b && p[3]<t && p[7]);
    assert.equal(tracks.length,centre?6:4);
    for(const [x0,x1,y0,y1,front,src] of tracks){
      assert(x1>x0 && front>d && front<d+.066);
      assert(Math.abs(t-(y0+y1)/2-3.2*(src[1]+1-uv[1])/196)<1e-6);
    }
    const sides=faces.filter(({p})=>p[0][2]===d && p[0][1]>=b && p[0][1]<=t && (p[0][0]===l || p[0][0]===r));
    assert.equal(sides.length,4);
    const stiles=panels.filter(p=>p[6]===d && p[0]>l && p[1]<r && p[3]===t);
    assert.equal(stiles.length,centre?2:1);
    for(const [a,z,,,front,src] of stiles){
      assert(front>d && front<d+.084);
      assert(Math.abs((a+z-2*l)/(r-l)-(src[0]+src[2]-2*uv[0])/(uv[2]-uv[0]))<1e-6);
    }
  }
  assert.equal(photoWall('daehak',24.12,false).faces.length,0);
});

test('wing rails stay level across the sloping crop and Daehak rails stop at the centre bar',()=>{
  for(const detail of [true,false]){
    const wing=photoWall('wing',12,detail).panels;
    const panes=wing.filter(p=>p[4]===.035);
    assert.equal(panes.length,3);
    for(const [,,lo,hi,,uv] of panes){
      const rail=wing.find(p=>p[4]===.124 && p[2]>lo && p[3]<hi);
      const t=(hi-(rail[2]+rail[3])/2)/(hi-lo);
      for(const [a,b,v] of [[1,3,430],[4,5,422]]){
        assert(Math.abs(uv[a]+t*(uv[b]-uv[a])-v)<1e-8);
        assert.equal((rail[5][a]+rail[5][b])/2,v);
      }
    }
    const units=photoWall('daehak',24.12,detail).panels;
    const glass=units.filter(p=>p[4]===.012 && p[2]===.28);
    assert.equal(glass.length,4);
    for(const [l,r,lo,hi,,uv] of glass){
      const rail=units.find(p=>p[4]===.086 && p[0]===l && p[1]===r);
      assert(rail[7] && rail[6]===.012);
      assert(Math.abs(uv[1]+(hi-(rail[2]+rail[3])/2)*(uv[3]-uv[1])/(hi-lo)-139)<1e-8);
    }
  }
});

test('office transoms follow both edges of each donor band, including substituted rows',()=>{
  for(const detail of [true,false]){
    const {panels,faces}=photoWall('office',46.92,detail);
    const slots=panels.filter(p=>p[4]===.05);
    assert.deepEqual(slots.map(p=>p[5][1]),detail?[76,77,77,77,78,78,78]:[]);
    for(const [l,r,y,top] of slots){
      assert.equal(y,26.9);
      assert(panels.some(p=>p[0]===l&&p[1]===r&&p[2]===top&&p[4]===.105));
      assert(faces.some(({p})=>p[0][0]===l&&p[1][0]===r&&p.every(v=>v[1]===top)
        &&p[0][2]===.05&&p[2][2]===.105));
    }
    const panes=panels.filter(p=>p[4]===-.18);
    assert.equal(panes.length,42);
    const dividers=panels.filter(p=>p[4]===-.138);
    assert.equal(dividers.length,detail?56:0);
    for(const [a,b,lo,hi,,src] of dividers){
      const pane=panes.find(p=>p[0]<a&&p[1]>b&&p[2]<lo&&p[3]>hi);
      assert(pane && hi>lo);
      const [l,r,,,,uv]=pane;
      assert(Math.abs(((a+b)/2-l)/(r-l)-(src[0]+.5-uv[0])/(uv[2]-uv[0]))<1e-7);
    }
    const feet=panels.filter(p=>p[4]===-.09);
    assert.equal(feet.length,detail?27:0);
    for(const [l,r,y,top,,src,back,open] of feet){
      const pane=panes.find(p=>p[0]===l&&p[1]===r&&y>=p[2]&&top<p[3]);
      assert(pane && open && back===-.18 && y<top && src[2]<446);
      assert.equal(src[3],pane[5][3]);
      assert(Math.abs((top-pane[2])/3.75-(src[3]-src[1])/65)<1e-8);
    }
    const caps=panels.filter(p=>p[4]===-.098);
    assert.equal(caps.length,detail?42:0);
    for(const [l,r,y,head,,uv] of panes){
      if(detail)assert(caps.some(p=>p[0]===l&&p[1]===r&&Math.abs(p[3]-head+.002)<1e-7&&p[5][1]===uv[1]&&p[7]));
      const joints=panels.filter(p=>p[4]===-.13 && p[0]>l && p[1]<r && p[2]===y);
      assert.equal(joints.length,1);
      const [a,b,,,,src]=joints[0];
      assert(Math.abs(((a+b)/2-l)/(r-l)-(src[0]+1-uv[0])/(uv[2]-uv[0]))<1e-7);
      if(uv[0]===359 && uv[1]===94)assert.equal(src[0]+1,393.3);
      const rails=panels.filter(p=>p[0]===l && p[1]===r && p[4]>-.13 && p[4]<0 && !caps.includes(p) && !feet.includes(p) && p[2]>y && p[3]<head);
      assert.equal(rails.length,detail?2:1);
      for(const [,,bottom,top,front,src,back,openEnds] of rails){
        assert(openEnds && front<0 && back===-.18 && back<front);
        assert.equal(src[0],uv[0]);assert.equal(src[2],uv[2]);
        assert(Math.abs((head-(bottom+top)/2)*65/3.75-(src[1]+1-uv[1]))<1e-7);
      }
      if(detail)assert(rails[0][3]<rails[1][2]);
    }
    assert.equal(faces.filter(({p})=>p[0][2]===0 && p[1][2]===.025).length,detail?14:0);
    assert.equal(faces.filter(({p})=>p[0][2]===.025 && p[2][2]===.105).length,detail?8:0);
  }
});

test('N12 lintels follow each photographed row without crossing the entry or annex',()=>{
  const source=fs.readFileSync(require.resolve('../district-photos.js'),'utf8');
  const env={window:{}};
  vm.runInNewContext(source.replace('  const specs=[','  window.law=law; const specs=['),env);
  for(const detail of [false,true]){
    const panels=[];
    env.window.law({width:80,detail,panel:(...args)=>panels.push(args)});
    const door=panels.filter(p=>p[4]===.179);
    assert.deepEqual(door.map(p=>p[5][1]+.5),detail?[309,321,334]:[]);
    assert.equal(panels.filter(p=>p[4]===.197).length,detail?3:0);
    const arrises=panels.filter(p=>p[4]===.416);
    assert.equal(arrises.length,detail?8:0);
    for(const [l,r,lo,hi,,uv,back] of arrises){
      const pier=panels.find(p=>p[4]===back&&p[0]<l&&r<p[1]);
      assert(pier&&lo===pier[2]&&hi===pier[3]);
      assert(Math.abs((l-pier[0])/(pier[1]-pier[0])-(uv[0]-pier[5][0])/(pier[5][2]-pier[5][0]))<1e-7);
    }
    const fins=panels.filter(p=>p[4]===.55);
    assert.deepEqual(fins.map(p=>p[5][0]),detail?[290,335,379,420]:[335,335,335,335]);
    const wing=panels.filter(p=>p[4]===.787);
    assert.equal(wing.length,detail?10:0);
    assert.equal(panels.filter(p=>p[4]===.802).length,detail?4:0);
    for(const [a,b,lo,hi,,uv,back] of wing){
      assert.equal(back,.74);
      assert(Math.abs((a+b)*5-(uv[0]+.5))<1e-7);
      assert(panels.some(p=>p[4]===.861&&p[0]<a&&p[1]>b&&p[2]===hi));
      assert(panels.some(p=>p[4]===.842&&p[0]<a&&p[1]>b&&p[3]===lo));
    }
    const heads=panels.filter(p=>p[4]===.305);
    assert.equal(heads.length,detail?23:0);
    const stiles=panels.filter(p=>p[4]===.158);
    assert.equal(stiles.length,heads.length*5+(detail?98:0));
    const stairs=panels.filter(p=>p[4]===.166);
    assert.equal(stairs.length,detail?9:0);
    assert.equal(panels.filter(p=>p[4]===.188).length,detail?21:0);
    for(const [l,r,lo,hi,,src] of stairs){
      assert(Math.abs(1+(l+r)*798/160-(src[0]+src[2])/2)<1e-7);
      assert.equal(panels.filter(p=>p[4]===.188 && p[0]<l && p[1]>r &&
        p[2]>lo && p[3]<hi).length,src[1]===41?3:2);
    }
    for(const [l,r,b,,,src] of heads){
      const bars=stiles.filter(p=>p[0]>l && p[1]<r && p[3]===b);
      assert.equal(bars.length,5);
      const rail=panels.find(p=>p[4]===.171&&p[0]===l&&p[1]===r&&p[3]<b&&p[3]>b-2);
      const short=stiles.filter(p=>p[0]>l && p[1]<r && p[3]===rail[2]);
      assert(short.length>=3 && short.length<=5);
      assert(bars.every(p=>p[2]===rail[3]));
      for(const [a,z,lo,hi,,uv] of [...bars,...short]){
        assert(Math.abs(1+(a+z)*798/160-(uv[0]+uv[2])/2)<1e-6);
        assert(hi>lo && uv[1]>src[1] && uv[3]>uv[1]);
        assert(Math.abs(353-lo*353/24-uv[3])<1e-6);
        if(hi===rail[2])assert(panels.some(p=>p[4]===.235 && p[0]===l && p[3]===lo));
      }
    }
    const caps=panels.filter(p=>p[4]===.155);
    assert.deepEqual(caps.map(p=>p.slice(0,2)),[[.1,8.7],[71,80]]);
    assert(caps.every(p=>p[3]===24 && p[5][1]>26 && p[5][3]<57));
    for(const d of [.235,.171]){
      const bars=panels.filter(p=>p[4]===d);
      assert.equal(bars.length,heads.length);
      bars.forEach(([l,r,b,t,,uv,back],i)=>{
        const head=heads[i];
        assert(l===head[0] && r===head[1] && t<head[2] && b<t && back===.12);
        const dy=uv[1]-head[5][1];
        assert(d===.235 ? dy>=28 && dy<=34 : dy>=18 && dy<=25);
        assert(Math.abs((d===.235?b+.067:b+.035)-24*(353-uv[1]-1)/353)<1e-6);
      });
    }
    for(const [l,r,b,t,,uv,back] of heads){
      assert(back===.12 && (r<29 || l>42));
      assert(Math.abs((b+t)/2-24*(1-(uv[1]+1)/353))<1e-7);
      assert(Math.abs(l*10-uv[0])<1e-7 && Math.abs(r*10-uv[2])<1e-7);
      if(l>20)assert(b>10);
    }
  }
});

test('N12 glass and masonry partition the original photo without gaps or overlaps',()=>{
  const source=fs.readFileSync(require.resolve('../district-photos.js'),'utf8');
  const env={window:{}};
  vm.runInNewContext(source.replace('  const specs=[','  window.law=law; const specs=['),env);
  for(const detail of [false,true]){
    const faces=[],glass=[];
    env.window.law({width:80,detail,panel:(...p)=>{if(p[4]===.12)faces.push(p);},
      pane:(...p)=>{glass.push(p);faces.push(p);}});
    assert.equal(glass.length,detail?32:0);
    let area=0;
    for(const [i,[a,b,y,z,d,uv]] of faces.entries()){
      assert(a>=0 && a<b && b<=80 && y>=0 && y<z && z<=24 && d===.12);
      assert([1+a*798/80,353-z*353/24,1+b*798/80,353-y*353/24]
        .every((v,k)=>Math.abs(v-uv[k])<1e-6));
      assert(!faces.slice(0,i).some(([l,r,lo,hi])=>l<b && r>a && lo<z && hi>y));
      area+=(b-a)*(z-y);
    }
    assert(Math.abs(area-80*24)<1e-6);
  }
});

test('N12 courtyard trim follows each reused crop and clears the piers',()=>{
  for(const detail of [false,true]){
    const {panels}=photoWall('extension',36.88,detail);
    const bays=photoWall('extension',36.88,false).panels.filter(p=>p[4]===.13);
    assert.equal(bays.length,54);
    for(const [l,r,b,t,,uv] of bays){
      const parts=panels.filter(([a,c,y,h,d])=>d===.13&&a>=l-1e-6&&c<=r+1e-6&&y>=b&&h<=t);
      assert.equal(parts.length,detail?5:1);
      let area=0;
      for(const [a,c,y,h,,src] of parts){
        assert(c>a && h>y);
        area+=(c-a)*(h-y);
        const expected=[103+77*(a-l)/(r-l),uv[1]+15*(t-h),103+77*(c-l)/(r-l),uv[1]+15*(t-y)];
        assert(src.every((v,i)=>Math.abs(v-expected[i])<1e-6));
        assert(!parts.some(([x,z,p,q])=>x!==a||p!==y?
          Math.min(c,z)>Math.max(a,x) && Math.min(h,q)>Math.max(y,p):false));
      }
      assert(Math.abs(area-(r-l)*(t-b))<1e-6);
      const trim=panels.filter(([left,right,low,high,d])=>
        d!==.13 && left>=l+.38-1e-6 && right<r && low>b && high<t);
      assert.equal(trim.length,detail?3:0);
      for(const [left,right,low,high,d,src] of trim){
        assert(left<right && low<high && d<.4);
        assert(Math.abs((left-l)/(r-l)-(src[0]-103)/77)<1e-6);
        const centre=low+({[.305]:.063,[.235]:.067,[.171]:.035})[d];
        assert(Math.abs(t-centre-(src[1]+1-uv[1])/15)<1e-6);
      }
    }
  }
});

test('school glazing stays behind the original wall with both reveals and a projecting sill',()=>{
  const source=fs.readFileSync(require.resolve('../district-photos.js'),'utf8');
  const env={window:{}};
  vm.runInNewContext(source.replace('  const specs=[','  window.school=school; const specs=['),env);
  for(const primary of [true,false]){
    const count=primary?22:26,panels=[],faces=[];
    env.window.school({width:count*4,height:14.4,detail:true,at:(...p)=>p,grade:()=>0,
      panel:(...args)=>panels.push(args),quad:(p,uv)=>faces.push({p,uv})},primary);
    const headers=panels.filter(p=>p[4]===.887);
    assert.deepEqual(headers.map(p=>p[5][1]+.5),primary?[134,138]:[153,159]);
    for(const post of panels.filter(p=>p[4]===.861)){
      assert(post[0]>headers[0][0] && post[1]<headers[0][1]);
      assert.equal(post[3],headers[0][2]);
      assert(post[2]<headers[1][2]);
    }
    const entrance=panels.filter(p=>p[4]===.855);
    assert.equal(entrance.length,primary?6:8);
    const bars=panels.filter(p=>p[4]===.828);
    assert.equal(bars.length,primary?10:6);
    for(const [l,r,lo,hi,d,[x,,z],back] of [...entrance,...bars]){
      const [left,right]=primary?[303,417]:[305,442];
      assert(Math.abs((l+r)/2-(count*2+4.8*((x+z-2*left)/(right-left)-1)))<1e-8);
      assert.equal(back,.78);
      assert(lo>14.58*(primary?89/148:70/178) && hi<14.58 && hi>lo);
      if(primary)assert(z<=357||x>=364);
    }
    const eaves=faces.filter(({p})=>p.every(v=>v[2]===3.85));
    assert.equal(eaves.length,count-8);
    const posts=panels.filter(p=>p[4]===3.76);
    assert.equal(posts.length,eaves.length+2);
    const ribs=faces.filter(({p})=>p.every(v=>v[0]===p[0][0])&&p[0][2]>=.22&&p[1][2]>p[0][2]&&p[3][1]>p[0][1]&&p[2][2]===p[1][2]);
    for(const [l,r] of posts){
      const run=ribs.filter(({p})=>p[0][0]===l||p[0][0]===r);
      assert.equal(run.length,6);
      assert.equal(run[0].p[0][2],.22);
      assert.equal(run[5].p[1][2],3.85);
      for(let i=1;i<6;i++)assert.deepEqual(run[i].p[0],run[i-1].p[1]);
    }
    for(const [l,r,,top] of posts)
      assert(eaves.some(({p})=>p[0][1]===top && (p[0][0]===l || p[1][0]===r)));
    const ties=faces.filter(({p})=>p[0][2]===.45 && p[2][2]===.22);
    assert.equal(ties.length,eaves.length);
    const glass=panels.filter(([,,,,d])=>d===(primary ? .109 : .087));
    assert.equal(glass.length,4*count);
    const stiles=panels.filter(p=>p[4]===glass[0][4]+.032);
    assert.equal(stiles.length,(count-2)*4*3);
    const upper=panels.filter(p=>p[4]===glass[0][4]+.029);
    assert.equal(upper.length,stiles.length);
    for(const [l,r,sill,head,d,uv] of glass){
      const ledge=panels.find(p=>p[0]===l&&p[1]===r&&p[3]===sill&&p[4]===.293);
      const peak=(ledge[5][1]+ledge[5][3])/2;
      assert(Math.abs(peak-uv[3])<2);
      if(uv[0]===47)assert.equal(peak,37.3);
      if(uv[0]===503&&uv[3]===91)assert(Math.abs(peak-90.04)<1e-9);
      const bars=upper.filter(([a,b,,,depth])=>a>l && b<r && depth>d)
        .filter(p=>p[3]===head);
      assert.equal(bars.length,l>=count*2-4 && r<=count*2+4?0:3);
      const cap=panels.find(p=>p[0]===l && p[1]===r && p[2]===head && p[4]===.258);
      assert.equal(!!cap,bars.length>0);
      if(cap){
        assert.equal(cap[6],.22);
        const row=primary?uv[1]:uv[1]===24?22:65;
        assert.equal((cap[5][1]+cap[5][3])/2,row);
      }
      for(const [a,b,y,,,src] of bars){
        assert(y>sill && y<head && src[1]===uv[1] && src[3]>src[1]);
        assert(panels.some(p=>p[0]===l && p[1]===r && p[3]===y && p[6]===d));
        assert(Math.abs((a+b-2*l)/(r-l)-(src[0]+src[2]-2*uv[0])/(uv[2]-uv[0]))<1e-6);
      }
    }
    for(const [a,b,y0,y1,,src] of stiles){
      const pane=glass.find(([l,r,sill,head])=>l<a && b<r && sill===y0 && y1<head);
      assert(pane);
      const [l,r,,,,uv]=pane;
      assert.equal(src[3],uv[3]);
      assert(Math.abs((a+b-2*l)/(r-l)-(src[0]+src[2]-2*uv[0])/(uv[2]-uv[0]))<1e-6);
    }
    assert.equal(panels.filter(p=>p[4]===2.35+.052).length,primary?2:0);
    for(const [l,r,sill,head,d,uv] of glass){
      assert(l<r && head>sill && sill>0 && head<14.4);
      assert(uv[0]<uv[2] && uv[1]<uv[3]);
      const rails=panels.filter(p=>p[6]===d && p[0]===l && p[1]===r && p[2]>sill && p[3]<head);
      assert.equal(rails.length,1);
      const [,,y0,y1,front,src,,openEnds]=rails[0];
      assert(openEnds && front<.22);
      assert(Math.abs((head-(y0+y1)/2)/(head-sill)-((src[1]+src[3])/2-uv[1])/(uv[3]-uv[1]))<1e-7);
      assert(src[0]===uv[0] && src[2]===uv[2]);
      const edges=faces.filter(({p})=>p[0][2]===d && p[0][1]===sill && (p[0][0]===l || p[0][0]===r));
      assert.equal(edges.filter(({p})=>p[1][2]===.22 && p[2][1]===head).length,2);
      assert(edges.some(({p})=>p[1][0]===r && p[2][2]>.22));
    }
  }
});

test('office wing stiles sample the sloped sheet separately on each side of the rail',()=>{
  for(const detail of [true,false]){
    const {panels}=photoWall('wing',12,detail);
    for(const [,,bottom,top] of panels.filter(p=>p[4]===.035)){
      const rail=panels.find(p=>p[4]===.124 && p[2]>bottom && p[3]<top);
      const bars=panels.filter(p=>p[4]===.093 && p[2]>bottom && p[3]<=top);
      assert.equal(bars.filter(p=>p[2]===rail[3]).length,10);
      assert.equal(bars.filter(p=>p[3]===rail[2]).length,8);
      for(const [a,b,lo,hi,,uv] of bars){
        assert(Math.abs((a+b)/2-1.5-9*(uv[0]+1-3)/377)<1e-8);
        for(const [u,v,y] of [[0,1,hi],[0,3,lo],[2,4,hi],[2,5,lo]])
          assert(Math.abs(uv[v]-402+8*(uv[u]-3)/377-34*(top-y)/(top-bottom))<1e-8);
      }
    }
  }
});

test('Daehak overlapping sash has two measured head heights and a shared sill line',()=>{
  const {panels}=photoWall('daehak',24.12,true);
  const bars=panels.filter(p=>p[4]===.143);
  assert.equal(bars.length,36);
  for(const [a,b,lo,hi,,uv] of bars){
    assert(uv[2]===43||uv[0]===51);
    assert(Math.abs((b-a)/4.3416-(uv[2]-uv[0])/183.456)<1e-8);
    if(uv[1]!==119){
      assert.equal(uv[1],uv[2]===43?59:62);
      assert(Math.abs(hi-lo-3.2*3/151.9)<1e-8);
    }
  }
});

test('photographed jambs stay outside the Daehak glass and below the office transoms',()=>{
  const doors=photoWall('daehak',24.12,true).panels;
  const beads=doors.filter(p=>p[4]===.054);
  assert.equal(beads.length,2);
  for(const [a,b] of beads){
    assert(doors.some(p=>p[4]===.012&&p[1]===a&&p[5][2]===782.5));
    assert(doors.some(p=>p[4]===.094&&p[0]===b&&p[5][0]===789));
  }
  const {panels,faces}=photoWall('office',46.92,true);
  const returns=faces.filter(({p})=>p[0][2]===-.18&&p[1][2]===-.139);
  assert.equal(returns.length,74);
  const jambs=photoWall('daehak',24.12,true).faces.filter(({p})=>p[0][1]===.28&&p[2][1]===2.64);
  assert.equal(jambs.length,6);
  const seals=panels.filter(p=>p[4]===-.139);
  assert.equal(seals.length,74);
  for(const [l,r,y,end,,uv] of seals){
    assert(panels.some(p=>p[4]===-.104 && (p[0]===l||Math.abs(p[1]-r)<1e-8)
      &&Math.abs(p[2]-end)<1e-8));
    assert(uv[2]-uv[0]===1&&y<end);
  }
});

test('stone courses follow both ends of the photographed seams with continuous UVs',()=>{
  for(const [name,w,left,right,n] of [['office',46.92,9,9,1],['office',46.92,59,62,1],['daehak',24.12,43,46,9]]){
    for(const detail of [true,false]){
      const {faces}=photoWall(name,w,detail);
      const cuts=faces.filter(({uv})=>uv[3]===left && uv[5]===right);
      assert.equal(cuts.length,detail?n:0);
      for(const cut of cuts){
        const next=faces[faces.indexOf(cut)+1];
        assert.deepEqual(next.p.slice(2).reverse(),cut.p.slice(0,2));
        assert.equal(next.uv[1],left);
        assert.equal(next.uv[4],right);
        assert(Math.abs(cut.p[3][2]-cut.p[0][2]-.006)<1e-9);
        assert.equal(cut.p[0][1]>cut.p[1][1],left<right);
      }
    }
  }
});
