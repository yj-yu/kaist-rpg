// 친구 창 힌트: 취향 노트 칸(전골, 목도리)이 힌트로, 모르는 칸 수, 조사(을/를)
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.friendnote.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.friendTips && KRPG.friendNote && KRPG.hotpot && KRPG.knit && KRPG.specials && KRPG.specials.ready, null, { timeout: 90000 });
  await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.specials.state.met.grad7 = 1; KRPG.friendNote.learn("grad7", "pot", "mushroom"); KRPG.friendNote.learn("grad7", "glaze", "navy"); KRPG.specials.open("grad7"); });
  await page.waitForSelector("#specials #friendtips-row", { timeout: 8000 });
  await page.screenshot({ path: `${out}/friendtips.png` });
  const txt = await page.evaluate(() => document.getElementById("friendtips-row").innerText);
  if (!/버섯을 꼭 넣기/.test(txt) || !/남색/.test(txt) || !/모르는 취향 \d+칸/.test(txt)) throw Error("tips " + txt);
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
