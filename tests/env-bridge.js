// 공용 환경 모듈 고리: 연못 목록, 게임 달, 물결과 햇빛 먼지가 켜지는지
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.goto(base + "index.html?gfx=mid&motes=on&pondmist=on&server=off", { waitUntil: "commit" });
  await page.waitForFunction(() => window.__g && window.__g.player, null, { timeout: 90000 });
  const r = await page.evaluate(() => { const K = window.__g; const p = K.nature.ponds; const d = p.find(x => x.name === "오리연못") || p[0];
    let cx = 0, cz = 0; for (const q of d.p) { cx += q[0]; cz += q[1]; } K.player.pos.x = cx / d.p.length + 3; K.player.pos.z = cz / d.p.length;
    return { ponds: p.map(x => x.name + ":" + x.lv.toFixed(1)), month: K.clock.month, inside: K.inside }; });
  console.log(JSON.stringify(r));
  await page.waitForFunction(() => window.__g.pondlife.rings > 0 && window.__g.motes.on && window.__g.pondmist.live > 0, null, { timeout: 60000 });
  console.log(JSON.stringify({ pl: await page.evaluate(() => ({ near: __g.pondlife.near, rings: __g.pondlife.rings, motes: __g.motes, mist: __g.pondmist })) }));
  await page.screenshot({ path: out + "/pond.png" });
  if (errs.length) throw Error(errs.join("|"));
};
