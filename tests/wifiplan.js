// 와이파이 자리 잡기: cover(문으로 이어진 방), make(욕심 손해), 안 잡힌 방 → 거절, 친구가 한 대, 가장 좋은 답 → 별 둘, 수고비, 이벤트, 우정, 건물 카드
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.wifiplan.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&wifiplanany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.wifiPlan && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const room = i => page.evaluate(i => document.querySelector(`#wifiplan rect[data-room="${i}"]`).dispatchEvent(new MouseEvent("click", { bubbles: true })), i);
  const v = await page.evaluate(() => {
    const W = KRPG.wifiPlan, bad = [];
    const P = { doors: [[0, 1], [1, 2], [5, 6]] };
    const c = W.cover(P, [1]); if (!(c[0] && c[1] && c[2] && !c[5] && !c[4])) bad.push("cover");
    for (let s = 0; s < 4; s++) { const Q = W.make("t" + s); if (!Q || W.greedy(Q).length <= Q.best || W.best(Q).n !== Q.best) bad.push("mk" + s); }
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__wf = []; KRPG.on("wifiPlan", e => __wf.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.wifiPlan.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#wifiplan button[data-mate="${a.id}"]`);
  await click('#wifiplan button[data-go="start"]');
  await room(0);
  await click('#wifiplan button[data-go="done"]');
  const s1 = await page.evaluate(() => ({ cur: !!KRPG.wifiPlan.cur(), say: document.querySelector("#wifiplan .say")?.textContent || "" }));
  if (!s1.cur || !/안 잡히는|dead/.test(s1.say)) throw Error("holes " + JSON.stringify(s1));
  await room(0);
  await click('#wifiplan button[data-go="hint"]');
  const sol = await page.evaluate(() => { const W = KRPG.wifiPlan, c = W.cur(); return { aps: c.aps.slice(), sol: W.best(c.P).sols.find(s => s.includes(c.lock)) }; });
  if (sol.aps.length !== 1 || !sol.sol) throw Error("hint " + JSON.stringify(sol));
  for (const r of sol.sol) if (!sol.aps.includes(r)) await room(r);
  await page.screenshot({ path: `${out}/wifiplan.png` });
  await click('#wifiplan button[data-go="done"]');
  const r = await page.evaluate(id => ({ ev: __wf.slice(), cur: KRPG.wifiPlan.cur(), p: KRPG.bonds.score(id), st: KRPG.wifiPlan.state, say: document.querySelector("#wifiplan .say")?.textContent }), a.id);
  if (r.ev.length !== 1 || r.ev[0].stars !== 2 || r.ev[0].friend !== a.id || !r.ev[0].first || r.cur || r.p < a.p0 + 3 || r.st.earned !== 19000) throw Error("end " + JSON.stringify(r));
  // 건물 카드 단추
  const card = await page.evaluate(() => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); const B = KRPG.buildings.find(B => B.b.d === "N29"); KRPG.showCard?.(B); KRPG.emit("visit", { B }); return !!document.querySelector("#wifiplan-card"); });
  if (!card) throw Error("card");
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
