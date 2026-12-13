// 충청 말 수첩: 이웃 이벤트로 듣기, 뜻 맞히기, 틀리면 그대로, 셋 넘으면 이웃 마음 +1(한 번), 앱
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.dialect.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.dialect && KRPG.townfolk && KRPG.phone && (KRPG.townfolk.list?.() || []).length, null, { timeout: 90000 });
  const a = await page.evaluate(async () => {
    const id = KRPG.townfolk.list()[0].id;
    KRPG.emit("townfolk", { id, step: "meet", heart: 0 });
    await new Promise(r => setTimeout(r, 1200));
    const heard = Object.keys(KRPG.dialect.state.heard);
    return { id, heard, app: KRPG.phone.apps().includes("dialect") };
  });
  if (a.heard.length !== 1 || !a.app) throw Error("hear " + JSON.stringify(a));
  const k = a.heard[0];
  await page.evaluate(() => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.dialect.open(); });
  await page.screenshot({ path: `${out}/dialect.png` });
  const wrong = await page.evaluate(k => KRPG.dialect.choices(k).find(c => c !== k), k);
  await page.evaluate(([k, w]) => document.querySelector(`#dialect [data-k="${k}"] button[data-pick="${w}"]`).click(), [k, wrong]);
  if (await page.evaluate(k => !!KRPG.dialect.state.know[k], k)) throw Error("wrong learned");
  await page.evaluate(k => document.querySelector(`#dialect [data-k="${k}"] button[data-pick="${k}"]`).click(), k);
  const b = await page.evaluate(k => ({ know: !!KRPG.dialect.state.know[k], txt: document.querySelector("#dialect").innerText }), k);
  if (!b.know || !/맞아요/.test(b.txt)) throw Error("learn " + JSON.stringify(b));
  // 셋 더 익히고 이웃과 수다 → 마음 +1, 두 번째는 없음
  const c = await page.evaluate(async id => {
    for (const k of Object.keys(KRPG.dialect.PHRASES).slice(0, 4)) { KRPG.dialect.state.heard[k] = 0; KRPG.dialect.guess(k, k); }
    const h0 = KRPG.townfolk.state.heart[id] || 0;
    KRPG.emit("townfolk", { id, step: "chat", heart: h0 }); const h1 = KRPG.townfolk.state.heart[id] || 0;
    KRPG.emit("townfolk", { id, step: "chat", heart: h1 }); const h2 = KRPG.townfolk.state.heart[id] || 0;
    return { h0, h1, h2, n: KRPG.dialect.known().length };
  }, a.id);
  if (c.h1 !== c.h0 + 1 || c.h2 !== c.h1 || c.n < 3) throw Error("praise " + JSON.stringify(c));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
