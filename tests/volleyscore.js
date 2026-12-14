// 동네 배구 기록원: next/server 규칙(받은 팀이 이기면 한 칸), 귀띔, 틀린 답도 이어짐, 7개 이상이면 이온 음료
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.volleyscore.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&volleyscoreany=1&mycold=0&abroad=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.volleyScore && KRPG.volunteer && KRPG.bag?.ITEMS?.sport_drink && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const N = KRPG.volleyScore, bad = [], lu = [[1, 2, 3, 4, 5, 6], [11, 12, 13, 14, 15, 16]];
    let st = { serve: 0, rot: [0, 0], score: [0, 0] };
    st = N.next(st, 0); if (N.server(st, lu) !== 1 || st.score[0] !== 1) bad.push("keep");
    st = N.next(st, 1); if (N.server(st, lu) !== 12 || st.rot[1] !== 1) bad.push("sideout");
    st = N.next(st, 0); if (N.server(st, lu) !== 2) bad.push("back");
    for (let i = 0; i < 6; i++) st = N.next(N.next(st, 1), 0);
    if (st.rot[0] !== 1 + 6 - 6 || st.rot[1] !== 1) bad.push("wrap " + JSON.stringify(st.rot));
    for (let i = 0; i < 60; i++) { const m = N.make("t" + i); if (m.wins.length !== 8 || new Set(m.lineup[0].concat(m.lineup[1])).size < 6 || m.lineup[0].length !== 6) bad.push("m" + i); }
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__vs = []; KRPG.on("volleyScore", e => __vs.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.volleyScore.open();
    return { id, p0: KRPG.bonds.score(id), h0: KRPG.volunteer.state?.hours ?? 0 };
  });
  await click(`#volleyscore button[data-mate="${a.id}"]`);
  await click("#volleyscore button[data-go]");
  // 귀띔은 정답과 같아야
  const hint = await page.evaluate(() => { const N = KRPG.volleyScore, c = N.cur(); const want = N.server(N.next(c.st, c.wins[c.i]), c.lineup); return { want, hints: c.hints }; });
  if (hint.hints !== 2) throw Error("hints " + JSON.stringify(hint));
  await click("#volleyscore button[data-hint]");
  if (!(await page.evaluate(w => document.querySelector("#volleyscore").textContent.includes(w + ""), hint.want))) throw Error("hint text");
  await page.screenshot({ path: `${out}/volleyscore.png` });
  // 첫 랠리는 일부러 틀리고, 나머지는 맞힌다
  for (let k = 0; k < 8; k++) {
    const w = await page.evaluate(() => { const N = KRPG.volleyScore, c = N.cur(); return N.server(N.next(c.st, c.wins[c.i]), c.lineup); });
    const n = k === 0 ? await page.evaluate(w => { const c = KRPG.volleyScore.cur(); return c.lineup[0].concat(c.lineup[1]).find(x => x !== w); }, w) : w;
    await click(`#volleyscore button[data-num="${n}"]`);
  }
  const r = await page.evaluate(id => { const N = KRPG.volleyScore; return { s: N.state, ev: __vs.slice(), p: KRPG.bonds.score(id), drink: KRPG.bag.state.inv.sport_drink, again: N.start(null), txt: document.querySelector("#volleyscore").textContent }; }, a.id);
  if (r.ev.length !== 1 || !r.ev[0].first || r.ev[0].friend !== a.id || r.ev[0].right !== 7 || r.drink !== 1 || r.s.of !== 8 || r.s.perfect !== 0 || r.p < a.p0 + 1 || r.again !== null || r.s.cur) throw Error("end " + JSON.stringify({ a, r }));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, last: r.s.last };
};
