// 졸다가 종점: 유성 가는 버스에서 졸면 가장 먼 동네에서 내림, 요금은 원래대로, 종점 창 고르기
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.doze.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&busfast&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&dozeany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.transit && KRPG.wallet && KRPG.doze && KRPG.transit._dozeWrapped, null, { timeout: 90000 });
  await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); const P = KRPG.player.pos; P.x = 168.7 + 3; P.z = 540.8; });
  const r = await page.evaluate(async () => {
    await KRPG.transit.load();
    const w0 = KRPG.wallet.balance(), p = KRPG.player.pos, ps = KRPG.transit.places();
    const far = ps.filter(q => q.id !== "yuseong-center").map(q => ({ id: q.id, d: Math.hypot(q.x - p.x, q.z - p.z) })).sort((a, b) => b.d - a.d)[0].id;
    const want = ps.find(q => q.id === "yuseong-center"), dw = Math.hypot(want.x - p.x, want.z - p.z);
    const res = await KRPG.transit.ride("yuseong-center");
    return { ok: res && res.ok !== false, far, cur: KRPG.doze.state.cur, paid: w0 - KRPG.wallet.balance(), expect: dw < 4000 ? 1500 : 2000 };
  });
  if (!r.ok || !r.cur || r.cur.to !== r.far || r.cur.want !== "yuseong-center" || (r.paid !== 0 && r.paid > r.expect)) throw Error("ride " + JSON.stringify(r));
  await page.waitForFunction(() => document.querySelector('#doze button[data-pick="1"]'), null, { timeout: 8000 });
  await page.screenshot({ path: `${out}/doze.png` });
  await page.evaluate(() => document.querySelector('#doze button[data-pick="1"]').click());
  await page.waitForFunction(() => document.getElementById("doze-done"), null, { timeout: 8000 });
  const s = await page.evaluate(() => KRPG.doze.state);
  if (s.n !== 1 || s.cur || !s.ends[r.far]) throw Error("pick " + JSON.stringify(s));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, paid: r.paid };
};
