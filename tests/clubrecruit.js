// 동아리 신입 모집: 정회원 이상만, 새내기 말 바람에 맞는 홍보면 가입, 사탕은 짧게, 평판 +4씩(addRep), 하루 한 번, 틀리면 가입 없음
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.clubrecruit.v1"); localStorage.removeItem("kaist.clubs.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&recruitany=1&mycold=0", { waitUntil: "commit" });
  await page.waitForFunction(() => { if (!window.KRPG || !KRPG.clubRecruit || !KRPG.clubs) return false; KRPG.clubs.load(); return KRPG.clubs.list().length > 0; }, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const a = await page.evaluate(() => { const id = KRPG.clubs.list()[1].id; KRPG.clubs.join(id); const no = KRPG.clubRecruit.start(id); KRPG.clubs.addRep(id, 30); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.clubRecruit.open(); return { id, no, rep: KRPG.clubs.state.in[id].rep }; });
  if (a.no !== null || a.rep !== 30) throw Error("pre " + JSON.stringify(a));
  await click(`#clubrecruit button[data-club="${a.id}"]`);
  await page.screenshot({ path: `${out}/clubrecruit.png` });
  let expect = 0;
  for (let i = 0; i < 8; i++) {
    const tag = await page.evaluate(() => { const r = KRPG.clubRecruit.cur(); return r ? r.q[r.i].tag : null; });
    if (!tag) break; if (tag !== "candy") expect++;
    await click(`#clubrecruit button[data-pitch="${tag}"]`);
  }
  const b = await page.evaluate(id => ({ s: KRPG.clubRecruit.state, rep: KRPG.clubs.state.in[id].rep, again: KRPG.clubRecruit.start(id), txt: document.querySelector("#clubrecruit").innerText }), a.id);
  if (b.s.run || b.s.last.got !== expect || b.rep - 30 !== expect * 4 || b.again !== null || !b.txt.includes("가입")) throw Error("run " + JSON.stringify({ b, expect }));
  // 다음 날: 모두 엉뚱한 카드 → 가입 0, 시간 소진
  const c = await page.evaluate(id => { KRPG.clock.advance(1440); const R = KRPG.clubRecruit; R.start(id); let x; for (let i = 0; i < 10 && R.cur(); i++) { const t = R.cur().q[R.cur().i].tag; x = R.pitch(t === "light" ? "stage" : "light"); } return x; }, a.id);
  if (!c?.done || c.got !== 0) throw Error("wrong " + JSON.stringify(c));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
