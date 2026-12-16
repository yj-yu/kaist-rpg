const {chromium}=require("playwright"),{pathToFileURL}=require('url'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 try{
 const p=await b.newPage({viewport:{width:1280,height:720}});p.setDefaultTimeout(180000);
 await p.context().setOffline(true);
 const errors=[];
 const url=pathToFileURL(process.argv[2]).href;
 async function shot(name){
   if(process.env.WALK_OUT)await p.screenshot({path:require('node:path').join(process.env.WALK_OUT,name+'.jpg'),quality:92});
 }
 p.on('pageerror',e=>{console.log(e.stack?.slice(0,430));errors.push(e.message)});
 p.on('console',m=>{console.log(m.type(),m.text().slice(0,380));if(m.type()==='error')errors.push(m.text().slice(0,190))});
 p.on('request',r=>{if(!r.url().startsWith('data:')&&r.url()!==url){console.log('external',r.url().slice(0,80));errors.push('external')}});
 await p.goto(url,{waitUntil:'domcontentloaded'});
 await p.waitForFunction(()=>document.querySelector('#load').hidden||document.querySelector('#progress').textContent.includes('못했'));
 console.log(await p.evaluate(()=>[document.querySelector('#progress').textContent,document.querySelector('#notice').textContent,window.KRPG?.buildings?.length]));
 assert(await p.locator('#load').isHidden());
 assert.equal(await p.evaluate(()=>KRPG.tier),'high');
 assert(await p.evaluate(()=>KRPG.prepareMasonry()));
 await shot('first');
 await p.locator('#place').selectOption('8');await p.waitForFunction(()=>document.querySelector('#heading').textContent==='어은로48번길 20');

 // The selector updates synchronously. The actual pose is applied
 // on the next frame, which can be later on software WebGL.
 await p.waitForFunction(()=>KRPG.camera.position.x===walkData.views[8].x &&
   KRPG.camera.position.z===walkData.views[8].z);
 await shot('cafe');
 const cam=()=>p.evaluate(()=>KRPG.camera.position.toArray());
 const a=await cam();await p.locator('#aerial').click();await p.waitForFunction(()=>KRPG.camera.position.y>85);
 await shot('above');
 await p.keyboard.down('w');await p.waitForFunction(z=>KRPG.camera.position.z!==z,a[2]);await p.keyboard.up('w');
 await p.locator('#reset').click();await p.waitForFunction(()=>KRPG.camera.position.y<80);
 assert.deepEqual(await cam(),a);
 await p.fill('#search','1531059559');await p.click('#go');assert.equal(await p.locator('#heading').textContent(),'농대로 10');
 await p.click('#light');await p.waitForFunction(()=>KRPG.liveEnvironment.night);
 await shot('dusk');
 const ready=await p.evaluate(async()=>({photos:await KRPG.districtPhotosReady,sky:await KRPG.districtSkyReady,buildings:KRPG.buildings.filter(t=>[0,1].includes(t.b.district)).length}));
 assert.deepEqual(ready,{photos:Array(5).fill(true),sky:true,buildings:1208});
 assert.equal(await p.locator('#place option:enabled').count(),34);
 for(const pose of require('../tools/streetview/entrance-views.cjs')){
   await p.fill('#search',String(pose.osm));
   await p.click('#go');
   await p.waitForFunction(v=>KRPG.camera.position.x===v.x && KRPG.camera.position.z===v.z &&
     KRPG.camera.fov===v.fov,pose);
   assert.match(await p.locator('#notice').textContent(),/출입구/);
 }
 await p.click('#light');
 for(const [school,name] of [['어은중','middle'],['어은초','primary']]){
   await p.fill('#search',school);await p.click('#go');
   const pose=require('../tools/streetview/landmark-views.cjs').find(v=>v.name===name);
   await p.waitForFunction(v=>KRPG.camera.position.x===v.x && KRPG.camera.position.z===v.z &&
     KRPG.camera.fov===v.fov,pose);
   assert.match(await p.locator('#notice').textContent(),/공개 사진/);
   await shot(name);
 }
 for(const [name,road] of [['gung','농대로'],['eoeun','어은로48번길']]){
   await p.click('#'+name);
   assert.equal(await p.locator('#heading').textContent(),road);
   await shot(name);
   const prev=await cam();
   await p.click('#'+name);
   await p.waitForFunction(([x,,z])=>KRPG.camera.position.x!==x||KRPG.camera.position.z!==z,prev);
 }
 const options=await p.locator('#route option:enabled').allTextContents();
 assert.equal(options.length,30);
 assert.equal(options.reduce((n,s)=>n+Number(s.match(/\((\d+)\)$/)[1]),0),341);
 await p.selectOption('#route','궁동로');
 const station=async i=>p.waitForFunction(index=>{
   const [x,z]=KaistDistrictRoadSurvey.streets['궁동로'][index];
   return KRPG.camera.position.x===x && KRPG.camera.position.z===z;
 },i);
 await station(0);
 await p.click('#nextStop');await station(1);
 await p.click('#backStop');await station(0);
 await p.click('#map');
 await p.click('#toggle');
 assert(await p.locator('#controls').isHidden());
 await p.setViewportSize({width:375,height:812});
 await p.click('#toggle');
 assert(await p.locator('#map').isVisible());
 assert(await p.evaluate(()=>Array.from(document.querySelectorAll('nav,aside')).every(el=>el.getBoundingClientRect().right<=innerWidth)));
 await shot('mobile');
 assert.deepEqual(errors,[]);console.log('OK');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
