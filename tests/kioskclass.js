// 복지관 키오스크 교실: 걱정에 맞는 방법, 순서 단추(헷갈리는 단추는 실수), 대신 눌러 드리면 배움 없음, 세 칸이면 혼자 해냄
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.kioskclass.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&kioskany=1&mycold=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.kioskClass && KRPG.clock, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  await page.evaluate(() => { window.__kc = []; KRPG.on("kioskClass", e => __kc.push(e)); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.kioskClass.open(); });
  await click("#kioskclass button[data-go]");
  const x = await page.evaluate(() => { const l = KRPG.kioskClass.learner(); return { id: l.id, help: l.help, opts: KRPG.kioskClass.cur().opts }; });
  if (x.opts.length !== 4 || !x.opts.includes(x.help) || !x.opts.includes(5)) throw Error("opts " + JSON.stringify(x));
  await click(`#kioskclass button[data-help="${x.help}"]`);
  await page.screenshot({ path: `${out}/kioskclass.png` });
  await click('#kioskclass button[data-pick="3"]');
  for (const k of [0, 1, 2]) await click(`#kioskclass button[data-pick="${k}"]`);
  const a = await page.evaluate(() => ({ s: KRPG.kioskClass.state, ev: __kc.slice(), again: KRPG.kioskClass.start(), txt: document.querySelector("#kioskclass").innerText }));
  if (a.s.lv[x.id] !== 1 || a.s.last.miss !== 1 || !a.s.last.ok || a.ev.length !== 1 || !a.ev[0].first || a.again !== null || !a.txt.includes("끝까지")) throw Error("first " + JSON.stringify(a));
  // 대신 눌러 드리기는 배움이 늘지 않음
  const b = await page.evaluate(() => { const C = KRPG.kioskClass; KRPG.clock.advance(1440); C.start(); const id = C.learner().id, v = C.state.lv[id] || 0; C.help(5); C.pick(0); C.pick(1); const r = C.pick(2); return { r, v, now: C.state.lv[id] || 0 }; });
  if (!b.r?.done || b.r.ok || !b.r.did || b.now !== b.v) throw Error("did " + JSON.stringify(b));
  // 날마다 맞게 도우면 누군가 혼자 해냄
  const c = await page.evaluate(() => { const C = KRPG.kioskClass; for (let i = 0; i < 20 && !C.state.grads; i++) { KRPG.clock.advance(1440); C.start(); C.help(C.learner().help); C.pick(0); C.pick(1); C.pick(2); } return { s: C.state, g: __kc.filter(e => e.grad).length }; });
  if (c.s.grads !== 1 || c.g !== 1 || !Object.values(c.s.lv).includes(3)) throw Error("grad " + JSON.stringify(c));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
