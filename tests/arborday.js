// 식목일: 노천극장 카드, 묘목 고르기, 친구 +3, 물 주기 네 번에 자리 잡음, 꽃 소식
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.arborday.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&arborany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.arborDay && KRPG.specials && KRPG.specials.ready && KRPG.bonds && KRPG.buildings && KRPG.buildings.length, null, { timeout: 90000 });
  const b0 = await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.specials.state.met.ta = 1; for (let i = 0; i < 6 && KRPG.bonds.level("ta") < 1; i++) KRPG.bonds.add("ta", 5); const B = KRPG.buildings.find(b => b.b.n === "노천극장"); KRPG.openCard(B, {}); KRPG.emit("visit", { B }); return KRPG.bonds.score("ta"); });
  await page.waitForFunction(() => document.querySelector("#arbor-card button"), null, { timeout: 10000 });
  await page.evaluate(() => document.querySelector("#arbor-card button").click());
  await page.waitForFunction(() => document.querySelector('#arborday button[data-kind="cherry"]'), null, { timeout: 10000 });
  await page.evaluate(() => { document.querySelector('#arborday button[data-kind="cherry"]').click(); });
  await page.evaluate(() => { document.querySelector('#arborday button[data-mate="ta"]').click(); });
  await page.evaluate(() => document.querySelector("#arbor-go").click());
  await page.waitForFunction(() => document.getElementById("arbor-done") && document.getElementById("arbor-water"), null, { timeout: 10000 });
  for (let i = 0; i < 4; i++) { await page.evaluate(() => document.getElementById("arbor-water").click()); if (i < 3) await page.waitForFunction(n => KRPG.arborDay.state.n === n && document.getElementById("arbor-water"), i + 1, { timeout: 10000 }); }
  await page.screenshot({ path: `${out}/arborday.png` });
  const r = await page.evaluate(() => ({ s: KRPG.arborDay.state, b: KRPG.bonds.score("ta"), again: KRPG.arborDay.water() }));
  if (r.s.kind !== "cherry" || !r.s.grown || r.s.n !== 4 || r.b - b0 !== 3 || r.again) throw Error("tree " + JSON.stringify(r));
  await page.waitForFunction(() => KRPG.arborDay.state.bloomed || ![4, 5].includes(KRPG.clock.calendar.month), null, { timeout: 15000 });
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
