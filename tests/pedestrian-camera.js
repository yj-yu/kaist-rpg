// node tests/run.js tests/pedestrian-camera.js
const assert = require("node:assert/strict");

module.exports = async ({browser,base}) => {
  const page = await browser.newPage({viewport:{width:960,height:600},hasTouch:true});
  try {
    await page.addInitScript(() => localStorage.setItem("kaist.worldLetter.v1","1"));
    await page.goto(base+"?gfx=low");
    await page.waitForFunction(() => window.__g?.waterbirds);
    await page.evaluate(async () => {
      const K = __g, P = K.player;
      K.closeCard();
      await K.ground.userData.ready;
      const hooks = K.frameHooks.splice(0);
      let time = performance.now();
      window.stepCamera = (n=1) => {
        for (let i=0;i<n;i++) {
          time=Math.max(time+1000/60,performance.now());
          for (const hook of hooks) hook(1/60,time,1/60);
        }
      };
      P.pos.set(-369.774,0,212.914); // Face the fixed rear wall in Dasom’s bicycle alcove.
      P.cam.yaw=-Math.atan2(6.9,4.3);
      stepCamera();
    });
    const state = () => page.evaluate(() => {
      stepCamera();
      const K=__g,P=K.player,c=K.camera,dir=c.getWorldDirection(new THREE.Vector3());
      return {dist:P.cam.dist,visible:P.mesh.visible,near:c.near,height:c.position.y-P.pos.y,up:dir.y,
        eye:[c.position.x,c.position.z],player:[P.pos.x,P.pos.z],
        blocked:!!K.buildingAt(c.position.x,c.position.z,true)};
    });
    const wheel = (y,count=1) => page.evaluate(([y,count]) => {
      for(let i=0;i<count;i++)__g.renderer.domElement.dispatchEvent(new WheelEvent("wheel",{deltaY:y,bubbles:true}));
    },[y,count]);

    const waitInput = async (name,dispatch) => {
      await page.evaluate(name=>{
        window.cameraInputDelivered=false;
        __g.renderer.domElement.addEventListener(name,()=>{window.cameraInputDelivered=true;},{once:true});
      },name);
      await dispatch();
      await page.waitForFunction(()=>window.cameraInputDelivered,null,{timeout:5000});
    };
    const original = await state();
    assert.equal(original.dist,14);
    // The same trackpad scroll may arrive in several small events.
    await page.mouse.move(480,330);
    await waitInput("wheel",()=>page.mouse.wheel(0,-100));
    const oneEvent=(await state()).dist;
    await page.evaluate(()=>{ __g.player.cam.dist=14; });
    for(let i=0;i<5;i++) await waitInput("wheel",()=>page.mouse.wheel(0,-20));
    const fiveEvents=(await state()).dist;
    console.log("camera distance after -100px / 5 x -20px",oneEvent,fiveEvents);
    assert.ok(Math.abs(oneEvent-fiveEvents)<1e-6,"camera zoom follows scroll distance");
    await waitInput("wheel",()=>page.mouse.wheel(0,100));
    assert.ok(Math.abs((await state()).dist-14)<1e-6,"opposite scroll restores distance");
    await wheel(-100,12);
    const chase = await state();
    assert.ok(chase.dist===4 && chase.visible && chase.near===original.near);
    await page.mouse.move(480,330);
    await waitInput("wheel",()=>page.mouse.wheel(0,-100));
    const level = await state();
    assert.ok(!level.visible && Math.abs(level.height-1.62)<.001 && level.near<.06 && Math.abs(level.up)<.001);
    await page.mouse.move(480,360); await page.mouse.down(); await page.mouse.move(480,170,{steps:4}); await page.mouse.up();
    assert.ok((await state()).up>.6,"mouse can look up under the canopy");
    await waitInput("wheel",()=>page.mouse.wheel(0,100));
    const back=await state();
    assert.deepEqual([back.dist,back.visible,back.near,back.up],[4,true,original.near,chase.up]);

    // A real browser pinch from the nearest chase distance. One finger afterwards must tilt the view.
    const cdp=await page.context().newCDPSession(page);
    const touch=(type,touchPoints)=>waitInput(type.toLowerCase(),()=>cdp.send("Input.dispatchTouchEvent",{type,touchPoints}));
    await touch("touchStart",[{x:442,y:330,id:1},{x:498,y:330,id:2}]);
    await touch("touchMove",[{x:412,y:330,id:1},{x:528,y:330,id:2}]);
    assert.equal((await state()).visible,false);
    await touch("touchMove",[{x:421,y:330,id:1},{x:518,y:330,id:2}]);
    assert.equal((await state()).visible,true);
    await touch("touchMove",[{x:405,y:330,id:1},{x:535,y:330,id:2}]);
    await touch("touchEnd",[]);
    await touch("touchStart",[{x:486,y:340,id:1}]);
    await touch("touchMove",[{x:486,y:180,id:1}]);
    await touch("touchEnd",[]);
    assert.ok((await state()).up>.50,"a one-finger drag looks up");

    const beforeWalk=await state();
    await page.keyboard.down("w"); await page.evaluate(()=>stepCamera(60));
    const walking=await state();
    const travel=Math.hypot(...walking.player.map((v,i)=>v-beforeWalk.player[i]));
    assert.ok(travel>1.3 && travel<1.85,"first-person acceleration reaches walking pace");
    // At 1.69 m/s the back wall three metres away takes about two seconds to reach.
    await page.evaluate(()=>stepCamera(105)); await page.keyboard.up("w");
    const door=await state();
    assert.ok(!door.blocked && Math.hypot(door.eye[0]-door.player[0],door.eye[1]-door.player[1])>.15,
      "near plane is held clear when walking into the alcove wall");
    assert.ok(await page.evaluate(() => {
      const p=__g.camera.position,dir=__g.camera.getWorldDirection(new THREE.Vector3());
      return !__g.buildingAt(p.x+dir.x*.10,p.z+dir.z*.10,true);
    }));
    await page.keyboard.press("f");
    await wheel(-100); assert.equal((await state()).visible,true,"punch remains visible in chase camera");
    await page.evaluate(()=>stepCamera(28));
    await wheel(-100); assert.equal((await state()).visible,false);
    await page.evaluate(()=>__g.combat.takeDamage(2));
    await wheel(-100); assert.equal((await state()).visible,true,"hurt reaction remains visible");
    await page.evaluate(()=>stepCamera(18));
    await wheel(-100);
    await page.evaluate(()=>__g.combat.landFromVehicle(40));
    await wheel(-100);
    assert.ok((await state()).visible && await page.evaluate(()=>__g.combat.recovering),"impact recovery keeps chase camera");
    await page.evaluate(()=>stepCamera(100));
    await wheel(-100); assert.equal((await state()).visible,false);
    await page.evaluate(()=>__g.combat.applyHealth(0)); await wheel(-100);
    assert.ok((await state()).visible && await page.evaluate(()=>__g.combat.down),"overwork view remains available");
    await page.evaluate(()=>stepCamera(180));
    assert.ok((await state()).visible && await page.evaluate(()=>__g.combat.hp===100),"respawn restores chase camera");

    await wheel(-100); assert.equal((await state()).visible,false);
    await page.keyboard.press("e"); await wheel(-100);
    assert.ok(await page.evaluate(()=>!!__g.vehicles.transition));
    assert.equal((await state()).near,original.near);
    await page.evaluate(()=>stepCamera(420)); await wheel(-100);
    assert.ok(await page.evaluate(()=>!!__g.vehicles.active));
    assert.equal((await state()).near,original.near);
  } finally { await page.close(); }
};
