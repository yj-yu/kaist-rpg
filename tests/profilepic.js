// 프로필 사진: 삼등분 선 + 눈 뜸이면 인생 사진(+5), 깜박이면 0, 세 장 뒤 끝, 친구 소식
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.profilepic.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&picany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.profilePic && KRPG.bonds && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const a = await page.evaluate(() => {
    document.querySelectorAll("dialog[open]").forEach(d => d.close());
    const id = KRPG.specials.list()[0].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 30, "text");
    const c = KRPG.profilePic.ask(id, "night"), P = KRPG.profilePic;
    let good = -1, blink = -1, meh = -1;
    for (let t = 0; t < 14; t += 0.01) { const p = P.pose(t, c.seed), g = P.grade(p); if (g === 2 && good < 0) good = t; if (p.blink && blink < 0) blink = t; if (!p.blink && g === 0 && meh < 0) meh = t; }
    const s0 = KRPG.bonds.score(id);
    const r = [P.shoot(blink), P.shoot(meh), P.shoot(good)];
    return { id, r, d: KRPG.bonds.score(id) - s0, cur: P.cur(), best: P.state.best, four: P.shoot(good) };
  });
  if (a.r[0].g !== 0 || !a.r[0].blink || a.r[1].g !== 0 || a.r[2].g !== 2 || a.cur || a.d !== 5 || a.best !== 1 || a.four !== null) throw Error("shots " + JSON.stringify(a));
  // 창에서 단추로 찍기(캔버스 그려짐)
  await page.evaluate(id => { KRPG.profilePic.ask(id, "pond"); KRPG.profilePic.open(); }, a.id);
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${out}/profilepic.png` });
  const b = await page.evaluate(() => { for (let i = 0; i < 3; i++) document.querySelector('#profilepic button[data-shoot]').click(); return { cur: KRPG.profilePic.cur(), n: KRPG.profilePic.state.n, txt: document.querySelector("#profilepic").innerText }; });
  if (b.cur || b.n !== 2 || !/프로필|다음에|고마워/.test(b.txt)) throw Error("dialog " + JSON.stringify(b));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
