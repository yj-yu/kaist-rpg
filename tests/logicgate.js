// 논리 회로 실습: table, make(답 하나), 회로 1은 틀린 전원 한 번 뒤 정답(별 하나), 회로 2는 친구 게이트 + 정답 첫 번(별 하나), 회로 3은 네 번 틀려 넘어감(별 0), 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.logicgate.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&logicgateany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.logicGate && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const G = KRPG.logicGate, bad = [];
    if (G.table(G.SKEL[0], ["AND", "AND", "AND"]).join("") !== "00000001") bad.push("and");
    if (G.table(G.SKEL[0], ["XOR", "XOR", "XOR"]).join("") !== "01011010") bad.push("xor"); // (A^B)^(B^C) = A^C
    for (let s = 0; s < 10; s++) G.make("t" + s).forEach(q => { let n = 0; for (const a of G.GATES) for (const b of G.GATES) for (const c of G.GATES) if (G.table(G.SKEL[q.sk], [a, b, c]).join("") === q.target.join("")) n++; if (n !== 1) bad.push("u" + s); });
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__lg = []; KRPG.on("logicGate", e => __lg.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.logicGate.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#logicgate button[data-mate="${a.id}"]`);
  await click('#logicgate button[data-go="start"]');
  const setTo = async () => {
    const st = await page.evaluate(() => { const c = KRPG.logicGate.cur(); return { gs: c.gs, ans: c.cs[c.i].ans }; });
    const G = ["AND", "OR", "XOR", "NAND", "NOR"];
    for (let k = 0; k < 3; k++) { let n = (G.indexOf(st.ans[k]) - G.indexOf(st.gs[k]) + 5) % 5; while (n--) await click(`#logicgate button[data-gate="${k}"]`); }
  };
  // 회로 1: 일부러 틀린 채 켜기
  const isAns = await page.evaluate(() => { const c = KRPG.logicGate.cur(); return c.gs.join() === c.cs[0].ans.join(); });
  if (isAns) await click('#logicgate button[data-gate="0"]');
  await click('#logicgate button[data-go="power"]');
  const s1 = await page.evaluate(() => ({ t: KRPG.logicGate.cur().tests, say: document.querySelector("#logicgate .say")?.textContent || "" }));
  if (s1.t !== 1 || !/줄이 달라요|rows differ/.test(s1.say)) throw Error("miss " + JSON.stringify(s1));
  await setTo(); await click('#logicgate button[data-go="power"]');
  await click('#logicgate button[data-go="hint"]');
  if (!(await page.evaluate(() => KRPG.logicGate.cur().fixed.some(Boolean)))) throw Error("hint");
  await setTo();
  await page.screenshot({ path: `${out}/logicgate.png` });
  await click('#logicgate button[data-go="power"]');
  // 회로 3: 네 번 틀림
  for (let k = 0; k < 4; k++) {
    const ok = await page.evaluate(() => { const c = KRPG.logicGate.cur(); return c && c.gs.join() === c.cs[c.i].ans.join(); });
    if (ok) await click('#logicgate button[data-gate="0"]');
    await click('#logicgate button[data-go="power"]');
  }
  const r = await page.evaluate(id => ({ ev: __lg.slice(), cur: KRPG.logicGate.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#logicgate .say")?.textContent }), a.id);
  if (r.ev.length !== 1 || r.ev[0].stars !== 2 || r.ev[0].friend !== a.id || !r.ev[0].first || r.cur || r.p < a.p0 + 2) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
