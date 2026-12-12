// 그림책 시간: 시작, 목소리(첫 번째는 틀림), 끝맺음(틀린 것 먼저), 토요일 읽기(친구, 아이들 대답), 그림, 시민 이야기
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.storytime.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&storytimeany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.storytime && KRPG.specials && KRPG.specials.ready && KRPG.bonds && KRPG.bag && KRPG.bag.ITEMS, null, { timeout: 90000 });
  const b0 = await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.specials.state.met.ta = 1; for (let i = 0; i < 6 && KRPG.bonds.level("ta") < 1; i++) KRPG.bonds.add("ta", 5); KRPG.storytime.open(); return KRPG.bonds.score("ta"); });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  await page.waitForFunction(() => document.querySelector('#storytime button[data-step="accept"]'), null, { timeout: 5000 });
  await click('#storytime button[data-step="accept"]');
  for (let i = 0; i < 3; i++) {
    await page.waitForFunction(() => document.querySelector("#storytime button[data-voice]"), null, { timeout: 5000 });
    const v = await page.evaluate(i => { const T = KRPG.storytime, w = T.CHARS[T.state.ci][2]; return i === 0 ? (w + 1) % 3 : w; }, i);
    await click(`#storytime button[data-voice="${v}"]`);
  }
  await page.waitForFunction(() => KRPG.storytime.state.ch === 2 && document.querySelector('#storytime button[data-ending="1"]'), null, { timeout: 5000 });
  await click('#storytime button[data-ending="1"]');
  if (await page.evaluate(() => KRPG.storytime.state.ch) !== 2) throw Error("wrong ending moved on");
  await click('#storytime button[data-ending="0"]');
  await page.waitForFunction(() => KRPG.storytime.state.ch === 3 && document.querySelector('#storytime button[data-mate="ta"]'), null, { timeout: 5000 });
  await click('#storytime button[data-mate="ta"]');
  for (let i = 0; i < 3; i++) {
    await page.waitForFunction(() => document.querySelector("#storytime button[data-kid]"), null, { timeout: 5000 });
    if (i === 1) await page.screenshot({ path: `${out}/storytime-read.png` });
    await click(`#storytime button[data-kid="${i === 2 ? 1 : 0}"]`);
  }
  await click('#storytime button[data-step="read"]');
  await page.waitForFunction(() => document.getElementById("storytime-done"), null, { timeout: 5000 });
  await page.screenshot({ path: `${out}/storytime-done.png` });
  const r = await page.evaluate(() => ({ s: KRPG.storytime.state, b: KRPG.bonds.score("ta"), pic: KRPG.bag.state.inv.kids_drawing, story: KRPG.citizen ? KRPG.citizen.stories().includes("storytime") : true, hub: KRPG.cityHub ? KRPG.cityHub.list().some(a => a[0] === "storytime" || a.id === "storytime") : true }));
  if (!r.s.done || r.s.ch !== 4 || r.s.score !== 2 || r.pic !== 1 || r.b - b0 !== 3 || !r.story) throw Error("done " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, hub: r.hub };
};
