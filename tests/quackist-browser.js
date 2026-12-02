// node tests/run.js tests/quackist-browser.js
const assert = require("node:assert/strict");
const ambientLore = Object.fromEntries(require("../content/lore.json").lore.filter(x => x.c).map(x => [x.id, 1]));

module.exports = async ({ browser, base }) => {
  const page = await browser.newPage({ viewport: { width: 800, height: 400 }, reducedMotion: "reduce",
    storageState: { cookies: [], origins: [{ origin: new URL(base).origin, localStorage: [
      { name: "kaist.lore.v1", value: JSON.stringify({ got: ambientLore }) }
    ] }] }
  });
  const errors=[];
  page.on("pageerror", error => errors.push(error.message));
  // Ambient location lore is pre-discovered (only c entries) so exact quest XP is isolated.
  // Do not use addInitScript for lore: reload must preserve newly earned entries.
  // The contribution invitation is not part of this mission; prevent a delayed modal
  // from swallowing keyboard actions while advancing the simulation manually.
  await page.addInitScript(() => localStorage.setItem("kaist.worldLetter.v1", "1"));
  page.on("console", message => { if (message.type() === "error") console.error(message.text()); });
  const press = key => page.keyboard.press(key);
  const hud = page.locator("#overview [role=status]");
  const state = () => page.evaluate(() => {
    const K = window.__g;
    return {
      ...K.waterbirds.gooseStatus(), xp: K.rpg.state.xp,
      otlLore: !!K.lore?.state.got.f_quackist_otl,
      x: K.player.pos.x, z: K.player.pos.z,
      yaw: K.player.yaw, cam: {...K.player.cam}, humanVisible: K.player.mesh.visible,
      captures: JSON.parse(localStorage.getItem("kaist.quackist.v1") || "[]")
    };
  });
  async function freezeFrames() {
    await page.waitForFunction(() => window.__g?.waterbirds, null, { timeout: 90000 });
    await page.evaluate(() => {
      // The test reads the DOM HUD and game state. Keep software rendering cheap.
      window.__g.renderer.setSize(64, 48, false);
      const hooks = window.__g.frameHooks.splice(0);
      window.advance = frames => {
        const start=performance.now();
        for (let i = 1; i <= frames; i++) for (const hook of hooks) hook(1 / 30, start+i*1000/30, 1/30);
      };
    });
  }
  const advance = frames => page.evaluate(n => window.advance(n), frames);
  try {
    await page.goto(base + "?gfx=low&lang=en", { waitUntil: "commit" });
    await freezeFrames();
    await page.waitForFunction(() => window.__g.lore?.list.some(x => x.id === "f_quackist_otl"));
    await page.evaluate(() => window.__g.closeCard?.());
    await advance(1);
    const site = await page.evaluate(() => {
      const K = window.__g;
      for (const B of K.buildings.filter(B => B.b.in && B.b.k === "lecture" && B.b.d && B.b.d !== "N25")) {
        for (const [bx, bz] of B.p) {
          for (const [dx, dz] of [[3,0], [-3,0], [0,3], [0,-3]]) {
            const x = bx + dx, z = bz + dz;
            if (K.player.blocked(x,z) || K.vehicles.occupiedAt(x,z) || K.roadAt(x,z) || K.distToBuilding(B,x,z) < 1) continue;
            if (K.lore?.list.some(l=>l.c && Math.hypot(x-l.c[0],z-l.c[1])<(l.r||40)+10)) continue;
            if (K.buildingsNear(x,z,12).some(other => other !== B && K.distToBuilding(other,x,z) < 8)) continue;
            return { x, z, key: B.b.d };
          }
        }
      }
      throw Error("Missing walkable lecture hall fixture");
    });
    // Place three actual birds near the hall. All mission actions use the game controls.
    const stageBirds = () => page.evaluate(({ x, z }) => {
      const K = window.__g;
      const birds = K.waterbirds.flock.filter(b => ["goose","grey"].includes(b.kind) && b.mode === "patrol");
      if (birds.length < 3) throw Error("Missing goose flock");
      birds.slice(0,3).forEach(bird => bird.position.set(x, K.walkHeightAt(x,z), z));
    }, site);
    await stageBirds();
    // Start with the human on walkable ground a few metres from the nearest goose.
    await page.evaluate(({ x, z }) => {
      const K = window.__g;
      for (const [dx,dz] of [[5,0],[-5,0],[0,5],[0,-5]]) {
        if (K.player.blocked(x+dx,z+dz) || K.vehicles.occupiedAt(x+dx,z+dz)) continue;
        K.player.pos.set(x+dx,K.walkHeightAt(x+dx,z+dz),z+dz);
        return;
      }
      throw Error("Missing human departure fixture");
    }, site);
    const human = await state();
    await press("g");
    const possessed=await state();
    assert.equal(possessed.active,true);
    assert.equal(possessed.humanVisible,false);
    assert.equal(possessed.cam.dist,6);
    await press("g");
    const returned = await state();
    assert.deepEqual([returned.active, returned.x, returned.z], [false, human.x, human.z]);
    assert.equal(returned.humanVisible,true);
    assert.equal(returned.yaw,human.yaw);
    assert.deepEqual(returned.cam,human.cam,"return restores human camera");
    await stageBirds();
    await press("g");
    await press("f");
    await press("Escape"); // skip first-assembly captions; dedicated cinema test covers them
    assert.ok((await state()).followers >= 2);
    const markerCount=()=>page.evaluate(()=>window.__g.scene.children.filter(o=>o.name==="goose-escort-chevron"&&o.visible).length);
    await advance(1);
    assert.equal(await markerCount(),(await state()).followers,"one visible marker per escort");
    const departure=await state();
    await press("e");
    await advance(190);
    assert.match(await hud.innerText(), /Goose timetable/);
    assert.equal((await state()).puzzle?.ready,true,"two escorts must stay near the mission");
    await press("e");
    assert.equal((await state()).xp, departure.xp);
    await press("f");await advance(30);
    await press("Escape");await advance(1);
    assert.equal((await state()).puzzle,null,"Escape clears the ready quiz");
    assert.equal((await state()).progress,null);
    assert.equal((await state()).xp,departure.xp);
    assert.equal((await state()).captures.length,0);
    await press("e");await advance(190);
    assert.equal((await state()).puzzle.index,1,"fresh review resets the selection");
    await press("f");
    await advance(1);
    assert.match(await hud.innerText(), /Flock Research/);
    await press("e");
    const certified = await state();
    assert.deepEqual(certified.captures, [site.key]);
    assert.equal(certified.xp, departure.xp + 40);
    await advance(1);
    const captured = await state();
    assert.equal(captured.otlLore,true,"certification unlocks the factual OTL lore");
    assert.equal(captured.xp, departure.xp + 55);
    assert.ok(Math.hypot(captured.x-human.x, captured.z-human.z) > 1);
    await page.reload({ waitUntil: "commit", timeout: 90000 });
    await freezeFrames();
    await page.evaluate(() => window.__g.closeCard?.());
    const loaded = await state();
    assert.deepEqual([loaded.active, loaded.followers, loaded.progress], [false, 0, null]);
    assert.ok(Math.hypot(loaded.x-human.x, loaded.z-human.z) < .2, "reload restores the human departure");
    assert.deepEqual(loaded.captures, [site.key]);
    assert.equal(loaded.captured, 1);
    assert.equal(loaded.otlLore,true);
    assert.equal(loaded.xp, captured.xp);
    await stageBirds();
    await press("g");
    await press("f");
    await press("Escape"); // a new page plays the first-assembly scene again
    assert.ok((await state()).followers >= 2);
    await press("e");
    const repeat = await state();
    assert.equal(repeat.progress, null);
    assert.equal(repeat.xp, captured.xp);
    // Actual pond geometry and keyboard motion, not a mocked water function.
    await press("g");await advance(1);
    assert.equal(await markerCount(),0,"escort markers disappear on human return");
    const shore=await page.evaluate(()=>{
      const K=window.__g;
      const dry=(x,z)=>K.waterAt(x,z)==null&&!K.player.blocked(x,z)&&!K.vehicles.occupiedAt(x,z)&&!K.roadAt(x,z);
      const wet=(x,z)=>K.waterAt(x,z)!=null&&!K.roadAt(x,z)&&!K.buildingAt(x,z,true)&&!K.vehicles.occupiedAt(x,z);
      for(let x=70;x<=210;x+=2)for(let z=150;z<=285;z+=2){
        if(!dry(x,z))continue;
        for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){
          const gx=x+dx*3,gz=z+dz*3;
          if(![0,1,2,3,4,5].every(i=>wet(gx+dx*i,gz+dz*i)))continue;
          return {x,z,gx,gz,dx,dz};
        }
      }
      throw Error("Missing actual pond shoreline fixture");
    });
    await page.evaluate(({x,z,gx,gz})=>{
      const K=window.__g;
      const goose=K.waterbirds.flock.find(b=>["goose","grey"].includes(b.kind)&&b.mode==="patrol"&&b.hp>0&&!b.recoil);
      if(!goose)throw Error("Missing healthy goose");
      // Select the intended fixture rather than a different nearby patroller.
      K.waterbirds.flock.filter(b=>b!==goose&&["goose","grey"].includes(b.kind)&&b.mode==="patrol"&&Math.hypot(b.position.x-x,b.position.z-z)<12).forEach(b=>{b.position.x+=20;});
      goose.position.set(gx,K.waterAt(gx,gz),gz);
      K.player.pos.set(x,K.walkHeightAt(x,z),z);
      window.pondFixture=goose;
    },shore);
    await press("g");
    assert.equal(await page.evaluate(()=>window.__g.waterbirds.possessed===window.pondFixture),true,"possess the staged pond goose");
    await page.evaluate(({dx,dz})=>{window.__g.player.cam.yaw=Math.atan2(-dx,-dz)},shore);
    await advance(1);
    const swimState=()=>page.evaluate(()=>{
      const K=window.__g,p=K.player.pos;
      return {x:p.x,z:p.z,y:p.y,water:K.waterAt(p.x,p.z),swimming:K.waterbirds.possessed?.swimming};
    });
    const startSwim=await swimState();
    assert.equal(startSwim.swimming,true);
    assert.equal(startSwim.y,startSwim.water);
    await page.keyboard.down("w");await advance(30);await page.keyboard.up("w");
    const endSwim=await swimState();
    assert.ok(Math.hypot(endSwim.x-startSwim.x,endSwim.z-startSwim.z)>1,"keyboard moves goose through water");
    assert.equal(endSwim.swimming,true);assert.equal(endSwim.y,endSwim.water);
    await press("g");
    const back=await state();
    assert.equal(back.active,false);assert.ok(Math.hypot(back.x-shore.x,back.z-shore.z)<.01);
    // Named sites: use actual building geometry, existing goose models and keyboard controls.
    for (const [key,pattern,answer,discovery] of [
      ["N3",/goose exchange festival/i,1,"f_quackist_science_war"],
      ["E13",/Goose ground station/i,2,"f_quackist_satellite"],
      ["N25",/Goose design studio/i,0,"f_quackist_design"],
      ["E15",/Goose orientation/i,1,"f_quackist_orientation"],
      ["W10",/Goose wind tunnel/i,2,"f_quackist_wind_safety"],
      ["E19",/Goose nanofab/i,0,"f_quackist_nanofab"]
    ]) {
      await page.evaluate(key=>{
        const K=window.__g,B=K.buildings.find(B=>B.b.d===key);
        if(!B)throw Error("Missing named building "+key);
        for(const [bx,bz] of B.p)for(const [dx,dz] of [[3,0],[-3,0],[0,3],[0,-3]]){
          const x=bx+dx,z=bz+dz;
          if(K.player.blocked(x,z)||K.vehicles.occupiedAt(x,z)||K.roadAt(x,z)||K.distToBuilding(B,x,z)<1)continue;
          if(K.buildingsNear(x,z,12).some(other=>other!==B&&K.distToBuilding(other,x,z)<=8))continue;
          const birds=K.waterbirds.flock.filter(b=>["goose","grey"].includes(b.kind)&&b.mode==="patrol"&&b.hp>0&&!b.recoil);
          if(birds.length<3)throw Error("Missing healthy flock");
          K.player.pos.set(x,K.walkHeightAt(x,z),z);
          birds.slice(0,3).forEach(b=>b.position.copy(K.player.pos));
          return;
        }
        throw Error("Missing walkable approach "+key);
      },key);
      await press("g");await press("f");await advance(1);
      assert.ok((await state()).followers>=2);
      const baseline=await state();
      await press("e");await advance(190);
      assert.match(await hud.innerText(),pattern);
      assert.equal((await state()).puzzle?.ready,true);
      if(answer===0){await press("f");await advance(30);}
      await press("e");assert.equal((await state()).xp,baseline.xp);
      for(let i=0;i<(answer===0?2:answer);i++){await press("f");await advance(30);}
      await press("e");await advance(1);
      const done=await state();
      assert.ok(done.captures.includes(key));
      assert.equal(await page.evaluate(id=>!!window.__g.lore.state.got[id],discovery),true);
      // E13 can also unlock the shared lab research-ethics entry (15 XP).
      assert.equal(done.xp,baseline.xp+(key==="E13"?70:55));
      await press("e");await advance(1);assert.equal((await state()).xp,done.xp);
      await press("g");
    }
    // Actual W2 cafeteria exterior: seven adult geese, real controls, no synthetic rewards.
    const foodSite=await page.evaluate(()=>{
      const K=window.__g,B=K.buildings.find(B=>B.b.d==="W2"&&B.b.k==="food");
      if(!B)throw Error("Missing W2 cafeteria");
      for(const [bx,bz] of B.p)for(const [dx,dz] of [[3,0],[-3,0],[0,3],[0,-3]]){
        const x=bx+dx,z=bz+dz;
        if(K.player.blocked(x,z)||K.vehicles.occupiedAt(x,z)||K.roadAt(x,z)||K.distToBuilding(B,x,z)<1)continue;
        if(K.buildingsNear(x,z,12).some(other=>other!==B&&K.distToBuilding(other,x,z)<=8))continue;
        return {x,z};
      }
      throw Error("Missing walkable W2 approach");
    });
    const stageSupplyFlock=()=>page.evaluate(({x,z})=>{
      const K=window.__g;
      const birds=K.waterbirds.flock.filter(b=>["goose","grey"].includes(b.kind)&&b.mode==="patrol"&&b.hp>0&&!b.recoil);
      if(birds.length<7)throw Error("Missing seven healthy geese for ration fixture");
      K.player.pos.set(x,K.walkHeightAt(x,z),z);
      birds.slice(0,7).forEach(b=>b.position.copy(K.player.pos));
    },foodSite);
    await stageSupplyFlock();
    await press("g");await press("f");await advance(1);
    const free=await state();
    assert.equal(free.followers,3,"no rations: only three free escorts despite extra candidates");
    assert.equal(free.rations,0);
    await press("e");await advance(190);
    const stocked=await state();
    assert.ok(stocked.captures.includes("W2"));
    assert.equal(stocked.rations,3,"certification fills the session stock");
    assert.equal(stocked.xp,free.xp+55,"W2 certification and factual cafeteria lore only");
    assert.equal(await page.evaluate(()=>!!window.__g.lore.state.got.f_quackist_cafeterias),true);
    // Spare patrollers may have walked away during certification. Move only those
    // actors back into honk range; the actual recruit action and cost remain unmodified.
    await page.evaluate(()=>{
      const K=window.__g;
      const spare=K.waterbirds.flock.filter(b=>["goose","grey"].includes(b.kind)&&b.mode==="patrol"&&b.hp>0&&!b.recoil);
      if(spare.length<3)throw Error("Missing spare geese");
      spare.slice(0,3).forEach(b=>b.position.copy(K.player.pos));
    });
    await press("f");await advance(1);
    const expanded=await state();
    assert.equal(expanded.followers,5);
    assert.equal(expanded.rations,1,"fourth and fifth escorts cost one ration each");
    assert.equal(await markerCount(),5);
    await advance(30);await press("f");await advance(1);
    assert.equal((await state()).followers,5);
    assert.equal((await state()).rations,1,"honk at cap spends nothing");
    await press("e");await advance(1);
    const refilled=await state();
    assert.equal(refilled.rations,3);
    assert.equal(refilled.xp,stocked.xp,"repeat supply gives no XP");
    // Continue with the earned lecture and W2 certifications, not seeded progress.
    assert.equal(refilled.degree,false);
    assert.deepEqual(refilled.degreeMissing,["library"]);
    assert.match(await hud.innerText(), /Degree 2\/3/);
    assert.match(await hud.innerText(), /○ Library/);
    const stageDelegation=key=>page.evaluate(key=>{
      const K=window.__g,B=K.buildings.find(B=>B.b.d===key);
      if(!B)throw Error("Missing degree site "+key);
      for(const [bx,bz] of B.p)for(const [dx,dz] of [[3,0],[-3,0],[0,3],[0,-3]]){
        const x=bx+dx,z=bz+dz;
        if(K.player.blocked(x,z)||K.vehicles.occupiedAt(x,z)||K.roadAt(x,z)||K.distToBuilding(B,x,z)<1)continue;
        if(K.buildingsNear(x,z,12).some(other=>other!==B&&K.distToBuilding(other,x,z)<=8))continue;
        K.player.pos.set(x,K.walkHeightAt(x,z),z);
        for(const bird of K.waterbirds.flock)if(bird.mode==="escort"||bird===K.waterbirds.possessed)bird.position.copy(K.player.pos);
        return;
      }
      throw Error("Missing walkable degree approach "+key);
    },key);
    await stageDelegation("E9");
    await press("e");await advance(190);
    assert.match(await hud.innerText(), /Goose symposium/);
    assert.equal((await state()).puzzle?.ready,true);
    await press("e");assert.equal((await state()).xp,refilled.xp);
    await press("f");await advance(30);await press("e");await advance(1);
    const graduate=await state();
    assert.equal(graduate.degree,true);
    assert.deepEqual(graduate.degreeMissing,[]);
    assert.ok(graduate.captures.includes("E9"));
    assert.equal(graduate.xp,refilled.xp+55);
    assert.match(await hud.innerText(), /Bachelor of Honk Engineering/);
    assert.match(await hud.innerText(), /✓ Library/);
    await stageDelegation("E14");
    await press("e");await advance(190);
    const hall=await state();
    assert.ok(hall.captures.includes("E14"));
    assert.equal(hall.peace,false);
    assert.equal(hall.xp,graduate.xp+40);
    await press("e");await advance(1);
    const ending=await state();
    assert.equal(ending.peace,true);
    assert.equal(ending.xp,hall.xp+95);
    assert.match(await hud.innerText(), /Peace treaty signed/);
    await press("e");await advance(1);
    assert.equal((await state()).xp,ending.xp,"no second treaty reward");
    await press("g");await advance(1);
    const releasedFlock=await state();
    assert.equal(releasedFlock.followers,0);
    assert.equal(releasedFlock.rations,0);
    assert.equal(await markerCount(),0);
    await page.reload({waitUntil:"commit",timeout:90000});
    await freezeFrames();
    await page.waitForFunction(()=>window.__g.lore?.list.some(x=>x.id==="f_quackist_cafeterias"));
    await advance(1);
    const foodReload=await state();
    assert.ok(foodReload.captures.includes("W2"));
    assert.equal(foodReload.rations,0);
    assert.equal(foodReload.followers,0);
    assert.equal(foodReload.xp,ending.xp);
    assert.equal(foodReload.degree,true);
    assert.deepEqual(foodReload.degreeMissing,[]);
    assert.equal(foodReload.peace,true);
    assert.deepEqual(foodReload.captures,ending.captures);
    assert.equal(await page.evaluate(()=>!!window.__g.lore.state.got.t_quackist_peace),true);
    assert.equal(await page.evaluate(()=>!!window.__g.lore.state.got.f_quackist_cafeterias),true);
    assert.deepEqual(errors,[],"no uncaught browser errors");
  } finally {
    await page.close();
  }
};
