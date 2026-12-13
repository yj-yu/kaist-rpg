// 갑천 큰 놈: 연락, 한 번 끊김(+1), 다음 날 네 신호 맞혀 건지기(+5, 가방 사진)
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.bigfish.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&abroad=0&popupcafe=0&bigfishany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.bigfish && KRPG.bonds && KRPG.specials?.list?.().length && KRPG.bag, null, { timeout: 90000 });
  const t = await page.evaluate(() => {
    KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close());
    KRPG.specials.state.met.angler = 1; for (let i = 0; i < 80 && KRPG.bonds.level("angler") < 2; i++) KRPG.bonds.add("angler", 5);
    return { b0: KRPG.bonds.score("angler") };
  });
  await page.waitForFunction(() => KRPG.bigfish.state.at >= 0, null, { timeout: 20000 });
  // 1회차: 처음 둘을 일부러 틀림 → 끊김
  const s1 = await page.evaluate(() => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); const sg = KRPG.bigfish.signs(); const right = sg.map(i => KRPG.bigfish.ANSWER(i)); const wrong = right.map(a => (a + 1) % 4); const b = KRPG.bonds.score("angler"); const r = KRPG.bigfish.play(wrong); return { r, d: KRPG.bonds.score("angler") - b, again: KRPG.bigfish.play(right), sg }; });
  if (!s1.r || s1.r.ok || s1.d !== 1 || s1.again !== null || s1.sg[0] !== 0 || s1.sg[1] !== 1) throw Error("snap " + JSON.stringify(s1));
  // 2회차: 다음 날 창에서 맞는 대답 누르기
  const right = await page.evaluate(() => { KRPG.bigfish.state.day = -5; KRPG.bigfish.open(); return KRPG.bigfish.signs().map(i => KRPG.bigfish.ANSWER(i)); });
  const click = async sel => { await page.waitForSelector(sel, { timeout: 15000 }); await page.evaluate(s => document.querySelector(s).click(), sel); };
  await click("#bigfish-cast");
  for (let k = 0; k < 4; k++) { if (k === 2) await page.screenshot({ path: `${out}/bigfish.png` }); await click(`#bigfish button[data-a="${right[k]}"]`); }
  await page.waitForSelector("#bigfish-done", { timeout: 8000 });
  const r = await page.evaluate(() => ({ s: KRPG.bigfish.state, b: KRPG.bonds.score("angler"), bag: KRPG.bag.state.inv.walkphoto_bigfish || 0, item: !!KRPG.bag.ITEMS.walkphoto_bigfish }));
  if (!r.s.done || r.s.size < 70 || r.s.size > 95 || r.s.tries !== 2 || r.b - t.b0 !== 6 || r.bag !== 1 || !r.item) throw Error("land " + JSON.stringify({ r, t }));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, size: r.s.size };
};
