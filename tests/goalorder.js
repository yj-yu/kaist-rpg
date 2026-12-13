// 목표판 순서: 메인 이야기 → 급한 일(urgent) → 보통 → 나중(later), 접힌 줄 밖으로 급한 일이 밀리지 않음
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.refreshGoals && KRPG.goalHooks?.length > 20, null, { timeout: 90000 });
  const r = await page.evaluate(() => {
    for (let i = 0; i < 8; i++) KRPG.goalHooks.push(() => ({ ic: "🧪", t: "보통" + i, m: "" }));
    KRPG.goalHooks.push(() => ({ ic: "🧪", t: "나중", m: "", later: true }));
    KRPG.goalHooks.push(() => ({ ic: "🧪", t: "급함", m: "", urgent: true }));
    KRPG.refreshGoals();
    return [...document.querySelectorAll(".qr.on .t")].map(x => x.textContent);
  });
  const iu = r.indexOf("급함");
  if (iu < 0 || iu > 2 || r.includes("나중")) throw Error("order " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
