// 역할 고르기와 역할별 이야기: 고르면 안내, 순서대로 들르면 끝까지 진행, 역할을 바꿔도 진행이 남는다
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error") errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.role && KRPG.rpg, null, { timeout: 90000 });
  await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.role.open(); });
  await page.click("#role-pick .roles button:has-text('대학원생')");
  await page.screenshot({ path: `${out}/role-pick.png` });
  if (await page.evaluate(() => KRPG.role.id) !== "grad") throw Error("role not set");
  const sites = await page.evaluate(() => KRPG.role.stories.find(s => s.id === "grad").sites);
  const xp0 = await page.evaluate(() => KRPG.rpg.state.xp);
  const visit = code => page.evaluate(code => { KRPG.closeCard(); KRPG.rpg.visit(KRPG.buildings.find(B => B.b.in && B.b.d === code)); }, code);
  await visit(sites[2]); // 순서가 아니면 진행 없음
  if (await page.evaluate(() => KRPG.role.step()) !== 0) throw Error("out of order counted");
  for (const s of sites.slice(0, 2)) await visit(s);
  // 역할을 바꿨다 돌아와도 진행이 남는다
  await page.evaluate(() => { KRPG.role.set("visitor"); KRPG.role.set("grad"); });
  if (await page.evaluate(() => KRPG.role.step()) !== 2) throw Error("progress lost");
  for (const s of sites.slice(2, 5)) await visit(s);
  const ch = await page.evaluate(() => { KRPG.role.open(); return document.querySelector("#role-pick h3").textContent; });
  console.log("after chapter 1:", ch);
  if (!/2장/.test(ch)) throw Error("chapter 2 not shown: " + ch);
  for (const s of sites.slice(5, 10)) await visit(s);
  const ch3 = await page.evaluate(() => { KRPG.role.open(); return document.querySelector("#role-pick h3").textContent; });
  if (!/3장/.test(ch3)) throw Error("chapter 3 not shown: " + ch3);
  for (const s of sites.slice(10, 15)) await visit(s);
  const ch4 = await page.evaluate(() => { KRPG.role.open(); return document.querySelector("#role-pick h3").textContent; });
  if (!/4장/.test(ch4)) throw Error("chapter 4 not shown: " + ch4);
  for (const s of sites.slice(15)) await visit(s);
  const r = await page.evaluate(() => ({ done: KRPG.role.state.done.grad, xp: KRPG.rpg.state.xp }));
  if (!r.done || r.xp - xp0 < 20 * 30 + 4 * 150) throw Error("story not finished " + JSON.stringify(r));
  await page.evaluate(() => KRPG.role.open());
  await page.screenshot({ path: `${out}/role-done.png` });
  if (errs.length) throw Error("errors: " + errs.join(" | "));
};
