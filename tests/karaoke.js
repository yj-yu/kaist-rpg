// 코인 노래방: 방 잡기, 좋아하는 장르 곡 부르기(박자 맞춰 치기), 점수, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.karaoke.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&karaokeany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.karaoke && KRPG.specials && KRPG.specials.ready && KRPG.bonds, null, { timeout: 90000 });
  const fave = await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.specials.state.met.ta = 1; for (let i = 0; i < 6 && KRPG.bonds.level("ta") < 1; i++) KRPG.bonds.add("ta", 5); KRPG.karaoke.open(); return KRPG.karaoke.faveOf("ta"); });
  await page.waitForFunction(() => document.querySelector('#karaoke button[data-mate="ta"]'), null, { timeout: 5000 });
  const b0 = await page.evaluate(() => KRPG.bonds.score("ta"));
  await page.evaluate(() => { document.querySelector('#karaoke button[data-mate="ta"]').click(); document.querySelector("#kara-go").click(); });
  await page.waitForFunction(f => document.querySelector(`#karaoke button[data-song="${f}"]`), fave, { timeout: 5000 });
  await page.evaluate(f => document.querySelector(`#karaoke button[data-song="${f}"]`).click(), fave);
  await page.waitForFunction(() => KRPG.karaoke.game && document.querySelector("#karaoke canvas"), null, { timeout: 5000 });
  // 박자 치기는 페이지 안 타이머로(바깥 폴링은 스크린샷, 부하 때 늦어 놓친다)
  await page.evaluate(() => { window.__kara = setInterval(() => { const g = KRPG.karaoke.game; if (!g || g.over) return; const t = performance.now() - g.t0; if (g.notes.some(n => !n.r && n.t - t < 70 && t - n.t < 170)) KRPG.karaoke.hit(); }, 15); });
  await page.waitForTimeout(900); await page.screenshot({ path: `${out}/karaoke.png` });
  await page.waitForFunction(() => document.querySelector("#kara-score"), null, { timeout: 60000, polling: 200 });
  await page.evaluate(() => clearInterval(window.__kara));
  const st = await page.evaluate(() => ({ s: KRPG.karaoke.state, txt: document.querySelector("#kara-score").textContent, ta: KRPG.bonds.score("ta"), next: !!document.querySelector("#kara-next") }));
  if (st.s.songs !== 1 || st.s.best < 50 || st.ta - b0 !== 3 || !st.next) throw Error("state " + JSON.stringify(st) + " b0 " + b0);
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, score: st.s.best };
};
