// 은행동 만화카페: 6000원 여덟 권(라면이면 다섯 권), 권수 이어짐, 완결, 친구에게 소개(스포면 우정 그대로)
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.comiccafe.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&comiccafeany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.comicCafe && KRPG.specials?.list?.().length > 5 && KRPG.wallet, null, { timeout: 90000 });
  const f = await page.evaluate(() => {
    KRPG.closeCard?.(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.wallet.earn(50000, "t");
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; while (KRPG.bonds.level(id) < 1) KRPG.bonds.add(id, 3, "t");
    KRPG.comicCafe.open(); return { id, s0: KRPG.bonds.score(id), w0: KRPG.wallet.balance() };
  });
  // 친구 고르고 고양이 왕국(8권) 한 번에 완결
  await page.click(`#comiccafe button[data-mate="${f.id}"]`);
  await page.click('#comiccafe button[data-series="cat"]');
  await page.waitForSelector("#comiccafe button[data-talk]");
  await page.screenshot({ path: `${out}/comiccafe.png` });
  await page.click('#comiccafe button[data-talk="0"]');
  const a = await page.evaluate(id => ({ st: KRPG.comicCafe.state, s1: KRPG.bonds.score(id), w1: KRPG.wallet.balance(), again: KRPG.comicCafe.go("hero", null, false) }), f.id);
  if (a.st.read.cat !== 8 || !a.st.done.cat || !(a.s1 >= f.s0 + 1) || f.w0 - a.w1 !== 6000 || a.again !== null) throw Error(JSON.stringify({ f, a }));
  // 다음 날 라면: 다섯 권, 그다음 날 스포
  const b = await page.evaluate(id => {
    const C = KRPG.comicCafe; C.state.day = -1; const r1 = C.go("courier", null, true);
    C.state.day = -1; const s0 = KRPG.bonds.score(id); C.go("courier", id, false); const r2 = C.talk(2);
    return { r1, read: C.state.read.courier, r2, s0, s1: KRPG.bonds.score(id) };
  }, f.id);
  if (b.r1.vols !== 5 || b.read !== 13 || !b.r2.spoil || b.s1 !== b.s0) throw Error("ramen/spoil " + JSON.stringify(b));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
