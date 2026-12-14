// 노선 공청회: 공고, 버스에서 동네 승객 사정 듣기(택시는 안 됨, 같은 동네 두 번 안 됨), 항목에 맞는 걱정이면 고쳐짐, 엉뚱하면 넘어감
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.routehearing.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&hearingany=1&mycold=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.routeHearing && KRPG.clock, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const a = await page.evaluate(() => {
    window.__rh = []; KRPG.on("routeHearing", e => __rh.push(e));
    const R = KRPG.routeHearing, c = R.announce(), items = c.items.slice();
    // 첫 항목 동네로 버스, 둘째 항목은 엉뚱한 동네만, 택시는 무시
    const h0 = R.ITEMS[items[0]].hoods[0], wrong = Object.keys(R.VOICES).find(k => R.VOICES[k][0] !== items[1] && R.VOICES[k][0] !== items[2] && R.VOICES[k][0] !== items[0]);
    KRPG.emit("busRide", { from: "kaist", to: h0, mode: "bus" });
    KRPG.emit("busRide", { from: h0, to: h0, mode: "bus" });
    KRPG.emit("busRide", { from: "taxi", to: R.ITEMS[items[2]].hoods[0], mode: "taxi" });
    KRPG.emit("busRide", { from: "x", to: wrong, mode: "subway" });
    const h2 = R.ITEMS[items[2]].hoods[0]; KRPG.emit("busRide", { from: "x", to: h2, mode: "bus" });
    KRPG.emit("busRide", { from: "x", to: "kaist", mode: "bus" });
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); R.open();
    return { items, heard: c.heard.slice(), h0, h2, wrong };
  });
  if (a.heard.length !== 4 || a.heard[0] !== a.h0 || a.heard[1] !== a.wrong || a.heard[2] !== a.h2 || !a.heard[3].startsWith("student:")) throw Error("heard " + JSON.stringify(a));
  await page.screenshot({ path: `${out}/routehearing.png` });
  await click('#routehearing button[data-say="0"]');
  await click('#routehearing button[data-say="1"]');
  if (await page.evaluate(() => document.querySelector('#routehearing button[data-say="0"]'))) throw Error("said twice");
  await click('#routehearing button[data-say="2"]');
  const b = await page.evaluate(() => ({ s: KRPG.routeHearing.state, ev: __rh.slice(), txt: document.querySelector("#routehearing").innerText }));
  if (b.s.cur || b.s.last.amended !== 2 || b.s.last.local !== 2 || b.s.last.said[1].ok || b.ev.length !== 1 || !b.ev[0].first || b.s.next < 40 || !b.txt.includes("공청회 끝")) throw Error("end " + JSON.stringify(b));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
