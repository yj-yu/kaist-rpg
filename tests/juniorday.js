// 후배의 날: 밥약 3단계 → 초대, 건물 다섯 모두 있음, 카드 단추, 꼭 맞는 선택, 은호 반찬 나눔
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.juniorday.v1"); localStorage.setItem("kaist.babyak.v1", JSON.stringify({ lv: { minjae: 2 }, next: 999 })); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&babyakany=1&juniordayany=1&gymroutine=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.juniorDay && KRPG.babyak && KRPG.buildings?.length && KRPG.bag, null, { timeout: 90000 });
  const a = await page.evaluate(() => {
    const has = Object.fromEntries(Object.entries(KRPG.juniorDay.EVENTS).map(([id, E]) => [id, KRPG.buildings.some(B => E[0](B))]));
    KRPG.babyak.request("minjae"); KRPG.babyak.treat("meat"); const r = KRPG.babyak.talk("sport");
    return { has, r };
  });
  if (Object.values(a.has).some(v => !v) || a.r.lv !== 3) throw Error("setup " + JSON.stringify(a));
  await page.waitForFunction(() => KRPG.juniorDay.state.plan.minjae != null, null, { timeout: 15000 });
  const pl = await page.evaluate(() => [0, 1, 2, 3, 4, 5, 6].flatMap(k => KRPG.planner.day(k).map(x => x.t)).filter(t => /풋살|futsal/i.test(t)));
  if (pl.length !== 1) throw Error("planner " + JSON.stringify(pl));
  const f = await page.evaluate(() => {
    KRPG.closeCard?.(); document.querySelectorAll("dialog[open]").forEach(d => d.close());
    const B = KRPG.buildings.find(x => x.b?.d === "N3"); KRPG.openCard(B, {}); KRPG.emit("visit", { B });
    const none = (() => { const D = KRPG.buildings.find(x => x.b?.k === "dorm"); return D; })();
    return { btn: !!document.querySelector("#juniorday-card button") };
  });
  if (!f.btn) throw Error("no card button");
  await page.evaluate(() => document.querySelector("#juniorday-card button").click());
  await page.screenshot({ path: `${out}/juniorday.png` });
  let got = []; await page.exposeFunction("jdEv", e => { got.push(e); });
  await page.evaluate(() => { KRPG.on("juniorDay", e => window.jdEv(e)); document.querySelector('#juniorday button[data-k="snack"]').click(); });
  await page.waitForTimeout(300);
  if (!got[0] || got[0].id !== "minjae" || !got[0].best) throw Error("minjae " + JSON.stringify(got));
  const again = await page.evaluate(() => KRPG.juniorDay.choose("minjae", "photo"));
  if (again !== null) throw Error("twice");
  // 은호: 반찬 없으면 단추 없음, 있으면 나눠 먹고 하나 줄어듦
  const e = await page.evaluate(() => {
    KRPG.juniorDay.invite("eunho"); document.querySelectorAll("dialog[open]").forEach(d => d.close());
    KRPG.bag.state.inv.mom_banchan = 0; KRPG.juniorDay.open("eunho"); const no = !document.querySelector('#juniorday button[data-k="banchan"]');
    KRPG.bag.state.inv.mom_banchan = 2; KRPG.juniorDay.open("eunho"); document.querySelector('#juniorday button[data-k="banchan"]').click();
    return { no, left: KRPG.bag.state.inv.mom_banchan, say: document.querySelector("#juniorday-say")?.textContent || "" };
  });
  if (!e.no || e.left !== 1 || !e.say) throw Error("eunho " + JSON.stringify(e));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
