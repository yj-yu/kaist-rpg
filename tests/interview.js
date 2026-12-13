// 학보 인터뷰: 이정표 요청, 학생회관 카드 단추, 말투 셋, 고마운 친구 +2, 다음 날 기사, 앱 목록, 한 번만
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.interview.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&interviewany=1&halloween=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.interview && KRPG.bonds && KRPG.specials?.list?.().length > 5 && KRPG.buildings?.length, null, { timeout: 90000 });
  const a = await page.evaluate(() => {
    const id = KRPG.specials.list()[0].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 30, "test");
    const p0 = KRPG.bonds.score(id);
    KRPG.emit("busRide", { mode: "bus" }); KRPG.emit("busRide", { mode: "taxi" });
    const r = KRPG.interview.ask("transit");
    KRPG.closeCard?.(); document.querySelectorAll("dialog[open]").forEach(d => d.close());
    const B = KRPG.buildings.find(x => x.b?.n === "장영신 학생회관"); KRPG.openCard(B, {}); KRPG.emit("visit", { B });
    return { id, p0, lv: KRPG.bonds.level(id), r: !!r, rides: KRPG.interview.state.rides, btn: !!document.querySelector("#interview-card button") };
  });
  if (!a.r || a.rides !== 1 || !a.btn || a.lv < 1) throw Error("start " + JSON.stringify(a));
  await page.evaluate(() => document.querySelector("#interview-card button").click());
  await page.evaluate(() => document.querySelector('#interview button[data-v="funny"]').click());
  await page.evaluate(id => document.querySelector(`#interview button[data-v="${id}"]`).click(), a.id);
  await page.screenshot({ path: `${out}/interview.png` });
  let got = null; await page.exposeFunction("ivEv", e => { got = e; });
  await page.evaluate(() => { KRPG.on("article", e => window.ivEv(e)); document.querySelector('#interview button[data-v="city"]').click(); });
  const b = await page.evaluate(() => ({ pend: KRPG.interview.state.pend, n: KRPG.interview.articles().length, again: KRPG.interview.ask("transit") }));
  if (b.pend || b.n !== 0 || b.again !== null) throw Error("after " + JSON.stringify(b));
  await page.evaluate(() => KRPG.clock.advance(1440));
  await page.waitForFunction(() => KRPG.interview.articles().length === 1, null, { timeout: 60000, polling: 300 });
  await page.waitForTimeout(500);
  const z = await page.evaluate(id => ({ p1: KRPG.bonds.score(id), arts: KRPG.interview.articles() }), a.id);
  if (!got || got.tone !== "funny" || z.p1 !== a.p0 + 2 || !/내릴 곳|missed my stop/.test(z.arts[0].head)) throw Error("article " + JSON.stringify({ got, z, a }));
  await page.evaluate(() => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.interview.open(); });
  const txt = await page.evaluate(() => document.querySelector("#interview").innerText);
  if (!/도시|neighborhoods|열두/.test(txt)) throw Error("app " + txt);
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
