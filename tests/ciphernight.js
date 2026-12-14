// 암호 입문 밤: 시저, 비제네르, 레일 펜스 왕복, make 세 문제, 시저는 바퀴로 첫 제출 정답, 비제네르는 틀린 제출 뒤 친구 실마리 + 정답(별 0), 레일은 레일 수 정답, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.ciphernight.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&ciphernightany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.cipherNight && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const C = KRPG.cipherNight, bad = [], s = "HELLO WORLD FLAG{X}";
    if (C.caesar(C.caesar(s, 7), -7) !== s || C.caesar("ABC", 3) !== "DEF") bad.push("caesar");
    if (C.vig(C.vig(s, [1, 2, 3], 1), [1, 2, 3], -1) !== s || C.vig("AAA A", [1, 2, 3], 1) !== "BCD B") bad.push("vig");
    for (let r = 2; r <= 6; r++) if (C.unrail(C.rail(s, r), r) !== s) bad.push("rail" + r);
    if (C.rail("WEAREDISCOVERED", 3) !== "WECRERDSOEEAIVD") bad.push("railknown");
    for (let k = 0; k < 10; k++) { const q = C.make("t" + k); if (q.length !== 3 || q.some(x => !/FLAG\{[A-Z]+\}/.test(x.plain) || C.decode(x, x.key) !== x.plain)) bad.push("mk" + k); }
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__cn = []; KRPG.on("cipherNight", e => __cn.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.cipherNight.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#ciphernight button[data-mate="${a.id}"]`);
  await click('#ciphernight button[data-go="start"]');
  const wheel = async () => {
    const c = await page.evaluate(() => { const C = KRPG.cipherNight.cur(); return { key: C.qs[C.i].key, w: C.w }; });
    for (let i = 0; i < c.w.length; i++) { let k = c.w[i]; while (k !== c.key[i]) { const dl = (c.key[i] - k + 26) % 26 >= 5 ? 5 : 1; await click(`#ciphernight button[data-turn="${i}:${dl}"]`); k = (k + dl) % 26; } }
  };
  await wheel();
  await click('#ciphernight button[data-go="submit"]');
  await click('#ciphernight button[data-go="submit"]');
  const s2 = await page.evaluate(() => ({ i: KRPG.cipherNight.cur().i, tries: KRPG.cipherNight.cur().tries, stars: KRPG.cipherNight.cur().stars }));
  if (s2.i !== 1 || s2.tries !== 1 || s2.stars !== 1) throw Error("q2 " + JSON.stringify(s2));
  await click('#ciphernight button[data-go="hint"]');
  const h = await page.evaluate(() => { const C = KRPG.cipherNight.cur(); return C.w[0] === C.qs[1].key[0]; });
  if (!h) throw Error("hint");
  await wheel();
  await page.screenshot({ path: `${out}/ciphernight.png` });
  await click('#ciphernight button[data-go="submit"]');
  const rails = await page.evaluate(() => KRPG.cipherNight.cur().qs[2].key[0]);
  await click(`#ciphernight button[data-rails="${rails}"]`);
  await click('#ciphernight button[data-go="submit"]');
  const r = await page.evaluate(id => ({ ev: __cn.slice(), cur: KRPG.cipherNight.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#ciphernight .say")?.textContent }), a.id);
  if (r.ev.length !== 1 || r.ev[0].stars !== 2 || r.ev[0].friend !== a.id || !r.ev[0].first || r.cur || r.p < a.p0 + 2) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
