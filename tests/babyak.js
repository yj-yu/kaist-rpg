// 밥약: 요청, 맛 맞는 식당 +2, 이야기 맞으면 +1, 사이 오름, 돈, 사흘 뒤 커피약, 휴대폰 앱 배지
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.babyak.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&babyakany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.babyak && KRPG.wallet && KRPG.bag, null, { timeout: 90000 });
  const a = await page.evaluate(() => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); const r = KRPG.babyak.request("minjae"); KRPG.babyak.open(); return { r: !!r, b0: KRPG.wallet.balance(), c0: KRPG.bag.state.inv.coffee || 0, twice: KRPG.babyak.request("seoa") }; });
  if (!a.r || a.twice !== null) throw Error("request " + JSON.stringify(a));
  await page.evaluate(() => document.querySelector('#babyak button[data-place="meat"]').click());
  await page.screenshot({ path: `${out}/babyak.png` });
  let got = null; await page.exposeFunction("bkEv", e => { got = e; });
  await page.evaluate(() => { KRPG.on("babyak", e => window.bkEv(e)); document.querySelector('#babyak button[data-k="sport"]').click(); });
  await page.waitForTimeout(300);
  if (!got || got.score !== 3 || got.lv !== 1 || got.place !== "meat") throw Error("event " + JSON.stringify(got));
  const b = await page.evaluate(() => ({ b1: KRPG.wallet.balance(), req: KRPG.babyak.state.req }));
  if (a.b0 - b.b1 !== 15000 || b.req) throw Error("pay " + JSON.stringify({ a, b }));
  // 학식에 안 맞는 이야기 → 0점, 사이 그대로
  const c = await page.evaluate(() => { KRPG.babyak.request("harin"); KRPG.babyak.treat("cafeteria"); const k = KRPG.babyak.state.cur.topics.find(x => x !== "career"); return KRPG.babyak.talk(k); });
  if (c.score !== 0 || c.lv !== 0) throw Error("plain " + JSON.stringify(c));
  await page.evaluate(() => KRPG.clock.advance(1440 * 3));
  await page.waitForFunction(() => KRPG.babyak.state.coffee.length === 0, null, { timeout: 60000, polling: 300 });
  const z = await page.evaluate(() => KRPG.bag.state.inv.coffee || 0);
  if (z !== a.c0 + 2) throw Error("coffee " + z);
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
