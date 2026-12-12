// 11월 11일: 종류 고르기, 친구 여섯까지, 좋아하는 선물이면 +4, 친한 친구는 답례, 한 해에 한 번
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.sticks.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&sticksany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.sticks && KRPG.specials && KRPG.specials.ready && KRPG.bonds && KRPG.bonds.likes && KRPG.bag && KRPG.bag.ITEMS, null, { timeout: 90000 });
  await page.evaluate(() => KRPG.bonds.load && KRPG.bonds.load());
  await page.waitForTimeout(500);
  const s0 = await page.evaluate(() => {
    KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close());
    const ids = KRPG.specials.list().map(s => s.id), snack = ids.find(i => KRPG.bonds.likes(i).includes("snack")), other = ids.find(i => i !== snack && !KRPG.bonds.likes(i).includes("snack"));
    for (const id of [snack, other]) { KRPG.specials.state.met[id] = 1; for (let i = 0; i < 6 && KRPG.bonds.level(id) < 1; i++) KRPG.bonds.add(id, 5); }
    for (let i = 0; i < 12 && KRPG.bonds.level(snack) < 2; i++) KRPG.bonds.add(snack, 5);
    KRPG.sticks.open();
    return { snack, other, a: KRPG.bonds.score(snack), b: KRPG.bonds.score(other), lv: [KRPG.bonds.level(snack), KRPG.bonds.level(other)] };
  });
  if (!s0.snack || !s0.other) throw Error("ids " + JSON.stringify(s0));
  await page.waitForFunction(id => document.querySelector(`#sticks button[data-mate="${id}"]`), s0.snack, { timeout: 10000 });
  await page.evaluate(([a, b]) => { document.querySelector(`#sticks button[data-mate="${a}"]`).click(); document.querySelector(`#sticks button[data-mate="${b}"]`).click(); }, [s0.snack, s0.other]);
  await page.screenshot({ path: `${out}/sticks.png` });
  await page.evaluate(() => document.querySelector("#sticks-go").click());
  await page.waitForFunction(() => document.getElementById("sticks-done"), null, { timeout: 10000 });
  const r = await page.evaluate(([a, b]) => ({ a: KRPG.bonds.score(a), b: KRPG.bonds.score(b), back: KRPG.bag.state.inv.stick_snack, again: KRPG.sticks.give("choco", [a]), today: KRPG.sticks.today() }), [s0.snack, s0.other]);
  const backWant = (s0.lv[0] >= 2 ? 1 : 0) + (s0.lv[1] >= 2 ? 1 : 0);
  if (r.a - s0.a !== 4 || r.b - s0.b !== 2 || (r.back || 0) !== backWant || r.again || r.today) throw Error("give " + JSON.stringify(r) + JSON.stringify(s0));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
