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
