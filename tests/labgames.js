// 연구실 놀이: 다섯 놀이를 정답으로 풀어 도장 다섯, 박사 칭호, 카드 단추
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error") errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.labgames.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.labgames, null, { timeout: 90000 });
  await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); });
  const code = await page.evaluate(() => {
    const B = KRPG.buildings.find(B => B.b.k === "lab" && B.b.d), P = KRPG.player.pos;
    for (const [x, z] of B.b.p) { const dx = x - B.c[0], dz = z - B.c[1], l = Math.hypot(dx, dz) || 1, q = [x + dx / l * 3, z + dz / l * 3]; if (!KRPG.buildingAt(q[0], q[1], true)) { P.x = q[0]; P.z = q[1]; break; } }
    KRPG.openCard(B, {}); KRPG.emit("visit", { B, first: false }); return B.b.d;
  });
  if (!await page.$("#lab-card button")) throw Error("no card button at " + code);
  await page.click("#lab-card button");
  await page.click('#labgames button[data-lab="honest"]');
  for (let i = 0; i < 8; i++) await page.click('#labgames button[data-v="1"]');
  await page.click('#labgames button[data-lab="page8"]');
  // 최적 조합 고르기
  await page.evaluate(() => {
    const g = KRPG.labgames.game; let best = null, bc = 1e9;
    for (let m = 1; m < 1 << g.opts.length; m++) { let p = g.start, c = 0, bad = false; for (let i = 0; i < g.opts.length; i++) if (m >> i & 1) { if (g.opts[i].cheat) bad = true; p -= g.opts[i].p; c += g.opts[i].cost; } if (!bad && p <= 8.0001 && c < bc) { bc = c; best = m; } }
    for (let i = 0; i < g.opts.length; i++) if (best >> i & 1) document.querySelector(`#labgames button[data-i="${i}"]`).click();
  });
  await page.screenshot({ path: `${out}/labgames-page8.png` });
  await page.click('#labgames button[data-submit]');
  await page.click('#labgames button[data-lab="gpu"]');
  // 데모는 GPU 1, 나머지는 가장 덜 찬 GPU (욕심쟁이, 70점은 넘는다)
  // 욕심쟁이는 작업 묶음에 따라 70점 밑일 때가 있어 모든 배치를 따져 가장 빨리 끝나는 배치를 고른다(데모는 GPU 1)
  const plan = await page.evaluate(() => {
    const J = KRPG.labgames.game.jobs, n = J.length; let best = null, bm = 1e9;
    for (let m = 0; m < 3 ** n; m++) { const a = [], ld = [0, 0, 0]; let x = m, ok = true; for (let k = 0; k < n; k++) { const i = x % 3; x = (x - i) / 3; if (J[k].demo && i) ok = false; a.push(i); ld[i] += J[k].h; } if (ok && Math.max(...ld) < bm) { bm = Math.max(...ld); best = a; } }
    return best;
  });
  for (const i of plan) await page.evaluate(i => document.querySelector(`#labgames button[data-gpu="${i}"]`).click(), i);
  await page.click('#labgames button[data-lab="snack"]');
  await page.evaluate(() => {
    const g = KRPG.labgames.game, SN = [...document.querySelectorAll("#labgames button[data-i]")];
    // 모두가 만족하는 가장 싼 조합
    const price = b => parseFloat(b.textContent.match(/([\d.]+)k$/)[1]) * 1000;
    let best = null, bc = 1e9;
    for (let m = 1; m < 1 << SN.length; m++) { const set = []; let c = 0; for (let i = 0; i < SN.length; i++) if (m >> i & 1) { set.push(i); c += price(SN[i]); } if (c <= 10000 && c < bc && g.ms.every(x => g.happy(x, set))) { bc = c; best = set; } }
    for (const i of best) document.querySelector(`#labgames button[data-i="${i}"]`).click();
    document.querySelector("#labgames button[data-pay]").click();
  });
  await page.click('#labgames button[data-lab="reviewer"]');
  for (let i = 0; i < 5; i++) await page.click('#labgames button[data-v="2"]');
  await page.screenshot({ path: `${out}/labgames.png` });
  const s = await page.evaluate(() => ({ st: KRPG.labgames.state, deg: KRPG.labgames.degree(), t: KRPG.titles?.list?.().filter(x => /^lab/.test(x.id) && x.got).length }));
  if (Object.keys(s.st.stamp).length !== 5 || s.deg !== 2) throw Error("stamps " + JSON.stringify(s));
  if (s.t !== 2) throw Error("titles " + JSON.stringify(s));
  if (errs.length) throw Error("errors: " + errs.join(" | "));
};
