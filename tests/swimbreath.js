// 물속 숨쉬기: 연락, 박자 맞춰 숨 일곱 번(하나는 일부러 빼먹음) → 성공 +5, 수모. 실패 경로는 result(2)로 따로.
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.swimbreath.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&abroad=0&popupcafe=0&swimbreathany=1&swimbeat=3000", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.swimBreath && KRPG.bonds && KRPG.specials?.list?.().length && KRPG.bag, null, { timeout: 90000 });
  const t = await page.evaluate(() => {
    KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close());
    KRPG.specials.state.met.swimmer = 1; for (let i = 0; i < 80 && KRPG.bonds.level("swimmer") < 2; i++) KRPG.bonds.add("swimmer", 5);
    return { b0: KRPG.bonds.score("swimmer") };
  });
  await page.waitForFunction(() => KRPG.swimBreath.state.at >= 0, null, { timeout: 20000 });
  // 실패 한 번: 다음 날로 넘김
  const f = await page.evaluate(() => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); const r = KRPG.swimBreath.result(2); const again = KRPG.swimBreath.result(8); KRPG.swimBreath.state.day = -5; return { r, again, b: KRPG.bonds.score("swimmer") }; });
  if (!f.r || f.r.ok || f.again !== null || f.b - t.b0 !== 1) throw Error("fail " + JSON.stringify(f));
  await page.evaluate(() => KRPG.swimBreath.open());
  await page.waitForSelector("#swimbreath-start", { timeout: 8000 });
  // 출발 누르고 같은 자리에서 박자마다 초록 칸 가운데에 맞춰 누름(넷째 박은 건너뜀)
  await page.evaluate(() => {
    const B = KRPG.swimBreath.BEAT_MS, Z = KRPG.swimBreath.ZONE, mid = (Z[0] + Z[1]) / 2;
    document.getElementById("swimbreath-start").click();
    const t0 = performance.now();
    for (let k = 0; k < 8; k++) if (k !== 3) { const at = t0 + (k + mid) * B; const fire = () => { if (performance.now() >= at) document.getElementById("swimbreath-btn")?.click(); else setTimeout(fire, 2); }; setTimeout(fire, Math.max(0, at - performance.now() - 20)); }
  });
  await page.waitForTimeout(10000);
  await page.screenshot({ path: `${out}/swimbreath.png` });
  await page.waitForSelector("#swimbreath-done, #swimbreath-again", { timeout: 40000 });
  const r = await page.evaluate(() => ({ s: KRPG.swimBreath.state, b: KRPG.bonds.score("swimmer"), bag: KRPG.bag.state.inv.swim_cap || 0, item: !!KRPG.bag.ITEMS.swim_cap }));
  if (!r.s.done || r.s.hits !== 7 || r.b - t.b0 !== 6 || r.bag !== 1 || !r.item) throw Error("done " + JSON.stringify({ r, t }));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
