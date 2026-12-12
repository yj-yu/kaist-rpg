// 인물이 같이 한 일을 기억: 팀 프로젝트 조원이 대화창 한마디에서 학점 이야기
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.teamproj.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&giftback=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.teamProj && KRPG.specials && KRPG.specials.ready && KRPG.remarkHooks, null, { timeout: 90000 });
  await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.specials.state.met.ta = 1; KRPG.teamProj.state.last = { mates: ["ta", "oracle"], grade: "A+", day: KRPG.clock.day }; KRPG.specials.open("ta"); });
  await page.waitForFunction(() => /A\+/.test(document.querySelector("#specials")?.innerText || ""), null, { timeout: 5000 });
  await page.screenshot({ path: `${out}/remarks.png` });
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
