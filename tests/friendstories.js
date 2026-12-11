// 절친 이야기: 우정이 절친 단계에 닿으면 속 이야기 장면과 기념품, 한 번만
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); ["kaist.friendstories.v1", "kaist.bonds.v1"].forEach(k => localStorage.removeItem(k)); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.friendStories && KRPG.bonds && KRPG.specials?.state, null, { timeout: 90000 });
  await page.evaluate(() => KRPG.bonds.load?.());
  await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.specials.open("busker"); document.querySelectorAll("dialog[open]").forEach(d => d.close()); });
  await page.evaluate(() => KRPG.bonds.add("busker", 80, "test"));
  await page.waitForSelector("#friendstory[open] .say", { timeout: 15000 }).catch(async () => { await page.evaluate(() => document.querySelectorAll("dialog[open]").forEach(d => d.close())); await page.waitForSelector("#friendstory[open] .say", { timeout: 8000 }); });
  await page.screenshot({ path: out + "/friendstory.png" });
  const t = await page.textContent("#friendstory");
  if (!/세 번째 계단/.test(t)) throw Error("story " + t.slice(0, 120));
  if (JSON.stringify(await page.evaluate(() => KRPG.friendStories.seen())) !== '["busker"]') throw Error("seen");
  await page.evaluate(() => document.querySelectorAll("dialog[open]").forEach(d => d.close()));
  if (await page.evaluate(() => KRPG.friendStories.show("busker"))) throw Error("twice");
  await page.evaluate(() => KRPG.friendStories.open());
  if (!/손글씨 악보/.test(await page.textContent("#friendstory"))) throw Error("keepsake list");
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
