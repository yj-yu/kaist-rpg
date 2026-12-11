// 택시 기사님 이야기: 긴 택시를 내리면 이야기, 맞장구치면 한마디 더와 XP(이야기마다 한 번)
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.taxitalk.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&taxitalk=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.taxiTalk, null, { timeout: 90000 });
  await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.emit("taxiRide", { to: "noeun", fare: 9000, m: 5000 }); });
  await page.waitForFunction(() => document.querySelector("#taxitalk[open] button[data-talk]"), null, { timeout: 8000 });
  await page.evaluate(() => document.querySelector("#taxitalk button[data-talk]").click());
  await page.screenshot({ path: out + "/taxitalk.png" });
  if (await page.evaluate(() => KRPG.taxiTalk.heard()) !== 1) throw Error("heard");
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
