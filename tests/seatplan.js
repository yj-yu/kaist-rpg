// 자리 배치: chem/total/best 순수(공통 취향, 관계, 라이벌, 낯가림), 넷 고르기 단추, 앉히기, 별, 우정, 밥값
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.seatplan.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&seatplanany=1&mycold=0&abroad=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.seatPlan && KRPG.wallet && KRPG.bonds?.edges?.().length > 10 && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const P = KRPG.seatPlan, bad = [];
    const D = { likes: { a: ["coffee", "book"], b: ["coffee", "book"], c: ["meal"], d: ["snack"] }, edges: [["c", "d", "rival"], ["a", "c", "lab"]], shy: "d" };
    if (P.chem("a", "b", D) !== 4 || P.chem("c", "d", D) !== -1 || P.chem("a", "c", D) !== 2 || P.chem("@me", "d", D) !== 2 || P.chem("b", "@me", D) !== 0) bad.push("chem");
    const b = P.best(["a", "b", "c", "d"], D);
    if (b.score !== P.total(b.order, D) || b.score < P.total(["a", "b", "c", "d"], D)) bad.push(b);
    // 내 옆 낯가림 d, a-b 붙이고 a-c 붙이기: d,b,a,c → me-d 2, d-b 0, b-a 4, a-c 2, c-me 0 = 8
    if (b.score !== 8) bad.push(["best", b]);
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__sp = []; KRPG.on("seatPlan", e => __sp.push(e));
    const ids = KRPG.specials.list().slice(0, 5).map(s => s.id);
    ids.forEach((id, i) => { KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20 + i, "t"); });
    KRPG.wallet.earn(30000, "t");
    const four = ids.slice(0, 4), D = KRPG.seatPlan.dataFor(four), b = KRPG.seatPlan.best(four, D);
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.seatPlan.open();
    return { ids, best: b, p0: four.map(id => KRPG.bonds.score(id)), shy: D.shy };
  });
  // 한 번 고르고 다시 눌러 빼기
  await click(`#seatplan button[data-pick="${a.ids[4]}"]`);
  await click(`#seatplan button[data-pick="${a.ids[4]}"]`);
  for (const id of a.best.order) await click(`#seatplan button[data-pick="${id}"]`);
  const ring = await page.evaluate(() => document.querySelector("#seatplan").textContent);
  await page.screenshot({ path: `${out}/seatplan.png` });
  await click("#seatplan button[data-go]");
  const r = await page.evaluate(ids => ({ ev: __sp.slice(), p: ids.map(id => KRPG.bonds.score(id)), again: KRPG.seatPlan.seat(ids), say: document.querySelector("#seatplan .say")?.textContent }), a.best.order);
  if (r.ev.length !== 1 || r.ev[0].stars !== 3 || r.ev[0].score !== a.best.score || r.again !== null) throw Error("end " + JSON.stringify({ a, r }));
  const four = a.ids.slice(0, 4);
  if (a.best.order.some(id => r.p[a.best.order.indexOf(id)] < a.p0[four.indexOf(id)] + 1)) throw Error("bond " + JSON.stringify({ a, r }));
  if (!ring.includes("낯을") && !ring.includes("shy")) throw Error("shy line");
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, best: a.best, say: r.say };
};
