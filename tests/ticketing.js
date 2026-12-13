// 티켓팅: 부탁, 좌석판(나간 자리 누르면 안내), 붙은 두 자리 잡기, 공연장 버스 도착, 앙코르 최애곡
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.ticketing.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&ticketany=1&tixspeed=600000", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.ticketing && KRPG.bonds && KRPG.titles && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  let evs = []; await page.exposeFunction("txEv", e => { evs.push(e); });
  await page.evaluate(() => KRPG.on("ticketing", e => window.txEv(e)));
  for (let round = 0; round < 3; round++) {
    const a = await page.evaluate(() => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); const id = KRPG.specials.list()[0].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 40, "t"); KRPG.ticketing.state.cur = null; const c = KRPG.ticketing.ask(id); KRPG.ticketing.open(); document.querySelector("#ticketing button[data-start]").click(); return { id, c: JSON.parse(JSON.stringify(c)) }; });
    const dbg = await page.evaluate(() => ({ open: document.querySelector("#ticketing")?.open, html: document.querySelector("#ticketing")?.innerText.slice(0, 300), g: !!KRPG.ticketing.grid(), cur: KRPG.ticketing.state.cur })); if (!dbg.g) throw Error("dbg " + JSON.stringify(dbg));
    await page.waitForSelector("#ticketing[open] .seats button");
    if (round === 0) await page.screenshot({ path: `${out}/ticketing.png` });
    const r = await page.evaluate(round => {
      const G = KRPG.ticketing.grid(); let taken = null, pair = null;
      G.forEach((row, r) => row.forEach((v, k) => { if (v && !taken) taken = [r, k]; if (!v && row[k + 1] === 0 && !pair) pair = [r, k]; }));
      const q = (r, k) => document.querySelector(`#ticketing .seats button[data-r="${r}"][data-c="${k}"]`);
      let msg = ""; if (taken) { q(...taken).click(); msg = document.querySelector("#ticketing").innerText; }
      q(pair[0], pair[1]).click(); q(pair[0], pair[1] + 1).click();
      return { msg, pair, cur: JSON.parse(JSON.stringify(KRPG.ticketing.state.cur)), t: document.querySelector("#ticketing").innerText };
    }, round);
    if ((r.msg && !/이미 선택된 좌석/.test(r.msg)) || r.cur?.step !== "show" || r.cur.row !== r.pair[0] || !/잡았다/.test(r.t)) throw Error("seats " + round + JSON.stringify(r));
    if (round < 2) continue;
    const s = await page.evaluate(() => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.emit("busRide", { from: "kaist", to: "doryong-sinseong", mode: "bus" }); return KRPG.ticketing.state.cur.fav; });
    await page.waitForFunction(() => { document.querySelectorAll("dialog[open]:not(#ticketing)").forEach(d => d.close()); return document.querySelector("#ticketing[open] button[data-song]"); }, null, { timeout: 20000 });
    const e = await page.evaluate(f => { document.querySelector(`#ticketing button[data-song="${f}"]`).click(); return { t: document.querySelector("#ticketing").innerText, st: KRPG.ticketing.state, ti: KRPG.titles.count("tixWin") }; }, s);
    if (!/이거라고/.test(e.t) || e.st.cur || e.st.won !== 3 || e.ti !== 3) throw Error("show " + JSON.stringify(e));
  }
  await page.waitForTimeout(300);
  if (evs.filter(e => e.step === "win").length !== 3 || !evs.some(e => e.step === "show" && e.fav)) throw Error("evs " + JSON.stringify(evs));
  // 시간 초과는 놓침
  const f = await page.evaluate(async () => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.ticketing.state.cur = null; KRPG.ticketing.ask(KRPG.specials.list()[0].id); KRPG.ticketing.open(); KRPG.ticketing.start(); KRPG.ticketing.finish(false); return { cur: KRPG.ticketing.state.cur, t: document.querySelector("#ticketing").innerText }; });
  if (f.cur || !/놓쳤다/.test(f.t)) throw Error("lose " + JSON.stringify(f));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
