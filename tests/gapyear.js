// 친구 휴학 고민: 하루 한 번 세 이야기, 들어 주고 묻고 응원하면 good(+8), 쉬면 abroad.away로 빠짐, 소식, 28일 뒤 복귀(+4), 밀어붙이면 +2
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.gapyear.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&gapyearany=1&mycold=0&abroad=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.gapYear && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const a = await page.evaluate(() => {
    const G = KRPG.gapYear, Ls = KRPG.specials.list(), go = Ls.find(s => G.info(s.id).go), stay = Ls.find(s => !G.info(s.id).go);
    for (const s of [go, stay]) { KRPG.specials.state.met[s.id] = 1; KRPG.bonds.add(s.id, 45, "t"); }
    const o = G.offer(go.id); document.querySelectorAll("dialog[open]").forEach(d => d.close()); G.open();
    return { go: go.id, stay: stay.id, ok: !!o, p0: KRPG.bonds.score(go.id), p1: KRPG.bonds.score(stay.id), lv: KRPG.bonds.level(go.id) };
  });
  if (!a.ok || a.lv < 2) throw Error("offer " + JSON.stringify(a));
  await click('#gapyear button[data-talk="listen"]');
  const t1 = await page.evaluate(() => ({ again: KRPG.gapYear.talk("ask"), txt: document.querySelector("#gapyear").innerText }));
  if (t1.again !== null || !t1.txt.includes("오늘은 여기까지")) throw Error("day " + JSON.stringify(t1));
  await page.evaluate(() => { KRPG.clock.advance(1440); KRPG.gapYear.open(); });
  await click('#gapyear button[data-talk="ask"]');
  await page.evaluate(() => { KRPG.clock.advance(1440); KRPG.gapYear.open(); });
  await page.screenshot({ path: `${out}/gapyear.png` });
  await click('#gapyear button[data-talk="support"]');
  const b = await page.evaluate(id => ({ s: KRPG.gapYear.state, p: KRPG.bonds.score(id), away: KRPG.abroad?.away?.(id), list: (KRPG.specials.list() || []).filter(s => s.met && !KRPG.abroad?.away?.(s.id)).map(s => s.id) }), a.go);
  if (!b.s.last.good || !b.s.last.go || b.p - a.p0 < 8 || !b.away || b.list.includes(a.go)) throw Error("decide " + JSON.stringify(b));
  const c = await page.evaluate(id => new Promise(res => { KRPG.clock.advance(1440 * 8); setTimeout(() => { const sent = KRPG.gapYear.state.away?.sent; KRPG.clock.advance(1440 * 21); setTimeout(() => res({ sent, s: KRPG.gapYear.state, away: KRPG.abroad.away(id), p: KRPG.bonds.score(id) }), 1500); }, 1500); }), a.go);
  if (c.sent !== 1 || c.s.away || c.away || c.p - b.p < 4) throw Error("back " + JSON.stringify(c));
  // 밀어붙이기: 속마음이 남고 싶은 친구에게 듣지 않고 쉬라고
  const e = await page.evaluate(id => { const G = KRPG.gapYear; G.offer(id); G.talk("cheer"); KRPG.clock.advance(1440); G.talk("tough"); KRPG.clock.advance(1440); const p0 = KRPG.bonds.score(id); const r = G.talk("pushGo"); return { r, d: KRPG.bonds.score(id) - p0 }; }, a.stay);
  if (!e.r?.done || e.r.good || e.d !== 2) throw Error("push " + JSON.stringify(e));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
