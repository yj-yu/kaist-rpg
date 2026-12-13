// 갑천 카약: 물길은 늘 안 부딪히고 갈 길이 있다(혼자, 2인승 모두, 40가지 씨앗), 창에서 노 젓기로 무사히 내려가기, 친구 우정, 하루 한 번
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.kayak.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&kayakany=1&kayakspeed=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.kayak && KRPG.specials?.list?.().length > 5 && KRPG.wallet, null, { timeout: 90000 });
  // 풀이기: 칸마다 닿을 수 있는 줄을 따라가며 바위 없는 길 찾기
  const solve = `(rows, mate) => { const W = 5, cl = x => Math.max(0, Math.min(W - 1, x)), sp = (p, r, i, m) => cl(cl(p + m) + (mate && i % 2 ? 0 : r.push));
    let st = new Map([[2, []]]);
    rows.forEach((r, i) => { const nx = new Map(); for (const [p, path] of st) for (const m of [-1, 0, 1]) { const q = sp(p, r, i, m); if (!r.rocks.includes(q) && !nx.has(q)) nx.set(q, path.concat(m)); } st = nx; });
    return st.size ? [...st.values()][0] : null; }`;
  const ok = await page.evaluate(src => { const sv = eval(src); let bad = []; for (let s = 0; s < 40; s++) { const rows = KRPG.kayak.course("t" + s); for (const mate of [false, true]) { const path = sv(rows, mate); if (!path || KRPG.kayak.run(rows, path, mate).hits) bad.push(s + ":" + mate); } } const rocks = KRPG.kayak.course("t1").reduce((a, r) => a + r.rocks.length, 0), push = KRPG.kayak.course("t1").filter(r => r.push).length; return { bad, rocks, push }; }, solve);
  if (ok.bad.length || ok.rocks < 30) throw Error("course " + JSON.stringify(ok));
  const a = await page.evaluate(() => {
    const id = KRPG.specials.list()[4].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t"); KRPG.wallet.earn(20000, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.kayak.open(); return { id, p0: KRPG.bonds.score(id), w0: KRPG.wallet.balance() };
  });
  await page.evaluate(id => document.querySelector(`#kayak button[data-mate="${id}"]`).click(), a.id);
  await page.evaluate(() => document.querySelector('#kayak button[data-start]').click());
  const path = await page.evaluate(src => { const sv = eval(src), c = KRPG.kayak.state.cur; return sv(c.rows, !!c.mate); }, solve);
  let ev = null; await page.exposeFunction("kyEv", e => { ev = e; });
  await page.evaluate(() => KRPG.on("kayak", e => window.kyEv(e)));
  for (let i = 0; i < path.length; i++) {
    await page.evaluate(m => { if (m) document.querySelector(`#kayak button[data-steer="${m}"]`).click(); KRPG.kayak.tick(); }, path[i]);
    if (i === 8) await page.screenshot({ path: `${out}/kayak.png` });
  }
  await page.waitForTimeout(200);
  const b = await page.evaluate(id => ({ p1: KRPG.bonds.score(id), w1: KRPG.wallet.balance(), txt: document.querySelector("#kayak").innerText, again: KRPG.kayak.start(), clean: KRPG.kayak.state.clean, rm: KRPG.remarkHooks.map(f => { try { return f(id); } catch (e) { return null; } }).filter(Boolean).join("|") }), a.id);
  if (!/바위/.test(b.rm)) throw Error("remark " + b.rm);
  if (!ev || ev.hits !== 0 || ev.mate !== a.id || b.p1 - a.p0 < 3 || a.w0 - b.w1 !== 10000 || b.again !== null || b.clean !== 1 || !/물 한 방울/.test(b.txt)) throw Error("ride " + JSON.stringify({ ev, b, a }));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, rocks: ok.rocks, push: ok.push };
};
