// 골목 정원등(아카리): verdict(마주 비춤, 숫자, 어둠), count 답 하나, 등 달고 떼기, 틀린 점검, 친구 한 번(잘못 단 등 떼기), 별 둘, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.alleylamp.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&alleylampany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.alleyLamp && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const T = KRPG.alleyLamp, bad = [];
    // 3x3 가운데 담장 1: 길 여덟. 모서리 둘 대각이면 다 밝음
    const g = [-2, -2, -2, -2, 1, -2, -2, -2, -2];
    if (!T.verdict(g, 3, [0, 2]).clash || !T.verdict(g, 3, [0]).dark && !T.verdict(g, 3, [0]).num) bad.push("rules");
    const m = T.make("x1"); if (!m || m.some(p => T.count(p.g, p.n).sols !== 1 || !T.verdict(p.g, p.n, p.sol).ok)) bad.push("make");
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__al = []; KRPG.on("alleyLamp", e => __al.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.alleyLamp.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#alleylamp button[data-mate="${a.id}"]`);
  await click('#alleylamp button[data-go="start"]');
  const wrong = await page.evaluate(() => { const c = KRPG.alleyLamp.cur(), P = c.ps[0]; return P.g.findIndex((x, i) => x === -2 && !P.sol.includes(i)); });
  await click(`#alleylamp button[data-cell="${wrong}"]`);
  const on1 = await page.evaluate(() => KRPG.alleyLamp.cur().on.slice());
  await click('#alleylamp button[data-go="check"]');
  const c1 = await page.evaluate(() => ({ miss: KRPG.alleyLamp.cur().miss, i: KRPG.alleyLamp.cur().i, say: document.querySelector("#alleylamp .say")?.textContent }));
  if (on1.join() !== String(wrong) || c1.miss !== 1 || c1.i !== 0 || !c1.say) throw Error("check " + JSON.stringify([on1, c1]));
  await click('#alleylamp button[data-go="hint"]');
  const h = await page.evaluate(() => ({ on: KRPG.alleyLamp.cur().on.length, hb: !!document.querySelector('#alleylamp button[data-go="hint"]'), say: document.querySelector("#alleylamp .say")?.textContent }));
  if (h.on !== 0 || h.hb || !/여긴 아니야/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  const s1 = await page.evaluate(() => KRPG.alleyLamp.cur().ps[0].sol.slice(0, 2));
  for (const i of s1) await click(`#alleylamp button[data-cell="${i}"]`);
  await page.screenshot({ path: `${out}/alleylamp.png` });
  await click('#alleylamp button[data-go="reset"]');
  const r0 = await page.evaluate(() => KRPG.alleyLamp.cur().on.length);
  if (r0 !== 0) throw Error("reset " + r0);
  for (let g = 0; g < 2; g++) {
    const sol = await page.evaluate(() => { const c = KRPG.alleyLamp.cur(); return c.ps[c.i].sol; });
    for (const i of sol) await click(`#alleylamp button[data-cell="${i}"]`);
    await click('#alleylamp button[data-go="check"]');
  }
  const r = await page.evaluate(id => ({ ev: __al.slice(), cur: KRPG.alleyLamp.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#alleylamp .say")?.textContent }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 3) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
