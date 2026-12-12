// 인물 문자: 만난 인물이 문자를 보내고, 답장하면 우정이 오르고, 부탁은 활동 한 번으로 끝난다
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); ["kaist.texts.v1", "kaist.bonds.v1", "kaist.specials.v1"].forEach(k => localStorage.removeItem(k)); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.texts && KRPG.specials?.state && KRPG.bonds, null, { timeout: 90000 });
  await page.evaluate(() => KRPG.bonds.load?.());
  await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); });
  await page.evaluate(() => { KRPG.specials.open("oracle"); document.querySelectorAll("dialog[open]").forEach(d => d.close()); });
  await page.waitForFunction(() => KRPG.texts.send("oracle", "chat", 3), null, { timeout: 10000 });
  if (await page.evaluate(() => KRPG.texts.unread()) !== 1) throw Error("unread");
  if (!await page.evaluate(() => KRPG.goalHooks.map(f => { try { return f(); } catch (e) { return null; } }).some(r => r && r.ic === "📩"))) throw Error("goal");
  const b0 = await page.evaluate(() => KRPG.bonds.score("oracle"));
  await page.evaluate(() => KRPG.texts.open());
  await page.waitForSelector("#texts[open] button.r");
  await page.screenshot({ path: out + "/texts.png" });
  await page.click("#texts button.r >> nth=0");
  const b1 = await page.evaluate(() => KRPG.bonds.score("oracle"));
  if (b1 - b0 !== 6) throw Error("bond " + b0 + " " + b1);
  if (!await page.$("#texts .me")) throw Error("reply shown");
  // 부탁: 낚시
  await page.evaluate(() => { const n = KRPG.texts.state.box.length; KRPG.texts.send("oracle", "ask", 0); KRPG.texts.reply(0, 0); });
  if (await page.evaluate(() => KRPG.texts.state.ask?.need) !== "fishCatch") throw Error("ask");
  const x0 = await page.evaluate(() => KRPG.rpg.state.xp);
  await page.evaluate(() => KRPG.emit("fishCatch", { id: "carp" }));
  const st = await page.evaluate(() => KRPG.texts.state);
  if (st.ask || st.helped !== 1) throw Error("help " + JSON.stringify(st));
  if (await page.evaluate(() => KRPG.bonds.score("oracle")) - b1 !== 12) throw Error("help bond");
  if (await page.evaluate(() => KRPG.rpg.state.xp) <= x0) throw Error("xp");
  // 영어 문구
  await page.goto(base + "index.html?gfx=low&daily=0&lang=en", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.texts && KRPG.specials?.state, null, { timeout: 90000 });
  await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.specials.open("oracle"); document.querySelectorAll("dialog[open]").forEach(d => d.close()); });
  await page.waitForFunction(() => KRPG.texts.send("oracle", "chat", 5), null, { timeout: 10000 });
  await page.evaluate(() => KRPG.texts.open());
  const txt = await page.textContent("#texts");
  if (/[가-힣]{3}/.test(txt)) throw Error("en " + txt.slice(0, 200));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
