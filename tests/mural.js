// 골목 벽화: 시작, 주제(틀린 것 먼저), 물감 섞기(data-paint 둘), 칠하는 날 친구, 사진, 시민 잔치 이야기
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.mural.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&muralany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.mural && KRPG.specials && KRPG.specials.ready && KRPG.bonds && KRPG.bag && KRPG.bag.ITEMS, null, { timeout: 90000 });
  const b0 = await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.specials.state.met.ta = 1; for (let i = 0; i < 6 && KRPG.bonds.level("ta") < 1; i++) KRPG.bonds.add("ta", 5); KRPG.mural.open(); return KRPG.bonds.score("ta"); });
  await page.waitForFunction(() => document.querySelector('#mural button[data-step="accept"]'), null, { timeout: 5000 });
  await page.evaluate(() => document.querySelector('#mural button[data-step="accept"]').click());
  await page.waitForFunction(() => document.querySelector('#mural button[data-theme="1"]'), null, { timeout: 5000 });
  await page.evaluate(() => document.querySelector('#mural button[data-theme="1"]').click());
  const c1 = await page.evaluate(() => KRPG.mural.state.ch);
  if (c1 !== 1) throw Error("wrong theme moved on");
  await page.evaluate(() => document.querySelector('#mural button[data-theme="0"]').click());
  await page.waitForFunction(() => KRPG.mural.state.ch === 2 && document.querySelector("#mural button[data-paint]"), null, { timeout: 5000 });
  // 첫 색은 틀리고 나머지 둘은 맞힌다
  for (let i = 0; i < 3; i++) {
    await page.evaluate(i => { const M = KRPG.mural, w = M.TARGETS[M.state.ti][1], pair = i === 0 ? ["red", "white"] : w; document.querySelector(`#mural button[data-paint="${pair[0]}"]`).click(); }, i);
    await page.evaluate(i => { const M = KRPG.mural, w = M.TARGETS[M.state.ti][1], pair = i === 0 ? ["red", "white"] : w; document.querySelector(`#mural button[data-paint="${pair[1]}"]`).click(); }, i);
    if (i === 1) await page.screenshot({ path: `${out}/mural-mix.png` });
  }
  await page.waitForFunction(() => KRPG.mural.state.ch === 3 && document.querySelector('#mural button[data-mate="ta"]'), null, { timeout: 5000 });
  await page.evaluate(() => document.querySelector('#mural button[data-mate="ta"]').click());
  await page.evaluate(() => document.querySelector('#mural button[data-step="paint"]').click());
  await page.waitForFunction(() => document.getElementById("mural-done"), null, { timeout: 5000 });
  await page.screenshot({ path: `${out}/mural-done.png` });
  const r = await page.evaluate(() => ({ s: KRPG.mural.state, b: KRPG.bonds.score("ta"), photo: KRPG.bag.state.inv.walkphoto_mural, story: KRPG.citizen ? KRPG.citizen.stories().includes("mural") : true }));
  if (!r.s.done || r.s.ch !== 4 || r.photo !== 1 || r.b - b0 !== 3 || !r.story) throw Error("done " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
