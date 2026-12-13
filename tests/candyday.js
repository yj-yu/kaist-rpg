// 사탕 나누는 날: 취향 맞으면 +3과 취향 노트, 아니면 +1, 지갑, 한 해 한 번, 실마리 한마디, 2/14 초콜릿 답례
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.candyday.v1"); localStorage.removeItem("kaist.friendnote.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&candyany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.candyDay && KRPG.bonds && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const a = await page.evaluate(() => {
    const ids = KRPG.specials.list().slice(0, 2).map(s => s.id); for (const id of ids) KRPG.specials.state.met[id] = 1;
    KRPG.wallet.earn(10000, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.candyDay.open();
    const f = KRPG.candyDay.fav(ids[0]), other = ["sweet", "salty", "half"].find(k => k !== KRPG.candyDay.fav(ids[1]));
    return { ids, f, other, p0: ids.map(id => KRPG.bonds.score(id)), w0: KRPG.wallet.balance() };
  });
  await page.evaluate(([id, k]) => document.querySelector(`#candyday button[data-mate="${id}"][data-kind="${k}"]`).click(), [a.ids[0], a.f]);
  await page.evaluate(([id, k]) => document.querySelector(`#candyday button[data-mate="${id}"][data-kind="${k}"]`).click(), [a.ids[1], a.other]);
  await page.screenshot({ path: `${out}/candyday.png` });
  let ev = null; await page.exposeFunction("cdEv", e => { ev = e; });
  await page.evaluate(() => { KRPG.on("candyDay", e => window.cdEv(e)); document.querySelector("#candyday-go").click(); });
  await page.waitForTimeout(200);
  const b = await page.evaluate(ids => ({ p1: ids.map(id => KRPG.bonds.score(id)), w1: KRPG.wallet.balance(), note: KRPG.friendNote.known(ids[0]).snack, again: KRPG.candyDay.give({ [ids[0]]: "sweet" }), txt: document.querySelector("#candyday-done")?.innerText }), a.ids);
  if (!ev || ev.right !== 1 || b.p1[0] - a.p0[0] !== 3 || b.p1[1] - a.p0[1] !== 1 || a.w0 - b.w1 !== 4000 || b.note !== a.f || b.again !== null || !/딱 이거/.test(b.txt)) throw Error("give " + JSON.stringify({ ev, a, b }));
  const hint = await page.evaluate(() => { const h = KRPG.remarkHooks; return typeof h.at(-1) === "function"; });
  if (!hint) throw Error("hint hook");
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
