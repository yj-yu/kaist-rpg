// 은행동 헌책방 이야기: 네 장, 책장 정리, 친구 초대, 낭독의 밤, 시민 잔치 이야기 목록
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.bookshop.v1"); localStorage.removeItem("kaist.bag.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&bookshopany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.bookshop && KRPG.bag && KRPG.specials && KRPG.specials.ready && KRPG.bonds, null, { timeout: 90000 });
  const b0 = await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); for (const id of ["ta", "freshman"]) { KRPG.specials.state.met[id] = 1; for (let i = 0; i < 6 && KRPG.bonds.level(id) < 1; i++) KRPG.bonds.add(id, 5); } KRPG.bookshop.open(); return KRPG.bonds.score("ta"); });
  await page.waitForFunction(() => document.querySelector("#bookshop-yes"), null, { timeout: 5000 });
  await page.evaluate(() => document.querySelector("#bookshop-yes").click());
  const books = await page.evaluate(() => KRPG.bookshop.BOOKS.map(b => b[1]));
  for (let i = 0; i < 8; i++) {
    const g = i === 0 ? (books[0] === "sci" ? "comic" : "sci") : books[i]; // 첫 권은 일부러 틀림
    await page.waitForFunction(g => document.querySelector(`#bookshop button[data-genre="${g}"]`), g, { timeout: 5000 });
    if (i === 3) await page.screenshot({ path: `${out}/bookshop.png` });
    await page.evaluate(g => document.querySelector(`#bookshop button[data-genre="${g}"]`).click(), g);
  }
  await page.waitForFunction(() => document.querySelector("#bookshop-invite"), null, { timeout: 5000 });
  await page.evaluate(() => { for (const id of ["ta", "freshman"]) document.querySelector(`#bookshop button[data-mate="${id}"]`).click(); document.querySelector("#bookshop-invite").click(); });
  await page.waitForFunction(() => document.querySelector('#bookshop button[data-passage="1"]'), null, { timeout: 5000 });
  await page.evaluate(() => document.querySelector('#bookshop button[data-passage="1"]').click());
  await page.waitForFunction(() => document.querySelector("#bookshop-done"), null, { timeout: 5000 });
  const st = await page.evaluate(() => ({ s: KRPG.bookshop.state, inv: KRPG.bag.state.inv, b: KRPG.bonds.score("ta"), cit: KRPG.citizen ? KRPG.citizen.stories() : null }));
  if (st.s.ch !== 4 || !st.s.done || st.s.right !== 7 || !st.s.saved || !st.inv.oldbook || st.b - b0 !== 5) throw Error("state " + JSON.stringify(st) + " b0 " + b0);
  if (st.cit && !st.cit.includes("bookshop")) throw Error("citizen " + JSON.stringify(st.cit));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
