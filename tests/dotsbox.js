// 휴게실 땅따먹기: sides, give, aiMove(닫을 수 있으면 닫기, 세 변 칸 안 만들기), 칸 닫으면 한 번 더, 끝까지 두면 이벤트(별 = 칸 수), 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.dotsbox.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&dotsboxany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.dotsBox && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const D = KRPG.dotsBox, bad = [];
    const drawn = ["h:0:0", "h:1:0", "v:0:0"]; // 칸 (0,0) 세 변
    if (D.sides(drawn, 0, 0) !== 3 || D.aiMove(drawn, "x") !== "v:0:1") bad.push("take");
    const two = ["h:0:0", "h:1:0"]; const m = D.aiMove(two, "y"); if (m === "v:0:0" || m === "v:0:1") bad.push("safe " + m);
    if (D.give(["h:0:0", "h:1:0"], "v:0:0") !== 1) bad.push("give");
    if (D.lines().length !== 24) bad.push("lines");
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__db = []; KRPG.on("dotsBox", e => __db.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.dotsBox.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#dotsbox button[data-mate="${a.id}"]`);
  await click('#dotsbox button[data-go="start"]');
  let shot = false;
  for (let k = 0; k < 40; k++) {
    const ln = await page.evaluate(() => { const c = KRPG.dotsBox.cur(); return c ? KRPG.dotsBox.aiMove(c.drawn, "me") : null; });
    if (!ln) break;
    await page.evaluate(l => document.querySelector(`#dotsbox line[data-line="${l}"]`).dispatchEvent(new MouseEvent("click", { bubbles: true })), ln);
    if (!shot && k === 6) { await page.screenshot({ path: `${out}/dotsbox.png` }); shot = true; }
  }
  const r = await page.evaluate(id => ({ ev: __db.slice(), cur: KRPG.dotsBox.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#dotsbox .say")?.textContent }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.mine + e.theirs !== 9 || e.stars !== (e.mine >= 6 ? 2 : e.mine >= 5 ? 1 : 0) || e.friend !== a.id || r.cur || r.p < a.p0 + 2) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
