// 택시: 요금 계산, 캠퍼스 건물로 타고 가기, 동네로 가기, 운전 중 콜(가짜 운전 상태)
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); ["kaist.taxi.v1", "kaist.wallet.v1"].forEach(k => localStorage.removeItem(k)); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&busfast", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.taxi && KRPG.transit && KRPG.wallet, null, { timeout: 90000 });
  await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); });
  const f = await page.evaluate(() => [KRPG.taxi.fare(1000), KRPG.taxi.fare(1600), KRPG.taxi.fare(1732), KRPG.taxi.fare(3000)]);
  if (f[0] !== 4300 || f[1] !== 4300 || f[2] !== 4400 || f[3] !== 5400) throw Error("fare " + f);
  await page.evaluate(() => KRPG.taxi.open());
  await page.waitForSelector("#taxi[open] button[data-to]");
  await page.fill("#taxi input", "noeun");
  await page.waitForTimeout(200);
  await page.screenshot({ path: `${out}/taxi.png` });
  const w0 = await page.evaluate(() => KRPG.wallet.balance());
  await page.click('#taxi button[data-to="noeun"]');
  await page.waitForFunction(() => !document.getElementById("taxi-ride"), null, { timeout: 40000 });
  const p = await page.evaluate(() => [KRPG.player.pos.x, KRPG.player.pos.z, KRPG.wallet.balance(), KRPG.taxi.state.rides]);
  if (Math.hypot(p[0] + 3788.2, p[1] - 51.1) > 30 || p[3] !== 1 || !(w0 - p[2] > 4300)) throw Error("ride " + p + " " + w0);
  // 운전 중 콜: 차에 탄 것처럼 흉내 내고 손님 태우고 내리기
  await page.evaluate(() => { const P = KRPG.player.pos; P.x = 0; P.z = 0; window.__taxiTestDrive = true; });
  let job = null;
  for (let i = 0; i < 6 && !job; i++) { job = await page.evaluate(() => { const j = KRPG.taxi.call(); return j && { a: j.a.b.d, b: j.b.b.d }; }); if (!job) await page.evaluate(i => { KRPG.player.pos.x = [100, -200, 200, -100, 300, 50][i]; }, i); }
  if (!job) throw Error("no call");
  const go = code => page.evaluate(c => { const B = KRPG.buildings.find(B => B.b.d === c), q = B.p[0], dx = q[0] - B.c[0], dz = q[1] - B.c[1], l = Math.hypot(dx, dz); KRPG.player.pos.x = q[0] + dx / l * 4; KRPG.player.pos.z = q[1] + dz / l * 4; KRPG.player.speed = 0; }, code);
  await go(job.a); await page.waitForFunction(() => KRPG.taxi.job()?.stage === 1, null, { timeout: 10000 });
  const e0 = await page.evaluate(() => KRPG.wallet.balance());
  await go(job.b); await page.waitForFunction(() => !KRPG.taxi.job(), null, { timeout: 10000 });
  const e1 = await page.evaluate(() => KRPG.wallet.balance());
  if (!(e1 - e0 >= 3000) || await page.evaluate(() => KRPG.taxi.state.jobs) !== 1) throw Error("job pay " + [e0, e1]);
  if (errs.length) throw Error("errors: " + errs.join(" | "));
};
