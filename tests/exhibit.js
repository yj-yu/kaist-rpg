// 골목 갤러리 사진전: 창밖 사진 8장 넘어야, 주제와 다섯 장, 점수, 다음 날 여는 날 친구 +1, 30일에 한 번
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.exhibit.v1"); localStorage.removeItem("kaist.busphoto.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.exhibit && KRPG.busPhoto && KRPG.specials?.list?.().length > 5 && KRPG.wallet && KRPG.transit?.places, null, { timeout: 90000 });
  // 갤러리 동네로 옮기고 낮 시간
  await page.waitForFunction(() => { KRPG.transit.load?.(); return (KRPG.transit.places() || []).some(p => p.id === "daeheung-eunhaeng-seonhwa"); }, null, { timeout: 30000 });
  const f = await page.evaluate(() => {
    KRPG.closeCard?.(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.wallet.earn(50000, "t");
    const q = KRPG.transit.places().find(p => p.id === "daeheung-eunhaeng-seonhwa"); KRPG.player.pos.x = q.x; KRPG.player.pos.z = q.z;
    KRPG.clock.advance(((13 - KRPG.clock.hour + 24) % 24) * 60);
    const early = KRPG.exhibit.hang("water", []);
    const B = KRPG.busPhoto; [["wolpyeong-galma", 0], ["wolpyeong-galma", 1], ["doan-gwanjeo", 0], ["doryong-sinseong", 1], ["daedeok-songchon", 0], ["noeun", 0], ["station-market", 1], ["junggu-south", 0]].forEach(([h, b]) => B.snap(h, b));
    const id = KRPG.specials.list()[0].id; KRPG.specials.state.met[id] = 1; while (KRPG.bonds.level(id) < 1) KRPG.bonds.add(id, 3, "t");
    KRPG.exhibit.open(); return { early, id, s0: KRPG.bonds.score(id), w0: KRPG.wallet.balance(), n: KRPG.exhibit.photos().length, hour: KRPG.clock.hour };
  });
  if (f.early !== null || f.n < 8) throw Error("setup " + JSON.stringify(f));
  for (const k of ["bus:wolpyeong-galma:0", "bus:wolpyeong-galma:1", "bus:doan-gwanjeo:0", "bus:doryong-sinseong:1", "bus:daedeok-songchon:0"]) await page.click(`#exhibit button[data-photo="${k}"]`);
  await page.screenshot({ path: `${out}/exhibit.png` });
  await page.click("#exhibit-hang");
  const a = await page.evaluate(() => ({ show: KRPG.exhibit.state.show, w: KRPG.wallet.balance(), day: KRPG.clock.day }));
  // 물가 다섯 장 = 75, 동네 넷(월평 둘) = 20 → 95
  if (!a.show || a.show.score !== 95 || f.w0 - a.w !== 20000 || a.show.day !== a.day + 1) throw Error("hang " + JSON.stringify({ a, f }));
  await page.evaluate(() => { const C = KRPG.clock; C.advance(1440 + (15 - C.hour) * 60); KRPG.exhibit.open(); });
  await page.click("#exhibit-opening");
  const b = await page.evaluate(id => ({ st: KRPG.exhibit.state, s1: KRPG.bonds.score(id), say: document.querySelector("#exhibit-say")?.textContent || "", again: KRPG.exhibit.hang("water", []) }), f.id);
  if (b.st.n !== 1 || b.st.best !== 95 || !(b.s1 >= f.s0 + 1) || !/105/.test(b.say) || b.again !== null) throw Error("open " + JSON.stringify({ b, f }));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
