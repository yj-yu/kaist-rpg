// 대전의 맛 도장: 친구와 칼국수, 빵집 빵 도장, 하루 한 그릇
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.tastes.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&tasteany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.tastes && KRPG.specials && KRPG.specials.ready && KRPG.bonds && KRPG.cityHub, null, { timeout: 90000 });
  const s0 = await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.specials.state.met.ta = 1; for (let i = 0; i < 6 && KRPG.bonds.level("ta") < 1; i++) KRPG.bonds.add("ta", 5); KRPG.tastes.open(); return KRPG.bonds.score("ta"); });
  await page.waitForFunction(() => document.querySelector('#tastes button[data-mate="ta"]'), null, { timeout: 5000 });
  await page.evaluate(() => document.querySelector('#tastes button[data-mate="ta"]').click());
  await page.waitForFunction(() => document.querySelector('#tastes button[data-dish="kalguksu"]'), null, { timeout: 5000 });
  await page.screenshot({ path: `${out}/taste.png` });
  const ev = await page.evaluate(() => { window.__tev = []; KRPG.on("taste", e => __tev.push(e)); document.querySelector('#tastes button[data-dish="kalguksu"]').click(); return 1; });
  await page.waitForFunction(() => document.getElementById("taste-done"), null, { timeout: 5000 });
  const r = await page.evaluate(() => ({ got: Object.keys(KRPG.tastes.state.got), b: KRPG.bonds.score("ta"), ev: __tev, again: KRPG.tastes.eat("seolleongtang") }));
  const d = r.b - s0;
  if (r.got.join() !== "kalguksu" || !(d === 1 || d === 3) || r.ev.length !== 1 || r.ev[0].mate !== "ta" || !r.ev[0].first || r.again !== null) throw Error("eat " + JSON.stringify(r) + " " + s0);
  const r2 = await page.evaluate(() => { KRPG.emit("bakery", { bought: ["x"] }); const hub = KRPG.cityHub.list().find(a => a.id === "taste"); return { got: Object.keys(KRPG.tastes.state.got), hub: hub && hub.place }; });
  if (!r2.got.includes("bread") || r2.got.length !== 2 || r2.hub !== "daeheung-eunhaeng-seonhwa") throw Error("bread/hub " + JSON.stringify(r2));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
