// 화재 대피 훈련: 경보, 계단/노트북 고르기, 표지까지 가면 도착, 엘리베이터는 20초 손해, 칭호
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.firedrill.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.fireDrill && KRPG.titles && KRPG.assemblyPoints?.signs?.length > 2, null, { timeout: 90000 });
  let evs = []; await page.exposeFunction("fdEv", e => { evs.push(e); });
  await page.evaluate(() => KRPG.on("fireDrill", e => window.fdEv(e)));
  const a = await page.evaluate(() => {
    document.querySelectorAll("dialog[open]").forEach(d => d.close());
    const s = KRPG.assemblyPoints.signs[0]; KRPG.player.pos.x = s.x + 30; KRPG.player.pos.z = s.z;
    KRPG.fireDrill.start(s); const t = document.querySelector("#firedrill").innerText;
    document.querySelector('#firedrill [data-stairs="1"]').click(); document.querySelector('#firedrill [data-laptop="0"]').click(); document.querySelector('#firedrill [data-go]').click();
    const far = KRPG.fireDrill.arrive();
    KRPG.player.pos.x = s.x + 2; KRPG.player.pos.z = s.z;
    return { t, far, s: { x: s.x, z: s.z } };
  });
  await page.waitForFunction(() => document.querySelector("#firedrill[open]") && /대피 장소 도착/.test(document.querySelector("#firedrill").innerText), null, { timeout: 15000 });
  await page.screenshot({ path: `${out}/firedrill.png` });
  const b = await page.evaluate(() => ({ st: KRPG.fireDrill.state, ti: KRPG.titles.count("drillGood"), t: document.querySelector("#firedrill").innerText }));
  if (!/비상벨/.test(a.t) || a.far !== null || b.st.good !== 1 || b.ti !== 1 || !/모범적인/.test(b.t)) throw Error("stairs " + JSON.stringify({ a, b }));
  const c = await page.evaluate(() => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); const s = KRPG.assemblyPoints.signs[1]; KRPG.fireDrill.start(s); KRPG.fireDrill.choose(false, true); KRPG.player.pos.x = s.x; KRPG.player.pos.z = s.z + 1; return KRPG.fireDrill.arrive(); });
  if (!c || c.sec < 30 || c.ok || c.stairs) throw Error("elevator " + JSON.stringify(c));
  await page.waitForTimeout(300);
  if (evs.filter(e => e.step === "done").length !== 2) throw Error("evs " + JSON.stringify(evs));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
