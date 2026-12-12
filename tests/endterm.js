// 학기 결산: 학기 동안 모은 기록, 학기가 넘어가면 목표판 줄과 종강 파티
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.endterm.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&weekly=0&allowance=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.endTerm && KRPG.specials && KRPG.specials.ready && KRPG.endTerm.cur(), null, { timeout: 90000 });
  await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.specials.state.met.ta = 1; KRPG.specials.state.met.oracle = 1; KRPG.emit("bondPts", { id: "ta", n: 9 }); KRPG.emit("bondPts", { id: "oracle", n: 4 }); KRPG.emit("bookRead", {}); KRPG.emit("teamProject", { grade: "A" }); });
  const s0 = await page.evaluate(() => KRPG.endTerm.cur().sem);
  await page.evaluate(() => { const d = KRPG.clock.day % 28; KRPG.clock.advance((28 - d) * 1440); KRPG.endTerm.roll(); });
  const st = await page.evaluate(() => KRPG.endTerm.state);
  if (st.unread !== s0) throw Error("roll " + JSON.stringify(st));
  const x0 = await page.evaluate(() => KRPG.rpg.state.xp);
  await page.evaluate(s => KRPG.endTerm.open(s, true), s0);
  await page.waitForSelector("#endterm [data-party]", { state: "attached", timeout: 5000 });
  await page.screenshot({ path: `${out}/endterm.png` });
  const r = await page.evaluate(() => ({ xp: KRPG.rpg.state.xp, unread: KRPG.endTerm.state.unread, txt: document.querySelector("#endterm").innerText }));
  if (r.xp - x0 < 100 || r.unread != null || !/A/.test(r.txt)) throw Error("open " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
