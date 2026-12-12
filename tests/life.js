// 나의 생활: HUD 기분 줄, 시간이 가면 욕구가 줄고, 밥과 잠으로 참, 기분이 XP에 곱해짐, 일기
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); ["kaist.life.v1", "kaist.wallet.v1"].forEach(k => localStorage.removeItem(k)); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&roommate=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.life && KRPG.clock && document.querySelector("#life-row"), null, { timeout: 90000 });
  await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); });
  const h0 = await page.evaluate(() => KRPG.life.need("hunger"));
  await page.evaluate(() => KRPG.clock.advance(180));
  await page.waitForFunction(h0 => h0 - KRPG.life.need("hunger") > 15, h0, { timeout: 10000 }).catch(() => {});
  const h1 = await page.evaluate(() => KRPG.life.need("hunger"));
  if (!(h0 - h1 > 15)) throw Error("decay " + [h0, h1]);
  // 식당 밥
  await page.evaluate(() => KRPG.emit("shopAction", { kind: "restaurant", act: "meal" }));
  if (!(await page.evaluate(() => KRPG.life.need("hunger")) >= Math.min(99, h1 + 40))) throw Error("meal");
  // 기분과 XP
  await page.evaluate(() => { for (const k of ["hunger", "energy", "fun", "social", "clean"]) KRPG.life.add(k, 100); });
  if (await page.evaluate(() => KRPG.life.mood()) !== 4) throw Error("mood great");
  const x0 = await page.evaluate(() => KRPG.rpg.state.xp); await page.evaluate(() => KRPG.rpg.addXP(100, "t"));
  const x1 = await page.evaluate(() => KRPG.rpg.state.xp);
  if (x1 - x0 < 110) throw Error("great xp " + (x1 - x0));
  await page.evaluate(() => { for (const k of ["hunger", "energy", "fun", "social", "clean"]) KRPG.life.add(k, -100); });
  if (await page.evaluate(() => KRPG.life.mood()) !== 0) throw Error("mood low");
  // 기숙사에서 자기
  const dorm = await page.evaluate(() => { const B = KRPG.buildings.find(B => B.b?.k === "dorm"); const p = B.p[0], dx = p[0] - B.c[0], dz = p[1] - B.c[1], l = Math.hypot(dx, dz); KRPG.player.pos.x = p[0] + dx / l * 1.5; KRPG.player.pos.z = p[1] + dz / l * 1.5; return B.b.n; });
  await page.waitForTimeout(400);
  const pr = await page.evaluate(() => KRPG.interactors.map(i => { try { return i.prompt?.(); } catch (e) { return null; } }).filter(Boolean));
  if (!pr.some(t => /자기|Sleep/.test(t))) throw Error("sleep prompt " + dorm + " " + pr);
  await page.evaluate(() => KRPG.life.sleep());
  if (!(await page.evaluate(() => KRPG.life.need("energy")) >= 20)) throw Error("sleep energy");
  await page.evaluate(() => { KRPG.closeCard?.(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); });
  await page.click("#life-row");
  await page.waitForSelector("#life[open] progress[data-need=hunger]");
  await page.screenshot({ path: `${out}/life.png` });
  if (!await page.evaluate(() => KRPG.life.state.diary.length)) throw Error("diary");
  if (errs.length) throw Error("errors: " + errs.join(" | "));
};
