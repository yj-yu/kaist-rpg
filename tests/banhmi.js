// 란 사장님의 첫 가게: 다섯 장 고르기, 끝에 진공관, 이야기 지도와 시민 잔치 줄
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.banhmi.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&banhmiany=1&busbuddy=0&busdriver=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.banhMi && KRPG.bag?.ITEMS?.banhmi_coupon && KRPG.storyMap && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const fid = await page.evaluate(() => { const s = KRPG.specials.list()[0]; KRPG.specials.state.met[s.id] = 1; KRPG.bonds.add(s.id, 30); return s.id; });
  const b0 = await page.evaluate(id => KRPG.bonds.pts?.(id) ?? KRPG.bonds.level(id), fid);
  for (let k = 0; k < 5; k++) {
    await page.evaluate(() => { KRPG.closeCard?.(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.emit("busRide", { from: "kaist", to: "yongjeon-gayang", mode: "bus" }); KRPG.banhMi.open(); });
    const idx = await page.evaluate(k => { const st = KRPG.banhMi.STEPS[k][1]; const f = st.findIndex(c => c[0] === "friend"); return f >= 0 ? f : st.findIndex(c => c[1]); }, k);
    await page.evaluate(i => document.querySelector(`#banhmi button[data-pick="${i}"]`).click(), idx);
  }
  await page.waitForSelector("#banhmi-done", { timeout: 8000 });
  await page.screenshot({ path: `${out}/banhmi.png` });
  const r = await page.evaluate(id => ({ st: { ...KRPG.banhMi.state }, tt: KRPG.bag.state.inv.banhmi_coupon, b: KRPG.bonds.pts?.(id) ?? KRPG.bonds.level(id), row: KRPG.storyMap.list().find(x => x.id === "banhmi"), cit: (KRPG.citizen?.stories?.() || []).includes("banhmi") }), fid);
  if (!r.st.done || r.st.warm !== 5 || r.tt !== 1 || !r.row?.started) throw Error("end " + JSON.stringify(r));
  if (!(r.b >= b0)) throw Error("bond " + b0 + " " + r.b);
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, cit: r.cit };
};
