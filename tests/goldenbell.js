// 골든벨: E15 앞, 열 문제 다 맞히기(정답 번호를 자료에서 읽음) → 골든벨, 같은 주 다시 못 함
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.goldenbell.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&gbany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.goldenBell && KRPG.buildings && KRPG.buildings.length, null, { timeout: 90000 });
  const lec = await page.evaluate(async () => { const d = await (await fetch("content/lectures.json")).json(); const m = {}; for (const c of d.courses) for (const l of c.L || []) if (l.q) m[l.id] = l.a; return m; });
  await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); const B = KRPG.buildings.find(b => b.b.d === "E15"); KRPG.player.pos.x = B.c[0]; KRPG.player.pos.z = B.c[1] + 2; KRPG.goldenBell.open(); });
  await page.waitForFunction(() => document.querySelector("#gb-go"), null, { timeout: 8000 });
  await page.evaluate(() => document.querySelector("#gb-go").click());
  for (let i = 0; i < 10; i++) {
    await page.waitForFunction(n => KRPG.goldenBell.state.cur && KRPG.goldenBell.state.cur.i === n && document.querySelector('#goldenbell button[data-opt="0"]'), i, { timeout: 5000 });
    if (i === 4) await page.screenshot({ path: `${out}/goldenbell.png` });
    const id = await page.evaluate(() => KRPG.goldenBell.state.cur.ids[KRPG.goldenBell.state.cur.i]);
    await page.evaluate(a => document.querySelector(`#goldenbell button[data-opt="${a}"]`).click(), lec[id]);
  }
  const st = await page.evaluate(() => ({ s: KRPG.goldenBell.state, again: null }));
  if (st.s.bells !== 1 || st.s.best !== 10 || st.s.cur) throw Error("state " + JSON.stringify(st));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
