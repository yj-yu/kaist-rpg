// 전망 도장: 캠퍼스 꼭대기에서 카메라를 270도 돌리면 도장, 덜 돌리면 안 됨, 대전 산 정상 다시 잡기, 택시 목적지
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.views.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.views && KRPG.taxi, null, { timeout: 90000 });
  await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); });
  const v = await page.evaluate(() => KRPG.views.list().find(v => v.id === "campustop"));
  if (!v) throw Error("campus top");
  await page.evaluate(v => { const P = KRPG.player.pos; P.x = v.x; P.z = v.z; }, v);
  await page.waitForFunction(() => KRPG.views.near()?.id === "campustop", null, { timeout: 8000 });
  const spin = async (total, steps) => { for (let i = 0; i < steps; i++) { await page.evaluate(d => { KRPG.player.cam.yaw += d; }, total / steps); await page.waitForTimeout(160); } };
  await page.waitForTimeout(400);
  await spin(Math.PI, 8);
  if (await page.evaluate(() => !!KRPG.views.state.got.campustop)) throw Error("stamped too early");
  await spin(Math.PI * 0.8, 8);
  await page.waitForFunction(() => !!KRPG.views.state.got.campustop, null, { timeout: 5000 });
  await page.screenshot({ path: `${out}/views.png` });
  // 보문산: 타일을 받고 정상 다시 잡기
  const b = await page.evaluate(async () => { const v = KRPG.views.list().find(v => v.id === "bomunsan"); const ok = await KRPG.daejeon?.prepare?.(v.x, v.z); const t = KRPG.views.top(v); return { ok, base: KRPG.hAt(v.x, v.z), top: t.h }; });
  console.log("bomunsan", JSON.stringify(b));
  const dests = await page.evaluate(() => { KRPG.taxi.open(); return new Promise(r => setTimeout(() => r([...document.querySelectorAll("#taxi button[data-to]")].map(b => b.dataset.to)), 600)); });
  if (!dests.some(d => d.startsWith("view-"))) throw Error("taxi views " + dests.slice(0, 5));
  if (errs.length) throw Error("errors: " + errs.join(" | "));
};
