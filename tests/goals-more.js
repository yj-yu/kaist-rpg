// 목표판: 놀이 모듈 할 일이 많으면 앞 몇 줄만 보이고 '더 보기'로 펼치고 접는다
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.refreshGoals && KRPG.goalHooks, null, { timeout: 90000 });
  await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); for (let i = 0; i < 6; i++) KRPG.goalHooks.push(() => ({ ic: "🧪", t: "테스트 할 일 " + i, m: "설명" })); KRPG.refreshGoals(); });
  await page.waitForTimeout(2500); const st = await page.$("text=시작하기"); if (st) await st.click().catch(() => {}); await page.waitForTimeout(500);
  const n = await page.$$eval("#qn-tracker .qr", r => r.length);
  const more = await page.$("[data-goals-more=more]"); if (!more) throw Error("no more row " + n);
  await page.screenshot({ path: out + "/goals-more.png" });
  await page.click("[data-goals-more=more]");
  const n2 = await page.$$eval("#qn-tracker .qr", r => r.length);
  if (!(n2 > n)) throw Error("expand " + n + " " + n2);
  if (!await page.$("[data-goals-more=less]")) throw Error("less");
  return { ok: true, n, n2 };
};
