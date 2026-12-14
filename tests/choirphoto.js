// 합창단 사진: verdict, solve 최고, greedy와 lisFirst 손해, 아이 눌러 단상/바닥, 틀린 점검, 친구 한 번, 별 둘, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.choirphoto.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&choirphotoany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.choirPhoto && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const T = KRPG.choirPhoto, bad = [];
    // 3 1 2: 단상 1,2 / 바닥 3 -> 단상 2명이 최고. greedy는 3을 단상에 올려 1명
    const hs = [3, 1, 2], s = T.solve(hs);
    if (s.best !== 2 || s.sol.join() !== "0,1,1") bad.push("solve " + JSON.stringify(s));
    if (T.greedy(hs) !== 1) bad.push("greedy");
    if (T.verdict([3, 2, 1], [0, 0, 0]).fOk) bad.push("verdict");
    const m = T.make("x1"); if (!m) bad.push("null");
    else m.forEach(p => { if (T.solve(p.hs).best !== p.best || T.greedy(p.hs) >= p.best || T.lisFirst(p.hs) >= p.best) bad.push("make " + p.hs); });
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__cp = []; KRPG.on("choirPhoto", e => __cp.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.choirPhoto.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#choirphoto button[data-mate="${a.id}"]`);
  await click('#choirphoto button[data-go="start"]');
  await click('#choirphoto button[data-kid="0"]');
  const b1 = await page.evaluate(() => KRPG.choirPhoto.cur().back[0]);
  await click('#choirphoto button[data-go="check"]');
  const c1 = await page.evaluate(() => ({ miss: KRPG.choirPhoto.cur().miss, say: document.querySelector("#choirphoto .say")?.textContent }));
  if (b1 !== 1 || c1.miss !== 1 || !c1.say) throw Error("tap " + JSON.stringify([b1, c1]));
  await click('#choirphoto button[data-go="hint"]');
  const h = await page.evaluate(() => ({ hb: !!document.querySelector('#choirphoto button[data-go="hint"]'), say: document.querySelector("#choirphoto .say")?.textContent, hinted: KRPG.choirPhoto.cur().hinted }));
  if (h.hb || h.hinted !== 0 || !/너무 일찍/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  await page.screenshot({ path: `${out}/choirphoto.png` });
  for (let g = 0; g < 2; g++) {
    const st = await page.evaluate(() => { const c = KRPG.choirPhoto.cur(); return { sol: c.ps[c.i].sol, back: c.back.slice() }; });
    for (let i = 0; i < st.sol.length; i++) if (st.sol[i] !== st.back[i]) await click(`#choirphoto button[data-kid="${i}"]`);
    if (g === 1) await page.screenshot({ path: `${out}/choirphoto2.png` });
    await click('#choirphoto button[data-go="check"]');
  }
  const r = await page.evaluate(id => ({ ev: __cp.slice(), cur: KRPG.choirPhoto.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#choirphoto .say")?.textContent }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 3) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
