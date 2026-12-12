// 졸업: E15 카드에서 요건표, 요건을 채우면 졸업식과 갈 길 고르기
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.graduate.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.graduate && KRPG.specials && KRPG.specials.ready && KRPG.bonds && KRPG.buildings && KRPG.buildings.length && KRPG.exams && KRPG.books && KRPG.urp && KRPG.teamProj && KRPG.transit && KRPG.mainstory, null, { timeout: 90000 });
  await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); });
  const n0 = await page.evaluate(() => KRPG.graduate.reqs().filter(r => r.v >= r.need).length);
  await page.evaluate(() => { const B = KRPG.buildings.find(B => B.b.d === "E15"); const P = KRPG.player.pos; let best = null; for (const [x, z] of B.b.p) { const dx = x - B.c[0], dz = z - B.c[1], l = Math.hypot(dx, dz) || 1; const q = [x + dx / l * 3, z + dz / l * 3]; if (!KRPG.buildingAt(q[0], q[1], true)) { best = q; break; } } P.x = best[0]; P.z = best[1]; KRPG.openCard(B, {}); KRPG.emit("visit", { B, first: false }); });
  await page.waitForSelector("#grad-open", { timeout: 8000, state: "attached" });
  await page.evaluate(() => document.querySelector("#grad-open").click());
  await page.waitForSelector('#graduate li[data-req="major"]', { timeout: 5000, state: "attached" });
  // 요건 채우기
  await page.evaluate(() => {
    const e = KRPG.exams.state; for (let i = 0; i < 4; i++) e.grades.push({ sem: 0, kind: i % 2 ? "final" : "mid", g: "A" });
    KRPG.books.state.total = 5; KRPG.urp.state.letters = 1; KRPG.teamProj.state.total = 2; KRPG.mentee.state.end = "r";
    const sp = KRPG.specials.state; for (const id of ["ta", "oracle", "goose"]) { sp.met[id] = 1; sp.aff[id] = 40; }
    const seen = KRPG.transit.state.seen; for (const p of ["a", "b", "c", "d", "e", "f", "g", "h"]) seen[p] = 1;
    KRPG.mainstory.state.ch = 6;
  });
  const left = await page.evaluate(() => KRPG.graduate.reqs().filter(r => r.v < r.need));
  if (left.length) throw Error("left " + JSON.stringify(left));
  await page.evaluate(() => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.graduate.open(); });
  await page.waitForSelector("#grad-go", { timeout: 5000, state: "attached" });
  await page.screenshot({ path: `${out}/graduate-reqs.png` });
  await page.evaluate(() => document.querySelector("#grad-go").click());
  await page.waitForSelector('#graduate button[data-path="grad"]', { timeout: 5000, state: "attached" });
  await page.screenshot({ path: `${out}/graduate-ceremony.png` });
  const x0 = await page.evaluate(() => KRPG.rpg.state.xp);
  await page.evaluate(() => document.querySelector('#graduate button[data-path="grad"]').click());
  const st = await page.evaluate(() => ({ s: KRPG.graduate.state, xp: KRPG.rpg.state.xp }));
  if (!st.s.done || st.s.path !== "grad" || st.xp - x0 < 1000) throw Error("grad " + JSON.stringify(st));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, n0 };
};
