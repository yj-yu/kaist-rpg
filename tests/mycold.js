// 내가 감기: 시작, 쉬기로 많이 나음, 병문안 갚기(sickVisit 받은 친구 먼저, 가방 선물, 우정 +3), 다음 날 다 나음, 버티기는 그날 안 나음
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.mycold.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&sickday=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.myCold && KRPG.specials?.list?.().length > 5 && KRPG.bag?.ITEMS?.cold_juk, null, { timeout: 90000 });
  const a = await page.evaluate(() => {
    const L = KRPG.specials.list(), ids = [L[1].id, L[2].id, L[3].id, L[4].id, L[5].id];
    ids.forEach((id, i) => { KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, i === 4 ? 41 : 45 + i * 5, "t"); });
    KRPG.emit("sickVisit", { id: ids[4], item: "x", n: 1 }); // 우정 낮아도(2단계 미만이면 안 옴) 확인용으로 레벨은 따로 봄
    const lv4 = KRPG.bonds.level(ids[4]);
    document.querySelectorAll("dialog[open]").forEach(d => d.close());
    const s = KRPG.myCold.start(); KRPG.myCold.open(); return { ids, lv4, p0: ids.map(id => KRPG.bonds.score(id)), s: !!s, again: KRPG.myCold.start() };
  });
  if (!a.s || a.again !== null || a.lv4 < 2) throw Error("start " + JSON.stringify(a));
  await page.screenshot({ path: `${out}/mycold.png` });
  await page.evaluate(() => document.querySelector('#mycold button[data-cold="rest"]').click());
  const b = await page.evaluate(() => ({ cur: KRPG.myCold.state.cur, h: KRPG.clock.hour, twice: KRPG.myCold.choose("push") }));
  if (b.cur.sev !== 1 || b.cur.choice !== "rest" || b.h < 18 || b.twice !== null) throw Error("rest " + JSON.stringify(b));
  const c = await page.evaluate(([ids, p0]) => {
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.myCold.visit(); KRPG.myCold.open(); const v = KRPG.myCold.state.cur.who || [];
    return { v, d: ids.map((id, i) => KRPG.bonds.score(id) - p0[i]), gifts: Object.keys(KRPG.bag.state.inv).filter(k => k.startsWith("cold_")), txt: document.querySelector("#mycold").innerText, again: KRPG.myCold.visit() }; }, [a.ids, a.p0]);
  const owedIn = a.lv4 >= 2 ? c.v.includes(a.ids[4]) : !c.v.includes(a.ids[4]);
  if (!c.v.length || !owedIn || !c.gifts.length || c.again !== null || !c.txt.includes("들고 왔다") || c.d.filter(x => x >= 3).length < c.v.length) throw Error("visit " + JSON.stringify({ a, c }));
  if (a.lv4 >= 2 && (c.v[0] !== a.ids[4] || !c.txt.includes("네가 와 줬잖아"))) throw Error("owed " + JSON.stringify(c));
  const d = await page.evaluate(() => new Promise(res => { KRPG.clock.advance(14 * 60); setTimeout(() => res({ cur: KRPG.myCold.state.cur, hist: KRPG.myCold.state.hist }), 1500); }));
  if (d.cur || !d.hist || d.hist.days !== 1) throw Error("well " + JSON.stringify(d));
  // 버티기: 다음 날도 그대로
  const e = await page.evaluate(() => new Promise(res => { const S = KRPG.myCold.state; S.last = -99; S.cur = null; KRPG.myCold.start(); KRPG.myCold.choose("push"); const s0 = S.cur.sev; KRPG.clock.advance(24 * 60); setTimeout(() => res({ s0, s1: S.cur?.sev }), 1500); }));
  if (e.s0 !== 3 || e.s1 !== 3) throw Error("push " + JSON.stringify(e));
  const r = await page.evaluate(() => typeof KRPG.myCold.risk() === "number");
  if (!r) throw Error("risk");
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, lv4: a.lv4 };
};
