// 동물원 겸 놀이공원: 친구와 가서 좋아하는 걸 고르면 기분이 오르고, 끝나면 우정과 취향 노트
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.zooday.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&zoodayany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.zooDay && KRPG.specials?.list?.().length > 5 && KRPG.wallet && KRPG.clock, null, { timeout: 90000 });
  const f = await page.evaluate(() => {
    KRPG.closeCard?.(); document.querySelectorAll("dialog[open]").forEach(d => d.close());
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; while (KRPG.bonds.level(id) < 1) KRPG.bonds.add(id, 3, "test");
    KRPG.clock.advance?.(((10 - KRPG.clock.hour) * 60 + 1440) % 1440 + 5);
    KRPG.zooDay.open();
    return { id, lk: KRPG.zooDay.likes(id), s0: KRPG.bonds.score(id), w0: KRPG.wallet.balance(), h: KRPG.clock.hour };
  });
  await page.click(`#zooday button[data-mate="${f.id}"]`);
  await page.waitForSelector('#zooday button[data-attr="end"]', { timeout: 8000 });
  // 좋아하는 종류 놀거리를 고른다(시간대 제약 없는 것)
  const want = await page.evaluate(lk => KRPG.zooDay.ATTR.filter(a => lk.like.includes(a[3]) && !["giraffe", "parade"].includes(a[0])).map(a => a[0]), f.lk);
  for (const a of want.slice(0, 2)) { await page.click(`#zooday button[data-attr="${a}"]`); await page.waitForSelector("#zooday-last", { timeout: 8000 }); }
  await page.screenshot({ path: `${out}/zooday.png` });
  const mid = await page.evaluate(() => ({ cur: JSON.parse(JSON.stringify(KRPG.zooDay.state.cur)), w: KRPG.wallet.balance() }));
  await page.click('#zooday button[data-attr="end"]');
  await page.waitForSelector("#zooday-done", { timeout: 8000 });
  const r = await page.evaluate(id => ({ st: KRPG.zooDay.state, s1: KRPG.bonds.score(id), fn: KRPG.friendNote?.known?.(id)?.zoo, again: KRPG.zooDay.go(null) }), f.id);
  if (f.w0 - mid.w !== 9000 || mid.cur.picks.length !== Math.min(2, want.length) || mid.cur.mood !== 2 * mid.cur.picks.length || r.st.n !== 1 || r.again !== null) throw Error(JSON.stringify({ f, want, mid, r }));
  if (want.length && (!(r.s1 >= f.s0 + 1) || !f.lk.like.includes(r.fn))) throw Error("bond/note " + JSON.stringify({ f, r }));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, picks: mid.cur.picks, mood: mid.cur.mood };
};
