// 연말 카드: 만난 이웃만, 꼭 맞는 말 → 마음 +1, 같은 이웃 두 번 안 됨, 누구에게나 인사는 마음 그대로
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.yearcards.v1"); localStorage.setItem("kaist.townfolk.v1", JSON.stringify({ st: { "yuseong-center": 3, noeun: 2 }, prog: {}, heart: { "yuseong-center": 2, noeun: 1 }, chat: {} })); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&cardsany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.yearCards && KRPG.townfolk && KRPG.townfolk.list().length, null, { timeout: 90000 });
  const t = await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); return { stranger: KRPG.yearCards.give("doan-gwanjeo", 0) }; });
  if (t.stranger !== null) throw Error("stranger");
  await page.evaluate(() => KRPG.yearCards.open());
  await page.waitForFunction(() => document.querySelector('#yearcards button[data-pick="0"]'), null, { timeout: 8000 });
  await page.screenshot({ path: `${out}/yearcards.png` });
  const first = await page.evaluate(() => { const d = document.querySelector("#yearcards"); return d.innerText; });
  await page.evaluate(() => document.querySelector('#yearcards button[data-pick="0"]').click());
  await page.waitForFunction(() => document.getElementById("yearcards-done"), null, { timeout: 8000 });
  const r = await page.evaluate(() => { const H = KRPG.townfolk.state.heart, given = Object.keys(KRPG.yearCards.state.given); const id = given[0], other = ["yuseong-center", "noeun"].find(x => x !== id); const h0 = H[other]; const again = KRPG.yearCards.give(id, 0); const g2 = KRPG.yearCards.give(other, 1); return { given, heart: { ...H }, again, g2, h0, h1: H[other], n: KRPG.yearCards.state.n, saved: JSON.parse(localStorage.getItem("kaist.townfolk.v1")).heart }; });
  const id = r.given[0];
  const want = id === "yuseong-center" ? 3 : 2;
  if (r.heart[id] !== want || r.saved[id] !== want || r.again !== null || !r.g2 || r.g2.fit || r.h1 !== r.h0 || r.n !== 2) throw Error("cards " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
