// 손뜨개 목도리: 친구, 좋아하는 색 실 사기, 세 단(둘 맞히고 하나 틀림), 건네기, 우정, 취향 노트, 가게에서 하나만
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.knit.v1"); localStorage.removeItem("kaist.friendnote.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&knitany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.knit && KRPG.specials && KRPG.specials.ready && KRPG.bonds && KRPG.wallet && KRPG.friendNote, null, { timeout: 90000 });
  const t = await page.evaluate(() => {
    KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close());
    const id = KRPG.specials.list()[0].id; KRPG.specials.state.met[id] = 1; for (let i = 0; i < 6 && KRPG.bonds.level(id) < 1; i++) KRPG.bonds.add(id, 5);
    KRPG.wallet.earn(30000, "test");
    const t = { id, color: KRPG.knit.favColor(id), early: KRPG.knit.give(), w0: KRPG.wallet.balance(), b0: KRPG.bonds.score(id) };
    KRPG.knit.open(); return t;
  });
  if (t.early !== null) throw Error("early give");
  await page.waitForFunction(id => document.querySelector(`#knit button[data-who="${id}"]`), t.id, { timeout: 8000 });
  await page.evaluate(id => document.querySelector(`#knit button[data-who="${id}"]`).click(), t.id);
  await page.waitForFunction(c => document.querySelector(`#knit button[data-color="${c}"]`), t.color, { timeout: 8000 });
  await page.evaluate(c => document.querySelector(`#knit button[data-color="${c}"]`).click(), t.color);
  const mid = await page.evaluate(id => ({ cur: KRPG.knit.state.cur, again: KRPG.knit.buy(id, "navy"), w: KRPG.wallet.balance() }), t.id);
  if (!mid.cur || mid.cur.color !== t.color || mid.again !== null || t.w0 - mid.w !== 9000) throw Error("buy " + JSON.stringify(mid));
  for (let i = 0; i < 3; i++) {
    const want = await page.evaluate(n => { const p = KRPG.knit.pattern(n); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.knit.open(); return p.next; }, i);
    const pick = i === 1 ? (want === "k" ? "p" : "k") : want;
    await page.waitForFunction(k => document.querySelector(`#knit button[data-st="${k}"]`), pick, { timeout: 8000 });
    if (i === 0) await page.screenshot({ path: `${out}/knit-row.png` });
    await page.evaluate(k => document.querySelector(`#knit button[data-st="${k}"]`).click(), pick);
  }
  await page.evaluate(() => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.knit.open(); });
  await page.waitForFunction(() => document.getElementById("knit-give"), null, { timeout: 8000 });
  await page.evaluate(() => document.getElementById("knit-give").click());
  await page.waitForFunction(() => document.getElementById("knit-done"), null, { timeout: 8000 });
  await page.screenshot({ path: `${out}/knit-done.png` });
  const r = await page.evaluate(id => ({ s: KRPG.knit.state, b1: KRPG.bonds.score(id), note: KRPG.friendNote.known(id).glaze }), t.id);
  if (r.s.n !== 1 || r.s.cur || r.b1 - t.b0 !== 10 || r.note !== t.color) throw Error("give " + JSON.stringify({ r, t }));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
