// 대흥동 도서관 막대 셈(성냥개비 셈): truth, fixes(답 하나), make, 집기, 놓기, 더 못 옮김, 모자람, 틀림, 친구 한 번, 별 둘, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.stickmath.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&stickmathany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.stickMath && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const slot = (i, b) => page.evaluate(k => { const g = document.querySelector(`#stickmath g[data-slot="${k}"]`); if (!g) throw Error("no slot " + k); g.dispatchEvent(new MouseEvent("click", { bubbles: true })); }, `${i},${b}`);
  const v = await page.evaluate(() => {
    const M = KRPG.stickMath, bad = [], SEG = [0b0111111, 0b0000110, 0b1011011, 0b1001111, 0b1100110, 0b1101101, 0b1111101, 0b0000111, 0b1111111, 0b1101111];
    // 5+8=9 는 틀리고, 8의 가운데를 5 오른쪽 위로 옮기면 9+0=9 하나뿐
    const E = { d: [SEG[5], SEG[8], SEG[9]], op: 1, split: [1, 1, 1] };
    if (M.truth(E) || !M.truth({ ...E, d: [SEG[9], SEG[0], SEG[9]] }) || M.fixes(E, 1).size !== 1) bad.push("fix");
    const m = M.make("x1"); if (!m || m[0].k !== 1 || m[1].k !== 2 || M.truth(m[1].E) || M.fixes(m[1].E, 2).size !== 1 || !M.truth(m[1].A)) bad.push("make");
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__sm = []; KRPG.on("stickMath", e => __sm.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.stickMath.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#stickmath button[data-mate="${a.id}"]`);
  await click('#stickmath button[data-go="start"]');
  await click('#stickmath button[data-go="check"]');
  let s = await page.evaluate(() => ({ miss: KRPG.stickMath.cur().miss, say: document.querySelector("#stickmath .say")?.textContent }));
  if (s.miss || !/옮겨야 해요/.test(s.say || "")) throw Error("short " + JSON.stringify(s));
  // 틀리게 하나 옮기기: 정답과 다른 놓인 막대 -> 다른 빈 자리, 결과가 맞는 셈이 아니게
  const wrong = await page.evaluate(() => {
    const c = KRPG.stickMath.cur(), P = c.ps[0], E = P.E, n = E.d.length, sl = []; for (let i = 0; i < n; i++) for (let b = 0; b < 7; b++) sl.push([i, b]); sl.push([-1, 0]);
    const lit = ([i, b]) => i < 0 ? !!E.op : !!(E.d[i] >> b & 1);
    for (const f of sl) if (lit(f)) for (const t of sl) if (!lit(t)) { const F = { ...E, d: E.d.slice() }; const tg = ([i, b]) => { if (i < 0) F.op ^= 1; else F.d[i] ^= 1 << b; }; tg(f); tg(t); if (!KRPG.stickMath.truth(F)) return [f, t]; }
  });
  await slot(...wrong[0]);
  let b = await page.evaluate(() => KRPG.stickMath.cur().b);
  if (!b.held || b.held[0] !== wrong[0][0] || b.held[1] !== wrong[0][1]) throw Error("held " + JSON.stringify(b));
  await slot(...wrong[1]);
  b = await page.evaluate(() => KRPG.stickMath.cur().b);
  if (b.moved !== 1 || b.held) throw Error("moved " + JSON.stringify(b));
  await page.screenshot({ path: `${out}/stickmath.png` });
  await click('#stickmath button[data-go="check"]');
  s = await page.evaluate(() => ({ miss: KRPG.stickMath.cur().miss, moved: KRPG.stickMath.cur().b.moved, say: document.querySelector("#stickmath .say")?.textContent }));
  if (s.miss !== 1 || s.moved || !/고개를 젓는다/.test(s.say || "")) throw Error("wrong " + JSON.stringify(s));
  await click('#stickmath button[data-go="hint"]');
  const h = await page.evaluate(() => { const c = KRPG.stickMath.cur(); return { hb: !!document.querySelector('#stickmath button[data-go="hint"]'), moved: c.b.moved, ok: KRPG.stickMath.truth(c.b.E), say: document.querySelector("#stickmath .say")?.textContent }; });
  if (h.hb || h.moved !== 1 || !h.ok || !/내가 옮겼어/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  await click('#stickmath button[data-go="check"]');
  // 둘째 판: 정답과 다른 막대 둘을 옮김
  const mv = await page.evaluate(() => {
    const c = KRPG.stickMath.cur(), P = c.ps[1], n = P.E.d.length, sl = []; for (let i = 0; i < n; i++) for (let b = 0; b < 7; b++) sl.push([i, b]); sl.push([-1, 0]);
    const lit = (E, [i, b]) => i < 0 ? !!E.op : !!(E.d[i] >> b & 1);
    return { from: sl.filter(s => lit(P.E, s) && !lit(P.A, s)), to: sl.filter(s => !lit(P.E, s) && lit(P.A, s)) };
  });
  for (let k = 0; k < 2; k++) { await slot(...mv.from[k]); await slot(...mv.to[k]); }
  await page.screenshot({ path: `${out}/stickmath2.png` });
  await click('#stickmath button[data-go="check"]');
  const r = await page.evaluate(id => ({ ev: __sm.slice(), cur: KRPG.stickMath.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#stickmath .say")?.textContent }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 3) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
