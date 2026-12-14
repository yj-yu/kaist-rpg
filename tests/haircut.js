// 동네 미용실: 흐릿한 말은 원장님 버릇(씨앗)으로, 빈 값마다 맞는 흐릿한 말 하나, 수첩, 지갑, 12일 간격, 사진 한 부위, 친구 말
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.haircut.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&haircutany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.haircut && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const v = await page.evaluate(() => { const H = KRPG.haircut, bad = [], s0 = H.state.seed;
    for (let seed = 1; seed < 60; seed++) { H.state.seed = seed; for (const p in H.PARTS) for (let val = 0; val < 3; val++) if (!H.PARTS[p][2].some((x, i) => H.means(p, i) === val)) bad.push(seed + p + val); }
    H.state.seed = s0; return bad; });
  if (v.length) throw Error("reach " + v.slice(0, 5));
  const a = await page.evaluate(() => { KRPG.wallet.earn(40000, "t"); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.haircut.open(); return { w: KRPG.haircut.wish().slice(), m0: KRPG.wallet.balance() }; });
  // 정답 말을 버튼으로 고름(뜻을 아는 시험용 means)
  for (const [k, p] of ["len", "bang", "side", "fin"].entries()) {
    const i = await page.evaluate(([p, want]) => KRPG.haircut.PARTS[p][2].findIndex((x, i) => KRPG.haircut.means(p, i) === want), [p, a.w[k]]);
    await page.evaluate(([p, i]) => document.querySelector(`#haircut button[data-part="${p}"][data-say="${i}"]`).click(), [p, i]);
  }
  await page.screenshot({ path: `${out}/haircut.png` });
  await page.evaluate(() => document.querySelector("#haircut button[data-cut]").click());
  const b = await page.evaluate(() => ({ s: KRPG.haircut.state, m1: KRPG.wallet.balance(), txt: document.querySelector("#haircut").innerText, again: KRPG.haircut.cut([0, 0, 0, 0]) }));
  if (b.s.last.score !== 4 || a.m0 - b.m1 !== 13000 || !b.txt.includes("그대로") || b.again !== null) throw Error("cut " + JSON.stringify({ a, b }));
  const pl = await page.evaluate(() => [11, 12, 13].map(k => (KRPG.planner.day(k) || []).some(x => x.ic === "💇")));
  if (pl[0] || !(pl[1] || pl[2])) throw Error("planner " + pl);
  const rm = await page.evaluate(() => { const id = KRPG.specials.list()[2].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t"); return KRPG.remarkHooks.map(h => { try { return h(id); } catch (e) { return null; } }).filter(Boolean).join("|"); });
  if (!rm.includes("어울린다")) throw Error("remark " + rm);
  const c = await page.evaluate(() => { KRPG.clock.advance(1440 * 12); const H = KRPG.haircut, w = H.wish();
    // 일부러 흐릿한 말만, 길이는 사진
    const picks = ["len", "bang", "side", "fin"].map(p => H.PARTS[p][2].findIndex(x => x[1] === "v"));
    const r = H.cut(picks, 0); return { r, heard: Object.keys(H.state.heard).length, n: H.state.n };
  });
  if (!c.r || c.r.got[0] !== c.r.want[0] || c.n !== 2 || c.heard < 3) throw Error("photo " + JSON.stringify(c));
  await page.evaluate(() => { KRPG.clock.advance(1440 * 12); KRPG.haircut.open(); });
  const t = await page.evaluate(() => document.querySelector("#haircut").innerText);
  if (!/ = /.test(t) || !t.includes("왔어요")) throw Error("notebook " + t);
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
