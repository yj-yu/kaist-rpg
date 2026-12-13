// 친구 사촌 결혼식: 우정 3 친구 초대, 옷과 축의금(10만은 5만으로), 네 장면, 우정 +3, 못 가면 문자
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.wedding.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&weddingany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.wedding && KRPG.specials?.list?.().length > 5 && KRPG.wallet, null, { timeout: 90000 });
  const f = await page.evaluate(() => {
    KRPG.closeCard?.(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.wallet.earn(200000, "t");
    const id = KRPG.specials.list()[6].id; KRPG.specials.state.met[id] = 1; while (KRPG.bonds.level(id) < 3) KRPG.bonds.add(id, 3, "t");
    const before = KRPG.wedding.scene(0);
    const day = KRPG.wedding.offer(id), wd = KRPG.clock.calendar.weekday, dd = KRPG.clock.day; const plan = (KRPG.planner?.day?.(day - dd) || []).some(x => x.ic === "💐");
    KRPG.wedding.open(); return { id, s0: KRPG.bonds.score(id), w0: KRPG.wallet.balance(), day, dd, wd, before, plan, mate: KRPG.wedding.state.mate };
  });
  if (f.mate !== f.id || !f.plan || f.before !== null || f.day - f.dd <= 5 || (f.wd + f.day - f.dd) % 7 !== 6) throw Error("offer " + JSON.stringify(f));
  await page.click('#wedding button[data-outfit="0"]');
  await page.click('#wedding button[data-gift="2"]');
  await page.waitForSelector("#wedding button[data-scene]");
  const w1 = await page.evaluate(() => KRPG.wallet.balance());
  if (f.w0 - w1 !== 50000) throw Error("gift " + (f.w0 - w1));
  await page.screenshot({ path: `${out}/wedding.png` });
  const goods = [0, 0, 0, 0];
  for (const g of goods) await page.click(`#wedding button[data-scene="${g}"]`);
  const r = await page.evaluate(id => ({ st: KRPG.wedding.state, s1: KRPG.bonds.score(id), say: document.querySelector("#wedding-say")?.textContent || "", again: KRPG.wedding.offer() }), f.id);
  if (!r.st.done || !r.st.went || r.st.warm !== 5 || !(r.s1 >= f.s0 + 3) || r.again !== null || !/사회|emcee/.test(r.say)) throw Error(JSON.stringify({ f, r }));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, warm: r.st.warm };
};
