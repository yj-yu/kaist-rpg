// 도룡 과학관 바닥 로봇(Lunar Lockout): slide, solve, make, 로봇 고르기, 떨어질 명령은 틀림, 처음부터, 친구 한 번(다음 명령), 가장 짧은 길로 두 판, 별 둘, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.botdock.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&botdockany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.botDock && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const bot = b => page.evaluate(b => { const g = document.querySelector(`#botdock g[data-bot="${b}"]`); if (!g) throw Error("no bot" + b); g.dispatchEvent(new MouseEvent("click", { bubbles: true })); }, b);
  const v = await page.evaluate(() => {
    const F = KRPG.botDock, bad = [], J = JSON.stringify;
    // 빨강 2(위 가운데), 도우미 22(아래 가운데): 아래로 굴리면 17에서 멈춤, 위로는 떨어짐
    if (J(F.slide([2, 22], 0, 2)) !== "[17,22]" || F.slide([2, 22], 0, 0) !== null || F.slide([2, 7], 0, 2) !== null) bad.push("slide");
    // 도우미가 17에 있으면 빨강이 아래로 한 번에 충전대(12)
    const s = F.solve([2, 17]); if (!s || s.d !== 1 || J(s.first) !== "[0,2]" || F.solve([2, 22]) !== null) bad.push("solve");
    const m = F.make("x1");
    if (!m || m[0].bots.length !== 4 || m[1].bots.length !== 5 || m[1].opt < 6 || m[1].opt > 8 || F.solve(m[1].bots, true, 12)) bad.push("make");
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__st = []; KRPG.on("botDock", e => __st.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.botDock.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#botdock button[data-mate="${a.id}"]`);
  await click('#botdock button[data-go="start"]');
  await bot(2);
  if (await page.evaluate(() => KRPG.botDock.cur().pick) !== 2) throw Error("sel");
  // 떨어질 명령 하나 찾아서 하기
  const fd = await page.evaluate(() => { const c = KRPG.botDock.cur(); for (let b = 0; b < c.bots.length; b++) for (let d = 0; d < 4; d++) if (!KRPG.botDock.slide(c.bots, b, d)) return [b, d]; });
  await bot(fd[0]); await click(`#botdock button[data-dir="${fd[1]}"]`);
  let r0 = await page.evaluate(() => ({ c: KRPG.botDock.cur(), say: document.querySelector("#botdock .say")?.textContent }));
  if (r0.c.miss !== 1 || r0.c.moves !== 0 || !/떨어질 뻔했다/.test(r0.say || "")) throw Error("fall " + JSON.stringify(r0));
  // 아무 명령 하나 하고 처음부터
  const ok = await page.evaluate(() => { const c = KRPG.botDock.cur(); for (let b = 0; b < c.bots.length; b++) for (let d = 0; d < 4; d++) { const t = KRPG.botDock.slide(c.bots, b, d); if (t && t[0] !== 12) return [b, d]; } });
  await bot(ok[0]); await click(`#botdock button[data-dir="${ok[1]}"]`);
  await click('#botdock button[data-go="reset"]');
  r0 = await page.evaluate(() => { const c = KRPG.botDock.cur(); return { m: c.moves, same: c.bots.join() === c.ps[0].bots.join() }; });
  if (r0.m !== 0 || !r0.same) throw Error("reset " + JSON.stringify(r0));
  await click('#botdock button[data-go="hint"]');
  const h = await page.evaluate(() => { const c = KRPG.botDock.cur(); return { m: c.moves, d: KRPG.botDock.solve(c.bots).d, opt: c.ps[0].opt, hb: !!document.querySelector('#botdock button[data-go="hint"]'), say: document.querySelector("#botdock .say")?.textContent, hinted: c.hinted }; });
  if (h.m !== 1 || h.d !== h.opt - 1 || h.hb || h.hinted !== 0 || !/한 번은 내가 명령했어/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  await page.screenshot({ path: `${out}/botdock.png` });
  for (let k = 0; k < 2; k++) {
    for (let guard = 0; guard < 20; guard++) {
      const s = await page.evaluate(k => { const c = KRPG.botDock.cur(); if (!c || c.i !== k) return null; return KRPG.botDock.solve(c.bots, false, 14).first; }, k);
      if (!s) break;
      if (k === 1 && guard === 2) await page.screenshot({ path: `${out}/botdock2.png` });
      await bot(s[0]); await click(`#botdock button[data-dir="${s[1]}"]`);
    }
  }
  const r = await page.evaluate(id => ({ ev: __st.slice(), cur: KRPG.botDock.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#botdock .say")?.textContent, st: KRPG.botDock.state }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 3 || r.st.stars !== 2) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
