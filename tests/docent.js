// 미술관 도슨트: 시작, 카드 읽고 퀴즈(하나 틀림), 관람객 질문(하나 틀림), 해설 날 친구, 이름표, 시민 이야기
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.docent.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&docentany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.docent && KRPG.specials && KRPG.specials.ready && KRPG.bonds && KRPG.bag && KRPG.bag.ITEMS && KRPG.bag.ITEMS.docent_badge, null, { timeout: 90000 });
  const b0 = await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.specials.state.met.ta = 1; for (let i = 0; i < 6 && KRPG.bonds.level("ta") < 1; i++) KRPG.bonds.add("ta", 5); KRPG.docent.open(); return KRPG.bonds.score("ta"); });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  await page.waitForFunction(() => document.querySelector('#docent button[data-step="accept"]'), null, { timeout: 5000 });
  await click('#docent button[data-step="accept"]');
  await page.waitForFunction(() => document.querySelector('#docent button[data-step="study"]'), null, { timeout: 5000 });
  await page.screenshot({ path: `${out}/docent-cards.png` });
  await click('#docent button[data-step="study"]');
  for (let i = 0; i < 3; i++) { await page.waitForFunction(() => document.querySelector("#docent button[data-quiz]"), null, { timeout: 5000 }); await click(`#docent button[data-quiz="${i === 2 ? 1 : 0}"]`); }
  for (let i = 0; i < 3; i++) { await page.waitForFunction(() => KRPG.docent.state.ch === 2 && document.querySelector("#docent button[data-qa]"), null, { timeout: 5000 }); await click(`#docent button[data-qa="${i === 0 ? 1 : 0}"]`); }
  await page.waitForFunction(() => KRPG.docent.state.ch === 3 && document.querySelector('#docent button[data-mate="ta"]'), null, { timeout: 5000 });
  await click('#docent button[data-mate="ta"]');
  await click('#docent button[data-step="tour"]');
  await page.waitForFunction(() => document.getElementById("docent-done"), null, { timeout: 5000 });
  const r = await page.evaluate(() => ({ s: KRPG.docent.state, b: KRPG.bonds.score("ta"), bag: KRPG.bag.state.inv.docent_badge, story: KRPG.citizen ? KRPG.citizen.stories().includes("docent") : true }));
  if (!r.s.done || r.s.ch !== 4 || r.bag !== 1 || r.b - b0 !== 3 || !r.story) throw Error("done " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
