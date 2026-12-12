// 롤링페이퍼: 학기 동안 함께한 일 모으기, 종강 때 한 줄씩, 휴대폰 앱과 배지
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.rollingpaper.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.rollingPaper && KRPG.specials && KRPG.specials.ready && KRPG.bonds && KRPG.phone, null, { timeout: 90000 });
  const r = await page.evaluate(() => {
    KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close());
    KRPG.rollingPaper.state.cur = {};
    for (const id of ["ta", "freshman"]) KRPG.specials.state.met[id] = 1;
    KRPG.bonds.add("ta", 3, "movie"); KRPG.bonds.add("ta", 4, "movie"); KRPG.bonds.add("ta", 2, "taste");
    KRPG.bonds.add("freshman", 2, "weirdthing");
    KRPG.emit("endTerm", { sem: 0, friends: ["ta"] });
    const p = KRPG.rollingPaper.state.papers[0];
    return { p, unread: KRPG.rollingPaper.state.unread, cur: KRPG.rollingPaper.cur, apps: KRPG.phone.apps() };
  });
  if (!r.p || r.p[0][0] !== "ta" || r.p[0][1] !== "movie" || r.p[1][1] !== null || r.unread !== 0 || Object.keys(r.cur).length || !r.apps.includes("paper")) throw Error("make " + JSON.stringify(r));
  await page.evaluate(() => KRPG.rollingPaper.open());
  await page.waitForFunction(() => document.querySelector('#rollingpaper [data-from="ta"]'), null, { timeout: 5000 });
  await page.screenshot({ path: `${out}/rollingpaper.png` });
  const u = await page.evaluate(() => KRPG.rollingPaper.state.unread);
  if (u !== null) throw Error("unread " + u);
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
