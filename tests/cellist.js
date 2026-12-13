// 지하철 첼로 그 사람: 지하철에서만 장이 열림, 다섯 장 고르기, 연주회에 가면 송진(정 4 이상), 이야기 지도와 시민 잔치에 있음
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.cellist.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&cellistany=1&busbuddy=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.cellist && KRPG.bag?.ITEMS && KRPG.storyMap, null, { timeout: 90000 });
  const a = await page.evaluate(() => { KRPG.closeCard?.(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.emit("busRide", { from: "kaist", to: "noeun", mode: "bus" }); const bus = KRPG.cellist.ready(); KRPG.emit("busRide", { from: "kaist", to: "noeun", mode: "subway" }); return { bus, sub: KRPG.cellist.ready() }; });
  if (a.bus || !a.sub) throw Error("trigger " + JSON.stringify(a));
  const good = await page.evaluate(() => KRPG.cellist.STEPS.map(s => s[1].findIndex(c => c[1])));
  for (let k = 0; k < 5; k++) {
    await page.evaluate(() => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.emit("busRide", { from: "kaist", to: "noeun", mode: "subway" }); KRPG.cellist.open(); });
    await page.click(`#cellist button[data-pick="${good[k]}"]`);
  }
  const mid = await page.evaluate(() => ({ st: { ...KRPG.cellist.state }, row: KRPG.storyMap.list().find(r => r.id === "cellist") }));
  if (mid.st.step !== 5 || mid.st.warm !== 5 || !mid.row?.started) throw Error("mid " + JSON.stringify(mid));
  await page.evaluate(() => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.cellist.open(); });
  await page.click("#cellist-concert");
  await page.waitForSelector("#cellist-done", { timeout: 8000 });
  await page.screenshot({ path: `${out}/cellist.png` });
  const r = await page.evaluate(() => ({ st: KRPG.cellist.state, rosin: KRPG.bag.state.inv.rosin, cit: (KRPG.citizen?.stories?.() || []).includes("cellist") }));
  if (!r.st.done || !r.st.went || r.rosin !== 1) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, cit: r.cit };
};
