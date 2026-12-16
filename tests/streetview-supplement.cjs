const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {execFileSync}=require('node:child_process');
const {shops,gameView,frameWall}=require('../tools/streetview/cap.js');
const {inventory}=require('../tools/streetview/paired-views.cjs');
const {reviewCamera,calibrated}=require('../tools/streetview/cross-views.cjs');
const {surveyPlan,entry,roadStations}=require('../tools/streetview/overlap.cjs');
const {proposals,review}=require('../tools/streetview/supplement.cjs');
const targets=shops(true),stations=roadStations();
const print=targets.find(t=>t.osm==='99e0ecdc-239d-46f2-9a00-85344c6da5b3');
const cafe=targets.find(t=>t.osm===484476107);
function plan(t){
  return proposals([t],[{osm:t.osm,survey:surveyPlan(t,stations),entry:entry(t,stations)}]);
}
function shot(t,id){
  const {pan:bearing,tilt:pitch,fov}=frameWall({...t,height:t.aimHeight??t.height},t.x,t.z);
  return gameView({...t,bearing,pitch,fov,panoId:id,file:t.name+'.jpg'});
}
function fixture(t){
  const root=fs.mkdtempSync(path.join(os.tmpdir(),'private-supplement-'));
  t.after(()=>fs.rmSync(root,{recursive:true,force:true}));
  function put(folder,view,colour){
    const dir=path.join(root,folder);
    fs.mkdirSync(dir,{recursive:true});
    const file=path.join(dir,view.file);
    fs.writeFileSync(file,execFileSync('convert',['-size','1280x720','xc:'+colour,'jpeg:-']),{flag:'wx'});
    fs.appendFileSync(path.join(dir,'index.jsonl'),JSON.stringify({...view,fov:view.horizontalFov,fovAxis:'horizontal'})+'\n');
    return file;
  }
  return {root,put};
}
test('follow-up plans retain the actual wall height and stay outside the scoring set',()=>{
  const [door]=plan(cafe);
  assert.equal(door.aimHeight,3.2);
  assert.equal(door.height,cafe.height);
  assert.equal(door.station.index,9);
  const v=shot(door,'private-pano');
  assert(reviewCamera(v));
  assert(!calibrated(v));
  assert(!reviewCamera({...v,excludeFromVerifiedComparison:false}));
  assert(!reviewCamera({...v,name:'../private'}));
  assert.deepEqual(proposals([print],[{osm:print.osm,triple:{},entry:door}]),[]);
});
test('supplementary shots never count as originals and snapped duplicates cannot corroborate',t=>{
  const {root,put}=fixture(t);
  const [extra]=plan(cafe);
  put('supplement',shot(extra,'same'),'#666');
  assert.equal(inventory(root,[cafe]).union,0);
  assert.equal(review(root,[cafe]).rows[0].state,'no-unique-primary');
  put('wide',shot(cafe,'same'),'#888');
  assert.equal(review(root,[cafe]).rows[0].state,'no-independent-overlap');
});
test('two additional print shop shots produce private aligned crops and preserve original bytes',t=>{
  const {root,put}=fixture(t);
  const primary=put('rest',shot(print,'a'),'#777');
  const bytes=fs.readFileSync(primary);
  const [u,v]=plan(print);
  put('supplement',shot(u,'b'),'#555');
  put('supplement',shot(v,'c'),'#999');
  const run=()=>review(root,[print],true).rows[0];
  const row=run();
  assert.equal(row.state,'needs-review');
  assert.deepEqual(row.previews,['projected','projected']);
  assert.deepEqual(row.triple.previews,['projected','projected','projected']);
  assert.deepEqual(run().triple.previews,['existing','existing','existing']);
  assert.deepEqual(fs.readFileSync(primary),bytes);
  assert.equal(inventory(root,[print]).union,1);
});
