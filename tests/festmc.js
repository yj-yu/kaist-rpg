// 축제 사회: fit/fill 순수, 팀 다섯, 맞는 말투 +15, 사고 한 번 메우기, 친구 팀 우정, 하루 한 번
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.festmc.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&festmcany=1&mycold=0&abroad=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.festMC && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => { const M = KRPG.festMC; return [M.fit("shy", 0), M.fit("hype", 0), M.fit("funny", 2), M.fill(30, 0), M.fill(75, 1), M.fill(55, 2), M.fill(55, 1)]; });
  if (JSON.stringify(v) !== "[true,false,true,true,true,true,false]") throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__mc = []; KRPG.on("festMC", e => __mc.push(e));
    const id = KRPG.specials.list()[2].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.festMC.open(); return { id, p0: KRPG.bonds.score(id) };
  });
  await click("#festmc button[data-go]");
  await page.screenshot({ path: `${out}/festmc.png` });
  let fills = 0;
  for (let g = 0; g < 8; g++) {
    const s = await page.evaluate(() => { const c = KRPG.festMC.cur(); if (!c) return null; const M = KRPG.festMC; if (c.phase === "fill") return { fill: [0, 1, 2].find(k => M.fill(c.e, k)) }; const t = M.ACTS[c.order[c.i]][2]; return { tone: [0, 1, 2].find(k => M.fit(t, k)) }; });
    if (!s) break;
    if (s.fill != null) { fills++; await click(`#festmc button[data-fill="${s.fill}"]`); } else await click(`#festmc button[data-tone="${s.tone}"]`);
  }
  const b = await page.evaluate(id => ({ s: KRPG.festMC.state, ev: __mc.slice(), p: KRPG.bonds.score(id), again: KRPG.festMC.start(), txt: document.querySelector("#festmc").innerText }), a.id);
  if (fills !== 1 || b.s.cur || b.s.last.hits !== 6 || b.s.last.energy < 80 || b.s.legend !== 1 || b.ev.length !== 1 || b.ev[0].friend !== a.id || b.p - a.p0 < 3 || b.again !== null || !b.txt.includes("축제 끝")) throw Error("end " + JSON.stringify({ fills, b }));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
