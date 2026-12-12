// 이야기 지도: 목록 스물, 시민 이야기와 같은 id, 동네별 묶음, 8개 보상, 휴대폰 앱
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.storymap.v1"); localStorage.setItem("kaist.mural.v1", JSON.stringify({ ch: 4, done: 1 })); localStorage.setItem("kaist.otter.v1", JSON.stringify({ ch: 4, done: 1 })); localStorage.setItem("kaist.puffer.v1", JSON.stringify({ ch: 2 })); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.storyMap && KRPG.citizen && KRPG.transit, null, { timeout: 90000 });
  await page.evaluate(() => KRPG.transit.load());
  const r = await page.evaluate(() => {
    KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close());
    const ls = KRPG.storyMap.list(), ids = ls.map(x => x.id);
    KRPG.storyMap.open();
    const rows = document.querySelectorAll("#storymap [data-story]").length;
    const mural = ls.find(x => x.id === "mural"), puff = ls.find(x => x.id === "puffer");
    return { n: ls.length, rows, mural: mural.done, puffStarted: puff.started && !puff.done, done: KRPG.storyMap.done(), openBtn: !!document.querySelector('#storymap [data-story="puffer"] button') };
  });
  await page.screenshot({ path: `${out}/storymap.png` });
  if (r.n !== 20 || r.rows !== 20 || !r.mural || !r.puffStarted || r.done !== 2 || !r.openBtn) throw Error("list " + JSON.stringify(r));
  // 시민 이야기 id 가운데 지도에 없는 것이 없어야 한다
  const miss = await page.evaluate(() => { const src = [...document.scripts].map(s => s.src).find(s => /campus-citizen/.test(s)); return fetch(src).then(x => x.text()).then(t => { const ids = [...t.matchAll(/^    \["([a-z0-9]+)", /gm)].map(m => m[1]); const have = new Set(KRPG.storyMap.list().map(x => x.id)); return ids.filter(i => !have.has(i)); }); });
  if (miss.length) throw Error("missing in map " + miss);
  const t = await page.evaluate(() => { let ev = []; KRPG.on("storyMap", e => ev.push(e.n)); const o = KRPG.citizen.stories, ids8 = KRPG.storyMap.list().slice(0, 8).map(x => x.id); KRPG.citizen.stories = () => ids8; KRPG.storyMap.award(); KRPG.citizen.stories = o; return { ev, got: KRPG.storyMap.state.got }; });
  if (t.ev.join() !== "8" || !t.got[8]) throw Error("tier " + JSON.stringify(t));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
