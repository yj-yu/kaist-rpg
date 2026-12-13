// 오해 풀기: 시작, 다른 친구에게 묻기(힌트), 원인 틀림 한 번 뒤 맞힘, 맞는 풀기면 정 +2, 두 번 틀리면 -1
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.misread.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&misreadany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.misread && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const f = await page.evaluate(() => {
    KRPG.closeCard?.(); document.querySelectorAll("dialog[open]").forEach(d => d.close());
    const l = KRPG.specials.list(); const id = l[1].id; for (const s of [l[0], l[1]]) KRPG.specials.state.met[s.id] = 1; while (KRPG.bonds.level(id) < 2) KRPG.bonds.add(id, 3, "t");
    const c = KRPG.misread.begin(id); KRPG.misread.open(); return { id, cause: c.cause, s0: KRPG.bonds.score(id), mate: c.mate };
  });
  if (!f.mate) throw Error("no mate");
  await page.evaluate(() => document.querySelector('#misread button[data-ask="mate"]').click());
  const wrong = await page.evaluate(c => Object.keys(KRPG.misread.CAUSES).find(k => k !== c), f.cause);
  await page.evaluate(k => document.querySelector(`#misread button[data-cause="${k}"]`).click(), wrong);
  await page.evaluate(k => document.querySelector(`#misread button[data-cause="${k}"]`).click(), f.cause);
  const fit = await page.evaluate(c => KRPG.misread.CAUSES[c][3], f.cause);
  await page.evaluate(k => document.querySelector(`#misread button[data-mend="${k}"]`).click(), fit);
  await page.waitForSelector("#misread-say");
  await page.screenshot({ path: `${out}/misread.png` });
  const a = await page.evaluate(id => ({ st: { ...KRPG.misread.state }, s1: KRPG.bonds.score(id), rm: KRPG.remarkHooks.map(h => { try { return h(id); } catch (e) { return null; } }).filter(Boolean).some(x => x.includes("먼저 물어봐")) }), f.id);
  if (!a.rm) throw Error("remark");
  if (a.st.cur || a.st.ok !== 1 || !(a.s1 >= f.s0 + 2)) throw Error("ok " + JSON.stringify({ a, f }));
  // 두 번 틀리면 실패
  const b = await page.evaluate(id => { const M = KRPG.misread; M.begin(id); M.ask("direct"); const c = M.cur().cause; const w = Object.keys(M.CAUSES).filter(k => k !== c); M.guess(w[0]); const r = M.guess(w[1]); return { r, st: { ...M.state } }; }, f.id);
  if (b.r.right || !b.r.fail || b.st.cur || b.st.n !== 2 || b.st.ok !== 1) throw Error("fail " + JSON.stringify(b));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
