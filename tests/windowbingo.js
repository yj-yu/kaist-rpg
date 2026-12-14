// 창밖 빙고: lines/visible 순수, 달마다 판, busRide(버스, 지하철)마다 보이는 칸 하나, 택시는 안 셈, 줄 XP, 판 완성 3000원, 휴대폰 앱
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.windowbingo.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&mycold=0&busbuddy=0&transitweek=0&farerefund=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.windowBingo && KRPG.wallet, null, { timeout: 90000 });
  const v = await page.evaluate(() => { const B = KRPG.windowBingo, m = Array(16).fill(0); [0, 1, 2, 3, 5, 10, 15].forEach(k => m[k] = 1); return [B.lines(m), B.lines(Array(16).fill(1)), B.visible(4, "yuseong-center"), B.visible(4, "noeun"), B.SIGHTS.every(s => s[2].length >= 1)]; });
  if (JSON.stringify(v) !== "[2,10,true,false,true]") throw Error("pure " + JSON.stringify(v));
  const r = await page.evaluate(() => {
    const B = KRPG.windowBingo; window.__wb = []; KRPG.on("windowBingo", e => __wb.push(e));
    const card = B.card().slice(); const m0 = B.state.marked.filter(Boolean).length;
    KRPG.emit("busRide", { from: "kaist", to: "noeun", mode: "taxi" }); const afterTaxi = B.state.marked.filter(Boolean).length;
    // 판의 칸마다 그 칸이 보이는 동네로 지하철 타기: 열여섯 번이면 다 찬다
    const cash0 = KRPG.wallet.state?.cash ?? null;
    for (let i = 0; i < 40 && !B.state.marked.every(Boolean); i++) { const k = B.state.marked.findIndex(x => !x); KRPG.emit("busRide", { from: "kaist", to: B.SIGHTS[card[k]][2][0], mode: i % 2 ? "bus" : "subway" }); }
    return { m0, afterTaxi, full: B.state.full, lines: B.state.lines, ev: __wb.length, last: __wb[__wb.length - 1], cash0, cash1: KRPG.wallet.state?.cash ?? null };
  });
  if (r.m0 !== 0 || r.afterTaxi !== 0 || r.full !== 1 || r.lines !== 10 || r.ev < 16 || !r.last.full || (r.cash0 != null && r.cash1 - r.cash0 < 3000)) throw Error("ride " + JSON.stringify(r));
  await page.evaluate(() => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.phone?.open?.(); });
  await page.waitForTimeout(300);
  await page.evaluate(() => { const b = document.querySelector('[data-app="wbingo"]'); if (!b) throw Error("no app"); b.click(); });
  await page.waitForSelector("#windowbingo[open]", { timeout: 5000 });
  await page.screenshot({ path: `${out}/windowbingo.png` });
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, r };
};
