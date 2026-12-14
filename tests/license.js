// 운전면허: 등록(지갑), 연습 힌트, 기능 시험 신호 위반 실격, 다시 보기 5천 원과 감점 합격, 같은 날 도로 주행 막힘, 도로 주행 합격, 친구 말
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.license.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&licenseany=1&mycold=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.license && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const w0 = await page.evaluate(() => { KRPG.wallet.earn(100000, "t"); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.license.open(); return KRPG.wallet.balance(); });
  await click("#license button[data-reg]");
  await click('#license button[data-start="practice"]');
  // 연습: 첫 구간에 틀린 단추 → 힌트, 그다음 끝까지 맞게
  const wrong = await page.evaluate(() => { const p = KRPG.license.cur().parts[0]; return p.pool.find(a => a !== p.seq[0]); });
  await click(`#license button[data-act="${wrong}"]`);
  const ht = await page.evaluate(() => document.querySelector("#license").innerText);
  if (!ht.includes("먼저")) throw Error("hint " + ht);
  const runAll = async (skipFatal, penOnce) => {
    for (let guard = 0; guard < 60; guard++) {
      const s = await page.evaluate(() => { const r = KRPG.license.cur(); if (!r) return null; const p = r.parts[r.st]; return { st: r.st, next: p.seq[r.k], pool: p.pool, fatal: !!p.fatal, k: r.k }; });
      if (!s) return;
      if (skipFatal && s.fatal) { await click(`#license button[data-act="${s.pool.find(a => a !== s.next)}"]`); return; }
      if (penOnce && s.st === 1 && s.k === 0) { penOnce = false; await click(`#license button[data-act="${s.pool.find(a => a !== s.next)}"]`); continue; }
      await click(`#license button[data-act="${s.next}"]`);
    }
  };
  await runAll(false, false);
  const a = await page.evaluate(() => ({ s: KRPG.license.state, w: KRPG.wallet.balance() }));
  if (a.s.lessons !== 1 || w0 - a.w !== 60000 || a.s.run) throw Error("practice " + JSON.stringify(a));
  await page.evaluate(() => { KRPG.clock.advance(1440); KRPG.license.open(); });
  await click('#license button[data-start="skill"]');
  await runAll(true, false);
  const b = await page.evaluate(() => ({ s: KRPG.license.state, txt: document.querySelector("#license").innerText }));
  if (b.s.skill != null || b.s.tries !== 1 || !b.txt.includes("실격")) throw Error("fatal " + JSON.stringify(b));
  await page.evaluate(() => { KRPG.clock.advance(1440); KRPG.license.open(); });
  const w1 = await page.evaluate(() => KRPG.wallet.balance());
  await click('#license button[data-start="skill"]');
  await page.screenshot({ path: `${out}/license.png` });
  await runAll(false, true);
  const c = await page.evaluate(() => ({ s: KRPG.license.state, w: KRPG.wallet.balance(), road: KRPG.license.begin("road"), txt: document.querySelector("#license").innerText }));
  if (c.s.skill == null || w1 - c.w !== 5000 || c.s.best !== 90 || c.road !== null || !c.txt.includes("합격")) throw Error("skill " + JSON.stringify(c));
  await page.evaluate(() => { KRPG.clock.advance(1440); KRPG.license.open(); });
  await click('#license button[data-start="road"]');
  for (let i = 0; i < 5; i++) await click('#license button[data-opt="0"]');
  const d = await page.evaluate(() => { const id = KRPG.specials.list()[2].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    return { s: KRPG.license.state, txt: document.querySelector("#license").innerText, rm: KRPG.remarkHooks.map(h => { try { return h(id); } catch (e) { return null; } }).filter(Boolean).join("|") }; });
  if (d.s.road == null || d.s.run || !d.txt.includes("면허") || !d.rm.includes("대청호")) throw Error("road " + JSON.stringify(d));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
