// 옆방 소리: 기숙사 카드(밤), 다섯 장, 쪽지로 시작해 다정하게 가면 입선과 USB, 신고하면 서먹한 2장
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.nextdoor.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&nextdoorany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.nextDoor && KRPG.bag?.ITEMS && KRPG.buildings?.length, null, { timeout: 90000 });
  const card = await page.evaluate(async () => { KRPG.closeCard?.(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); const B = KRPG.buildings.find(b => b.b.k === "dorm"); KRPG.openCard(B, {}); KRPG.emit("visit", { B }); await new Promise(r => setTimeout(r, 100)); const ok = !!document.querySelector("#nextdoor-card button"); document.querySelector("#nextdoor-card button")?.click(); return ok; });
  const best = await page.evaluate(() => KRPG.nextDoor.STEPS.map(s => s[1].reduce((b, c, i) => (c[1] > s[1][b][1] ? i : b), 0)));
  for (let k = 0; k < 5; k++) { await page.click(`#nextdoor button[data-pick="${best[k]}"]`); await page.waitForSelector("#nextdoor-last", { timeout: 8000 }); }
  await page.screenshot({ path: `${out}/nextdoor.png` });
  const r = await page.evaluate(() => ({ st: KRPG.nextDoor.state, usb: KRPG.bag.state.inv.daon_usb, again: KRPG.nextDoor.pick(0) }));
  if (!card || !r.st.done || r.st.warm !== 5 || r.usb !== 1 || r.again !== null) throw Error(JSON.stringify({ card, best, r }));
  // 신고 길
  const s2 = await page.evaluate(() => { const S = KRPG.nextDoor.state; Object.assign(S, { step: 0, warm: 0, done: 0, reported: 0, day: -9 }); KRPG.nextDoor.pick(2); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.nextDoor.open(); return { rep: S.reported, warm: S.warm, txt: document.querySelector("#nextdoor").textContent.includes("소음 주의") }; });
  if (!s2.rep || s2.warm !== -1 || !s2.txt) throw Error("report " + JSON.stringify(s2));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
