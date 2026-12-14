// 도시의 답장: 5부 끝(c30) 전엔 없음, 끝나면 첫 답장, 이레마다 하나, E9 카드 단추로 읽고 답 고르기
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.cityreplies.v1"); localStorage.setItem("kaist.mainstory.v1", JSON.stringify({ ch: 24, i: 0, started: false, cnt: 0, done: {} })); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&mycold=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.cityReplies && KRPG.mainstory && KRPG.buildings?.length, null, { timeout: 90000 });
  const a = await page.evaluate(() => {
    const C = KRPG.cityReplies, before = C.due();
    window.__cr = []; KRPG.on("cityReply", e => __cr.push(e));
    KRPG.mainstory.state.done.c30 = Date.now(); KRPG.emit("storyChapter", { id: "c30" });
    return { before, after: C.due(), n: C.arrived() };
  });
  if (a.before !== -1 || a.after !== 0 || a.n !== 1) throw Error("arm " + JSON.stringify(a));
  await page.evaluate(() => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); const B = KRPG.buildings.find(B => B.b?.d === "E9"); KRPG.openCard?.(B, {}); KRPG.emit("visit", { B, first: false }); });
  await page.evaluate(() => { const b = document.querySelector("#card [data-cityreply]"); if (!b) throw Error("no card btn"); b.click(); });
  await page.waitForSelector("#cityreplies[open] [data-pick]", { timeout: 5000 });
  await page.screenshot({ path: `${out}/cityreplies.png` });
  await page.evaluate(() => document.querySelector('#cityreplies [data-pick="1"]').click());
  const b = await page.evaluate(() => { const C = KRPG.cityReplies; const r = { due: C.due(), read: Object.keys(C.state.read).length, pick: C.state.picks[0], ev: __cr.slice() }; KRPG.clock.advance(1440 * 7); r.due2 = C.due(); r.n2 = C.arrived(); return r; });
  if (b.due !== -1 || b.read !== 1 || b.pick !== 1 || b.ev.length !== 1 || b.due2 !== 1 || b.n2 !== 2) throw Error("read " + JSON.stringify(b));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
