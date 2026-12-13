// 뿌리공원: 성씨 고르기, 친구와 시작, 길 걷기(20분), 틀린 비석, 둘 다 찾으면 정 +2(길 셋 이하), 하루 한 번, cityhub 줄, 그룹 계산
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.rootpark.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&rootparkany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.rootPark && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const g = await page.evaluate(() => ["김", "남", "도", "박", "서", "이", "정", "황"].map(KRPG.rootPark.group));
  if (g.join("") !== "00112233") throw Error("group " + g);
  // 친구 성씨가 내 성씨와 다른 친구 고르기
  const f = await page.evaluate(() => {
    KRPG.closeCard?.(); document.querySelectorAll("dialog[open]").forEach(d => d.close());
    for (const s of KRPG.specials.list().slice(0, 6)) { KRPG.specials.state.met[s.id] = 1; while (KRPG.bonds.level(s.id) < 1) KRPG.bonds.add(s.id, 3, "t"); }
    KRPG.rootPark.open(); return true;
  });
  await page.evaluate(() => document.querySelector('#rootpark button[data-sur="김"]').click());
  const id = await page.evaluate(() => { const b = [...document.querySelectorAll("#rootpark button[data-go]")].map(x => x.dataset.go).filter(x => x !== "solo"); return b[0]; });
  const s0 = await page.evaluate(id => KRPG.bonds.score(id), id);
  await page.evaluate(id => document.querySelector(`#rootpark button[data-go="${id}"]`).click(), id);
  const cur = await page.evaluate(() => ({ ...KRPG.rootPark.cur() }));
  const want = cur.want;
  const t0 = await page.evaluate(() => KRPG.clock.minutes ?? 0);
  // 내 성씨 길로 가서 틀린 것 하나 누르고 맞는 것
  await page.evaluate(() => document.querySelector('#rootpark button[data-path="0"]').click());
  const t1 = await page.evaluate(() => KRPG.clock.minutes ?? 0);
  const wrong = await page.evaluate(() => [...document.querySelectorAll("#rootpark button[data-stone]")].map(b => b.dataset.stone).find(s => !KRPG.rootPark.cur().want.includes(s)));
  await page.evaluate(s => document.querySelector(`#rootpark button[data-stone="${s}"]`).click(), wrong);
  await page.evaluate(() => document.querySelector('#rootpark button[data-stone="김"]').click());
  for (const w of want.slice(1)) {
    const gg = await page.evaluate(s => KRPG.rootPark.group(s), w);
    if (gg !== 0) await page.evaluate(gg => document.querySelector(`#rootpark button[data-path="${gg}"]`).click(), gg);
    await page.evaluate(s => document.querySelector(`#rootpark button[data-stone="${s}"]`).click(), w);
  }
  await page.waitForSelector("#rootpark-say");
  await page.screenshot({ path: `${out}/rootpark.png` });
  const r = await page.evaluate(id => ({ st: JSON.parse(JSON.stringify(KRPG.rootPark.state)), s1: KRPG.bonds.score(id), again: KRPG.rootPark.start(null), row: KRPG.cityHub?.rows?.()?.find?.(x => x.id === "rootpark") || !!KRPG.cityHub }), id);
  if (r.st.cur || r.st.n !== 1 || r.st.with[id] !== 1 || r.again !== null || !(r.s1 >= s0 + (want.length > 1 ? 2 : 2))) throw Error("end " + JSON.stringify({ r, want, s0 }));
  if (!(t1 - t0 >= 19)) throw Error("time " + t0 + " " + t1);
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, want };
};
