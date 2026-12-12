// 캠퍼스 알바: 서가 정리, 학식 배식, 과외, 배달, 건물 카드 단추
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error") errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.gigs.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&gigfast", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.gigs, null, { timeout: 90000 });
  await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); });
  // 건물 바로 옆으로 옮기고 카드 열기
  const go = (code, card) => page.evaluate(([code, card]) => {
    const B = KRPG.buildings.find(B => B.b.d === code), P = KRPG.player.pos;
    for (const [x, z] of B.b.p) { const dx = x - B.c[0], dz = z - B.c[1], l = Math.hypot(dx, dz) || 1, q = [x + dx / l * 3, z + dz / l * 3]; if (!KRPG.buildingAt(q[0], q[1], true)) { P.x = q[0]; P.z = q[1]; break; } }
    if (card) { KRPG.openCard(B, {}); KRPG.emit("visit", { B, first: false }); }
    return KRPG.gigs.here()?.b?.d + "/" + KRPG.player.pos.x.toFixed(0) + "," + KRPG.player.pos.z.toFixed(0);
  }, [code, card]);
  await page.evaluate(() => KRPG.clock.setTime(12, 10));
  // 📚 서가 정리 (카드 단추로 시작)
  const h = await go("E9", true);
  if (!String(h).startsWith("E9")) throw Error("here " + h);
  const cardBtn = await page.evaluate(() => [...document.querySelectorAll("#gig-card button")].map(b => b.dataset.gig));
  if (!cardBtn.includes("shelf")) throw Error("card " + cardBtn);
  await page.click('#gig-card button[data-gig="shelf"]');
  await page.screenshot({ path: `${out}/gigs-shelf.png` });
  await page.evaluate(() => { for (const n of KRPG.gigs.game.sorted) document.querySelector(`#gigs button[data-call="${n}"]`).click(); });
  let s = await page.evaluate(() => KRPG.gigs.state);
  if (s.n.shelf !== 1 || s.best.shelf !== 3 || !(s.total > 0)) throw Error("shelf " + JSON.stringify(s));
  // 🍱 배식
  await page.evaluate(() => document.querySelector("#gigs").close());
  await go("W2");
  await page.evaluate(() => KRPG.gigs.start("serve"));
  await page.waitForFunction(() => document.querySelector("#gigs button[data-food]"));
  await page.evaluate(() => { for (const f of KRPG.gigs.game.seq) document.querySelector(`#gigs button[data-food="${f}"]`).click(); });
  s = await page.evaluate(() => KRPG.gigs.state);
  if (s.n.serve !== 1 || s.best.serve !== 3) throw Error("serve " + JSON.stringify(s));
  // ✏️ 과외
  await page.evaluate(() => { document.querySelector("#gigs").close(); KRPG.clock.setTime(15, 0); });
  await go("N14");
  const ok = await page.evaluate(() => KRPG.gigs.start("tutor"));
  if (!ok) throw Error("tutor start");
  for (let i = 0; i < 3; i++) await page.click('#gigs button[data-ans="1"]');
  s = await page.evaluate(() => KRPG.gigs.state);
  if (s.n.tutor !== 1 || s.best.tutor !== 3) throw Error("tutor " + JSON.stringify(s));
  await page.screenshot({ path: `${out}/gigs-done.png` });
  // 📦 배달
  await page.evaluate(() => document.querySelector("#gigs").close());
  await go("W2");
  if (!await page.evaluate(() => KRPG.gigs.start("deliv"))) throw Error("deliv start");
  const dv = await page.evaluate(() => KRPG.gigs.delivery());
  if (!dv || !dv.code) throw Error("no delivery");
  const goal = await page.evaluate(() => (KRPG.goalHooks || []).map(f => { try { return f(); } catch (e) { return null; } }).filter(Boolean).some(r => r.ic === "📦"));
  if (!goal) throw Error("goal row");
  await page.evaluate(code => { const B = KRPG.buildings.find(B => B.b.d === code); KRPG.emit("visit", { B, first: false }); }, dv.code);
  s = await page.evaluate(() => KRPG.gigs.state);
  if (s.n.deliv !== 1 || s.deliv || s.cnt !== 4) throw Error("deliv " + JSON.stringify(s));
  // 하루 몫, 기록
  await go("E9"); const lim = await page.evaluate(() => { KRPG.gigs.pay("shelf", 1); return KRPG.gigs.start("shelf"); });
  if (lim) throw Error("limit");
  const j = await page.evaluate(() => KRPG.journal.rows().some(r => r[0] === "💼"));
  if (!j) throw Error("journal");
  if (errs.length) throw Error("errors: " + errs.join(" | "));
};
