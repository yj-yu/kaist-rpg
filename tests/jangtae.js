// 장태산 숲: 친구 고르기, 숲길 쉬기, 높은 곳 둘(무서운 친구는 천천히가 정답), 털어놓기, 우정, 하루 한 번, 시내 목록 줄
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.jangtae.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&jangtaeany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.jangtae && KRPG.bonds && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const a = await page.evaluate(() => {
    const L = KRPG.specials.list(), fear = L.find(s => KRPG.jangtae.afraid(s.id)), brave = L.find(s => !KRPG.jangtae.afraid(s.id));
    for (const s of [fear, brave]) { KRPG.specials.state.met[s.id] = 1; KRPG.bonds.add(s.id, 20, "test"); }
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.jangtae.open();
    return { fear: fear.id, brave: brave.id, p0: KRPG.bonds.score(fear.id) };
  });
  let got = null; await page.exposeFunction("jtEv", e => { got = e; });
  await page.evaluate(() => KRPG.on("jangtae", e => window.jtEv(e)));
  await page.evaluate(id => document.querySelector(`#jangtae button[data-mate="${id}"]`).click(), a.fear);
  const hint = await page.evaluate(() => document.querySelector("#jangtae-say").innerText);
  if (!/높은 데/.test(hint)) throw Error("hint " + hint);
  await page.evaluate(() => document.querySelector('#jangtae button[data-rest="0"]').click());
  await page.evaluate(() => document.querySelector('#jangtae button[data-step="1"]').click());
  await page.screenshot({ path: `${out}/jangtae.png` });
  await page.evaluate(() => document.querySelector('#jangtae button[data-step="2"]').click());
  await page.waitForTimeout(200);
  const b = await page.evaluate(id => ({ p1: KRPG.bonds.score(id), txt: document.querySelector("#jangtae-say").innerText, st: KRPG.jangtae.state, again: KRPG.jangtae.go(id) }), a.fear);
  if (!got || !got.afraid || got.score !== 4 || !got.told || b.p1 - a.p0 !== 3 || !/무서워/.test(b.txt) || b.again !== null || b.st.n !== 1) throw Error("end " + JSON.stringify({ got, b, p0: a.p0 }));
  // 다음 날 신난 친구와: 흔들기가 정답
  await page.evaluate(() => KRPG.clock.advance(1440));
  const c = await page.evaluate(id => { KRPG.jangtae.go(id); KRPG.jangtae.rest(2); KRPG.jangtae.step(0, 0); return KRPG.jangtae.step(1, 0); }, a.brave);
  if (!c?.end || c.end.score !== 4 || c.end.told) throw Error("brave " + JSON.stringify(c));
  const fn = await page.evaluate(([f, b]) => [KRPG.friendNote?.known?.(f)?.height, KRPG.friendNote?.known?.(b)?.height], [a.fear, a.brave]);
  if (fn[0] !== 1 || fn[1] !== 0) throw Error("note " + JSON.stringify(fn));
  const rm = await page.evaluate(id => (KRPG.remarkHooks || []).map(h => { try { return h(id); } catch (e) { return null; } }).filter(Boolean).join("|"), a.brave);
  if (!/장태산/.test(rm)) throw Error("remark " + rm);
  const hub = await page.evaluate(() => JSON.stringify(KRPG.cityHub?.list?.() || "").includes("jangtae"));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, hub };
};
