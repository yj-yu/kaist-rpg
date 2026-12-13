// 엘리베이터 출구: 지하철로 동네에 내리면 목표판 줄, 안내판 규칙(점검 중이면 같은 쪽 운행 출구), 하루 한 번, 칭호 셈
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.liftway.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&cityask=0&liftwayany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.liftWay && KRPG.subway, null, { timeout: 90000 });
  // 안내판 규칙: 여러 날, 여러 동네에서 쪽마다 운행 출구가 있고 정답이 그 규칙대로인지
  const rule = await page.evaluate(() => {
    const bad = [];
    for (let day = 0; day < 40; day++) for (const h of ["noeun", "yuseong-center", "dunsan-tanbang"]) {
      const ex = KRPG.liftWay.board(h, day);
      for (const side of ["n", "s"]) if (!ex.some(e => e.side === side && e.lift === "ok")) bad.push([day, h, side]);
      if (new Set(ex.map(e => e.place)).size !== 4) bad.push([day, h, "dup"]);
    }
    return bad;
  });
  if (rule.length) throw Error("board " + JSON.stringify(rule.slice(0, 3)));
  await page.evaluate(() => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.emit("busRide", { from: "kaist", to: "noeun", mode: "bus" }); });
  await page.waitForTimeout(2600);
  if (await page.evaluate(() => !!KRPG.liftWay.cur())) throw Error("bus should not spawn");
  await page.evaluate(() => KRPG.emit("busRide", { from: "kaist", to: "noeun", mode: "subway" }));
  await page.waitForFunction(() => KRPG.liftWay.cur(), null, { timeout: 10000 });
  const c = await page.evaluate(() => { const c = KRPG.liftWay.cur(), t = c.ex.find(e => e.place === c.place); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.liftWay.open(); return { right: c.right, t, ex: c.ex, txt: document.querySelector("#liftway").innerText }; });
  const want = c.t.lift === "ok" ? c.t.no : c.ex.find(e => e.side === c.t.side && e.lift === "ok").no;
  if (c.right !== want || !/노은역/.test(c.txt)) throw Error("right " + JSON.stringify(c));
  await page.screenshot({ path: `${out}/liftway.png` });
  let ev = null; await page.exposeFunction("lwEv", e => { ev = e; });
  await page.evaluate(r => { KRPG.on("liftWay", e => window.lwEv(e)); document.querySelector(`#liftway button[data-exit="${r}"]`).click(); }, c.right);
  await page.waitForTimeout(200);
  const s = await page.evaluate(() => ({ st: KRPG.liftWay.state, cur: KRPG.liftWay.cur(), t: KRPG.titles?.state?.c?.liftWayOk ?? KRPG.titles?.count?.("liftWayOk") }));
  if (!ev?.ok || s.st.ok !== 1 || s.st.n !== 1 || s.cur) throw Error("answer " + JSON.stringify({ ev, s }));
  // 같은 날 다시 타도 안 나옴, 다음 날은 나옴
  await page.evaluate(() => KRPG.emit("busRide", { from: "noeun", to: "yuseong-center", mode: "subway" }));
  await page.waitForTimeout(2600);
  if (await page.evaluate(() => !!KRPG.liftWay.cur())) throw Error("twice a day");
  await page.evaluate(() => { KRPG.clock.advance(1440); KRPG.emit("busRide", { from: "noeun", to: "yuseong-center", mode: "subway" }); });
  await page.waitForFunction(() => KRPG.liftWay.cur(), null, { timeout: 10000 });
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
