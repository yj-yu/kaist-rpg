// 궁리실험관 산호 수조(아쿠아리움): span, water, valid, solve, make, 칸 누르기(그 줄까지 채움, 다시 누르면 한 줄 뺌), 빈 판, 틀림, 친구 한 번, 별 둘, 수고비, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.coraltank.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&coraltankany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.coralTank && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const sq = p => page.evaluate(p => { const g = document.querySelector(`#coraltank g[data-sq="${p}"]`); if (!g) throw Error("no sq" + p); g.dispatchEvent(new MouseEvent("click", { bubbles: true })); }, p);
  const v = await page.evaluate(() => {
    const F = KRPG.coralTank, bad = [];
    // 2x2: 세로 수조 둘, 왼쪽 아래 한 칸과 오른쪽 가득
    if (F.span(2, [0, 1, 0, 1], 0).join() !== "0,1" || F.water(2, [0, 1, 0, 1], [1, 0]).join() !== "0,1,1,1") bad.push("water");
    const P = { n: 2, tank: [0, 1, 0, 1], row: [1, 2], col: [1, 2] };
    if (!F.valid(P, [1, 0]) || F.valid(P, [0, 1])) bad.push("valid");
    // 한 칸 수조 넷에 줄마다 1이면 대각선 둘
    if (F.solve(P).cnt !== 1 || F.solve(P).first.join() !== "1,0" || F.solve({ n: 2, tank: [0, 1, 2, 3], row: [1, 1], col: [1, 1] }).cnt !== 2) bad.push("solve");
    const m = F.make("x1"); if (!m || m[0].n !== 6 || m[1].n !== 7 || F.solve(m[1]).cnt !== 1 || !F.valid(m[1], m[1].sol)) bad.push("make");
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__st = []; KRPG.on("coralTank", e => __st.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.coralTank.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#coraltank button[data-mate="${a.id}"]`);
  await click('#coraltank button[data-go="start"]');
  await click('#coraltank button[data-go="check"]');
  let r0 = await page.evaluate(() => ({ miss: KRPG.coralTank.cur().miss, say: document.querySelector("#coraltank .say")?.textContent }));
  if (r0.miss || !/하나도 안 채웠어요/.test(r0.say || "")) throw Error("blank " + JSON.stringify(r0));
  // 아래 끝이 아닌 칸 하나를 골라: 누르면 그 줄까지, 다시 누르면 한 줄 빠짐
  const t = await page.evaluate(() => { const c = KRPG.coralTank.cur(), P = c.ps[0], n = P.n; for (let p = 0; p < n * n; p++) { const tk = P.tank[p], sp = KRPG.coralTank.span(n, P.tank, tk), y = (p / n) | 0; if (y < sp[1] && P.sol[tk] !== y) return { f: p, y, tk, w: p }; } return null; });
  await sq(t.f); let s1 = await page.evaluate(t => KRPG.coralTank.cur().g[t.tk], t);
  await sq(t.f); let s2 = await page.evaluate(t => KRPG.coralTank.cur().g[t.tk], t);
  if (s1 !== t.y || s2 !== t.y + 1) throw Error("pour " + [s1, s2, t.y]);
  await sq(t.f);
  await click('#coraltank button[data-go="check"]');
  r0 = await page.evaluate(() => ({ miss: KRPG.coralTank.cur().miss, say: document.querySelector("#coraltank .say")?.textContent }));
  if (r0.miss !== 1 || !/빨간불이다/.test(r0.say || "")) throw Error("wrong " + JSON.stringify(r0));
  await click('#coraltank button[data-go="hint"]');
  const h = await page.evaluate(() => { const c = KRPG.coralTank.cur(); return { hb: !!document.querySelector('#coraltank button[data-go="hint"]'), say: document.querySelector("#coraltank .say")?.textContent, hinted: c.hinted }; });
  if (h.hb || h.hinted !== 0 || !/내가 맞췄어/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  await page.screenshot({ path: `${out}/coraltank.png` });
  for (let k = 0; k < 2; k++) {
    for (let guard = 0; guard < 300; guard++) {
      const p = await page.evaluate(() => { const c = KRPG.coralTank.cur(), P = c.ps[c.i], n = P.n; for (let tk = 0; tk < c.g.length; tk++) { if (c.g[tk] === P.sol[tk]) continue; const sp = KRPG.coralTank.span(n, P.tank, tk), want = P.sol[tk]; const y = want <= sp[1] ? want : (c.g[tk] <= sp[1] ? c.g[tk] : -1); if (y < 0) continue; for (let p = 0; p < n * n; p++) if (P.tank[p] === tk && ((p / n) | 0) === y) return p; } return -1; });
      if (p < 0) break;
      await sq(p);
    }
    if (k === 1) await page.screenshot({ path: `${out}/coraltank2.png` });
    await click('#coraltank button[data-go="check"]');
  }
  const r = await page.evaluate(id => ({ ev: __st.slice(), cur: KRPG.coralTank.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#coraltank .say")?.textContent, st: KRPG.coralTank.state }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || e.pay !== 18000 || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 3 || r.st.earned !== 18000) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
