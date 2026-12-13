// 새 스케치북 첫 장: 연락, canvas에 포인터로 선 그리기, 다 그렸어요(+5, 가방, 그림 저장)
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.firstpage.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&abroad=0&popupcafe=0&firstpageany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.firstPage && KRPG.bonds && KRPG.specials?.list?.().length && KRPG.bag, null, { timeout: 90000 });
  const t = await page.evaluate(() => {
    KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close());
    KRPG.specials.state.met.sketcher = 1; for (let i = 0; i < 80 && KRPG.bonds.level("sketcher") < 2; i++) KRPG.bonds.add("sketcher", 5);
    return { b0: KRPG.bonds.score("sketcher") };
  });
  await page.waitForFunction(() => KRPG.firstPage.state.at >= 0, null, { timeout: 20000 });
  await page.evaluate(() => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.firstPage.open(); });
  await page.waitForSelector("#firstpage-canvas", { timeout: 8000 });
  const early = await page.evaluate(() => document.getElementById("firstpage-done-btn").disabled);
  // 동그라미 얼굴, 눈 둘, 입: 합성 포인터 이벤트로 그리기
  await page.evaluate(() => {
    const cv = document.getElementById("firstpage-canvas"), r = cv.getBoundingClientRect();
    const ev = (type, x, y) => cv.dispatchEvent(new PointerEvent(type, { clientX: r.left + x, clientY: r.top + y, pointerId: 1, bubbles: true }));
    const line = pts => { ev("pointerdown", ...pts[0]); for (const p of pts.slice(1)) ev("pointermove", ...p); ev("pointerup", ...pts[pts.length - 1]); };
    const circ = []; for (let a = 0; a <= 40; a++) circ.push([120 + 80 * Math.cos(a / 40 * 6.283), 120 + 90 * Math.sin(a / 40 * 6.283)]);
    line(circ); line([[90, 100], [95, 98], [100, 100]]); line([[140, 100], [145, 98], [150, 100]]);
    const m = []; for (let a = 0; a <= 10; a++) m.push([95 + a * 5, 150 + 10 * Math.sin(a / 10 * 3.14)]); line(m);
  });
  await page.screenshot({ path: `${out}/firstpage.png` });
  await page.evaluate(() => document.getElementById("firstpage-done-btn").click());
  await page.waitForSelector("#firstpage-done", { timeout: 8000 });
  const r = await page.evaluate(() => ({ s: KRPG.firstPage.state, b: KRPG.bonds.score("sketcher"), bag: KRPG.bag.state.inv.sketch_firstpage || 0, item: !!KRPG.bag.ITEMS.sketch_firstpage, again: KRPG.firstPage.finish(999, 3, "") }));
  if (!early || !r.s.done || r.s.strokes !== 4 || r.s.ink < 300 || !/^data:image\/jpeg/.test(r.s.img) || r.b - t.b0 !== 5 || r.bag !== 1 || !r.item || r.again !== null) throw Error("drawn " + JSON.stringify({ early, r: { ...r, s: { ...r.s, img: r.s.img.slice(0, 30) } }, t }));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, ink: r.s.ink };
};
