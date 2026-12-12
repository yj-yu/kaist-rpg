// 영화관: 친구와 영화, 관람권 한 자리, 이야기, 혼자 보기
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.movie.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&movieany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.movie && KRPG.specials && KRPG.specials.ready && KRPG.bonds && KRPG.bag && KRPG.bag.ITEMS.movie_ticket, null, { timeout: 90000 });
  const s0 = await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.specials.state.met.ta = 1; for (let i = 0; i < 6 && KRPG.bonds.level("ta") < 1; i++) KRPG.bonds.add("ta", 5); KRPG.bag.add("movie_ticket", 1); KRPG.movie.open(); return { b: KRPG.bonds.score("ta"), fav: KRPG.movie.favGenre("ta"), snack: KRPG.movie.favSnack("ta"), talk: KRPG.movie.favTalk("ta"), line: KRPG.movie.lineup().map(x => x.g) }; });
  await page.waitForFunction(() => document.querySelector('#movie button[data-mate="ta"]'), null, { timeout: 5000 });
  await page.evaluate(() => document.querySelector('#movie button[data-mate="ta"]').click());
  await page.evaluate(s => document.querySelector(`#movie button[data-snack="${s}"]`).click(), s0.snack);
  await page.screenshot({ path: `${out}/movie.png` });
  const g = s0.line.includes(s0.fav) ? s0.fav : s0.line[0];
  await page.evaluate(g => { window.__mv = []; KRPG.on("movie", e => __mv.push(e)); document.querySelector(`#movie button[data-genre="${g}"]`).click(); }, g);
  await page.waitForFunction(() => document.querySelector('#movie button[data-talk]'), null, { timeout: 5000 });
  await page.evaluate(t => document.querySelector(`#movie button[data-talk="${t}"]`).click(), s0.talk);
  await page.waitForFunction(() => document.getElementById("movie-done"), null, { timeout: 5000 });
  const r = await page.evaluate(() => ({ ev: __mv, b: KRPG.bonds.score("ta"), tk: KRPG.bag.state.inv.movie_ticket || 0, again: KRPG.movie.watch(KRPG.movie.lineup()[0].g) }));
  const want = (g === s0.fav ? 4 : 2) + 1 + 1;
  if (r.ev.length !== 1 || !r.ev[0].good || !r.ev[0].ticket || r.b - s0.b !== want || r.tk !== 0 || r.again !== null) throw Error("watch " + JSON.stringify(r) + " " + JSON.stringify(s0) + " want " + want);
  const r2 = await page.evaluate(() => { KRPG.movie.state.day = -1; const x = KRPG.movie.watch(KRPG.movie.lineup()[1].g); return { solo: x && x.solo, n: KRPG.movie.state.n, ev: __mv.length }; });
  if (!r2.solo || r2.n !== 2 || r2.ev !== 2) throw Error("solo " + JSON.stringify(r2));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
