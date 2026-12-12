// 콩이를 찾아서: 노은 전단, 갈마, 학원가, 호수공원, 헛걸음 후보
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.lostdog.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&busfast&meetup=0&dropby=0&sos=0&roommate=0&moving=0&dogluck=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.lostDog && KRPG.transit && KRPG.bag, null, { timeout: 90000 });
  const ride = async id => { await page.evaluate(() => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); const H = KRPG.transit.HOME; KRPG.player.pos.x = H.x + 3; KRPG.player.pos.z = H.z; }); const r = await page.evaluate(id => KRPG.transit.ride(id), id); if (!r.ok) throw Error("ride " + id + JSON.stringify(r)); await page.evaluate(() => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.clock.setTime(12, 0); }); };
  await page.evaluate(async () => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.rpg.addXP(200, "test"); KRPG.clock.setTime(12, 0); await KRPG.transit.load(); });
  await ride("noeun");
  await page.waitForFunction(() => KRPG.lostDog.state.step === -1, null, { timeout: 30000 });
  await page.evaluate(() => KRPG.lostDog.open());
  await page.waitForFunction(() => document.querySelector("#dog-accept"), null, { timeout: 5000 });
  await page.evaluate(() => document.querySelector("#dog-accept").click());
  // 헛걸음 시험: 후보 둘로 만들고 틀린 쪽(유성)에 가면 바른 곳 하나로 줄어든다
  await page.evaluate(() => { KRPG.lostDog.state.cands = ["yuseong-center", "wolpyeong-galma"]; });
  await ride("yuseong-center");
  await page.waitForFunction(() => KRPG.lostDog.state.cands.length === 1, null, { timeout: 30000 });
  for (const [id, step] of [["wolpyeong-galma", 1], ["dunsan-tanbang", 2]]) {
    await ride(id);
    await page.evaluate(() => KRPG.lostDog.open());
    await page.waitForFunction(() => document.querySelector('#lostdog button[data-dog="0"]'), null, { timeout: 8000 });
    await page.evaluate(() => document.querySelector('#lostdog button[data-dog="0"]').click());
    if (await page.evaluate(() => KRPG.lostDog.state.step) !== step + 1) throw Error("step " + id);
  }
  await ride("doan-gwanjeo");
  await page.evaluate(() => KRPG.lostDog.open());
  await page.waitForFunction(() => document.querySelector('#lostdog button[data-dog="0"]'), null, { timeout: 8000 });
  await page.evaluate(() => document.querySelector('#lostdog button[data-dog="0"]').click());
  if (await page.evaluate(() => KRPG.lostDog.state.step) !== 4) throw Error("step doan");
  await page.evaluate(() => KRPG.lostDog.open());
  await page.waitForFunction(() => document.querySelector('#lostdog button[data-dog="1"]'), null, { timeout: 8000 });
  await page.screenshot({ path: `${out}/lostdog-lake.png` });
  await page.evaluate(() => document.querySelector('#lostdog button[data-dog="1"]').click());
  await page.waitForFunction(() => document.querySelector("#dog-done"), null, { timeout: 5000 });
  const st = await page.evaluate(() => ({ s: KRPG.lostDog.state, namul: KRPG.bag.state.inv.namul }));
  if (st.s.step !== 5 || st.namul !== 2) throw Error("state " + JSON.stringify(st));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
