// 정보전자공학동 모뎀 부호(해밍): encode, judge(하나 고침, 둘 감지), make, 뒤집기, 틀림, 다시 보내기 틀림, 친구 한 번, 별 둘, 수고비, 이벤트, 우정, 건물 카드
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.bitmend.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&bitmendany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.bitMend && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const B = KRPG.bitMend, bad = [];
    // 데이터 1011 -> 해밍(7,4) 0110011
    if (B.encode(3, false, [1, 0, 1, 1]).join("") !== "0110011") bad.push("enc");
    const c = B.encode(4, true, [1, 0, 1, 1, 0, 0, 1, 0, 1, 1, 1]);
    if (c.length !== 16 || c.reduce((a, b) => a ^ b, 0) || B.judge(4, true, c).fix !== -1) bad.push("enc16");
    for (let p = 0; p < 16; p++) { const g = c.slice(); g[p] ^= 1; if (B.judge(4, true, g).fix !== p) bad.push("one" + p); const g2 = g.slice(); g2[(p + 5) % 16] ^= 1; if (!B.judge(4, true, g2).resend) bad.push("two" + p); }
    const m = B.make("x1"); if (m.length !== 2 || m[0].ws.length !== 3 || m[1].ws.length !== 4 || m[1].ws.map(w => w.err).sort().join("") !== "0112" || m[1].ws[0].err === 2) bad.push("make");
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__bm = []; KRPG.on("bitMend", e => __bm.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.bitMend.open();
    return { id, p0: KRPG.bonds.score(id), w0: KRPG.wallet?.state?.cash ?? KRPG.wallet?.cash?.() ?? null };
  });
  await click(`#bitmend button[data-mate="${a.id}"]`);
  await click('#bitmend button[data-go="start"]');
  // 그대로 보내면 틀림(하나 뒤집혀 옴)
  await click('#bitmend button[data-go="send"]');
  let s = await page.evaluate(() => ({ miss: KRPG.bitMend.cur().miss, j: KRPG.bitMend.cur().j, say: document.querySelector("#bitmend .say")?.textContent, lit: document.querySelectorAll("#bitmend [data-lamp]").length, rs: !!document.querySelector('#bitmend button[data-go="resend"]') }));
  if (s.miss !== 1 || s.j !== 0 || !/글자가 깨졌어요/.test(s.say || "") || s.lit !== 3 || s.rs) throw Error("wrong " + JSON.stringify(s));
  await click('#bitmend button[data-go="hint"]');
  const h = await page.evaluate(() => { const c = KRPG.bitMend.cur(); return { hb: !!document.querySelector('#bitmend button[data-go="hint"]'), say: document.querySelector("#bitmend .say")?.textContent, hinted: c.hinted }; });
  if (h.hb || h.hinted !== 0 || !/번 자리야/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  let shot = false;
  for (let k = 0; k < 7; k++) {
    const st = await page.evaluate(() => { const c = KRPG.bitMend.cur(), P = c.ps[c.i], W = P.ws[c.j]; return { j: KRPG.bitMend.judge(P.r, P.ext, W.got), i: c.i, err: W.err }; });
    if (st.i === 1 && !shot && st.err === 1) { await page.screenshot({ path: `${out}/bitmend.png` }); shot = true; }
    if (st.j.resend) {
      // 둘이 뒤집힌 낱말을 보내면 틀림(이 판 첫 실수)
      await click('#bitmend button[data-go="send"]');
      const t = await page.evaluate(() => document.querySelector("#bitmend .say")?.textContent);
      if (!/둘이 뒤집힌/.test(t || "")) throw Error("two " + t);
      await click('#bitmend button[data-go="resend"]');
    } else { if (st.j.fix >= 0) await click(`#bitmend button[data-bit="${st.j.fix}"]`); await click('#bitmend button[data-go="send"]'); }
  }
  const r = await page.evaluate(id => ({ ev: __bm.slice(), cur: KRPG.bitMend.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#bitmend .say")?.textContent, st: KRPG.bitMend.state }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || e.pay !== 18000 || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 3 || r.st.earned !== 18000) throw Error("end " + JSON.stringify(r));
  // 건물 카드
  const card = await page.evaluate(() => { const B = KRPG.buildings?.find?.(x => x.b?.d === "E3"); if (!B) return "nob"; KRPG.emit("visit", { B }); return !!document.getElementById("bitmend-card"); });
  if (card !== true && card !== "nob") throw Error("card " + card);
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say, card };
};
