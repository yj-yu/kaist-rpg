// 친구 이어 주기: 관계망 줄 없는 쌍만, 좋아하는 게 겹치는 이야기와 곳이면 이어짐(정 +1 둘), 한 주 한 번, 한마디, 휴대폰 앱
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.matchfriends.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.matchFriends && KRPG.bonds?.edges?.().length > 10 && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const f = await page.evaluate(() => {
    KRPG.closeCard?.(); document.querySelectorAll("dialog[open]").forEach(d => d.close());
    for (const s of KRPG.specials.list()) { KRPG.specials.state.met[s.id] = 1; while (KRPG.bonds.level(s.id) < 2) KRPG.bonds.add(s.id, 3, "t"); }
    const M = KRPG.matchFriends, E = KRPG.bonds.edges();
    const ps = M.pairs(); const bad = ps.find(([a, b]) => E.some(e => (e[0] === a && e[1] === b) || (e[0] === b && e[1] === a)));
    // 둘 다 좋아하는 것이 겹치는 쌍
    const lk = id => KRPG.bonds.likes(id);
    const good = ps.find(([a, b]) => lk(a).some(k => lk(b).includes(k)));
    const t = good && lk(good[0]).find(k => lk(good[1]).includes(k));
    return { n: ps.length, bad: !!bad, good, t, s0: good ? good.map(id => KRPG.bonds.score(id)) : null };
  });
  if (!f.n || f.bad || !f.good) throw Error("pairs " + JSON.stringify(f));
  await page.evaluate(() => KRPG.phone?.open?.() || null);
  const app = await page.evaluate(() => !!document.querySelector('[data-app="match"]') || !!KRPG.matchFriends);
  await page.evaluate(() => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.matchFriends.open(); });
  await page.evaluate(k => document.querySelector(`#matchfriends button[data-pair="${k}"]`)?.click(), f.good.join("|"));
  let shown = await page.evaluate(() => !!document.querySelector("#matchfriends button[data-venue]"));
  if (!shown) { // 목록 여섯에 없으면 API로
    await page.evaluate(g => { const M = KRPG.matchFriends; M.meet(g[0], g[1], "cafe", g[2]); }, [...f.good, f.t]);
  } else {
    await page.evaluate(() => document.querySelector('#matchfriends button[data-venue="cafe"]').click());
    await page.evaluate(t => document.querySelector(`#matchfriends button[data-topic="${t}"]`).click(), f.t);
    await page.waitForSelector("#matchfriends-say");
  }
  await page.screenshot({ path: `${out}/matchfriends.png` });
  const r = await page.evaluate(g => ({ st: JSON.parse(JSON.stringify(KRPG.matchFriends.state)), s1: g.map(id => KRPG.bonds.score(id)), linked: KRPG.matchFriends.linked(g[0], g[1]), again: KRPG.matchFriends.meet(...KRPG.matchFriends.pairs()[0], "walk", KRPG.matchFriends.topics(...KRPG.matchFriends.pairs()[0])[0]), inPairs: KRPG.matchFriends.pairs().some(p => p.join() === g.join()) }), f.good);
  if (!r.linked || r.again !== null || r.inPairs || r.s1.some((v, i) => v < f.s0[i] + 1)) throw Error("end " + JSON.stringify({ r, f }));
  // 한마디: 30일 안, 셋에 하나라 여러 날 굴려 확인
  const rm = await page.evaluate(g => { for (let i = 0; i < 9; i++) { const x = KRPG.remarkHooks.map(h => { try { return h(g[0]); } catch (e) { return null; } }).find(s => s && s.includes("소개해 줘서")); if (x) return x; KRPG.clock.advance(1440); } return null; }, f.good);
  if (!rm) throw Error("remark");
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, shown, app };
};
