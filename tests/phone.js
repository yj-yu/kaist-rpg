// 휴대폰: I 키로 열고, 위젯과 앱, 앱이 그 창을 연다, I로 닫힘
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.phone && KRPG.transit && KRPG.life, null, { timeout: 90000 });
  await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); document.activeElement?.blur?.(); });
  // The startup choice is a non-native modal, so the phone's window capture
  // listener must not cover it even when a button (not the nickname) has focus.
  await page.evaluate(() => { KRPG.play.asking = true; });
  await page.keyboard.press("KeyI");
  await page.evaluate(() => KRPG.phone.open());
  if (await page.$("#phone[open]")) throw Error("phone covered startup choice");
  await page.evaluate(() => {
    KRPG.play.asking = false;
    const b = document.createElement("button");
    b.id = "phone-ime-test"; document.body.append(b); b.focus();
    b.dispatchEvent(new KeyboardEvent("keydown", {code:"KeyI",bubbles:true,isComposing:true}));
    if (document.querySelector("#phone[open]")) throw Error("phone opened during IME composition");
    const s = document.createElement("select"); document.body.append(s); s.focus();
    s.dispatchEvent(new KeyboardEvent("keydown", {code:"KeyI",bubbles:true}));
    if (document.querySelector("#phone[open]")) throw Error("phone opened from select");
    s.remove(); b.remove(); document.activeElement?.blur?.();
    const other = document.createElement("dialog"); document.body.append(other); other.showModal();
    KRPG.phone.open();
    if (document.querySelector("#phone[open]")) throw Error("phone stacked on another modal");
    other.close(); other.remove();
  });
  await page.keyboard.press("KeyI");
  await page.waitForSelector("#phone[open] .app[data-app=life]");
  await page.screenshot({ path: `${out}/phone.png` });
  const apps = await page.evaluate(() => KRPG.phone.apps());
  for (const a of ["map", "bus", "city", "chat", "bonds", "life", "journal"]) if (!apps.includes(a)) throw Error("app " + a + " " + apps);
  const wid = await page.$eval("#phone .wid", e => e.textContent);
  if (!/버스|bus/.test(wid)) throw Error("widget " + wid);
  await page.click("#phone .app[data-app=life]");
  await page.waitForSelector("#life[open]");
  if (await page.$("#phone[open]")) throw Error("phone still open");
  await page.evaluate(() => document.querySelectorAll("dialog[open]").forEach(d => d.close()));
  await page.keyboard.press("KeyI"); await page.waitForSelector("#phone[open]");
  await page.keyboard.press("KeyI"); await page.waitForFunction(() => !document.querySelector("#phone[open]"));
  // 안 읽은 문자 알림 숫자
  await page.evaluate(() => { KRPG.specials.open("oracle"); document.querySelectorAll("dialog[open]").forEach(d => d.close()); });
  await page.waitForFunction(() => KRPG.texts.send("oracle", "chat", 1), null, { timeout: 10000 });
  await page.evaluate(() => KRPG.phone.open());
  await page.waitForSelector('#phone[open] button[data-app="texts"] i.badge');
  await page.waitForFunction(() => document.getElementById("hx-phone")?.classList.contains("dot"), null, { timeout: 6000 });
  // 묶음 탭: 친구 탭에 점, 누르면 친구 앱만 보임, 다시 열어도 탭 유지
  const tabs = await page.evaluate(() => { const t = document.querySelector('#phone button[data-tab="friends"]'); const dot = t.textContent.includes("•"); t.click(); const vis = [...document.querySelectorAll("#phone .app")].filter(b => !b.hidden).map(b => b.dataset.app); KRPG.phone.close(); KRPG.phone.open(); const again = [...document.querySelectorAll("#phone .app")].filter(b => !b.hidden).length; document.querySelector('#phone button[data-tab="all"]').click(); const all = [...document.querySelectorAll("#phone .app")].filter(b => !b.hidden).length; return { dot, vis, again, all }; });
  if (!tabs.dot || !tabs.vis.includes("texts") || tabs.vis.includes("bus") || tabs.again !== tabs.vis.length || tabs.all <= tabs.vis.length) throw Error("tabs " + JSON.stringify(tabs));
  if (errs.length) throw Error("errors: " + errs.join(" | "));
};
