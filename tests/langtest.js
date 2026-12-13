// 어학 시험: 신청(응시료), 공부 수, 고사장 버스 도착으로 입실, 결과, 학생증 없으면 입실 불가
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.langtest.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&langtestany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.langTest && KRPG.wallet, null, { timeout: 90000 });
  const a = await page.evaluate(() => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.langTest.open(); const b0 = KRPG.wallet.balance(); document.querySelector("#langtest button[data-apply]").click(); const c = KRPG.langTest.state.cur; for (let i = 0; i < 10; i++) KRPG.emit("lecture", {}); return { fee: b0 - KRPG.wallet.balance(), c: JSON.parse(JSON.stringify(c)), study: KRPG.langTest.state.cur.study, txt: document.querySelector("#langtest").innerText }; });
  if (a.fee !== 20000 || !a.c?.hood || a.study !== 8 || !/수험표/.test(a.txt)) throw Error("apply " + JSON.stringify(a));
  await page.screenshot({ path: `${out}/langtest.png` });
  let evs = []; await page.exposeFunction("ltEv", e => { evs.push(e); });
  const b = await page.evaluate(h => { KRPG.on("langTest", e => window.ltEv(e)); const wrong = KRPG.langTest.arrive("nowhere"); KRPG.emit("busRide", { from: "kaist", to: h, mode: "bus" }); const c = KRPG.langTest.state.cur; const r = KRPG.langTest.result(); return { wrong, step: c?.step, lv: c?.level, r, best: KRPG.langTest.state.best }; }, a.c.hood);
  if (b.wrong !== null || b.step !== "done" || !(b.lv >= 6) || b.r?.level !== b.lv || b.best !== b.lv) throw Error("enter " + JSON.stringify(b));
  // 학생증 잃은 채면 입실 불가
  const c = await page.evaluate(() => { KRPG.wallet.earn(50000, "t"); KRPG.lostCard.state.step = "lost"; const r = KRPG.langTest.apply(); const h = KRPG.langTest.state.cur.hood; const x = KRPG.langTest.arrive(h); KRPG.lostCard.state.step = null; return { x, cur: KRPG.langTest.state.cur }; });
  await page.waitForTimeout(300);
  if (!c.x?.noid || c.cur || !evs.some(e => e.step === "noid") || !evs.some(e => e.step === "result")) throw Error("noid " + JSON.stringify({ c, evs }));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
