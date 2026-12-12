// 이어 준 인연: 모임에서 처음 만난 둘 중 하나와 세 번(다른 날) 이야기하면 둘이 친구가 된다
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.friendweb.v1"); localStorage.setItem("kaist.gathering.v1", JSON.stringify({ last: -99, cur: null, total: 1, met: { "goose|oracle": 1 } })); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&noteerrand=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.friendWeb && KRPG.specials?.ready && KRPG.bonds, null, { timeout: 90000 });
  const b0 = await page.evaluate(() => { KRPG.closeCard(); for (const id of ["goose", "oracle"]) KRPG.specials.state.met[id] = 1; return KRPG.bonds.score("goose"); });
  const ev = await page.evaluate(() => new Promise(r => {
    KRPG.on("friendWeb", e => r(e));
    for (let k = 0; k < 3; k++) { KRPG.friendWeb.state.day = {}; KRPG.emit("specialTalk", { id: k % 2 ? "goose" : "oracle" }); }
  }));
  if (ev.a !== "goose" || ev.b !== "oracle") throw Error("ev " + JSON.stringify(ev));
  if (await page.evaluate(() => KRPG.bonds.score("goose")) < b0 + 5) throw Error("bond");
  await page.evaluate(() => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.bonds.open(); });
  await page.waitForSelector("#friendweb-row", { timeout: 3000 });
  await page.screenshot({ path: out + "/friendweb.png" });
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
