// 도서관 자리 맡기: attrs/taken 순수, 내 자리 먼저 그다음 친구, 바라는 자리와 옆자리 점수, 우정, 이미 앉은 자리는 못 고름
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.seatsave.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&seatsaveany=1&mycold=0&abroad=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.seatSave && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => { const S = KRPG.seatSave, a = S.attrs; return { a0: a(0), a5: a(5), a23: a(23), a18: a(18), t: S.taken("x", 10), t2: S.taken("x", 10).join() === S.taken("x", 10).join() }; });
  if (!v.a0.window || !v.a0.outlet || !v.a5.outlet || !v.a23.quiet || !v.a18.door || v.a18.quiet || v.t.length !== 10 || new Set(v.t).size !== 10 || !v.t2) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__ss = []; KRPG.on("seatSave", e => __ss.push(e));
    const ids = KRPG.specials.list().slice(1, 4).map(s => s.id); for (const id of ids) { KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t"); }
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.seatSave.open();
    const c = KRPG.seatSave.cur(); return { ids, p0: ids.map(id => KRPG.bonds.score(id)), c };
  });
  if (!a.c || a.c.who.length < 2 || a.c.gone.length !== 6) throw Error("begin " + JSON.stringify(a));
  // 바라는 자리 중 빈 곳, 그리고 내 자리는 첫 친구 옆
  const plan = await page.evaluate(() => {
    const S = KRPG.seatSave, c = S.cur(), used = new Set(c.gone), out = [], at = S.attrs;
    const mates = c.who.slice(1), want = mates.map(id => { for (let i = 0; i < 24; i++) { const x = at(i); if (used.has(i)) continue; if (c.need[id] === "quiet" ? x.quiet : x[c.need[id]]) { used.add(i); return i; } } return null; });
    const f = want[0], cand = [f - 1, f + 1, f - 6, f + 6].filter(i => i >= 0 && i < 24 && !used.has(i) && Math.abs((i % 6) - (f % 6)) <= 1);
    return { me: cand[0], want };
  });
  await page.screenshot({ path: `${out}/seatsave.png` });
  await click(`#seatsave button[data-seat="${plan.me}"]`);
  if (!(await page.evaluate(g => document.querySelector(`#seatsave button[data-seat="${g}"]`).disabled, a.c.gone[0]))) throw Error("gone not disabled");
  for (const s of plan.want) await click(`#seatsave button[data-seat="${s}"]`);
  const b = await page.evaluate(ids => ({ s: KRPG.seatSave.state, ev: __ss.slice(), p: ids.map(id => KRPG.bonds.score(id)), txt: document.querySelector("#seatsave").innerText }), a.ids);
  const n = a.c.who.length - 1;
  if (b.s.cur || b.s.last.met !== n || b.s.last.near < 1 || b.ev.length !== 1 || !b.ev[0].first || !b.txt.includes("다 맡았다") || b.p.some((x, i) => a.c.who.includes(a.ids[i]) && x - a.p0[i] < 2)) throw Error("end " + JSON.stringify({ plan, b, n }));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
