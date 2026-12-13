// 친구 고양이: 부탁, 성격에 맞는 고양이 고르기 +7, 이름, 사진, 이레 뒤 스토리 소식
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.friendpet.v1"); localStorage.removeItem("kaist.friendfeed.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&missyou=0&petany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.friendPet && KRPG.specials && KRPG.specials.ready && KRPG.bonds && KRPG.friendFeed && KRPG.bag && KRPG.bag.ITEMS.pet_photo, null, { timeout: 90000 });
  const r0 = await page.evaluate(() => {
    KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close());
    KRPG.specials.state.met.ta = 1; for (let i = 0; i < 12 && KRPG.bonds.level("ta") < 2; i++) KRPG.bonds.add("ta", 10);
    KRPG.friendPet.state.cur = null; KRPG.friendPet.ask("ta");
    const want = { home: "calm", active: "play", worry: "shy" }[KRPG.friendPet.typeOf("ta")];
    KRPG.friendPet.open(); return { want, b: KRPG.bonds.score("ta"), cur: KRPG.friendPet.cur };
  });
  if (!r0.cur || r0.cur.id !== "ta") throw Error("ask " + JSON.stringify(r0));
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  await page.waitForFunction(c => document.querySelector(`#friendpet button[data-cat="${c}"]`), r0.want, { timeout: 8000 });
  await click(`#friendpet button[data-cat="${r0.want}"]`);
  await page.waitForFunction(() => document.querySelector("#friendpet button[data-name]"), null, { timeout: 8000 });
  await page.screenshot({ path: `${out}/friendpet.png` });
  await click("#friendpet button[data-name]");
  await page.waitForFunction(() => document.getElementById("friendpet-done"), null, { timeout: 8000 });
  const r1 = await page.evaluate(() => ({ s: KRPG.friendPet.state, b: KRPG.bonds.score("ta"), again: KRPG.friendPet.ask("ta") }));
  if (r1.s.id !== "ta" || r1.s.cat !== r0.want || r1.b - r0.b < 7 || r1.again !== null) throw Error("adopt " + JSON.stringify({ r1, r0 }));
  await page.evaluate(() => KRPG.clock.advance(1440 * 8));
  await page.waitForFunction(() => KRPG.friendPet.state.news >= 1, null, { timeout: 15000 });
  const r2 = await page.evaluate(() => KRPG.friendFeed.list().filter(p => p.id === "ta").map(p => p.ko || p.t || JSON.stringify(p)));
  if (!r2.length) throw Error("no news");
  const toy = { calm: "brush", play: "string", shy: "box" }[r0.want];
  await page.evaluate(() => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.friendPet.open(); });
  await page.waitForFunction(t => document.querySelector(`#friendpet button[data-toy="${t}"]`), toy, { timeout: 8000 });
  const b3 = await page.evaluate(() => KRPG.bonds.score("ta"));
  await page.evaluate(t => document.querySelector(`#friendpet button[data-toy="${t}"]`).click(), toy);
  await page.waitForFunction(() => document.getElementById("friendpet-visit"), null, { timeout: 8000 });
  const r3 = await page.evaluate(() => ({ b: KRPG.bonds.score("ta"), s: KRPG.friendPet.state, again: KRPG.friendPet.visit("box") }));
  if (r3.s.warm !== 1 || r3.b - b3 < 3 || r3.again !== null) throw Error("visit " + JSON.stringify(r3));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
