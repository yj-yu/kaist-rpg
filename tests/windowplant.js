// 창가 화분: 기숙사 카드 단추, 데려오기, 날 맞춰 물 주기(자람), 시듦과 되살림, 선인장 과습, 3단계 꺾꽂이(정 +1), 바질 잎
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.windowplant.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&nightorder=0&dormlaundry=0&summernight=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.windowPlant && KRPG.bag?.ITEMS?.basil_leaf && KRPG.specials?.list?.().length > 5 && KRPG.buildings?.length, null, { timeout: 90000 });
  const f = await page.evaluate(() => {
    KRPG.closeCard?.(); document.querySelectorAll("dialog[open]").forEach(d => d.close());
    const id = KRPG.specials.list()[3].id; KRPG.specials.state.met[id] = 1; while (KRPG.bonds.level(id) < 1) KRPG.bonds.add(id, 3, "t");
    const B = KRPG.buildings.find(x => x.b?.k === "dorm"); KRPG.openCard(B, {}); KRPG.emit("visit", { B });
    return { id, btn: !!document.querySelector("#windowplant-card button") };
  });
  if (!f.btn) throw Error("no dorm button");
  await page.evaluate(() => document.querySelector("#windowplant-card button").click());
  await page.evaluate(() => document.querySelector('#windowplant button[data-kind="basil"]').click());
  // 바질: 날마다 물 주기 18번이면 새 줄기
  const g = await page.evaluate(() => { const W = KRPG.windowPlant, c = KRPG.clock; const out = []; for (let i = 1; i <= 18; i++) { c.advance(1440); out.push(W.water()?.grow); } return { out, st: W.stage(), again: W.water() }; });
  if (g.st !== 4 || g.out[17] !== 18 || g.again !== null) throw Error("grow " + JSON.stringify(g));
  // 시듦: 사흘 굶기면 wilt, 물 주면 자람 -1
  const w = await page.evaluate(() => { const W = KRPG.windowPlant, c = KRPG.clock; c.advance(1440 * 3); const st = W.status(); const r = W.water(); return { st, r }; });
  if (w.st !== "wilt" || !w.r.revived || w.r.grow !== 17) throw Error("wilt " + JSON.stringify(w));
  await page.evaluate(() => { KRPG.clock.advance(1440); KRPG.windowPlant.open(); });
  await page.evaluate(() => document.querySelector("#windowplant-pick").click());
  await page.evaluate(id => document.querySelector(`#windowplant button[data-share="${id}"]`).click(), f.id);
  await page.waitForSelector("#windowplant-say");
  await page.screenshot({ path: `${out}/windowplant.png` });
  const r = await page.evaluate(id => ({ leaf: KRPG.bag.state.inv.basil_leaf, sh: KRPG.windowPlant.state.shared[id] != null, again: KRPG.windowPlant.share(id) }), f.id);
  if (r.leaf !== 1 || !r.sh || r.again !== null) throw Error("end " + JSON.stringify(r));
  // 선인장 과습: 새로 시작해 날마다 세 번 주면 과습으로 자람이 줄어듦
  const c = await page.evaluate(() => { const W = KRPG.windowPlant, c = KRPG.clock; Object.assign(W.state, { kind: null }); W.adopt("cactus"); W.state.grow = 2; const o = []; for (let i = 1; i <= 3; i++) { c.advance(1440); o.push(W.water()); } c.advance(1440 * 5); const ok = W.water(); return { o, ok, grow: W.state.grow }; });
  if (!c.o[0].over || c.o[2].grow !== 1 || c.ok.over || c.grow !== 2) throw Error("cactus " + JSON.stringify(c));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
