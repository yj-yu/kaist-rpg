// 수강신청: 장바구니, 10시 전 누르면 묶임, 인기 과목 마감, 친구 과목, 학기 한 번, 앱, 실제 시계 화면
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.sugang.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&sugangany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.sugang && KRPG.phone && KRPG.bonds && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const a = await page.evaluate(() => {
    const id = KRPG.specials.list()[0].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    const G = KRPG.sugang, list = G.offer(), st = G.state, C = G.COURSES;
    const hot = list.filter(c => C[c][2] && C[c][2] < 2000), mid = list.filter(c => C[c][2] >= 2000), easy = list.filter(c => !C[c][2]);
    return { list, want: st.want, mate: st.mate, hot, mid, easy, app: KRPG.phone.apps().includes("sugang"), p0: KRPG.bonds.score(id), id };
  });
  if (a.list.length !== 6 || a.hot.length !== 2 || !a.want || a.mate !== a.id || !a.app) throw Error("offer " + JSON.stringify(a));
  // 일부러 인기 과목을 뒤에: 여유, 보통, 인기 → 인기는 마감
  const order = [a.easy[0], a.mid[0], a.hot[0]];
  const r = await page.evaluate(o => { const G = KRPG.sugang; G.basket(o); return [G.tryAt(-300), G.tryAt(500), G.tryAt(1250), G.tryAt(1300), G.tryAt(1400)]; }, order);
  if (!r[0].early || !r[1].lock || !r[2].ok || !r[3].ok || r[4].ok || r[4].left !== 0) throw Error("race " + JSON.stringify(r));
  const b = await page.evaluate(() => ({ st: KRPG.sugang.state, again: KRPG.sugang.basket(["a"]) }));
  if (!b.st.done || b.st.got.length !== 2 || b.again !== null) throw Error("done " + JSON.stringify(b));
  // 다음 학기: 화면 경주(실제 시계)
  await page.evaluate(() => KRPG.clock.advance(1440 * 28));
  await page.evaluate(() => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.sugang.open(); });
  const L2 = await page.evaluate(() => KRPG.sugang.offer());
  for (const c of L2.slice(0, 3)) await page.evaluate(c => document.querySelector(`#sugang button[data-course="${c}"]`).click(), c);
  await page.evaluate(() => document.querySelector("#sugang-ready").click());
  await page.waitForTimeout(800);
  await page.screenshot({ path: `${out}/sugang.png` });
  const clk = await page.evaluate(() => document.querySelector("#sugang-clock")?.textContent);
  if (!/^(09:59:5\d|10:00:\d\d)\.\d\d$/.test(clk || "")) throw Error("clock " + clk);
  await page.waitForFunction(() => /^10:00:00/.test(document.querySelector("#sugang-clock")?.textContent || ""), null, { timeout: 8000 });
  for (let i = 0; i < 3; i++) await page.evaluate(() => document.querySelector("#sugang-go")?.click());
  await page.waitForTimeout(300);
  const c = await page.evaluate(() => KRPG.sugang.state);
  if (!c.done || c.got.length < 1) throw Error("ui " + JSON.stringify(c));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
