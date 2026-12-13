// 시내 놀거리 앱: 휴대폰에서 열기, 활동 목록, 가까운 동네는 열기 단추로 그 창
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.cityHub && KRPG.phone && KRPG.transit && KRPG.player, null, { timeout: 90000 });
  await page.evaluate(async () => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.clock.setTime(19, 0); await KRPG.transit.ride("__none__").catch(() => null); });
  await page.waitForFunction(() => KRPG.transit.places().length, null, { timeout: 30000 });
  await page.evaluate(() => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); const q = KRPG.transit.places().find(p => p.id === "yuseong-center"); KRPG.player.pos.x = q.x + 5; KRPG.player.pos.z = q.z; KRPG.cityHub.open(); });
  await page.waitForFunction(() => document.querySelector('#cityhub [data-out="karaoke"] button'), null, { timeout: 5000 });
  await page.screenshot({ path: `${out}/cityhub.png` });
  const r = await page.evaluate(() => ({ first: document.querySelector("#cityhub [data-out]").dataset.out, firstNear: KRPG.cityHub.list().find(x => x.id === document.querySelector("#cityhub [data-out]").dataset.out)?.near, n: document.querySelectorAll("#cityhub [data-out]").length, list: KRPG.cityHub.list() }));
  if (r.n < 6 || !r.firstNear || !r.list.find(x => x.id === "karaoke" && x.open && x.near)) throw Error("list " + JSON.stringify(r));
  // 거르기: 지금 할 수 있는 것만, 동네 고르기
  await page.click('#cityhub button[data-only="open"]');
  const fo = await page.evaluate(() => { const ids = [...document.querySelectorAll("#cityhub [data-out]")].map(x => x.dataset.out), L = KRPG.cityHub.list(); return { ids, bad: ids.filter(id => { const x = L.find(y => y.id === id); return !x || !x.open || x.done; }) }; });
  if (!fo.ids.length || fo.bad.length || !fo.ids.includes("karaoke")) throw Error("open filter " + JSON.stringify(fo));
  await page.selectOption("#cityhub-hood", "yuseong-center");
  const fh = await page.evaluate(() => [...document.querySelectorAll("#cityhub [data-out]")].map(x => x.dataset.out).filter(id => KRPG.cityHub.list().find(y => y.id === id)?.place !== "yuseong-center"));
  if (fh.length) throw Error("hood filter " + JSON.stringify(fh));
  await page.screenshot({ path: `${out}/cityhub-filter.png` });
  await page.evaluate(() => document.querySelector('#cityhub [data-out="karaoke"] button').click());
  await page.waitForFunction(() => document.querySelector("#karaoke[open]"), null, { timeout: 5000 });
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, first: r.first };
};
