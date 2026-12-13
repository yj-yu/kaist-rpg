// 타임캡슐: 연못가에서 묻고(물음 셋, 물건 하나, 친구 쪽지), 60일 뒤 열면 물건이 돌아오고 친구 +2, 바라던 나 판정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.timecapsule.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&timecapsuleany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.timeCapsule && KRPG.bonds && KRPG.specials?.list?.().length > 5 && KRPG.bag?.state, null, { timeout: 90000 });
  const f = await page.evaluate(() => {
    KRPG.closeCard?.(); document.querySelectorAll("dialog[open]").forEach(d => d.close());
    const id = KRPG.specials.list()[0].id; KRPG.specials.state.met[id] = 1;
    while (KRPG.bonds.level(id) < 2) KRPG.bonds.add(id, 3, "test");
    KRPG.bag.add("choco", 1);
    KRPG.timeCapsule.open();
    return { id, s0: KRPG.bonds.score(id), choco: KRPG.bag.state.inv.choco };
  });
  await page.evaluate(() => {
    for (const [q, i] of [["a", 2], ["b", 0], ["c", 1], ["item", "choco"]]) document.querySelector(`#timecapsule button[data-q="${q}"][data-i="${i}"]`).click();
    document.querySelector("#timecapsule-go").click();
  });
  await page.waitForSelector("#timecapsule-buried", { timeout: 8000 });
  await page.screenshot({ path: `${out}/timecapsule-bury.png` });
  const b = await page.evaluate(id => { const c = KRPG.timeCapsule.state.cur; return { goal: c.goal, item: c.item, notes: c.notes.map(n => n[0]), choco: KRPG.bag.state.inv.choco, again: KRPG.timeCapsule.bury(0, 0, 0), due: KRPG.timeCapsule.due() }; }, f.id);
  if (b.goal !== "city" || b.item !== "choco" || !b.notes.includes(f.id) || b.choco !== f.choco - 1 || b.again !== null || b.due) throw Error("bury " + JSON.stringify({ f, b }));
  // 버스 열 번 타고 날짜 앞당기기
  const o = await page.evaluate(id => {
    for (let i = 0; i < 10; i++) KRPG.emit("busRide", { from: "kaist", to: "noeun", mode: "bus" });
    KRPG.timeCapsule.state.cur.at = KRPG.clock.day;
    document.querySelectorAll("dialog[open]").forEach(d => d.close());
    KRPG.timeCapsule.open();
    return { pr: KRPG.timeCapsule.progress(), s1: KRPG.bonds.score(id) };
  }, f.id);
  await page.evaluate(() => document.querySelector("#timecapsule-dig").click());
  await page.waitForSelector("#timecapsule-opened", { timeout: 8000 });
  await page.screenshot({ path: `${out}/timecapsule-open.png` });
  const r = await page.evaluate(id => ({ cur: KRPG.timeCapsule.state.cur, n: KRPG.timeCapsule.state.n, met: KRPG.timeCapsule.state.past.at(-1)?.met, choco: KRPG.bag.state.inv.choco, s2: KRPG.bonds.score(id), txt: document.querySelector("#timecapsule-opened").textContent }), f.id);
  if (r.cur !== null || r.n !== 1 || !r.met || r.choco !== f.choco || !(r.s2 >= o.s1 + 2) || o.pr.now !== 10) throw Error("open " + JSON.stringify({ o, r }));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, txt: r.txt.slice(0, 120) };
};
