// 중고 직거래: 라면 두 개 중 하나를 70%에 올리고(?shnow=1 바로 연락, 정문) 정문에서 거래
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.secondhand.v1"); localStorage.setItem("kaist.bag.v1", JSON.stringify({ inv: { ramen: 2 }, eq: {}, souv: {} })); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&shnow=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.secondhand && KRPG.bag && KRPG.wallet, null, { timeout: 90000 });
  await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.secondhand.open(); });
  await page.waitForFunction(() => document.querySelector("#sh-go"), null, { timeout: 8000 });
  await page.evaluate(() => document.querySelector("#sh-go").click());
  const p = await page.evaluate(() => ({ post: KRPG.secondhand.state.post, inv: KRPG.bag.state.inv.ramen }));
  if (!p.post || p.post.price !== 1800 || p.inv !== 1) throw Error("list " + JSON.stringify(p));
  await page.waitForFunction(() => KRPG.secondhand.state.post && KRPG.secondhand.state.post.buyer != null, null, { timeout: 10000 });
  const b0 = await page.evaluate(() => KRPG.wallet.balance());
  await page.evaluate(() => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.player.pos.x = 253; KRPG.player.pos.z = 438; KRPG.secondhand.open(); });
  await page.waitForFunction(() => document.querySelector('#secondhand button[data-opt="1"]'), null, { timeout: 8000 });
  await page.screenshot({ path: `${out}/secondhand.png` });
  await page.evaluate(() => document.querySelector('#secondhand button[data-opt="1"]').click());
  const st = await page.evaluate(() => ({ s: KRPG.secondhand.state, bal: KRPG.wallet.balance() }));
  if (st.s.sold !== 1 || st.s.post || st.bal <= b0) throw Error("deal " + JSON.stringify(st) + " b0 " + b0);
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
