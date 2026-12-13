// 산 도장: 리본 갈림길(틀리면 20분), 정상 도장, 친구 우정, 산마다 하루 한 번, 보문산 포함 도장 수, 칭호 셈
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.peaks.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&peaksany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.peaks && KRPG.bonds && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const a = await page.evaluate(() => {
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.peaks.open();
    return { id, p0: KRPG.bonds.score(id), sign: document.querySelector("#peaks").innerText };
  });
  if (!/리본을 따라가세요/.test(a.sign)) throw Error("sign " + a.sign);
  await page.evaluate(id => document.querySelector(`#peaks button[data-mate="${id}"]`).click(), a.id);
  const pk = await page.evaluate(() => KRPG.peaks.state.cur.id);
  // 첫 갈림길은 일부러 틀리고, 나머지는 리본대로
  const m0 = await page.evaluate(() => KRPG.clock.minutes);
  await page.evaluate(pk => { const f = KRPG.peaks.forkAt(pk, 0); document.querySelector(`#peaks button[data-fork="${(f.right + 1) % 3}"]`).click(); }, pk);
  const m1 = await page.evaluate(() => KRPG.clock.minutes);
  if (Math.round(m1 - m0) !== 60) throw Error("lost time " + (m1 - m0));
  await page.screenshot({ path: `${out}/peaks.png` });
  let ev = null; await page.exposeFunction("pkEv", e => { ev = e; });
  await page.evaluate(() => KRPG.on("peak", e => window.pkEv(e)));
  for (let i = 0; i < 3; i++) await page.evaluate(pk => { const c = KRPG.peaks.state.cur; const f = KRPG.peaks.forkAt(pk, c.i); document.querySelector(`#peaks button[data-fork="${f.right}"]`).click(); }, pk);
  await page.waitForTimeout(200);
  const b = await page.evaluate(([id, pk]) => ({ p1: KRPG.bonds.score(id), st: KRPG.peaks.stamps(), again: KRPG.peaks.go(pk), cnt: KRPG.titles?.state?.c?.peakStamps, txt: document.querySelector("#peaks").innerText }), [a.id, pk]);
  if (!ev?.ok || ev.lost !== 1 || ev.mate !== a.id || b.p1 - a.p0 !== 2 || !b.st[pk] || b.again !== null || !/도장 쾅/.test(b.txt)) throw Error("top " + JSON.stringify({ ev, b }));
  if (b.cnt != null && b.cnt < 1) throw Error("title " + b.cnt);
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
