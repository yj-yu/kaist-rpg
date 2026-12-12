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
  const windows=[],displays=[],glass=[];
  function valid(...args){
    for(const n of args.flat(3)) if(typeof n==="number")assert(Number.isFinite(n),key);
  }
  // Feed the actual footprint to each custom model with a flat ground plane.
  spec.detail({...spec,polygon:b.p,localPoint:(x,z)=>[x,z],width:18,depth:18,
    elevation:survey,groundAt:()=>0,groundOffset:()=>0,walkAt:()=>0,
    face:valid,box:valid,cylinder:valid,sign:valid,
    glazing(...args){valid(args);windows.push(args.slice(0,5));},
    display(points){valid(points);displays.push(points);},
    shopGlass(points){valid(points);glass.push(points);}
  });
  return {windows,displays,glass};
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
