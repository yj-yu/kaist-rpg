// 추억 상자: 가방에 들어온 약속 물건이 기록되고, 내 방에 상자 칸, 준 친구를 초대하면 +2 한 번
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); ["keepsakes", "myroom", "talkrun"].forEach(k => localStorage.removeItem("kaist." + k + ".v1")); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&talkrun=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.keepsakes && KRPG.myRoom?.__keep && KRPG.bag?.__keep && KRPG.specials?.list?.().length, null, { timeout: 90000 });
  const r = await page.evaluate(() => {
    KRPG.closeCard?.(); document.querySelectorAll("dialog[open]").forEach(d => d.close());
    KRPG.specials.state.met.jogger = 1; for (let i = 0; i < 40 && KRPG.bonds.level("jogger") < 1; i++) KRPG.bonds.add("jogger", 5);
    KRPG.bag.ITEMS.jog_lace = KRPG.bag.ITEMS.jog_lace || { ic: "👟", n: ["닳은 러닝화 끈", "A worn running-shoe lace"], price: 0, buff: 10, d: ["시험", "test"] };
    KRPG.bag.add("jog_lace", 1); KRPG.bag.add("coffee", 1);
    const cheap = Object.entries(KRPG.myRoom.ITEMS).filter(([, it]) => it[3] > 0).sort((a, b) => a[1][3] - b[1][3])[0][0];
    KRPG.myRoom.buy(cheap); if (!Object.values(KRPG.myRoom.state.on).length) KRPG.myRoom.place(cheap);
    KRPG.myRoom.open("room");
    const btn = document.querySelector('#keepsakes button[data-keep="jog_lace"]'); btn?.click();
    const out = { list: KRPG.keepsakes.list().map(x => x.item), btn: !!btn, info: document.querySelector("#keepsakes-info")?.textContent, b0: KRPG.bonds.score("jogger") };
    const v = KRPG.myRoom.invite("jogger"); out.v = !!v; out.b1 = KRPG.bonds.score("jogger"); out.seen = KRPG.keepsakes.state.seen.jogger;
    return out;
  });
  await page.screenshot({ path: `${out}/keepsakes.png` });
  if (r.list.join() !== "jog_lace" || !r.btn || !/러닝화/.test(r.info || "") || !r.v || r.b1 - r.b0 < 5 || r.seen !== 1) throw Error(JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
