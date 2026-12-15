// 갈릴레이관 숨은 구슬(Black Box): shoot, outs, twins, make, 구멍 비추기와 셈, 짐작 놓고 빼기, 모자람, 틀림, 친구 한 번(구슬 하나), 별 둘, 수고비, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.lightbox.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&lightboxany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.lightBox && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const svg = (a, v) => page.evaluate(([a, v]) => { const g = document.querySelector(`#lightbox g[data-${a}="${v}"]`); if (!g) throw Error("no " + a + v); g.dispatchEvent(new MouseEvent("click", { bubbles: true })); }, [a, v]);
  const v = await page.evaluate(() => {
    const F = KRPG.lightBox, bad = [];
    // 빈 5x5: 위 0은 아래 10, 오른쪽 5는 왼쪽 15. 가운데(12) 구슬: 위 2는 H, 위 1은 꺾여 왼쪽 16. 6번 구슬이면 위 0은 왼쪽 15, 위 1은 H, 위 2는 오른쪽 5로 꺾임
    const r = [F.shoot(5, [], 0), F.shoot(5, [], 5), F.shoot(5, [12], 2), F.shoot(5, [12], 1), F.shoot(5, [6], 0), F.shoot(5, [6], 1), F.shoot(5, [6], 2)].join();
    if (r !== "10,15,H,16,15,H,5") bad.push("shoot " + r);
    // 1번(위 줄) 구슬: 위 0은 들어가자마자 대각이라 R
    if (F.shoot(5, [1], 0) !== "R" || F.shoot(5, [1], 1) !== "H") bad.push("entry");
    // 양쪽 대각에 구슬 둘이면 되돌아옴: 11, 13 구슬에 위 2는 한 칸 들어가 R
    if (F.shoot(5, [11, 13], 2) !== "R") bad.push("double");
    // 구석 구슬 하나는 다른 자리와 헷갈리지 않음
    if (F.twins(3, 1, [0]) !== 1) bad.push("twins");
    const m = F.make("x1");
    if (!m || m[0].n !== 5 || m[0].c !== 3 || m[1].n !== 6 || m[1].c !== 4 || F.twins(6, 4, m[1].balls) !== 1) bad.push("make");
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__st = []; KRPG.on("lightBox", e => __st.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.lightBox.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#lightbox button[data-mate="${a.id}"]`);
  await click('#lightbox button[data-go="start"]');
  // 같은 구멍을 두 번 비춰도 한 번, 나간 구멍을 비춰도 새로 안 셈
  await svg("port", 0); await svg("port", 0);
  let r0 = await page.evaluate(() => { const c = KRPG.lightBox.cur(), P = c.ps[0], e = KRPG.lightBox.shoot(P.n, P.balls, 0); return { f: c.fired.length, e, lab: document.querySelector('#lightbox g[data-port="0"] text')?.textContent }; });
  if (r0.f !== 1 || r0.lab !== String(typeof r0.e === "number" ? 1 : r0.e)) throw Error("fire " + JSON.stringify(r0));
  if (typeof r0.e === "number") { await svg("port", r0.e); if (await page.evaluate(() => KRPG.lightBox.cur().fired.length) !== 1) throw Error("exit recount"); }
  await svg("sq", 0); await svg("sq", 0); await svg("sq", 1);
  await click('#lightbox button[data-go="check"]');
  r0 = await page.evaluate(() => ({ g: KRPG.lightBox.cur().g, miss: KRPG.lightBox.cur().miss, say: document.querySelector("#lightbox .say")?.textContent }));
  if (r0.g.join() !== "1" || r0.miss || !/2개 모자라요/.test(r0.say || "")) throw Error("short " + JSON.stringify(r0));
  // 틀린 짐작으로 꽉 채우고 확인
  const wrong = await page.evaluate(() => { const c = KRPG.lightBox.cur(), P = c.ps[0], F = KRPG.lightBox; for (let a = 0; a < 25; a++) for (let b = a + 1; b < 25; b++) for (let d = b + 1; d < 25; d++) if (F.outs(5, [a, b, d]).join() !== F.outs(5, P.balls).join()) return [a, b, d]; });
  await svg("sq", 1);
  for (const p of wrong) await svg("sq", p);
  await click('#lightbox button[data-go="check"]');
  r0 = await page.evaluate(() => ({ miss: KRPG.lightBox.cur().miss, say: document.querySelector("#lightbox .say")?.textContent }));
  if (r0.miss !== 1 || !/짐작과 다르다/.test(r0.say || "")) throw Error("wrong " + JSON.stringify(r0));
  await click('#lightbox button[data-go="hint"]');
  const h = await page.evaluate(() => { const c = KRPG.lightBox.cur(), P = c.ps[0]; return { g: c.g.length, ok: c.g.filter(p => P.balls.includes(p)).length, hb: !!document.querySelector('#lightbox button[data-go="hint"]'), say: document.querySelector("#lightbox .say")?.textContent, hinted: c.hinted }; });
  if (h.g !== 3 || h.ok < 1 || h.hb || h.hinted !== 0 || !/구슬 하나는 내가 찾았어/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  for (let k = 1; k < 9; k++) await svg("port", k);
  await page.screenshot({ path: `${out}/lightbox.png` });
  for (let k = 0; k < 2; k++) {
    await click('#lightbox button[data-go="reset"]');
    const bs = await page.evaluate(() => KRPG.lightBox.cur().ps[KRPG.lightBox.cur().i].balls);
    for (const p of bs) await svg("sq", p);
    if (k === 1) { for (let q = 0; q < 6; q++) await svg("port", q * 4); await page.screenshot({ path: `${out}/lightbox2.png` }); }
    await click('#lightbox button[data-go="check"]');
  }
  const r = await page.evaluate(id => ({ ev: __st.slice(), cur: KRPG.lightBox.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#lightbox .say")?.textContent, st: KRPG.lightBox.state }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || e.friend !== a.id || !e.first || e.pay !== 18000 || r.cur || r.p < a.p0 + 3 || r.st.stars !== 2 || r.st.earned !== 18000) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
