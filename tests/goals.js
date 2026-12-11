// 🎯 목표판: 역할 이야기와 특수 인물 부탁의 다음 목적지가 줄로 뜨고 ▶가 지도를 연다
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error") errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.role && KRPG.specials?.ready && KRPG.refreshGoals, null, { timeout: 90000 });
  await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.role.set("ug"); KRPG.emit("roleChange", {}); });
  await page.waitForTimeout(100);
  let rows = await page.$$eval("#qn-tracker .qr .t", a => a.map(x => x.textContent));
  console.log("rows:", rows);
  if (!rows.some(t => /역할 이야기 1\/10/.test(t))) throw Error("role goal missing");
  const id = await page.evaluate(() => { for (const n of KRPG.specials.list()) if (!n.done) KRPG.specials.state.q[n.id] = 0; KRPG.emit("specialQuest", {}); return KRPG.specials.requests()[0]?.id; });
  await page.waitForTimeout(100);
  rows = await page.$$eval("#qn-tracker .qr .t", a => a.map(x => x.textContent));
  console.log("rows:", rows);
  if (!id || !rows.some(t => /부탁/.test(t))) throw Error("request goal missing " + id + " " + rows);
  await page.waitForTimeout(4000);
  await page.screenshot({ path: `${out}/goals.png` });
  await page.click("#qn-tracker .qr .go >> nth=0");
  await page.waitForTimeout(300);
  if (!await page.evaluate(() => [...document.querySelectorAll("dialog")].some(d => d.open))) throw Error("map not opened");
  if (errs.length) throw Error("errors: " + errs.join(" | "));
};
