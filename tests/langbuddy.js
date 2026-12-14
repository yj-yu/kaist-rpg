// 유학생 생활 도우미: 섞기 순서(순열), 1장 친구 힌트와 하나 틀림, 2~6장 다 맞힘, 끝 이벤트와 안부, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.langbuddy.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&langbuddyany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.langBuddy && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const B = KRPG.langBuddy, bad = [];
    if (B.CH.length !== 6) bad.push("n");
    for (let c = 0; c < 6; c++) for (let i = 0; i < 3; i++) { const o = B.order(c, i); if ([...o].sort().join() !== "0,1,2") bad.push("ord" + c + i); if (B.CH[c].signs[i][1].length !== 3) bad.push("sg" + c + i); }
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__lb = []; KRPG.on("langBuddy", e => __lb.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.langBuddy.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#langbuddy button[data-mate="${a.id}"]`);
  await click('#langbuddy button[data-go="start"]');
  await click('#langbuddy button[data-hint="1"]');
  const n = await page.evaluate(() => document.querySelectorAll("#langbuddy button[data-opt]").length);
  if (n !== 2) throw Error("hint " + n);
  await page.screenshot({ path: `${out}/langbuddy.png` });
  await page.evaluate(() => { const g = [...document.querySelectorAll("#langbuddy button[data-opt]")].find(b => b.dataset.opt !== "0"); g.click(); });
  await click('#langbuddy button[data-opt="0"]');
  await click('#langbuddy button[data-opt="0"]');
  for (let c = 1; c < 6; c++) {
    await click('#langbuddy button[data-go="start"]');
    for (let i = 0; i < 3; i++) await click('#langbuddy button[data-opt="0"]');
  }
  const r = await page.evaluate(id => ({ ev: __lb.slice(), st: KRPG.langBuddy.state, p: KRPG.bonds.score(id), say: document.querySelector("#langbuddy .say")?.textContent }), a.id);
  await page.evaluate(() => KRPG.langBuddy.open());
  const after = await page.evaluate(() => document.querySelector("#langbuddy .letter")?.textContent || "");
  if (r.ev.length !== 6 || r.ev[0].right !== 2 || r.ev[0].friend !== a.id || !r.ev[5].done || r.ev[4].done || r.st.trust !== 17 || r.st.ch !== 6 || r.p < a.p0 + 2 || !/우갈리|ugali/i.test(r.say) || !after.includes("아마라")) throw Error("end " + JSON.stringify({ r, after }));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
