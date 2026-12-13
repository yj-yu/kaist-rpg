// 독서 모임: 안 읽고 가면 듣기만, 다 읽고 가면 장 맞히기 둘과 좋아한 장, 정이 쌓이면 다음 책 진행
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.bookclub.v1"); localStorage.removeItem("kaist.books.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&bookclubany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.bookClub && KRPG.books && KRPG.titles, null, { timeout: 90000 });
  await page.evaluate(() => KRPG.books.load());
  let evs = []; await page.exposeFunction("bcEv", e => { evs.push(e); });
  await page.evaluate(() => KRPG.on("bookClub", e => window.bcEv(e)));
  // 1) 안 읽고 감
  await page.evaluate(() => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.emit("busRide", { from: "kaist", to: "noeun", mode: "bus" }); });
  await page.waitForFunction(() => { document.querySelectorAll("dialog[open]:not(#bookclub)").forEach(d => d.close()); return document.querySelector("#bookclub[open] button[data-ch]"); }, null, { timeout: 20000 });
  const a = await page.evaluate(() => { const t = document.querySelector("#bookclub").innerText; document.querySelector("#bookclub button[data-ch]").click(); return { t, st: JSON.parse(JSON.stringify(KRPG.bookClub.state)) }; });
  if (!/못 읽었다/.test(a.t) || a.st.n !== 1 || a.st.warm !== 0) throw Error("unread " + JSON.stringify(a));
  // 2) 읽고 감, 세 번: 정답 고르기
  for (let r = 0; r < 3; r++) {
    await page.evaluate(r => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.bookClub.state.met = {}; const b = KRPG.bookClub.book(); KRPG.books.state.done[b.id] = 1; KRPG.books.state.total = 1; KRPG.bookClub.arrive("noeun"); }, r);
    await page.waitForFunction(() => { document.querySelectorAll("dialog[open]:not(#bookclub)").forEach(d => d.close()); return document.querySelector("#bookclub[open] button[data-ch]"); }, null, { timeout: 20000 });
    if (r === 0) await page.screenshot({ path: `${out}/bookclub.png` });
    const x = await page.evaluate(() => { const m = KRPG.bookClub.cur(), line = document.querySelector("#bookclub .say").innerText; const ok = line.includes(m.b.ch[m.qs[0].ch][0]); document.querySelector(`#bookclub button[data-ch="${m.qs[0].ch}"]`).click(); document.querySelector(`#bookclub button[data-ch="${m.qs[1].ch}"]`).click(); document.querySelector(`#bookclub button[data-ch="2"]`).click(); return { ok, t: document.querySelector("#bookclub").innerText }; });
    if (!x.ok || !/2\/2/.test(x.t)) throw Error("meet " + r + JSON.stringify(x));
  }
  const h = await page.evaluate(() => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); const st = KRPG.bookClub.state; KRPG.bookClub.open(); const b = document.querySelector("#bookclub button[data-host]"); const id = b?.dataset.host; b?.click(); return { warm: st.warm, host: st.host, id, pick: JSON.parse(JSON.stringify(st.pick)), t: KRPG.titles.count("bookHost") }; });
  if (h.warm !== 9 || !h.host || !h.id || !Object.values(h.pick).includes(h.id) || h.t !== 1) throw Error("host " + JSON.stringify(h));
  await page.waitForTimeout(300);
  if (evs.filter(e => e.step === "meet").length !== 4 || !evs.some(e => e.step === "host")) throw Error("evs " + JSON.stringify(evs));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
