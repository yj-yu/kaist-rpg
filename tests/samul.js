// 사물놀이: phrase 순수, 보여 주기와 외웠어요, 악기 단추로 치기, 친구 징(건너뜀), 한 번 다시 듣기, 두 번째 틀리면 끝, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.samul.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&samulany=1&mycold=0&abroad=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.samul && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const P = KRPG.samul.phrase, bad = [], cnt = [0, 0, 0, 0];
    for (let i = 0; i < 50; i++) { const p = P("s" + i, 8); if (p.length !== 8) bad.push("len"); p.forEach(k => cnt[k]++); }
    if (cnt.some(x => x < 60)) bad.push(cnt);
    if (P("a", 5).join("") !== P("a", 5).join("")) bad.push("det");
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__sm = []; KRPG.on("samul", e => __sm.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.samul.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#samul button[data-mate="${a.id}"]`);
  await click("#samul button[data-go]");
  const play = async (wrongAt) => {
    const seq = await page.evaluate(() => document.querySelector("#samul [data-seq]").dataset.seq.split("").map(Number));
    await click("#samul button[data-hide]");
    let n = 0;
    for (const k of seq) { if (k === 1) continue; if (n === wrongAt) { await click(`#samul button[data-inst="${k === 0 ? 2 : 0}"]`); return seq; } await click(`#samul button[data-inst="${k}"]`); n++; }
    return seq;
  };
  // 3, 4, 5박 맞히기
  for (let i = 0; i < 3; i++) await play(-1);
  const c1 = await page.evaluate(() => KRPG.samul.cur());
  if (c1.best !== 5 || c1.len !== 6) throw Error("climb " + JSON.stringify(c1));
  // 6박: 처음 틀림 → 다시 듣기, 다시 맞힘
  const s6 = await page.evaluate(() => KRPG.samul.cur().seq);
  const nonJing = s6.filter(k => k !== 1).length;
  if (nonJing > 0) {
    await play(0);
    const c2 = await page.evaluate(() => KRPG.samul.cur());
    if (!c2 || !c2.show || c2.lives !== 0) throw Error("again " + JSON.stringify(c2));
  }
  await play(-1);
  await page.screenshot({ path: `${out}/samul.png` });
  // 7박: 틀려서 끝 (징만 있는 마디면 다음으로)
  let r = null;
  for (let t = 0; t < 4 && !r; t++) {
    const s = await page.evaluate(() => KRPG.samul.cur()?.seq);
    if (!s) break;
    if (s.every(k => k === 1)) { await play(-1); continue; }
    await play(0); r = 1;
  }
  const z = await page.evaluate(id => ({ ev: __sm.slice(), cur: KRPG.samul.cur(), p: KRPG.bonds.score(id), again: KRPG.samul.start(null), say: document.querySelector("#samul .say")?.textContent }), a.id);
  if (z.ev.length !== 1 || z.ev[0].best < 6 || z.ev[0].friend !== a.id || z.cur || z.again !== null || z.p < a.p0 + 2) throw Error("end " + JSON.stringify(z));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, best: z.ev[0].best, say: z.say };
};
