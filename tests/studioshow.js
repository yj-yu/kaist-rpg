// 가양 공방 전시회: 네 장, 친한 친구 둘 초대, 좋은 대답 셋, 열쇠고리, 시민 잔치 이야기
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.studioshow.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&studioany=1&potteryany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.studioShow && KRPG.pottery && KRPG.specials && KRPG.specials.ready && KRPG.bonds, null, { timeout: 90000 });
  const s0 = await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); for (const id of ["ta", "freshman"]) { KRPG.specials.state.met[id] = 1; for (let i = 0; i < 12 && KRPG.bonds.level(id) < 2; i++) KRPG.bonds.add(id, 5); } KRPG.pottery.open(); return { ta: KRPG.bonds.score("ta"), fr: KRPG.bonds.score("freshman"), lv: [KRPG.bonds.level("ta"), KRPG.bonds.level("freshman")] }; });
  await page.waitForFunction(() => document.querySelector('#pottery button[data-story]'), null, { timeout: 5000 });
  await page.evaluate(() => document.querySelector('#pottery button[data-story]').click());
  for (const st of ["accept", "lend"]) { await page.waitForFunction(s => document.querySelector(`#studioshow button[data-step="${s}"]`), st, { timeout: 5000 }); await page.evaluate(s => document.querySelector(`#studioshow button[data-step="${s}"]`).click(), st); }
  await page.waitForFunction(() => document.querySelector('#studioshow button[data-mate="ta"]'), null, { timeout: 5000 });
  for (const id of ["ta", "freshman"]) await page.evaluate(id => document.querySelector(`#studioshow button[data-mate="${id}"]`).click(), id);
  await page.evaluate(() => document.querySelector('#studioshow button[data-step="invite"]').click());
  await page.waitForFunction(() => document.querySelector('#studioshow button[data-step="begin"]'), null, { timeout: 5000 });
  await page.evaluate(() => document.querySelector('#studioshow button[data-step="begin"]').click());
  for (let q = 0; q < 3; q++) {
    await page.waitForFunction(() => document.querySelector('#studioshow button[data-ans="0"]'), null, { timeout: 5000 });
    if (q === 1) await page.screenshot({ path: `${out}/studioshow.png` });
    await page.evaluate(() => document.querySelector('#studioshow button[data-ans="0"]').click());
  }
  await page.waitForFunction(() => document.getElementById("studio-done"), null, { timeout: 5000 });
  const r = await page.evaluate(() => ({ s: KRPG.studioShow.state, ta: KRPG.bonds.score("ta"), fr: KRPG.bonds.score("freshman"), key: KRPG.bag.state.inv.studio_keyring }));
  if (!r.s.done || r.s.came.length !== 2 || r.ta - s0.ta !== 3 || r.fr - s0.fr !== 3 || r.key !== 1) throw Error("show " + JSON.stringify(r) + " " + JSON.stringify(s0));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
