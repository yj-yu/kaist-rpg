// 목표판: later 목표는 지금 할 수 있는 목표 아래로
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.refreshGoals && document.querySelector("#qn-tracker"), null, { timeout: 90000 });
  const r = await page.evaluate(() => {
    KRPG.goalHooks.unshift(() => ({ ic: "🧪", t: "LATER-GOAL", m: "x", later: true }));
    KRPG.goalHooks.push(() => ({ ic: "🧫", t: "NOW-GOAL", m: "y" }));
    KRPG.refreshGoals();
    const ts = [...document.querySelectorAll("#qn-tracker .qr .t")].map(e => e.textContent);
    return { a: ts.indexOf("NOW-GOAL"), b: ts.indexOf("LATER-GOAL"), ts };
  });
  if (r.a < 0 || (r.b >= 0 && r.b < r.a)) throw Error("order " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
