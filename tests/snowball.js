// 눈싸움: 바람마다 벽마다 맞힐 각도와 힘이 있다, 창에서 슬라이더로 조준해 열 번 다 맞히기, 친구 우정, 하루 한 번
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.snowball.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&snowballany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.snowball && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const cov = await page.evaluate(() => { const S = KRPG.snowball, bad = []; for (let w = -4; w <= 4; w++) for (let i = 0; i < 3; i++) { let n = 0; for (let a = 10; a <= 70; a++) for (let p = 6; p <= 20; p++) if (S.hitAt(a, p, w * .5, i)) n++; if (n < 10) bad.push(w + ":" + i + ":" + n); } return { bad, wall: S.hitAt(70, 6, 0, 0), flat: S.fly(10, 20, 0, 8) }; });
  if (cov.bad.length || cov.wall) throw Error("cover " + JSON.stringify(cov));
  const a = await page.evaluate(() => {
    const ids = KRPG.specials.list().slice(1, 3).map(s => s.id); for (const id of ids) { KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t"); }
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.snowball.open(); return { ids, p0: ids.map(id => KRPG.bonds.score(id)) };
  });
  for (const id of a.ids) await page.evaluate(id => document.querySelector(`#snowball button[data-mate="${id}"]`).click(), id);
  await page.evaluate(() => document.querySelector('#snowball button[data-start]').click());
  let ev = null; await page.exposeFunction("sbEv", e => { ev = e; });
  await page.evaluate(() => KRPG.on("snowball", e => window.sbEv(e)));
  for (let k = 0; k < 10; k++) {
    await page.evaluate(() => {
      const c = KRPG.snowball.state.cur; let best = null;
      for (let a = 10; a <= 70 && !best; a++) for (let p = 6; p <= 20 && !best; p++) if (KRPG.snowball.hitAt(a, p, c.wind, c.wall)) best = [a, p];
      const set = (id, v) => { const i = document.getElementById(id); i.value = v; i.dispatchEvent(new Event("input")); };
      set("sb-angle", best[0]); set("sb-power", best[1]); document.querySelector('#snowball button[data-toss]').click();
    });
    if (k === 2) await page.screenshot({ path: `${out}/snowball.png` });
  }
  await page.waitForTimeout(200);
  const b = await page.evaluate(ids => ({ p1: ids.map(id => KRPG.bonds.score(id)), again: KRPG.snowball.start(ids), txt: document.querySelector("#snowball").innerText, rm: KRPG.remarkHooks.map(f => { try { return f(ids[0]); } catch (e) { return null; } }).filter(Boolean).join("|") }), a.ids);
  if (!/각도기|장갑/.test(b.rm)) throw Error("remark " + b.rm);
  if (!ev || ev.hits !== 10 || ev.ids.length !== 2 || b.p1.some((p, i) => p - a.p0[i] < 2) || b.again !== null || !/명중/.test(b.txt)) throw Error("fight " + JSON.stringify({ ev, b, a }));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
