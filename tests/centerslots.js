// 주민센터 동아리 요일: check(같은 회원, 방 셋, 빈 칸), wishes, make(순서대로 바람 주기 손해), 어김 → 거절, 친구 고정, 가장 좋은 답 → 별 둘, 수고비, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.centerslots.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&centerslotsany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.centerSlots && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const C = KRPG.centerSlots, bad = [];
    const P = { clash: [[0, 1]], want: [0, 0, 1, 1, 2, 2, 0, 0] };
    if (C.check(P, [0, 0, 1, 1, 2, 2, 1, 2]).map(b => b.k).join() !== "clash") bad.push("clash");
    if (C.check(P, [0, 1, 0, 0, 0, 2, 1, 2]).map(b => b.k).join() !== "full") bad.push("full");
    if (C.wishes(P, [0, 1, 1, 1, 2, 2, 1, 2]) !== 5) bad.push("wish");
    for (let s = 0; s < 4; s++) { const Q = C.make("t" + s); if (!Q || C.best(Q).n !== Q.best) { bad.push("mk" + s); continue; } const g = C.greedy(Q); if (!C.check(Q, g).length && C.wishes(Q, g) >= Q.best) bad.push("g" + s); }
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__cs = []; KRPG.on("centerSlots", e => __cs.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.centerSlots.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#centerslots button[data-mate="${a.id}"]`);
  await click('#centerslots button[data-go="start"]');
  // 모두 화요일 → 방 모자람
  for (let i = 0; i < 8; i++) await click(`#centerslots button[data-set="${i}:0"]`);
  await click('#centerslots button[data-go="done"]');
  const s1 = await page.evaluate(() => ({ cur: !!KRPG.centerSlots.cur(), say: document.querySelector("#centerslots .say")?.textContent || "" }));
  if (!s1.cur || !/모자라요|안 돼요/.test(s1.say)) throw Error("bad " + JSON.stringify(s1));
  await click('#centerslots button[data-go="hint"]');
  const sol = await page.evaluate(() => { const C = KRPG.centerSlots, c = C.cur(); return { lock: c.lock, a: c.a.slice(), sol: C.best(c.P).sols.find(s => s[c.lock] === c.a[c.lock]) }; });
  if (sol.lock < 0 || !sol.sol) throw Error("hint " + JSON.stringify(sol));
  for (let i = 0; i < 8; i++) if (i !== sol.lock && (await page.evaluate(i => KRPG.centerSlots.cur().a[i], i)) !== sol.sol[i]) await click(`#centerslots button[data-set="${i}:${sol.sol[i]}"]`);
  await page.screenshot({ path: `${out}/centerslots.png` });
  await click('#centerslots button[data-go="done"]');
  const r = await page.evaluate(id => ({ ev: __cs.slice(), cur: KRPG.centerSlots.cur(), p: KRPG.bonds.score(id), st: KRPG.centerSlots.state, say: document.querySelector("#centerslots .say")?.textContent }), a.id);
  if (r.ev.length !== 1 || r.ev[0].stars !== 2 || r.ev[0].friend !== a.id || !r.ev[0].first || r.cur || r.p < a.p0 + 3 || r.st.earned !== 19000) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
