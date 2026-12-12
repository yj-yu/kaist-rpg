// 교환일기: 친구 고르기, 좋아하는 주제, 되묻는 주제, 꺼리는 주제, 다섯 쪽 채우면 기념품과 취향 노트, 휴대폰 앱
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.diary.v1"); localStorage.removeItem("kaist.friendnote.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&diaryfast=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.diary && KRPG.specials && KRPG.specials.ready && KRPG.bonds && KRPG.bag && KRPG.bag.ITEMS && KRPG.bag.ITEMS.exchange_diary, null, { timeout: 90000 });
  const b0 = await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.specials.state.met.ta = 1; for (let i = 0; i < 20 && KRPG.bonds.level("ta") < 2; i++) KRPG.bonds.add("ta", 5); KRPG.diary.open(); return KRPG.bonds.score("ta"); });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  await page.waitForFunction(() => document.querySelector('#diary button[data-friend="ta"]'), null, { timeout: 5000 });
  await click('#diary button[data-friend="ta"]');
  const info = await page.evaluate(() => ({ f: KRPG.diary.fav("ta"), x: KRPG.diary.touchy("ta"), n: KRPG.diary.TOPICS.length }));
  if (info.f === info.x) throw Error("fav == touchy");
  const other = [...Array(info.n).keys()].find(t => t !== info.f && t !== info.x);
  // 1쪽 보통(→ 좋아하는 주제를 되물음), 2쪽 좋아하는 주제(+3 +2), 3쪽 꺼리는 주제, 4, 5쪽 보통
  const plan = [other, info.f, info.x, other, other];
  const gains = [];
  for (let i = 0; i < 5; i++) {
    await page.waitForFunction(() => document.querySelector("#diary button[data-topic]"), null, { timeout: 5000 });
    if (i === 1) { const ask = await page.evaluate(() => KRPG.diary.state.ask); if (ask !== info.f) throw Error("ask " + ask); await page.screenshot({ path: `${out}/diary-reply.png` }); }
    const s0 = await page.evaluate(() => KRPG.bonds.score("ta"));
    await click(`#diary button[data-topic="${plan[i]}"]`);
    gains.push(await page.evaluate(s0 => KRPG.bonds.score("ta") - s0, s0));
  }
  await page.waitForFunction(() => document.getElementById("diary-done"), null, { timeout: 5000 });
  await page.screenshot({ path: `${out}/diary-done.png` });
  const r = await page.evaluate(() => ({ s: KRPG.diary.state, item: KRPG.bag.state.inv.exchange_diary, note: KRPG.friendNote ? KRPG.friendNote.known("ta").diary : -9, app: !!(KRPG.phone && KRPG.phone.apps ? KRPG.phone.apps().some(a => a[0] === "diary" || a.id === "diary") : true) }));
  if (gains[0] !== 1 || gains[1] !== 5 || gains[2] !== 0 || r.s.id !== null || r.s.done.ta !== 1 || r.item !== 1 || r.note !== info.f) throw Error("result " + JSON.stringify({ gains, r, info }));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, gains };
};
