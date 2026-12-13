// 기숙사 방 옮기기: 짐 퍼즐이 늘 풀리는지(여러 씨앗), 칸 넣기/빼기/돌리기, 다 넣고 수레, 새 관 도착
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.dormmove.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&dormmoveany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.dormMove && (KRPG.buildings || []).filter(b => b.b?.k === "dorm").length > 2, null, { timeout: 90000 });
  // 풀이기(돌리기 포함 되짚기)
  const solveSrc = `(items) => { const W = 5, H = 4, g = Array(W * H).fill(-1); const rot = cs => { const t = cs.map(([r, c]) => [c, -r]); const r0 = Math.min(...t.map(x => x[0])), c0 = Math.min(...t.map(x => x[1])); return t.map(([r, c]) => [r - r0, c - c0]).sort((a, b) => a[0] - b[0] || a[1] - b[1]); };
    const vars = items.map(it => { const v = []; let s = it.cells; for (let k = 0; k < 4; k++) { const key = JSON.stringify(s); if (!v.some(x => JSON.stringify(x.s) === key)) v.push({ s, k }); s = rot(s); } return v; });
    const ans = Array(items.length); const used = Array(items.length).fill(false);
    const go = () => { const p = g.indexOf(-1); if (p < 0) return true; const r = Math.floor(p / W), c = p % W;
      for (let i = 0; i < items.length; i++) { if (used[i]) continue; for (const v of vars[i]) { const [ar, ac] = v.s[0]; const R0 = r - ar, C0 = c - ac; const cells = v.s.map(([dr, dc]) => [R0 + dr, C0 + dc]); if (!cells.every(([rr, cc]) => rr >= 0 && rr < H && cc >= 0 && cc < W && g[rr * W + cc] < 0)) continue; cells.forEach(([rr, cc]) => g[rr * W + cc] = i); used[i] = true; ans[i] = { k: v.k, at: [R0, C0] }; if (go()) return true; cells.forEach(([rr, cc]) => g[rr * W + cc] = -1); used[i] = false; } }
      return false; };
    return go() ? ans : null; }`;
  const many = await page.evaluate(src => { const solve = eval(src); let bad = []; for (let i = 0; i < 40; i++) { const it = KRPG.dormMove.make("t" + i); const cells = it ? it.reduce((a, x) => a + x.cells.length, 0) : 0; if (!it || cells !== 20 || !solve(it)) bad.push(i); } return bad; }, solveSrc);
  if (many.length) throw Error("unsolvable seeds " + many);
  const a = await page.evaluate(src => {
    document.querySelectorAll("dialog[open]").forEach(d => d.close());
    const c = KRPG.dormMove.offer(); KRPG.dormMove.open(); const solve = eval(src), ans = solve(c.items);
    const q = (r, k) => document.querySelector(`#dormmove .cell[data-r="${r}"][data-c="${k}"]`), it = i => document.querySelector(`#dormmove [data-item="${i}"]`);
    // 하나 넣었다 빼 보기
    it(0).click(); for (let k = 0; k < ans[0].k; k++) it(0).click(); q(ans[0].at[0], ans[0].at[1]).click(); const placed = !!c.items[0].at || !!KRPG.dormMove.state.cur.items[0].at;
    const cell0 = KRPG.dormMove.state.cur.items[0]; q(cell0.at[0] + cell0.cells[0][0], cell0.at[1] + cell0.cells[0][1]).click(); const took = !KRPG.dormMove.state.cur.items[0].at;
    return { placed, took, n: c.items.length };
  }, solveSrc);
  if (!a.placed || !a.took) throw Error("place/take " + JSON.stringify(a));
  await page.evaluate(() => { document.querySelectorAll("dialog[open]:not(#dormmove)").forEach(d => d.close()); const it = document.querySelector('#dormmove [data-item="1"]'); it?.click(); });
  await page.screenshot({ path: `${out}/dormmove.png` });
  // API로 정답 놓기(돌림은 rotate)
  const b = await page.evaluate(src => {
    const solve = eval(src), items = KRPG.dormMove.state.cur.items; items.forEach((x, i) => x.at = null);
    const ans = solve(items); ans.forEach((a, i) => { for (let k = 0; k < a.k; k++) KRPG.dormMove.rotate(i); }); const ok = ans.every((a, i) => KRPG.dormMove.place(i, a.at[0], a.at[1]));
    KRPG.dormMove.open(); const t = document.querySelector("#dormmove").innerText; document.querySelector("#dormmove [data-done]").click();
    return { ok, t, cur: JSON.parse(JSON.stringify(KRPG.dormMove.state.cur)) };
  }, solveSrc);
  if (!b.ok || !/수레에 싣기/.test(b.t) || b.cur.step !== "move" || b.cur.left !== 0) throw Error("pack " + JSON.stringify(b).slice(0, 500));
  const e = await page.evaluate(() => { const r = KRPG.dormMove.arrive(); return { r, st: KRPG.dormMove.state }; });
  if (!e.r || e.r.left !== 0 || e.st.cur || e.st.perfect !== 1 || e.st.room !== b.cur.to) throw Error("arrive " + JSON.stringify(e));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
