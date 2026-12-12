// 호숫가 음악회: 시작, 사중주(시간 안 되는 사람 포함 먼저, 부분 겹침, 맞는 넷), 곡 순서(틀린 것 먼저), 공연 친구, 전단, 시민 이야기
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.lakeconcert.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&concertany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.lakeConcert && KRPG.specials && KRPG.specials.ready && KRPG.bonds && KRPG.bag && KRPG.bag.ITEMS && KRPG.bag.ITEMS.concert_flyer, null, { timeout: 90000 });
  const b0 = await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.specials.state.met.ta = 1; for (let i = 0; i < 6 && KRPG.bonds.level("ta") < 1; i++) KRPG.bonds.add("ta", 5); KRPG.lakeConcert.open(); return KRPG.bonds.score("ta"); });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  await page.waitForFunction(() => document.querySelector('#lakeconcert button[data-step="accept"]'), null, { timeout: 5000 });
  await click('#lakeconcert button[data-step="accept"]');
  const chk = await page.evaluate(() => { const C = KRPG.lakeConcert; return [C.check(["301", "502", "1203", "707"]).why, C.check(["301", "1203", "707", "1105"]).why, C.check(["301", "1203", "707"]).why]; });
  if (chk[0] !== "busy" || chk[1] !== "busy" || chk[2] !== "count") throw Error("check " + chk);
  for (const id of ["301", "1203", "707", "904"]) { await page.waitForFunction(id => document.querySelector(`#lakeconcert button[data-nb="${id}"]`), id, { timeout: 5000 }); await click(`#lakeconcert button[data-nb="${id}"]`); }
  await page.screenshot({ path: `${out}/lakeconcert-band.png` });
  await click('#lakeconcert button[data-step="band"]');
  await page.waitForFunction(() => KRPG.lakeConcert.state.ch === 2 && document.querySelector('#lakeconcert button[data-order="1"]'), null, { timeout: 5000 });
  await click('#lakeconcert button[data-order="1"]');
  if (await page.evaluate(() => KRPG.lakeConcert.state.ch) !== 2) throw Error("wrong order moved on");
  await click('#lakeconcert button[data-order="0"]');
  await page.waitForFunction(() => KRPG.lakeConcert.state.ch === 3 && document.querySelector('#lakeconcert button[data-mate="ta"]'), null, { timeout: 5000 });
  await click('#lakeconcert button[data-mate="ta"]');
  await click('#lakeconcert button[data-step="play"]');
  await page.waitForFunction(() => document.getElementById("lakeconcert-done"), null, { timeout: 5000 });
  const r = await page.evaluate(() => ({ s: KRPG.lakeConcert.state, b: KRPG.bonds.score("ta"), bag: KRPG.bag.state.inv.concert_flyer, story: KRPG.citizen ? KRPG.citizen.stories().includes("concert") : true }));
  if (!r.s.done || r.s.ch !== 4 || r.s.band.length !== 4 || r.bag !== 1 || r.b - b0 !== 3 || !r.story) throw Error("done " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
