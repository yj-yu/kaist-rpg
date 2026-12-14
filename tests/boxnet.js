// 상자 전개도 검수: fold(십자 전개도), fits(방향), 모든 전개도 6면, make(정답 하나, 붙어 보이는 오답), 오답 → 이유, 친구 오답 지움, 판 2 첫 번 → 별, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.boxnet.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&boxnetany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.boxNet && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const net = k => page.evaluate(k => document.querySelector(`#boxnet svg[data-net="${k}"]`).dispatchEvent(new MouseEvent("click", { bubbles: true })), k);
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const B = KRPG.boxNet, bad = [];
    const cross = { cells: [[1, 1], [1, 0], [0, 1], [2, 1], [3, 1], [1, 2]], sym: ["A", "T", "L", "R", "K", "D"] };
    if (!B.fits(cross, ["A", "T", "R"]) || B.fits(cross, ["A", "T", "L"]) || B.fits(cross, ["A", "K", "R"]) || !B.fits(cross, ["R", "T", "K"])) bad.push("fits");
    if (B.NETS.some(n => new Set(B.fold(n).map(x => x.join())).size !== 6)) bad.push("nets");
    for (let s = 0; s < 5; s++) { const rs = B.make("t" + s); if (!rs) { bad.push("mk" + s); continue; } rs.forEach(r => { if (r.opts.filter(o => r.views.every(w => B.fits(o, w))).length !== 1 || !r.views.every(w => B.fits(r.opts[r.ans], w))) bad.push("one" + s); }); }
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__bn = []; KRPG.on("boxNet", e => __bn.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.boxNet.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#boxnet button[data-mate="${a.id}"]`);
  await click('#boxnet button[data-go="start"]');
  await page.screenshot({ path: `${out}/boxnet.png` });
  // 판 1: 오답 하나 → 이유, 그다음 정답(별 없음)
  let ans = await page.evaluate(() => { const c = KRPG.boxNet.cur(); return c.rs[c.i].ans; });
  await net((ans + 1) % 4);
  const s1 = await page.evaluate(() => ({ t: KRPG.boxNet.cur().tries, say: document.querySelector("#boxnet .say")?.textContent || "" }));
  if (s1.t !== 1 || !/달라요|doesn't match/.test(s1.say)) throw Error("wrong " + JSON.stringify(s1));
  await net(ans);
  // 판 2: 친구가 오답 하나 지움, 첫 번 정답
  await click('#boxnet button[data-go="hint"]');
  const g = await page.evaluate(() => { const c = KRPG.boxNet.cur(); return { i: c.i, gone: c.gone.slice(), ans: c.rs[c.i].ans }; });
  if (g.i !== 1 || g.gone.length !== 1 || g.gone[0] === g.ans) throw Error("hint " + JSON.stringify(g));
  await page.screenshot({ path: `${out}/boxnet2.png` });
  await net(g.ans);
  const r = await page.evaluate(id => ({ ev: __bn.slice(), cur: KRPG.boxNet.cur(), p: KRPG.bonds.score(id), st: KRPG.boxNet.state, say: document.querySelector("#boxnet .say")?.textContent }), a.id);
  if (r.ev.length !== 1 || r.ev[0].stars !== 1 || r.ev[0].friend !== a.id || !r.ev[0].first || r.cur || r.p < a.p0 + 2 || r.st.earned !== 17500) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
