// 동네 이웃: 버스로 노은에 내려 이웃을 만나고, 캠퍼스에서 부탁(낚시)을 마친 뒤 돌아가 보상
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); ["kaist.townfolk.v1", "kaist.wallet.v1", "kaist.transit.v1"].forEach(k => localStorage.removeItem(k)); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&busfast&daily=0", { waitUntil: "commit" });
  // 동네 목록은 캠퍼스 첫 화면에서 미리 받지 않는다(campus-transit.js). 시험에서는 직접 받는다.
  await page.waitForFunction(() => window.KRPG && KRPG.transit?.load, null, { timeout: 90000 });
  await page.evaluate(() => KRPG.transit.load(true));
  await page.waitForFunction(() => window.KRPG && KRPG.townfolk && KRPG.townfolk.list().length === 12 && KRPG.townfolk.spot("noeun") && KRPG.transit, null, { timeout: 90000 });
  await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); });
  await page.evaluate(() => { const P = KRPG.player.pos; P.x = 168.7 + 3; P.z = 540.8; });
  const r = await page.evaluate(() => KRPG.transit.ride("noeun"));
  if (!r.ok) throw Error("ride " + JSON.stringify(r));
  // 이웃 앞으로 걸어가기
  await page.evaluate(() => { const s = KRPG.townfolk.spot("noeun"), P = KRPG.player.pos; P.x = s.x + 2; P.z = s.z; });
  await page.waitForFunction(() => KRPG.townfolk.near()?.id === "noeun", null, { timeout: 10000 });
  const pr = await page.evaluate(() => KRPG.interactors.map(i => { try { return i.prompt?.(); } catch (e) { return null; } }).filter(Boolean));
  if (!pr.some(t => /이야기|Talk/.test(t))) throw Error("prompt " + pr);
  const x0 = await page.evaluate(() => KRPG.rpg.state.xp);
  await page.evaluate(() => KRPG.townfolk.talk("noeun"));
  await page.waitForSelector("#townfolk[open] .say");
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${out}/townfolk-meet.png` });
  if (await page.evaluate(() => KRPG.townfolk.state.st.noeun) !== 2) throw Error("state");
  await page.evaluate(() => document.querySelectorAll("dialog[open]").forEach(d => d.close()));
  if (!await page.evaluate(() => KRPG.goalHooks.map(f => { try { return f(); } catch (e) { return null; } }).some(r => r && r.ic === "🏘️"))) throw Error("goal");
  // 부탁: 낚시 한 번 (다른 이벤트는 세지 않음)
  await page.evaluate(() => { KRPG.emit("gig", {}); KRPG.emit("fishCatch", { id: "carp", size: 30 }); });
  if (await page.evaluate(() => KRPG.townfolk.state.prog.noeun) !== 1) throw Error("prog");
  await page.evaluate(() => KRPG.townfolk.talk("noeun"));
  const st = await page.evaluate(() => [KRPG.townfolk.state.st.noeun, KRPG.townfolk.state.heart.noeun, KRPG.rpg.state.xp]);
  if (st[0] !== 3 || st[1] !== 3 || st[2] - x0 < 100) throw Error("done " + st + " " + x0);
  // 같은 날 수다는 마음을 더 주지 않음
  await page.evaluate(() => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.townfolk.talk("noeun"); });
  if (await page.evaluate(() => KRPG.townfolk.state.heart.noeun) !== 3) throw Error("chat same day");
  await page.evaluate(() => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.townfolk.open(); });
  await page.waitForSelector("#townfolk[open] li");
  await page.screenshot({ path: `${out}/townfolk-list.png` });
  if (!await page.evaluate(() => KRPG.journal.rows().some(r => r[0] === "🏘️"))) throw Error("journal");
  if (errs.length) throw Error("errors: " + errs.join(" | "));
};
