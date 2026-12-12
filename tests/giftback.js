// 친구가 주는 선물: 단짝이 이야기할 때 가방에 물건, 내가 선물하면 다음엔 꼭 답례
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.giftback.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&noteerrand=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.giftBack && KRPG.specials?.ready && KRPG.bonds && KRPG.bag, null, { timeout: 90000 });
  const r = await page.evaluate(async () => {
    KRPG.closeCard(); await KRPG.bonds.load?.();
    KRPG.specials.state.met.grad7 = 1;
    const low = KRPG.giftBack.roll("grad7", true); // 아직 단짝 아님
    KRPG.bonds.add("grad7", 45, "test");
    KRPG.emit("bondGift", { id: "grad7", kind: "coffee" });
    const n0 = KRPG.bag.state.inv.coffee || 0, it = KRPG.giftBack.roll("grad7"), again = KRPG.giftBack.roll("grad7", true);
    return { low, it, again, n: (KRPG.bag.state.inv.coffee || 0) - n0 };
  });
  if (r.low !== null || r.it !== "coffee" || r.again !== null || r.n !== 1) throw Error(JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
