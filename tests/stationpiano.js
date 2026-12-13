// 시청역 대합실 피아노: 불빛을 보고 따라 치기, 다섯 마디 다 치면 perfect, 하루 한 번
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.stationpiano.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&stationpianoany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.stationPiano && KRPG.rpg, null, { timeout: 90000 });
  let ev = null;
  await page.exposeFunction("pianoEv", e => { ev = e; });
  await page.evaluate(() => { KRPG.on("stationPiano", e => window.pianoEv(e)); KRPG.closeCard?.(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.stationPiano.open(); document.querySelector("#stationpiano-start").click(); });
  // 한 번 틀려 보고, 나머지는 바르게
  let missed = false;
  for (let guard = 0; guard < 80; guard++) {
    await page.waitForFunction(() => { const c = KRPG.stationPiano.state.cur; return !c || c.phase === "input" || c.phase === "done"; }, null, { timeout: 15000 });
    const c = await page.evaluate(() => { const c = KRPG.stationPiano.state.cur; return c && { phase: c.phase, i: c.i, round: c.round, note: c.notes[c.i] }; });
    if (!c || c.phase === "done") break;
    if (c.round === 1 && !missed) { missed = true; if (guard === 0) {} await page.click(`#stationpiano-keys button[data-key="${(c.note + 1) % 7}"]`); continue; }
    if (c.round === 2 && c.i === 0 && guard < 40) await page.screenshot({ path: `${out}/stationpiano.png` });
    await page.click(`#stationpiano-keys button[data-key="${c.note}"]`);
  }
  await page.waitForSelector("#stationpiano-done", { timeout: 8000 });
  const r = await page.evaluate(() => ({ st: KRPG.stationPiano.state, again: KRPG.stationPiano.start() }));
  if (!ev || ev.score !== 5 || !ev.perfect || r.st.n !== 1 || r.again !== null || !missed) throw Error(JSON.stringify({ ev, r, missed }));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, song: ev.song, crowd: ev.crowd };
};
