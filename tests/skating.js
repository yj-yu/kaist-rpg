// 실내 빙상장: 흔들릴 때 동작 고르기, 단계 오르기, 초보 친구 잡아 주기, 잘 타는 친구가 한 번 잡아 주기, 배지
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.skating.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&skateany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.skating && KRPG.specials && KRPG.specials.ready && KRPG.bonds && KRPG.bag && KRPG.bag.ITEMS, null, { timeout: 90000 });
  const s0 = await page.evaluate(() => {
    KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close());
    const ids = KRPG.specials.list().map(s => s.id), weak = ids.find(i => KRPG.skating.skill(i) === 0), pro = ids.find(i => KRPG.skating.skill(i) === 2);
    for (const id of [weak, pro]) { KRPG.specials.state.met[id] = 1; for (let i = 0; i < 6 && KRPG.bonds.level(id) < 1; i++) KRPG.bonds.add(id, 5); }
    KRPG.skating.open(); return { weak, pro, b: KRPG.bonds.score(weak) };
  });
  await page.waitForFunction(id => document.querySelector(`#skating button[data-mate="${id}"]`), s0.weak, { timeout: 5000 });
  await page.evaluate(id => { document.querySelector(`#skating button[data-mate="${id}"]`).click(); document.querySelector("#skate-go").click(); }, s0.weak);
  await page.waitForFunction(() => document.querySelector("#skate-q"), null, { timeout: 5000 });
  await page.screenshot({ path: `${out}/skating-round.png` });
  // 맞는 동작만 누른다(표시 순서는 섞였어도 data-act로)
  for (let i = 0; i < 8; i++) {
    const more = await page.evaluate(() => { const S = KRPG.skating, R = S.run; if (!R) return false; document.querySelector(`#skating button[data-act="${S.WOB[R.rounds[R.i]][1]}"]`).click(); return true; });
    if (!more) break;
  }
  await page.waitForFunction(() => document.getElementById("skate-done"), null, { timeout: 5000 });
  await page.screenshot({ path: `${out}/skating-done.png` });
  const a = await page.evaluate(id => ({ s: KRPG.skating.state, b: KRPG.bonds.score(id), again: KRPG.skating.start() }), s0.weak);
  if (a.s.lv !== 1 || a.s.n !== 1 || a.s.falls !== 0 || a.b - s0.b !== 3 || a.again !== null) throw Error("good " + JSON.stringify(a) + JSON.stringify(s0));
  // 다 틀리면 단계 그대로, 잘 타는 친구는 첫 실수를 잡아 준다
  const b = await page.evaluate(pro => { const S = KRPG.skating; S.state.day = -1; S.start(pro); const n = S.run.rounds.length; let e, caught = 0; for (let i = 0; i < n; i++) { const R = S.run, want = S.WOB[R.rounds[R.i]][1], r = S.act(want === "left" ? "right" : "left"); if (r.caught) caught++; e = r.end || e; } return { e, n, caught }; }, s0.pro);
  if (!b.e || b.e.good || b.e.up || b.e.lv !== 1 || b.caught !== 1 || b.e.falls !== b.n - 1) throw Error("bad " + JSON.stringify(b));
  // 뒤로 타기 단계에 오르면 배지
  const c = await page.evaluate(() => { const S = KRPG.skating; S.state.day = -1; S.state.lv = 2; S.start(); let e; while (S.run) { const R = S.run; e = S.act(S.WOB[R.rounds[R.i]][1]).end || e; } return { e, pin: KRPG.bag.state.inv.skate_pin }; });
  if (!c.e.up || c.e.lv !== 3 || c.pin !== 1) throw Error("pin " + JSON.stringify(c));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
