// 의뢰 게시판: 오늘의 의뢰, 받기(최대 둘), 동네 도착과 건물 카드로 단계, 보수
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error") errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); ["kaist.board.v1", "kaist.wallet.v1"].forEach(k => localStorage.removeItem(k)); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low", { waitUntil: "commit" });
  // 동네 목록은 캠퍼스 첫 화면에서 미리 받지 않는다(campus-board.js). 시험에서는 직접 받는다.
  await page.waitForFunction(() => window.KRPG && KRPG.board && KRPG.transit?.load, null, { timeout: 90000 });
  await page.evaluate(() => KRPG.transit.load(true));
  await page.waitForFunction(() => KRPG.transit?.places?.()?.length, null, { timeout: 30000 });
  await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); });
  await page.evaluate(() => KRPG.board.open());
  await page.waitForSelector("#board[open]");
  await page.screenshot({ path: `${out}/board.png` });
  const qs = await page.evaluate(() => KRPG.board.today().filter(Boolean).map(q => ({ id: q.id, kind: q.kind, steps: q.steps, won: q.won })));
  if (qs.length < 3) throw Error("quests " + qs.length);
  const pickQ = qs.find(q => q.kind === "deliv" || q.kind === "escort");
  await page.click(`#board button[data-take="${pickQ.id}"]`);
  const others = qs.filter(q => q.id !== pickQ.id);
  await page.evaluate(ids => ids.forEach(id => KRPG.board.take(id)), others.map(q => q.id));
  if (await page.evaluate(() => KRPG.board.state.taken.length) !== 2) throw Error("max 2");
  const goal = await page.evaluate(() => (KRPG.goalHooks || []).map(f => { try { return f(); } catch (e) { return null; } }).filter(Boolean).some(r => r.ic === "📋"));
  if (!goal) throw Error("goal");
  const w0 = await page.evaluate(() => KRPG.wallet.balance());
  for (const st of pickQ.steps) {
    if (st.k === "go") await page.evaluate(to => KRPG.emit("busRide", { to }), st.to);
    else await page.evaluate(code => { const B = KRPG.buildings.find(B => B.b.d === code); KRPG.emit("visit", { B, first: false }); }, st.code);
  }
  const s = await page.evaluate(() => ({ done: KRPG.board.state.done, w: KRPG.wallet.balance(), total: KRPG.board.state.total }));
  if (!s.done[pickQ.id] || s.w - w0 !== pickQ.won) throw Error("done " + JSON.stringify([s, pickQ.won, w0]));
  if (errs.length) throw Error("errors: " + errs.join(" | "));
};
