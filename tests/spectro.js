// 분광 맞히기: bins/cands/resolvable 순수(나트륨이 헬륨 밑에 숨음), make 단계별, 자세히 보기, 틀린 답, 판 셋, 별, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.spectro.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&spectroany=1&mycold=0&abroad=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.spectro && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const P = KRPG.spectro, bad = [];
    if (P.bins(["He"]).join() !== P.bins(["He", "Na"]).join()) bad.push("Na hides");
    if (P.cands(P.bins(["He", "H"])).length !== 2) bad.push("cands");
    if (P.resolvable(["He", "H"], 2) !== 1) bad.push("resolvable");
    for (let i = 0; i < 20; i++) { if (P.resolvable(P.make("t" + i, 0), 2) !== 0) bad.push(["l0", i]); for (const l of [1, 2]) if (P.resolvable(P.make("t" + i, l), 2) < 1) bad.push(["l", l, i]); }
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__sp = []; KRPG.on("spectro", e => __sp.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.spectro.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#spectro button[data-mate="${a.id}"]`);
  await click('#spectro button[data-go="start"]');
  const left = await page.evaluate(() => KRPG.spectro.cur().left);
  if (left !== 3) throw Error("friend scan " + left);
  const pickAns = () => page.evaluate(() => { const c = KRPG.spectro.cur(); c.ans.forEach(e => document.querySelector(`#spectro button[data-el="${e}"]`).click()); });
  // 시료 1: 일부러 틀린 답 하나(첫 원소 하나만) 뒤 정답
  await page.evaluate(() => { const c = KRPG.spectro.cur(); document.querySelector(`#spectro button[data-el="${c.ans[0]}"]`).click(); document.querySelector('#spectro button[data-go="guess"]').click(); document.querySelector(`#spectro button[data-el="${KRPG.spectro.cur().ans[0]}"]`).click(); });
  const t1 = await page.evaluate(() => ({ tries: KRPG.spectro.cur().tries, pick: KRPG.spectro.cur().pick, say: document.querySelector("#spectro .say")?.textContent }));
  if (t1.tries !== 1 || t1.pick.length) throw Error("wrong " + JSON.stringify(t1));
  await pickAns(); await click('#spectro button[data-go="guess"]');
  // 시료 2: 밝은 칸 하나 자세히 보기 뒤 정답
  const sc = await page.evaluate(() => { const c = KRPG.spectro.cur(), b = c.lit[0]; document.querySelector(`#spectro [data-bin="${b}"]`).click(); return { left: KRPG.spectro.cur().left, got: KRPG.spectro.cur().scanned[b] }; });
  if (sc.left !== 2 || !sc.got?.length) throw Error("scan " + JSON.stringify(sc));
  await page.screenshot({ path: `${out}/spectro.png` });
  await pickAns(); await click('#spectro button[data-go="guess"]');
  await pickAns(); await click('#spectro button[data-go="guess"]');
  const r = await page.evaluate(id => ({ ev: __sp.slice(), cur: KRPG.spectro.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#spectro .say")?.textContent }), a.id);
  if (r.ev.length !== 1 || r.ev[0].solved !== 3 || r.ev[0].stars !== 2 || r.ev[0].friend !== a.id || r.cur || r.p < a.p0 + 3) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, wrong: t1.say, say: r.say };
};
