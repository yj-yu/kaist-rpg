// 라인 밸런싱 실습: opt(정확 DP)와 greedy, 앞 작업 제한, 사이클 타임 넘으면 못 넣음, 친구 무르기, 판 1은 흔한 방법(별 없음), 판 2~3은 최소 순서, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.linebalance.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&linebalanceany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.lineBalance && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); if (b.disabled) throw Error("disabled " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const B = KRPG.lineBalance, bad = [];
    // 사슬 셋 [5,5,5], C=10 이면 자리 둘
    if (B.opt([5, 5, 5], [[], [0], [1]], 10) !== 2 || B.opt([6, 6, 6], [[], [], []], 10) !== 3) bad.push("opt");
    if (JSON.stringify(B.avail([[], [0], [0, 1]], 1)) !== "[1]") bad.push("avail");
    for (let s = 0; s < 5; s++) for (let p = 0; p < 3; p++) { const z = B.make("t" + s, p); if (!z || z.best < 3 || Math.max(...z.times) > z.C) bad.push("mk" + s + p); }
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__lbl = []; KRPG.on("lineBalance", e => __lbl.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.lineBalance.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#linebalance button[data-mate="${a.id}"]`);
  await click('#linebalance button[data-go="start"]');
  // 앞 작업이 안 끝난 작업은 못 넣음
  const blocked = await page.evaluate(() => { const b = document.querySelector('#linebalance button[data-task="7"]'); return b.disabled; });
  if (!blocked) throw Error("pre");
  // 무르기 확인: 첫 작업 넣고 무르기
  const first = await page.evaluate(() => { const B = KRPG.lineBalance, c = B.cur(); return B.avail(B.PRODUCTS[c.rounds[0].p][1].map(x => x[1]), 0)[0]; });
  await click(`#linebalance button[data-task="${first}"]`);
  await click('#linebalance button[data-undo="1"]');
  const u = await page.evaluate(() => ({ done: KRPG.lineBalance.cur().done, btn: !!document.querySelector('#linebalance button[data-undo]') }));
  if (u.done !== 0 || u.btn) throw Error("undo " + JSON.stringify(u));
  const plan = (k) => page.evaluate(k => {
    const B = KRPG.lineBalance, c = B.cur(), z = c.rounds[c.i], pre = B.PRODUCTS[z.p][1].map(x => x[1]), n = z.times.length;
    if (k === "greedy") { const seq = []; let done = 0, used = 0; while (done !== (1 << n) - 1) { const av = B.avail(pre, done), fit = av.filter(t => used + z.times[t] <= z.C); if (!fit.length) { seq.push(-1); used = 0; continue; } const t = fit.sort((a, b) => z.times[b] - z.times[a] || a - b)[0]; seq.push(t); used += z.times[t]; done |= 1 << t; } return seq; }
    const dp = new Array(1 << n).fill(null), par = new Array(1 << n).fill(null); dp[0] = [1, 0];
    for (let m = 0; m < (1 << n); m++) { const s = dp[m]; if (!s) continue; for (const t of B.avail(pre, m)) { const nx = s[1] + z.times[t] <= z.C ? [s[0], s[1] + z.times[t]] : [s[0] + 1, z.times[t]], kk = m | (1 << t), o = dp[kk]; if (!o || nx[0] < o[0] || (nx[0] === o[0] && nx[1] < o[1])) { dp[kk] = nx; par[kk] = [m, t]; } } }
    const order = []; let m = (1 << n) - 1; while (m) { const [pm, t] = par[m]; order.unshift(t); m = pm; }
    const seq = []; let used = 0; for (const t of order) { if (used + z.times[t] > z.C) { seq.push(-1); used = 0; } seq.push(t); used += z.times[t]; } return seq;
  }, k);
  for (let r = 0; r < 3; r++) {
    const seq = await plan(r === 0 ? "greedy" : "opt");
    for (const t of seq) { if (t < 0) await click('#linebalance button[data-go="next"]'); else await click(`#linebalance button[data-task="${t}"]`); }
    if (r === 0) await page.screenshot({ path: `${out}/linebalance.png` });
  }
  const r = await page.evaluate(id => ({ ev: __lbl.slice(), cur: KRPG.lineBalance.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#linebalance .say")?.textContent }), a.id);
  if (r.ev.length !== 1 || r.ev[0].stars !== 2 || r.ev[0].friend !== a.id || !r.ev[0].first || r.cur || r.p < a.p0 + 2) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
