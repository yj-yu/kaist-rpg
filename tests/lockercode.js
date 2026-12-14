// 사물함 번호: code/feedback 순수(●○, 겹친 숫자), 부탁, 받아들이기, 숫자 단추로 넣기, 지우기, 맞히기, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.lockercode.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&lockercodeany=1&mycold=0&abroad=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.lockerCode && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const C = KRPG.lockerCode, bad = [], f = (a, b) => { const z = C.feedback(a, b); return z.black + "" + z.white; };
    if (f([1, 2, 3, 4], [1, 2, 3, 4]) !== "40" || f([1, 2, 3, 4], [4, 3, 2, 1]) !== "04" || f([1, 1, 2, 2], [1, 2, 1, 1]) !== "12" || f([5, 5, 5, 5], [1, 2, 3, 4]) !== "00" || f([1, 2, 3, 3], [3, 3, 3, 1]) !== "12") bad.push("fb");
    const seen = new Set(); for (let i = 0; i < 100; i++) { const c = C.code("s" + i); if (c.some(x => x < 1 || x > 6)) bad.push(c); seen.add(c.join("")); }
    if (seen.size < 90) bad.push("spread");
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__lk = []; KRPG.on("lockerCode", e => __lk.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    const ask = KRPG.lockerCode.ask(id);
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.lockerCode.open();
    return { id, ask, p0: KRPG.bonds.score(id) };
  });
  if (!a.ask || a.ask.id !== a.id) throw Error("ask " + JSON.stringify(a));
  await click("#lockercode button[data-accept]");
  const c = await page.evaluate(() => { const c = KRPG.lockerCode.cur(); return { seed: c.seed, hint: c.hint, code: KRPG.lockerCode.code(c.seed) }; });
  if (c.code[c.hint[0]] !== c.hint[1]) throw Error("hint " + JSON.stringify(c));
  // 틀린 것 하나(지우기 단추도), 그다음 정답
  const wrong = c.code.map(x => x === 6 ? 1 : x + 1);
  for (const n of [3, ...wrong]) await click(`#lockercode button[data-digit="${n}"]`).catch(() => {});
  await click("#lockercode button[data-back]");
  await click(`#lockercode button[data-digit="${wrong[3]}"]`);
  const e1 = await page.evaluate(() => document.querySelector("#lockercode").textContent);
  await click("#lockercode button[data-go]");
  const log1 = await page.evaluate(() => KRPG.lockerCode.cur().log);
  if (log1.length !== 1 || log1[0].black !== 0) throw Error("log1 " + JSON.stringify({ log1, wrong, c, e1 }));
  for (const n of c.code) await click(`#lockercode button[data-digit="${n}"]`);
  await page.screenshot({ path: `${out}/lockercode.png` });
  await click("#lockercode button[data-go]");
  const r = await page.evaluate(id => ({ ev: __lk.slice(), cur: KRPG.lockerCode.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#lockercode .say")?.textContent }), a.id);
  if (r.ev.length !== 1 || !r.ev[0].ok || r.ev[0].tries !== 2 || r.cur || r.p < a.p0 + 3) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
