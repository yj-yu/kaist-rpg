// 말벗 봉사: 여섯 장 이어 듣기(떠올리기, 맞장구, 전화 도움), 따뜻함 점수, 목도리, 끝난 뒤 수다, score 순수
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.malbeot.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&malbeotany=1&mycold=0&abroad=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.malbeot && KRPG.bag?.ITEMS, null, { timeout: 90000 });
  const v = await page.evaluate(() => {
    const M = KRPG.malbeot, bad = [];
    if (M.score(2, { recall: 0, replies: [0, 0], help: 0 }) !== 8) bad.push("max");
    if (M.score(1, { recall: 1, replies: [2, 1] }) !== -1) bad.push("low");
    if (M.CH.length !== 6) bad.push("len");
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  await page.evaluate(() => { window.__mb = []; KRPG.on("malbeot", e => __mb.push(e)); document.querySelectorAll("dialog[open]").forEach(d => d.close()); });
  // 일곱 번 들르기: 여섯 장 + 끝난 뒤 한 번. 첫 번째는 일부러 훈수(2)로.
  for (let k = 0; k < 7; k++) {
    await page.evaluate(() => KRPG.malbeot.open());
    await page.evaluate(() => document.querySelector('#malbeot button[data-go="start"]').click());
    if (k === 2) await page.screenshot({ path: `${out}/malbeot.png` });
    await page.evaluate(k => {
      for (let g = 0; g < 6 && KRPG.malbeot.cur(); g++) {
        const s = KRPG.malbeot.cur().step, pick = k === 0 ? 2 : 0, key = s === "recall" ? "recall" : s === "talk" ? "reply" : "help";
        document.querySelector(`#malbeot button[data-${key}="${pick}"]`).click();
      }
    }, k);
  }
  const r = await page.evaluate(() => ({ ev: __mb.slice(), st: KRPG.malbeot.state, bag: KRPG.bag.state.inv.bongrye_scarf, say: document.querySelector("#malbeot .say")?.textContent }));
  const ws = r.ev.map(e => e.warm);
  if (r.ev.length !== 7 || ws[0] !== -2 || ws[1] !== 6 || ws[2] !== 8 || !r.ev[5].done || r.ev[6].ch !== 6 || ws[6] !== 3 || r.st.ch !== 6 || r.bag !== 1 || r.st.cur) throw Error("end " + JSON.stringify({ ws, r }));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, ws, say: r.say };
};
