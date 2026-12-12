// 관평 로봇 회사 인턴: 지원, 면접, 출근 넷, 데모데이
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.intern.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&internany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.intern && KRPG.wallet && KRPG.bag, null, { timeout: 90000 });
  await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.intern.open(); });
  await page.evaluate(() => document.querySelector('#intern button[data-str="int"]').click());
  await page.waitForFunction(() => document.querySelector("#intern-applied"), null, { timeout: 5000 });
  // 면접: 좋은 답 둘, 부풀린 답 하나
  await page.evaluate(() => KRPG.intern.open());
  for (const a of [0, 1, 0]) await page.evaluate(a => document.querySelector(`#intern button[data-a="${a}"]`).click(), a);
  await page.waitForFunction(() => document.querySelector("#intern-pass"), null, { timeout: 5000 });
  const w0 = await page.evaluate(() => KRPG.wallet.balance());
  for (let i = 0; i < 4; i++) {
    await page.evaluate(i => { KRPG.intern.open(); document.querySelector(`#intern button[data-o="${i === 2 ? 2 : 1}"]`).click(); }, i);
    if (i === 0) await page.screenshot({ path: `${out}/intern.png` });
  }
  const mid = await page.evaluate(() => ({ s: KRPG.intern.state, w: KRPG.wallet.balance() }));
  if (mid.s.stage !== 3 || mid.s.trust !== 3 || mid.w - w0 !== 4 * 50000 + 3 * 20000) throw Error("shifts " + JSON.stringify(mid) + " w0 " + w0);
  await page.evaluate(() => { KRPG.intern.open(); document.querySelector('#intern button[data-order="0"]').click(); });
  await page.waitForFunction(() => document.querySelector("#intern-demo"), null, { timeout: 5000 });
  await page.screenshot({ path: `${out}/intern-demo.png` });
  const st = await page.evaluate(() => ({ s: KRPG.intern.state, again: KRPG.intern.apply("cha") }));
  if (st.s.stage !== 4 || !st.s.offer || st.again) throw Error("demo " + JSON.stringify(st));
  // 면접 떨어지면 일주일 뒤
  const f = await page.evaluate(() => { localStorage.removeItem("kaist.intern.v1"); const S = KRPG.intern.state; Object.assign(S, { stage: 0, retry: -1 }); KRPG.intern.apply("art"); return { r: KRPG.intern.interview([1, 2, 1]), s: { ...KRPG.intern.state } }; });
  if (f.r.ok || f.s.stage !== 0 || f.s.retry < 7) throw Error("fail path " + JSON.stringify(f));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
