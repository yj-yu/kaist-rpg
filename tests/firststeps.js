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
  if (r.btn !== false) throw Error("button should stay for second steps");
  // 두 번째 걸음
  await page.evaluate(() => KRPG.firststeps.open());
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${out}/firststeps-2.png` });
  const r2 = await page.evaluate(() => { document.getElementById("firststeps").close(); for (const ev of ["lecture", "busk", "rallyStamp", "chosung"]) KRPG.emit(ev, {}); KRPG.emit("sitcomEnd", { fresh: true }); return { s: KRPG.firststeps.state, btn: document.getElementById("hx-firststeps")?.hidden }; });
  if (!r2.s.finished2 || r2.btn !== false) throw Error("second steps " + JSON.stringify(r2));
  // 세 번째 걸음: 대학 생활
  const r3 = await page.evaluate(() => { for (const ev of ["textReply", "clubJoin", "busRide", "sleep"]) KRPG.emit(ev, {}); const a = KRPG.firststeps.state.finished3; KRPG.emit("exam", { kind: "mock", grade: "B" }); return { a, s: KRPG.firststeps.state, btn: document.getElementById("hx-firststeps")?.hidden }; });
  if (r3.a || !r3.s.finished3 || r3.btn === true) throw Error("third steps " + JSON.stringify(r3));
  // 네 번째 걸음: 캠퍼스의 낮과 밤
  const r4 = await page.evaluate(() => { for (const ev of ["cook", "plantWater", "runDone", "patrol"]) KRPG.emit(ev, {}); const a = KRPG.firststeps.state.finished4; KRPG.emit("advice", { id: "ta", style: "ear", ok: true }); return { a, s: KRPG.firststeps.state, btn: document.getElementById("hx-firststeps")?.hidden }; });
  if (r4.a || !r4.s.finished4 || r4.btn === true) throw Error("fourth steps " + JSON.stringify(r4));
  // 다섯 번째 걸음: 대전 나들이
  const r5 = await page.evaluate(() => { for (const ev of ["karaoke", "bakery", "hike", "filmStep"]) KRPG.emit(ev, {}); const a = KRPG.firststeps.state.finished5; KRPG.emit("busDriver", { ch: 0, pick: 0 }); return { a, s: KRPG.firststeps.state, btn: document.getElementById("hx-firststeps")?.hidden }; });
  if (r5.a || !r5.s.finished5 || r5.btn === true) throw Error("fifth steps " + JSON.stringify(r5));
  const t6 = await page.evaluate(() => { KRPG.firststeps.open(); const t = document.getElementById("firststeps-title").textContent; document.getElementById("firststeps").close(); return t; });
  if (!/여섯|Sixth/.test(t6)) throw Error("sixth title " + t6);
  const r6 = await page.evaluate(() => { for (const ev of ["omok", "kimjang", "brush", "bookshopStep"]) KRPG.emit(ev, {}); const a = KRPG.firststeps.state.finished6; KRPG.emit("bagGift", { id: "ta", item: "x" }); return { a, s: KRPG.firststeps.state, btn: document.getElementById("hx-firststeps")?.hidden }; });
  if (r6.a || !r6.s.finished6 || r6.btn === true) throw Error("sixth steps " + JSON.stringify(r6));
  const r7 = await page.evaluate(() => { for (const ev of ["taste", "barefoot", "movie", "observatory"]) KRPG.emit(ev, {}); const a = KRPG.firststeps.state.finished7; KRPG.emit("pottery", {}); return { a, s: KRPG.firststeps.state, btn: document.getElementById("hx-firststeps")?.hidden }; });
  if (r7.a || !r7.s.finished7 || r7.btn === false) throw Error("seventh steps " + JSON.stringify(r7));
  if (errs.length) throw Error("errors: " + errs.join(" | "));
};
