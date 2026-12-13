// 종점 여행: 버스 창 칸(친구 단추), 출발하면 장면, 고르면 우정 +3, 도장, 이레에 한 번
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.endline.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&endlineany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.endLine && KRPG.specials && KRPG.specials.ready && KRPG.bonds, null, { timeout: 90000 });
  const t = await page.evaluate(() => {
    KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close());
    const id = KRPG.specials.list()[0].id; KRPG.specials.state.met[id] = 1; for (let i = 0; i < 6 && KRPG.bonds.level(id) < 1; i++) KRPG.bonds.add(id, 5);
    const parts = [], mk = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
    for (const f of KRPG.transitHooks) { try { f(parts, { home: true }, { el: mk, btn: (x, fn) => { const b = mk("button", null, x); b.onclick = fn; return b; }, close() {} }); } catch (e) {} }
    const row = parts.find(p => p.id === "endline-row");
    return { id, row: !!row, btn: !!row?.querySelector(`button[data-endline="${id}"]`), to: KRPG.endLine.dest(), b0: KRPG.bonds.score(id) };
  });
  if (!t.row || !t.btn) throw Error("row " + JSON.stringify(t));
  await page.evaluate(id => KRPG.endLine.start(id), t.id);
  await page.waitForSelector('#endline[open] button[data-pick="1"]', { timeout: 8000 });
  await page.screenshot({ path: `${out}/endline.png` });
  await page.evaluate(() => document.querySelector('#endline button[data-pick="1"]').click());
  await page.waitForSelector("#endline-done", { timeout: 8000 });
  const r = await page.evaluate(id => ({ s: KRPG.endLine.state, b1: KRPG.bonds.score(id), again: null }), t.id);
  const again = await page.evaluate(id => KRPG.endLine.start(id), t.id);
  if (!r.s.got[t.to] || r.s.n !== 1 || r.b1 - t.b0 !== 3 || again !== null) throw Error("scene " + JSON.stringify({ r, t, again }));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
