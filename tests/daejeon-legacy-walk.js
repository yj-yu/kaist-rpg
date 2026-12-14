// Exercise the normal city entry and player physics on measured Yuseongcheon roads.
// CI replays the source centerline. DAEJEON_DATA also loads the full measured tiles.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

module.exports = async ({browser,base,out}) => {
  const records=[
    [63,265,[-2331.3,-250.8,-1823.4,247.5]],
    [64,267,[-1823.4,745.8,-1315.4,1244.1]],
    [67,267,[-299.6,745.8,208.3,1244.1]],
    [67,265,[-299.6,-250.8,208.3,247.5]]
  ].map(([tx,tz,bounds])=>({tx,tz,bounds,file:'chunks/'+tx+'_'+tz+'.json'}));
  const source={id:'kr:r:64:267:31',p:[[-1354.6,1156.4],[-1419.6,1150.7],[-1466.1,1144.2],[-1495.6,1143.3]],
    t:'residential',sourceClass:4,sourceFlags:0,tags:{width:3.4}};
  const point=source.p[1];
  const manifest={schema:1,regions:[{chunks:records}],licenseFile:'LICENSE.txt',
    preview:[{id:'daejeon-station',label:'유성천 자전거길',en:'Yuseongcheon path',x:point[0],z:point[1]}]};
  const page=await browser.newPage({viewport:{width:900,height:540}});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/content/daejeon/**',route=>{
    const name=new URL(route.request().url()).pathname.split('/content/daejeon/')[1];
    if(name==='manifest.json')return route.fulfill({json:manifest});
    const file=process.env.DAEJEON_DATA && path.join(process.env.DAEJEON_DATA,name);
    if(file && fs.existsSync(file))return route.fulfill({contentType:'application/json',path:file});
    if(records.some(r=>r.file===name))return route.fulfill({json:{b:[],r:name===records[1].file?[source]:[],signs:[]}});
    return route.continue();
  });
  try {
    await page.addInitScript(()=>{
      localStorage.setItem('kaist.worldLetter.v1','1');
      const raf=requestAnimationFrame.bind(window);
      window.requestAnimationFrame=cb=>{
        if(cb.name==='frame'){window.stepCityFrame=cb;return 0;}
        return raf(cb);
      };
    });
    await page.goto(base+'?gfx=low&city=daejeon-station',{waitUntil:'commit'});
    await page.waitForFunction(()=>window.__g?.player.inCity && window.stepCityFrame,null,{timeout:120000});
    const result=await page.evaluate(async measured=>{
      const K=window.__g,P=K.player,city=K.cityWalk, originalRender=K.renderer.render;
      let now=performance.now();
      performance.now=()=>now;K.closeCard();K.renderer.render=()=>{};
      function frame(ms=1000/60){window.stepCityFrame(now+=ms);}
      function key(type){
        const e=new KeyboardEvent(type,{code:'KeyW',bubbles:true});
        Object.defineProperty(e,'timeStamp',{value:now});document.body.dispatchEvent(e);
      }
      async function prepare(x,z){city.stream.update(x,z);await city.stream.whenIdle();}
      async function walk(points){
        await prepare(...points[0]);
        if(!P.enterCity(...points[0]))throw Error('Blocked measured starting point '+points[0]);
        let maxStep=0,clearance=0,travel=0;
        key('keydown');
        for(const [x,z] of points.slice(1)){
          let i=0,remaining;
          while((remaining=Math.hypot(x-P.pos.x,z-P.pos.z))>.12 && ++i<800){
            P.cam.yaw=Math.atan2(P.pos.x-x,P.pos.z-z);
            const was=P.pos.clone();frame(Math.min(40,remaining*1000/7.5));
            maxStep=Math.max(maxStep,Math.abs(P.pos.y-was.y));
            travel+=Math.hypot(P.pos.x-was.x,P.pos.z-was.z);
            clearance=Math.max(clearance,K.walkHeightAt(P.pos.x,P.pos.z)-P.pos.y);
          }
          if(remaining>.12)throw Error('Walk stopped at '+P.pos.toArray()+' towards '+[x,z]);
        }
        key('keyup');frame();return {maxStep,clearance,travel};
      }
      frame();
      const reach=await walk(measured),back=await walk([...measured].reverse());
      const sides=measured.map(p=>window.KaistCityMask.coversPoint(p));
      // Matched lower path and road deck at the same x,z, independently surveyed by the campus map.
      const lower=[[-259.1,907.1],[-271.2,920.8],[-286.18,933.12]];
      const upper=[[-294.4,895],[-291.7,898.3],[-237.4,977.3],[-231.1,984.8]];
      const lowOut=await walk(lower),lowBack=await walk([...lower].reverse()),high=await walk(upper);
      await prepare(-274.2,923.3);
      const openWater=K.D.a.find(a=>a.t==='water' && a.p.some(p=>p[0]>-300 && p[0]<200 && p[1]>745 && p[1]<1244));
      let waterBlocked=null;
      if(openWater){
        for(let x=-295;x<200 && waterBlocked===null;x+=3)
          for(let z=750;z<1240;z+=3)if(K.waterAt(x,z)!=null && !K.roadAt(x,z) && !K.buildingAt(x,z,true)){
            waterBlocked=P.blocked(x,z);break;
          }
      }
      await prepare(-1968.1,2.9);
      const wall=K.buildings.find(b=>b.b.osm===1524295087);
      const interior=wall.b.c;
      const footprint={streamHit:!!city.stream.buildingAt(...interior),legacyHit:!!K.buildingAt(...interior,true),
        blocked:P.blocked(...interior),spawnRejected:!P.enterCity(...interior)};
      // Exercise actual input at the footprint rather than only testing its center.
      let walkedWall=null;
      const z=interior[1];
      for(let x=wall.box[0]-2;x<interior[0];x+=.1){
        if(!P.blocked(x,z) && K.buildingAt(x+.1,z,true)?.b.osm===1524295087 && P.enterCity(x-.5,z)){
          P.cam.yaw=-Math.PI/2;key('keydown');
          let nearest=Infinity;
          for(let i=0;i<60;i++){
            frame();
            nearest=Math.min(nearest,K.distToBuilding(wall,P.pos.x,P.pos.z));
          }
          key('keyup');frame();
          // The avatar slides along the sloping facade. Its original X intercept
          // ceases to represent the wall after the first tangential motion.
          walkedWall={travel:P.pos.x-(x-.5),wallGap:K.distToBuilding(wall,P.pos.x,P.pos.z),
            nearest,blocked:P.blocked(P.pos.x,P.pos.z)};break;
        }
      }
      const room=K.interiors.entries.find(e=>e.id==='admin');
      await prepare(room.x,room.z);
      if(!await K.interiors.load(room))throw Error('Measured admin lobby failed to load');
      const local=(u,d)=>[room.x+u*room.nz-d*room.nx,room.z-u*room.nx-d*room.nz];
      const mouth=room.openings[0],floor=local(mouth.x,2);
      const jamb=local(mouth.x+mouth.width/2+.1,0);
      const lobby={open:K.interiors.roomAt(...floor)===room && P.enterCity(...floor),
        floorGap:Math.abs(P.pos.y-room.group.position.y),jamb:K.interiors.doorAt(...jamb),blocked:P.blocked(...jamb)};
      await walk(lower);
      K.renderer.render=originalRender;
      K.renderer.render(K.scene,K.camera);
      const picture=K.renderer.domElement.toDataURL('image/png').split(',')[1];
      return {reach,back,sides,lowOut,lowBack,high,waterBlocked,footprint,walkedWall,lobby,picture};
    },source.p.slice(1,3));
    fs.writeFileSync(path.join(out,'daejeon-yuseongcheon-underpass.png'),Buffer.from(result.picture,'base64'));
    delete result.picture;console.log(JSON.stringify(result));
    assert.notEqual(result.sides[0],result.sides[1]);
    for(const pass of [result.reach,result.back]){assert(pass.travel>46);assert(pass.maxStep<.3);}
    for(const pass of [result.lowOut,result.lowBack]){assert(pass.clearance>2);assert(pass.maxStep<.3);}
    assert(result.high.clearance<.2 && result.high.travel>100);
    assert.equal(result.waterBlocked,true);
    assert.deepEqual(result.footprint,{streamHit:false,legacyHit:true,blocked:true,spawnRejected:true});
    assert(result.walkedWall && result.walkedWall.travel>.2 && !result.walkedWall.blocked);
    assert(result.walkedWall.nearest>=.247 && Math.abs(result.walkedWall.wallGap-.248)<.008);
    assert(result.lobby.open && result.lobby.floorGap<.02 && result.lobby.jamb && result.lobby.blocked,JSON.stringify(result.lobby));
    assert.deepEqual(errors,[]);
  } finally {await page.close();}
};
