// 관저 나눔터 아기 모빌(돌림힘 균형): ok, count(배치 하나), make, 고르기, 달기, 떼기, 빈 고리, 기울기, 친구 한 번, 별 둘, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.mobilehang.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&mobilehangany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.mobileHang && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const tapHook = k => page.evaluate(k => { const g = document.querySelector(`#mobilehang g[data-hook="${k}"]`); if (!g) throw Error("no hook " + k); g.dispatchEvent(new MouseEvent("click", { bubbles: true })); }, k);
  const v = await page.evaluate(() => {
    const M = KRPG.mobileHang, bad = [], T = { l: { leaf: 0 }, r: { leaf: 1 }, p: 1, q: 2 };
    if (!M.ok(T, [4, 2]) || M.ok(T, [2, 4]) || M.count(T, [2, 4]) !== 1) bad.push("ok");
    const m = M.make("x1"); if (!m || m[0].n !== 5 || m[1].n !== 7 || M.count(m[1].T, m[1].ws, 3) !== 1 || !M.ok(m[1].T, m[1].ans)) bad.push("make");
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__mh = []; KRPG.on("mobileHang", e => __mh.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.mobileHang.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#mobilehang button[data-mate="${a.id}"]`);
  await click('#mobilehang button[data-go="start"]');
  await click('#mobilehang button[data-tray="0"]');
  await tapHook(0);
  let b = await page.evaluate(() => KRPG.mobileHang.cur().b);
  if (b.put[0] !== 0 || b.sel !== -1) throw Error("hang " + JSON.stringify(b));
  await tapHook(0);
  b = await page.evaluate(() => KRPG.mobileHang.cur().b);
  if (b.put[0] !== -1) throw Error("off " + JSON.stringify(b));
  await click('#mobilehang button[data-go="check"]');
  let t = await page.evaluate(() => ({ miss: KRPG.mobileHang.cur().miss, say: document.querySelector("#mobilehang .say")?.textContent }));
  if (t.miss || !/빈 고리/.test(t.say || "")) throw Error("blank " + JSON.stringify(t));
  // 기우는 배치: 바구니 순서대로(가벼운 것부터) 달기, 맞는 배치면 두 고리 바꿔 달기
  const plan = await page.evaluate(() => { const P = KRPG.mobileHang.cur().ps[0], put = P.ws.map((_, j) => j); if (KRPG.mobileHang.ok(P.T, put.map(j => P.ws[j]))) { const j = put.findIndex((x, i) => P.ws[x] !== P.ws[put[0]]); [put[0], put[j]] = [put[j], put[0]]; } return put; });
  for (let k = 0; k < plan.length; k++) { await click(`#mobilehang button[data-tray="${plan[k]}"]`); await tapHook(k); }
  await page.screenshot({ path: `${out}/mobilehang.png` });
  await click('#mobilehang button[data-go="check"]');
  t = await page.evaluate(() => ({ miss: KRPG.mobileHang.cur().miss, say: document.querySelector("#mobilehang .say")?.textContent }));
  if (t.miss !== 1 || !/기운다/.test(t.say || "")) throw Error("tilt " + JSON.stringify(t));
  await click('#mobilehang button[data-go="hint"]');
  const h = await page.evaluate(() => { const c = KRPG.mobileHang.cur(); return { hb: !!document.querySelector('#mobilehang button[data-go="hint"]'), hinted: c.hinted, say: document.querySelector("#mobilehang .say")?.textContent }; });
  if (h.hb || h.hinted !== 0 || !/고래는 여기야/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  for (let r = 0; r < 2; r++) {
    await click('#mobilehang button[data-go="reset"]');
    const P = await page.evaluate(() => { const c = KRPG.mobileHang.cur(); return c.ps[c.i]; });
    const used = new Set();
    for (let k = 0; k < P.n; k++) { const j = P.ws.findIndex((x, t) => x === P.ans[k] && !used.has(t)); used.add(j); await click(`#mobilehang button[data-tray="${j}"]`); await tapHook(k); }
    if (r === 1) await page.screenshot({ path: `${out}/mobilehang2.png` });
    await click('#mobilehang button[data-go="check"]');
  }
  const r = await page.evaluate(id => ({ ev: __mh.slice(), cur: KRPG.mobileHang.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#mobilehang .say")?.textContent }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 3) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
