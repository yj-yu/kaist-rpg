// 가족 단톡: 가족 이벤트가 줄로 쌓임, 사진 한 주 한 번, 동생이 좋아할 동네면 반김, 앱 목록
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.familychat.v1"); localStorage.removeItem("kaist.busphoto.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&homecallany=1&siblingany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.familyChat && KRPG.busPhoto && KRPG.siblingVisit && KRPG.phone, null, { timeout: 90000 });
  const a = await page.evaluate(() => {
    KRPG.emit("homeCall", { ramen: true }); KRPG.emit("siblingMock", { grade: 3 });
    KRPG.siblingVisit.state.interest = "science";
    KRPG.busPhoto.snap("doryong-sinseong", 0); KRPG.busPhoto.snap("noeun", 1);
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.familyChat.open();
    return { n: KRPG.familyChat.log().length, app: KRPG.phone.apps().includes("family"), btns: document.querySelectorAll("#familychat-photos button").length };
  });
  if (a.n !== 2 || !a.app || a.btns !== 2) throw Error("start " + JSON.stringify(a));
  let got = null; await page.exposeFunction("fcEv", e => { got = e; });
  await page.evaluate(() => { KRPG.on("familyChat", e => window.fcEv(e)); document.querySelector('#familychat-photos button[data-key="doryong-sinseong:0"]').click(); });
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${out}/familychat.png` });
  const z = await page.evaluate(() => ({ n: KRPG.familyChat.log().length, again: KRPG.familyChat.post("noeun:1"), left: document.querySelectorAll("#familychat-photos button").length, txt: document.querySelector("#familychat-log").innerText }));
  if (!got || !got.sib || z.n !== 6 || z.again !== null || z.left !== 0 || !/다음에 가 볼래|next time/.test(z.txt)) throw Error("post " + JSON.stringify({ got, z }));
  const w = await page.evaluate(() => { KRPG.clock.advance(1440 * 7); return !!KRPG.familyChat.post("noeun:1"); });
  if (!w) throw Error("next week");
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
