// 기숙사 요리: 주방 열기, 재료 사기, 불 조절로 요리, 요리책, 친구와 나눠 먹기
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.cooking.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.cooking && KRPG.specials && KRPG.specials.ready && KRPG.bonds && KRPG.bag && KRPG.buildings && KRPG.buildings.length, null, { timeout: 90000 });
  await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.clock.setTime(19, 0); const B = KRPG.buildings.find(b => b.b.k === "dorm"); KRPG.player.pos.x = B.c[0]; KRPG.player.pos.z = B.c[1] + 2; KRPG.openCard(B, {}); KRPG.emit("visit", { B }); });
  await page.waitForFunction(() => document.querySelector("#cook-open"), null, { timeout: 5000 });
  await page.evaluate(() => document.querySelector("#cook-open").click());
  await page.waitForFunction(() => document.querySelector('#cooking button[data-buy-ing="ramen"]'), null, { timeout: 5000 });
  const bal0 = await page.evaluate(() => KRPG.wallet.balance());
  await page.evaluate(() => document.querySelector('#cooking button[data-buy-ing="ramen"]').click());
  await page.waitForFunction(() => KRPG.cooking.state.pan.ramen === 1, null, { timeout: 5000 });
  await page.evaluate(() => document.querySelector('#cooking button[data-buy-ing="egg"]').click());
  await page.waitForFunction(() => document.querySelector('#cooking button[data-ing="egg"]:not([disabled])'), null, { timeout: 5000 });
  await page.evaluate(() => { document.querySelector('#cooking button[data-ing="ramen"]').click(); document.querySelector('#cooking button[data-ing="egg"]').click(); document.querySelector("#cook-go").click(); });
  await page.waitForFunction(() => document.querySelector("#cook-stop"), null, { timeout: 5000 });
  await page.screenshot({ path: `${out}/cooking-heat.png` });
  await page.evaluate(() => document.querySelector("#cook-stop").click());
  await page.waitForFunction(() => document.querySelector("#cook-result"), null, { timeout: 5000 });
  await page.screenshot({ path: `${out}/cooking-result.png` });
  const a = await page.evaluate(() => ({ s: KRPG.cooking.state, bal: KRPG.wallet.balance(), inv: KRPG.bag.state.inv.dish_eggramen }));
  if (!a.s.found.eggramen || a.inv !== 1 || bal0 - a.bal !== 1500 || a.s.pan.ramen) throw Error("cook " + JSON.stringify(a) + bal0);
  // 정체불명, 나눠 먹기, 귀띔
  const b = await page.evaluate(() => {
    const C = KRPG.cooking, s = KRPG.specials.state; s.met.ta = 1; s.aff.ta = 5; KRPG.bonds.add("ta", 20, "test");
    C.buy("spam"); C.buy("cheese"); const m = C.cook(["spam", "cheese"], 3);
    C.buy("rice"); C.buy("tuna"); const t = C.cook(["tuna", "rice"], 3);
    const b0 = KRPG.bonds.score("ta"), sh = C.share("ta", "tunarice"), b1 = KRPG.bonds.score("ta"), again = C.share("ta", "eggramen");
    return { m: m.r.id, t: t.first, sh, gain: b1 - b0, again, hints: C.state.hints, found: Object.keys(C.state.found).length };
  });
  if (b.m !== "mystery" || !b.t || !b.sh || b.gain < 4 || b.again || !b.sh.hint || !Object.keys(b.hints).length || b.found !== 2) throw Error("share " + JSON.stringify(b));
  await page.evaluate(() => KRPG.cooking.open());
  await page.waitForFunction(() => document.querySelector("#cooking details"), null, { timeout: 5000 });
  const book = await page.evaluate(() => { document.querySelector("#cooking details").open = true; return document.querySelector("#cooking details").textContent; });
  if (!/귀띔|Hint/.test(book) || !/달걀 라면|Egg ramen/.test(book)) throw Error("book " + book);
  await page.screenshot({ path: `${out}/cooking-book.png` });
  // 화분 토마토(가방)로 요리
  const c = await page.evaluate(() => { KRPG.bag.state.inv.tomato = 2; KRPG.cooking.buy("egg"); const r = KRPG.cooking.cook(["tomato", "egg"], 2); return { id: r && r.r.id, left: KRPG.bag.state.inv.tomato, buy: KRPG.cooking.buy("tomato") }; });
  if (c.id !== "tomatoegg" || c.left !== 1 || c.buy) throw Error("pot " + JSON.stringify(c));
  // 텃밭 채소(가방 veg_*)로 요리, 텃밭 토마토도 토마토로 쓴다
  const f = await page.evaluate(() => { const inv = KRPG.bag.state.inv; delete inv.tomato; inv.veg_potato = 1; inv.veg_tomato = 1; inv.veg_lettuce = 1; KRPG.cooking.buy("scallion"); KRPG.cooking.buy("cheese");
    const g = KRPG.cooking.cook(["potato", "scallion"], 3), s = KRPG.cooking.cook(["lettuce", "tomato", "cheese"], 2);
    return { g: g && g.r.id, s: s && s.r.id, farm: g && g.r.farm, left: [inv.veg_potato, inv.veg_tomato, inv.veg_lettuce] }; });
  if (f.g !== "gamjajeon" || f.s !== "gardensalad" || f.left.some(Boolean)) throw Error("farm " + JSON.stringify(f));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
