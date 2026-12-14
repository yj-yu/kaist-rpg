// 건어물 가게 저울: weighPure(심술 저울, 개수 다르면 정보 없음), 최적 나누기로 세 판 모두 하나로 좁혀 맞힘, 틀린 답, 일당, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.anchovybox.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&anchovyboxany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.anchovyBox && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const W = KRPG.anchovyBox.weighPure, bad = [], C = [0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => [i, -1]);
    const a = W(C, [0, 1, 2], [3, 4, 5], "s"); if (a.left.length !== 3) bad.push("third");
    const b = W(C, [0, 1], [3], "s"); if (b.info || b.out !== ">" || b.left.length !== 9) bad.push("uneven");
    const c = W(C, [0], [1], "s"); if (c.out !== "=" || c.left.length !== 7) bad.push("adversary");
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__ab = []; KRPG.on("anchovyBox", e => __ab.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.anchovyBox.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#anchovybox button[data-mate="${a.id}"]`);
  await click('#anchovybox button[data-go="start"]');
  await page.screenshot({ path: `${out}/anchovybox.png` });
  // 판 1: 일부러 아무것도 안 달고 바로 1번 → 틀림. 판 2, 3: 최소최대 탐색으로 나눠 달고 맞힘.
  await click('#anchovybox button[data-ans="0"]');
  const res = await page.evaluate(() => {
    const A = KRPG.anchovyBox, out = [];
    for (let r = 0; r < 2; r++) {
      let guard = 0;
      while (guard++ < 6) {
        const c = A.cur(), n = c.side.length, cands = c.cands, left = A.LV[c.r][1] - c.used;
        if (cands.length === 1 || left <= 0) break;
        if (!A.LV[c.r][2]) {
          const B = cands.map(x => x[0]), k = Math.ceil(B.length / 3), Lp = B.slice(0, k), Rp = B.slice(k, 2 * k);
          Lp.forEach(i => document.querySelector(`#anchovybox button[data-box="${i}"]`).click());
          Rp.forEach(i => { const b = document.querySelector(`#anchovybox button[data-box="${i}"]`); b.click(); b.click(); });
          document.querySelector('#anchovybox button[data-go="weigh"]').click(); continue;
        }
        // 3^n 전수는 크니, 후보 상자와 확실한 상자 몇 개만 놓고 가짓수 줄이기
        const boxes = [...new Set(cands.map(x => x[0]))], good = [...Array(n).keys()].filter(i => !boxes.includes(i)).slice(0, 4), pool = [...boxes, ...good].slice(0, 12);
        let best = null, total = Math.pow(3, pool.length);
        for (let m = 0; m < total; m++) {
          let x = m; const Lp = [], Rp = [];
          for (const i of pool) { const s = x % 3; x = (x - s) / 3; if (s === 1) Lp.push(i); else if (s === 2) Rp.push(i); }
          if (Lp.length !== Rp.length || !Lp.length) continue;
          const g = [0, 0, 0]; for (const [i, d] of cands) { const v = (Lp.includes(i) ? d : 0) - (Rp.includes(i) ? d : 0); g[v > 0 ? 2 : v < 0 ? 0 : 1]++; }
          const mx = Math.max(...g); if (!best || mx < best.mx) best = { mx, Lp, Rp }; if (best.mx <= Math.pow(3, left - 1) && best.mx * 3 <= cands.length + 2) break;
        }
        best.Lp.forEach(i => document.querySelector(`#anchovybox button[data-box="${i}"]`).click());
        best.Rp.forEach(i => { const b = document.querySelector(`#anchovybox button[data-box="${i}"]`); b.click(); b.click(); });
        document.querySelector('#anchovybox button[data-go="weigh"]').click();
      }
      const c = A.cur(); out.push({ left: c.cands.length, used: c.used });
      const [i, d] = c.cands[0];
      document.querySelector(`#anchovybox button[data-ans="${i}"][data-dir="${d}"]`).click();
    }
    return out;
  });
  const r = await page.evaluate(id => ({ ev: __ab.slice(), cur: KRPG.anchovyBox.cur(), p: KRPG.bonds.score(id), last: KRPG.anchovyBox.state.last, say: document.querySelector("#anchovybox .say")?.textContent }), a.id);
  if (r.ev.length !== 1 || r.ev[0].solved !== 2 || r.ev[0].stars !== 2 || r.ev[0].friend !== a.id || r.cur || r.p < a.p0 + 2 || r.last.pay !== 19000) throw Error("end " + JSON.stringify({ r, res }));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, res, say: r.say };
};
