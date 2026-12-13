// 팟캐스트: 휴대폰 앱, 진행자 고르기, 이번 주 한 일 주제 ✨, 진행자 취향 맞추면 호흡, 한 주 한 편, 정 +, 5화 사연
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.podcast.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.podcast && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const f = await page.evaluate(() => {
    KRPG.closeCard?.(); document.querySelectorAll("dialog[open]").forEach(d => d.close());
    const id = KRPG.specials.list()[2].id; KRPG.specials.state.met[id] = 1; while (KRPG.bonds.level(id) < 2) KRPG.bonds.add(id, 3, "t");
    KRPG.emit("busRide", { from: "kaist", to: "noeun", mode: "bus" });
    KRPG.podcast.open(); return { id, s0: KRPG.bonds.score(id), like: KRPG.podcast.likes(id) };
  });
  await page.evaluate(id => document.querySelector(`#podcast button[data-host="${id}"]`).click(), f.id);
  const tp = await page.evaluate(() => KRPG.podcast.topics());
  if (tp[0][0] !== "bus" || !tp[0][2]) throw Error("topics " + JSON.stringify(tp));
  await page.evaluate(() => document.querySelector('#podcast button[data-topic="bus"]').click());
  for (let i = 0; i < 3; i++) await page.evaluate(k => document.querySelector(`#podcast button[data-talk="${k}"]`).click(), f.like);
  await page.waitForSelector("#podcast-say");
  await page.screenshot({ path: `${out}/podcast.png` });
  // 1 + 2 + 2 + 2 = 7 → 6 상한, 셋 다 같으면 -1 → 5
  const a = await page.evaluate(id => ({ st: { ...KRPG.podcast.state }, s1: KRPG.bonds.score(id), again: KRPG.podcast.canRecord(), say: document.querySelector("#podcast-say").textContent }), f.id);
  if (a.st.ep !== 1 || a.again || !(a.s1 >= f.s0 + 2) || !(a.st.listeners > 30)) throw Error("ep1 " + JSON.stringify({ a, f }));
  // 다음 주 넷 더: 5화에 사연
  const b = await page.evaluate(like => { const P = KRPG.podcast, o = []; for (let w = 0; w < 4; w++) { KRPG.clock.advance(1440 * 7); const t = P.topics()[0][0]; P.start(t); let r; for (const k of ["agree", "debate", "story"]) r = P.talk(k); o.push(r.end); } return o; }, f.like);
  if (b[3].ep !== 5 || !b[3].letter || b[0].letter) throw Error("ep5 " + JSON.stringify(b));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
