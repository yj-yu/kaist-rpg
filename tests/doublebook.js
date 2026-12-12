// 약속 겹침: 셋이 놀기(라이벌이면 화제로 잇기), 한쪽 고르기
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.doublebook.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&dbany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.doubleBook && KRPG.specials && KRPG.specials.ready && KRPG.bonds && KRPG.bonds.edges().length, null, { timeout: 90000 });
  // 라이벌 짝 하나 찾기
  const pr = await page.evaluate(() => {
    KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close());
    const e = KRPG.bonds.edges().find(x => x[2] === "rival" && KRPG.doubleBook.shared(x[0], x[1]).length) || KRPG.bonds.edges().find(x => x[2] === "rival");
    for (const id of [e[0], e[1]]) { KRPG.specials.state.met[id] = 1; for (let i = 0; i < 6 && KRPG.bonds.level(id) < 1; i++) KRPG.bonds.add(id, 5); }
    const c = KRPG.doubleBook.ask(e[0], e[1]); KRPG.doubleBook.open();
    return { a: e[0], b: e[1], sh: KRPG.doubleBook.shared(e[0], e[1]), tie: KRPG.doubleBook.tie(e[0], e[1]), sa: KRPG.bonds.score(e[0]), sb: KRPG.bonds.score(e[1]), c: !!c };
  });
  if (!pr.c || pr.tie !== "rival") throw Error("pair " + JSON.stringify(pr));
  await page.screenshot({ path: `${out}/doublebook.png` });
  await page.evaluate(() => document.querySelector('#doublebook button[data-pick="both"]').click());
  await page.waitForFunction(() => document.querySelector("#doublebook button[data-topic]"), null, { timeout: 5000 });
  const topic = pr.sh[0] || "coffee";
  await page.evaluate(t => document.querySelector(`#doublebook button[data-topic="${t}"]`).click(), topic);
  await page.waitForFunction(() => document.getElementById("db-done"), null, { timeout: 5000 });
  const r = await page.evaluate(p => ({ s: KRPG.doubleBook.state, da: KRPG.bonds.score(p.a) - p.sa, db: KRPG.bonds.score(p.b) - p.sb }), pr);
  const want = pr.sh.length ? 5 : 1;
  if (r.s.n !== 1 || r.s.both !== 1 || r.s.cur || r.da !== want || r.db !== want) throw Error("both " + JSON.stringify(r) + " " + JSON.stringify(pr));
  // 한쪽만: 다른 쪽 -2
  const one = await page.evaluate(p => { const sa = KRPG.bonds.score(p.a), sb = KRPG.bonds.score(p.b); KRPG.doubleBook.ask(p.a, p.b); KRPG.doubleBook.choose("a"); const m = KRPG.doubleBook.meet(); return { m, da: KRPG.bonds.score(p.a) - sa, db: KRPG.bonds.score(p.b) - sb }; }, pr);
  if (!one.m || one.da !== 6 || one.db !== -2) throw Error("one " + JSON.stringify(one));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
