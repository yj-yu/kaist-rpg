// 방 청소: 기숙사 카드 단추, 넷 다 고르기 전엔 못 냄, 고르게+좋아하는 일이면 점수 4, 룸메 신뢰 오름, 한 주 한 번
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.chores.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&moving=0&invites=0&nightorder=0&dormlaundry=0&summernight=0&windowplant=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.chores && KRPG.roommate && KRPG.buildings?.length, null, { timeout: 90000 });
  const f = await page.evaluate(() => {
    KRPG.closeCard?.(); document.querySelectorAll("dialog[open]").forEach(d => d.close());
    const B = KRPG.buildings.find(x => x.b?.k === "dorm"); KRPG.openCard(B, {}); KRPG.emit("visit", { B });
    return { btn: !!document.querySelector("#chores-card button"), t0: KRPG.roommate.state.trust || 0 };
  });
  if (!f.btn) throw Error("no dorm button");
  await page.evaluate(() => document.querySelector("#chores-card button").click());
  const pick = { floor: "me", trash: "me", window: "rm", fridge: "rm" };
  for (const [k, w] of Object.entries(pick)) {
    const dis = await page.evaluate(() => document.querySelector("#chores-go").disabled);
    if (!dis) throw Error("go enabled early");
    await page.evaluate(([k, w]) => document.querySelector(`#chores button[data-job="${k}"][data-who="${w}"]`).click(), [k, w]);
  }
  await page.evaluate(() => document.querySelector("#chores-go").click());
  await page.waitForSelector("#chores-say");
  await page.screenshot({ path: `${out}/chores.png` });
  const r = await page.evaluate(() => ({ st: { ...KRPG.chores.state }, t1: KRPG.roommate.state.trust, again: KRPG.chores.assign({ floor: "me", trash: "me", window: "me", fridge: "me" }), saved: JSON.parse(localStorage.getItem("kaist.roommate.v1") || "{}").trust }));
  if (r.st.best !== 4 || r.t1 !== f.t0 + 4 || r.again !== null || r.saved !== r.t1) throw Error("end " + JSON.stringify({ r, f }));
  // 다음 주: 분리수거 맡기고 셋 몰기 = 0 + (-2) + 1 + 1 - 3 = -3 → 신뢰 그대로
  const b = await page.evaluate(() => { KRPG.clock.advance(1440 * 7); const t = KRPG.roommate.state.trust; const x = KRPG.chores.assign({ floor: "me", trash: "rm", window: "rm", fridge: "rm" }); return { x, t, t2: KRPG.roommate.state.trust }; });
  if (b.x.score !== -3 || b.t2 !== b.t) throw Error("unfair " + JSON.stringify(b));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
