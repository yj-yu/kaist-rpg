// 터미널 안내 창구: table/ask/answer 순수(답 늘 있음, 손님 여섯 다 다름), 버스 단추로 고르기, 하나 틀리기, 일당
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.terminaldesk.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&terminaldeskany=1&mycold=0&abroad=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.terminalDesk && KRPG.wallet, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const T = KRPG.terminalDesk, bad = [];
    for (let s = 0; s < 40; s++) {
      const tb = T.table("s" + s), who = new Set();
      for (const c of T.CITIES) if (tb[c[0]].length !== 5 || tb[c[0]].some((b, i, a) => i && a[i - 1].t >= b.t)) bad.push(["tb", s, c[0]]);
      for (let i = 0; i < 6; i++) { const q = T.ask("s" + s, i); who.add(q.who); const a = T.answer(tb, q); if (a < 0) bad.push(["noans", s, i]); else { const b = tb[q.city][a]; if (b.t < q.after || (q.vip && !b.vip) || (q.max && b.fare > q.max) || (q.by && b.arr > q.by)) bad.push(["cond", s, i]); } }
      if (who.size !== 6) bad.push(["who", s]);
    }
    const tb = { seoul: [{ t: 600, vip: false, arr: 720, fare: 11000 }, { t: 630, vip: true, arr: 750, fare: 16000 }, { t: 700, vip: true, arr: 820, fare: 16000 }] };
    if (T.answer(tb, { city: "seoul", after: 610, vip: true }) !== 1 || T.answer(tb, { city: "seoul", after: 0, max: 12000 }) !== 0 || T.answer(tb, { city: "seoul", after: 640, by: 800 }) !== -1) bad.push("hand");
    return bad.slice(0, 5);
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const w0 = await page.evaluate(() => { window.__td = []; KRPG.on("terminalDesk", e => __td.push(e)); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.terminalDesk.open(); return KRPG.wallet.state?.won ?? KRPG.wallet.balance?.() ?? 0; });
  await click("#terminaldesk button[data-go]");
  for (let i = 0; i < 6; i++) {
    const j = await page.evaluate(() => { const T = KRPG.terminalDesk, c = T.cur(), q = T.ask(c.seed, c.i); return T.answer(T.table(c.seed), q); });
    const pickJ = i === 2 ? (j + 1) % 5 : j;
    if (i === 1) await page.screenshot({ path: `${out}/terminaldesk.png` });
    await click(`#terminaldesk button[data-bus="${pickJ}"]`);
  }
  const r = await page.evaluate(() => ({ ev: __td.slice(), cur: KRPG.terminalDesk.cur(), again: KRPG.terminalDesk.start(), won: KRPG.wallet.state?.won ?? KRPG.wallet.balance?.() ?? 0, say: document.querySelector("#terminaldesk .say")?.textContent }));
  if (r.ev.length !== 1 || r.ev[0].score !== 5 || r.ev[0].pay !== 30000 || r.ev[0].star || r.cur || r.again !== null) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, w0, won: r.won, say: r.say };
};
