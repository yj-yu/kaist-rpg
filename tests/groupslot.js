// 단톡방 모임 시간 잡기: cost(바쁨, 바람), make(가장 이른 빈 시간이 손해), 첫 제안은 바쁜 칸 → 다시, 둘째는 최적 칸(별 둘), 친구 셋 우정 +2, 이벤트
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.groupslot.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&groupslotany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.groupSlot && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const G = KRPG.groupSlot, bad = [];
    for (let s = 0; s < 20; s++) { const P = G.make("t" + s); if (!P) { bad.push("null" + s); continue; } const e = G.earliest(P); if (!(e[2] > G.best(P))) bad.push("e" + s); if (G.cost(P, 4, 20)) bad.push("range"); }
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__gs = []; KRPG.on("groupSlot", e => __gs.push(e));
    const ids = KRPG.specials.list().slice(1, 4).map(s => s.id); ids.forEach(id => { KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t"); });
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.groupSlot.open();
    return { p0: Object.fromEntries(ids.map(id => [id, KRPG.bonds.score(id)])) };
  });
  await click('#groupslot button[data-go="start"]');
  const plan = await page.evaluate(() => {
    const G = KRPG.groupSlot, P = G.cur().P, m = G.best(P); let bad = null, good = null;
    for (let d = 0; d < 5; d++) for (let h = 9; h <= 19; h++) { const c = G.cost(P, d, h); if (!bad && c.busy.length) bad = [d, h]; if (!good && !c.busy.length && c.soft.length === m) good = [d, h]; }
    return { bad, good, fr: G.cur().fr };
  });
  await click(`#groupslot button[data-slot="${plan.bad[0]}:${plan.bad[1]}"]`);
  await click('#groupslot button[data-go="propose"]');
  const s1 = await page.evaluate(() => ({ tries: KRPG.groupSlot.cur()?.tries, say: document.querySelector("#groupslot .say")?.textContent || "" }));
  if (s1.tries !== 1 || !/안 돼|make it/.test(s1.say)) throw Error("again " + JSON.stringify(s1));
  await click(`#groupslot button[data-slot="${plan.good[0]}:${plan.good[1]}"]`);
  await page.screenshot({ path: `${out}/groupslot.png` });
  await click('#groupslot button[data-go="propose"]');
  const r = await page.evaluate(fr => ({ ev: __gs.slice(), cur: KRPG.groupSlot.cur(), p: fr.map(id => KRPG.bonds.score(id)), say: document.querySelector("#groupslot .say")?.textContent }), plan.fr);
  if (r.ev.length !== 1 || r.ev[0].stars !== 2 || r.ev[0].friends.length !== 3 || !r.ev[0].first || r.cur) throw Error("end " + JSON.stringify(r));
  plan.fr.forEach((id, i) => { if (a.p0[id] != null && r.p[i] < a.p0[id] + 2) throw Error("bond " + id); });
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
