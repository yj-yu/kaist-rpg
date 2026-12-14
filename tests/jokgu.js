// 족구: defend/attack 순수, 친구 둘 팀, 몸짓과 수비 모양 읽어 7점 먼저, 이벤트, 한 주 한 번
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.jokgu.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&jokguany=1&mycold=0&abroad=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.jokgu && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => { const J = KRPG.jokgu; return [J.defend(0, 0), J.defend(1, 2), J.attack(0, 1), J.attack(1, 0), J.attack(2, 2), J.attack(2, 0)]; });
  if (JSON.stringify(v) !== "[true,false,true,true,true,false]") throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__jg = []; KRPG.on("jokgu", e => __jg.push(e));
    const ids = KRPG.specials.list().slice(1, 3).map(s => s.id); for (const id of ids) { KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 45, "t"); }
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.jokgu.open();
    return { ids, p0: ids.map(id => KRPG.bonds.score(id)) };
  });
  for (const id of a.ids) await click(`#jokgu button[data-mate="${id}"]`);
  await click("#jokgu button[data-go]");
  await page.screenshot({ path: `${out}/jokgu.png` });
  const CUE = ["크게 뒤로", "네트에 바짝", "빈자리를"], FORM = ["뒤에 깊게", "네트 앞으로", "가운데로 좁게"];
  for (let n = 0; n < 40; n++) {
    const s = await page.evaluate(() => { const c = KRPG.jokgu.cur(); return c ? { phase: c.phase, txt: document.querySelector("#jokgu").innerText } : null; });
    if (!s) break;
    if (s.phase === "recv") { const k = CUE.findIndex(t => s.txt.includes(t)); await click(`#jokgu button[data-recv="${k}"]`); }
    else { const f = FORM.findIndex(t => s.txt.includes(t)); await click(`#jokgu button[data-atk="${[1, 0, 2][f]}"]`); }
  }
  const r = await page.evaluate(ids => { const J = KRPG.jokgu; return { s: J.state, ev: __jg.slice(), p: ids.map(id => KRPG.bonds.score(id)), again: J.start(ids) }; }, a.ids);
  if (!r.s.last || !(r.s.last.us === 7 || r.s.last.them === 7) || r.s.last.us < 5 || r.ev.length !== 1 || !r.ev[0].first || r.ev[0].mates.length !== 2 || r.p.some((x, i) => x <= a.p0[i]) || r.again !== null || r.s.cur) throw Error("end " + JSON.stringify({ a, r }));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, last: r.s.last };
};
