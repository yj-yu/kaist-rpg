// 선배 졸업식: 가장 친한 졸업반 선배, 말 두 마디로 꽃 고르기(지갑에서), 사진 자리 셋 중 같이 한 일 있는 자리는 추억, 우정, 해마다 한 번
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.seniorgrad.v1"); localStorage.removeItem("kaist.friendlog.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&seniorgradany=1&mycold=0&abroad=0&gapyear=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.seniorGrad && KRPG.friendLog && KRPG.specials?.list?.().length > 5 && KRPG.wallet, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const a = await page.evaluate(() => {
    window.__sg = []; KRPG.on("seniorGrad", e => __sg.push(e));
    const G = KRPG.seniorGrad, none = G.who();
    for (const id of ["fixer", "angler"]) KRPG.specials.state.met[id] = 1;
    KRPG.bonds.add("angler", 42, "t"); KRPG.bonds.add("fixer", 30, "t"); KRPG.bonds.add("fixer", 20, "goosetalk");
    KRPG.wallet.earn(100000, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); G.open();
    return { none, who: G.who(), w0: KRPG.wallet.balance(), p0: KRPG.bonds.score("fixer"), acts: KRPG.friendLog.entry("fixer")?.acts };
  });
  if (a.none !== null || a.who !== "fixer") throw Error("who " + JSON.stringify(a));
  await page.screenshot({ path: `${out}/seniorgrad.png` });
  await click('#seniorgrad button[data-flower="3"]');
  await click("#seniorgrad button[data-go]");
  for (const s of ["pond", "field", "lab"]) await click(`#seniorgrad button[data-spot="${s}"]`);
  const b = await page.evaluate(() => ({ s: KRPG.seniorGrad.state, ev: __sg.slice(), w: KRPG.wallet.balance(), p: KRPG.bonds.score("fixer"), txt: document.querySelector("#seniorgrad").innerText }));
  if (b.s.cur?.who === "fixer" || !b.s.last.flowerOk || b.ev.length !== 1 || b.ev[0].mem !== 1 || !b.ev[0].first || a.w0 - b.w !== 18000 || b.p - a.p0 < 6 || !b.s.done.fixer || !b.txt.includes("추억 사진 1장")) throw Error("end " + JSON.stringify({ a, b }));
  // 졸업한 선배는 다시 안 나오고, 다음 선배 차례
  const c = await page.evaluate(() => { KRPG.bonds.add("angler", 10, "t"); return KRPG.seniorGrad.who(); });
  if (c !== "angler") throw Error("next " + c);
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
