// 후배 그 뒤: 후배의 날 뒤 근황 문자, best면 선물, 놓친 후배는 없음, 한 번만
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.juniorafter.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&juniorafterday=2", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.juniorAfter && KRPG.bag, null, { timeout: 90000 });
  let ev = []; await page.exposeFunction("jaEv", e => { ev.push(e); });
  await page.evaluate(() => { KRPG.on("juniorAfter", e => window.jaEv(e)); KRPG.emit("juniorDay", { id: "harin", best: true }); KRPG.emit("juniorDay", { id: "doyun", best: false }); KRPG.emit("juniorDay", { id: "seoa", missed: true }); KRPG.clock.advance(1440 * 2 + 60); if (KRPG.clock.hour < 9 || KRPG.clock.hour >= 21) KRPG.clock.advance(60 * ((33 - KRPG.clock.hour) % 24)); });
  await page.waitForFunction(() => Object.keys(KRPG.juniorAfter.state.sent).length === 2, null, { timeout: 60000, polling: 300 });
  const z = await page.evaluate(() => ({ note: KRPG.bag.state.inv.junior_note || 0, key: KRPG.bag.state.inv.junior_keyring || 0, sent: Object.keys(KRPG.juniorAfter.state.sent).sort(), again: KRPG.juniorAfter.deliver("harin") }));
  if (z.note !== 1 || z.key !== 0 || z.sent.join() !== "doyun,harin" || z.again !== null || ev.length !== 2) throw Error(JSON.stringify({ z, ev }));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
