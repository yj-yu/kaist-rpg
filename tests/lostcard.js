// 학생증 어디 갔지: 시내 열 번 뒤 캠퍼스 오면 잃어버림, 최근 동네 넷, 단서, 물어보기, 찾기
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.lostcard.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&lostcardany=1&busdriver=0&busbuddy=0&busfriend=0&cellist=0&stoppetition=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.lostCard && KRPG.phone, null, { timeout: 90000 });
  const a = await page.evaluate(() => {
    KRPG.closeCard?.(); document.querySelectorAll("dialog[open]").forEach(d => d.close());
    const ride = (to, mode = "bus") => KRPG.emit("busRide", { from: "kaist", to, mode });
    ["noeun", "doan-gwanjeo", "noeun", "station-market", "yuseong-center", "junggu-south", "wolpyeong-galma", "noeun", "dunsan-tanbang"].forEach(t => ride(t));
    ride("kaist"); const early = KRPG.lostCard.state.step;
    ride("doryong-sinseong", "taxi"); ride("daedeok-songchon"); ride("kaist");
    const S = KRPG.lostCard.state; return { early, step: S.step, cands: S.cands.map(c => c.id), drop: S.drop };
  });
  if (a.early !== "none" || a.step !== "lost" || a.cands.join() !== "daedeok-songchon,dunsan-tanbang,noeun,wolpyeong-galma" || !a.cands.includes(a.drop)) throw Error("lose " + JSON.stringify(a));
  await page.evaluate(() => KRPG.phone.open());
  await page.click('#phone [data-app="idcard"]');
  await page.click("#lostcard-recall");
  await page.screenshot({ path: `${out}/lostcard.png` });
  const wrong = a.cands.filter(c => c !== a.drop);
  await page.click(`#lostcard button[data-ask="${wrong[0]}"]`);
  const b = await page.evaluate(() => ({ left: KRPG.lostCard.state.left, tries: KRPG.lostCard.state.tries }));
  if (b.left.includes(wrong[0]) || b.tries !== 1) throw Error("ask " + JSON.stringify(b));
  await page.click(`#lostcard button[data-ask="${a.drop}"]`);
  const c = await page.evaluate(() => ({ step: KRPG.lostCard.state.step, say: document.querySelector("#lostcard-say")?.textContent || "", again: KRPG.lostCard.lose() }));
  if (c.step !== "done" || !/되찾|back/.test(c.say) || c.again !== null) throw Error("found " + JSON.stringify(c));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
