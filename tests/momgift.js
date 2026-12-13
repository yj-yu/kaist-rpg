// 엄마 생일: 지우 문자, 선물과 돈 나누기, 우체국 창 단추, 손편지, 엄마 안부 들었으면 수영 선물 +1, 생일 전화, 한 해 한 번
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.momgift.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&momgiftany=1&homecallany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.momGift && KRPG.wallet, null, { timeout: 90000 });
  const a = await page.evaluate(() => {
    KRPG.emit("homeCall", { askBack: true }); document.querySelectorAll("dialog[open]").forEach(d => d.close());
    const s = KRPG.momGift.start(); KRPG.momGift.open(); return { s, b0: KRPG.wallet.balance(), sendEarly: KRPG.momGift.send() };
  });
  if (!a.s || a.sendEarly !== null) throw Error("start " + JSON.stringify(a));
  for (const sel of ['[data-gift="swim"]', '[data-split="me"]', '[data-letter="1"]']) await page.evaluate(s => document.querySelector("#momgift button" + s).click(), sel);
  await page.screenshot({ path: `${out}/momgift.png` });
  // 우체국 창 흉내: #shop dialog에 단추가 붙는지
  const row = await page.evaluate(async () => {
    document.querySelectorAll("dialog[open]").forEach(d => d.close());
    let dl = document.getElementById("shop"); if (!dl) { dl = document.createElement("dialog"); dl.id = "shop"; const r = document.createElement("div"); r.className = "row"; dl.append(r); document.body.append(dl); }
    dl.showModal(); KRPG.emit("shopVisit", { kind: "post_office" }); await new Promise(r => setTimeout(r, 400));
    const b = document.querySelector("#momgift-row button"); if (!b) return null; const t = b.textContent; b.click(); return t;
  });
  if (!row || !/21,000/.test(row)) throw Error("row " + row);
  let got = null; await page.exposeFunction("mgEv", e => { got = e; });
  const z = await page.evaluate(() => { KRPG.on("momBirthday", e => window.mgEv(e)); const st = KRPG.momGift.state.stage; document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.momGift.open(); return { st, b1: KRPG.wallet.balance(), say: document.querySelector("#momgift").innerText, again: KRPG.momGift.start() }; });
  await page.waitForTimeout(300);
  // 30000 * 0.7 = 21000, 수영 2 + 들음 1 + 편지 1 = 4
  if (z.st !== "sent" || a.b0 - z.b1 !== 21000 || !got || got.score !== 4 || !/수영|swim/.test(z.say) || z.again !== null) throw Error("end " + JSON.stringify({ z, got, a }));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
