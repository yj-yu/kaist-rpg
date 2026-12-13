// 유성 인형뽑기: 한 판 1000원, 집게 힘 좋은 기계에서 인형 위로 떨어뜨리면 잡힘, 하루 열 판, 가방 claw_*
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.clawgame.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&clawgameany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.clawGame && KRPG.bag?.state && KRPG.wallet, null, { timeout: 90000 });
  // 화면: 기계 단추 눌러 놀이 화면, 멈춤 단추
  await page.evaluate(() => { KRPG.closeCard?.(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.wallet.earn(20000, "t"); KRPG.clawGame.open(); });
  await page.click('#clawgame button[data-machine="0"]');
  await page.waitForSelector("#clawgame-stop");
  await page.screenshot({ path: `${out}/clawgame.png` });
  await page.click("#clawgame-stop");
  await page.waitForSelector("#clawgame-last", { timeout: 5000 });
  const r = await page.evaluate(() => {
    const C = KRPG.clawGame, w0 = KRPG.wallet.balance();
    const best = [0, 1, 2].sort((a, b) => C.grip(b) - C.grip(a))[0], weak = [0, 1, 2].sort((a, b) => C.grip(a) - C.grip(b))[0];
    // 약한 기계에서 인형 없는 칸 두 번: 단골 귀띔
    C.pick(weak); const empty = [0, 1, 2, 3, 4, 5, 6, 7, 8].find(p => !C.state.cur.dolls.some(x => Math.abs(x.pos - p) <= 1));
    C.drop(empty); const h2 = C.drop(empty);
    let got = 0, tries = 0;
    C.pick(best);
    while (C.state.plays < 10) { const c = C.state.cur; if (!c.dolls.length) C.pick(best); const res = C.drop(C.state.cur.dolls[0].pos); tries++; if (res?.got) got++; }
    const over = C.drop(0);
    const inv = Object.keys(KRPG.bag.state.inv).filter(k => k.startsWith("claw_")).reduce((a, k) => a + KRPG.bag.state.inv[k], 0);
    return { plays: C.state.plays, n: C.state.n, got, tries, hint: h2?.hint, weakGrip: C.grip(weak), over, inv, money: KRPG.wallet.balance(), w0, empty };
  });
  if (r.plays !== 10 || r.over !== null || r.hint !== r.weakGrip || r.got < 3 || r.inv !== r.n || r.n < r.got || r.w0 - r.money > 9000 || r.w0 - r.money < 8000) throw Error(JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, got: r.got, n: r.n };
};
