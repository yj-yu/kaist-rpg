// 손편지: 함께한 추억만, 끝맺음, 답장 +2씩, 스무 날에 한 번
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.handletter.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&missyou=0&letterfast=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.handLetter && KRPG.specials && KRPG.specials.ready && KRPG.bonds, null, { timeout: 90000 });
  const r0 = await page.evaluate(() => {
    KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close());
    KRPG.specials.state.met.ta = 1; for (let i = 0; i < 6 && KRPG.bonds.level("ta") < 1; i++) KRPG.bonds.add("ta", 5);
    KRPG.bonds.add("ta", 3, "camping"); KRPG.bonds.add("ta", 2, "bowling"); KRPG.bonds.add("ta", 1, "text");
    KRPG.handLetter.open(); return { mem: KRPG.handLetter.memories("ta"), tone: KRPG.handLetter.favTone("ta") };
  });
  if (r0.mem.join() !== "camping,bowling") throw Error("mem " + JSON.stringify(r0));
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const wait = sel => page.waitForFunction(s => document.querySelector(s), sel, { timeout: 8000 });
  await wait('#handletter button[data-to="ta"]'); await click('#handletter button[data-to="ta"]');
  await wait('#handletter button[data-mem="camping"]'); await click('#handletter button[data-mem="camping"]');
  await wait('#handletter button[data-mem="bowling"]'); await click('#handletter button[data-mem="bowling"]');
  await wait(`#handletter button[data-tone="${r0.tone}"]`);
  await page.screenshot({ path: `${out}/handletter.png` });
  const b0 = await page.evaluate(() => KRPG.bonds.score("ta"));
  await click(`#handletter button[data-tone="${r0.tone}"]`);
  await wait("#handletter-done");
  const r = await page.evaluate(() => ({ b: KRPG.bonds.score("ta"), s: KRPG.handLetter.state, again: KRPG.handLetter.write("ta", ["camping"], "thanks") }));
  if (r.b - b0 !== 6 || r.s.n !== 1 || r.s.pending.length || r.again !== null) throw Error("done " + JSON.stringify({ r, b0 }));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
