// 족욕장 오목: 할아버지 수, 막기, 다섯 줄 이기기, 이야기, 하루 세 판
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.setItem("kaist.omok.v1", JSON.stringify({ lv: 5 })); localStorage.removeItem("kaist.bag.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&omokany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.omok && KRPG.bag, null, { timeout: 90000 });
  await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.omok.open(); });
  await page.waitForFunction(() => document.querySelector("#omok-go"), null, { timeout: 5000 });
  await page.evaluate(() => document.querySelector("#omok-go").click());
  // 5단 할아버지는 열린 넷을 막아야 한다: 흑 37,38,39 놓고 40을 두면 백이 36이나 41
  const blk = await page.evaluate(() => { const G = KRPG.omok.cur; G.b[37] = G.b[38] = G.b[39] = 1; const r = KRPG.omok.put(40); return { j: r.j, b: G.b.slice() }; });
  if (![36, 41].includes(blk.j)) throw Error("no block " + blk.j);
  await page.evaluate(() => KRPG.omok.open());
  await page.screenshot({ path: `${out}/omok.png` });
  // 이기기: 첫 줄 0~3 흑, 4를 화면에서 누름
  await page.evaluate(() => { const G = KRPG.omok.cur; for (let i = 0; i < 4; i++) G.b[i] = 1; for (let i = 9; i < 13; i++) G.b[i] = 0; document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.omok.open(); });
  await page.waitForFunction(() => document.querySelector('#omok button[data-cell="4"]'), null, { timeout: 5000 });
  await page.evaluate(() => document.querySelector('#omok button[data-cell="4"]').click());
  await page.waitForFunction(() => document.querySelector("#omok-done"), null, { timeout: 5000 });
  const st = await page.evaluate(() => ({ s: KRPG.omok.state, tale: !!document.querySelector("#omok .say"), again: !!document.querySelector("#omok-again") }));
  if (st.s.wins !== 1 || st.s.n !== 1 || st.s.told !== 1 || !st.tale || !st.again) throw Error("state " + JSON.stringify(st));
  // 하루 세 판까지
  const cap = await page.evaluate(() => { const a = !!KRPG.omok.start(); KRPG.omok.cur.over = true; const G = KRPG.omok.cur; return a; });
  const third = await page.evaluate(() => { // 둘째 판을 끝내고 셋째, 넷째 시도
    const G = KRPG.omok.cur; for (let i = 0; i < 4; i++) G.b[i] = 1; G.over = false; KRPG.omok.put(4); const c = !!KRPG.omok.start(); const G3 = KRPG.omok.cur; for (let i = 0; i < 4; i++) G3.b[i] = 1; KRPG.omok.put(4); return { c, d: !!KRPG.omok.start(), s: KRPG.omok.state };
  });
  if (!cap || !third.c || third.d || third.s.today !== 3) throw Error("cap " + JSON.stringify(third));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
