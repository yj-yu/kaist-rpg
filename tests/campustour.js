// 캠퍼스 안내: 모든 들를 곳 좌표, plan 순수(좋아하는 곳, 식당 끝, 80분, 지침, 연못 쉼), 본관 카드 단추, 알바비, 한 주 한 번
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.campustour.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&campustourany=1&mycold=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.campusTour && KRPG.buildings?.length > 50 && KRPG.openCard && KRPG.wallet, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const T = KRPG.campusTour, all = Object.keys(T.STOPS).map(c => [c, T.plan([c], ["space", "bio"]).m]);
    const far = T.plan(["E13", "W10", "N1", "N7"], ["space", "flight"]), rest = T.plan(["E13", "W10", "pond", "N1"], ["space", "flight"]);
    return { all, far, rest, lk: T.likes(), STOPS: Object.fromEntries(Object.entries(T.STOPS).map(([k, s]) => [k, s[2]])) };
  });
  if (v.all.some(x => !(x[1] > 50)) || v.far.hits !== 2 || v.far.lunch || !v.far.tired || v.far.min <= 80 || v.lk[0] === v.lk[1]) throw Error("plan " + JSON.stringify(v));
  const want = [...v.lk.map(t => Object.keys(v.STOPS).find(k => v.STOPS[k] === t)), "N11"];
  await page.evaluate(() => { window.__ct = []; KRPG.on("campusTour", e => __ct.push(e)); document.querySelectorAll("dialog[open]").forEach(d => d.close()); const B = KRPG.buildings.find(B => B.b.d === "E14"); KRPG.openCard(B, {}); KRPG.emit("visit", { B, first: false }); document.querySelector("#campustour-card button").click(); });
  for (const c of want) await click(`#campustour button[data-stop="${c}"]`);
  await page.screenshot({ path: `${out}/campustour.png` });
  const exp = await page.evaluate(w => KRPG.campusTour.plan(w, KRPG.campusTour.likes()), want);
  const w0 = await page.evaluate(() => KRPG.wallet.balance());
  await click("#campustour button[data-go]");
  const b = await page.evaluate(() => ({ s: KRPG.campusTour.state, ev: __ct.slice(), w: KRPG.wallet.balance(), again: KRPG.campusTour.go(["N11"]), txt: document.querySelector("#campustour").innerText }));
  if (b.s.last.score !== exp.score || exp.hits !== 2 || !exp.lunch || b.w - w0 !== 20000 + exp.score * 3000 || b.ev.length !== 1 || !b.ev[0].first || b.again !== null || !b.txt.includes("/7")) throw Error("go " + JSON.stringify({ b, exp, want }));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
