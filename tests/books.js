// 도서관 책: 건물 카드에서 서가 열기, 빌리기, 세 장 읽기, 반납, 책 좋아하는 인물과 이야기
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.books.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.books && KRPG.buildings && KRPG.buildings.length, null, { timeout: 90000 });
  await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); });
  // 학술문화관 앞에서 건물 카드
  await page.evaluate(() => { const B = KRPG.buildings.find(B => B.b.d === "E9"); const P = KRPG.player.pos; let best = null; for (const [x, z] of B.b.p) { const dx = x - B.c[0], dz = z - B.c[1], l = Math.hypot(dx, dz) || 1; const q = [x + dx / l * 3, z + dz / l * 3]; if (!KRPG.buildingAt(q[0], q[1], true)) { best = q; break; } } P.x = best[0]; P.z = best[1]; KRPG.openCard(B, {}); KRPG.emit("visit", { B, first: false }); });
  await page.waitForSelector("#books-open", { timeout: 8000, state: "attached" });
  await page.evaluate(() => document.querySelector("#books-open").click());
  await page.waitForSelector("#books button[data-book]", { timeout: 8000, state: "attached" });
  await page.screenshot({ path: `${out}/books-shelf.png` });
  const id = await page.evaluate(() => { const b = document.querySelector("#books button[data-book]"); const id = b.dataset.book; b.click(); return id; });
  const xp0 = await page.evaluate(() => KRPG.rpg.state.xp);
  for (let i = 1; i <= 3; i++) {
    await page.waitForFunction(() => [...document.querySelectorAll("#books button")].some(b => /읽기|Read/.test(b.textContent)), null, { timeout: 8000 });
    await page.evaluate(() => [...document.querySelectorAll("#books button")].find(b => /읽기|Read/.test(b.textContent)).click());
    await page.waitForFunction(n => document.querySelector(`#books .page[data-ch="${n}"]`), i, { timeout: 8000 });
  }
  await page.screenshot({ path: `${out}/books-read.png` });
  const mid = await page.evaluate(() => ({ cur: KRPG.books.cur(), xp: KRPG.rpg.state.xp }));
  if (!mid.cur || mid.cur.ch !== 3 || mid.xp - xp0 < 30) throw Error("read " + JSON.stringify(mid) + " xp0 " + xp0);
  await page.evaluate(() => [...document.querySelectorAll("#books button")].find(b => /반납|Return/.test(b.textContent)).click());
  await page.waitForFunction(() => !KRPG.books.cur() && KRPG.books.state.total === 1, null, { timeout: 8000 });
  // 책 좋아하는 인물
  const fan = await page.evaluate(id => KRPG.books.list().find(b => b.id === id).fan, id);
  const b0 = await page.evaluate(f => KRPG.bonds.score ? KRPG.bonds.score(f) : 0, fan);
  await page.evaluate(f => KRPG.emit("specialTalk", { id: f }), fan);
  await page.waitForFunction(f => !KRPG.books.state.fan[f], fan, { timeout: 5000 });
  await page.waitForTimeout(500);
  const b1 = await page.evaluate(f => KRPG.bonds.score ? KRPG.bonds.score(f) : 0, fan);
  if (!(b1 > b0)) throw Error(`bond ${b0} -> ${b1}`);
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, id, fan, b0, b1 };
};
