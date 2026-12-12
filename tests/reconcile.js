// 라이벌의 화해: 같은 쌍을 공평하게 두 번 풀면 인맥 관계가 친구로 바뀐다
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.reconcile.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&noteerrand=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.reconcile && KRPG.bonds, null, { timeout: 90000 });
  await page.waitForTimeout(2200);
  const r = await page.evaluate(async () => {
    KRPG.closeCard(); await KRPG.bonds.load?.();
    const kind = () => KRPG.bonds.edges().find(e => [e[0], e[1]].sort().join() === ["grad7", "safety"].sort().join())?.[2];
    const k0 = kind();
    KRPG.emit("spatResolved", { a: "grad7", b: "safety", how: 1 });
    KRPG.emit("spatResolved", { a: "grad7", b: "safety", how: 0 });
    const k1 = kind();
    KRPG.emit("spatResolved", { a: "safety", b: "grad7", how: 0 });
    return { k0, k1, k2: kind(), done: KRPG.reconcile.done("grad7", "safety") };
  });
  if (r.k0 !== "rival" || r.k1 !== "rival" || r.k2 !== "friend" || !r.done) throw Error(JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
