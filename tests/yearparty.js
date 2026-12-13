// 송년회 총무: 시작, 날짜(안 되는 친구 빠짐), 장소, 그날 올해의 상(가장 많이 한 일이 정답), 끝, 놓치면 서운한 알림
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.yearparty.v1"); localStorage.removeItem("kaist.friendlog.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&yearpartyany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.yearParty && KRPG.friendLog && KRPG.bonds && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const a = await page.evaluate(() => {
    const ids = KRPG.specials.list().slice(0, 4).map(s => s.id);
    for (const id of ids) { KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "test"); }
    KRPG.bonds.add(ids[0], 2, "skypark"); KRPG.bonds.add(ids[0], 2, "skypark"); KRPG.bonds.add(ids[0], 2, "bowling");
    const s = KRPG.yearParty.start();
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.yearParty.open();
    return { ids, ok: !!s, n: s?.who?.length, chat: document.querySelector("#yearparty-chat")?.innerText || "" };
  });
  if (!a.ok || a.n < 4 || !/안 돼/.test(a.chat)) throw Error("start " + JSON.stringify(a));
  await page.screenshot({ path: `${out}/yearparty.png` });
  // 가장 많이 오는 날 고르기
  const best = await page.evaluate(() => { const Y = KRPG.yearParty, c = [0, 1, 2].map(i => Y.state.who.filter(id => Y.busyOn(id) !== i).length); return c.indexOf(Math.max(...c)); });
  await page.evaluate(i => document.querySelector(`#yearparty button[data-date="${i}"]`).click(), best);
  const v = await page.evaluate(() => { const Y = KRPG.yearParty, cnt = {}; for (const id of Y.state.came) cnt[Y.wants(id)] = (cnt[Y.wants(id)] || 0) + 1; return Object.entries(cnt).sort((x, y) => y[1] - x[1])[0][0]; });
  await page.evaluate(v => document.querySelector(`#yearparty button[data-venue="${v}"]`).click(), v);
  const w = await page.evaluate(() => { const Y = KRPG.yearParty.state; KRPG.clock.advance(1440 * (Y.date - KRPG.clock.day)); return { stage: Y.stage, came: Y.came, top: KRPG.yearParty.awardOpts(KRPG.specials.list()[0].id) }; });
  if (w.stage !== "wait") throw Error("wait " + JSON.stringify(w));
  if (w.came.includes(a.ids[0]) && w.top.top !== "skypark") throw Error("top " + JSON.stringify(w.top));
  let ev = null; await page.exposeFunction("ypEv", e => { ev = e; });
  const p0 = await page.evaluate(ids => { KRPG.on("yearParty", e => window.ypEv(e)); return ids.map(id => KRPG.bonds.score(id)); }, a.ids);
  await page.evaluate(() => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.yearParty.open(); });
  for (let i = 0; i < 8; i++) {
    const more = await page.evaluate(() => { const Y = KRPG.yearParty, next = Y.state.came.find(id => Y.state.aw[id] == null); if (!next) return false; const o = Y.awardOpts(next); const k = o.top || o.opts[0]; document.querySelector(`#yearparty button[data-award="${k}"]`).click(); return true; });
    if (!more) break;
  }
  await page.evaluate(() => KRPG.yearParty.open());
  await page.waitForTimeout(200);
  const e = await page.evaluate(ids => ({ st: KRPG.yearParty.state, p1: ids.map(id => KRPG.bonds.score(id)) }), a.ids);
  if (!ev || ev.missed || ev.n !== w.came.length || e.st.stage !== "done" || !e.st.done) throw Error("end " + JSON.stringify({ ev, st: e.st }));
  for (const [i, id] of a.ids.entries()) if (w.came.includes(id) && e.p1[i] - p0[i] < 3) throw Error("bond " + id + " " + (e.p1[i] - p0[i]));
  if (await page.evaluate(() => !!KRPG.yearParty.start())) throw Error("twice a year");
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
