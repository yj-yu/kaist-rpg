// 미술관 그림 걸기: used(여백, 간격), check(넘침, 연작 갈림), make(욕심 손해), 넘친 채 제출 → 거절, 친구 한 점, 가장 좋은 답 → 별 둘, 일당, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.hangshow.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&hangshowany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.hangShow && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const H = KRPG.hangShow, bad = [];
    const P = { p: [{ w: 100, v: 1 }, { w: 120, v: 2 }, { w: 90, v: 3 }], walls: [330, 200], pair: [0, 1] };
    if (H.used(P, [1, 1, 0], 1) !== 330 || H.used(P, [0, 0, 2], 2) !== 170 || H.used(P, [0, 0, 0], 1) !== 0) bad.push("used");
    if (!H.check(P, [1, 1, 2]).ok || H.check(P, [1, 1, 2]).score !== 6) bad.push("ok");
    if (!H.check(P, [1, 2, 0]).split || H.check(P, [1, 1, 1]).over[0] !== 1) bad.push("bad");
    for (let s = 0; s < 5; s++) { const Q = H.make("t" + s); if (!Q || H.greedy(Q).score >= Q.best || H.best(Q).score !== Q.best) bad.push("mk" + s); }
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__hs = []; KRPG.on("hangShow", e => __hs.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.hangShow.open();
    return { id, p0: KRPG.bonds.score(id), m0: KRPG.wallet?.balance?.() ?? null };
  });
  await click(`#hangshow button[data-mate="${a.id}"]`);
  await click('#hangshow button[data-go="start"]');
  for (let i = 0; i < 7; i++) await click(`#hangshow button[data-put="${i}:1"]`);
  await click('#hangshow button[data-go="done"]');
  const s1 = await page.evaluate(() => ({ cur: !!KRPG.hangShow.cur(), say: document.querySelector("#hangshow .say")?.textContent || "" }));
  if (!s1.cur || !/넘쳐요|overflows/.test(s1.say)) throw Error("over " + JSON.stringify(s1));
  await click('#hangshow button[data-go="hint"]');
  const ans = await page.evaluate(() => { const c = KRPG.hangShow.cur(); return { ans: c.P.ans, lock: c.lock }; });
  if (ans.lock.filter(Boolean).length !== 1) throw Error("hint " + JSON.stringify(ans));
  for (let i = 0; i < 7; i++) if (!ans.lock[i]) await click(`#hangshow button[data-put="${i}:${ans.ans[i]}"]`);
  await page.screenshot({ path: `${out}/hangshow.png` });
  await click('#hangshow button[data-go="done"]');
  const r = await page.evaluate(id => ({ ev: __hs.slice(), cur: KRPG.hangShow.cur(), p: KRPG.bonds.score(id), st: KRPG.hangShow.state, say: document.querySelector("#hangshow .say")?.textContent }), a.id);
  if (r.ev.length !== 1 || r.ev[0].stars !== 2 || r.ev[0].friend !== a.id || !r.ev[0].first || r.cur || r.p < a.p0 + 3 || r.st.earned !== 20000) throw Error("end " + JSON.stringify(r));
  await page.screenshot({ path: `${out}/hangshow2.png` });
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
