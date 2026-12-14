// 옛 금고: score(딸깍, 틱), fits, left, 어긋난 번호 → 할머니 말, 친구 남은 수, 여섯 번 안 → 별 둘, 수고비, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.oldsafe.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&oldsafeany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.oldSafe && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const type = async code => { for (const ch of code) await click(`#oldsafe button[data-d="${ch}"]`); await click('#oldsafe button[data-go="guess"]'); };
  const v = await page.evaluate(() => {
    const O = KRPG.oldSafe, bad = [];
    if (O.score("1234", "1243").join() !== "2,2" || O.score("1234", "5678").join() !== "0,0" || O.score("1234", "4321").join() !== "0,4") bad.push("score");
    const hist = [{ g: "1234", s: [1, 1] }]; if (!O.fits(hist, "1562") || O.fits(hist, "1234")) bad.push("fits");
    if (O.left([]).length !== 5040) bad.push("all");
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__os = []; KRPG.on("oldSafe", e => __os.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.oldSafe.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#oldsafe button[data-mate="${a.id}"]`);
  await click('#oldsafe button[data-go="start"]');
  const code = await page.evaluate(() => KRPG.oldSafe.cur().code);
  // 첫 수: 다른 번호
  const g1 = code === "0123" ? "4567" : "0123";
  await type(g1);
  // 둘째: 첫 소리와 어긋나는 번호를 일부러(첫 번호 그대로는 막히니 숫자 순서를 바꾼 것 중 어긋나는 것)
  const off = await page.evaluate(g1 => { const O = KRPG.oldSafe, h = O.cur().hist; for (let n = 0; n < 10000; n++) { const s = String(n).padStart(4, "0"); if (new Set(s).size === 4 && !O.fits(h, s) && s !== O.cur().code && !h.some(x => x.g === s)) return s; } }, g1);
  await type(off);
  const s1 = await page.evaluate(() => document.querySelector("#oldsafe .say")?.textContent || "");
  if (!/안 맞는 것 같은데/.test(s1)) throw Error("off " + s1);
  await click('#oldsafe button[data-go="hint"]');
  const hs = await page.evaluate(() => document.querySelector("#oldsafe .say")?.textContent || "");
  if (!/남았어/.test(hs)) throw Error("hint " + hs);
  await page.screenshot({ path: `${out}/oldsafe.png` });
  await type(code);
  const r = await page.evaluate(id => ({ ev: __os.slice(), cur: KRPG.oldSafe.cur(), p: KRPG.bonds.score(id), st: KRPG.oldSafe.state, say: document.querySelector("#oldsafe .say")?.textContent }), a.id);
  if (r.ev.length !== 1 || r.ev[0].stars !== 2 || r.ev[0].tries !== 3 || r.ev[0].friend !== a.id || !r.ev[0].first || r.cur || r.p < a.p0 + 3 || r.st.earned !== 19000 || !/열렸어요/.test(r.say)) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
