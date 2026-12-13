// 눈 오는 날 버스: 지하철은 안 됨, 버스면 장면, 다른 창이 열려 있으면 기다렸다 뜸, 하루 한 번
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.snowbus.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&snowbusany=1&firstbus=0&busfriend=0&transitweek=0&buswallet=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.snowBus, null, { timeout: 90000 });
  const a = await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.emit("busRide", { from: "x", to: "noeun", mode: "subway" }); const sub = KRPG.snowBus.state.day; const blocker = document.createElement("dialog"); blocker.id = "blocker"; document.body.append(blocker); blocker.showModal(); KRPG.emit("busRide", { from: "x", to: "noeun", mode: "bus" }); return { sub, cur: KRPG.snowBus.state.cur }; });
  if (a.sub !== -1 || a.cur == null) throw Error("trigger " + JSON.stringify(a));
  await page.waitForTimeout(1200);
  const early = await page.evaluate(() => !!document.querySelector("#snowbus[open]"));
  await page.evaluate(() => document.getElementById("blocker").close());
  await page.waitForSelector("#snowbus[open] button[data-pick='0']", { timeout: 8000 });
  await page.screenshot({ path: `${out}/snowbus.png` });
  await page.evaluate(() => document.querySelector("#snowbus button[data-pick='0']").click());
  await page.waitForSelector("#snowbus-done", { timeout: 8000 });
  const r = await page.evaluate(() => { const n0 = KRPG.snowBus.state.n; KRPG.emit("busRide", { from: "x", to: "noeun", mode: "bus" }); return { n0, cur: KRPG.snowBus.state.cur, seen: KRPG.snowBus.seen() }; });
  if (early || r.n0 !== 1 || r.cur !== null || r.seen !== 1) throw Error("scene " + JSON.stringify({ early, r }));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
