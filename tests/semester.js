// 학기 도장판: 하던 일 이벤트로 점수가 쌓이고, 단계와 칭호, 하루 상한
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error") errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.semester.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.semester, null, { timeout: 90000 });
  await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); });
  const a = await page.evaluate(() => { const p0 = KRPG.semester.state.pts; KRPG.emit("askWay", { ok: false }); const p1 = KRPG.semester.state.pts; KRPG.emit("askWay", { ok: true }); return [p0, p1, KRPG.semester.state.pts]; });
  if (a[0] !== a[1] || !(a[2] > a[1])) throw Error("askway " + a);
  const xp0 = await page.evaluate(() => KRPG.rpg.state.xp);
  const r = await page.evaluate(() => { for (let i = 0; i < 6; i++) KRPG.emit("mysterySolved", {}); return KRPG.semester.state; });
  if (r.today > 400 || r.tier < 3) throw Error("cap/tier " + JSON.stringify(r));
  const xp1 = await page.evaluate(() => KRPG.rpg.state.xp);
  if (!(xp1 > xp0)) throw Error("tier xp");
  // 다음 날 이어서 5단계 칭호
  await page.evaluate(() => { KRPG.clock.advance ? KRPG.clock.advance(24 * 60) : 0; for (let i = 0; i < 4; i++) KRPG.emit("mysterySolved", {}); });
  const s = await page.evaluate(() => ({ st: KRPG.semester.state, t: KRPG.semester.titles() }));
  if (s.st.tier < 5 || !s.t.length) throw Error("title " + JSON.stringify(s));
  await page.evaluate(() => KRPG.semester.open());
  await page.waitForTimeout(700);
  await page.screenshot({ path: `${out}/semester.png` });
  if (errs.length) throw Error("errors: " + errs.join(" | "));
};
