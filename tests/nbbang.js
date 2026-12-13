// N빵: 노래방 뒤 계산, 딱 맞게 나누기 +2, 깜박한 친구 콕 찌르기, 지갑 오감
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.nbbang.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&nbbangany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.nbbang && KRPG.wallet && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const a = await page.evaluate(() => {
    document.querySelectorAll("dialog[open]").forEach(d => d.close());
    const ids = KRPG.specials.list().slice(0, 3).map(s => s.id); for (const id of ids) { KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 30, "text"); }
    KRPG.wallet.earn(50000, "test"); const b0 = KRPG.wallet.balance(); KRPG.emit("karaoke", { song: "x", score: 90, ids });
    const c = KRPG.nbbang.cur(); const sh = KRPG.nbbang.shares(); const b1 = KRPG.wallet.balance();
    KRPG.nbbang.open(); return { ids, c: JSON.parse(JSON.stringify(c)), sh, spent: b0 - b1, b1 };
  });
  // 25000 + 2000x3 = 31000, 넷이서 방값 6250, 음료 2000 따로
  const nd = a.c.nodrink, other = a.ids.find(x => x !== nd);
  if (a.spent !== 31000 || a.sh[nd][0] !== 6250 || a.sh[other][0] !== 8250 || a.sh[nd][1] !== 7750 || a.sh[other][2] !== 8000 || a.sh[nd][2] !== 6000) throw Error("bill " + JSON.stringify(a));
  await page.screenshot({ path: `${out}/nbbang.png` });
  const b = await page.evaluate(nd => { const s0 = KRPG.bonds.score(nd); document.querySelector('#nbbang button[data-split="0"]').click(); const c = KRPG.nbbang.cur(); return { d: KRPG.bonds.score(nd) - s0, late: c.late, step: c.step, bal: KRPG.wallet.balance(), amt: c.amt }; }, nd);
  const paid = a.ids.filter(x => x !== b.late).reduce((s, x) => s + b.amt[x], 0);
  if (b.d !== 2 || b.step !== "wait" || b.bal - a.b1 !== paid) throw Error("send " + JSON.stringify({ b, paid }));
  const c = await page.evaluate(late => { const t = KRPG.nbbang.tone(late), s0 = KRPG.bonds.score(late), b0 = KRPG.wallet.balance(); document.querySelector(`#nbbang button[data-tone="${t}"]`).click(); return { d: KRPG.bonds.score(late) - s0, got: KRPG.wallet.balance() - b0, cur: KRPG.nbbang.cur(), fair: KRPG.nbbang.state.fair, txt: document.querySelector("#nbbang").innerText }; }, b.late);
  if (c.d !== 1 || c.got !== b.amt[b.late] || c.cur || c.fair !== 1 || !/미안/.test(c.txt)) throw Error("nudge " + JSON.stringify(c));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
