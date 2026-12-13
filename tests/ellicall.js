// 엘리 영상 통화: 시차 계산, 맞는 시각이면 전화 와서 낱말 퀴즈, 틀린 시각이면 자고 있었어
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.ellicall.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&elliany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.elliCall && KRPG.langEx && KRPG.clock?.calendar, null, { timeout: 90000 });
  const a = await page.evaluate(() => {
    document.querySelectorAll("dialog[open]").forEach(d => d.close());
    const E = KRPG.elliCall, fin = [E.fin(15, 1), E.fin(15, 7), E.fin(3, 1)];
    const c = E.offer(); const mon = KRPG.clock.calendar.month, lag = mon >= 4 && mon <= 10 ? 6 : 7;
    const w = E.WANTS[c.w][0], ss = E.slots(), good = ss.filter(s => { const f = E.fin(s, mon); return f >= w[0] && f < w[1]; });
    E.open();
    return { fin, ss, good, lag, w, btns: document.querySelectorAll("#ellicall button[data-slot]").length, txt: document.querySelector("#ellicall").innerText };
  });
  if (a.fin.join() !== "8,9,20" || a.ss.length !== 6 || a.good.length < 1 || a.btns !== 6 || !/늦어요/.test(a.txt)) throw Error("start " + JSON.stringify(a));
  // 맞는 시각 골라서 울리기
  const b = await page.evaluate(s => { document.querySelector(`#ellicall button[data-slot="${s}"]`).click(); const c = KRPG.elliCall.cur(); KRPG.elliCall.ring(); return { slot: c.slot, rang: KRPG.elliCall.cur()?.rang, q: KRPG.elliCall.quiz() }; }, a.good[0]);
  if (b.slot !== a.good[0] || !b.rang || !b.q || b.q[1].length !== 3) throw Error("ring " + JSON.stringify(b));
  await page.waitForFunction(() => { document.querySelectorAll("dialog[open]:not(#ellicall)").forEach(x => x.close()); return !!document.querySelector("#ellicall[open] button[data-ans]"); }, null, { timeout: 20000, polling: 400 });
  await page.screenshot({ path: `${out}/ellicall.png` });
  let evs = []; await page.exposeFunction("elEv", e => { evs.push(e); });
  const c = await page.evaluate(() => { KRPG.on("elliCall", e => window.elEv(e)); const c0 = KRPG.langEx.state.close || 0; document.querySelector('#ellicall button[data-ans="0"]').click(); return { d: (KRPG.langEx.state.close || 0) - c0, ok: KRPG.elliCall.state.ok }; });
  // 틀린 시각
  const d = await page.evaluate(() => { const E = KRPG.elliCall, c = E.offer(); const mon = KRPG.clock.calendar.month, w = E.WANTS[c.w][0]; const bad = E.slots().find(s => { const f = E.fin(s, mon); return !(f >= w[0] && f < w[1]); }); E.pick(bad); E.ring(); return { cur: E.cur(), n: E.state.n, ok: E.state.ok }; });
  await page.waitForTimeout(300);
  if (c.d !== 3 || c.ok !== 1 || d.cur || d.n !== 2 || d.ok !== 1 || evs.length !== 2 || !evs[0].ok || !evs[0].word || evs[1].ok) throw Error("answer " + JSON.stringify({ c, d, evs }));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
