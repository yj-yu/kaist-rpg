// 보행자에게 말 걸기: 멈춰서 이쪽을 보고, 말풍선, 하루 XP
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error") errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=mid", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.chatter && KRPG.combat && KRPG.combat.pedestrians.some(p => !p.driver), null, { timeout: 90000 });
  await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); });
  await page.waitForTimeout(1500);
  const xp0 = await page.evaluate(() => KRPG.rpg.state.xp);
  // 가까운 보행자 앞으로 가서 따라다니며 말 걸기
  await page.evaluate(() => { const pp = KRPG.player.pos; const p = KRPG.combat.pedestrians.filter(p => !p.driver && p.hp > 0).sort((a, b) => a.position.distanceTo(pp) - b.position.distanceTo(pp))[0]; window.__ped = p; });
  await page.waitForFunction(() => { const p = window.__ped; KRPG.player.pos.x = p.position.x + 1.2; KRPG.player.pos.z = p.position.z; return KRPG.chatter.near(); }, null, { timeout: 15000, polling: 100 });
  const hint = await page.evaluate(() => document.getElementById("hint").textContent);
  console.log("hint", hint);
  await page.evaluate(() => { KRPG.closeCard(); KRPG.emit("act"); });
  if (!(await page.evaluate(() => KRPG.chatter.bubble))) throw Error("no bubble");
  const at = await page.evaluate(() => window.__ped.position.toArray());
  await page.waitForTimeout(1500);
  const moved = await page.evaluate(a => window.__ped.position.distanceTo(new THREE.Vector3(...a)), at);
  console.log("moved while chatting", moved.toFixed(2));
  if (moved > .3) throw Error("pedestrian kept walking " + moved);
  await page.evaluate(() => { KRPG.player.cam.dist = 6; KRPG.player.cam.yaw = Math.atan2(window.__ped.position.x - KRPG.player.pos.x, window.__ped.position.z - KRPG.player.pos.z); });
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${out}/chatter.png` });
  const r = await page.evaluate(() => ({ xp: KRPG.rpg.state.xp, met: KRPG.chatter.state.met.length }));
  if (r.met !== 1 || r.xp - xp0 < 5) throw Error("xp " + JSON.stringify(r));
  // 같은 사람과 또 이야기해도 XP는 한 번
  await page.evaluate(() => KRPG.emit("act"));
  if (await page.evaluate(() => KRPG.chatter.state.met.length) !== 1) throw Error("same person counted twice");
  // 맞은 사람은 그 얘기를 한다
  const hurt = await page.evaluate(() => { const p = window.__ped; p.hp = p.maxHp - 5; p.chat = 0; KRPG.emit("act"); return KRPG.chatter.lastText; });
  console.log("hurt line", hurt);
  if (!/주먹|멍/.test(hurt)) throw Error("hurt memory missing: " + hurt);
  if (errs.length) throw Error("errors: " + errs.join(" | "));
};
