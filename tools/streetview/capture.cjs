// Legacy target lists. Set NAVER_CLIENT_ID in the environment. For district shops use cap.js.
const {launch}=require('./cap.js');const fs=require('fs');const path=require('path');
const [,,tfile,outdir,conc='4']=process.argv;
const KX=111320*Math.cos(36.37*Math.PI/180),KY=110574;
const game=(lat,lon)=>[+((lon-127.361)*KX).toFixed(1),+(-(lat-36.37)*KY).toFixed(1)];
const brg=(la1,lo1,la2,lo2)=>{const dx=(lo2-lo1)*KX,dy=(la2-la1)*KY;return [(Math.atan2(dx,dy)*180/Math.PI+360)%360,Math.hypot(dx,dy)];};
if(!process.env.NAVER_CLIENT_ID)throw Error("Set NAVER_CLIENT_ID");
const targets=JSON.parse(fs.readFileSync(tfile));
const idxFile=path.join(outdir,'index.jsonl');
const done=new Set(fs.existsSync(idxFile)?fs.readFileSync(idxFile,'utf8').trim().split('\n').filter(Boolean).map(l=>JSON.parse(l).tid):[]);
fs.mkdirSync(path.join(outdir,'img'),{recursive:true});
(async()=>{
 const b=await launch();
 let next=0;
 async function worker(w){
  const p=await b.newPage({viewport:{width:1280,height:720}});
  await p.route(/^http:\/\/(?!localhost)/,async r=>{const u=r.request().url();if(/static\.naver\.net/.test(u))return r.abort();try{const res=await r.fetch({url:u.replace(/^http:/,'https:')});await r.fulfill({response:res});}catch(e){r.abort();}});
  await p.route(/static\.naver\.net/,r=>r.abort());
  await p.addInitScript(id=>{if(location.origin==="http://localhost")window.naverClientId=id;},process.env.NAVER_CLIENT_ID);
  await p.route('http://localhost/pano.html*',r=>r.fulfill({contentType:'text/html',body:fs.readFileSync(path.join(__dirname,'pano.html'),'utf8')}));
  let first=true;
  while(next<targets.length){
   const i=next++;const t=targets[i];const vla=t.view?t.view[0]:t.lat,vlo=t.view?t.view[1]:t.lon;
   const tid=t.tid||(t.kind==='building'?t.osm:`s${i}_${t.lat}_${t.lon}`);
   if(done.has(tid))continue;
   try{
    if(first){await p.goto(`http://localhost/pano.html?lat=${vla}&lng=${vlo}`);first=false;}
    else await p.evaluate(([la,lo])=>{window.__state.ready=false;window.__state.status=null;pano.setPosition(new naver.maps.LatLng(la,lo));},[vla,vlo]);
    await p.waitForFunction(()=>window.__state.ready||window.__state.status==='ERROR',null,{timeout:25000});
    const st=await p.evaluate(()=>window.__state);
    if(!st.ready||!st.loc){fs.appendFileSync(idxFile,JSON.stringify({tid,kind:t.kind,name:t.name||t.road,status:'nopano'})+'\n');continue;}
    const L=st.loc;
    let views;
    if(t.kind==='building'){const [h,d]=brg(L.lat,L.lng,t.lat,t.lon);const fov=Math.max(60,Math.min(110,Math.atan2(Math.sqrt(t.area)*1.1,Math.max(d,8))*2*180/Math.PI));views=[{pan:h,tilt:Math.min(25,Math.max(5,(+(t.levels||8))*3*0.6/Math.max(d,10)*45)),fov,dist:+d.toFixed(1)}];}
    else if(t.views)views=t.views;
    else views=[0,90,180,270].map(a=>({pan:(t.bearing+a)%360,tilt:5,fov:90}));
    for(const v of views){
      await p.evaluate(v=>pano.setPov({pan:v.pan,tilt:v.tilt,fov:v.fov}),v);
      await p.waitForTimeout(3800);
      const file=`img/${tid}_${Math.round(v.pan)}.jpg`;
      await p.screenshot({path:path.join(outdir,file),type:'jpeg',quality:78});
      const [gx,gz]=game(L.lat,L.lng);
      const rec={tid,kind:t.kind,name:t.name||null,requested:t.views?{lat:t.lat,lon:t.lon}:undefined,road:t.road||null,highway:t.highway||null,osm:t.osm||t.way,target:{lat:t.lat,lon:t.lon,game:game(t.lat,t.lon)},
        panoId:st.panoId,pano:{lat:L.lat,lon:L.lng,game:[gx,gz]},photodate:L.photodate,address:L.address,pan:+v.pan.toFixed(1),tilt:+v.tilt.toFixed(1),fov:+v.fov.toFixed(1),dist:v.dist??null,file,
        source:'NAVER 거리뷰 (Maps JS API v3 Panorama)'};
      fs.appendFileSync(idxFile,JSON.stringify(rec)+'\n');
    }
    process.stdout.write(`[${w}] ${i}/${targets.length} ${t.name||t.road||''} ${L.photodate}\n`);
   }catch(e){process.stdout.write(`[${w}] ${i} ERR ${e.message.replaceAll(process.env.NAVER_CLIENT_ID,'[redacted]').slice(0,80)}\n`);first=true;}
  }
  await p.close();
 }
 await Promise.all([...Array(+conc)].map((_,w)=>worker(w)));
 await b.close();
})();
