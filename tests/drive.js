// 주말 드라이브: 면허 필요, 친구와 출발(반값), 표지판 맞음, 친구 버릇별 말, 안전 상황, 잘못 들면 15분, 우정 +4, 주 한 번
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.drive.v1"); localStorage.removeItem("kaist.license.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&driveany=1&mycold=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.drive && KRPG.license && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const a = await page.evaluate(() => {
    const id = KRPG.specials.list()[2].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t"); KRPG.wallet.earn(50000, "t");
    const no = KRPG.drive.start(id, "lake");
    KRPG.license.state.road = 0;
    // 버릇별 말: 또박또박은 늘 맞게, 다른 버릇도 표지판(ok)은 늘 있음
    const pl = [1, 2, 3, 4, 5, 6, 7].some(k => (KRPG.planner?.day?.(k) || []).some(x => x.ic === "🚙")); if (!pl) throw Error("planner");
    const st = KRPG.specials.list().map(s => KRPG.drive.style(s.id));
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.drive.open();
    return { id, no, st: [0, 1, 2].map(k => st.filter(x => x === k).length), w0: KRPG.wallet.balance(), p0: KRPG.bonds.score(id), t0: KRPG.clock.day * 1440 + KRPG.clock.minutes };
  });
  if (a.no !== null || a.st.some(n => n === 0)) throw Error("pre " + JSON.stringify(a));
  await click(`#drive button[data-mate="${a.id}"]`);
  await click('#drive button[data-dest="lake"]');
  await click("#drive button[data-go]");
  const r0 = await page.evaluate(() => JSON.parse(JSON.stringify(KRPG.drive.cur())));
  if (!r0 || r0.js.length !== 5 || r0.js.some(j => j.ok === j.other)) throw Error("start " + JSON.stringify(r0));
  await page.screenshot({ path: `${out}/drive.png` });
  let wrongOnce = true;
  for (let g = 0; g < 12; g++) {
    const s = await page.evaluate(() => { const r = KRPG.drive.cur(); if (!r) return null; return { i: r.i, safeQ: r.i === r.safeAt && r.safe === null, ok: r.js[r.i]?.ok, other: r.js[r.i]?.other }; });
    if (!s) break;
    if (s.safeQ) { await click('#drive button[data-safe="0"]'); continue; }
    if (wrongOnce) { wrongOnce = false; await click(`#drive button[data-dir="${s.other}"]`); continue; }
    await click(`#drive button[data-dir="${s.ok}"]`);
  }
  const b = await page.evaluate(id => ({ s: KRPG.drive.state, w: KRPG.wallet.balance(), p: KRPG.bonds.score(id), txt: document.querySelector("#drive").innerText, again: KRPG.drive.start(id, "gyeryong"), t: KRPG.clock.day * 1440 + KRPG.clock.minutes }), a.id);
  if (b.s.run || b.s.last.wrong !== 1 || b.s.last.safe !== 2 || a.w0 - b.w !== 12000 || b.p - a.p0 < 4 || b.again !== null || !b.txt.includes("대청호") || b.t - a.t0 < 130) throw Error("end " + JSON.stringify({ a, b }));
  const rm = await page.evaluate(id => KRPG.remarkHooks.map(h => { try { return h(id); } catch (e) { return null; } }).filter(Boolean).join("|"), a.id);
  if (!rm.includes("기름값")) throw Error("remark " + rm);
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
