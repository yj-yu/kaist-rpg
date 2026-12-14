// 친구 취향 노트: 맛집, 영화, 선물에서 배우고 휴대폰 앱에서 보기
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); for (const k of ["friendnote", "tastes", "movie"]) localStorage.removeItem(`kaist.${k}.v1`); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&tasteany=1&movieany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.friendNote && KRPG.tastes && KRPG.movie && KRPG.specials && KRPG.specials.ready && KRPG.bonds && KRPG.phone, null, { timeout: 90000 });
  const r = await page.evaluate(() => {
    KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close());
    KRPG.specials.state.met.ta = 1; for (let i = 0; i < 6 && KRPG.bonds.level("ta") < 1; i++) KRPG.bonds.add("ta", 5);
    const t = KRPG.tastes.eat("duruchigi", "ta");
    const M = KRPG.movie, fav = M.favGenre("ta"), line = M.lineup().map(x => x.g), g = line.includes(fav) ? fav : line[0];
    M.watch(g, "ta", M.favSnack("ta")); M.talk(M.favTalk("ta"));
    return { t, k: KRPG.friendNote.known("ta"), fav, g, apps: KRPG.phone.apps() };
  });
  const k = r.k;
  if (k.spicy !== (r.t.liked ? true : false) || k.snack == null || k.talk == null || (r.g === r.fav) !== (k.genre === r.fav) || !r.apps.includes("fnote")) throw Error("learn " + JSON.stringify(r));
  await page.evaluate(() => KRPG.friendNote.open());
  await page.waitForFunction(() => document.querySelector('#friendnote button[data-friend="ta"]'), null, { timeout: 5000 });
  await page.evaluate(() => document.querySelector('#friendnote button[data-friend="ta"]').click());
  await page.waitForFunction(() => document.querySelector('#friendnote [data-key="spicy"]'), null, { timeout: 5000 });
  await page.screenshot({ path: `${out}/friendnote.png` });
  const txt = await page.evaluate(() => document.querySelector('#friendnote [data-key="glaze"]').textContent);
  if (!/\?$/.test(txt)) throw Error("unknown glaze shown " + txt);
  const full = await page.evaluate(() => { const F = KRPG.friendNote; let ev = 0; KRPG.on("friendNoteFull", () => ev++); for (const [k, v] of [["genre", "action"], ["glaze", "navy"], ["gift", "coffee"], ["home", "noeun"], ["wish", 1], ["fun", "yut"], ["diary", 2], ["fire", "past"], ["pot", "tofu"], ["fday", "photo"], ["carol", "merry"], ["bungeo", "red"], ["zoo", "animal"], ["height", 1], ["scent", 2]]) F.learn("ta", k, v); return { ev, s: F.state.full.ta }; });
  if (full.ev !== 1 || !full.s) throw Error("full " + JSON.stringify(full));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
