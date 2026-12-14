// 교수님 메일: 아쉬운 성적 뒤 사흘 안, 다섯 칸 점수, 다음 날 10시 답장, 구체+실수면 학점 한 단계(exams 저장), 무례하면 무응답, 시험마다 한 번
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.profmail.v1"); localStorage.removeItem("kaist.exams.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&mycold=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.profMail && KRPG.exams?.state, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const fake = (g, kind) => page.evaluate(([g, kind]) => { const ex = KRPG.exams.state, sem = Math.floor(KRPG.clock.day / 28) + 1; ex.grades.push({ sem, kind, g }); ex.taken[sem + ":" + kind] = g; KRPG.emit("exam", { kind, grade: g }); return sem; }, [g, kind]);
  const a0 = await page.evaluate(() => KRPG.profMail.due());
  if (a0 !== null) throw Error("due early");
  const sem = await fake("C", "final");
  await page.evaluate(() => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); if (KRPG.clock.hour < 8) KRPG.clock.advance((8 - KRPG.clock.hour) * 60); KRPG.profMail.open(); });
  for (let i = 0; i < 5; i++) await click(`#profmail button[data-part="${i}"][data-opt="0"]`);
  await page.screenshot({ path: `${out}/profmail.png` });
  await click("#profmail button[data-send]");
  const a = await page.evaluate(() => { const w = KRPG.profMail.state.wait; if (w) w.slip = true; return { w, again: KRPG.profMail.due() }; });
  if (!a.w || a.w.score !== 10 || !a.w.specific || a.again !== null) throw Error("send " + JSON.stringify(a));
  const b = await page.evaluate(sem => new Promise(res => { KRPG.clock.advance(1440 + Math.max(0, 10 - KRPG.clock.hour) * 60 + 30); setTimeout(() => { const ex = JSON.parse(localStorage.getItem("kaist.exams.v1") || "{}"); res({ s: KRPG.profMail.state, g: KRPG.exams.state.taken[sem + ":final"], saved: ex.taken?.[sem + ":final"] }); }, 1500); }), sem);
  if (!b.s.last?.up || b.g !== "B" || b.saved !== "B" || b.s.up !== 1) throw Error("reply " + JSON.stringify(b));
  // 무례한 메일 → 무응답, 학점 그대로
  await fake("D", "mid");
  const c = await page.evaluate(() => { const r = KRPG.profMail.send([2, 2, 2, 2, 2]); return r && r.score; });
  if (c == null || c > 0) throw Error("rude " + c);
  const e = await page.evaluate(() => new Promise(res => { KRPG.clock.advance(1440 + 60); setTimeout(() => res(KRPG.profMail.state.last), 1500); }));
  if (e.replied || e.up) throw Error("silent " + JSON.stringify(e));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
