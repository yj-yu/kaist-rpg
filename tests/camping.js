// 호숫가 캠핑: 친구, 짐 넷(필수 셋+다리미), 이야기, 밤, 자리값, +3, 머그, 주 1회
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.camping.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&campany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.camping && KRPG.specials && KRPG.specials.ready && KRPG.bonds && KRPG.wallet && KRPG.bag && KRPG.bag.ITEMS.camp_mug, null, { timeout: 90000 });
  const r0 = await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.specials.state.met.ta = 1; for (let i = 0; i < 6 && KRPG.bonds.level("ta") < 1; i++) KRPG.bonds.add("ta", 5); KRPG.wallet.earn(50000, "test"); KRPG.camping.open(); return { b: KRPG.bonds.score("ta"), w: KRPG.wallet.balance() }; });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const wait = sel => page.waitForFunction(s => document.querySelector(s), sel, { timeout: 8000 });
  await wait('#camping button[data-mate="ta"]'); await click('#camping button[data-mate="ta"]');
  for (const g of ["peg", "lamp", "bag", "iron"]) { await wait(`#camping button[data-gear="${g}"]`); await click(`#camping button[data-gear="${g}"]`); }
  await wait('#camping button[data-topic="future"]'); await click('#camping button[data-topic="future"]');
  await wait('#camping button[data-night="stars"]');
  await page.screenshot({ path: `${out}/camping.png` });
  await click('#camping button[data-night="stars"]');
  await wait("#camping-done");
  const lk0 = await page.evaluate(() => KRPG.camping.favTopic("ta"));
  const r = await page.evaluate(() => ({ s: KRPG.camping.state, b: KRPG.bonds.score("ta"), w: KRPG.wallet.balance(), mug: KRPG.bag.count ? KRPG.bag.count("camp_mug") : 1, txt: document.getElementById("camping-done").textContent, again: KRPG.camping.go(["ta"], ["peg", "lamp", "bag", "water"], "past", "sleep") }));
  if (r.s.n !== 1 || r.s.log[0].hits !== 3 || r.b - r0.b !== (lk0 === "future" ? 4 : 3) || r0.w - r.w < 20000 || r.again !== null || !r.s.mug) throw Error("done " + JSON.stringify({ r, r0 }));
  const lk = await page.evaluate(() => ({ fav: KRPG.camping.favTopic("ta"), note: KRPG.friendNote ? KRPG.friendNote.known("ta") : null }));
  if (lk.fav === "future" && lk.note && !JSON.stringify(lk.note).includes("fire")) throw Error("note " + JSON.stringify(lk));
  if (!/물통|water/i.test(r.txt) || !/다리미|iron/i.test(r.txt)) throw Error("notes " + r.txt);
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
