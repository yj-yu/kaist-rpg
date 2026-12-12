// 달력 기념일: 스승의 날 카드, 추석 송편(좋아하는 소), 크리스마스 마니또
module.exports = async ({ browser, base, out }) => {
  const errs = [];
  async function run(kind, fn) {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    page.on("pageerror", e => errs.push(kind + " " + e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(kind + " " + m.text()); });
    await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.holidays.v1"); } catch (_) {} });
    await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&holiday=" + kind, { waitUntil: "commit" });
    await page.waitForFunction(() => window.KRPG && KRPG.holidays && KRPG.specials && KRPG.specials.ready && KRPG.bonds && KRPG.bonds.GIFTS, null, { timeout: 90000 });
    await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); for (const id of ["ta", "freshman", "busker"]) { KRPG.specials.state.met[id] = 1; for (let i = 0; i < 6 && KRPG.bonds.level(id) < 1; i++) KRPG.bonds.add(id, 5); } KRPG.holidays.open(); });
    const r = await fn(page); await page.close(); return r;
  }
  await run("teacher", async page => {
    await page.waitForFunction(() => document.querySelector('#holidays button[data-to="ta"]'), null, { timeout: 5000 });
    const b0 = await page.evaluate(() => { const b = KRPG.bonds.score("ta"); document.querySelector('#holidays button[data-to="ta"]').click(); document.querySelector('#holidays button[data-note="2"]').click(); document.querySelector("#holiday-go").click(); return b; });
    const st = await page.evaluate(() => ({ d: !!document.querySelector("#holiday-done"), b: KRPG.bonds.score("ta"), again: KRPG.holidays.teacher("ta", 0) }));
    if (!st.d || st.b - b0 !== 6 || st.again) throw Error("teacher " + JSON.stringify(st));
  });
  await run("chuseok", async page => {
    await page.waitForFunction(() => document.querySelector("#holidays button[data-fill]"), null, { timeout: 5000 });
    await page.screenshot({ path: `${out}/holiday-chuseok.png` });
    const st = await page.evaluate(() => { const ids = KRPG.holidays.stay(); for (const id of ids) document.querySelector(`#holidays button[data-mate="${id}"][data-fill="${KRPG.holidays.fave(id)}"]`).click(); document.querySelector("#holiday-go").click(); return { ids, d: !!document.querySelector("#holiday-done"), s: KRPG.holidays.state }; });
    if (!st.d || st.ids.length !== 3 || st.s.n !== 1) throw Error("chuseok " + JSON.stringify(st));
  });
  await run("xmas", async page => {
    await page.waitForFunction(() => document.querySelector("#holidays button[data-gift]"), null, { timeout: 5000 });
    const st = await page.evaluate(() => { const to = KRPG.holidays.manito(), k = KRPG.bonds.likes(to)[0] || "coffee", b = KRPG.bonds.score(to); document.querySelector(`#holidays button[data-gift="${k}"]`).click(); return { to, k, d: !!document.querySelector("#holiday-done"), gain: KRPG.bonds.score(to) - b, liked: KRPG.bonds.likes(to).includes(k) }; });
    if (!st.d || st.gain < (st.liked ? 10 : 4)) throw Error("xmas " + JSON.stringify(st));
  });
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
