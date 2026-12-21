// 대사 프롬프터: choices 순수(맞는 줄 포함 셋, 서로 다름), 대본 읽고 막 올리기, 엿보기 반만, 막힌 곳 셋, 한 주 한 번
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.prompter.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&prompterany=1&mycold=0&abroad=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.prompter && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => { const Pm = KRPG.prompter, bad = []; for (let p = 0; p < Pm.PLAYS.length; p++) for (let l = 2; l < 8; l++) for (const s of ["a", "b", "c"]) { const c = Pm.choices(p, l, s); if (c.length !== 3 || !c.includes(l) || new Set(c).size !== 3 || c.includes(l - 1)) bad.push([p, l, s, c]); } return bad; });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__pr = []; KRPG.on("prompter", e => __pr.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.prompter.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click("#prompter button[data-go]");
  const fl = await page.evaluate(() => { const c = KRPG.prompter.cur(), t = KRPG.prompter.PLAYS[c.p][1][c.fline]?.[0] || ""; return { ok: c.lines.includes(c.fline) && new Set(c.lines).size === 3 && /^(학생|막내|주인):/.test(t), c }; });
  if (!fl.ok) throw Error("fline " + JSON.stringify(fl));
  await click("#prompter button[data-ready]");
  await click("#prompter button[data-peek]");
  await page.screenshot({ path: `${out}/prompter.png` });
  for (let n = 0; n < 3; n++) {
    const k = await page.evaluate(() => { const c = KRPG.prompter.cur(); return c.lines[c.i]; });
    await click(`#prompter button[data-line="${k}"]`);
  }
  const r = await page.evaluate(id => { const Pm = KRPG.prompter; return { s: Pm.state, ev: __pr.slice(), p: KRPG.bonds.score(id) }; }, a.id);
  if (r.s.last.hits !== 2.5 || r.s.last.peeked !== 1 || r.s.perfect !== 0 || r.ev.length !== 1 || !r.ev[0].first || r.ev[0].friend !== a.id || r.p < a.p0 + 1 || r.s.cur) throw Error("end " + JSON.stringify({ a, r }));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, last: r.s.last };
};
