// 송촌 붓글씨 교실: 자모 쓰는 순서, 먹물 번짐, 친구 선물
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.brush.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&brushany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.brush && KRPG.specials && KRPG.specials.ready && KRPG.bonds, null, { timeout: 90000 });
  const j = await page.evaluate(() => KRPG.brush.jamo("값").join("") + KRPG.brush.jamo("벗").join(""));
  if (j !== "ㄱㅏㅄㅂㅓㅅ") throw Error("jamo " + j);
  const b0 = await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.specials.state.met.ta = 1; for (let i = 0; i < 6 && KRPG.bonds.level("ta") < 1; i++) KRPG.bonds.add("ta", 5); KRPG.brush.open(); return KRPG.bonds.score("ta"); });
  await page.waitForFunction(() => document.querySelector("#brush-go"), null, { timeout: 5000 });
  await page.evaluate(() => document.querySelector("#brush-go").click());
  let wrong = false;
  for (let n = 0; n < 40; n++) {
    const r = await page.evaluate(w => { const R = KRPG.brush.cur; if (!R || R.done) return "done"; const want = KRPG.brush.jamo(R.words[R.i][0])[R.k], pads = R.pads[R.i];
      let j = pads.findIndex(p => p.j === want); if (w) j = pads.findIndex(p => p.j !== want);
      document.querySelector(`#brush button[data-j="${j}"]`).click(); return "ok"; }, !wrong);
    if (!wrong) { wrong = true; await page.screenshot({ path: `${out}/brush.png` }); }
    if (r === "done") break;
  }
  await page.waitForFunction(() => document.querySelector('#brush button[data-gift="ta"]'), null, { timeout: 5000 });
  await page.evaluate(() => document.querySelector('#brush button[data-gift="ta"]').click());
  await page.waitForFunction(() => document.querySelector("#brush-done"), null, { timeout: 5000 });
  const st = await page.evaluate(() => ({ s: KRPG.brush.state, b: KRPG.bonds.score("ta"), again: KRPG.brush.start() }));
  if (st.s.n !== 1 || st.s.gifts !== 1 || st.s.clean !== 0 || st.b - b0 !== 4 || st.again) throw Error("state " + JSON.stringify(st) + " b0 " + b0);
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
