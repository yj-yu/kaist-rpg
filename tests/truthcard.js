// 희망관 진실 카드(참말쟁이, 거짓말쟁이): ev, sols(답 하나), make, 고르기, 빈칸 발표, 틀린 발표, 친구 귀띔, 별 둘, 수고비, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.truthcard.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&truthcardany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.truthCard && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const T = KRPG.truthCard, bad = [];
    // A: "B는 거짓", B: "A는 진실" -> 답 없음. A: "B는 진실", B: "A는 거짓"도 답 없음. A: "B는 거짓", B: "A는 거짓" -> 둘(한쪽만 진실)
    if (T.sols([[1, 1], [0, 0]]).length !== 0 || T.sols([[1, 1], [1, 0]]).length !== 2) bad.push("sols");
    if (T.ev([5, 1], [true, true], 0) || !T.ev([4, 1], [true, false], 0)) bad.push("ev");
    const m = T.make("x1"); if (!m || m[0].n !== 4 || m[1].n !== 5 || T.sols(m[1].st).length !== 1) bad.push("make");
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__tc = []; KRPG.on("truthCard", e => __tc.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.truthCard.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#truthcard button[data-mate="${a.id}"]`);
  await click('#truthcard button[data-go="start"]');
  await click('#truthcard button[data-who="0"][data-v="1"]');
  let g = await page.evaluate(() => KRPG.truthCard.cur().g);
  if (g[0] !== true) throw Error("mark " + g);
  await click('#truthcard button[data-go="check"]');
  let t = await page.evaluate(() => ({ miss: KRPG.truthCard.cur().miss, say: document.querySelector("#truthcard .say")?.textContent }));
  if (t.miss !== 0 || !/안 고른/.test(t.say || "")) throw Error("blank " + JSON.stringify(t));
  // 정답 반대로 다 고르고 발표 -> 틀림
  const ans0 = await page.evaluate(() => KRPG.truthCard.cur().ps[0].ans);
  for (let i = 0; i < ans0.length; i++) await click(`#truthcard button[data-who="${i}"][data-v="${ans0[i] ? 0 : 1}"]`);
  await page.screenshot({ path: `${out}/truthcard.png` });
  await click('#truthcard button[data-go="check"]');
  t = await page.evaluate(() => ({ miss: KRPG.truthCard.cur().miss, say: document.querySelector("#truthcard .say")?.textContent }));
  if (t.miss !== 1 || !/명이 틀렸다/.test(t.say || "")) throw Error("wrong " + JSON.stringify(t));
  await click('#truthcard button[data-go="hint"]');
  const h = await page.evaluate(() => { const c = KRPG.truthCard.cur(); return { hb: !!document.querySelector('#truthcard button[data-go="hint"]'), ok: c.g[0] === c.ps[0].ans[0], hinted: c.hinted, say: document.querySelector("#truthcard .say")?.textContent }; });
  if (h.hb || !h.ok || h.hinted !== 0 || !/귓속말/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  for (let r = 0; r < 2; r++) {
    const s = await page.evaluate(() => { const c = KRPG.truthCard.cur(); return { ans: c.ps[c.i].ans, g: c.g }; });
    for (let i = 0; i < s.ans.length; i++) if (s.g[i] !== s.ans[i]) await click(`#truthcard button[data-who="${i}"][data-v="${s.ans[i] ? 1 : 0}"]`);
    if (r === 1) await page.screenshot({ path: `${out}/truthcard2.png` });
    await click('#truthcard button[data-go="check"]');
  }
  const r = await page.evaluate(id => ({ ev: __tc.slice(), cur: KRPG.truthCard.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#truthcard .say")?.textContent }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || e.pay !== 18000 || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 3) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
