// 밤 라디오: 카드 단추, 사연 말투 맞히기, 광고 둘, 56~60분 정시 마무리, 신청곡 친구 +1, 주 한 번
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.djbooth.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&djboothany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.djBooth && KRPG.specials?.list?.().length > 5 && KRPG.buildings?.length, null, { timeout: 90000 });
  const f = await page.evaluate(async () => {
    KRPG.closeCard?.(); document.querySelectorAll("dialog[open]").forEach(d => d.close());
    const id = KRPG.specials.list()[5].id; KRPG.specials.state.met[id] = 1; while (KRPG.bonds.level(id) < 1) KRPG.bonds.add(id, 3, "t");
    const B = KRPG.buildings.find(b => b.b.n === "장영신 학생회관"); KRPG.openCard(B, {}); KRPG.emit("visit", { B }); await new Promise(r => setTimeout(r, 100));
    const card = !!document.querySelector("#djbooth-card button"); KRPG.closeCard();
    KRPG.djBooth.open(); return { id, card, s0: KRPG.bonds.score(id) };
  });
  await page.click("#djbooth-start");
  // 계획: 사연 셋(맞는 말투) 9분, 광고 2, 날씨 2, 노래는 노래-이야기 번갈아 넣고 56~60분 맞추기
  const plan = await page.evaluate(id => {
    const c = KRPG.djBooth.state.cur, songs = c.deck.filter(x => x.k === "song"), rest = c.deck.filter(x => x.k !== "song");
    let total = rest.reduce((a, x) => a + x.min, 0), pick = [];
    // 친구 곡 먼저, 남은 시간 안에서
    for (const s of songs.sort((a, b) => (b.who === id) - (a.who === id))) if (total + s.min <= 60) { pick.push(s); total += s.min; }
    return { songs: pick.map(s => s.id), rest: rest.map(x => ({ id: x.id, tone: x.tone || null })), total, has: pick.some(s => s.who === id) };
  }, f.id);
  const order = [];
  for (let i = 0; i < Math.max(plan.songs.length, plan.rest.length); i++) { if (plan.songs[i]) order.push({ id: plan.songs[i] }); if (plan.rest[i]) order.push(plan.rest[i]); }
  for (const o of order) { const done = await page.evaluate(() => KRPG.djBooth.state.cur?.done); if (done) break; await page.click(o.tone ? `#djbooth button[data-card="${o.id}"][data-tone="${o.tone}"]` : `#djbooth button[data-card="${o.id}"]`); }
  if (!(await page.evaluate(() => KRPG.djBooth.state.cur?.done))) await page.click("#djbooth-end");
  await page.waitForSelector("#djbooth-done", { timeout: 8000 });
  await page.screenshot({ path: `${out}/djbooth.png` });
  const r = await page.evaluate(id => ({ c: KRPG.djBooth.state.cur, s1: KRPG.bonds.score(id), again: KRPG.djBooth.start() }), f.id);
  if (!f.card || plan.total < 56 || r.c.min !== plan.total || r.again !== null || (plan.has && !(r.s1 >= f.s0 + 1)) || r.c.listeners < 60) throw Error(JSON.stringify({ f, plan, r }));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, listeners: r.c.listeners, min: r.c.min };
};
