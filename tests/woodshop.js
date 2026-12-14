// 목공 공방: make 순수(숨은 나눔은 늘 들어감), 친구 줄자 힌트, 넘치면 다시 나누기, 세 번이면 사장님 나눔표, 기름 고르면 가방
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.woodshop.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&woodshopany=1&mycold=0&abroad=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.woodshop && KRPG.bag?.ITEMS?.wood_shelf && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const W = KRPG.woodshop, bad = [];
    for (let i = 0; i < 80; i++) for (const n of [5, 6]) { const m = W.make("t" + i, n); if (!W.fit(m.lens, m.ans).ok || m.lens.length !== n || m.lens.some(x => x < 12)) bad.push(i + ":" + n); }
    return { bad, f: W.fit([60, 60, 10], [0, 0, 1]).ok, g: W.fit([59, 59], [0, 0]).ok };
  });
  if (v.bad.length || v.f || !v.g) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__ws = []; KRPG.on("woodshop", e => __ws.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.woodshop.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#woodshop button[data-mate="${a.id}"]`);
  await click("#woodshop button[data-go]");
  const c = await page.evaluate(() => { const c = KRPG.woodshop.cur(); return { tip: c.tip, ans: c.ans, n: c.lens.length, hint: !!document.querySelector("#woodshop .letter") }; });
  if (!c.tip || c.tip[1] !== c.ans[c.tip[0]] || !c.hint) throw Error("tip " + JSON.stringify(c));
  // 다 판 A에 놓으면 넘친다
  for (let i = 0; i < c.n; i++) await click(`#woodshop button[data-put="${i}:0"]`);
  await click("#woodshop button[data-cut]");
  if ((await page.evaluate(() => KRPG.woodshop.cur().tries)) !== 1) throw Error("over");
  await page.screenshot({ path: `${out}/woodshop.png` });
  // 숨은 나눔대로 놓고 자르기
  for (let i = 0; i < c.n; i++) if (c.ans[i] !== 0) await click(`#woodshop button[data-put="${i}:${c.ans[i]}"]`);
  await click("#woodshop button[data-cut]");
  await click('#woodshop button[data-oil="0"]');
  const r = await page.evaluate(id => { const W = KRPG.woodshop; return { s: W.state, ev: __ws.slice(), p: KRPG.bonds.score(id), bag: KRPG.bag.state.inv["wood_" + W.state.last.p], again: W.start(null) }; }, a.id);
  if (r.s.n !== 1 || r.s.perfect !== 0 || r.ev.length !== 1 || !r.ev[0].first || r.ev[0].tries !== 1 || r.ev[0].friend !== a.id || r.bag !== 1 || r.p < a.p0 + 1 || r.again !== null || r.s.cur) throw Error("end " + JSON.stringify({ a, r }));
  // 다음 날(ANY 키가 바뀜): 세 번 넘치면 사장님 나눔표
  await page.evaluate(() => { KRPG.clock.advance(1440); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.woodshop.open(); });
  await click("#woodshop button[data-go]");
  const n2 = await page.evaluate(() => KRPG.woodshop.cur().lens.length);
  for (let i = 0; i < n2; i++) await click(`#woodshop button[data-put="${i}:1"]`);
  for (let t = 0; t < 3; t++) await click("#woodshop button[data-cut]");
  const s3 = await page.evaluate(() => { const c = KRPG.woodshop.cur(); return { shown: c.shown, ok: KRPG.woodshop.fit(c.lens, c.assign).ok }; });
  if (!s3.shown || !s3.ok) throw Error("shown " + JSON.stringify(s3));
  await click("#woodshop button[data-cut]");
  await click('#woodshop button[data-oil="2"]');
  const r2 = await page.evaluate(() => KRPG.woodshop.state);
  if (r2.n !== 2 || r2.cur) throw Error("end2 " + JSON.stringify(r2));
  if (!(await page.evaluate(() => !KRPG.myRoom || (KRPG.myRoom.unlocked("woodmade") && KRPG.myRoom.buy("woodmade"))))) throw Error("myroom woodmade");
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, last: r2.last };
};
