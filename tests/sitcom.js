// 캠퍼스 시트콤: 장면이 뜨고, E로 구경하고, 결말을 골라 도감에 남긴다
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error") errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.sitcom.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.sitcom, null, { timeout: 90000 });
  await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); });
  const id = await page.evaluate(() => KRPG.sitcom.trigger(true));
  if (!id) throw Error("no trigger");
  // 연작 2부는 1부 전에 나오면 안 된다
  if (["w2", "w3", "f2", "f3"].includes(id)) throw Error("arc order " + id);
  await page.evaluate(() => { const i = (KRPG.interactors || []).find(x => x.prompt && String(x.prompt() || "").includes("🎬")); if (!i) throw Error("no interactor"); i.interact(); });
  await page.waitForSelector("#sitcom[open] .opts button");
  await page.waitForTimeout(600);
  await page.screenshot({ path: `${out}/sitcom.png` });
  const xp0 = await page.evaluate(() => KRPG.rpg.state.xp);
  await page.click("#sitcom[open] .opts button");
  await page.waitForSelector("#sitcom .end");
  const xp1 = await page.evaluate(() => KRPG.rpg.state.xp);
  if (!(xp1 > xp0)) throw Error("xp");
  await page.screenshot({ path: `${out}/sitcom-end.png` });
  const r = await page.evaluate(i => KRPG.sitcom.choose(i, 0), id);
  if (r.fresh || r.xp) throw Error("repeat rewarded");
  await page.evaluate(() => KRPG.sitcom.open());
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${out}/sitcom-book.png` });
  const rows = await page.$$eval("#sitcom li", a => a.length);
  if (rows < 20) throw Error("rows " + rows);
  if (errs.length) throw Error("errors: " + errs.join(" | "));
};
