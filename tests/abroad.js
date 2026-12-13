// 교환학생 친구: 알림, 선물(좋아하는 것 +3), 배웅 +4, 엽서 답장, 마중 +5, 떠나 있는 동안 away
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.abroad.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&popupcafe=0&friendrun=0&citysong=0&abroadany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.abroad && KRPG.bonds && KRPG.specials?.list?.().length, null, { timeout: 90000 });
  const t = await page.evaluate(() => {
    KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close());
    const id = KRPG.specials.list()[0].id; KRPG.specials.state.met[id] = 1; for (let i = 0; i < 80 && KRPG.bonds.level(id) < 2; i++) KRPG.bonds.add(id, 5);
    const A = KRPG.abroad, ok = A.offer(id); A.open();
    return { id, ok, st: A.stage(), b0: KRPG.bonds.score(id), lv: KRPG.bonds.level(id) };
  });
  if (!t.ok || t.st !== "before") throw Error("offer " + JSON.stringify(t));
  const click = async sel => { await page.waitForSelector(sel, { timeout: 8000 }); await page.evaluate(s => document.querySelector(s).click(), sel); };
  await page.waitForSelector("#abroad button[data-gift]", { timeout: 8000 });
  await page.screenshot({ path: `${out}/abroad.png` });
  await click('#abroad button[data-gift="album"]');
  const g = await page.evaluate(id => ({ b: KRPG.bonds.score(id), gift: KRPG.abroad.state.gift }), t.id);
  if (g.gift !== "album" || g.b - t.b0 < 2) throw Error("gift " + JSON.stringify(g));
  // 출발 날
  await page.evaluate(() => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); const S = KRPG.abroad.state; S.dep = KRPG.clock.day; KRPG.abroad.open(); });
  await click("#abroad-bye");
  const b = await page.evaluate(id => ({ b: KRPG.bonds.score(id), seen: KRPG.abroad.state.seen, away: KRPG.abroad.away(id) }), t.id);
  if (!b.seen || b.b - g.b !== 4 || !b.away) throw Error("bye " + JSON.stringify(b));
  // 엽서 둘
  await page.evaluate(() => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.abroad.state.dep = KRPG.clock.day - 14; KRPG.abroad.open(); });
  await click('#abroad button[data-reply="0"]');
  await page.evaluate(() => KRPG.abroad.open());
  await click('#abroad button[data-reply="1"]');
  const c = await page.evaluate(id => ({ b: KRPG.bonds.score(id), cards: KRPG.abroad.state.cards, more: KRPG.abroad.reply(2) }), t.id);
  if (c.cards !== 2 || c.more !== null || c.b - b.b < 2 || c.b - b.b > 3) throw Error("cards " + JSON.stringify(c));
  // 돌아옴
  await page.evaluate(() => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.abroad.state.dep = KRPG.clock.day - 28; KRPG.abroad.open(); });
  await click("#abroad-back");
  await page.waitForSelector("#abroad-done", { timeout: 8000 });
  const r = await page.evaluate(id => ({ b: KRPG.bonds.score(id), s: KRPG.abroad.state, st: KRPG.abroad.stage(), away: KRPG.abroad.away(id), again: KRPG.abroad.offer() }), t.id);
  if (!r.s.done || !r.s.back || r.b - c.b !== 5 || r.st !== "over" || r.away || r.again) throw Error("back " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
