// 우정 기념일: 기록 있는 친구에게 연락, 좋아하는 방법이면 +5, 한 번만, 다른 친구 다음 차례
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.friendday.v1"); localStorage.removeItem("kaist.friendlog.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&friendday=now", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.friendDay && KRPG.friendLog && KRPG.specials && KRPG.specials.ready && KRPG.bonds, null, { timeout: 90000 });
  const id = await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); const id = KRPG.specials.list()[0].id; KRPG.specials.state.met[id] = 1; for (let i = 0; i < 6 && KRPG.bonds.level(id) < 1; i++) KRPG.bonds.add(id, 5, "pingpong"); return id; });
  await page.waitForFunction(id => KRPG.friendDay.pending()?.id === id, id, { timeout: 15000 });
  const b0 = await page.evaluate(id => { KRPG.friendDay.open(); return KRPG.bonds.score(id); }, id);
  const fav = await page.evaluate(id => KRPG.friendDay.favWay(id), id);
  await page.waitForSelector(`#friendday button[data-way="${fav}"]`, { timeout: 8000 });
  await page.screenshot({ path: `${out}/friendday.png` });
  await page.evaluate(k => document.querySelector(`#friendday button[data-way="${k}"]`).click(), fav);
  await page.waitForSelector("#friendday-done", { timeout: 8000 });
  await page.waitForTimeout(4000);
  const r = await page.evaluate(id => ({ s: KRPG.friendDay.state, b1: KRPG.bonds.score(id), again: KRPG.friendDay.pending(), due: KRPG.friendDay.due().length }), id);
  if (r.s.n !== 1 || r.b1 - b0 !== 5 || r.again || r.due) throw Error("day " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
