// 산타 봉사: 편지 받기, 선물 고르기(예산 넘으면 내 지갑), 계산, 24일 나눠 주기 점수와 칭호
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.santa.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&santaany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.santa && KRPG.wallet && KRPG.titles && KRPG.clock?.calendar, null, { timeout: 90000 });
  let evs = []; await page.exposeFunction("snEv", e => { evs.push(e); });
  await page.evaluate(() => KRPG.on("santa", e => window.snEv(e)));
  const a = await page.evaluate(() => {
    document.querySelectorAll("dialog[open]").forEach(d => d.close());
    KRPG.emit("busRide", { from: "kaist", to: "yongjeon-gayang", mode: "bus" });
    KRPG.santa.open(); const t = document.querySelector("#santa").innerText;
    // 딱 맞는 선물 다 고르기(4만 4천 원)
    KRPG.santa.KIDS.forEach((k, i) => document.querySelector(`#santa button[data-kid="${i}"][data-gift="${k[3]}"]`).click());
    const t2 = document.querySelector("#santa").innerText;
    KRPG.wallet.earn(20000, "t"); const b0 = KRPG.wallet.balance();
    document.querySelector("#santa [data-buy]").click();
    return { t, t2, paid: b0 - KRPG.wallet.balance(), st: JSON.parse(JSON.stringify(KRPG.santa.state)) };
  });
  await page.screenshot({ path: `${out}/santa.png` });
  if (!/몽당연필/.test(a.t) || !/44,000원/.test(a.t2) || a.paid !== 4000 || a.st.step !== "deliver" || a.st.own !== 4000) throw Error("shop " + JSON.stringify(a).slice(0, 600));
  const b = await page.evaluate(() => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.santa.deliverView(); return { t: document.querySelector("#santa").innerText, st: KRPG.santa.state, ti: KRPG.titles.count("santaPerfect") }; });
  if (b.st.score !== 10 || b.st.step !== "done" || !/이름은 산타야/.test(b.t) || b.ti !== 1) throw Error("deliver " + JSON.stringify(b).slice(0, 600));
  await page.waitForTimeout(300);
  if (!["letters", "buy", "deliver"].every(s => evs.some(e => e.step === s))) throw Error("evs " + JSON.stringify(evs));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
