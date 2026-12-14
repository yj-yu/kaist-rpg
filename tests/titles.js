// 칭호 도감: 이벤트를 세어 칭호를 주고, 고른 칭호가 HUD에 보인다
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error") errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.titles.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.titles, null, { timeout: 90000 });
  await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); });
  const dup = await page.evaluate(() => { const ids = KRPG.titles.list().map(t => t.id), seen = new Set(), d = []; ids.forEach(i => { if (seen.has(i)) d.push(i); seen.add(i); }); return d; });
  if (dup.length) throw Error("duplicate title ids " + dup.join(","));
  const r = await page.evaluate(() => {
    for (let i = 0; i < 10; i++) KRPG.emit("fishCatch", { id: "carp", size: 30 });
    KRPG.emit("askWay", { ok: false });
    KRPG.emit("busk", { hits: 1, crowd: 9 });
    KRPG.emit("worldEvent", { kind: "signup", score: 55 });
    return KRPG.titles.state.got;
  });
  for (const k of ["angler1", "busk2", "goose", "signup"]) if (!r[k]) throw Error("missing " + k + " " + JSON.stringify(r));
  if (r.guide1) throw Error("askway wrong counted");
  if (await page.evaluate(() => KRPG.titles.equip("angler2"))) throw Error("equip locked");
  await page.evaluate(() => KRPG.titles.equip("busk2"));
  const hud = await page.$eval("#title", e => e.textContent);
  if (!hud.includes("노천극장의 스타")) throw Error("hud " + hud);
  await page.evaluate(() => KRPG.titles.open());
  await page.waitForTimeout(600);
  await page.screenshot({ path: `${out}/titles.png` });
  await page.evaluate(() => KRPG.titles.equip(null));
  const hud2 = await page.$eval("#title", e => e.textContent);
  if (hud2.includes("노천극장")) throw Error("unequip " + hud2);
  if (errs.length) throw Error("errors: " + errs.join(" | "));
};
