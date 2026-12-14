// 노은 푸드뱅크: val(못 먹음 null), check(끼니, 못 먹음), make(욕심 나눔이 끼니 못 채움), 빈칸 보내기 거절, 친구 하나, 최적 나눔 → 별 둘, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.foodbank.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&foodbankany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.foodBank && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const F = KRPG.foodBank, bad = [];
    if (F.val("peanut", "allergy") !== null || F.val("kimchi", "grandma") !== null || F.val("tuna", "veg") !== null) bad.push("no");
    if (F.val("formula", "baby") !== 4 || F.val("tofu", "veg") !== 4) bad.push("val");
    for (let s = 0; s < 3; s++) { const P = F.make("t" + s); if (!P) { bad.push("null"); continue; } if (F.check(P, F.greedy(P)).ok || !F.check(P, P.ans).ok) bad.push("mk" + s); }
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__fb = []; KRPG.on("foodBank", e => __fb.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.foodBank.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#foodbank button[data-mate="${a.id}"]`);
  await click('#foodbank button[data-go="start"]');
  await click('#foodbank button[data-go="send"]');
  const s0 = await page.evaluate(() => ({ cur: !!KRPG.foodBank.cur(), say: document.querySelector("#foodbank .say")?.textContent || "" }));
  if (!s0.cur || !/안 담은|unpacked/.test(s0.say)) throw Error("blank " + JSON.stringify(s0));
  await click('#foodbank button[data-go="hint"]');
  const ans = await page.evaluate(() => { const c = KRPG.foodBank.cur(); return { ans: c.P.ans, lock: c.lock }; });
  for (let i = 0; i < 8; i++) if (!ans.lock[i]) await click(`#foodbank button[data-put="${i}:${ans.ans[i]}"]`);
  await page.screenshot({ path: `${out}/foodbank.png` });
  await click('#foodbank button[data-go="send"]');
  const r = await page.evaluate(id => ({ ev: __fb.slice(), cur: KRPG.foodBank.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#foodbank .say")?.textContent }), a.id);
  if (r.ev.length !== 1 || r.ev[0].stars !== 2 || r.ev[0].friend !== a.id || !r.ev[0].first || r.cur || r.p < a.p0 + 3) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
