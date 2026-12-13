// 열대야: 기숙사 카드 단추(철, 밤), 수박 씨 뱉기 세 번(힘 5 맞바람이면 샘), 친구 +1, 둔치 바람, 하루 한 번
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.summernight.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&summernightany=1&nightorder=0&dormlaundry=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.summerNight && KRPG.specials?.list?.().length > 5 && KRPG.buildings?.length, null, { timeout: 90000 });
  const f = await page.evaluate(() => {
    KRPG.closeCard?.(); document.querySelectorAll("dialog[open]").forEach(d => d.close());
    const ids = KRPG.specials.list().slice(4, 6).map(s => s.id); for (const id of ids) { KRPG.specials.state.met[id] = 1; while (KRPG.bonds.level(id) < 1) KRPG.bonds.add(id, 3, "t"); }
    const B = KRPG.buildings.find(x => x.b?.k === "dorm"); KRPG.openCard(B, {}); KRPG.emit("visit", { B });
    return { s0: ids.map(id => KRPG.bonds.score(id)), ids, btn: !!document.querySelector("#summernight-card button") };
  });
  if (!f.btn) throw Error("no dorm button");
  await page.evaluate(() => document.querySelector("#summernight-card button").click());
  await page.click('#summernight button[data-kind="seed"]');
  await page.waitForSelector("#summernight-spit");
  await page.click('#summernight button[data-power="4"]');
  await page.screenshot({ path: `${out}/summernight.png` });
  for (let i = 0; i < 3; i++) await page.click("#summernight-spit");
  const a = await page.evaluate(ids => ({ st: KRPG.summerNight.state, s1: ids.map(id => KRPG.bonds.score(id)), say: document.querySelector("#summernight-say")?.textContent || "", w: KRPG.summerNight.wind(), again: KRPG.summerNight.start("river") }), f.ids);
  if (a.st.n !== 1 || !(a.st.best >= 8 + a.w) || a.s1.some((v, i) => v < f.s0[i] + 1) || !a.say || a.again !== null) throw Error(JSON.stringify({ a, f }));
  // 힘 5 맞바람: 새는지(바람이 음수인 날)
  const b = await page.evaluate(() => { const S = KRPG.summerNight; S.state.day = -1; S.start("seed"); const w = S.wind(); const r = S.spit(5); return { w, r }; });
  if (b.w < 0 && !b.r.miss) throw Error("headwind " + JSON.stringify(b));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
