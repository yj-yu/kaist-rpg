// 친구 스토리: 함께한 일 글, 좋아요, 댓글
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.friendfeed.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.friendFeed && KRPG.specials && KRPG.specials.ready && KRPG.bonds && KRPG.phone, null, { timeout: 90000 });
  const r = await page.evaluate(() => {
    KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close());
    KRPG.specials.state.met.ta = 1; KRPG.specials.state.met.freshman = 1;
    const n0 = KRPG.friendFeed.list().length;
    KRPG.emit("homeDinner", { id: "ta", gift: null, score: 5, after: "dishes", liked: false });
    KRPG.emit("doubleBook", { a: "ta", b: "freshman", pick: "both", mood: "good" });
    const n1 = KRPG.friendFeed.list().length, s0 = KRPG.bonds.score("ta");
    KRPG.friendFeed.open();
    return { n0, n1, s0, apps: KRPG.phone.apps() };
  });
  if (r.n1 - r.n0 !== 3 || !r.apps.includes("feed")) throw Error("posts " + JSON.stringify(r));
  await page.screenshot({ path: `${out}/friendfeed.png` });
  // 맨 아래(homeDinner, ta) 글에 좋아요와 댓글
  const i = await page.evaluate(() => KRPG.friendFeed.list().find(p => p.id === "ta" && p.ic === "🍚").k);
  await page.evaluate(i => document.querySelector(`#friendfeed button[data-like="${i}"]`).click(), i);
  await page.evaluate(i => document.querySelector(`#friendfeed button[data-c="${i}:cheer"]`).click(), i);
  const s = await page.evaluate(() => ({ b: KRPG.bonds.score("ta"), p: KRPG.friendFeed.list().find(p => p.id === "ta" && p.ic === "🍚") }));
  if (s.b - r.s0 !== 3 || !s.p.liked || s.p.c !== "cheer") throw Error("like " + JSON.stringify(s) + " " + r.s0);
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
