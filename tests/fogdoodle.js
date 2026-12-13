// 김서림 낙서: 버스 타면 김 서림, 캔버스에 그리기(잉크 모자라면 못 냄), 하루 뒤 같은 동네 버스면 답 그림, 칭호 카운트
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.fogdoodle.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&busbuddy=0&busfriend=0&fogdoodleany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.fogDoodle && KRPG.transit, null, { timeout: 90000 });
  await page.evaluate(() => { KRPG.closeCard?.(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.emit("busRide", { from: "kaist", to: "noeun", mode: "subway" }); KRPG.emit("busRide", { from: "kaist", to: "noeun", mode: "bus" }); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.fogDoodle.open(); });
  const st0 = await page.evaluate(() => ({ ...KRPG.fogDoodle.state.offer }));
  if (st0.to !== "noeun") throw Error("offer " + JSON.stringify(st0));
  const box = await page.locator("#fogdoodle-canvas").boundingBox();
  await page.mouse.move(box.x + 20, box.y + 20); await page.mouse.down();
  await page.mouse.move(box.x + 60, box.y + 20, { steps: 4 });
  const dis = await page.evaluate(() => document.querySelector("#fogdoodle-done").disabled);
  for (const [x, y] of [[200, 30], [200, 120], [40, 120], [40, 30]]) await page.mouse.move(box.x + x, box.y + y, { steps: 6 });
  await page.mouse.up();
  if (!dis) throw Error("too little ink accepted");
  await page.click("#fogdoodle-done");
  await page.waitForSelector("#fogdoodle-say");
  const a = await page.evaluate(() => ({ st: JSON.parse(JSON.stringify(KRPG.fogDoodle.state)) }));
  if (a.st.n !== 1 || a.st.offer || !/^data:image\/jpeg/.test(a.st.list[0].img)) throw Error("draw " + JSON.stringify({ ...a.st, list: a.st.list.length }));
  // 같은 날은 답 없음, 하루 뒤 같은 동네 버스면 답
  const b = await page.evaluate(() => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.emit("busRide", { from: "kaist", to: "noeun", mode: "bus" }); const same = KRPG.fogDoodle.state.replies; KRPG.clock.advance(1440); KRPG.emit("busRide", { from: "kaist", to: "noeun", mode: "bus" }); KRPG.fogDoodle.open(); return { same, st: { replies: KRPG.fogDoodle.state.replies, reply: KRPG.fogDoodle.state.list[0].reply }, thumbs: document.querySelectorAll("#fogdoodle-list img").length, tc: KRPG.titles?.state?.c?.fogReply }; });
  await page.screenshot({ path: `${out}/fogdoodle.png` });
  if (b.same !== 0 || b.st.replies !== 1 || !b.st.reply || b.thumbs !== 1) throw Error("reply " + JSON.stringify(b));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, tc: b.tc };
};
