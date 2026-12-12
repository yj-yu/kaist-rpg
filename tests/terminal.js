// 터미널 배웅: 부탁, 좋아하는 간식, 사흘 뒤 고향 먹을거리
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.terminal.v1"); localStorage.removeItem("kaist.bag.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&terminalany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.terminal && KRPG.bag && KRPG.specials && KRPG.specials.ready && KRPG.bonds && KRPG.bonds.GIFTS, null, { timeout: 90000 });
  const pre = await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.specials.state.met.ta = 1; for (let i = 0; i < 6 && KRPG.bonds.level("ta") < 1; i++) KRPG.bonds.add("ta", 5); const a = KRPG.terminal.ask("ta"); KRPG.terminal.open(); return { a: !!a, b: KRPG.bonds.score("ta"), like: (KRPG.bonds.likes("ta").filter(k => ["coffee","snack","meal","book"].includes(k))[0]) || "coffee" }; });
  if (!pre.a) throw Error("ask failed");
  await page.waitForFunction(k => document.querySelector(`#terminal button[data-snack="${k}"]`), pre.like, { timeout: 5000 });
  await page.screenshot({ path: `${out}/terminal.png` });
  await page.evaluate(k => document.querySelector(`#terminal button[data-snack="${k}"]`).click(), pre.like);
  await page.waitForFunction(() => document.querySelector("#terminal-done"), null, { timeout: 5000 });
  const st = await page.evaluate(() => { const s1 = JSON.parse(JSON.stringify(KRPG.terminal.state)); const b = KRPG.bonds.score("ta"); const r = KRPG.terminal.back(); return { s1, b, r: !!r, inv: KRPG.bag.state.inv, s2: KRPG.terminal.state }; });
  if (st.s1.n !== 1 || !st.s1.away || st.s1.cur || !st.r || st.s2.away || !Object.keys(st.inv).some(k => k.startsWith("hometown_")) || st.b - pre.b < 4) throw Error("state " + JSON.stringify(st) + " pre " + JSON.stringify(pre));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, liked: st.s1.liked };
};
