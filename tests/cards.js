// 인물 카드: 친한 사이마다 카드, 특수 인물 창에서 3장 대결(하루 한 번)
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.cards.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&noteerrand=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.cards && KRPG.specials?.ready && KRPG.bonds, null, { timeout: 90000 });
  await page.evaluate(() => {
    KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close());
    for (const id of ["grad7", "ta", "oracle", "goose"]) { KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "test"); }
  });
  await page.waitForFunction(() => Object.keys(KRPG.cards.state.got).length === 4, null, { timeout: 5000 });
  await page.evaluate(() => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.specials.open("ta"); });
  await page.waitForSelector("#cards-row button[data-cards-duel]");
  await page.click("#cards-row button[data-cards-duel]");
  await page.waitForSelector("#cards[open] button[data-card]");
  for (const id of ["grad7", "oracle", "goose"]) await page.click(`#cards button[data-card="${id}"]`);
  await page.screenshot({ path: out + "/cards-pick.png" });
  const ev = await page.evaluate(() => new Promise(r => { KRPG.on("cardDuel", e => r(e)); document.querySelector("#cards button[data-play]").click(); }));
  if (ev.id !== "ta") throw Error("duel " + JSON.stringify(ev));
  await page.screenshot({ path: out + "/cards.png" });
  if (await page.locator("#cards .res").count() !== 3) throw Error("rows");
  if (await page.evaluate(() => KRPG.cards.duel("ta"))) throw Error("twice");
  await page.evaluate(() => KRPG.cards.open());
  if (await page.locator("#cards .deck .cd").count() !== 4) throw Error("album");
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
