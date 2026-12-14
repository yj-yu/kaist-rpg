// 납땜의 밤: current/grade 순수, 색과 전압마다 딱 좋은 저항 하나, 멀티미터 두 번, 만점이면 배지, 타는 LED
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.ledbadge.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&ledbadgeany=1&mycold=0&abroad=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.ledBadge && KRPG.bag?.ITEMS?.led_badge && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const B = KRPG.ledBadge, bad = [];
    if (B.current(5, 2, 150) !== 20 || B.grade(20) !== 2 || B.grade(12) !== 1 || B.grade(30) !== -1 || B.grade(5) !== 0) bad.push("fn");
    for (const V of [5, 9]) for (const vf of [2.0, 2.1, 2.2, 3.1, 3.2]) { const n = B.RES.filter(r => B.grade(B.current(V, vf, r)) === 2).length; if (n !== 1) bad.push(V + ":" + vf + ":" + n); }
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__lb = []; KRPG.on("ledBadge", e => __lb.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.ledBadge.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#ledbadge button[data-mate="${a.id}"]`);
  await click("#ledbadge button[data-go]");
  const best = await page.evaluate(() => { const B = KRPG.ledBadge; return B.cur().kit.map(k => B.RES.find(r => B.grade(B.current(k.V, k.vf, r)) === 2)); });
  for (let i = 0; i < 5; i++) await page.selectOption(`#ledbadge select[data-led="${i}"]`, String(best[i]));
  await click('#ledbadge button[data-probe="0"]');
  const pr = await page.evaluate(() => KRPG.ledBadge.cur().probes);
  if (pr.length !== 1 || !(pr[0].mA >= 15 && pr[0].mA <= 22)) throw Error("probe " + JSON.stringify(pr));
  await page.screenshot({ path: `${out}/ledbadge.png` });
  await click("#ledbadge button[data-solder]");
  const r = await page.evaluate(id => ({ ev: __lb.slice(), s: KRPG.ledBadge.state, p: KRPG.bonds.score(id), bad: KRPG.bag.state.inv.led_badge, again: KRPG.ledBadge.start(null) }), a.id);
  if (r.ev.length !== 1 || r.ev[0].pts !== 10 || r.ev[0].burnt || r.bad !== 1 || r.p < a.p0 + 2 || r.again !== null) throw Error("end " + JSON.stringify({ a, r }));
  // 다음 주: 47옴만 꽂으면 타는 LED가 생김
  const r2 = await page.evaluate(() => { const B = KRPG.ledBadge; KRPG.clock.advance(1440); B.start(null); for (let i = 0; i < 5; i++) B.pick(i, 47); return B.solder(); });
  if (!(r2.burnt >= 1)) throw Error("burn " + JSON.stringify(r2));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
