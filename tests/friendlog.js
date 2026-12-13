// 우정 연대기: 함께한 일 세기(문자 제외), 단계 오른 날, 화면
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.friendlog.v1"); localStorage.removeItem("kaist.bonds.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&missyou=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.friendLog && KRPG.specials && KRPG.specials.ready && KRPG.bonds, null, { timeout: 90000 });
  const r = await page.evaluate(() => {
    KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close());
    KRPG.specials.state.met.ta = 1;
    KRPG.bonds.add("ta", 3, "camping"); KRPG.bonds.add("ta", 3, "camping"); KRPG.bonds.add("ta", 2, "bowling"); KRPG.bonds.add("ta", 9, "text"); KRPG.bonds.add("ta", 20, "zzz");
    const e = KRPG.friendLog.entry("ta"); KRPG.friendLog.open("ta");
    return { e, txt: document.getElementById("friendlog-acts")?.innerText || "" };
  });
  if (r.e.acts[0][0] !== "camping" || r.e.acts[0][1] !== 2 || r.e.acts.some(a => a[0] === "text") || !r.e.acts.some(a => a[0] === "etc") || !Object.keys(r.e.lv).length || !/캠핑/.test(r.txt)) throw Error("log " + JSON.stringify(r));
  await page.screenshot({ path: `${out}/friendlog.png` });
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
