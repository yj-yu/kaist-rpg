// 놀거리 도감: 학기 도장판 이벤트를 평생 기록, 처음 해 본 것 알림, 휴대폰 앱, 안 해 본 것 목록
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.codex.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.codex && KRPG.semester?.DEF && KRPG.codex.total() > 200, null, { timeout: 90000 });
  await page.waitForTimeout(500);
  const a = await page.evaluate(() => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); const n0 = KRPG.codex.count(); KRPG.emit("nbbang", { step: "sent", ids: [], fair: true }); KRPG.emit("nbbang", { step: "sent", ids: [], fair: false }); KRPG.emit("nbbang", { step: "sent", ids: [], fair: true }); KRPG.emit("dano", { part: "fan", id: "x" }); return { n0, n1: KRPG.codex.count(), nb: KRPG.codex.state.n.nbbang, dano: KRPG.codex.state.n.dano, total: KRPG.codex.total() }; });
  if (a.n1 - a.n0 !== 2 || a.nb !== 2 || a.dano !== 1) throw Error("count " + JSON.stringify(a));
  await page.evaluate(() => KRPG.codex.open());
  const b = await page.evaluate(() => ({ on: document.querySelectorAll('#codex span[data-kind="nbbang"]').length, not: document.querySelectorAll("#codex span[data-kind]").length, txt: document.querySelector("#codex").innerText.slice(0, 200) }));
  await page.screenshot({ path: `${out}/codex.png` });
  if (b.on !== 1 || b.not < 40 || !/해 본 놀거리/.test(b.txt)) throw Error("dialog " + JSON.stringify(b));
  await page.evaluate(() => document.querySelector("#codex button[data-more]").click());
  const c = await page.evaluate(() => document.querySelectorAll("#codex span[data-kind]").length);
  if (c < a.total) throw Error("more " + c);
  const w = await page.evaluate(() => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); const f = KRPG.weekly?.cur?.()?.firsts || []; KRPG.weekly.open(KRPG.weekly.cur().wk); return { f, txt: document.querySelector("#weekly")?.innerText || "" }; });
  if (!w.f.includes("dano") || !/처음 해 본 놀거리/.test(w.txt)) throw Error("weekly " + JSON.stringify(w));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
