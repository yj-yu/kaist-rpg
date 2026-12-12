// 주말 텃밭: 빌리기, 심기, 하루 한 번 돌보기, 다 자라면 수확(돌본 만큼), 친구 +3, 선물
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.farm.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&farmany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.farm && KRPG.specials && KRPG.specials.ready && KRPG.bonds && KRPG.bagGift, null, { timeout: 90000 });
  const s0 = await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.specials.state.met.ta = 1; for (let i = 0; i < 6 && KRPG.bonds.level("ta") < 1; i++) KRPG.bonds.add("ta", 5); KRPG.farm.open(); return KRPG.bonds.score("ta"); });
  await page.waitForFunction(() => document.querySelector('#farm button[data-act="rent"]'), null, { timeout: 5000 });
  await page.evaluate(() => document.querySelector('#farm button[data-act="rent"]').click());
  await page.waitForFunction(() => document.querySelector('#farm button[data-crop="lettuce"]'), null, { timeout: 5000 });
  await page.evaluate(() => document.querySelector('#farm button[data-crop="lettuce"]').click());
  // 7일 자람, 돌봄 2번 필요: 이틀 돌보고 다 자라게
  const mid = await page.evaluate(() => { const F = KRPG.farm; const sameDay = F.care("water"); KRPG.clock.advance(60 * 24); const a = F.care("water"); const twice = F.care("weed"); KRPG.clock.advance(60 * 24); const b = F.care("weed"); KRPG.clock.advance(60 * 24 * 5); return { sameDay, a, twice, b, cares: F.state.cares, ready: F.ready() }; });
  if (mid.sameDay || !mid.a || mid.twice || !mid.b || mid.cares !== 2 || !mid.ready) throw Error("care " + JSON.stringify(mid));
  await page.evaluate(() => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.farm.open(); });
  await page.waitForFunction(() => document.querySelector('#farm button[data-mate="ta"]'), null, { timeout: 5000 });
  await page.evaluate(() => document.querySelector('#farm button[data-mate="ta"]').click());
  await page.screenshot({ path: `${out}/farm.png` });
  await page.evaluate(() => document.querySelector('#farm button[data-act="harvest"]').click());
  await page.waitForFunction(() => document.getElementById("farm-done"), null, { timeout: 5000 });
  const r = await page.evaluate(() => ({ s: KRPG.farm.state, b: KRPG.bonds.score("ta"), inv: KRPG.bag.state.inv.veg_lettuce, g: KRPG.bagGift.give("ta", "veg_lettuce") }));
  if (r.s.harvests !== 1 || r.s.total !== 3 || r.inv !== 3 || r.b - s0 < 3 || !r.g || !r.g.made) throw Error("harvest " + JSON.stringify(r) + " " + s0);
  const k = await page.evaluate(() => { KRPG.bag.add("veg_cabbage", 1); const j0 = KRPG.bag.state.inv.kimchi_jar || 0; KRPG.emit("kimjang", { kind: "cabbage", miss: 0, ids: [], n: 1 }); return { j: (KRPG.bag.state.inv.kimchi_jar || 0) - j0, c: KRPG.bag.state.inv.veg_cabbage || 0 }; });
  if (k.j !== 1 || k.c !== 0) throw Error("kimchi " + JSON.stringify(k));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
