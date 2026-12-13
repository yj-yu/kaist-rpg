// 도시락 소풍: 친구 입맛 귀띔, 여섯 칸 넘으면 안 됨, 좋아함 +2 못 먹음 -3 갈래 +1 자리 +1, 우정 +2
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.picnic.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&picnicany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.picnic && KRPG.specials?.list?.().length > 5 && KRPG.wallet, null, { timeout: 90000 });
  const f = await page.evaluate(() => {
    KRPG.closeCard?.(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.wallet.earn(50000, "t");
    const id = KRPG.specials.list()[9].id; KRPG.specials.state.met[id] = 1; while (KRPG.bonds.level(id) < 1) KRPG.bonds.add(id, 3, "t");
    const t = KRPG.picnic.hint(id), F = KRPG.picnic.FOODS;
    const tooBig = KRPG.picnic.pack(id, ["gimbap", "fried", "tteok", "egg"], "shade");
    KRPG.picnic.open(); return { id, t, tooBig, s0: KRPG.bonds.score(id), sizes: Object.fromEntries(F.map(x => [x[0], x[4]])), cats: Object.fromEntries(F.map(x => [x[0], x[3]])) };
  });
  if (f.tooBig !== null || f.t.like.length !== 2 || !f.t.hate || f.t.like.includes(f.t.hate)) throw Error("hint " + JSON.stringify(f));
  // 좋아하는 둘 + 갈래를 채울 것(못 먹는 것 빼고) 여섯 칸 안에서
  const pick = [...f.t.like]; let used = pick.reduce((a, x) => a + f.sizes[x], 0);
  for (const c of ["rice", "side", "fruit", "drink"]) { if (pick.some(x => f.cats[x] === c)) continue; const x = Object.keys(f.cats).find(k => f.cats[k] === c && k !== f.t.hate && !pick.includes(k) && used + f.sizes[k] <= 6); if (x) { pick.push(x); used += f.sizes[x]; } }
  await page.click(`#picnic button[data-mate="${f.id}"]`);
  for (const x of pick) await page.click(`#picnic button[data-food="${x}"]`);
  await page.screenshot({ path: `${out}/picnic.png` });
  await page.click("#picnic-go");
  const r = await page.evaluate(id => ({ st: KRPG.picnic.state, s1: KRPG.bonds.score(id), say: document.querySelector("#picnic-say")?.textContent || "", temp: KRPG.weather?.temp, rm: (KRPG.remarkHooks || []).map(h => { try { return h(id); } catch (e) { return null; } }).filter(Boolean).some(t => /도시락|소풍/.test(t)) }), f.id);
  const cats = new Set(pick.map(x => f.cats[x])).size;
  if (r.st.n !== 1 || !r.rm || r.st.best < 4 + cats || !(r.s1 >= f.s0 + 2) || !r.say) throw Error(JSON.stringify({ pick, cats, r, f }));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, best: r.st.best };
};
