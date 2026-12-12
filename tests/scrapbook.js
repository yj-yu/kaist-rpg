// 추억 앨범: 이벤트가 장면으로 쌓이고 휴대폰 앱으로 열림
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.scrapbook.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.scrapbook && KRPG.phone && KRPG.specials && KRPG.specials.ready, null, { timeout: 90000 });
  await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.emit("mt", { ids: ["ta", "grad7"], talk: "ta" }); KRPG.emit("sportsDay", { win: false }); KRPG.emit("trainTrip", { city: "busan", mate: "ta" }); KRPG.emit("bondLevel", { id: "ta", lv: 3 }); });
  const n = await page.evaluate(() => KRPG.scrapbook.list().length);
  if (n !== 3) throw Error("pages " + n);
  await page.evaluate(() => KRPG.phone.open());
  await page.waitForFunction(() => [...document.querySelectorAll("#phone button")].some(b => /앨범|Album/.test(b.textContent)), null, { timeout: 5000 });
  await page.evaluate(() => [...document.querySelectorAll("#phone button")].find(b => /앨범|Album/.test(b.textContent)).click());
  await page.waitForFunction(() => document.querySelectorAll("#scrapbook .pg").length === 3, null, { timeout: 5000 });
  await page.screenshot({ path: `${out}/scrapbook.png` });
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
