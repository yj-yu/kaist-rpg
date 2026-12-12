// 동네에서 마주친 친구: 친구 집 동네에 내리면 만남, 같이 걷기 +2, 취향 노트에 사는 동네
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.hoodmeet.v1"); localStorage.removeItem("kaist.friendnote.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&hoodmeet=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.hoodMeet && KRPG.homeDinner && KRPG.specials && KRPG.specials.ready && KRPG.bonds && KRPG.friendNote, null, { timeout: 90000 });
  const s0 = await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); for (const s of KRPG.specials.list()) { if (s.id !== "ta") { s.met = false; delete KRPG.specials.state.met[s.id]; } } KRPG.specials.state.met.ta = 1; for (let i = 0; i < 6 && KRPG.bonds.level("ta") < 1; i++) KRPG.bonds.add("ta", 5); const home = KRPG.homeDinner.home("ta"); KRPG.emit("busRide", { from: "kaist", to: home, first: false, mode: "bus" }); return { b: KRPG.bonds.score("ta"), home }; });
  await page.waitForFunction(() => document.querySelector('#hoodmeet button[data-pick="walk"]'), null, { timeout: 8000 });
  await page.screenshot({ path: `${out}/hoodmeet.png` });
  await page.evaluate(() => document.querySelector('#hoodmeet button[data-pick="walk"]').click());
  await page.waitForFunction(() => document.getElementById("hm-done"), null, { timeout: 5000 });
  const r = await page.evaluate(() => ({ b: KRPG.bonds.score("ta"), note: KRPG.friendNote.known("ta"), s: KRPG.hoodMeet.state }));
  if (r.b - s0.b !== 2 || r.note.home !== s0.home || r.s.n !== 1 || r.s.cur) throw Error("meet " + JSON.stringify(r) + " " + JSON.stringify(s0));
  const again = await page.evaluate(h => { KRPG.emit("busRide", { from: "kaist", to: h }); return !!KRPG.hoodMeet.cur; }, s0.home);
  if (again) throw Error("twice a day");
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
