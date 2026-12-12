// 새해 해돋이: 친구 소원 맞히기, 다짐 고르기, 다짐 이벤트 세기와 기한, 수첩
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.newyear.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&nyany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.newYear && KRPG.specials && KRPG.specials.ready && KRPG.bonds && KRPG.bag && KRPG.bag.ITEMS, null, { timeout: 90000 });
  const b0 = await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); for (const id of ["ta", "freshman"]) { KRPG.specials.state.met[id] = 1; for (let i = 0; i < 6 && KRPG.bonds.level(id) < 1; i++) KRPG.bonds.add(id, 5); } KRPG.newYear.open(); return { ta: KRPG.bonds.score("ta"), fr: KRPG.bonds.score("freshman"), fav: KRPG.newYear.favWish("ta") }; });
  await page.waitForFunction(() => document.querySelector('#newyear button[data-mate="ta"]'), null, { timeout: 5000 });
  await page.evaluate(() => document.querySelector('#newyear button[data-mate="ta"]').click());
  await page.evaluate(() => document.querySelector('#newyear button[data-mate="freshman"]').click());
  // ta는 바라던 소원, freshman은 다른 소원
  await page.evaluate(f => { document.querySelector(`#newyear button[data-wish="ta:${f}"]`).click(); }, b0.fav);
  await page.evaluate(() => { const f = KRPG.newYear.favWish("freshman"); document.querySelector(`#newyear button[data-wish="freshman:${(f + 1) % 3}"]`).click(); });
  await page.screenshot({ path: `${out}/newyear-pick.png` });
  await page.evaluate(() => document.querySelector("#ny-go").click());
  await page.waitForFunction(() => document.getElementById("ny-sun") && document.querySelector('#newyear button[data-res="cook"]'), null, { timeout: 5000 });
  const a = await page.evaluate(() => ({ ta: KRPG.bonds.score("ta"), fr: KRPG.bonds.score("freshman"), y: KRPG.newYear.state.years, again: KRPG.newYear.sunrise([]) }));
  if (a.ta - b0.ta !== 4 || a.fr - b0.fr !== 2 || a.again !== null) throw Error("sun " + JSON.stringify(a) + JSON.stringify(b0));
  await page.evaluate(() => document.querySelector('#newyear button[data-res="cook"]').click());
  await page.screenshot({ path: `${out}/newyear-res.png` });
  // 요리 다섯 번이면 지킴(다른 다짐 이벤트는 안 셈)
  const r = await page.evaluate(() => { const N = KRPG.newYear; KRPG.emit("skate", {}); for (let i = 0; i < 4; i++) KRPG.emit("cook", { dish: "mystery" }); const mid = N.state.res && N.state.res.n; KRPG.emit("cook", { dish: "mystery" }); return { mid, res: N.state.res, kept: N.state.kept, note: KRPG.bag.state.inv.resolution_note, again: N.resolve("run") }; });
  if (r.mid !== 4 || r.res || r.kept !== 1 || r.note !== 1 || r.again) throw Error("res " + JSON.stringify(r));
  // 기한 넘기면 실패로 끝
  const f = await page.evaluate(() => { const N = KRPG.newYear, y = String(KRPG.clock.calendar.year); delete N.state.years[y].res; N.resolve("run"); N.state.res.until = KRPG.clock.day - 1; let ev = null; KRPG.on("resolution", e => ev = e); KRPG.emit("runDone", {}); return { ev, res: N.state.res, kept: N.state.kept }; });
  if (!f.ev || f.ev.done || f.res || f.kept !== 1) throw Error("late " + JSON.stringify(f));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
