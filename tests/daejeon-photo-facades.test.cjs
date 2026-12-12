// Run with node --test tests/daejeon-photo-facades.test.cjs.
const assert = require("node:assert/strict");
const test = require("node:test");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const T = require("../three.min.js");
const root = path.join(__dirname, "..");
const window = {THREE:T};
const context = vm.createContext({window, URL, URLSearchParams, location:{search:""}, console});
const load = name => vm.runInContext(fs.readFileSync(path.join(root, name), "utf8"), context, {filename:name});
const html = fs.readFileSync(path.join(root,"index.html"),"utf8");
for (const [, name] of html.matchAll(/<script src="((?:realism-)?daejeon-[\w-]+\.js)"/g)) {
  load(name);
  if (name === "daejeon-buildings.js") break;
}
load("daejeon-storefronts.js");
// Geometry and collision run normally. The browser owns atlas painting, so supply a material without a canvas.
const material = new T.MeshBasicMaterial();
window.KaistDaejeonBuildingKit.material = () => ({material});
window.KaistDaejeonBuildingKit.signMaterial = () => ({material,words:12,vwords:8});
const tiles = "13_12 5_-2 4_-2 12_8 4_0 -5_17 -5_15 -4_13 -4_14 -5_13 11_9 13_8 4_4 -5_7 12_7 10_9".split(" ")
  .map(key=>require("../content/daejeon/tiles/"+key+".json"));
const profiles = {...window.KaistDaejeonPhotoFacades,...window.KaistDaejeonRealism};
const grade = 6;
const get = id => tiles.flatMap(t=>t.b).find(b=>b.id===id);
const render = b => window.KaistDaejeonBuildings({T},[b],()=>grade,true);

test("Reviewed map IDs match the installed outlines or the newer regional model",()=>{
  assert.ok(Object.keys(profiles).length>=38);
  for (const [id,profile] of Object.entries(profiles)) {
    const b=get(id);
    assert.ok(b,id);
    if (window.KaistDaejeonModels.find(b)) {
      assert.equal(window.KaistDaejeonFronts.review(b),null,id);
      continue;
    }
    const rendered=render(b), building=rendered.buildings[0];
    assert.equal(building.review?.faces.length,profile.faces?.length || 1,id);
    const geom=rendered.mesh.getObjectByName("daejeon-building-shells").geometry;
    assert.ok(geom.attributes.position.array.every(Number.isFinite),id);
    assert.ok(geom.attributes.normal.array.every(Number.isFinite),id);
    assert.ok(geom.index.array.every(i=>i<geom.attributes.position.count),id);
    if (!profile.sign) continue;
    const tile=tiles.find(t=>t.b.includes(b));
    const boards=window.KaistDaejeonStorefronts.attach(tile.s||[],[building],()=>grade);
    const matches=boards.filter(o=>o.sign.id===profile.sign.id);
    assert.equal(matches.length,1,id);
    const {sign}=matches[0], edge=building.review.faces[0].edge;
    assert.equal(sign.name,profile.sign.label,id);
    assert.ok(Math.abs(sign.n[0]*edge.nx+sign.n[1]*edge.nz-1)<1e-6,id);
    assert.ok(Math.abs((sign.p[0]-edge.x)*edge.nx+(sign.p[1]-edge.z)*edge.nz)<.01,id);
  }
});

test("West plaza station fascia wins over older data with either ring winding",()=>{
  const station=get("kr:80:273:229");
  for (const p of [station.p,[...station.p].reverse()]) {
    const rendered=render({...station,p});
    const [board]=window.KaistDaejeonStorefronts.attach([],rendered.buildings,()=>grade);
    assert.equal(board.sign.id,"realism:daejeon-station-west");
    assert.equal(board.sign.name,"대전역");
    assert.ok(board.sign.n[0]<-.9 && board.sign.n[1]>.35);
    assert.ok(Math.abs(board.y-grade-10.64)<.01);
  }
});

test("Cathedral reaches 40 m and retains the source footprint",()=>{
  const b=get("kr:79:275:58"), result=render(b);
  const [{edge:entrance},{edge:nave}]=result.buildings[0].review.faces;
  assert.ok(entrance.nx>.89 && entrance.nz<-.4);
  assert.ok(nave.nx>.4 && nave.nz>.9);
  const geo=result.mesh.getObjectByName("daejeon-building-shells").geometry;
  geo.computeBoundingBox();
  assert.equal(geo.boundingBox.max.y,grade+40);
  assert.equal(result.at(...b.c).i,b.id);
});

test("Hanbat Museum retains the two wings and portal with no duplicate tower at city hall",()=>{
  const hanbat=render(get("kr:79:272:274"));
  assert.ok(hanbat.mesh.getObjectByName("daejeon-building-shells").geometry.index.count>600);
  assert.equal(hanbat.buildings[0].floors,2);
  assert.equal(render(get("kr:71:269:71")).buildings[0].ty,"model");
  assert.equal(render(get("kr:73:264:7")).buildings[0].ty,"model");
});
