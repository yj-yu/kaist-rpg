// 시내 과외: 제안 수락, 아이 동네 버스 도착으로 수업 창, 오답 원인 짚기, 수업료, 여덟 번 뒤 중간고사 점수와 칭호
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.hometutor.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&hometutorany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.homeTutor && KRPG.wallet && KRPG.titles, null, { timeout: 90000 });
  const a = await page.evaluate(() => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); const o = KRPG.homeTutor.offer(); KRPG.homeTutor.open(); const txt = document.querySelector("#hometutor").innerText; document.querySelector("#hometutor button[data-accept]").click(); return { o, txt, cur: KRPG.homeTutor.state.cur }; });
  if (!a.o?.hood || !/중2/.test(a.txt) || !a.cur || a.cur.hood !== a.o.hood) throw Error("offer " + JSON.stringify(a));
  let evs = []; await page.exposeFunction("htEv", e => { evs.push(e); });
  await page.evaluate(() => KRPG.on("homeTutor", e => window.htEv(e)));
  for (let i = 0; i < 8; i++) {
    await page.evaluate(h => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.homeTutor.state.cur.seen = -5; KRPG.emit("busRide", { from: "kaist", to: h, mode: "bus" }); }, a.o.hood);
    await page.waitForFunction(() => { document.querySelectorAll("dialog[open]:not(#hometutor)").forEach(d => d.close()); return document.querySelector("#hometutor[open] button[data-way]"); }, null, { timeout: 20000 });
    if (i === 0) await page.screenshot({ path: `${out}/hometutor.png` });
    const r = await page.evaluate(i => { const p = KRPG.homeTutor.pending(); const key = i === 3 ? (p.k === "calc" ? "read" : "calc") : p.k; const b0 = KRPG.wallet.balance(); document.querySelector(`#hometutor button[data-way="${key}"]`).click(); return { pay: KRPG.wallet.balance() - b0, txt: document.querySelector("#hometutor").innerText }; }, i);
    if (r.pay !== 25000) throw Error("pay " + i + JSON.stringify(r));
  }
  const s = await page.evaluate(() => JSON.parse(JSON.stringify(KRPG.homeTutor.state.cur)));
  if (s.done !== 8 || s.skill !== 15 || s.trust !== 8 || s.res == null) throw Error("state " + JSON.stringify(s));
  const e = await page.evaluate(() => { const r = KRPG.homeTutor.exam(); return { r, st: KRPG.homeTutor.state, t: KRPG.titles.count("tutorBest") }; });
  await page.waitForTimeout(300);
  if (e.r?.score !== 100 || e.st.cur || e.st.best !== 100 || e.t !== 100 || evs.filter(x => x.step === "lesson").length !== 8 || evs.filter(x => x.ok === false).length !== 1 || !evs.some(x => x.step === "exam")) throw Error("exam " + JSON.stringify({ e, evs }));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
