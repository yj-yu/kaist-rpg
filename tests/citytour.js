// 주말 대전 시티투어: 5000원, 360분 안에 골라 내리기, 해설 퀴즈, 도장, 친구와 +1, 하루 한 번
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.citytour.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&citytourany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.cityTour && KRPG.specials?.list?.().length > 5 && KRPG.wallet, null, { timeout: 90000 });
  const f = await page.evaluate(() => {
    KRPG.closeCard?.(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.wallet.earn(20000, "t");
    const id = KRPG.specials.list()[4].id; KRPG.specials.state.met[id] = 1; while (KRPG.bonds.level(id) < 1) KRPG.bonds.add(id, 3, "t");
    KRPG.cityTour.open(); return { id, s0: KRPG.bonds.score(id), w0: KRPG.wallet.balance() };
  });
  await page.click(`#citytour button[data-mate="${f.id}"]`);
  await page.click('#citytour button[data-stop="hanbit"]');
  await page.click('#citytour button[data-ans="1"]');
  await page.click('#citytour button[data-stop="daecheong"]');
  await page.click('#citytour button[data-ans="0"]');
  await page.screenshot({ path: `${out}/citytour.png` });
  // 남은 150분: 90분 곳은 (90+30=120) 되고, 하나 더 가면 30분 남아 다 막힘
  await page.click('#citytour button[data-stop="jangtae"]');
  await page.click('#citytour button[data-ans="0"]');
  const blocked = await page.evaluate(() => [...document.querySelectorAll("#citytour button[data-stop]")].every(b => b.disabled));
  await page.click("#citytour-end");
  const r = await page.evaluate(id => ({ st: KRPG.cityTour.state, s1: KRPG.bonds.score(id), w1: KRPG.wallet.balance(), again: KRPG.cityTour.board(null), say: document.querySelector("#citytour-say")?.textContent || "" }), f.id);
  const n = Object.keys(r.st.stamps).length;
  if (!blocked || n !== 3 || r.st.n !== 1 || !(r.s1 >= f.s0 + 1) || f.w0 - r.w1 !== 5000 || r.again !== null || !/3곳, 해설 퀴즈 2개/.test(r.say)) throw Error(JSON.stringify({ blocked, f, r }));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
