// 주말 투표: 넷이 투표, 한 표 의견 고르면 +4, 그 놀거리를 투표한 친구와 하면 +3
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.weekendvote.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&missyou=0&votenow=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.weekendVote && KRPG.specials && KRPG.specials.ready && KRPG.bonds && KRPG.karaoke && KRPG.bowling, null, { timeout: 90000 });
  const r0 = await page.evaluate(() => {
    KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close());
    const ids = KRPG.specials.list().slice(0, 4).map(s => s.id);
    for (const id of ids) { KRPG.specials.state.met[id] = 1; for (let i = 0; i < 6 && KRPG.bonds.level(id) < 1; i++) KRPG.bonds.add(id, 5); }
    const c = KRPG.weekendVote.post(); if (!c) return { c };
    const t = {}; for (const id of Object.keys(c.votes)) (t[c.votes[id]] = t[c.votes[id]] || []).push(id);
    const lone = c.opts.find(k => (t[k] || []).length === 1);
    KRPG.weekendVote.open();
    return { c, lone, who: t[lone][0], b: KRPG.bonds.score(t[lone][0]), n: Object.keys(c.votes).length };
  });
  if (!r0.c || r0.n !== 4 || !r0.lone) throw Error("post " + JSON.stringify(r0));
  await page.waitForFunction(k => document.querySelector(`#weekendvote button[data-pick="${k}"]`), r0.lone, { timeout: 8000 });
  await page.screenshot({ path: `${out}/weekendvote.png` });
  await page.evaluate(k => document.querySelector(`#weekendvote button[data-pick="${k}"]`).click(), r0.lone);
  await page.waitForFunction(() => document.getElementById("weekendvote-done"), null, { timeout: 8000 });
  const ev = { karaoke: "karaoke", bowl: "bowling", camp: "campTrip", dice: "diceCafe", booth: "photoBooth", movie: "movie", walk: "heritageStamp" }[r0.lone];
  const r = await page.evaluate(([ev, who]) => { const b1 = KRPG.bonds.score(who); KRPG.emit(ev, { ids: ["nobody"], mate: "nobody" }); const mid = !!KRPG.weekendVote.cur; KRPG.emit(ev, { ids: [who], mate: who }); return { mid, b1, b2: KRPG.bonds.score(who), cur: KRPG.weekendVote.cur, s: KRPG.weekendVote.state }; }, [ev, r0.who]);
  if (r.b1 - r0.b !== 4 || !r.mid || r.cur || r.s.met !== 1 || r.s.under !== 1 || r.b2 - r.b1 < 3) throw Error("done " + JSON.stringify({ r, r0 }));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
