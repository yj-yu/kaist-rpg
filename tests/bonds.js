// 인맥: 선물(좋아하는 것), 단계 오름, 관계 보이기, 소개, 셋이 함께 장면, 라이벌 편들기
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error") errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); ["kaist.bonds.v1", "kaist.wallet.v1"].forEach(k => localStorage.removeItem(k)); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.bonds && KRPG.specials?.state, null, { timeout: 90000 });
  await page.evaluate(() => KRPG.bonds.load());
  await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); });
  // 특수 인물 창에 선물 줄
  await page.evaluate(() => KRPG.specials.open("grad7"));
  await page.waitForSelector('#specials #bond-gift button[data-gift="coffee"]');
  const s0 = await page.evaluate(() => KRPG.bonds.score("grad7"));
  await page.click('#specials #bond-gift button[data-gift="coffee"]');
  const s1 = await page.evaluate(() => KRPG.bonds.score("grad7"));
  if (s1 - s0 !== 12) throw Error("gift " + [s0, s1]);
  if (await page.$('#specials #bond-gift button[data-gift]')) throw Error("second gift same day");
  await page.screenshot({ path: `${out}/bonds-gift.png` });
  await page.evaluate(() => document.querySelectorAll("dialog[open]").forEach(d => d.close()));
  // 친한 사이로 만들고 관계 보기
  await page.evaluate(() => { KRPG.emit("bond", { id: "grad7", n: 20 }); });
  const lv = await page.evaluate(() => KRPG.bonds.level("grad7"));
  if (lv < 1) throw Error("level " + lv);
  const known = await page.evaluate(() => KRPG.bonds.edges().map((e, i) => [e, KRPG.bonds.known(i)]).filter(x => x[1]).map(x => x[0][0] + "-" + x[0][1]));
  if (!known.includes("grad7-ta") || !known.includes("grad7-safety")) throw Error("known " + known);
  // 소개: 조교 선배를 아직 안 만났으면 소개받기
  await page.evaluate(() => KRPG.bonds.open());
  await page.waitForSelector("#bonds[open]");
  const intro = await page.$('#bonds button[data-intro="ta"]');
  if (intro) {
    await intro.click();
    await page.evaluate(() => document.querySelectorAll("dialog[open]").forEach(d => d.close()));
    await page.evaluate(() => KRPG.specials.open("ta"));
    await page.evaluate(() => document.querySelectorAll("dialog[open]").forEach(d => d.close()));
    if (await page.evaluate(() => KRPG.bonds.state.intro.ta) !== 2) throw Error("intro");
  }
  // 라이벌 장면: 7년차와 안전 지킴이 둘 다 친한 사이
  await page.evaluate(() => { KRPG.specials.open("safety"); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.emit("bond", { id: "safety", n: 30 }); });
  const ri = await page.evaluate(() => KRPG.bonds.edges().findIndex(e => e[0] === "grad7" && e[1] === "safety"));
  if (!await page.evaluate(i => KRPG.bonds.sceneReady(i), ri)) throw Error("scene not ready");
  await page.evaluate(() => KRPG.bonds.open());
  await page.click(`#bonds button[data-scene="${ri}"]`);
  await page.screenshot({ path: `${out}/bonds-rival.png` });
  const before = await page.evaluate(() => KRPG.bonds.score("safety"));
  await page.evaluate(i => KRPG.bonds.scene(i, 1), ri);
  const after = await page.evaluate(() => KRPG.bonds.score("safety"));
  if (after - before !== 12) throw Error("side " + [before, after]);
  await page.evaluate(() => KRPG.bonds.open());
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${out}/bonds.png` });
  const j = await page.evaluate(() => KRPG.journal.rows().some(r => r[0] === "🤝"));
  if (!j) throw Error("journal");
  if (errs.length) throw Error("errors: " + errs.join(" | "));
};
