const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {createReview}=require('../tools/streetview/review-batch.cjs');

test('capture updates the private preview without duplicating or losing pending targets',t=>{
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'wall-queue-'));
  t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
  const shot={name:'print',district:'gung',osm:'99e0ecdc-239d-46f2-9a00-85344c6da5b3',
    edge:[0,1],mid:[-699.95,945.35],width:11.07,x:-692.25,z:940.4,file:'print.jpg'};
  const queue=createReview(dir,[shot,{name:'pending',district:'eoeun',osm:1}]);
  assert.deepEqual(queue.save(),{pending:2});
  fs.writeFileSync(path.join(dir,shot.file),'fixture');
  queue.update(shot);
  assert.deepEqual(queue.save(),{'no-projection':1,pending:1});
  const folder=path.join(dir,'private-review'),file=path.join(folder,shot.osm+'-0-1.webp');
  fs.writeFileSync(file,'fixture');
  fs.writeFileSync(file+'.json',JSON.stringify({osm:shot.osm}));
  queue.update(shot);
  queue.update(shot);
  assert.deepEqual(queue.save(),{candidate:1,pending:1});
  const preview=()=>JSON.parse(fs.readFileSync(path.join(folder,'manifest.json')));
  assert.deepEqual(preview(),[{osm:shot.osm}]);
  fs.unlinkSync(file);
  queue.update(shot);
  queue.save();
  assert.deepEqual(preview(),[]);
});

test("a clear whole-wall score cannot conceal an obstructed crop",t=>{
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'wall-crop-'));
  t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
  const shot={name:'gung-5',osm:'7356f033-29dd-49b7-a416-ad1148dbea8a',district:'gung',
    edge:[2,3],x:-1211.7,z:870.7,mid:[-1256.55,902.6],width:64.12,file:'shop.jpg'};
  const queue=createReview(dir,[shot]);
  const file=path.join(dir,'private-review',shot.osm+'-2-3.webp');
  fs.writeFileSync(path.join(dir,shot.file),'fixture');
  fs.writeFileSync(file,'fixture');
  for(const [rect,rays,state] of [[[.6,0,1,1],5,'check-occlusion'],[[0,0,.4,1],11,'candidate']]){
    fs.writeFileSync(file+'.json',JSON.stringify({osm:shot.osm,estimated:{rect}}));
    queue.update(shot);
    assert.deepEqual(queue.save(),{[state]:1});
    const [row]=JSON.parse(fs.readFileSync(path.join(dir,'review-status.json'))).rows;
    assert.equal(row.rays,9);
    assert.equal(row.cropRays,rays);
    assert.equal(JSON.parse(fs.readFileSync(path.join(dir,'private-review','manifest.json'))).length,
      state==='candidate'?1:0);
  }
});

test('partial wall sections stay private even when all eleven section rays pass',t=>{
  const {review,shops,gameView}=require('../tools/streetview/cap.js');
  const {execFileSync}=require('node:child_process');
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'sections-'));
  t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
  const targets=shops(true);
  const source=execFileSync('convert',['-size','1280x720','gradient:gray-black','jpeg:-']);
  for(const [osm,rays,state] of [['7356f033-29dd-49b7-a416-ad1148dbea8a',9,'candidate'],[492589301,7,'check-occlusion']]){
    const target=targets.find(s=>s.osm===osm);
    const shot={...target,panoId:'fixture',file:target.name+'.jpg'};
    const camera=gameView(shot);
    const file=path.join(dir,shot.file);
    fs.writeFileSync(file,source,{flag:'wx'});
    assert(review(shot,dir));
    const folder=path.join(dir,'private-review');
    const name=osm+'-'+shot.edge.join('-')+'.webp';
    const read=f=>JSON.parse(fs.readFileSync(f,'utf8'));
    const part=path.join(folder,'sections',name);
    const section=read(part+'.json'),primary=read(path.join(folder,name+'.json'));
    assert.equal(section.estimated.primaryRays,rays);
    assert.equal(section.estimated.sectionRays,11);
    assert.equal(section.estimated.manualReviewOnly,true);
    assert.equal(section.estimated.occlusionChecked,false);
    assert.equal(section.approved,false);
    assert.equal(section.source.sha256,primary.source.sha256);
    assert(section.estimated.wallFraction>=.25);
    assert.notDeepEqual(section.estimated.rect,primary.estimated.rect);
    assert.equal(fs.readFileSync(part).toString('ascii',8,12),'WEBP');
    const mtime=fs.statSync(part).mtimeMs;
    assert(review(shot,dir));
    assert.equal(fs.statSync(part).mtimeMs,mtime);
    assert.deepEqual(fs.readFileSync(file),source);
    const q=createReview(dir,[shot]);
    q.update(camera);
    assert.deepEqual(q.save(),{[state]:1});
    assert.deepEqual(read(path.join(folder,'manifest.json')),rays<8?[]:[primary]);
    fs.appendFileSync(file,'fixture changed');
    q.update(camera);
    assert.deepEqual(q.save(),{'check-source':1});
    assert.deepEqual(read(path.join(folder,'manifest.json')),[]);
  }
});

test("recover summary-only and index-only images without converting vertical FOV twice",t=>{
  const {shops,gameView,reviewExisting}=require('../tools/streetview/cap.js');
  const {execFileSync}=require('node:child_process');
  const root=fs.mkdtempSync(path.join(os.tmpdir(),'offline-wall-'));
  t.after(()=>fs.rmSync(root,{recursive:true,force:true}));
  const targets=shops(true),source=execFileSync('convert',['-size','1280x720','gradient:white-black','jpeg:-']);
  const target=targets.find(s=>s.osm===492589301);
  const raw={...target,panoId:'fixture',fov:75,fovAxis:'horizontal',file:target.name+'.jpg'};
  const vertical=gameView(raw),wide=path.join(root,'wide'),rest=path.join(root,'rest');
  const meta=raw.osm+'-'+raw.edge.join('-')+'.webp.json';
  for(const folder of [wide,rest]){
    fs.mkdirSync(folder);
    fs.writeFileSync(path.join(folder,raw.file),source);
  }
  const index=path.join(rest,'index.jsonl'),summary=path.join(wide,'summary.json');
  fs.writeFileSync(index,JSON.stringify(raw)+'\n');
  fs.writeFileSync(summary,JSON.stringify({shots:[vertical]}));
  const output=reviewExisting(root,targets);
  assert.equal(output.rows.length,1208);
  assert.equal(output.union,1);
  assert.deepEqual(output.counts,{wide:1,rest:1});
  const row=output.rows.find(r=>r.osm===target.osm);
  assert.deepEqual(row.captures.map(c=>c.state),['projected','projected']);
  for(const folder of [wide,rest]){
    const read=s=>JSON.parse(fs.readFileSync(path.join(folder,'private-review',s,meta)));
    assert.deepEqual(read('').corners,require('../tools/streetview/project.cjs')(vertical).corners);
    assert.equal(read('sections').estimated.manualReviewOnly,true);
    assert.deepEqual(fs.readFileSync(path.join(folder,raw.file)),source);
    assert(!fs.existsSync(path.join(folder,'private-review','manifest.json')));
  }
  // Re-running recovery must reuse all four private projections. A
  // changed source must leave the old result intact and flag only that file.
  const files=[wide,rest].flatMap(folder=>['','sections'].flatMap(section=>{
    const file=path.join(folder,'private-review',section,meta);
    return [file,file.slice(0,-5)];
  }));
  const snapshot=()=>files.map(file=>[fs.statSync(file,{bigint:true}).mtimeNs,fs.readFileSync(file)]);
  const before=snapshot();
  assert.deepEqual(reviewExisting(root,targets),output);
  assert.deepEqual(snapshot(),before);
  fs.appendFileSync(path.join(rest,raw.file),'fixture-change');
  const changed=reviewExisting(root,targets).rows.find(r=>r.osm===target.osm);
  assert.deepEqual(changed.captures.map(c=>c.state),['projected','check-source']);
  assert.deepEqual(snapshot(),before);
  assert.equal(fs.readFileSync(index,'utf8'),JSON.stringify(raw)+'\n');
  assert.equal(fs.readFileSync(summary,'utf8'),JSON.stringify({shots:[vertical]}));
  assert(!fs.existsSync(path.join(rest,'summary.json')));
  assert(!fs.existsSync(path.join(wide,'index.jsonl')));
});

test("clip narrow map blockers to the camera-wall triangle without sampling them away",()=>{
  const {blockedSpans}=require("../tools/streetview/review-batch.cjs");
  const camera={x:0,z:0},edge={x:0,z:10,dx:10,dz:0};
  const blockers=[
    {x:1,z:5,dx:.05,dz:0},      // [.2,.21], between probes
    {x:1.03,z:5,dx:.02,dz:0},  // contained
    {x:2.6,z:4,dx:1.4,dz:4},   // [.5,.65], receding
    {x:0,z:12,dx:10,dz:0},     // behind wall
    {x:0,z:-2,dx:2,dz:0},      // behind camera
    {x:4.5,z:5,dx:4,dz:0}      // clipped to [.9,1]
  ];
  const spans=blockedSpans(camera,edge,blockers);
  assert.equal(spans.length,3);
  for(const [i,n] of [.2,.21,.5,.65,.9,1].entries())
    assert(Math.abs(spans.flat()[i]-n)<1e-10);
  assert.equal(blockedSpans({x:4,z:10},edge,blockers),null);
});

test("clear ray scores retain their original previews and get separate private edge crops",t=>{
  const {shops,frameWall,gameView,review}=require("../tools/streetview/cap.js");
  const {execFileSync}=require("node:child_process");
  const root=fs.mkdtempSync(path.join(os.tmpdir(),"edge-crop-"));
  t.after(()=>fs.rmSync(root,{recursive:true,force:true}));
  const bytes=execFileSync("convert",["-size","1280x720","gradient:black-white","jpeg:-"]);
  const targets=shops(true);
  for(const osm of ["addr-3020012200104220007011837",492167208]){
    const target=targets.find(t=>t.osm===osm);
    const {pan:bearing,tilt:pitch,fov}=frameWall(target,target.x,target.z);
    const shot=gameView({...target,bearing,pitch,fov,panoId:"fixture",file:target.name+".jpg"});
    fs.writeFileSync(path.join(root,shot.file),bytes,{flag:"wx"});
    assert(review(shot,root));
    const folder=path.join(root,"private-review"),name=osm+"-"+shot.edge.join("-")+".webp";
    const read=f=>JSON.parse(fs.readFileSync(f,"utf8"));
    const extra=read(path.join(folder,"detail-sections",name+".json"));
    const primary=read(path.join(folder,name+".json"));
    assert.equal(extra.source.sha256,primary.source.sha256);
    assert.equal(extra.estimated.previousRays,11);
    assert.equal(extra.estimated.sectionRays,11);
    assert.equal(extra.approved,false);
    assert.equal(extra.estimated.manualReviewOnly,true);
    assert.equal(extra.estimated.occlusionChecked,false);
    const overlaps=([l,,r])=>extra.estimated.blocked.some(([a,b])=>a<r&&b>l);
    assert(overlaps(primary.estimated.rect));
    assert(!overlaps(extra.estimated.rect));
    const queue=createReview(root,[shot]);
    queue.update(shot);
    queue.save();
    assert.deepEqual(read(path.join(folder,"manifest.json")),[primary]);
  }
});

test("supplemental road stations stay separate from the reference poses",()=>{
  const {shops}=require("../tools/streetview/cap.js");
  const {alternateStation}=require("../tools/streetview/project.cjs");
  const targets=shops(true);
  for(const [osm,road,index,x,z] of [
    ["8cc4e6d4-b093-42b6-8990-bc6618076f88","대학로159번길",9,-886.2,816.1],
    [492589301,"어은로48번길",1,-341,731.5]
  ]){
    const t=targets.find(s=>s.osm===osm);
    const snapshot=JSON.stringify(t);
    const unusable=[{x:t.x,z:t.z},{x:t.x+100,z:t.z}];
    assert.equal(alternateStation(t,unusable),null);
    const result=alternateStation(t,[...unusable,{road,index,x,z}]);
    assert.equal(result.kind,"map-estimate");
    assert.equal(result.excludeFromVerifiedComparison,true);
    assert.equal(result.road,road);
    assert.equal(result.index,index);
    assert(result.wallFraction>=.5);
    assert.equal(JSON.stringify(t),snapshot);
  }
});
