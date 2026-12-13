// 3대3 농구: 농구장 찾기, 맞게 읽으면(luck) 늘 득점, 틀리면 실점, 7점 끝, 친구 우정, 하루 한 번
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.hoops.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&hoopsany=1&hoopsluck=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.hoops && KRPG.specials?.list?.().length > 5 && KRPG.hoops.courts().length > 0, null, { timeout: 90000 });
  const a = await page.evaluate(() => {
    const id = KRPG.specials.list()[3].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "test");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.hoops.open();
    return { id, p0: KRPG.bonds.score(id), courts: KRPG.hoops.courts().length };
  });
  await page.evaluate(id => document.querySelector(`#hoops button[data-mate="${id}"]`).click(), a.id);
  await page.evaluate(() => document.querySelector('#hoops button[data-start]').click());
  let ev = null; await page.exposeFunction("hpEv", e => { ev = e; });
  await page.evaluate(() => KRPG.on("hoops", e => window.hpEv(e)));
  // 한 번은 일부러 틀리게 막아 실점 확인
  let firstWrong = true, shot = false;
  for (let i = 0; i < 30 && !ev; i++) {
    const st = await page.evaluate(() => { const c = KRPG.hoops.state.cur; return c ? { ours: c.ours, read: c.read, tell: c.tell, them: c.them } : null; });
    if (!st) break;
    if (st.ours) { const k = KRPG_READ(st.read); await page.evaluate(k => document.querySelector(`#hoops button[data-act="${k}"]`).click(), k); }
    else {
      const right = { drive: "back", shoot: "close", pass: "lane" }[st.tell];
      const k = firstWrong ? Object.keys({ back: 1, close: 1, lane: 1 }).find(x => x !== right) : right;
      await page.evaluate(k => document.querySelector(`#hoops button[data-def="${k}"]`).click(), k);
      if (firstWrong) { firstWrong = false; const t = await page.evaluate(() => KRPG.hoops.state.cur?.them ?? -1); if (t <= st.them) throw Error("wrong defense should concede " + t); }
      if (!shot) { shot = true; await page.screenshot({ path: `${out}/hoops.png` }); }
    }
  }
  function KRPG_READ(r) { return { tight: "drive", sag: "shoot", help: "pass" }[r]; }
  await page.waitForTimeout(200);
  const b = await page.evaluate(id => ({ p1: KRPG.bonds.score(id), again: KRPG.hoops.start(), txt: document.querySelector("#hoops").innerText, st: KRPG.hoops.state, rm: KRPG.remarkHooks.map(f => { try { return f(id); } catch (e) { return null; } }).filter(Boolean).join("|") }), a.id);
  if (!/슛/.test(b.rm)) throw Error("remark " + b.rm);
  if (!ev || !ev.win || ev.us < 7 || ev.mates[0] !== a.id || b.p1 - a.p0 < 3 || b.again !== null || !/이겼다/.test(b.txt) || b.st.wins !== 1) throw Error("game " + JSON.stringify({ ev, b, a }));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, courts: a.courts, score: ev.us + ":" + ev.them };
};
