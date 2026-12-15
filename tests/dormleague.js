// 사랑관 층별 풋살 리그(변 색칠): clash, best, greedy, make, 밤 고르기, 넣기, 빼기, 겹침 점검, 밤 많이 쓴 점검, 다 빼기, 친구 한 번, 별 둘, 이벤트, 우정, 수고비
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.dormleague.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&dormleagueany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.dormLeague && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const D = KRPG.dormLeague, bad = [];
    const tri = { f: 3, m: [[0, 1], [1, 2], [0, 2]] };
    if (D.clash(tri, [0, 0, 1]).size !== 2 || D.clash(tri, [0, 1, 2]).size) bad.push("clash");
    if (D.best(tri)?.k !== 3) bad.push("best");
    if (D.greedy({ f: 5, m: [[0, 1], [3, 4], [1, 2], [2, 3]] }) !== 3 || D.best({ f: 5, m: [[0, 1], [3, 4], [1, 2], [2, 3]] }).k !== 2) bad.push("greedy");
    const m = D.make("x1"); if (!m || m[0].m.length !== 9 || m[1].f !== 7 || D.greedy(m[0]) <= m[0].opt) bad.push("make");
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__dl = []; KRPG.on("dormLeague", e => __dl.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.dormLeague.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#dormleague button[data-mate="${a.id}"]`);
  await click('#dormleague button[data-go="start"]');
  // 넣고 빼기
  await click('#dormleague button[data-night="2"]');
  await click('#dormleague button[data-match="0"]');
  let t = await page.evaluate(() => KRPG.dormLeague.cur().at[0]);
  if (t !== 2) throw Error("put " + t);
  await click('#dormleague button[data-match="0"]');
  t = await page.evaluate(() => KRPG.dormLeague.cur().at[0]);
  if (t !== -1) throw Error("take " + t);
  // 목록 순서 greedy로 채우면 겹침 없지만 밤이 하나 많다
  const gr = await page.evaluate(() => { const c = KRPG.dormLeague.cur(), P = c.ps[0], used = Array(P.f).fill(0); return P.m.map(([a, b]) => { let k = 0; while (used[a] >> k & 1 || used[b] >> k & 1) k++; used[a] |= 1 << k; used[b] |= 1 << k; return k; }); });
  for (let j = 0; j < gr.length; j++) { await click(`#dormleague button[data-night="${gr[j]}"]`); await click(`#dormleague button[data-match="${j}"]`); }
  await click('#dormleague button[data-go="check"]');
  const c1 = await page.evaluate(() => ({ miss: KRPG.dormLeague.cur().miss, say: document.querySelector("#dormleague .say")?.textContent }));
  if (c1.miss !== 1 || !/밤을 \d번 썼어요/.test(c1.say || "")) throw Error("greedy check " + JSON.stringify(c1));
  await page.screenshot({ path: `${out}/dormleague.png` });
  await click('#dormleague button[data-go="reset"]');
  await click('#dormleague button[data-go="hint"]');
  const h = await page.evaluate(() => { const c = KRPG.dormLeague.cur(); return { hb: !!document.querySelector('#dormleague button[data-go="hint"]'), say: document.querySelector("#dormleague .say")?.textContent, hinted: c.hinted, n: c.at.filter(x => x >= 0).length }; });
  if (h.hb || h.hinted !== 0 || h.n !== 1 || !/경기 많은 층부터/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  for (let g = 0; g < 2; g++) {
    // 힌트가 밤 번호를 바꿔 불렀을 수 있으니 다 빼고 해답 그대로 넣는다
    const ps = await page.evaluate(() => { const c = KRPG.dormLeague.cur(); return c.ps[c.i].sol; });
    await click('#dormleague button[data-go="reset"]');
    for (let j = 0; j < ps.length; j++) { await click(`#dormleague button[data-night="${ps[j]}"]`); await click(`#dormleague button[data-match="${j}"]`); }
    if (g === 1) await page.screenshot({ path: `${out}/dormleague2.png` });
    await click('#dormleague button[data-go="check"]');
  }
  const r = await page.evaluate(id => ({ ev: __dl.slice(), cur: KRPG.dormLeague.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#dormleague .say")?.textContent }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || e.pay !== 18000 || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 3) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
