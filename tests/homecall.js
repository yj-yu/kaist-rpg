// 집 전화: 그 주 한 일이 주제로 나옴, 세 물음, 라면이면 이틀 뒤 반찬 택배, 한 주 한 번
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.homecall.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&homecallany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.homeCall && KRPG.bag, null, { timeout: 90000 });
  const a = await page.evaluate(() => {
    document.querySelectorAll("dialog[open]").forEach(d => d.close());
    KRPG.emit("busRide", { from: "a", to: "b", mode: "bus" }); KRPG.emit("busRide", { from: "b", to: "a", mode: "subway" }); KRPG.emit("busRide", { mode: "taxi" });
    KRPG.emit("chores", { score: 4, fair: true });
    document.querySelectorAll("dialog[open]").forEach(d => d.close());
    const t = KRPG.homeCall.topics(), c = KRPG.homeCall.ring(); KRPG.homeCall.open();
    return { t, did: { ...KRPG.homeCall.state.did }, rang: !!c, live: KRPG.homeCall.live() };
  });
  if (a.t[0] !== "transit" || !a.t.includes("chores") || a.did.transit !== 2 || !a.rang || !a.live) throw Error("start " + JSON.stringify(a));
  await page.evaluate(() => document.querySelector('#homecall button[data-k="ramen"]').click());
  await page.evaluate(() => document.querySelector('#homecall button[data-k="transit"]').click());
  await page.screenshot({ path: `${out}/homecall.png` });
  let got = null; await page.exposeFunction("hcEv", e => { got = e; });
  await page.evaluate(() => { KRPG.on("homeCall", e => window.hcEv(e)); document.querySelector('#homecall button[data-k="you"]').click(); });
  await page.waitForFunction(() => !KRPG.homeCall.live(), null, { timeout: 10000 });
  await page.waitForTimeout(300);
  if (!got || got.topic !== "transit" || !got.ramen || !got.askBack) throw Error("event " + JSON.stringify(got));
  const again = await page.evaluate(() => KRPG.homeCall.ring());
  if (again !== null) throw Error("rang twice");
  const n0 = await page.evaluate(() => KRPG.bag.state.inv.mom_banchan || 0);
  await page.evaluate(() => KRPG.clock.advance(1440 * 2));
  await page.waitForFunction(() => KRPG.homeCall.state.parcel === -1, null, { timeout: 60000, polling: 300 });
  const n1 = await page.evaluate(() => KRPG.bag.state.inv.mom_banchan || 0);
  if (!(n1 >= n0 + 2)) throw Error("parcel " + n0 + " " + n1);
  const nx = await page.evaluate(() => { KRPG.clock.advance(1440 * 7); return { t: KRPG.homeCall.topics(), r: !!KRPG.homeCall.ring() }; });
  if (nx.t.length || !nx.r) throw Error("next week " + JSON.stringify(nx));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
