// 알림 기록: K.toast를 감싸 쌓음, 같은 알림 ×n, 금빛만 보기, 비우기, 앱 목록
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.toastlog.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.toastLog && KRPG.phone && KRPG.clock, null, { timeout: 90000 });
  const a = await page.evaluate(() => {
    KRPG.toastLog.clear();
    KRPG.toast("시험 알림 하나"); KRPG.toast("시험 알림 하나"); KRPG.toast("큰 소식", true);
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.toastLog.open();
    const L = KRPG.toastLog.list(), mine = L.filter(x => /시험 알림|큰 소식/.test(x.t));
    return { mine, app: KRPG.phone.apps().includes("alerts"), txt: document.querySelector("#toastlog-list").innerText, shown: document.querySelectorAll("#toasts .toast").length };
  });
  if (a.mine.length !== 2 || a.mine[0].n !== 2 || !a.mine[1].g || !a.app || !/×2/.test(a.txt) || !a.shown) throw Error("start " + JSON.stringify(a));
  await page.screenshot({ path: `${out}/toastlog.png` });
  const b = await page.evaluate(() => { document.querySelector("#toastlog-gold").click(); return document.querySelector("#toastlog-list").innerText; });
  if (/시험 알림 하나/.test(b) || !/큰 소식/.test(b)) throw Error("gold " + b);
  const c = await page.evaluate(() => { KRPG.clock.advance(1440); KRPG.toast("시험 알림 하나"); return KRPG.toastLog.list().filter(x => x.t === "시험 알림 하나").length; });
  if (c !== 2) throw Error("next day " + c);
  const d = await page.evaluate(() => { document.querySelector("#toastlog-clear").click(); return KRPG.toastLog.list().length; });
  if (d > 2) throw Error("clear " + d);
  const q = await page.evaluate(() => { KRPG.toastLog.quiet(true); document.querySelectorAll("#toasts .toast").forEach(t => t.remove()); KRPG.toast("조용한 알림"); KRPG.toast("큰 알림", true); const shown = [...document.querySelectorAll("#toasts .toast")].map(t => t.textContent); const un = KRPG.toastLog.unseen(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.toastLog.open(); return { shown, un, after: KRPG.toastLog.unseen(), logged: KRPG.toastLog.list().some(x => x.t === "조용한 알림") }; });
  if (q.shown.length !== 1 || q.shown[0] !== "큰 알림" || q.un !== 1 || q.after !== 0 || !q.logged) throw Error("quiet " + JSON.stringify(q));
  await page.evaluate(() => KRPG.toastLog.quiet(false));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
