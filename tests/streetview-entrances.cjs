const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {execFileSync}=require('node:child_process');
const {shops,frameWall,gameView}=require('../tools/streetview/cap.js');
const {entrance,run}=require('../tools/streetview/entrances.cjs');
const {select}=require('../tools/streetview/cross-views.cjs');
const targets=new Map(shops(true).map(t=>[t.osm,t]));
function camera(t){
  const {pan:bearing,tilt:pitch,fov}=frameWall(t,t.x,t.z);
  return gameView({...t,bearing,pitch,fov,panoId:'fixture-'+t.osm,file:t.name+'.jpg'});
}
test('reprojected lower wall cells add no overlaps to prior crops or changes to the lens',()=>{
  for(const [id,other,count] of [[476612796,null,148],['addr-3020012200104240001010761',null,306],[520985064,520985065,80]]){
    const t=targets.get(id);
    const sources=[id,other].filter(Boolean).map(i=>({shot:camera(targets.get(i))}));
    const initial=structuredClone(sources);
    const {directRects,selected,detail}=select(t,sources);
    const prior=[...directRects,...selected.map(s=>s.job.estimated.rect)];
    if(detail)prior.push(detail.job.estimated.rect);
    const {job,source,spans,gain}=entrance(t,sources);
    assert.equal(source.shot.osm,other||id);
    assert.equal(job.observed.pan,source.shot.bearing);
    assert.equal(job.observed.tilt,source.shot.pitch);
    assert.equal(job.observed.horizontalFov,source.shot.horizontalFov);
    assert(job.estimated.manualReviewOnly);
    assert.equal(job.estimated.height,t.height);
    const [l,b,r,h]=job.estimated.rect;
    assert(b*t.height<=.3 && h*t.height<=3.2+1e-8);
    assert(Math.abs((r-l)*(h-b)-job.estimated.wallFraction)<1e-8);
    const fresh=new Set(),dy=3.2/(40*t.height);
    for(const [y,start,end] of spans)for(let x=start;x<end;x++){
      assert(x/40>=l && (x+1)/40<=r && y*dy>=b-1e-8 && (y+1)*dy<=h+1e-8);
      for(const [u,v,w,z] of prior)
        assert((x+1)/40<=u || x/40>=w || (y+1)*dy<=v+1e-8 || y*dy>=z-1e-8);
      fresh.add(40*y+x);
    }
    assert.equal(fresh.size,count);
    assert.equal(gain,count);
    assert.deepEqual(sources,initial);
  }
});
test('private entry previews never replace a primary crop or trust an altered source',t=>{
  const root=fs.mkdtempSync(path.join(os.tmpdir(),'entry-'));
  t.after(()=>fs.rmSync(root,{recursive:true,force:true}));
  const dir=path.join(root,'rest'),out=path.join(dir,'private-review');
  fs.mkdirSync(out,{recursive:true});
  const target=targets.get(476612796),shot=camera(target),file=path.join(dir,shot.file);
  const summary=path.join(dir,'summary.json');
  const write=s=>fs.writeFileSync(summary,JSON.stringify({shots:[s]}));
  const jpg=execFileSync('convert',['-size','1280x720','gradient:white-black','jpeg:-']);
  fs.writeFileSync(file,jpg);
  const name=target.osm+'-'+target.edge.join('-')+'.webp';
  fs.writeFileSync(path.join(out,name),'primary');
  const check=()=>run(root,false,[target]).rows[0].state;
  write({...shot,excludeFromVerifiedComparison:true});
  assert.equal(check(),'no-candidate');
  write(shot);
  assert.equal(check(),'projected');
  const crop=path.join(out,'entrances',shot.name,name);
  const result=fs.readFileSync(crop),meta=JSON.parse(fs.readFileSync(crop+'.json'));
  assert.equal(meta.approved,false);
  assert.equal(meta.estimated.manualReviewOnly,true);
  assert.equal(check(),'existing');
  assert.deepEqual(fs.readFileSync(file),jpg);
  fs.appendFileSync(file,'test');
  assert.equal(check(),'check-source');
  assert.deepEqual(fs.readFileSync(crop),result);
  assert.equal(fs.readFileSync(path.join(out,name),'utf8'),'primary');
});

test('a blocked primary crop still prevents duplicate entrance work',()=>{
  const target=targets.get('fc8aaebe-9054-48a5-bece-c28b98a9755c');
  const other=targets.get('fb33bb7e-1070-4f6a-8359-0815369cc38f');
  const sources=[target,other].map(t=>({shot:camera(t)}));
  const primary=require('../tools/streetview/project.cjs')(sources[0].shot);
  assert.deepEqual(primary.estimated.rect,[0,0,1,1]);
  assert.equal(select(target,sources).directRects.length,0);
  assert.equal(entrance(target,sources),null);
});
