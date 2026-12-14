// LED 천장: runs/clues/ok 순수, 그림 셋 고르기, 칸 눌러 켜기, 틀린 켜 보기, 맞히기, 수고비와 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.ledcanopy.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&ledcanopyany=1&mycold=0&abroad=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.ledCanopy && KRPG.wallet && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const C = KRPG.ledCanopy, bad = [];
    if (C.runs("01100111") + "" !== "2,3" || C.runs("00000000") + "" !== "0") bad.push("runs");
    for (const k of Object.keys(C.PICS)) { if (!C.ok(k, C.PICS[k][1])) bad.push("ok " + k); if (C.ok(k, Array(6).fill("00000000"))) bad.push("blank " + k); }
    const ps = C.picsOf("w3"); if (ps.length !== 3 || new Set(ps).size !== 3) bad.push(ps);
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__lc = []; KRPG.on("ledCanopy", e => __lc.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.ledCanopy.open();
    return { id, p0: KRPG.bonds.score(id), w0: KRPG.wallet.state?.won ?? KRPG.wallet.balance?.() };
  });
  await click(`#ledcanopy button[data-mate="${a.id}"]`);
  await click("#ledcanopy button[data-go]");
  const c0 = await page.evaluate(() => JSON.parse(JSON.stringify(KRPG.ledCanopy.cur())));
  if (!c0 || c0.friend !== a.id || c0.grid.join("") === "0".repeat(48)) throw Error("start/hint " + JSON.stringify(c0));
  // 첫 그림: 한 번 틀리게 켜 보기
  await click("#ledcanopy button[data-check]");
  const wrong = await page.evaluate(() => ({ i: KRPG.ledCanopy.cur().i, say: document.querySelector("#ledcanopy .say")?.textContent }));
  if (wrong.i !== 0 || !/어긋|off/.test(wrong.say)) throw Error("wrong " + JSON.stringify(wrong));
  for (let i = 0; i < 3; i++) {
    const want = await page.evaluate(() => { const c = KRPG.ledCanopy.cur(); return { pic: KRPG.ledCanopy.PICS[c.pics[c.i]][1], grid: c.grid }; });
    for (let y = 0; y < 6; y++) for (let x = 0; x < 8; x++) if (want.pic[y][x] !== want.grid[y][x]) await click(`#ledcanopy button[data-x="${x}"][data-y="${y}"]`);
    if (i === 1) await page.screenshot({ path: `${out}/ledcanopy.png` });
    await click("#ledcanopy button[data-check]");
  }
  const r = await page.evaluate(id => ({ ev: __lc.slice(), cur: KRPG.ledCanopy.cur(), p: KRPG.bonds.score(id), again: KRPG.ledCanopy.start(null), say: document.querySelector("#ledcanopy .say")?.textContent }), a.id);
  if (r.ev.length !== 1 || r.ev[0].pts !== 5 || r.ev[0].star || r.ev[0].pay !== 20000 || r.ev[0].friend !== a.id || r.cur || r.again !== null || r.p < a.p0 + 2) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
