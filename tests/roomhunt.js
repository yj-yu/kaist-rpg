// 방 보러 가기: 부탁, 세 동네 도착, 벽 두드리기로 소음, 기준에 맞는 방 권하기 +5 / 아니면 +2
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.roomhunt.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&roomhuntany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.roomHunt && KRPG.bonds && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const ids = await page.evaluate(() => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); const l = KRPG.specials.list().slice(0, 2).map(s => s.id); for (const id of l) { KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 200, "text"); } return l; });
  const a = await page.evaluate(id => { const c = KRPG.roomHunt.ask(id); const early = KRPG.roomHunt.recommend(c.hoods[0]); const no = KRPG.roomHunt.arrive("nowhere"); return { c: JSON.parse(JSON.stringify(c)), early, no }; }, ids[0]);
  if (!a.c || a.c.hoods.length !== 3 || a.early !== null || a.no) throw Error("ask " + JSON.stringify(a));
  // 첫 동네는 busRide로 도착 → 창
  await page.evaluate(k => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.emit("busRide", { from: "kaist", to: k, mode: "bus" }); }, a.c.hoods[0]);
  await page.waitForFunction(() => { document.querySelectorAll("dialog[open]:not(#roomhunt)").forEach(x => x.close()); return !!document.querySelector("#roomhunt[open] button[data-check]"); }, null, { timeout: 20000, polling: 500 });
  await page.evaluate(k => document.querySelector(`#roomhunt button[data-check="knock"][data-hood="${k}"]`).click(), a.c.hoods[0]);
  const t = await page.evaluate(() => document.querySelector("#roomhunt").innerText);
  if (!/똑똑/.test(t) || !/소음: (조용함|보통|시끄러움)/.test(t)) throw Error("knock " + t.slice(0, 300));
  await page.screenshot({ path: `${out}/roomhunt.png` });
  const b = await page.evaluate(c => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.roomHunt.arrive(c.hoods[1]); KRPG.roomHunt.arrive(c.hoods[2]); const again = KRPG.roomHunt.inspect(c.hoods[0], "tap"); const best = KRPG.roomHunt.best(); const L = KRPG.roomHunt.LISTING; const sc = k => c.want === "rent" ? -L[k][1] : c.want === "commute" ? -L[k][0] : L[k][2] * 100 - L[k][1]; const exp = c.hoods.slice().sort((x, y) => sc(y) - sc(x))[0]; const s0 = KRPG.bonds.score(c.id); const r = KRPG.roomHunt.recommend(best); return { again, best, exp, r, d: KRPG.bonds.score(c.id) - s0, moved: KRPG.roomHunt.state.moved[c.id] }; }, a.c);
  if (b.again !== null || b.best !== b.exp || !b.r?.ok || b.d !== 5 || b.moved !== b.best) throw Error("recommend " + JSON.stringify(b));
  const c = await page.evaluate(id => { const c = KRPG.roomHunt.ask(id); for (const k of c.hoods) KRPG.roomHunt.arrive(k); const best = KRPG.roomHunt.best(); const s0 = KRPG.bonds.score(id); const r = KRPG.roomHunt.recommend(c.hoods.find(k => k !== best)); return { r, d: KRPG.bonds.score(id) - s0, again: KRPG.roomHunt.ask(KRPG.specials.list()[0].id) }; }, ids[1]);
  if (c.r.ok || c.d !== 2 || c.again !== null) throw Error("wrong " + JSON.stringify(c));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
