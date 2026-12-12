// 핼러윈: 학생회관 카드 단추, 분장, 친구(짝꿍 분장 +2), 자세(심사 취향이면 1등 상품권, 아니면 사탕), 한 해 한 번
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.halloween.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&hallowany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.halloween && KRPG.specials && KRPG.specials.ready && KRPG.bonds && KRPG.buildings && KRPG.buildings.length && KRPG.wallet && KRPG.bag && KRPG.bag.ITEMS, null, { timeout: 90000 });
  const s0 = await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.specials.state.met.ta = 1; for (let i = 0; i < 6 && KRPG.bonds.level("ta") < 1; i++) KRPG.bonds.add("ta", 5); const B = KRPG.buildings.find(b => b.b.n === "장영신 학생회관"); KRPG.openCard(B, {}); KRPG.emit("visit", { B }); return { b: KRPG.bonds.score("ta"), c: KRPG.halloween.costumeOf("ta"), j: KRPG.halloween.judge(), w: KRPG.wallet.balance() }; });
  await page.waitForFunction(() => document.querySelector("#hw-card button"), null, { timeout: 10000 });
  await page.evaluate(() => document.querySelector("#hw-card button").click());
  await page.waitForFunction(() => document.querySelector('#halloween button[data-mate="ta"]'), null, { timeout: 10000 });
  await page.evaluate(s => { document.querySelector(`#halloween button[data-costume="${s.c}"]`).click(); }, s0);
  await page.evaluate(() => document.querySelector('#halloween button[data-mate="ta"]').click());
  await page.evaluate(s => document.querySelector(`#halloween button[data-pose="${s.j}"]`).click(), s0);
  await page.screenshot({ path: `${out}/halloween.png` });
  await page.evaluate(() => document.querySelector("#hw-go").click());
  await page.waitForFunction(() => document.getElementById("hw-done"), null, { timeout: 10000 });
  const r = await page.evaluate(() => ({ s: KRPG.halloween.state, b: KRPG.bonds.score("ta"), w: KRPG.wallet.balance(), again: KRPG.halloween.join("goose", [], "cute") }));
  if (r.s.wins !== 1 || r.b - s0.b !== 5 || r.w - s0.w !== 10000 || r.again) throw Error("win " + JSON.stringify(r) + JSON.stringify(s0));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
