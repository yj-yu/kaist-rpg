// 택배 상차: stack, cost(옮김), 깨지는 상자 위 금지, 무거운 상자 규칙, make(욕심 손해), 친구가 한 상자, 되돌리기, 가장 좋은 답 → 별 둘, 일당, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.truckload.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&truckloadany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.truckLoad && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const T = KRPG.truckLoad, bad = [];
    const P = { b: [{ s: 1, k: "n" }, { s: 3, k: "n" }, { s: 2, k: "n" }, { s: 4, k: "n" }, { s: 1, k: "n" }, { s: 1, k: "n" }, { s: 1, k: "n" }, { s: 1, k: "n" }] };
    if (T.cost(P, [0, 0, 1, 1, 2, 2, 2, 1]) !== 2) bad.push("cost"); // 0칸 1 위 3, 1칸 2 위 4
    if (T.cost(P, [2, 0, 1, 0, 0, 1, 2, 2]) !== 1) bad.push("cost2"); // 0칸 3,4,1 → 4가 3 위: 하나
    for (let s = 0; s < 4; s++) { const Q = T.make("t" + s); if (!Q || T.greedy(Q).cost <= Q.best || T.best(Q).cost !== Q.best) bad.push("mk" + s); }
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__tl = []; KRPG.on("truckLoad", e => __tl.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.truckLoad.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#truckload button[data-mate="${a.id}"]`);
  await click('#truckload button[data-go="start"]');
  // 깨지는 상자 위, 무거운 상자 규칙
  const rule = await page.evaluate(() => { const T = KRPG.truckLoad, P = { b: [{ s: 1, k: "f" }, { s: 1, k: "n" }, { s: 1, k: "h" }, { s: 1, k: "h" }] }; return [T.canPut(P, T.stack(P, [0]), 0, 1), T.canPut(P, T.stack(P, [1, 1]), 1, 2), T.canPut(P, T.stack(P, [0, 1, 2]), 2, 3), T.canPut(P, T.stack(P, [0, 1]), 2, 2)]; });
  if (rule.join() !== "false,false,true,true") throw Error("rule " + rule);
  await click('#truckload button[data-go="hint"]');
  const first = await page.evaluate(() => KRPG.truckLoad.cur().a.length);
  if (first !== 1) throw Error("hint " + first);
  if (await page.evaluate(() => KRPG.truckLoad.undo())) throw Error("undo friend box");
  // 아무 데나 하나 넣었다 되돌리기
  await page.evaluate(() => { const b = [...document.querySelectorAll("#truckload button[data-col]")].find(x => !x.disabled); b.click(); });
  await click('#truckload button[data-go="undo"]');
  // 남은 상자를 가장 좋은 답대로
  const plan = await page.evaluate(() => { const T = KRPG.truckLoad, c = T.cur(); return { len: c.a.length }; });
  if (plan.len !== 1) throw Error("undo " + JSON.stringify(plan));
  for (let k = 1; k < 8; k++) {
    const col = await page.evaluate(() => { const T = KRPG.truckLoad, c = T.cur(); /* 지금 상태에서 가장 좋은 이어가기 */ let bestW = null, bc = Infinity; const go = (a) => { if (a.length === 8) return T.cost(c.P, a); let m = Infinity; for (let w = 0; w < 3; w++) { const s = T.stack(c.P, a); const top = s[w].length ? c.P.b[s[w][s[w].length - 1]] : null; if (s[w].length >= 3 || (top && top.k === "f") || (c.P.b[a.length].k === "h" && top && top.k !== "h")) continue; a.push(w); m = Math.min(m, go(a)); a.pop(); } return m; }; for (let w = 0; w < 3; w++) { const a = c.a.slice(); const s = T.stack(c.P, a); const top = s[w].length ? c.P.b[s[w][s[w].length - 1]] : null; if (s[w].length >= 3 || (top && top.k === "f") || (c.P.b[a.length].k === "h" && top && top.k !== "h")) continue; a.push(w); const x = go(a); if (x < bc) { bc = x; bestW = w; } } return bestW; });
    await click(`#truckload button[data-col="${col}"]`);
  }
  await page.screenshot({ path: `${out}/truckload.png` });
  await click('#truckload button[data-go="done"]');
  const r = await page.evaluate(id => ({ ev: __tl.slice(), cur: KRPG.truckLoad.cur(), p: KRPG.bonds.score(id), st: KRPG.truckLoad.state, say: document.querySelector("#truckload .say")?.textContent }), a.id);
  if (r.ev.length !== 1 || r.ev[0].stars !== 2 || r.ev[0].friend !== a.id || !r.ev[0].first || r.cur || r.p < a.p0 + 3 || r.st.earned !== 21000) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
