// 마감 직전 인쇄: 줄과 걸림은 날마다, 도서관 줄 시간, 기숙사 걸림 고치기(틀리면 4분), 사무실 부탁, 10시 마감 판정, 하루 한 번
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.printrush.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&printrushany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.printRush && KRPG.buildings?.length > 50, null, { timeout: 90000 });
  // 1) 도서관: 줄 n명 x 3분, 제때 제출
  const a = await page.evaluate(() => {
    const R = KRPG.printRush; KRPG.clock.setTime(8, 30); document.querySelectorAll("dialog[open]").forEach(d => d.close());
    R.start(); const q = R.queueOf(R.state.cur.day), m0 = Math.floor(KRPG.clock.minutes) % 1440;
    R.at("library"); const m1 = Math.floor(KRPG.clock.minutes) % 1440;
    const r = R.submit(); return { q, dm: m1 - m0, r, again: R.start(), hall: !!R.hall(), lib: !!R.spot("library"), dorm: R.spot("dorm")?.b?.n, office: !!R.spot("office") };
  });
  if (a.dm !== a.q * 3 || !a.r || a.r.late || a.again !== null || !a.hall || !a.lib || !/관$/.test(a.dorm || "") || !a.office) throw Error("library " + JSON.stringify(a));
  // 2) 기숙사: 걸리는 날을 찾아 창으로 고치기(한 번 틀리고)
  const b = await page.evaluate(() => {
    const R = KRPG.printRush; let k = 0; while (R.jamOf(KRPG.clock.day + k) < 0 || k === 0) k++;
    KRPG.clock.advance(1440 * k); KRPG.clock.setTime(8, 0);
    R.start(); const r = R.at("dorm"); R.open(); return { jam: r.jam, right: R.FIX[r.jam][1] };
  });
  const wrong = [0, 1, 2, 3, 4, 5].filter(i => !b.right.includes(i)).slice(0, 3);
  for (const i of wrong) await page.evaluate(i => document.querySelector(`#printrush button[data-step="${i}"]`).click(), i);
  for (const i of b.right) await page.evaluate(i => document.querySelector(`#printrush button[data-step="${i}"]`).click(), i);
  await page.screenshot({ path: `${out}/printrush.png` });
  const c = await page.evaluate(() => ({ st: KRPG.printRush.state.cur, txt: document.querySelector("#printrush").innerText }));
  if (c.st?.step !== "submit" || c.st.where !== "dorm" || c.st.min !== 7 || !/종이가 나오기/.test(c.txt)) throw Error("dorm " + JSON.stringify(c));
  // 늦게 내기
  const d = await page.evaluate(() => { KRPG.clock.setTime(10, 20); let ev = null; KRPG.on("printRush", e => { if (e.step === "done") ev = e; }); const r = KRPG.printRush.submit(); return { r, ev, onTime: KRPG.printRush.state.onTime }; });
  if (!d.r.late || !d.ev?.late || d.onTime !== 1) throw Error("late " + JSON.stringify(d));
  // 3) 사무실: 공손히 2분, 몰래 8분
  const e = await page.evaluate(() => {
    const R = KRPG.printRush; KRPG.clock.advance(1440); KRPG.clock.setTime(8, 0); R.start(); R.at("office");
    const m0 = Math.floor(KRPG.clock.minutes) % 1440; R.ask(true); const p = Math.floor(KRPG.clock.minutes) % 1440 - m0; R.submit();
    KRPG.clock.advance(1440); KRPG.clock.setTime(8, 0); R.start(); R.at("office");
    const m1 = Math.floor(KRPG.clock.minutes) % 1440; R.ask(false); const q = Math.floor(KRPG.clock.minutes) % 1440 - m1;
    return { p, q, n: R.state.n };
  });
  if (e.p !== 2 || e.q !== 8 || e.n !== 3) throw Error("office " + JSON.stringify(e));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
