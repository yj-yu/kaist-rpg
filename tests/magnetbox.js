// 노은 도서관 자석 블록(자석 퍼즐): valid, solve(답 하나), make, 칸 누르기 차례, 빈 판, 틀림, 친구 한 번, 별 둘, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.magnetbox.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&magnetboxany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.magnetBox && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const F = KRPG.magnetBox, bad = [];
    // 2x2: 가로 도미노 둘. 위 N S, 아래 S N 이면 같은 극이 안 붙음
    const D = [[0, 1], [2, 3]], C = { rp: [1, 1], rm: [1, 1], cp: [1, 1], cm: [1, 1] };
    if (!F.valid(2, D, C, [1, 2]) || F.valid(2, D, C, [1, 1]) || F.valid(2, D, C, [1, 0])) bad.push("valid");
    if (F.solve(2, D, C).cnt !== 2 || F.solve(2, D, { rp: [1, 0], rm: [1, 0], cp: [1, 0], cm: [0, 1] }).cnt !== 1) bad.push("solve");
    const m = F.make("x1"); if (!m || m[0].n !== 4 || m[1].n !== 6 || F.solve(6, m[1].D, m[1].C).cnt !== 1 || !F.valid(6, m[1].D, m[1].C, m[1].sol)) bad.push("make");
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__mb = []; KRPG.on("magnetBox", e => __mb.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.magnetBox.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#magnetbox button[data-mate="${a.id}"]`);
  await click('#magnetbox button[data-go="start"]');
  await click('#magnetbox button[data-go="check"]');
  let s = await page.evaluate(() => ({ miss: KRPG.magnetBox.cur().miss, say: document.querySelector("#magnetbox .say")?.textContent }));
  if (s.miss || !/넣은 블록이 없어요/.test(s.say || "")) throw Error("blank " + JSON.stringify(s));
  const d0 = await page.evaluate(() => KRPG.magnetBox.cur().ps[0].D[0]);
  const seq = [];
  for (let k = 0; k < 4; k++) { await click(`#magnetbox button[data-sq="${d0[1]}"]`); seq.push(await page.evaluate(() => KRPG.magnetBox.cur().s[0])); }
  if (seq.join(",") !== "2,1,0,-1") throw Error("cycle " + seq);
  await page.evaluate(() => { const c = KRPG.magnetBox.cur(); c.s = c.s.map(() => 1); KRPG.magnetBox.open(); });
  await click('#magnetbox button[data-go="check"]');
  s = await page.evaluate(() => ({ miss: KRPG.magnetBox.cur().miss, say: document.querySelector("#magnetbox .say")?.textContent }));
  if (s.miss !== 1 || !/툭 튀어 오른다/.test(s.say || "")) throw Error("wrong " + JSON.stringify(s));
  await page.evaluate(() => { KRPG.magnetBox.reset(); KRPG.magnetBox.open(); });
  await click('#magnetbox button[data-go="hint"]');
  const h = await page.evaluate(() => { const c = KRPG.magnetBox.cur(); return { hb: !!document.querySelector('#magnetbox button[data-go="hint"]'), say: document.querySelector("#magnetbox .say")?.textContent, hinted: c.hinted, set: c.s.filter(x => x >= 0).length }; });
  if (h.hb || h.hinted !== 0 || !h.set || !/줄은 내가 채웠어/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  await page.screenshot({ path: `${out}/magnetbox.png` });
  for (let k = 0; k < 2; k++) {
    const st = await page.evaluate(() => { const c = KRPG.magnetBox.cur(), P = c.ps[c.i]; return { D: P.D, sol: P.sol, s: c.s }; });
    for (let j = 0; j < st.D.length; j++) { let x = st.s[j], g = 0; while (x !== st.sol[j] && g++ < 5) { await click(`#magnetbox button[data-sq="${st.D[j][0]}"]`); x = x === 1 ? 2 : x === 2 ? 0 : x === 0 ? -1 : 1; } }
    if (k === 1) await page.screenshot({ path: `${out}/magnetbox2.png` });
    await click('#magnetbox button[data-go="check"]');
  }
  const r = await page.evaluate(id => ({ ev: __mb.slice(), cur: KRPG.magnetBox.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#magnetbox .say")?.textContent }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 3) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
