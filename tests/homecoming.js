// 명절 귀성 버스: 예매 열림, 이른 차 자리가 빨리 줄어듦, 전날 타고 집 저녁 장면, 다음 날 18시 복귀와 반찬통
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.homecoming.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&homecomingany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.homecoming && KRPG.clock && KRPG.bag?.ITEMS, null, { timeout: 90000 });
  const a = await page.evaluate(() => {
    KRPG.closeCard?.(); document.querySelectorAll("dialog[open]").forEach(d => d.close());
    const H = KRPG.homecoming, x = H.next(), C = KRPG.clock;
    const before = { open: H.isOpen(), kind: x.kind, start: x.start, cal: C.calendar };
    C.advance((x.start - 14) * 1440 + 600 + 5 - C.minutes);
    const s0 = [0, 1, 2, 3].map(H.seats); C.advance(30); const s1 = [0, 1, 2, 3].map(H.seats);
    H.open();
    return { before, open: H.isOpen(), s0, s1, cal: C.calendar };
  });
  if (a.before.open || !a.open || !(a.s0[0] - a.s1[0] > a.s0[3] - a.s1[3])) throw Error(JSON.stringify(a));
  await page.click('#homecoming button[data-slot="0"]');
  const b = await page.evaluate(() => { const H = KRPG.homecoming, x = H.next(), C = KRPG.clock; const st = JSON.parse(JSON.stringify(H.state)); C.advance((x.start - 1) * 1440 + 8 * 60 + 10 - C.minutes); document.querySelectorAll("dialog[open]").forEach(d => d.close()); H.open(); return { st, again: H.buy(1) }; });
  if (b.st.stage !== "ticket" || b.st.slot !== 0 || b.again !== null) throw Error("buy " + JSON.stringify(b));
  await page.click('#homecoming button[data-ride="1"]');
  await page.click('#homecoming-ride button');
  for (let i = 0; i < 3; i++) await page.click(`#homecoming button[data-ask="${i}"][data-k="0"]`);
  await page.waitForSelector("#homecoming-done", { timeout: 8000 });
  await page.screenshot({ path: `${out}/homecoming.png` });
  const r = await page.evaluate(() => ({ st: KRPG.homecoming.state, h: KRPG.clock.hour, ban: KRPG.bag.state.inv.mom_banchan, cal: KRPG.clock.calendar }));
  if (r.st.n !== 1 || r.st.stage !== null || r.ban !== 3 || Math.floor(r.h) !== 18) throw Error("home " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, cal: r.cal };
};
