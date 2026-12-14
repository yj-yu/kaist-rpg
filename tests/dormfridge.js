// 공용 냉장고: 기숙사 카드 단추, 쪽지 읽고 규칙 셋(0,2,5면 모두 만족, 4 넣으면 언짢음), 대청소 정답 규칙, 한 달 뒤 다시
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.dormfridge.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&fridgeany=1&mycold=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.dormFridge && KRPG.buildings?.length && KRPG.openCard, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  // 정답 규칙: 상하면 버리기, 이름 있으면 남기기, 없으면 묻기
  const v = await page.evaluate(() => { const F = KRPG.dormFridge, it = F.items("t1"); return it.every(x => x.ans === (x.age > F.FOODS[x.f][2] ? "toss" : x.who ? "keep" : "ask")) && new Set(it.map(x => x.ans)).size >= 2; });
  if (!v) throw Error("items");
  await page.evaluate(() => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); const B = KRPG.buildings.find(B => B.b.k === "dorm"); KRPG.openCard(B, {}); KRPG.emit("visit", { B, first: false }); });
  await page.evaluate(() => { window.__fr = []; KRPG.on("dormFridge", e => __fr.push(e)); document.querySelector("#dormfridge-card button").click(); });
  await click("#dormfridge button[data-go]");
  for (const k of [4, 0, 2, 4, 5]) await click(`#dormfridge button[data-rule="${k}"]`);
  await page.screenshot({ path: `${out}/dormfridge.png` });
  await click("#dormfridge button[data-confirm]");
  const a = await page.evaluate(() => { const c = KRPG.dormFridge.cur(); return { pick: c.pick, happy: c.happy, upset: c.upset, items: c.items }; });
  if (a.happy !== 4 || a.upset !== 0 || JSON.stringify(a.pick.slice().sort()) !== "[0,2,5]") throw Error("rules " + JSON.stringify(a));
  // 하나 틀리고 나머지 맞게
  for (let i = 0; i < a.items.length; i++) { const act = i === 0 ? (a.items[0].ans === "toss" ? "keep" : "toss") : a.items[i].ans; await click(`#dormfridge button[data-sort="${i}:${act}"]`); }
  const b = await page.evaluate(() => ({ s: KRPG.dormFridge.state, ev: __fr.slice(), txt: document.querySelector("#dormfridge").innerText }));
  if (b.s.cur || b.s.last.sorted !== 7 || b.ev.length !== 1 || b.ev[0].happy !== 4 || !b.ev[0].first || b.s.next < 30 || !b.txt.includes("대청소 끝")) throw Error("end " + JSON.stringify(b));
  // 언짢은 규칙
  const c = await page.evaluate(() => { const F = KRPG.dormFridge; F.start(); F.rule(3); F.rule(4); F.rule(1); return F.confirm(); });
  if (c.upset < 3) throw Error("upset " + JSON.stringify(c));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
