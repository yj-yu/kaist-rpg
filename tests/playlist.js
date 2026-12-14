// 플레이리스트: score/best 순수, 친구 부탁, 노래 단추로 담기와 빼기, 보내기, 별(가장 좋은 목록 기준), 우정, 한 주 한 번, 휴대폰 앱
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.playlist.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&mycold=0&abroad=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.playlist && KRPG.phone && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const P = KRPG.playlist, bad = [];
    if (P.score("exam", ["s1", "s5", "s9", "s11", "s3"], "jazz") !== 10 + 4 + 4) bad.push(["exam", P.score("exam", ["s1", "s5", "s9", "s11", "s3"], "jazz")]);
    if (P.score("exam", ["s1", "s1", "s9", "s11", "s3"], "jazz") !== 0) bad.push("dup");
    if (P.best("run", "rock") !== 19) bad.push(["best", P.best("run", "rock")]);
    if (!KRPG.phone.apps().includes("playlist")) bad.push("app");
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__pl = []; KRPG.on("playlist", e => __pl.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.playlist.open();
    const c = KRPG.playlist.cur();
    // 가장 좋은 목록 찾기
    const P = KRPG.playlist, ids = P.SONGS.map(s => s[0]); let b = -1, arg = null; const r = [];
    const go = () => { if (r.length === 5) { const s = P.score(c.sit, r, c.fav); if (s > b) { b = s; arg = r.slice(); } return; } for (const x of ids) if (!r.includes(x)) { r.push(x); go(); r.pop(); } }; go();
    return { id, p0: KRPG.bonds.score(id), c, arg, b };
  });
  if (!a.c || a.c.id !== a.id) throw Error("ask " + JSON.stringify(a.c));
  await click(`#playlist button[data-song="s4"]`);
  await click(`#playlist button[data-slot="0"]`);
  for (const s of a.arg) await click(`#playlist button[data-song="${s}"]`);
  await page.screenshot({ path: `${out}/playlist.png` });
  await click("#playlist button[data-go]");
  const r = await page.evaluate(id => ({ ev: __pl.slice(), cur: KRPG.playlist.cur(), again: KRPG.playlist.ask(), p: KRPG.bonds.score(id), say: document.querySelector("#playlist .say")?.textContent }), a.id);
  if (r.ev.length !== 1 || r.ev[0].stars !== 3 || r.ev[0].score !== a.b || r.ev[0].best !== a.b || r.cur || r.again || r.p < a.p0 + 3) throw Error("end " + JSON.stringify({ a, r }));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, sit: a.c.sit, say: r.say };
};
