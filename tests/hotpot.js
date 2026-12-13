// 전골 모임: 장보기(예산, 넷까지), 꾸러미 없이는 모임 안 됨, 친구 셋 좋아하는 재료, 우정, 취향 노트 칸, 이레에 한 번
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.hotpot.v1"); localStorage.removeItem("kaist.friendnote.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&potany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.hotpot && KRPG.specials && KRPG.specials.ready && KRPG.bonds && KRPG.wallet && KRPG.friendNote, null, { timeout: 90000 });
  const t = await page.evaluate(() => {
    KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close());
    const ids = KRPG.specials.list().slice(0, 3).map(s => s.id);
    for (const id of ids) { KRPG.specials.state.met[id] = 1; for (let i = 0; i < 6 && KRPG.bonds.level(id) < 1; i++) KRPG.bonds.add(id, 5); }
    KRPG.wallet.earn(50000, "test");
    const favs = [...new Set(ids.map(KRPG.hotpot.fav))];
    const H = KRPG.hotpot;
    const t = { ids, favs, favsById: ids.map(H.fav), hates: ids.map(H.hate), noKit: H.party(ids), tooMany: H.shop(Object.keys(H.ING)), b0: ids.map(id => KRPG.bonds.score(id)), w0: KRPG.wallet.balance() };
    H.open(); return t;
  });
  if (t.noKit !== null || t.tooMany !== null) throw Error("pre " + JSON.stringify(t));
  for (const k of t.favs) { await page.waitForFunction(k => document.querySelector(`#hotpot button[data-ing="${k}"]`), k, { timeout: 8000 }); await page.evaluate(k => document.querySelector(`#hotpot button[data-ing="${k}"]`).click(), k); }
  await page.screenshot({ path: `${out}/hotpot-shop.png` });
  await page.evaluate(() => document.getElementById("hotpot-buy").click());
  await page.evaluate(() => KRPG.hotpot.open());
  for (const id of t.ids) { await page.waitForFunction(id => document.querySelector(`#hotpot button[data-guest="${id}"]`), id, { timeout: 8000 }); await page.evaluate(id => document.querySelector(`#hotpot button[data-guest="${id}"]`).click(), id); }
  await page.evaluate(() => document.getElementById("hotpot-go").click());
  await page.waitForFunction(() => document.getElementById("hotpot-done"), null, { timeout: 8000 });
  await page.screenshot({ path: `${out}/hotpot-done.png` });
  const r = await page.evaluate(ids => ({ s: KRPG.hotpot.state, w: KRPG.wallet.balance(), b1: ids.map(id => KRPG.bonds.score(id)), note: ids.map(id => KRPG.friendNote.known(id).pot), again: KRPG.hotpot.shop(["tofu"]) }), t.ids);
  const cost = { mushroom: 3000, tofu: 2000, fishcake: 3000, dumpling: 5000, ricecake: 3000, cabbage: 2000 };
  const spent = t.favs.reduce((a, k) => a + cost[k], 0);
  if (r.s.n !== 1 || r.s.best !== 3 || r.s.kit !== null || t.w0 - r.w !== spent || r.again !== null) throw Error("state " + JSON.stringify({ r, t }));
  const want = t.ids.map((id, i) => 4 - (t.favs.includes(t.hates[i]) ? 1 : 0));
  if (r.b1.some((b, i) => b - t.b0[i] !== want[i])) throw Error("bond " + JSON.stringify({ b0: t.b0, b1: r.b1, want }));
  if (r.note.some((v, i) => v !== t.favsById[i])) throw Error("note " + JSON.stringify(r.note));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
