// 공원 박보 장기: 규칙 순수 함수(포, 궁성 대각선), make는 외통 수 하나, 틀린 수 시도, 훈수, 판 셋, 별, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.janggi.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&janggiany=1&mycold=0&abroad=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.janggi && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const J = KRPG.janggi, bad = [], E = () => Array(90).fill(null);
    // 포는 사를 넘어 궁을 잡는다, 포는 포를 못 넘는다
    let b = E(); b[4 * 9 + 4] = "PC"; b[2 * 9 + 4] = "EA"; b[1 * 9 + 4] = "EK"; b[8 * 9 + 4] = "PK";
    if (!J.legal(b).some(m => m[0] === 40 && m[1] === 13)) bad.push("cannon jump");
    b[2 * 9 + 4] = "EC"; if (J.legal(b).some(m => m[0] === 40 && m[1] === 13)) bad.push("cannon over cannon");
    // 차는 궁성 모서리에서 대각선으로 맞은편 모서리까지
    b = E(); b[3] = "PR"; b[2 * 9 + 5] = "EK"; b[8 * 9 + 4] = "PK";
    if (!J.legal(b).some(m => m[0] === 3 && m[1] === 23)) bad.push("rook diag");
    // 마 길목 막힘
    b = E(); b[5 * 9 + 4] = "PN"; b[4 * 9 + 4] = "PS"; b[8 * 9 + 4] = "PK"; b[0 * 9 + 4] = "EK";
    if (J.legal(b).some(m => m[0] === 49 && m[1] === 3 * 9 + 3)) bad.push("horse leg");
    for (let i = 0; i < 12; i++) for (const l of [0, 1, 2]) { const z = J.make("t" + i, l), ms = J.mates(z.bd); if (ms.length !== 1 || ms[0][0] !== z.sol[0] || ms[0][1] !== z.sol[1]) bad.push(["make", i, l, ms.length]); }
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__jg = []; KRPG.on("janggi", e => __jg.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.janggi.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#janggi button[data-mate="${a.id}"]`);
  await click("#janggi button[data-go]");
  // 판 1: 틀린 합법 수 하나 → 시도 1, 그다음 정답(별 없음)
  const w = await page.evaluate(() => {
    const c = KRPG.janggi.cur(), z = KRPG.janggi.make(c.seed, c.r), m = KRPG.janggi.legal(c.bd).find(m => m[0] !== z.sol[0] || m[1] !== z.sol[1]);
    document.querySelector(`#janggi button[data-i="${m[0]}"]`).click(); document.querySelector(`#janggi button[data-i="${m[1]}"]`).click();
    return { tries: KRPG.janggi.cur().tries, say: document.querySelector("#janggi .say")?.textContent };
  });
  if (w.tries !== 1) throw Error("wrong " + JSON.stringify(w));
  await page.screenshot({ path: `${out}/janggi.png` });
  const solve = () => page.evaluate(() => { const c = KRPG.janggi.cur(), z = KRPG.janggi.make(c.seed, c.r); document.querySelector(`#janggi button[data-i="${z.sol[0]}"]`).click(); document.querySelector(`#janggi button[data-i="${z.sol[1]}"]`).click(); });
  await solve();
  // 판 2: 훈수 뒤 정답(별 없음), 판 3: 바로 정답(별)
  await click("#janggi button[data-hint]");
  const hinted = await page.evaluate(() => ({ h: KRPG.janggi.cur().hinted, again: KRPG.janggi.hint() }));
  if (!hinted.h || hinted.again !== null) throw Error("hint " + JSON.stringify(hinted));
  await solve(); await solve();
  const r = await page.evaluate(id => ({ ev: __jg.slice(), cur: KRPG.janggi.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#janggi .say")?.textContent }), a.id);
  if (r.ev.length !== 1 || r.ev[0].solved !== 3 || r.ev[0].stars !== 1 || r.ev[0].friend !== a.id || r.cur || r.p < a.p0 + 3) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, wrong: w.say, say: r.say };
};
