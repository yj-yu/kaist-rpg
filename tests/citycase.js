// 시내 사건 수첩: 첫 사건 단서 동네 세 곳을 버스로 돌고 목표판 줄로 조사, 정답 지목
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.citycase.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&busfast&busnight&meetup=0&dropby=0&sos=0&cityask=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.cityCase && KRPG.transit, null, { timeout: 90000 });
  await page.evaluate(async () => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); await KRPG.transit.load(); const H = KRPG.transit.HOME; KRPG.player.pos.x = H.x + 3; KRPG.player.pos.z = H.z; });
  const ids = await page.evaluate(() => Object.keys(KRPG.cityCase.CASES[0][3]));
  for (const id of ids) {
    const r = await page.evaluate(id => KRPG.transit.ride(id), id);
    if (!r.ok) throw Error("ride " + id + " " + JSON.stringify(r));
    await page.evaluate(() => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.cityCase.open(); });
    await page.waitForFunction(id => KRPG.cityCase.state.got[id], id, { timeout: 5000 });
  }
  await page.waitForFunction(() => document.querySelector('#citycase button[data-opt="1"]'), null, { timeout: 5000 });
  await page.screenshot({ path: `${out}/citycase.png` });
  await page.evaluate(() => document.querySelector('#citycase button[data-opt="0"]').click());
  if ((await page.evaluate(() => KRPG.cityCase.state.tries)) !== 1) throw Error("wrong guess not counted");
  await page.waitForFunction(() => document.querySelector('#citycase button[data-opt="1"]'), null, { timeout: 5000 });
  await page.evaluate(() => document.querySelector('#citycase button[data-opt="1"]').click());
  const st = await page.evaluate(() => KRPG.cityCase.state);
  if (st.i !== 1 || st.solved !== 1 || st.first !== 0 || Object.keys(st.got).length) throw Error("state " + JSON.stringify(st));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
