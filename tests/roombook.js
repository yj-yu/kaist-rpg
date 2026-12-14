// 세미나실 예약표: best(동적 계획), 두 욕심이 손해, 신청 넣고 빼기, 겹치면 못 넣음, 친구 한 번, 날마다 가장 많으면 별 둘, 수고비, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.roombook.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&roombookany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.roomBook && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const B = KRPG.roomBook, bad = [];
    const R = [{ s: 9, e: 13, w: 20 }, { s: 9, e: 11, w: 12 }, { s: 11, e: 13, w: 12 }];
    const b = B.best(R); if (b.sum !== 24 || b.set.join() !== "1,2") bad.push("best " + JSON.stringify(b));
    if (B.greedyBig(R) !== 20) bad.push("big");
    const m = B.make("x1"); if (!m || m.some(p => B.greedyBig(p.R) >= p.best || B.greedyEnd(p.R) >= p.best)) bad.push("make");
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__rb = []; KRPG.on("roomBook", e => __rb.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.roomBook.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#roombook button[data-mate="${a.id}"]`);
  await click('#roombook button[data-go="start"]');
  // 겹치는 둘을 찾아 넣어 보기
  const pr = await page.evaluate(() => { const R = KRPG.roomBook.cur().ps[0].R; for (let i = 0; i < R.length; i++) for (let j = i + 1; j < R.length; j++) if (R[i].s < R[j].e && R[j].s < R[i].e) return [i, j]; return null; });
  await click(`#roombook button[data-req="${pr[0]}"]`); await click(`#roombook button[data-req="${pr[1]}"]`);
  const c1 = await page.evaluate(() => ({ p: KRPG.roomBook.cur().pick.slice(), say: document.querySelector("#roombook .say")?.textContent }));
  if (c1.p.join() !== String(pr[0]) || !/이미/.test(c1.say || "")) throw Error("clash " + JSON.stringify(c1));
  await click(`#roombook button[data-req="${pr[0]}"]`);
  if ((await page.evaluate(() => KRPG.roomBook.cur().pick.length)) !== 0) throw Error("off");
  await click('#roombook button[data-go="hint"]');
  const h = await page.evaluate(() => ({ p: KRPG.roomBook.cur().pick.length, hb: !!document.querySelector('#roombook button[data-go="hint"]'), say: document.querySelector("#roombook .say")?.textContent }));
  if (h.p !== 1 || h.hb || !/동그라미/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  await page.screenshot({ path: `${out}/roombook.png` });
  for (let k = 0; k < 2; k++) {
    const set = await page.evaluate(() => { const c = KRPG.roomBook.cur(); return KRPG.roomBook.best(c.ps[c.i].R).set.filter(x => !c.pick.includes(x)); });
    for (const x of set) await click(`#roombook button[data-req="${x}"]`);
    await click('#roombook button[data-go="confirm"]');
  }
  const r = await page.evaluate(id => ({ ev: __rb.slice(), cur: KRPG.roomBook.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#roombook .say")?.textContent }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || e.pay !== 18000 || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 3) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
