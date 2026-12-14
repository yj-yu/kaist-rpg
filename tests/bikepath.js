// 갑천 자전거길: sim 순수(보통 47분, 다 쌩쌩이면 힘 바닥, 느긋 둘 쉬면 1시간 넘음), 1시간 넘으면 타슈 요금, 친구 편한 속도 맞추면 우정, 하루 한 번
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.bikepath.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&bikepathany=1&mycold=0&abroad=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.bikePath && KRPG.specials?.list?.().length > 5 && KRPG.wallet, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => { const s = KRPG.bikePath.sim; return [s({ p: [1, 1, 1, 1, 1, 1] }), s({ p: [2, 2, 2, 2, 2, 2] }), s({ p: [0, 0, 0, 0, 0, 0], stop: { 2: 1, 4: 1 } }), s({ p: [0, 0, 0, 0, 0, 0] }, 0)]; });
  if (v[0].min !== 47 || v[0].walked.length || !v[1].walked.length || v[2].min <= 60 || v[3].together !== 6) throw Error("sim " + JSON.stringify(v));
  // 친구 편한 속도로 맞추고 쉬기 하나
  const a = await page.evaluate(() => {
    window.__bp = []; KRPG.on("bikePath", e => __bp.push(e));
    const id = KRPG.specials.list()[3].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t"); KRPG.wallet.earn(50000, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.bikePath.open();
    return { id, pace: KRPG.bikePath.pace(id), p0: KRPG.bonds.score(id), w0: KRPG.wallet.balance() };
  });
  await click(`#bikepath button[data-mate="${a.id}"]`);
  for (let i = 0; i < 6; i++) await click(`#bikepath button[data-pace="${i}:${a.pace}"]`);
  await click('#bikepath button[data-stop="2"]');
  await page.screenshot({ path: `${out}/bikepath.png` });
  const exp = await page.evaluate(p => KRPG.bikePath.sim({ p: [p, p, p, p, p, p], stop: { 2: 1 } }, p), a.pace);
  await click("#bikepath button[data-go]");
  const b = await page.evaluate(id => ({ s: KRPG.bikePath.state, ev: __bp.slice(), p: KRPG.bonds.score(id), w: KRPG.wallet.balance(), again: KRPG.bikePath.ride({ p: [1, 1, 1, 1, 1, 1] }), txt: document.querySelector("#bikepath").innerText }), a.id);
  const fee = exp.min <= 60 ? 0 : Math.ceil((exp.min - 60) / 30) * 500;
  if (b.s.last.min !== exp.min || b.s.last.fee !== fee || a.w0 - b.w !== fee || b.s.last.stops !== 1 || b.ev.length !== 1 || b.ev[0].mate !== a.id || b.ev[0].together !== 6 - exp.walked.length || b.p <= a.p0 || b.again !== null || !b.txt.includes("도착")) throw Error("ride " + JSON.stringify({ a, b, exp }));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
