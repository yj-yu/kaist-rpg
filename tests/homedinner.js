// 친구네 저녁: 초대, 선물, 질문 셋, 밥 뒤 할 일, 반찬통
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.homedinner.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&dinnerany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.homeDinner && KRPG.specials && KRPG.specials.ready && KRPG.bonds && KRPG.bag, null, { timeout: 90000 });
  const b0 = await page.evaluate(() => {
    KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close());
    if (KRPG.homeDinner.invite()) throw Error("invite without close friend");
    KRPG.specials.state.met.ta = 1; for (let i = 0; i < 12 && KRPG.bonds.level("ta") < 2; i++) KRPG.bonds.add("ta", 5);
    KRPG.bag.add("milk"); KRPG.homeDinner.invite("ta"); KRPG.homeDinner.open(); return KRPG.bonds.score("ta");
  });
  await page.waitForFunction(() => document.querySelector('#homedinner button[data-item="milk"]'), null, { timeout: 5000 });
  const hub = await page.evaluate(() => { const t = KRPG.cityHub ? (KRPG.cityHub.open(), document.querySelector("dialog[open]")?.textContent || "") : "🍚"; document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.homeDinner.open(); return t; });
  if (!/🍚/.test(hub)) throw Error("cityhub row missing");
  await page.screenshot({ path: `${out}/homedinner.png` });
  await page.evaluate(() => document.querySelector('#homedinner button[data-item="milk"]').click());
  for (const a of [0, 0, 1]) await page.evaluate(a => document.querySelector(`#homedinner button[data-a="${a}"]`).click(), a);
  await page.waitForFunction(() => document.querySelector("#homedinner button[data-after]"), null, { timeout: 5000 });
  await page.evaluate(() => document.querySelector('#homedinner button[data-after="dishes"]').click());
  await page.waitForFunction(() => document.getElementById("hd-done"), null, { timeout: 5000 });
  await page.screenshot({ path: `${out}/homedinner-done.png` });
  const st = await page.evaluate(() => ({ s: KRPG.homeDinner.state, b: KRPG.bonds.score("ta"), inv: { ...KRPG.bag.state.inv } }));
  const add = st.b - b0; // 선물 1 + 답 2+2+1 + 할 일 1~2 + 2 = 9~10
  if (st.s.n !== 1 || st.s.cur || st.inv.milk || !st.inv.side_dishes || add < 9 || add > 10) throw Error("state " + JSON.stringify(st) + " b0 " + b0);
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
