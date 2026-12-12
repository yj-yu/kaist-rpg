// 같이 걷기: 친구 특수 인물이 뒤따라 걷고, 걸은 거리만큼 우정, 헤어지면 escort 이벤트와 기록
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.escort.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.escort && KRPG.specials?.ready && KRPG.bonds, null, { timeout: 90000 });
  const id = await page.evaluate(() => {
    KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close());
    const id = KRPG.specials.list()[0].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "test");
    KRPG.escort.start(id); return id;
  }).catch(e => e.message);
  const who = await page.evaluate(() => KRPG.escort.who());
  if (!who) throw Error("not following " + id);
  const b0 = await page.evaluate(id => KRPG.bonds.score(id), who);
  // 플레이어를 300m 걸린다(조금씩 옮겨 따라오게)
  for (let k = 0; k < 60; k++) await page.evaluate(() => { const p = KRPG.player.pos; p.x += 5; KRPG.player.yaw = Math.PI / 2; });
  await page.waitForTimeout(300);
  for (let k = 0; k < 70; k++) { await page.evaluate(() => { const p = KRPG.player.pos; p.x += 2.5; }); await page.waitForTimeout(120); }
  await page.waitForTimeout(800);
  const st = await page.evaluate(() => { const c = KRPG.escort.cur, p = KRPG.player.pos; return { m: c.m, d: Math.hypot(p.x - c.mesh.position.x, p.z - c.mesh.position.z), vis: c.mesh.visible }; });
  if (!st.vis || st.d > 8) throw Error("not close " + JSON.stringify(st));
  await page.screenshot({ path: out + "/escort.png" });
  const ev = await page.evaluate(() => new Promise(r => { KRPG.on("escort", e => r(e)); KRPG.escort.stop(); }));
  const b1 = await page.evaluate(id => KRPG.bonds.score(id), who);
  if (!(ev.m > 50) || b1 <= b0) throw Error("reward " + JSON.stringify({ ev, b0, b1 }));
  if (await page.evaluate(id => KRPG.escort.start(id), who)) throw Error("twice a day");
  // 특수 인물 창에 줄이 붙는다
  await page.evaluate(id => KRPG.specials.open(id), who);
  await page.waitForSelector("#escort-row", { timeout: 3000 });
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, ev };
};
