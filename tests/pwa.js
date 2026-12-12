// PWA: 서비스 워커가 등록되고, 한 번 연 뒤 오프라인에서도 index.html과 게임이 다시 뜬다
module.exports = async ({ browser, base, out }) => {
  const ctx = await browser.newContext({ viewport: { width: 1000, height: 700 } }), page = await ctx.newPage();
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); } catch (_) {} });
  const res = await page.request.get(base + "manifest.webmanifest"); const man = JSON.parse(await res.text());
  if (man.name !== "KAIST RPG" || !man.icons.some(i => i.sizes === "512x512")) throw Error("manifest");
  await page.goto(base + "index.html?gfx=low&sw=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.player && KRPG.pwa, null, { timeout: 90000 });
  await page.waitForFunction(() => navigator.serviceWorker.controller || navigator.serviceWorker.ready.then(() => true), null, { timeout: 30000 });
  // Synthetic events exercise the real install handler without invoking a native
  // browser install dialog. A second tap must not reuse the single-use event.
  await page.evaluate(async () => {
    let calls = 0, finish;
    const emit = (prompt, choice) => {
      const e = new Event("beforeinstallprompt", { cancelable: true });
      Object.defineProperties(e, { prompt: { value: prompt }, userChoice: { value: choice } });
      dispatchEvent(e);
    };
    const check = (ok, msg) => { if (!ok) throw Error(msg); };
    const choice = new Promise(resolve => { finish = resolve; });
    emit(() => { if (++calls > 1) throw Error("single-use prompt"); return Promise.resolve(); }, choice);
    check(KRPG.pwa.canInstall(), "install event not available");
    check(KRPG.pwa.install(), "first install rejected");
    check(!KRPG.pwa.canInstall() && !KRPG.pwa.install() && calls === 1, "duplicate install");
    let nextCalls = 0;
    emit(() => { nextCalls++; return Promise.resolve(); }, Promise.resolve({outcome:"dismissed"}));
    finish({outcome:"dismissed"});
    await new Promise(resolve => setTimeout(resolve, 0));
    check(KRPG.pwa.canInstall() && KRPG.pwa.install() && nextCalls === 1, "new install event lost");
    await new Promise(resolve => setTimeout(resolve, 0));
    emit(() => Promise.reject(Error("prompt rejected")), Promise.resolve());
    check(KRPG.pwa.install(), "async failure not started");
    await new Promise(resolve => setTimeout(resolve, 0));
    check(!KRPG.pwa.canInstall(), "failed prompt left busy state");
    emit(() => { throw Error("prompt unavailable"); }, Promise.resolve());
    check(!KRPG.pwa.install() && !KRPG.pwa.canInstall(), "sync failure escaped");
    emit(() => Promise.resolve(), Promise.resolve());
    dispatchEvent(new Event("appinstalled"));
    check(!KRPG.pwa.canInstall(), "installed event left stale prompt");
  });
  // 컨트롤러가 붙은 상태로 한 번 더 열어 캐시를 채운다
  await page.reload({ waitUntil: "commit" });
  await page.waitForFunction(() => navigator.serviceWorker.controller && window.KRPG && KRPG.player, null, { timeout: 90000 });
  await page.waitForTimeout(3000);
  await ctx.setOffline(true);
  await page.reload({ waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.player && KRPG.buildings.length > 100, null, { timeout: 90000 });
  console.log("offline boot ok", await page.evaluate(() => KRPG.buildings.length));
  await page.screenshot({ path: `${out}/pwa-offline.png` });
  // A newly stamped page must never receive another release's cached model or script.
  await page.evaluate(async () => {
    const cache = await caches.open("kaist-rt-v1");
    for (const ext of ["js", "json", "glb"]) {
      const url = new URL("avatar-assets/__pwa-version-regression__." + ext, location.href);
      const old = new URL(url); old.searchParams.set("v", "old-test");
      const current = new URL(url); current.searchParams.set("v", "new-test");
      try {
        await cache.delete(old); await cache.delete(current);
        await cache.put(old, new Response("old-release"));
        if (await (await fetch(old)).text() !== "old-release") throw Error("exact old cache missing " + ext);
        let rejected = false;
        try { await fetch(current); } catch (_) { rejected = true; }
        if (!rejected) throw Error("cross-version offline cache " + ext);
        await cache.put(current, new Response("new-release"));
        if (await (await fetch(current)).text() !== "new-release") throw Error("exact current cache missing " + ext);
      } finally { await cache.delete(old); await cache.delete(current); }
    }
  });
  console.log("offline version isolation ok");
  await ctx.setOffline(false);
  // GitHub Pages hosts multiple games at one origin. The KAIST escape hatch
  // must remove only the current scope, not another app's registration.
  const scopes = await page.evaluate(async () => {
    const own = new URL("./", location.href).href;
    const other = new URL("./pwa-test-other/", location.href).href;
    await navigator.serviceWorker.register("sw.js", { scope: other });
    return { own, other };
  });
  await page.waitForFunction(({own, other}) => navigator.serviceWorker.getRegistrations().then(rs => rs.some(r => r.scope === own) && rs.some(r => r.scope === other)), scopes);
  await page.goto(base + "index.html?gfx=low&sw=0", { waitUntil: "commit" });
  await page.waitForFunction(own => navigator.serviceWorker.getRegistrations().then(rs => !rs.some(r => r.scope === own)), scopes.own);
  const otherRemains = await page.evaluate(other => navigator.serviceWorker.getRegistrations().then(rs => rs.some(r => r.scope === other)), scopes.other);
  if (!otherRemains) throw Error("disabling KAIST removed another service worker");
  await ctx.close();
};
