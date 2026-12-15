// 둔산 입양 행사 승합차(강 건너기): legal, solve, make, 태우기와 자리 수, 다투는 짝 남기면 틀림, 친구 한 번(다음 운전), 가장 짧은 길로 두 판, 별 둘, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.petvan.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&petvanany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.petVan && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const an = a => page.evaluate(a => { const g = document.querySelector(`#petvan g[data-an="${a}"]`); if (!g) throw Error("no an" + a); g.dispatchEvent(new MouseEvent("click", { bubbles: true })); }, a);
  const v = await page.evaluate(() => {
    const F = KRPG.petVan, bad = [];
    // 늑대(0) 염소(1) 양배추(2), 자리 하나: 일곱 번, 첫 운전은 염소, 빈 차로만 오가면 못 끝냄
    const W = { k: 3, c: 1, e: [[0, 1], [1, 2]] };
    const s = F.solve(W, 0, 0, false); if (!s || s.d !== 7 || s.first !== 2 || F.solve(W, 0, 0, true)) bad.push("wgc");
    if (F.legal(W, 0, 0, 1) || !F.legal(W, 0, 0, 2) || F.legal(W, 0, 0, 3) || !F.legal(W, 2, 1, 0) || F.legal(W, 2, 1, 1)) bad.push("legal");
    const m = F.make("x1");
    if (!m || m[0].k !== 4 || m[0].c !== 1 || m[0].opt !== 9 || m[1].k !== 6 || m[1].c !== 2 || m[1].opt < 9 || F.solve(m[1], 0, 0, true)) bad.push("make");
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__st = []; KRPG.on("petVan", e => __st.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.petVan.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#petvan button[data-mate="${a.id}"]`);
  await click('#petvan button[data-go="start"]');
  // 자리 하나: 둘째는 못 태움, 다시 누르면 내림
  await an(0); await an(1);
  let r0 = await page.evaluate(() => KRPG.petVan.cur().ride);
  if (r0 !== 1) throw Error("seat " + r0);
  await an(0);
  r0 = await page.evaluate(() => KRPG.petVan.cur().ride);
  if (r0 !== 0) throw Error("unload " + r0);
  // 빈 차로 출발하면 다투는 짝이 남아 틀림
  await click('#petvan button[data-go="drive"]');
  r0 = await page.evaluate(() => ({ c: KRPG.petVan.cur(), say: document.querySelector("#petvan .say")?.textContent }));
  if (r0.c.miss !== 1 || r0.c.trips !== 0 || !/둘이 같이 남는다/.test(r0.say || "")) throw Error("wrong " + JSON.stringify(r0));
  await click('#petvan button[data-go="hint"]');
  const h = await page.evaluate(() => { const c = KRPG.petVan.cur(); return { trips: c.trips, v: c.v, hb: !!document.querySelector('#petvan button[data-go="hint"]'), say: document.querySelector("#petvan .say")?.textContent, hinted: c.hinted, d: KRPG.petVan.solve(c.ps[0], c.m, c.v).d }; });
  if (h.trips !== 1 || h.v !== 1 || h.hb || h.hinted !== 0 || h.d !== 8 || !/한 번은 내가 몰았어/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  await page.screenshot({ path: `${out}/petvan.png` });
  for (let k = 0; k < 2; k++) {
    for (let guard = 0; guard < 40; guard++) {
      const q = await page.evaluate(k => { const c = KRPG.petVan.cur(); if (!c || c.i !== k) return null; const s = KRPG.petVan.solve(c.ps[c.i], c.m, c.v); const r = []; for (let a = 0; a < 8; a++) if ((s.first >> a) & 1) r.push(a); return r; }, k);
      if (!q) break;
      for (const x of q) await an(x);
      if (k === 1 && guard === 2) await page.screenshot({ path: `${out}/petvan2.png` });
      await click('#petvan button[data-go="drive"]');
    }
  }
  const r = await page.evaluate(id => ({ ev: __st.slice(), cur: KRPG.petVan.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#petvan .say")?.textContent, st: KRPG.petVan.state }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 3 || r.st.stars !== 2) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
