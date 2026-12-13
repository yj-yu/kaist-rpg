// 책 물려주기: 수강한 책을 맞는 후배에게(사이 한 칸), 틀리면 돌아옴, 남는 책은 헌책방
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); ["kaist.booksdown.v1", "kaist.babyak.v1", "kaist.sugang.v1"].forEach(k => localStorage.removeItem(k)); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&booksany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.booksDown && KRPG.sugang && KRPG.babyak && KRPG.wallet, null, { timeout: 90000 });
  const a = await page.evaluate(() => {
    document.querySelectorAll("dialog[open]").forEach(d => d.close());
    const s = KRPG.sugang.state; s.done = true; s.got = ["bio", "kor", "art"];
    const st = KRPG.babyak.state; st.lv.doyun = 1; st.lv.seoa = 1;
    const w = KRPG.booksDown.wants(); KRPG.booksDown.open();
    return { w, books: KRPG.booksDown.books(), b0: KRPG.wallet.balance(), btns: document.querySelectorAll("#booksdown button[data-id]").length };
  });
  const taken = Object.values(a.w);
  if (a.books.length !== 3 || a.btns !== 6 || !["doyun", "seoa"].every(id => ["bio", "kor", "art"].includes(a.w[id])) || new Set(taken).size !== 2) throw Error("start " + JSON.stringify(a));
  await page.screenshot({ path: `${out}/booksdown.png` });
  let evs = []; await page.exposeFunction("bdEv", e => { evs.push(e); });
  await page.evaluate(() => KRPG.on("bookPass", e => window.bdEv(e)));
  // 틀리게 주기: doyun에게 seoa 책
  const wrongK = a.w.seoa;
  await page.evaluate(k => document.querySelector(`#booksdown button[data-k="${k}"][data-id="doyun"]`).click(), wrongK);
  await page.evaluate(k => document.querySelector(`#booksdown button[data-k="${k}"][data-id="doyun"]`).click(), a.w.doyun);
  await page.waitForTimeout(300);
  const b = await page.evaluate(() => ({ lv: KRPG.babyak.state.lv.doyun, books: KRPG.booksDown.books(), saved: JSON.parse(localStorage.getItem("kaist.babyak.v1") || "{}").lv?.doyun, say: document.querySelector("#booksdown .say")?.textContent }));
  if (evs.length !== 2 || evs[0].ok || !evs[1].ok || b.lv !== 2 || b.saved !== 2 || b.books.length !== 2 || !/필기/.test(b.say)) throw Error("give " + JSON.stringify({ evs, b }));
  // 두 번째 후배에게 맞게, 남은 하나는 헌책방
  const c = await page.evaluate(w => { KRPG.booksDown.give(w.seoa, "seoa"); const left = KRPG.booksDown.books(); const again = KRPG.booksDown.give(left[0], "seoa"); KRPG.booksDown.sell(left[0]); return { left, again, after: KRPG.booksDown.books(), b: KRPG.wallet.balance(), n: KRPG.booksDown.state.n }; }, a.w);
  if (c.left.length !== 1 || c.again !== null || c.after.length !== 0 || c.b - a.b0 !== 3000 || c.n !== 2) throw Error("sell " + JSON.stringify(c));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
