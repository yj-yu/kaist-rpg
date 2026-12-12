// 시내 길 묻는 여행자: 동네에 내리면 목표판 줄, 정답 동네 고르기
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.cityask.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&busfast&meetup=0&dropby=0&sos=0&cityask=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.cityAsk && KRPG.transit, null, { timeout: 90000 });
  await page.evaluate(async () => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.clock.setTime(11, 0); await KRPG.transit.load(); const H = KRPG.transit.HOME; KRPG.player.pos.x = H.x + 3; KRPG.player.pos.z = H.z; KRPG.transit.ride("noeun"); });
  await page.waitForFunction(() => KRPG.cityAsk.cur(), null, { timeout: 30000 });
  await page.evaluate(() => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.cityAsk.open(); });
  await page.waitForSelector("#cityask button[data-opt]", { timeout: 5000, state: "attached" });
  await page.screenshot({ path: `${out}/cityask.png` });
  const i = await page.evaluate(() => { const c = KRPG.cityAsk.cur(); return c.opts.indexOf(c.right); });
  await page.evaluate(i => document.querySelector(`#cityask button[data-opt="${i}"]`).click(), i);
  const st = await page.evaluate(() => KRPG.cityAsk.state);
  if (st.n !== 1 || st.ok !== 1) throw Error("state " + JSON.stringify(st));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
