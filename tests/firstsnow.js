// 첫눈 약속: 눈이 오면 친한 친구가 연락, 자리에 가면 고르기, 늦으면 조금만
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.firstsnow.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&weather=snow", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.firstSnow && KRPG.specials && KRPG.specials.ready && KRPG.bonds && KRPG.weather, null, { timeout: 90000 });
  // 친한 친구가 없으면 그해 겨울은 그냥 지나간다
  const r0 = await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); return { a: KRPG.firstSnow.ask(), w: KRPG.firstSnow.state.winter }; });
  if (r0.a !== null || r0.w < 0) throw Error("no friend " + JSON.stringify(r0));
  const b0 = await page.evaluate(() => { const S = KRPG.firstSnow.state; S.winter = -1; KRPG.specials.state.met.ta = 1; for (let i = 0; i < 12 && KRPG.bonds.level("ta") < 2; i++) KRPG.bonds.add("ta", 5); return KRPG.bonds.score("ta"); });
  // onFrame이 눈을 보고 스스로 연락한다
  await page.waitForFunction(() => KRPG.firstSnow.cur, null, { timeout: 30000, polling: 200 });
  const sp = await page.evaluate(() => { const c = KRPG.firstSnow.cur; const s = KRPG.firstSnow.spot(c.id); KRPG.player.pos.x = s.x + 3; KRPG.player.pos.z = s.z; return { c, s }; });
  if (sp.c.id !== "ta") throw Error("friend " + JSON.stringify(sp));
  await page.waitForFunction(() => document.querySelector("#firstsnow button[data-pick]"), null, { timeout: 30000, polling: 200 });
  await page.screenshot({ path: `${out}/firstsnow.png` });
  const fave = "flake"; // 취향이면 +9, 아니면 +6
  await page.evaluate(k => document.querySelector(`#firstsnow button[data-pick="${k}"]`).click(), fave);
  await page.waitForFunction(() => document.querySelector("#firstsnow-done"), null, { timeout: 5000 });
  const st = await page.evaluate(() => ({ s: KRPG.firstSnow.state, b: KRPG.bonds.score("ta"), again: KRPG.firstSnow.ask() }));
  const add = st.b - b0;
  if (st.s.n !== 1 || st.s.cur || st.again || !(add === 6 || add === 9)) throw Error("state " + JSON.stringify(st) + " b0 " + b0);
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
