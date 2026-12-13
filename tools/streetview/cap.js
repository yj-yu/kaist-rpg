const fs=require("node:fs"), path=require("node:path");
const {execFileSync}=require("node:child_process");
const {chromium}=require("playwright");
const rad=Math.PI/180, kx=111320*Math.cos(36.37*rad);
const gps=(x,z)=>({lat:36.37-z/110574,lon:127.361+x/kx});
const world=({lat,lon})=>[(lon-127.361)*kx,(36.37-lat)*110574];
const viewer=fs.readFileSync(path.join(__dirname,"viewer.html"),"utf8");
async function setup(page){
  await page.route("**/*",async r=>{
    const u=new URL(r.request().url());
    if(u.origin==="http://localhost"&&u.pathname==="/viewer.html")
      return r.fulfill({contentType:"text/html",body:viewer});
    if(u.hostname==="static.naver.net"&&!u.pathname.includes("logo"))return r.abort();
    // Use Playwright's Node TLS trust store when Chromium does not have
    // the configured proxy CA. Keep certificate validation enabled.
    if(u.protocol!=="http:"&&!(process.env.NODE_EXTRA_CA_CERTS&&u.protocol==="https:"))return r.continue();
    u.protocol="https:";
    try{return await r.fulfill({response:await r.fetch({url:u.href})});}
    catch{return r.abort();}
  });
  if(process.env.DIAG){
    page.on("requestfailed",r=>console.log(new URL(r.url()).hostname,r.failure()?.errorText));
    page.on("response",r=>console.log(new URL(r.url()).hostname,r.status()));
  }
}
// Use the snapped panorama position for captures. A map-only dry run
// supplies the planned position explicitly and never claims a panorama.
function frameWall(t,x,z){
  const pov={};
  const dx=t.mid[0]-x,dz=t.mid[1]-z,d=Math.hypot(dx,dz);
  pov.pan=(Math.atan2(dx,-dz)/rad+360)%360;
  const top=Math.atan2(t.height-t.eye,d)/rad,bottom=Math.atan2(-t.eye,d)/rad;
  pov.tilt=(top+bottom)/2;
  const vertical=Math.min(110,top-bottom+12);
  pov.fov=Math.min(120,Math.max(55,2*Math.atan(Math.tan(vertical*rad/2)*16/9)/rad,2*Math.atan2(t.width/2,d)/rad+10));
  return pov;
}
async function snap(page,t){
  for(const shift of [0,40]){
    const {lat,lon}=gps(t.x+shift*Math.cos(t.bearing*rad),t.z+shift*Math.sin(t.bearing*rad));
    const pov={pan:t.bearing,tilt:t.pitch,fov:t.horizontalFov??t.fov};
    const tile=page.waitForResponse(r=>new URL(r.url()).hostname==="panorama.pstatic.net"&&r.ok(),{timeout:80000}).then(r=>r.finished()).catch(()=>false);
    await page.goto("http://localhost:80/viewer.html");
    await page.evaluate(a=>start(...a),[process.env.NAVER_CLIENT_ID,lat,lon,pov]);
    await page.waitForFunction(()=>state.location||state.error,null,{timeout:65000});
    const s=await page.evaluate(()=>state);
    if(s.error)throw Error(s.error);
    const l=s.location,[x,z]=world(l);
    if(!l.panoId||!Number.isFinite(x+z))throw Error("invalid location");
    if(t.mid){
      const extra=t.kind==='supplement';
      Object.assign(pov,frameWall(extra?{...t,height:t.aimHeight}:t,x,z));
      // Preserve the wider planned lens for an oblique door when snapping.
      if(extra)pov.fov=Math.max(pov.fov,t.fov);
    }
    await page.evaluate(v=>pano.setPov(v),pov);
    if(await tile===false)throw Error("tile timeout");
    await page.waitForLoadState("networkidle",{timeout:18000}).catch(()=>{});
    await page.waitForTimeout(1800);
    const actual=await page.evaluate(()=>pano.getPov());
    for(const key of ["pan","tilt","fov"])if(Number.isFinite(actual?.[key]))pov[key]=actual[key];
    const jpg=await page.screenshot({type:"jpeg",quality:94});
    const mean=+execFileSync("convert",["jpeg:-","-gravity","North","-crop","100%x25%+0+0","-colorspace","Gray","-format","%[fx:mean]","info:"],{input:jpg});
    if(mean<.14&&!shift)continue;
    if(mean<.14||mean>.994)throw Error("dark or empty view");
    return {jpg,record:{...t,requested:{lat,lon,shift},expectedPano:t.pano||null,...l,x,z,
      pano:{lat:l.lat,lon:l.lon,game:[x,z]},...pov,fovAxis:"horizontal",bearing:pov.pan,pitch:pov.tilt,
      date:l.photodate,file:t.name+".jpg",source:"NAVER Maps JS v3 Panorama"}};
  }
}
async function launch(){
  return chromium.launch({executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH,
    proxy:process.env.HTTPS_PROXY?{server:process.env.HTTPS_PROXY,bypass:"localhost,127.0.0.1"}:undefined,
    args:["--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
}
module.exports={launch,setup,snap,gps,world,frameWall};

function shops(all=false){
  const context={window:{}};
  for(const file of ["street-elevations.js","district-road-survey.js"])
    require("node:vm").runInNewContext(fs.readFileSync(path.join(__dirname,"../..",file),"utf8"),context);
  const {KaistStreetElevations:facades,KaistDistrictRoadSurvey:{streets}}=context.window;
  const points=new Map(Object.values(streets).flat().map(s=>[s[4],s]));
  return require("../../content/districts/map.json").b.filter(b=>all||b.style==="shop").map(b=>{
    const e=facades[b.osm], p=b.p.map((q,i)=>[...q,i]);
    if(p.reduce((s,[x,z],i)=>s+x*p[(i+1)%p.length][1]-z*p[(i+1)%p.length][0],0)<0)p.reverse();
    const i=e?.edge??b.front,a=p[i],c=p[(i+1)%p.length];
    const dx=c[0]-a[0],dz=c[1]-a[1],width=Math.hypot(dx,dz);
    const mid=[a[0]+dx/2,a[1]+dz/2],station=points.get(e?.pano);
    const [x,z]=station||[mid[0]+10*dz/width,mid[1]-10*dx/width];
    const bearing=(Math.atan2(mid[0]-x,z-mid[1])/rad+360)%360;
    const district=b.district===1?"gung":"eoeun";
    return {name:district+"-"+b.osm,district,osm:b.osm,road:b.address||b.n,edge:[a[2],c[2]],
      mid,width,height:b.h,x,z,...gps(x,z),bearing,eye:2.5,eyeEstimated:true,fov:75,pitch:10,
      pano:e?.pano,stationKnown:!!station};
  }).sort((a,b)=>Number(b.stationKnown)-Number(a.stationKnown)||b.width-a.width);
}
// 1280 x 720, SDK fov=80, pan change=15 degrees: measured centre shift 204 px.
function gameView(r){
  return {...r,pano:r.panoId,horizontalFov:r.fov,fovAxis:"vertical",
    fov:2*Math.atan(Math.tan(r.fov*rad/2)*9/16)/rad};
}
module.exports.shops=shops;
module.exports.gameView=gameView;
// A collector can stop after appending its index but before publishing a
// summary. Keep both sources read-only and merge by capture name.
function loadCaptures(dir){
  const summary=path.join(dir,"summary.json"),index=path.join(dir,"index.jsonl");
  const saved=new Map(),records=new Map();
  if(fs.existsSync(summary)){
    for(const s of JSON.parse(fs.readFileSync(summary,"utf8")).shots){
      if(saved.has(s.name))throw Error("Duplicate capture: "+s.name);
      saved.set(s.name,s);
    }
  }
  if(fs.existsSync(index)){
    for(const line of fs.readFileSync(index,"utf8").split("\n")){
      if(!line.trim())continue;
      const r=JSON.parse(line);
      records.set(r.name,r);
    }
    for(const r of records.values()){
      const prior=saved.get(r.name);
      if(!prior)saved.set(r.name,gameView(r));
      else if(prior.panoId!==r.panoId||String(prior.osm)!==String(r.osm))
        throw Error("Conflicting capture metadata: "+r.name);
    }
  }
  return {saved,records,present:fs.existsSync(summary)||fs.existsSync(index)};
}
function hasOriginal(dir,s){
  if(!s.panoId||!s.edge||s.kind==="synthetic-wall"||s.kind==="map-estimate"||
      !/^[-_a-zA-Z0-9]+$/.test(s.name))return false;
  const stat=fs.statSync(path.join(dir,s.name+".jpg"),{throwIfNoEntry:false});
  return Boolean(stat?.isFile() && stat.size);
}
module.exports.loadCaptures=loadCaptures;
module.exports.hasOriginal=hasOriginal;
function remaining(manifest,wide="data/raw/wide"){
  const dir=manifest?path.dirname(manifest):wide;
  // An explicit override must exist. The default wide set may be absent
  // on a new machine, in which case all buildings enter the rest queue.
  const shots=manifest ? JSON.parse(fs.readFileSync(manifest,"utf8")).shots : [...loadCaptures(dir).saved.values()];
  const known=new Set(shots.filter(s=>hasOriginal(dir,s)).map(s=>String(s.osm)));
  const targets=shops(true).filter(t=>!known.has(String(t.osm)));
  const groups=["gung","eoeun"].map(d=>targets.filter(t=>t.district===d));
  return Array.from({length:Math.max(...groups.map(g=>g.length))},(_,i)=>groups.map(g=>g[i])).flat().filter(Boolean);
}
module.exports.remaining=remaining;
// Retry transient SDK initialization failures on a fresh navigation. Keep
// authentication failures and file writes outside the retry loop.
async function retrySdk(capture,wait=ms=>new Promise(resolve=>setTimeout(resolve,ms))){
  for(let attempt=0;;attempt++){
    try{return await capture();}
    catch(error){
      if(error.message!=="sdk"||attempt>=3)throw error;
      await wait(2000*2**attempt);
    }
  }
}
module.exports.retrySdk=retrySdk;
function review(record,out){
  // Raw index records have horizontal FOV. Summary records have already
  // been calibrated. Do not apply the tangent conversion a second time.
  const camera=record.fovAxis==="vertical"?record:gameView(record);
  if(!hasOriginal(out,camera)||!camera.edge.every(Number.isInteger)||
      ![camera.x,camera.z,camera.eye,camera.bearing,camera.pitch,camera.fov].every(Number.isFinite)||
      !(camera.fov>0&&camera.fov<180)||camera.pano!==camera.panoId||
      (camera.file&&camera.file!==camera.name+".jpg"))throw Error("Invalid review camera");
  const project=require("./project.cjs");
  const job=project(camera);
  if(!job)return false;
  const dir=path.join(out,"private-review");
  function saveWall(input,folder){
    fs.mkdirSync(folder,{recursive:true});
    const {record:wall,bake}=require("../rectify-street.cjs").prepare(input,out);
    const file=path.join(folder,wall.filename),meta=file+".json";
    if(fs.existsSync(meta)){
      const previous=JSON.parse(fs.readFileSync(meta,"utf8"));
      if(!fs.existsSync(file)||previous.source?.sha256!==wall.source.sha256||
          previous.source.origin!==wall.source.origin)throw Error("Review source changed");
      return;
    }
    fs.writeFileSync(file,bake(),{flag:"wx"});
    fs.writeFileSync(meta,JSON.stringify(wall),{flag:"wx"});
  }
  saveWall(job,dir);
  // A second, less obstructed view stays outside the preview manifest.
  const visible=require("./review-batch.cjs").sightline(camera);
  const section=project.section(camera,job,visible);
  if(section)saveWall(section,path.join(dir,"sections"));
  const detail=project.detail(camera,job,section,visible);
  if(detail)saveWall(detail,path.join(dir,"detail-sections"));
  return true;
}
module.exports.review=review;
// Local recovery only. Leave source logs, primary manifests and the live
// collector's queue untouched. Report failures per capture, not as approvals.
function reviewExisting(root,targets=shops(true)){
  const {files,total,union,counts}=require("./paired-views.cjs").inventory(root,targets);
  const rows=targets.map(({osm,district})=>{
    const captures=(files.get(String(osm))||[]).map(({jpg,shot})=>{
      const folder=path.dirname(jpg),source=path.basename(folder);
      try{
        const ready=review(shot,folder);
        return {source,state:ready?"projected":"no-projection"};
      }catch{
        return {source,state:"check-source"};
      }
    });
    return {osm,district,captures};
  });
  return {total,union,counts,rows};
}
module.exports.reviewExisting=reviewExisting;

async function main(){
  const [mode="shops",folder]=process.argv.slice(2);
  const extra=mode==="supplement";
  const root=folder || "data/raw";
  const out=extra?path.join(root,"supplement"):(folder || "data/raw/naver-"+mode);
  if(mode==="review-existing"){
    const result=reviewExisting(process.argv[3]||"data/raw");
    console.log(JSON.stringify(result));
    if(result.rows.some(row=>row.captures.some(c=>c.state==="check-source")))process.exitCode=1;
    return;
  }
  if(!["shops","rodeo","gung","eoeun","remaining","supplement"].includes(mode))throw Error("Unknown mode");
  const follow=extra?require("./supplement.cjs"):null;
  const baseline=extra?shops(true):[];
  const originals=extra?follow.primaries(root,baseline):null;
  let targets=extra?follow.plan().filter(t=>originals.has(String(t.osm))):mode==="rodeo"?require("../../tests/rodeo-cameras.cjs").map(({url,...v})=>v):
    mode==="remaining"?remaining(process.env.FRONTAGE_MANIFEST):
    shops().filter(t=>mode==="shops"||t.district===mode);
  const allTargets=targets;
  if(process.env.ONLY)targets=targets.filter(t=>process.env.ONLY.split(",").includes(t.name));
  if(extra && !targets.length){
    console.log("No eligible follow-ups with a unique calibrated primary");
    return;
  }
  if(!targets.length)throw Error("No matching camera");
  fs.mkdirSync(out,{recursive:true});
  const save=(key,data)=>{
    const file=path.join(out,key+".json"),temp=file+"."+process.pid+".tmp";
    fs.writeFileSync(temp,JSON.stringify(data,null,2));
    fs.renameSync(temp,file);
  };
  save("targets",mode==="remaining"?allTargets:targets);
  console.log(mode,targets.length,"targets");
  if(process.argv.includes("--plan"))return;
  if(!process.env.NAVER_CLIENT_ID)throw Error("Set NAVER_CLIENT_ID");
  const index=path.join(out,"index.jsonl");
  const {saved,records}=loadCaptures(out);
  const captured=new Set([...saved.values()].filter(s=>hasOriginal(out,s)).map(s=>String(s.osm)));
  targets=targets.filter(t=>{
    if(mode==="remaining" && captured.has(String(t.osm)))return false;
    if(extra && saved.has(t.name) && !hasOriginal(out,saved.get(t.name))){
      console.error(t.name,"saved metadata requires review");
      process.exitCode=1;
      return false;
    }
    if(!fs.existsSync(path.join(out,t.name+".jpg")))return true;
    // Never spend a request on an existing path, even an orphan or empty
    // file. Report it for manual repair instead of marking it captured.
    if(!saved.has(t.name)||(mode==="remaining"&&!hasOriginal(out,saved.get(t.name)))){
      console.error(t.name,"existing file requires review");
      process.exitCode=1;
    }
    return false;
  }).slice(0,Number(process.env.LIMIT||targets.length));
  function summarize(){
    const shots=[...saved.values()];
    save("summary",{shots});
  }
  summarize();
  const queue=mode==="remaining"?require("./review-batch.cjs").createReview(out,allTargets):null;
  function enqueue(shot){
    try{
      if(review(shot,out))queue.update({...shot,file:shot.name+".jpg"});
      else queue.reject(shot,"no-projection");
    }catch{
      queue.reject(shot,"check-source");
      console.error(shot.name,"projection failed");
      process.exitCode=1;
    }
  }
  if(queue){
    for(const shot of saved.values())if(hasOriginal(out,shot))enqueue(shot);
    queue.save();
  }
  if(!targets.length)return;
  const browser=await launch();
  try{
    async function worker(){
      const page=await browser.newPage({viewport:{width:1280,height:720}});
      await setup(page);
      while(targets.length){
        const t=targets.shift();
        try{
          const {jpg,record}=await retrySdk(()=>snap(page,t));
          fs.writeFileSync(path.join(out,record.file),jpg,{flag:"wx"});
          fs.appendFileSync(index,JSON.stringify(record)+"\n");
          records.set(t.name,record);saved.set(t.name,gameView(record));summarize();
          if(queue){enqueue(saved.get(t.name));queue.save();}
          if(extra){
            // The original is already durable. Review only this facade and
            // report a snapped duplicate without changing its baseline.
            const result=follow.review(root,[baseline.find(b=>b.osm===t.osm)],true).rows[0];
            console.log(t.name,result.state);
            if(result.state==="check-source")process.exitCode=1;
          }
          console.log(t.name,record.panoId,record.photodate);
        }catch(e){
          console.error(t.name,e.message.replaceAll(process.env.NAVER_CLIENT_ID,"[redacted]").split("\n")[0]);
          process.exitCode=1;
          if(["authentication","sdk"].includes(e.message))break;
        }
      }
    }
    await Promise.all(Array.from({length:Math.min(4,targets.length,Math.max(1,Number(process.env.WORKERS)||1))},worker));
  }finally{await browser.close();}
}
if(require.main===module)main().catch(e=>{console.error(e.message.replaceAll(process.env.NAVER_CLIENT_ID||"unused","[redacted]"));process.exitCode=1;});
