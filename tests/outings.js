// 나들이 이야기: 칼국수 예언(버스로 대전역, 선택과 결제, 돌아와 예언가와 대화)
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); ["kaist.outings.v1", "kaist.transit.v1", "kaist.wallet.v1"].forEach(k => localStorage.removeItem(k)); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&busfast&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.outings && KRPG.specials?.state, null, { timeout: 90000 });
  await page.evaluate(() => KRPG.outings.load());
  await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); });
  const closeAll = () => page.evaluate(() => document.querySelectorAll("dialog[open]").forEach(d => d.close()));
  // 만나기 전에는 잠김
  await page.evaluate(() => KRPG.outings.open());
  await page.waitForSelector("#outings[open]");
  if (await page.$('#outings button[data-out="kalguksu"]')) throw Error("should be locked");
  await page.evaluate(() => { KRPG.specials.open("oracle"); });
  await closeAll();
  await page.evaluate(() => KRPG.outings.open());
  await page.click('#outings button[data-out="kalguksu"]');
  if ((await page.evaluate(() => KRPG.outings.state.cur))?.id !== "kalguksu") throw Error("start");
  await closeAll();
  const w0 = await page.evaluate(() => KRPG.wallet.balance());
  await page.evaluate(() => { const P = KRPG.player.pos; P.x = 171; P.z = 540.8; });
  const r = await page.evaluate(() => KRPG.transit.ride("station-market"));
  if (!r.ok) throw Error("ride " + JSON.stringify(r));
  await page.waitForSelector('#outings[open] button[data-opt="1"]', { timeout: 10000 });
  await page.screenshot({ path: `${out}/outings-arrive.png` });
  await page.click('#outings button[data-opt="1"]');
  let s = await page.evaluate(() => ({ i: KRPG.outings.state.cur?.i, w: KRPG.wallet.balance() }));
  if (s.i !== 1 || w0 - s.w !== r.cost + 8000) throw Error("pay " + JSON.stringify([w0, s, r]));
  await closeAll();
  // A repeated arrival notification while the scene is pending must not skip the next conversation.
  await page.evaluate(() => {
    let repeated = false;
    KRPG.on("busRide", e => {
      if (e?.to !== "kaist" || repeated) return;
      repeated = true;
      KRPG.emit("busRide", e);
    });
  });
  const back = await page.evaluate(() => KRPG.transit.ride("kaist"));
  if (!back.ok) throw Error("back");
  await page.waitForFunction(() => KRPG.outings.state.cur?.i === 2, null, { timeout: 10000 });
  await closeAll();
  await page.waitForTimeout(1200);
  const pending = await page.evaluate(() => ({ i: KRPG.outings.state.cur?.i, done: KRPG.outings.state.done.kalguksu }));
  if (pending.i !== 2 || pending.done) throw Error("duplicate arrival skipped conversation " + JSON.stringify(pending));
  const xp0 = await page.evaluate(() => KRPG.rpg.state.xp);
  await page.evaluate(() => KRPG.specials.open("oracle"));
  await page.waitForTimeout(300);
  await page.evaluate(() => document.querySelectorAll("dialog[open]").forEach(d => { if (d.id !== "outings") d.close(); }));
  await page.waitForFunction(() => KRPG.outings.state.done.kalguksu, null, { timeout: 10000 });
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${out}/outings-done.png` });
  const xp = await page.evaluate(() => KRPG.rpg.state.xp);
  if (xp - xp0 < 120) throw Error("xp " + (xp - xp0));
  if (errs.length) throw Error("errors: " + errs.join(" | "));
};
