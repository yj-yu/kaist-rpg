// 태풍: 날짜 규칙, 시내 우산, 기숙사 카드 단추, 휴게실 모임과 정전(촛불은 +1), 하루 한 번
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.typhoon.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&dust=0&heat=0&typhoonany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.typhoon && KRPG.bonds && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const r = await page.evaluate(() => { const bad = []; for (let y = 2026; y < 2040; y++) { const ds = KRPG.typhoon.days(y); if (!ds.length || ds.length > 2) bad.push(y); for (const [m, dt] of ds) if (!((m === 8 && dt >= 20) || (m === 9 && dt <= 25))) bad.push([y, m, dt]); } return bad; });
  if (r.length) throw Error("days " + JSON.stringify(r));
  const a = await page.evaluate(() => {
    const ids = KRPG.specials.list().slice(0, 2).map(s => s.id); for (const id of ids) { KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t"); }
    const e0 = KRPG.life.need("energy"); KRPG.emit("busRide", { from: "kaist", to: "noeun", mode: "bus" }); const e1 = KRPG.life.need("energy");
    KRPG.emit("busRide", { from: "noeun", to: "yuseong-center", mode: "bus" }); const e2 = KRPG.life.need("energy");
    const B = KRPG.buildings.find(b => b.b?.k === "dorm"); KRPG.openCard?.(B, {}); KRPG.emit("visit", { B });
    const card = !!document.querySelector("#typhoon-card");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.typhoon.open();
    return { ids, e0, e1, e2, card, p0: ids.map(id => KRPG.bonds.score(id)) };
  });
  if (!(a.e1 < a.e0) || a.e2 !== a.e1 || !a.card) throw Error("start " + JSON.stringify(a));
  for (const id of a.ids) await page.evaluate(id => document.querySelector(`#typhoon button[data-mate="${id}"]`).click(), id);
  await page.evaluate(() => { document.querySelector('#typhoon button[data-act="ghost"]').click(); document.querySelector("#typhoon-go").click(); });
  await page.screenshot({ path: `${out}/typhoon.png` });
  let ev = null; await page.exposeFunction("tyEv", e => { ev = e; });
  await page.evaluate(() => { KRPG.on("typhoonNight", e => window.tyEv(e)); document.querySelector('#typhoon button[data-dark="phone"]').click(); });
  await page.waitForTimeout(200);
  const b = await page.evaluate(ids => ({ p1: ids.map(id => KRPG.bonds.score(id)), again: KRPG.typhoon.start("game", ids) }), a.ids);
  if (!ev || !ev.safe || ev.act !== "ghost" || b.p1[0] - a.p0[0] !== 3 || b.again !== null) throw Error("night " + JSON.stringify({ ev, b, a }));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
