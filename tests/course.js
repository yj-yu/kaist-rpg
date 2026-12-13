// 나들이 코스: 친구 하나, 바라는 갈래 맞는 동네 둘 + 안 맞는 하나, 순서대로 busRide, 우정 2+2+1, 택시는 안 셈, 이레에 한 번
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.course.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busfriend=0&snowbus=0&busscene=0&transitweek=0&courseany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.course && KRPG.bonds && KRPG.specials?.list?.().length, null, { timeout: 90000 });
  const t = await page.evaluate(() => {
    KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close());
    const id = KRPG.specials.list()[0].id; KRPG.specials.state.met[id] = 1; for (let i = 0; i < 40 && KRPG.bonds.level(id) < 1; i++) KRPG.bonds.add(id, 5);
    const C = KRPG.course, w = C.wants(id), T = C.TAGS, yes = Object.keys(T).filter(x => T[x].includes(w)), no = Object.keys(T).filter(x => !T[x].includes(w));
    C.open(); return { id, w, hoods: [yes[0], no[0], yes[1]], b0: KRPG.bonds.score(id) };
  });
  const click = async sel => { await page.waitForSelector(sel, { timeout: 8000 }); await page.evaluate(s => document.querySelector(s).click(), sel); };
  await click(`#course button[data-mate="${t.id}"]`);
  await click("#course-next");
  for (const x of t.hoods) await click(`#course button[data-hood="${x}"]`);
  await page.screenshot({ path: `${out}/course.png` });
  await click("#course-go");
  const r = await page.evaluate(async ([id, hs]) => {
    const C = KRPG.course, live = !!C.state.cur;
    KRPG.emit("busRide", { from: "kaist", to: hs[1], mode: "bus" }); const wrong = C.state.cur.at;
    KRPG.emit("busRide", { from: "kaist", to: hs[0], mode: "taxi" }); const taxi = C.state.cur.at;
    KRPG.emit("busRide", { from: "kaist", to: hs[0], mode: "bus" });
    KRPG.emit("busRide", { from: hs[0], to: hs[1], mode: "subway" });
    KRPG.emit("busRide", { from: hs[1], to: hs[2], mode: "bike" });
    await new Promise(r => setTimeout(r, 1200));
    return { live, wrong, taxi, s: C.state, b: KRPG.bonds.score(id), done: !!document.getElementById("course-done"), again: C.plan([id], hs) };
  }, [t.id, t.hoods]);
  if (!r.live || r.wrong !== 0 || r.taxi !== 0 || r.s.n !== 1 || r.s.cur || r.b - t.b0 !== 5 || !r.done || r.again !== null) throw Error("done " + JSON.stringify({ r, t }));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
