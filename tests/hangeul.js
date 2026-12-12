// 한글날 우리말 겨루기: 도서관 카드 단추, 친구 귀띔, 다섯 문제(data-ans 0이 정답), 수첩, 한 해 한 번
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.hangeul.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&hangeulany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.hangeul && KRPG.specials && KRPG.specials.ready && KRPG.bonds && KRPG.buildings && KRPG.buildings.length && KRPG.bag && KRPG.bag.ITEMS, null, { timeout: 90000 });
  const b0 = await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.specials.state.met.ta = 1; for (let i = 0; i < 12 && KRPG.bonds.level("ta") < 2; i++) KRPG.bonds.add("ta", 5); const B = KRPG.buildings.find(b => b.b.k === "library"); KRPG.openCard(B, {}); KRPG.emit("visit", { B }); return KRPG.bonds.score("ta"); });
  await page.waitForFunction(() => document.querySelector("#hg-card button"), null, { timeout: 10000 });
  await page.evaluate(() => document.querySelector("#hg-card button").click());
  await page.waitForFunction(() => document.querySelector('#hangeul button[data-mate="ta"]'), null, { timeout: 10000 });
  await page.evaluate(() => { document.querySelector('#hangeul button[data-mate="ta"]').click(); document.querySelector("#hg-go").click(); });
  for (let i = 0; i < 5; i++) {
    await page.waitForFunction(() => document.querySelector("#hangeul button[data-ans]"), null, { timeout: 10000 });
    if (i === 0) await page.screenshot({ path: `${out}/hangeul.png` });
    await page.evaluate(i => document.querySelector(`#hangeul button[data-ans="${i === 4 ? 1 : 0}"]`).click(), i);
  }
  await page.waitForFunction(() => document.getElementById("hg-done"), null, { timeout: 10000 });
  const r = await page.evaluate(() => ({ s: KRPG.hangeul.state, b: KRPG.bonds.score("ta"), nb: KRPG.bag.state.inv.word_notebook, again: KRPG.hangeul.start() }));
  if (r.s.best !== 4 || r.s.n !== 1 || r.b - b0 !== 3 || r.nb !== 1 || r.again) throw Error("done " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
