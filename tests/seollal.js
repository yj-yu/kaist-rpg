// 설날 윷놀이: 확률표, 한 판 끝까지, 해마다 한 번
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.seollal.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&seollalany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.seollal && KRPG.specials && KRPG.specials.ready && KRPG.bonds, null, { timeout: 90000 });
  const dist = await page.evaluate(() => { const c = {}; for (let r = 0; r < 16; r++) { const t = KRPG.seollal.roll(r); c[t[1]] = (c[t[1]] || 0) + 1; } return c; });
  if (JSON.stringify(dist) !== JSON.stringify({ 1: 4, 2: 6, 3: 4, 4: 1, 5: 1 })) throw Error("dist " + JSON.stringify(dist));
  const s0 = await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.specials.state.met.ta = 1; for (let i = 0; i < 6 && KRPG.bonds.level("ta") < 1; i++) KRPG.bonds.add("ta", 5); KRPG.seollal.open(); return KRPG.bonds.score("ta"); });
  await page.evaluate(() => document.querySelector('#seollal button[data-vs="ta"]').click());
  for (let i = 0; i < 60; i++) {
    const d = await page.evaluate(() => { const b = document.getElementById("yut-toss"); if (!b) return true; b.click(); return false; });
    if (i === 2) await page.screenshot({ path: `${out}/seollal.png` });
    if (d) break;
  }
  await page.waitForFunction(() => document.getElementById("yut-done"), null, { timeout: 5000 });
  const st = await page.evaluate(() => ({ s: KRPG.seollal.state, g: KRPG.seollal.cur, b: KRPG.bonds.score("ta"), again: KRPG.seollal.start("ta") }));
  const add = st.b - s0, win = st.g.done === "me";
  if (st.s.n !== 1 || st.again || add !== (win ? 4 : 2) || (st.g.me < 20 && st.g.them < 20)) throw Error("state " + JSON.stringify(st) + " " + s0);
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
