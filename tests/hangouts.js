// 약속 잡기: 단짝과 시내 약속, 버스로 도착하면 우정과 XP, 늦으면 바람맞힘
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error") errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); ["kaist.bonds.v1", "kaist.hangouts.v1"].forEach(k => localStorage.removeItem(k)); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.hangouts && KRPG.bonds && KRPG.specials?.state && KRPG.clock, null, { timeout: 90000 });
  await page.evaluate(() => Promise.all([KRPG.bonds.load(), KRPG.transit?.load?.(true)]));
  await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); });
  // 단짝 전에는 안내만
  await page.evaluate(() => KRPG.specials.open("grad7"));
  await page.waitForSelector("#specials #hangout-row");
  if (await page.$("#specials #hangout-row button[data-hang]")) throw Error("buttons before close friend");
  await page.evaluate(() => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.emit("bond", { id: "grad7", n: 60 }); });
  if (await page.evaluate(() => KRPG.bonds.level("grad7")) < 2) throw Error("level");
  await page.evaluate(() => KRPG.specials.open("grad7"));
  await page.waitForSelector("#specials #hangout-row button[data-hang]");
  await page.screenshot({ path: `${out}/hangouts-row.png` });
  const to = await page.$eval("#specials #hangout-row button[data-hang]", b => b.dataset.hang);
  await page.click("#specials #hangout-row button[data-hang]");
  const cur = await page.evaluate(() => KRPG.hangouts.cur());
  if (!cur || cur.to !== to) throw Error("plan " + JSON.stringify(cur));
  await page.evaluate(() => document.querySelectorAll("dialog[open]").forEach(d => d.close()));
  const goal = await page.evaluate(() => KRPG.goalHooks.map(f => { try { return f(); } catch (e) { return null; } }).some(r => r && r.ic === "📅"));
  if (!goal) throw Error("goal row");
  // 일찍 도착하면 기다림
  await page.evaluate(t => KRPG.emit("busRide", { from: "kaist", to: t }), to);
  if (!await page.evaluate(() => KRPG.hangouts.cur())) throw Error("early should wait");
  const s0 = await page.evaluate(() => KRPG.bonds.score("grad7")), x0 = await page.evaluate(() => KRPG.rpg.state.xp);
  await page.evaluate(() => KRPG.clock.advance(40));
  await page.evaluate(t => KRPG.emit("busRide", { from: "kaist", to: t }), to);
  if (await page.evaluate(() => KRPG.hangouts.cur())) throw Error("not done");
  const s1 = await page.evaluate(() => KRPG.bonds.score("grad7")), x1 = await page.evaluate(() => KRPG.rpg.state.xp);
  if (s1 - s0 < 15 || x1 - x0 < 60) throw Error("reward " + [s0, s1, x0, x1]);
  if (await page.evaluate(() => KRPG.hangouts.state.met) !== 1) throw Error("met");
  // 바람맞히기: 다른 단짝과 약속 뒤 시간 넘김
  await page.evaluate(() => { KRPG.specials.open("safety"); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.emit("bond", { id: "safety", n: 60 }); });
  const t2 = await page.evaluate(() => KRPG.hangouts.options("safety")[0]?.id);
  if (!await page.evaluate(t => KRPG.hangouts.plan("safety", t), t2)) throw Error("plan2");
  const b0 = await page.evaluate(() => KRPG.bonds.score("safety"));
  await page.evaluate(() => KRPG.clock.advance(130));
  await page.evaluate(() => KRPG.hangouts.check(null));
  if (await page.evaluate(() => KRPG.hangouts.cur())) throw Error("stood-up not cleared");
  const b1 = await page.evaluate(() => KRPG.bonds.score("safety"));
  if (b0 - b1 !== 5) throw Error("stood-up " + [b0, b1]);
  if (!await page.evaluate(() => KRPG.journal.rows().some(r => r[0] === "📅"))) throw Error("journal");
  if (errs.length) throw Error("errors: " + errs.join(" | "));
};
