// 갑천 수달 지킴이: 흔적 찾기(둘 이상), 엉뚱한 카메라 자리, 영상 세기(틀리면 힌트), 주민 설명회, 배지
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.otter.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&otterany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.otter && KRPG.specials && KRPG.specials.ready && KRPG.bonds && KRPG.bag && KRPG.bag.ITEMS, null, { timeout: 90000 });
  const b0 = await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.specials.state.met.ta = 1; for (let i = 0; i < 6 && KRPG.bonds.level("ta") < 1; i++) KRPG.bonds.add("ta", 5); KRPG.otter.open(); return KRPG.bonds.score("ta"); });
  await page.waitForFunction(() => document.querySelector('#otter button[data-step="accept"]'), null, { timeout: 5000 });
  await page.evaluate(() => document.querySelector('#otter button[data-step="accept"]').click());
  // 흔적: 맞는 보기만 data-track으로 누른다
  for (let i = 0; i < 3; i++) {
    await page.waitForFunction(() => document.querySelector("#otter button[data-track]"), null, { timeout: 5000 });
    await page.evaluate(() => { const O = KRPG.otter, t = O.TRACKS[O.state.tr], k = t[1].findIndex(a => a[1]); document.querySelector(`#otter button[data-track="${k}"]`).click(); });
  }
  await page.waitForFunction(() => KRPG.otter.state.ch === 2, null, { timeout: 5000 });
  // 엉뚱한 자리 먼저, 그다음 바위 쪽
  const a = await page.evaluate(() => { const O = KRPG.otter; O.place(1); const e = O.check(); const c2 = O.state.ch; O.place(0); const f = O.check(); return { e, c2, frames: f && f.frames.length, wrong: O.count(4), miss: O.state.miss }; });
  if (!a.e?.empty || a.c2 !== 2 || a.frames !== 4 || a.wrong.ok || a.miss !== 1) throw Error("cam " + JSON.stringify(a));
  await page.evaluate(() => KRPG.otter.open());
  await page.waitForFunction(() => document.querySelector('#otter button[data-count="3"]'), null, { timeout: 5000 });
  await page.screenshot({ path: `${out}/otter-count.png` });
  await page.evaluate(() => document.querySelector('#otter button[data-count="3"]').click());
  await page.waitForFunction(() => KRPG.otter.state.ch === 4 && document.querySelector("#otter button[data-plan]"), null, { timeout: 5000 });
  // 설명회: 나쁜 제안은 다시, 좋은 제안이면 끝
  const bad = await page.evaluate(() => KRPG.otter.meet(["ta"], 1));
  if (!bad || bad.good) throw Error("bad " + JSON.stringify(bad));
  await page.evaluate(() => KRPG.otter.open());
  await page.waitForFunction(() => document.querySelector('#otter button[data-mate="ta"]'), null, { timeout: 5000 });
  await page.evaluate(() => document.querySelector('#otter button[data-mate="ta"]').click());
  await page.evaluate(() => document.querySelector('#otter button[data-plan="0"]').click());
  await page.waitForFunction(() => document.getElementById("otter-done"), null, { timeout: 5000 });
  await page.screenshot({ path: `${out}/otter-done.png` });
  const r = await page.evaluate(() => ({ s: KRPG.otter.state, b: KRPG.bonds.score("ta"), badge: KRPG.bag.state.inv.otter_badge, story: KRPG.citizen ? KRPG.citizen.stories().includes("otter") : true }));
  if (!r.s.done || r.s.ch !== 5 || r.badge !== 1 || r.b - b0 !== 4 || !r.story) throw Error("done " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
