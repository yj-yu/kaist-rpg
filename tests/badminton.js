// 갑천 둔치 배드민턴: 몸짓 읽어 받기, 7점 먼저, 친구 짝 대신 받기 +1, 세 번 이기면 조끼
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.badminton.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&badmintonany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.badminton && KRPG.specials?.list?.().length > 5 && KRPG.bag?.state && KRPG.wallet, null, { timeout: 90000 });
  const f = await page.evaluate(() => {
    KRPG.closeCard?.(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.wallet.earn(20000, "t");
    const id = KRPG.specials.list()[7].id; KRPG.specials.state.met[id] = 1; while (KRPG.bonds.level(id) < 1) KRPG.bonds.add(id, 3, "t");
    KRPG.badminton.open(); return { id, s0: KRPG.bonds.score(id), w0: KRPG.wallet.balance() };
  });
  await page.click(`#badminton button[data-mate="${f.id}"]`);
  await page.waitForSelector("#badminton-tell");
  // 첫 공은 일부러 틀림: 친구가 대신 받음. 다음부터 몸짓에 맞게 화면 단추로
  const tellMap = await page.evaluate(() => Object.fromEntries(KRPG.badminton.SHOTS.map(s => [s[0], s[3]])));
  const wrong = await page.evaluate(m => { const s = KRPG.badminton.state.cur.shot; return Object.values(m).find(a => a !== m[s]); }, tellMap);
  await page.click(`#badminton button[data-ans="${wrong}"]`);
  await page.screenshot({ path: `${out}/badminton.png` });
  for (let i = 0; i < 40; i++) {
    const s = await page.evaluate(() => KRPG.badminton.state.cur?.shot || null); if (!s) break;
    await page.click(`#badminton button[data-ans="${tellMap[s]}"]`);
  }
  await page.waitForSelector("#badminton-end", { timeout: 5000 });
  const r = await page.evaluate(id => ({ st: KRPG.badminton.state, s1: KRPG.bonds.score(id), w1: KRPG.wallet.balance(), again: KRPG.badminton.start(null) }), f.id);
  if (r.st.n !== 1 || r.st.wins !== 1 || !(r.s1 >= f.s0 + 1) || f.w0 - r.w1 !== 3000 || r.again !== null) throw Error(JSON.stringify({ f, r }));
  // 혼자: 틀리면 점수 잃음, 세 번째 승리에 조끼
  const v = await page.evaluate(m => {
    const B = KRPG.badminton; let lost = null;
    for (let g = 0; g < 2; g++) { B.state.day = -1; B.start(null);
      if (g === 0) { const s = B.state.cur.shot; lost = B.hit(Object.values(m).find(a => a !== m[s])); }
      let end = null; for (let i = 0; i < 60 && B.state.cur; i++) { const x = B.hit(m[B.state.cur.shot]); if (x.end) end = x.end; }
      if (g === 1) return { lost, end, vest: KRPG.bag.state.inv.club_vest || 0, wins: B.state.wins };
    }
  }, tellMap);
  if (v.lost.point !== "them" || !v.end.win || !v.end.vest || v.vest !== 1 || v.wins !== 3) throw Error("vest " + JSON.stringify(v));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
