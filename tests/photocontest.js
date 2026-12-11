// 사진 공모전: 주제 건물을 화면에 담고 시간대를 맞추면 점수, 최고 기록과 작은 사진이 남는다
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error") errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.photoContest && KRPG.specials?.ready, null, { timeout: 90000 });
  const th = await page.evaluate(() => KRPG.photoContest.themes());
  if (th.length !== 3) throw Error("themes " + th.length);
  const t = th[0];
  await page.evaluate(t => {
    KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close());
    KRPG.clock.setTime(Math.floor(t.h[0] % 24), Math.round((t.h[0] % 1) * 60) + 10);
    const B = KRPG.buildings.find(B => B.b.d === t.b); KRPG.player.pos.x = B.c[0]; KRPG.player.pos.z = B.c[1] + 65; KRPG.player.cam.yaw = 0;
  }, t);
  await page.waitForTimeout(2500);
  await page.evaluate(() => { KRPG.specials.state.q.photog = 0; });
  const r = await page.evaluate(id => KRPG.photoContest.shoot(id), t.id);
  await page.evaluate(id => KRPG.photoContest.shoot(id), t.id);
  console.log(t.id, JSON.stringify(r));
  if (!r.inView || r.parts.time !== 40 || r.total < 50) throw Error("bad score");
  const st = await page.evaluate(id => KRPG.photoContest.state.best[id], t.id);
  if (!st || st.s !== r.total || !/^data:image\/jpeg/.test(st.img || "")) throw Error("best not saved");
  // 뒤를 보면 0점
  await page.evaluate(() => { KRPG.player.cam.yaw = Math.PI; });
  await page.waitForTimeout(600);
  const r2 = await page.evaluate(id => KRPG.photoContest.shoot(id), t.id);
  if (r2.inView || r2.total) throw Error("facing away scored " + JSON.stringify(r2));
  if (!await page.evaluate(() => KRPG.specials.state.done.photog)) throw Error("photog request not done");
  // 60점 넘은 사진은 엽서로: 만난 인물 친밀도 +1
  if (r.total >= 60) {
    const aff0 = await page.evaluate(() => { KRPG.specials.state.met.oracle = 1; return KRPG.specials.state.aff.oracle || 0; });
    await page.evaluate(() => KRPG.photoContest.open());
    await page.click("#photocontest button:has-text('엽서로 보내기')");
    await page.click("#photocontest button:has-text('예언가')");
    const aff1 = await page.evaluate(() => KRPG.specials.state.aff.oracle || 0);
    if (aff1 !== aff0 + 1) throw Error("postcard aff " + aff0 + " " + aff1);
    await page.evaluate(() => document.getElementById("photocontest").close());
  }
  await page.evaluate(() => KRPG.photoContest.open());
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${out}/photocontest.png` });
  // 주가 바뀌면 지난주 기록은 비운다
  const left = await page.evaluate(() => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.clock.advance?.(7 * 24 * 60); KRPG.photoContest.themes(); return Object.keys(KRPG.photoContest.state.best).length; });
  console.log("best after week change", left);
  if (errs.length) throw Error("errors: " + errs.join(" | "));
};
