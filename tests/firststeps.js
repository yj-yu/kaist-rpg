// 첫걸음: 다섯 걸음이 실제 행동으로 체크되고, 다 하면 보상과 단추 숨김
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error") errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.firststeps && KRPG.specials && KRPG.specials.ready, null, { timeout: 90000 });
  await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.firststeps.open(); });
  await page.screenshot({ path: `${out}/firststeps.png` });
  if (await page.evaluate(() => Object.keys(KRPG.firststeps.state.done).length) !== 0) throw Error("fresh save should have nothing done");
  const xp0 = await page.evaluate(() => KRPG.rpg.state.xp);
  await page.evaluate(() => { document.getElementById("firststeps").close(); KRPG.role.set("ug"); KRPG.emit("roleChange", { role: "ug" }); });
  await page.evaluate(() => { KRPG.daily.open(); document.getElementById("daily").close(); });
  await page.evaluate(() => { KRPG.clock.setTime(12, 0); KRPG.specials.open("oracle"); document.getElementById("specials").close(); });
  await page.evaluate(() => KRPG.emit("pedTalk", { role: "학생", text: "" }));
  await page.evaluate(() => { const c = KRPG.cluehunt.course()[0]; KRPG.closeCard(); KRPG.rpg.visit(KRPG.buildings.find(B => B.b.in && B.b.d === c)); });
  const r = await page.evaluate(() => ({ s: KRPG.firststeps.state, xp: KRPG.rpg.state.xp, btn: document.getElementById("hx-firststeps")?.hidden }));
  console.log(JSON.stringify(r));
  if (!r.s.finished || Object.keys(r.s.done).length !== 5) throw Error("not finished");
  if (r.btn === false) throw Error("button should hide");
  if (errs.length) throw Error("errors: " + errs.join(" | "));
};
