// 물 거르기: run 순수(순서가 막힘에 영향), 쌓기 바꾸기 단추, 붓기 두 번, 점수, 친구 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.waterfilter.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&waterfilterany=1&mycold=0&abroad=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.waterFilter && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const F = KRPG.waterFilter, bad = [], th = { gravel: 2, sand: 2, charcoal: 2, cotton: 1 };
    const good = F.run(["gravel", "sand", "charcoal", "cotton"], th, "mud"), rev = F.run(["cotton", "charcoal", "sand", "gravel"], th, "mud");
    if (!(good.t < rev.t / 2) || good.clear !== rev.clear) bad.push(["order", good, rev]);
    const tea = F.run(["gravel", "sand", "cotton", "charcoal"], { gravel: 3, sand: 0, charcoal: 2, cotton: 1 }, "tea");
    if (!(tea.clear >= 90 && tea.t <= 16)) bad.push(["tea", tea]);
    const ws = new Set(); for (let i = 0; i < 60; i++) ws.add(F.waterOf("s" + i)); if (ws.size !== 3) bad.push("waters");
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__wf = []; KRPG.on("waterFilter", e => __wf.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.waterFilter.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#waterfilter button[data-mate="${a.id}"]`);
  await click("#waterfilter button[data-go]");
  const c0 = await page.evaluate(() => JSON.parse(JSON.stringify(KRPG.waterFilter.cur())));
  if (!c0 || c0.friend !== a.id) throw Error("start " + JSON.stringify(c0));
  const hint = await page.evaluate(() => !!document.querySelector("#waterfilter p.letter"));
  // 첫 붓기: 처음 쌓기(거꾸로) 그대로
  await click("#waterfilter button[data-pour]");
  const t1 = await page.evaluate(() => KRPG.waterFilter.cur()?.tries?.[0]);
  // 단추로 자갈을 맨 위로, 솜을 맨 아래로
  for (let i = 0; i < 3; i++) await click('#waterfilter button[data-up="gravel"]');
  const o = await page.evaluate(() => KRPG.waterFilter.cur().order);
  if (o[0] !== "gravel") throw Error("up " + JSON.stringify(o));
  // 물에 맞는 쌓기 찾기(단추로 두께 맞춤)
  const plan = await page.evaluate(() => {
    const F = KRPG.waterFilter, w = F.cur().water, L = ["gravel", "sand", "charcoal", "cotton"]; let best = null;
    const perms = []; const P = (a, r) => { if (!a.length) perms.push(r); a.forEach((x, i) => P(a.filter((_, j) => j !== i), r.concat(x))); }; P(L, []);
    for (const ord of perms) { if (ord[0] !== "gravel") continue; for (let g = 0; g <= 3; g++) for (let s = 0; s <= 3; s++) for (let c = 0; c <= 3; c++) for (let t = 0; t <= 3; t++) { if (g + s + c + t > 7) continue; const r = F.run(ord, { gravel: g, sand: s, charcoal: c, cotton: t }, w); if (r.clear >= 90 && r.t <= 16 && (!best || r.t < best.r.t)) best = { ord, th: { gravel: g, sand: s, charcoal: c, cotton: t }, r }; } }
    return best;
  });
  if (!plan) throw Error("no plan");
  await page.evaluate(o => KRPG.waterFilter.set(o), plan.ord);
  for (const k of ["gravel", "sand", "charcoal", "cotton"]) {
    for (let i = 0; i < 3; i++) await click(`#waterfilter button[data-minus="${k}"]`);
  }
  for (const k of ["gravel", "sand", "charcoal", "cotton"]) for (let i = 0; i < plan.th[k]; i++) await click(`#waterfilter button[data-plus="${k}"]`);
  const th = await page.evaluate(() => KRPG.waterFilter.cur().th);
  if (JSON.stringify(th) !== JSON.stringify(plan.th)) throw Error("th " + JSON.stringify({ th, plan }));
  const over = await page.evaluate(() => KRPG.waterFilter.set(null, { gravel: 3, sand: 3, charcoal: 3, cotton: 3 }));
  if (over) throw Error("over 7 allowed");
  await page.screenshot({ path: `${out}/waterfilter.png` });
  await click("#waterfilter button[data-pour]");
  const r = await page.evaluate(id => ({ ev: __wf.slice(), cur: KRPG.waterFilter.cur(), p: KRPG.bonds.score(id), again: KRPG.waterFilter.start(null) }), a.id);
  if (r.ev.length !== 1 || r.ev[0].pts !== 2 || r.ev[0].friend !== a.id || r.cur || r.again !== null || r.p < a.p0 + 2) throw Error("end " + JSON.stringify({ plan, r, t1 }));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, water: c0.water, first: t1, best: r.ev[0], hint };
};
