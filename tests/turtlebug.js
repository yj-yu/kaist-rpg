// 전민동 어린이 코딩 교실: make 조건(틀린 줄 하나만 고칠 수 있음, 고침 보기에 정답 하나), 친구 힌트로 줄 둘 지움, 틀린 줄 한 번 짚고 나머지는 바로, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.turtlebug.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&turtlebugany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.turtleBug && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const B = KRPG.turtleBug, bad = [];
    for (let s = 0; s < 40; s++) {
      const c = B.make("t" + s); if (!c) { bad.push("null" + s); continue; }
      const target = B.edges(B.SHAPES[c.si][1]);
      if (B.edges(c.prog) === target) bad.push("same" + s);
      if (c.opts.length < 2 || c.ans < 0) bad.push("opts" + s);
    }
    // 네모: 반복 4번 { 앞으로 3, 오른쪽 } 은 3x3 네모의 변 12개
    if (B.edges(B.SHAPES[0][1]).split("|").length !== 12) bad.push("square");
    if (JSON.stringify(B.make("q")) !== JSON.stringify(B.make("q"))) bad.push("pure");
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__tb = []; KRPG.on("turtleBug", e => __tb.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.turtleBug.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#turtlebug button[data-mate="${a.id}"]`);
  await click('#turtlebug button[data-go="start"]');
  const n0 = await page.evaluate(() => document.querySelectorAll("#turtlebug button[data-line]").length);
  await click('#turtlebug button[data-hint="1"]');
  const n1 = await page.evaluate(() => ({ n: document.querySelectorAll("#turtlebug button[data-line]").length, svg: document.querySelectorAll("#turtlebug svg polyline").length }));
  if (n1.n !== n0 - 2 || n1.svg !== 2) throw Error("hint " + JSON.stringify({ n0, n1 }));
  await page.screenshot({ path: `${out}/turtlebug.png` });
  for (let k = 0; k < 3; k++) {
    const z = await page.evaluate(() => { const c = KRPG.turtleBug.cur(), z = c.cases[c.i]; return { bad: z.bad, ans: z.ans, other: [...Array(KRPG.turtleBug.lines(z.prog).length).keys()].find(i => i !== z.bad && !c.gone.includes(i)) }; });
    if (k === 0) await click(`#turtlebug button[data-line="${z.other}"]`);
    await click(`#turtlebug button[data-line="${z.bad}"]`);
    if (k === 0) await page.screenshot({ path: `${out}/turtlebug-fix.png` });
    await click(`#turtlebug button[data-fix="${z.ans}"]`);
  }
  const r = await page.evaluate(id => ({ ev: __tb.slice(), cur: KRPG.turtleBug.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#turtlebug .say")?.textContent }), a.id);
  if (r.ev.length !== 1 || r.ev[0].stars !== 2 || r.ev[0].friend !== a.id || !r.ev[0].first || r.cur || r.p < a.p0 + 2) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
