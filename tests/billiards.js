// 노은 당구장: 각도와 힘, 빨간 공 둘 맞히면 1점(노란 공 피하기), 다섯 이닝, 친구와 반값 +1
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.billiards.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&billiardsany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.billiards && KRPG.specials?.list?.().length > 5 && KRPG.wallet, null, { timeout: 90000 });
  const f = await page.evaluate(() => {
    KRPG.closeCard?.(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.wallet.earn(30000, "t");
    const w0 = KRPG.wallet.balance(); KRPG.billiards.open(); return { w0 };
  });
  await page.click('#billiards button[data-mate=""]');
  const shot = await page.evaluate(() => { for (let p = 0; p < 3; p++) for (let a = 0; a < 360; a++) { const r = KRPG.billiards.sim(a, p); if (r.point) return { a, p }; } return null; });
  if (!shot) throw Error("no scoring shot from the opening layout");
  // 당구대 오른쪽 끝 가운데를 누르면 대략 오른쪽(0도 근처) 겨냥
  const box = await page.locator("#billiards canvas").boundingBox();
  await page.mouse.click(box.x + box.width - 8, box.y + box.height * (0.5 / 1.27 * (box.height - 12) / box.height + 6 / box.height));
  const tapAim = await page.evaluate(() => +document.querySelector("#billiards-aim").value);
  if (!(tapAim <= 3 || tapAim >= 357)) throw Error("tap aim " + tapAim);
  await page.click(`#billiards button[data-pow="${shot.p}"]`);
  await page.evaluate(a => { const r = document.querySelector("#billiards-aim"); r.value = a; r.oninput(); }, shot.a);
  await page.screenshot({ path: `${out}/billiards.png` });
  await page.click("#billiards-shoot");
  await page.waitForSelector("#billiards-say", { timeout: 15000 });
  const r1 = await page.evaluate(() => ({ me: KRPG.billiards.state.cur?.me, inn: KRPG.billiards.state.cur?.inn, say: document.querySelector("#billiards-say").textContent, w: KRPG.wallet.balance() }));
  if (r1.me !== 1 || r1.inn !== 1 || f.w0 - r1.w !== 8000) throw Error("first " + JSON.stringify({ shot, r1, f }));
  // 나머지는 헛치기로 이닝 넘기기
  const end = await page.evaluate(() => { let e = null; for (let i = 0; i < 40 && KRPG.billiards.state.cur; i++) { const c = KRPG.billiards.state.cur; let a = 0; for (; a < 360; a++) if (!KRPG.billiards.sim(a, 0).point) break; const r = KRPG.billiards.shoot(a, 0); if (r.end) e = r.end; } return { e, st: KRPG.billiards.state }; });
  if (!end.e || end.e.me < 1 || end.st.best < 1 || end.st.n !== 1 || end.e.win !== null) throw Error("end " + JSON.stringify(end));
  // 친구와: 반값, 끝나면 우정 +1
  const m = await page.evaluate(() => {
    const B = KRPG.billiards, id = KRPG.specials.list()[3].id; KRPG.specials.state.met[id] = 1; while (KRPG.bonds.level(id) < 1) KRPG.bonds.add(id, 3, "t");
    const s0 = KRPG.bonds.score(id), w0 = KRPG.wallet.balance(); B.state.day = -1; B.start(id);
    let e = null; for (let i = 0; i < 60 && B.state.cur; i++) { const r = B.shoot((i * 37) % 360, 1); if (r.end) e = r.end; }
    return { e, s0, s1: KRPG.bonds.score(id), paid: w0 - KRPG.wallet.balance() };
  });
  if (!m.e || m.e.mate == null || !(m.s1 >= m.s0 + 1) || m.paid !== 4000 || typeof m.e.win !== "boolean") throw Error("mate " + JSON.stringify(m));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, shot };
};
