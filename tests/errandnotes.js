// 쪽지 심부름: 친한 인물과 이야기하면 쪽지, 받는 사람과 이야기하면 전달과 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.noteErrand.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&noteerrand=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.noteErrand && KRPG.specials?.ready && KRPG.bonds, null, { timeout: 90000 });
  await page.evaluate(async () => {
    KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close());
    await KRPG.bonds.load?.();
    for (const id of ["grad7", "ta"]) KRPG.specials.state.met[id] = 1;
    KRPG.bonds.add("grad7", 20, "test");
    KRPG.specials.open("grad7");
  });
  await page.waitForFunction(() => KRPG.noteErrand.cur(), null, { timeout: 5000 });
  const c = await page.evaluate(() => KRPG.noteErrand.cur());
  if (c.from !== "grad7" || c.to !== "ta" || c.k !== "lab") throw Error("cur " + JSON.stringify(c));
  const b0 = await page.evaluate(() => KRPG.bonds.score("ta"));
  await page.evaluate(() => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.specials.open("ta"); });
  await page.waitForFunction(() => !KRPG.noteErrand.cur(), null, { timeout: 5000 });
  await page.waitForTimeout(300);
  await page.screenshot({ path: out + "/errandnotes.png" });
  const b1 = await page.evaluate(() => KRPG.bonds.score("ta"));
  if (b1 < b0 + 3 || (await page.evaluate(() => KRPG.noteErrand.state.total)) !== 1) throw Error("deliver");
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
