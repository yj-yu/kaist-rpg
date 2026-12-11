// 다툼 중재: 두 사람 이야기를 듣고 공평하게 풀면 둘 다 우정 +8
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.spats.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.spats && KRPG.spats.list().length === 5 && KRPG.bonds && KRPG.specials?.state, null, { timeout: 90000 });
  await page.evaluate(() => KRPG.bonds.load?.());
  const closeAll = () => page.evaluate(() => { KRPG.closeCard?.(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); });
  await closeAll();
  if (!await page.evaluate(() => KRPG.spats.start(3))) throw Error("start");
  if (!await page.evaluate(() => KRPG.goalHooks.map(f => { try { return f(); } catch (e) { return null; } }).some(r => r && r.ic === "⚔️"))) throw Error("goal");
  const b0 = await page.evaluate(() => [KRPG.bonds.score("stargazer"), KRPG.bonds.score("ghostclub")]);
  await page.evaluate(() => KRPG.emit("specialTalk", { id: "stargazer" }));
  await page.waitForSelector("#spats[open] .say", { timeout: 5000 });
  await closeAll();
  if (await page.evaluate(() => KRPG.spats.resolve(0))) throw Error("resolve before both");
  await page.evaluate(() => KRPG.emit("specialTalk", { id: "ghostclub" }));
  await page.waitForSelector("#spats[open] button[data-spat='0']", { timeout: 5000 });
  await page.screenshot({ path: out + "/spats.png" });
  await page.click("#spats button[data-spat='0']");
  const b1 = await page.evaluate(() => [KRPG.bonds.score("stargazer"), KRPG.bonds.score("ghostclub")]);
  if (b1[0] - b0[0] !== 8 || b1[1] - b0[1] !== 8) throw Error("bond " + b0 + " " + b1);
  const st = await page.evaluate(() => KRPG.spats.state);
  if (st.cur || st.n !== 1 || st.fair !== 1) throw Error("state " + JSON.stringify(st));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
