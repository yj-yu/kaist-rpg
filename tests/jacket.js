// 과잠 총무: 디자인 like, 치수 말 해석(아무거나는 다시 묻기), 공지는 하루 기다림, 대신 내기와 돌려받기, 열흘 뒤 도착, 친구 우정, 친구 말
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.jacket.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&jacketany=1&mycold=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.jacket && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const a = await page.evaluate(() => {
    const Ls = KRPG.specials.list(); for (const i of [1, 2, 3]) { KRPG.specials.state.met[Ls[i].id] = 1; KRPG.bonds.add(Ls[i].id, 20, "t"); }
    KRPG.wallet.earn(400000, "t"); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.jacket.open();
    const ppl = KRPG.jacket.people(); return { ppl, p0: ppl.map(p => p.id ? KRPG.bonds.score(p.id) : 0), best: [0, 1, 2].map(c => ppl.filter(p => p.col === c).length) };
  });
  if (a.ppl.length !== 6 || a.ppl.filter(p => p.id).length !== 2) throw Error("people " + JSON.stringify(a.ppl));
  const bc = a.best.indexOf(Math.max(...a.best));
  await click(`#jacket button[data-color="${bc}"]`); await click('#jacket button[data-text="0"]'); await click("#jacket button[data-design]");
  for (const [i, p] of a.ppl.entries()) {
    if (p.vague) { const t0 = await page.evaluate(() => document.querySelector("#jacket").innerText); if (!/아무거나|알아서/.test(t0)) throw Error("vague " + t0); await click(`#jacket button[data-ask="${i}"]`); }
    const right = await page.evaluate(k => KRPG.jacket.SAY[k][1], p.say);
    await click(`#jacket button[data-who="${i}"][data-size="${i === 5 ? (right + 1) % 4 : right}"]`);
  }
  await page.screenshot({ path: `${out}/jacket.png` });
  const b = await page.evaluate(() => ({ step: KRPG.jacket.state.step, paid: KRPG.jacket.state.paid, like: KRPG.jacket.state.like }));
  if (b.step !== 3 || b.like < 1) throw Error("sizes " + JSON.stringify(b));
  const unpaid = b.paid.filter(v => !v).length;
  if (unpaid) {
    await click('#jacket button[data-pay="notice"]');
    const c = await page.evaluate(() => ({ again: KRPG.jacket.pay("cover"), step: KRPG.jacket.state.step }));
    if (c.again !== null || c.step !== 3) throw Error("notice " + JSON.stringify(c));
    await page.evaluate(() => { KRPG.clock.advance(1440); KRPG.jacket.open(); });
  }
  const w0 = await page.evaluate(() => KRPG.wallet.balance());
  const left = await page.evaluate(() => KRPG.jacket.state.paid.filter(v => !v).length);
  await click(left ? '#jacket button[data-pay="cover"]' : '#jacket button[data-pay="skip"]');
  const d = await page.evaluate(() => ({ step: KRPG.jacket.state.step, w: KRPG.wallet.balance(), cover: KRPG.jacket.state.cover }));
  if (d.step !== 4 || w0 - d.w !== left * 45000) throw Error("order " + JSON.stringify({ d, w0, left }));
  const e = await page.evaluate(ids => new Promise(res => { KRPG.clock.advance(1440 * 10); setTimeout(() => res({ s: KRPG.jacket.state, w: KRPG.wallet.balance(), dp: ids.map(id => id ? KRPG.bonds.score(id) : 0) }), 1500); }), a.ppl.map(p => p.id || null));
  if (e.s.step !== 5 || e.s.last.fit !== 5 || e.s.last.n !== 6 || e.w - d.w !== d.cover || a.ppl.some((p, i) => p.id && e.dp[i] - a.p0[i] < 3)) throw Error("arrive " + JSON.stringify({ e, a }));
  const rm = await page.evaluate(id => KRPG.remarkHooks.map(h => { try { return h(id); } catch (e) { return null; } }).filter(Boolean).join("|"), a.ppl[0].id);
  if (!rm.includes("과잠")) throw Error("remark " + rm);
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
