// 다음 역은?: 지하철 탈 때만 친구, 다섯 문제 실제 역 순서, 다 맞히면 정 +2, 외운 역, 같은 날 다시 안 뜸
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.stationquiz.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&busbuddy=0&busfriend=0&cellist=0&stationquizany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.stationQuiz && KRPG.subway?.LINE && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const a = await page.evaluate(() => {
    KRPG.closeCard?.(); document.querySelectorAll("dialog[open]").forEach(d => d.close());
    const s = KRPG.specials.list()[0]; KRPG.specials.state.met[s.id] = 1; while (KRPG.bonds.level(s.id) < 1) KRPG.bonds.add(s.id, 3, "t");
    KRPG.emit("busRide", { from: "kaist", to: "noeun", mode: "bus" }); const bus = !!KRPG.stationQuiz.state.offer;
    KRPG.emit("busRide", { from: "kaist", to: "noeun", mode: "subway" }); document.querySelectorAll("dialog[open]").forEach(d => d.close());
    const qs = []; for (let k = 0; k < 5; k++) qs.push(KRPG.stationQuiz.question(k));
    KRPG.stationQuiz.open(); return { bus, id: s.id, offer: KRPG.stationQuiz.state.offer, qs, s0: KRPG.bonds.score(s.id) };
  });
  if (a.bus || a.offer?.id !== a.id) throw Error("offer " + JSON.stringify(a));
  for (const q of a.qs) if (Math.abs(q.ans - q.i) !== 1 || q.opts.length !== 3 || !q.opts.includes(q.ans) || (q.up ? q.ans !== q.i + 1 : q.ans !== q.i - 1)) throw Error("q " + JSON.stringify(q));
  await page.click("#stationquiz-start");
  for (const q of a.qs) await page.evaluate(j => document.querySelector(`#stationquiz button[data-st="${j}"]`).click(), q.ans);
  await page.waitForSelector("#stationquiz-say");
  await page.screenshot({ path: `${out}/stationquiz.png` });
  const r = await page.evaluate(id => { const st = JSON.parse(JSON.stringify(KRPG.stationQuiz.state)); KRPG.emit("busRide", { from: "noeun", to: "dunsan-tanbang", mode: "subway" }); return { st, s1: KRPG.bonds.score(id), again: KRPG.stationQuiz.state.offer, learned: KRPG.stationQuiz.learned() }; }, a.id);
  if (r.st.best !== 5 || r.st.n !== 1 || r.again || !(r.s1 >= a.s0 + 2) || r.learned < 3) throw Error("end " + JSON.stringify({ r, s0: a.s0 }));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
