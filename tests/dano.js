// 단옷날: 창포물, 부채 취향 +4/+2, 씨름 몸짓 읽기로 두 판 이기면 장사, 하루 한 번씩
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.dano.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&danoany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.dano && KRPG.bonds && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const ids = await page.evaluate(() => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); const l = KRPG.specials.list().slice(0, 2).map(s => s.id); for (const id of l) { KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 30, "text"); } return l; });
  let evs = []; await page.exposeFunction("dnEv", e => { evs.push(e); });
  await page.evaluate(() => KRPG.on("dano", e => window.dnEv(e)));
  // 창포물 단추
  await page.evaluate(() => { KRPG.dano.open(); document.querySelector('#dano button[data-hair]').click(); });
  // 부채: 첫째 친구에게 취향 부채
  const a = await page.evaluate(id => { const s0 = KRPG.bonds.score(id); document.querySelector(`#dano button[data-fid="${id}"]`).click(); document.querySelector(`#dano button[data-fan="${KRPG.dano.taste(id)}"]`).click(); return { d: KRPG.bonds.score(id) - s0, say: document.querySelector("#dano .say")?.textContent, again: KRPG.dano.fan(id, "bamboo") }; }, ids[0]);
  if (a.d !== 4 || !/스타일/.test(a.say) || a.again !== null) throw Error("fan " + JSON.stringify(a));
  // 씨름: 몸짓(실제 수)을 읽고 이기는 수 → 세 판 다 이김
  await page.evaluate(id => document.querySelector(`#dano button[data-sid="${id}"]`).click(), ids[1]);
  await page.screenshot({ path: `${out}/dano.png` });
  const b = await page.evaluate(id => { const s0 = KRPG.bonds.score(id); const op = KRPG.dano.plan(id); const win = m => [2, 0, 1][m]; // m을 이기는 수
    for (let i = 0; i < 3; i++) document.querySelector(`#dano button[data-move="${win(op[i])}"]`).click();
    return { d: KRPG.bonds.score(id) - s0, txt: document.querySelector("#dano").innerText, champ: KRPG.dano.state.champ }; }, ids[1]);
  if (b.d !== 3 || !/장사/.test(b.txt) || b.champ !== 1) throw Error("ssireum " + JSON.stringify(b));
  const parts = evs.map(e => e.part).join(",");
  if (parts !== "hair,fan,ssireum" || evs[2].wins !== 3 || !evs[1].liked) throw Error("events " + JSON.stringify(evs));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
