// 갑천 줍깅: 친구 하나와 출발, 넷 맞히고 하나 틀림, 우정 +2, 이레에 한 번
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.plogging.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&plogany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.plogging && KRPG.bonds && KRPG.specials?.list?.().length, null, { timeout: 90000 });
  const t = await page.evaluate(() => {
    KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close());
    const id = KRPG.specials.list()[0].id; KRPG.specials.state.met[id] = 1; for (let i = 0; i < 40 && KRPG.bonds.level(id) < 1; i++) KRPG.bonds.add(id, 5);
    const P = KRPG.plogging, ans = P.today().map(i => P.ITEMS[i][2]); P.open(); return { id, ans, b0: KRPG.bonds.score(id) };
  });
  await page.waitForFunction(id => document.querySelector(`#plogging button[data-mate="${id}"]`), t.id, { timeout: 8000 });
  await page.evaluate(id => document.querySelector(`#plogging button[data-mate="${id}"]`).click(), t.id);
  await page.evaluate(() => document.getElementById("plogging-go").click());
  for (let i = 0; i < 5; i++) {
    await page.waitForFunction(n => document.querySelector("#plogging .sub")?.textContent.includes(n + "/5"), i + 1, { timeout: 8000 });
    const want = t.ans[i];
    const k = await page.evaluate(([w, wrong]) => { const bs = [...document.querySelectorAll("#plogging button[data-bin]")]; const b = wrong ? bs.find(x => x.dataset.bin !== w) : bs.find(x => x.dataset.bin === w); b.click(); return b.dataset.bin; }, [want, i === 2]);
    if (i === 0) await page.screenshot({ path: `${out}/plogging.png` });
  }
  await page.waitForFunction(() => document.getElementById("plogging-done"), null, { timeout: 8000 });
  const r = await page.evaluate(id => ({ s: KRPG.plogging.state, b: KRPG.bonds.score(id), again: KRPG.plogging.run([], ["paper", "paper", "paper", "paper", "paper"]), txt: document.getElementById("plogging-done").textContent }), t.id);
  if (r.s.n !== 1 || r.s.best !== 4 || r.b - t.b0 !== 2 || r.again !== null) throw Error("done " + JSON.stringify({ r, t }));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
