// 과학관 불 끄기: toggle, solve(가장 적게), 친구가 한 칸 눌러 줌(판마다 한 번), 처음 판으로, 가장 적게 풀면 별 둘, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.lightsout.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&lightsoutany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.lightsOut && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const L = KRPG.lightsOut, bad = [];
    if (L.toggle(0, 5) !== ((1 << 5) | (1 << 4) | (1 << 6) | (1 << 1) | (1 << 9))) bad.push("toggle");
    if (L.toggle(0, 0) !== (1 | 2 | 16)) bad.push("corner");
    const b = L.toggle(L.toggle(0, 3), 12); const s = L.solve(b); if (!s || s.n !== 2) bad.push("solve " + JSON.stringify(s));
    const p = L.make("x1"); if (!p || p[0].best < 4 || p[1].best < 5) bad.push("make");
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__lo = []; KRPG.on("lightsOut", e => __lo.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.lightsOut.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#lightsout button[data-mate="${a.id}"]`);
  await click('#lightsout button[data-go="start"]');
  const b0 = await page.evaluate(() => KRPG.lightsOut.cur().b);
  // 아무 데나 한 번 누르고 처음 판으로
  await click('#lightsout button[data-cell="0"]');
  await click('#lightsout button[data-go="reset"]');
  const r0 = await page.evaluate(() => ({ b: KRPG.lightsOut.cur().b, n: KRPG.lightsOut.cur().presses }));
  if (r0.b !== b0 || r0.n !== 0) throw Error("reset " + JSON.stringify(r0));
  await click('#lightsout button[data-go="hint"]');
  const h = await page.evaluate(() => ({ n: KRPG.lightsOut.cur().presses, hb: !!document.querySelector('#lightsout button[data-go="hint"]'), say: document.querySelector("#lightsout .say")?.textContent }));
  if (h.n !== 1 || h.hb || !/눌렀어요/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  await page.screenshot({ path: `${out}/lightsout.png` });
  for (let k = 0; k < 2; k++) {
    const set = await page.evaluate(() => { const L = KRPG.lightsOut; const s = L.solve(L.cur().b); const o = []; for (let i = 0; i < 16; i++) if (s.set >> i & 1) o.push(i); return o; });
    for (const i of set) await click(`#lightsout button[data-cell="${i}"]`);
  }
  const r = await page.evaluate(id => ({ ev: __lo.slice(), cur: KRPG.lightsOut.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#lightsout .say")?.textContent }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 3) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
