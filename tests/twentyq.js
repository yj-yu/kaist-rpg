// 스무고개: 답 묶음이 모두 다른지, 질문 답, 틀린 찍기 값, 맞히기 점수와 칭호, 스무 개 다 쓰면 짐
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.twentyq.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&twentyqany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.twentyQ && KRPG.bonds && KRPG.titles && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const u = await page.evaluate(() => { const v = Object.values(KRPG.twentyQ.THINGS).map(t => t[1].join("")); return new Set(v).size === v.length && v.every(x => x.length === KRPG.twentyQ.QS.length); });
  if (!u) throw Error("answer sets not unique");
  const a = await page.evaluate(() => {
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); const id = KRPG.specials.list()[0].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t"); const b0 = KRPG.bonds.score(id);
    KRPG.twentyQ.ask(id, "laptop"); KRPG.twentyQ.open();
    const click = s => document.querySelector(`#twentyq ${s}`).click();
    click('[data-q="elec"]'); click('[data-q="hand"]'); click('[data-q="ride"]');
    const t = document.querySelector("#twentyq").innerText; click('[data-g="studentid"]'); const used = KRPG.twentyQ.state.cur.used; click('[data-g="laptop"]');
    return { id, b0, t, used, b: KRPG.bonds.score(id), st: KRPG.twentyQ.state, end: document.querySelector("#twentyq").innerText, ti: KRPG.titles.count("tqFast") };
  });
  await page.screenshot({ path: `${out}/twentyq.png` });
  if (!/전기를 써\?\n응/.test(a.t) || !/탈 수 있어\?\n아니/.test(a.t) || a.used !== 5 || a.b - a.b0 !== 2 || a.st.won !== 1 || !/정답, 노트북/.test(a.end) || a.ti !== 0) throw Error("win " + JSON.stringify(a));
  const b = await page.evaluate(id => { const b0 = KRPG.bonds.score(id); KRPG.twentyQ.ask(id, "goose"); KRPG.twentyQ.q("alive"); KRPG.twentyQ.q("water"); KRPG.twentyQ.q("campus"); const r = KRPG.twentyQ.guess("goose"); return { r, d: KRPG.bonds.score(id) - b0, ti: KRPG.titles.count("tqFast") }; }, a.id);
  if (!b.r?.win || b.r.pts !== 3 || b.d !== 3 || b.ti !== 1) throw Error("fast " + JSON.stringify(b));
  const c = await page.evaluate(id => { KRPG.twentyQ.ask(id, "bomunsan"); const ks = Object.keys(KRPG.twentyQ.THINGS).filter(t => t !== "bomunsan"); let r; for (const t of ks) { r = KRPG.twentyQ.guess(t); if (r?.win === false) break; } return { r, st: KRPG.twentyQ.state }; }, a.id);
  if (c.r?.win !== false || c.st.cur || c.st.n !== 3) throw Error("lose " + JSON.stringify(c));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
