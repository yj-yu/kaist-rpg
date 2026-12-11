// 동아리: 가입, 모임 시각에 동방 앞 E로 참석, 활동 이벤트, 정회원 뒤 MT
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.clubs.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&busfast", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.clubs && KRPG.clock && KRPG.transit, null, { timeout: 90000 });
  if (await page.evaluate(() => KRPG.clubs.list().length)) throw Error("loaded before needed");
  await page.evaluate(() => KRPG.clubs.load());
  await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); });
  await page.evaluate(() => KRPG.clubs.open());
  await page.waitForSelector("#clubs[open] .c");
  await page.screenshot({ path: out + "/clubs.png" });
  if (!await page.evaluate(() => KRPG.clubs.join("food") && KRPG.clubs.join("board"))) throw Error("join");
  if (await page.evaluate(() => KRPG.clubs.join("band"))) throw Error("max 2");
  await page.evaluate(() => document.querySelectorAll("dialog[open]").forEach(d => d.close()));
  // 금요일 18시로 맞추고 W2 앞으로
  await page.evaluate(() => { const C = KRPG.clock; for (let i = 0; i < 8 && C.calendar.weekday !== 5; i++) C.advance(1440); C.advance(((18 * 60 + 30) - (C.minutes % 1440) + 1440) % 1440); });
  const t = await page.evaluate(() => [KRPG.clock.calendar.weekday, Math.floor(KRPG.clock.hour)]);
  if (t[0] !== 5 || t[1] !== 18) throw Error("time " + t);
  await page.evaluate(() => { const B = KRPG.buildings.find(B => B.b.d === "W2"), P = KRPG.player.pos; P.x = B.c[0]; P.z = B.c[1]; });
  await page.waitForFunction(() => KRPG.clubs.now()?.id === "food", null, { timeout: 8000 });
  const pr = await page.evaluate(() => KRPG.interactors.map(i => { try { return i.prompt?.(); } catch (e) { return null; } }).filter(Boolean));
  if (!pr.some(t => /모임 참석/.test(t))) throw Error("prompt " + pr);
  if (!await page.evaluate(() => KRPG.clubs.meet("food"))) throw Error("meet");
  if (await page.evaluate(() => KRPG.clubs.meet("food"))) throw Error("meet twice");
  // 활동 이벤트, 하루 세 번까지
  await page.evaluate(() => { for (let i = 0; i < 5; i++) KRPG.emit("regularMeal", { idx: 1 }); });
  let rep = await page.evaluate(() => KRPG.clubs.state.in.food.rep);
  if (rep !== 21) throw Error("rep " + rep);
  // 정회원 되면 MT
  await page.evaluate(() => { KRPG.clubs.state.in.food.rep = 28; });
  await page.evaluate(() => { const C = KRPG.clock; C.advance(1440); KRPG.emit("regularMeal", {}); });
  if (await page.evaluate(() => KRPG.clubs.state.in.food.rank) !== 1) throw Error("rank " + JSON.stringify(await page.evaluate(() => KRPG.clubs.state)));
  await page.evaluate(() => { window.__mt = 0; KRPG.on("clubMT", () => window.__mt++); });
  await page.evaluate(() => KRPG.emit("busRide", { from: "x", to: "station-market", mode: "bus" }));
  await page.waitForFunction(() => window.__mt === 1, null, { timeout: 5000 });
  if (await page.evaluate(() => KRPG.clubs.state.in.food.rep) < 51) throw Error("mt rep");
  await page.evaluate(() => KRPG.emit("busRide", { from: "x", to: "station-market", mode: "bus" }));
  await page.waitForTimeout(1800);
  if (await page.evaluate(() => window.__mt) !== 1) throw Error("mt twice");
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
