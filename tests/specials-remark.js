// 특수 인물이 내가 한 일(낚시 기록 등)을 알아보고 한마디 한다
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.specials?.ready && KRPG.fishing, null, { timeout: 90000 });
  const t = await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.fishing.land("goldcarp", 60); KRPG.specials.open("angler"); return document.querySelector("#specials .say").textContent; });
  console.log(t);
  if (!/황금 잉어/.test(t)) throw Error("no remark");
  if (errs.length) throw Error(errs.join("|"));
};
