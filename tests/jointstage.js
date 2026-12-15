// 동아리 합동 무대(최대 클리크): isClique, best, greedy 손해, verdict, 동아리 넣고 빼기, 끊긴 쌍 점검, 친구 한 번, 별 둘, 이벤트, 수고비, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.jointstage.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&jointstageany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.jointStage && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const T = KRPG.jointStage, bad = [];
    // 삼각형 0-1-2와 3이 0에만 붙음
    const P = { n: 4, adj: [0b1110, 0b0101, 0b0011, 0b0001] };
    if (!T.isClique(P, 0b0111) || T.isClique(P, 0b1011) || T.best(P).k !== 3 || T.verdict(P, 0b0011).small !== 2 || !T.verdict(P, 0b1010).gap) bad.push("tri");
    const m = T.make("x1"); if (!m) bad.push("null"); else m.forEach(p => { if (T.best(p).k !== p.opt || T.greedy(p) >= p.opt || !T.verdict(p, p.sol).ok) bad.push("make"); });
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__js = []; KRPG.on("jointStage", e => __js.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.jointStage.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#jointstage button[data-mate="${a.id}"]`);
  await click('#jointstage button[data-go="start"]');
  // 이어지지 않은 두 동아리를 고름
  const pair = await page.evaluate(() => { const P = KRPG.jointStage.cur().ps[0]; for (let a = 0; a < P.n; a++) for (let b = a + 1; b < P.n; b++) if (!(P.adj[a] >> b & 1)) return [a, b]; });
  await click(`#jointstage button[data-club="${pair[0]}"]`); await click(`#jointstage button[data-club="${pair[1]}"]`);
  await click('#jointstage button[data-go="check"]');
  const c1 = await page.evaluate(() => ({ miss: KRPG.jointStage.cur().miss, say: document.querySelector("#jointstage .say")?.textContent, red: document.querySelectorAll('#jointstage line[stroke="#ef4444"]').length }));
  if (c1.miss !== 1 || c1.red !== 1 || !/같이 무대에 서 본 적이 없어요/.test(c1.say || "")) throw Error("gap " + JSON.stringify(c1));
  await click('#jointstage button[data-go="hint"]');
  const h = await page.evaluate(() => { const c = KRPG.jointStage.cur(); return { hb: !!document.querySelector('#jointstage button[data-go="hint"]'), say: document.querySelector("#jointstage .say")?.textContent, hinted: c.hinted }; });
  if (h.hb || h.hinted !== 0 || !/작은 무리를 키워/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  await page.screenshot({ path: `${out}/jointstage.png` });
  await click('#jointstage button[data-go="reset"]');
  for (let g = 0; g < 2; g++) {
    const sol = await page.evaluate(() => { const c = KRPG.jointStage.cur(); return c.ps[c.i].sol; });
    for (let i = 0; i < 11; i++) if (sol >> i & 1) await click(`#jointstage button[data-club="${i}"]`);
    if (g === 1) await page.screenshot({ path: `${out}/jointstage2.png` });
    await click('#jointstage button[data-go="check"]');
  }
  const r = await page.evaluate(id => ({ ev: __js.slice(), cur: KRPG.jointStage.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#jointstage .say")?.textContent, st: KRPG.jointStage.state }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || e.pay !== 18000 || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 3 || r.st.earned !== 18000) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
