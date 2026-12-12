// 송촌 로봇 시범 운행: 길 짜기, 부딪힘, 하루 한 집
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.robopilot.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&roboany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.roboPilot && KRPG.clock, null, { timeout: 90000 });
  await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.roboPilot.open(); });
  // 버튼으로 잘못된 길(계단 쪽 오른쪽 두 번) 넣고 출발
  for (const k of ["R", "R"]) await page.evaluate(k => document.querySelector(`#robopilot button[data-dir="${k}"]`).click(), k);
  await page.evaluate(() => document.getElementById("robo-go").click());
  await page.waitForFunction(() => /삐빅|Beep/.test(document.getElementById("robopilot").textContent), null, { timeout: 10000 });
  await page.screenshot({ path: `${out}/robopilot.png` });
  for (const k of "DDRRDRDR") await page.evaluate(k => document.querySelector(`#robopilot button[data-dir="${k}"]`).click(), k);
  await page.evaluate(() => document.getElementById("robo-go").click());
  await page.waitForFunction(() => document.getElementById("robo-done"), null, { timeout: 10000 });
  const r1 = await page.evaluate(() => ({ s: { ...KRPG.roboPilot.state }, again: KRPG.roboPilot.run(["D"]) }));
  if (r1.s.map !== 1 || r1.s.bumps !== 1 || r1.again) throw Error("day1 " + JSON.stringify(r1));
  const r2 = await page.evaluate(() => { const S = KRPG.roboPilot.state; S.day = -1; const a = KRPG.roboPilot.run([..."RRDDLLDDRRRR"]); S.day = -1; const b = KRPG.roboPilot.run([..."DDDRRUUURRDDDD"]); return { a, b, s: KRPG.roboPilot.state }; });
  if (!r2.a?.ok || !r2.b?.done || r2.s.map !== 3 || !r2.s.done) throw Error("rest " + JSON.stringify(r2));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
