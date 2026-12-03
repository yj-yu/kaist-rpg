// 공용 환경 모듈 고리: 연못 목록, 게임 달, 물결과 햇빛 먼지가 켜지는지
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.goto(base + "index.html?gfx=mid&motes=on&pondmist=on&kites=on&whirl=on&redflies=on&server=off", { waitUntil: "commit" });
  await page.waitForFunction(() => window.__g && window.__g.player, null, { timeout: 90000 });
  const r = await page.evaluate(() => { const K = window.__g; const p = K.nature.ponds; const d = p.find(x => x.name === "오리연못") || p[0];
    let cx = 0, cz = 0; for (const q of d.p) { cx += q[0]; cz += q[1]; } K.player.pos.x = cx / d.p.length + 3; K.player.pos.z = cz / d.p.length;
    return { ponds: p.map(x => x.name + ":" + x.lv.toFixed(1)), month: K.clock.month, inside: K.inside }; });
  console.log(JSON.stringify(r));
  await page.waitForFunction(() => window.__g.pondlife.rings > 0 && window.__g.motes.on && window.__g.pondmist.live > 0, null, { timeout: 60000 });
  console.log(JSON.stringify({ pl: await page.evaluate(() => ({ near: __g.pondlife.near, rings: __g.pondlife.rings, motes: __g.motes, mist: __g.pondmist })) }));
  await page.screenshot({ path: out + "/pond.png" });
  // 넓은 잔디 옆에서 연, 앞쪽 빈 땅에서 회오리
  await page.evaluate(() => { const K = window.__g, la = K.nature.landAt, P = K.player.pos; for (let k = 0; k < 5000; k++) { const x = P.x + (Math.random() - .5) * 1400, z = P.z + (Math.random() - .5) * 1400; if ([[0, 0], [8, 0], [-8, 0], [0, 8], [0, -8], [16, 0], [0, 16]].every(([a, c]) => la(x + a, z + c) === 1)) { P.x = x - 40; P.z = z; break; } } });
  await page.waitForFunction(() => window.__g.kites.n > 0 && window.__g.whirl.count > 0 && window.__g.redflies.n > 0, null, { timeout: 60000 });
  console.log(JSON.stringify(await page.evaluate(() => ({ kites: __g.kites, whirl: __g.whirl, wind: __g.wind }))));
  if (errs.length) throw Error(errs.join("|"));
};
