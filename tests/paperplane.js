// 풍동 종이비행기: 연락, 풍동 시험(바람 한 줄), 고쳐서 32m 던지기(+6), 가방
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.paperplane.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&abroad=0&popupcafe=0&paperplaneany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.paperPlane && KRPG.bonds && KRPG.specials?.list?.().length && KRPG.bag, null, { timeout: 90000 });
  const t = await page.evaluate(() => {
    KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close());
    KRPG.specials.state.met.windtunnel = 1; for (let i = 0; i < 80 && KRPG.bonds.level("windtunnel") < 2; i++) KRPG.bonds.add("windtunnel", 5);
    return { b0: KRPG.bonds.score("windtunnel"), best: KRPG.paperPlane.dist(2, 1, 1), worst: KRPG.paperPlane.dist(0, 0, 2) };
  });
  if (t.best !== 32 || t.worst >= 20) throw Error("dist " + JSON.stringify(t));
  await page.waitForFunction(() => KRPG.paperPlane.state.at >= 0, null, { timeout: 20000 });
  await page.evaluate(() => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.paperPlane.open(); });
  const click = async sel => { await page.waitForSelector(sel, { timeout: 15000 }); await page.evaluate(s => document.querySelector(s).click(), sel); };
  // 첫 시험: 기본(넓은, 클립 없음, 평평) → 코가 가볍다는 말
  await click("#paperplane-test");
  await page.waitForSelector("#paperplane-note", { timeout: 8000 });
  const n1 = await page.evaluate(() => document.getElementById("paperplane-note").textContent);
  if (!/코가 가벼/.test(n1)) throw Error("note " + n1);
  await click('#paperplane button[data-wing="2"]'); await click('#paperplane button[data-nose="1"]'); await click('#paperplane button[data-tail="1"]');
  await click("#paperplane-test");
  await page.waitForSelector("#paperplane-note", { timeout: 8000 });
  await page.screenshot({ path: `${out}/paperplane.png` });
  await click("#paperplane-fly");
  await page.waitForSelector("#paperplane-done", { timeout: 8000 });
  const r = await page.evaluate(() => ({ s: KRPG.paperPlane.state, b: KRPG.bonds.score("windtunnel"), bag: KRPG.bag.state.inv.plane_wind || 0, item: !!KRPG.bag.ITEMS.plane_wind, again: KRPG.paperPlane.fly(0, 0, 0) }));
  if (!r.s.done || r.s.m !== 32 || r.s.tests.length !== 2 || r.b - t.b0 !== 6 || r.bag !== 1 || !r.item || r.again !== null) throw Error("done " + JSON.stringify({ r, t }));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
