// 야식 사다리: 밤 22시 기숙사 카드, 친구 둘, 사다리, 한 명이 냄, 밤마다 한 번
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.ladder.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.ladder && KRPG.specials && KRPG.specials.ready && KRPG.bonds && KRPG.buildings && KRPG.buildings.length, null, { timeout: 90000 });
  await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.clock.setTime(22, 0); const s = KRPG.specials.state; for (const id of ["ta", "grad7"]) { s.met[id] = 1; s.aff[id] = 5; KRPG.bonds.add(id, 30, "test"); } const B = KRPG.buildings.find(b => b.b.k === "dorm"); KRPG.player.pos.x = B.c[0]; KRPG.player.pos.z = B.c[1] + 2; KRPG.openCard(B, {}); KRPG.emit("visit", { B }); });
  await page.waitForFunction(() => document.querySelector("#ladder-open"), null, { timeout: 5000 });
  await page.evaluate(() => document.querySelector("#ladder-open").click());
  await page.waitForFunction(() => document.querySelector('#ladder button[data-mate="ta"]'), null, { timeout: 5000 });
  const b0 = await page.evaluate(() => ({ ta: KRPG.bonds.score("ta"), bal: KRPG.wallet.balance() }));
  await page.evaluate(() => { document.querySelector('#ladder button[data-mate="ta"]').click(); document.querySelector('#ladder button[data-mate="grad7"]').click(); document.querySelector("#ladder-go").click(); });
  await page.waitForFunction(() => document.querySelector("#ladder svg polyline"), null, { timeout: 5000 });
  await page.waitForTimeout(2800);
  await page.screenshot({ path: `${out}/ladder.png` });
  const st = await page.evaluate(() => ({ s: KRPG.ladder.state, ta: KRPG.bonds.score("ta"), bal: KRPG.wallet.balance(), again: KRPG.ladder.play(["ta", "grad7"]) }));
  if (st.s.n !== 1 || st.ta - b0.ta !== 2 || st.again) throw Error("state " + JSON.stringify(st));
  if ((st.s.last.loser === "me") !== (b0.bal - st.bal === 18000)) throw Error("bill " + JSON.stringify(st) + JSON.stringify(b0));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
