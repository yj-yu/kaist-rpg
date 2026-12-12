// 수목원 꽃 사진: 맞는 구도(별 둘+), 친구 +2, 하루 두 장, 틀린 구도는 도감에 안 오름
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.arboretum.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&arboany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.arboretum && KRPG.specials && KRPG.specials.ready && KRPG.bonds, null, { timeout: 90000 });
  const s0 = await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.specials.state.met.ta = 1; for (let i = 0; i < 6 && KRPG.bonds.level("ta") < 1; i++) KRPG.bonds.add("ta", 5); KRPG.arboretum.open(); return KRPG.bonds.score("ta"); });
  await page.waitForFunction(() => document.querySelector('#arboretum button[data-mate="ta"]'), null, { timeout: 5000 });
  await page.evaluate(() => document.querySelector('#arboretum button[data-mate="ta"]').click());
  await page.evaluate(() => document.querySelector('#arboretum button[data-plant="rose"]').click());
  await page.waitForFunction(() => document.querySelector('#arboretum button[data-comp="close"]'), null, { timeout: 5000 });
  await page.screenshot({ path: `${out}/arboretum.png` });
  await page.evaluate(() => document.querySelector('#arboretum button[data-comp="close"]').click());
  await page.waitForFunction(() => document.getElementById("arbo-done"), null, { timeout: 5000 });
  const r = await page.evaluate(() => ({ s: KRPG.arboretum.state, b: KRPG.bonds.score("ta"), photo: KRPG.bag.state.inv.walkphoto_arbo }));
  if (!r.s.got.rose || r.b - s0 !== 2 || r.photo !== 1) throw Error("shot " + JSON.stringify(r) + " " + s0);
  const r2 = await page.evaluate(() => { const A = KRPG.arboretum; const miss = A.shoot("cherry", "close"); const third = A.shoot("tulip", "wide"); return { miss, third, got: Object.keys(A.state.got) }; });
  if (!r2.miss || r2.miss.stars >= 2 || r2.got.includes("cherry") || r2.third !== null) throw Error("miss/limit " + JSON.stringify(r2));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
