// 하천 탐조: 친구와 쌍안경 들기, 실마리 보고 이름 맞히기(수첩, 우정 +2), 더 지켜보기(실마리 늘거나 날아감), 하루 두 번
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.birding.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&birdingany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.birding && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const v = await page.evaluate(() => { const B = KRPG.birding.BIRDS, bad = []; for (const m of [1, 4, 7, 10]) for (const w of ["am", "pm"]) if (!KRPG.birding.avail(m, w).length) bad.push(m + w); for (const id in B) if (B[id][3].length !== 4) bad.push(id); return bad; });
  if (v.length) throw Error("birds " + v);
  const a = await page.evaluate(() => {
    const id = KRPG.specials.list()[3].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.birding.open(); return { id, p0: KRPG.bonds.score(id) };
  });
  await page.evaluate(id => document.querySelector(`#birding button[data-mate="${id}"]`).click(), a.id);
  await page.evaluate(() => document.querySelector("#birding button[data-spot]").click());
  const c = await page.evaluate(() => ({ cur: KRPG.birding.state.cur, txt: document.querySelector("#birding").innerText }));
  const clue = await page.evaluate(() => KRPG.birding.BIRDS[KRPG.birding.state.cur.id][3][0][0]);
  if (!c.cur || c.cur.mate !== a.id || !c.txt.includes(clue)) throw Error("spot " + JSON.stringify(c));
  await page.screenshot({ path: `${out}/birding.png` });
  await page.evaluate(id => document.querySelector(`#birding button[data-bird="${id}"]`).click(), c.cur.id);
  const b = await page.evaluate(id => ({ got: KRPG.birding.state.got, ok: KRPG.birding.state.ok, cur: KRPG.birding.state.cur, d: KRPG.bonds.score(id), txt: document.querySelector("#birding").innerText }), a.id);
  if (!b.got[c.cur.id] || b.ok !== 1 || b.cur || b.d - a.p0 < 2 || !b.txt.includes("수첩")) throw Error("guess " + JSON.stringify(b));
  const rm = await page.evaluate(id => (KRPG.remarkHooks || []).map(h => { try { return h(id); } catch (e) { return null; } }).filter(Boolean).join("|"), a.id);
  if (!/물가|도감|재채기/.test(rm)) throw Error("remark " + rm);
  // 두 번째: 끝까지 지켜보기
  const w = await page.evaluate(() => {
    const s = KRPG.birding.spot("gwanpyeong-jeonmin"); if (!s) return { err: "spot2" };
    const seq = []; for (let i = 0; i < 5; i++) { const r = KRPG.birding.watch(); seq.push(r ? (r.flew ? "fly" : r.clues) : null); if (!r || r.flew) break; }
    const left = KRPG.birding.state.cur; if (left) KRPG.birding.guess(left.id === "heron" ? "egret" : "heron");
    return { seq, n: KRPG.birding.state.n, third: KRPG.birding.spot("gwanpyeong-jeonmin"), wrong: left ? KRPG.birding.state.last.ok : null };
  });
  if (w.err || w.n !== 2 || w.third !== null || !(w.seq.includes("fly") || w.seq.includes(4)) || w.wrong === true) throw Error("watch " + JSON.stringify(w));
  await page.evaluate(() => KRPG.birding.app());
  const t = await page.evaluate(() => document.querySelector("#birding").innerText);
  if (!t.includes("1/10") && !t.includes("2/10")) throw Error("app " + t);
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, w };
};
