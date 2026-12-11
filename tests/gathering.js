// 친구 모임: 친한 사이 둘 이상을 불러 저녁에 건물 앞에 가면 모임 장면, 우정 +6
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.gathering.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&roommate=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.gathering && KRPG.specials?.ready && KRPG.bonds, null, { timeout: 90000 });
  // grad7과 ta는 bonds.json에서 아는 사이, oracle은 둘과 모르는 사이
  await page.evaluate(async () => {
    KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close());
    await KRPG.bonds.load?.();
    for (const id of ["grad7", "ta", "oracle"]) { KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "test"); }
    KRPG.clock.setTime(17, 0);
  });
  await page.evaluate(() => KRPG.gathering.open());
  await page.waitForSelector("#gathering[open] button[data-who]");
  for (const id of ["grad7", "ta", "oracle"]) await page.click(`#gathering button[data-who="${id}"]`);
  await page.click('#gathering button[data-place="N11"]');
  await page.screenshot({ path: out + "/gathering-plan.png" });
  await page.click("#gathering button[data-go]");
  if (!(await page.evaluate(() => KRPG.gathering.cur()))) throw Error("plan");
  await page.evaluate(() => document.querySelectorAll("dialog[open]").forEach(d => d.close()));
  // 18시 전엔 안 열림
  const b0 = await page.evaluate(() => KRPG.bonds.score("ta"));
  await page.evaluate(() => { const B = KRPG.buildings.find(B => B.b.d === "N11"); KRPG.player.pos.x = B.c[0] + 10; KRPG.player.pos.z = B.c[1]; });
  await page.waitForTimeout(1500);
  if (await page.locator("#gathering[open]").count()) throw Error("too early");
  await page.evaluate(() => KRPG.clock.setTime(18, 30));
  await page.waitForSelector("#gathering[open] .line", { timeout: 6000 });
  const txt = await page.locator("#gathering").innerText();
  await page.screenshot({ path: out + "/gathering.png" });
  if (!/💞/.test(txt) || !/👋/.test(txt)) throw Error("lines " + txt);
  const st = await page.evaluate(() => KRPG.gathering.state);
  if (Object.keys(st.met).length !== 2 || st.total !== 1) throw Error("state " + JSON.stringify(st));
  if (await page.evaluate(() => KRPG.bonds.score("ta")) < b0 + 6) throw Error("bond");
  if (await page.evaluate(() => KRPG.gathering.plan(["grad7", "ta"], "W2"))) throw Error("gap");
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
