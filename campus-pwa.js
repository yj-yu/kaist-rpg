/* campus-pwa.js: 홈 화면 앱(PWA). 관악 RPG의 pwa.js에서 서비스 워커 등록과 설치 안내만 가져왔다(네이티브 앱 껍데기는 없음).
   - 서비스 워커(sw.js): 네트워크 먼저, 끊겼을 때만 캐시. 자동 시험(navigator.webdriver)과 http 로컬 서버가 아닌 곳에서만 등록.
   - 휴대폰에서 설치할 수 있으면 설정 판에 "📲 홈 화면에 추가" 단추(안드로이드 Chrome은 설치 창, 아이폰 Safari는 안내).
   주소: ?sw=0 서비스 워커 끄기(등록된 것도 지움), ?sw=1 자동 시험에서도 켜기. API: KRPG.pwa = { standalone(), canInstall(), install() } */
(function () {
  "use strict";
  const K = window.KRPG, L = (a, b) => I18N.L(a, b), QS = new URLSearchParams(location.search);
  const standalone = () => { try { return matchMedia("(display-mode: standalone)").matches || matchMedia("(display-mode: fullscreen)").matches || navigator.standalone === true; } catch (_) { return false; } };
  const ua = navigator.userAgent || "", ios = /iP(hone|ad|od)/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  let deferred = null;
  if ("serviceWorker" in navigator && window.isSecureContext) {
    if (QS.get("sw") === "0") {
      // GitHub Pages shares its origin with the other campus games. Do not unregister their workers.
      const scope = new URL("./", location.href).href;
      navigator.serviceWorker.getRegistrations().then(rs => Promise.all(rs.filter(r => r.scope === scope).map(r => r.unregister()))).catch(() => {});
    }
    else if (!navigator.webdriver || QS.get("sw") === "1") addEventListener("load", () => navigator.serviceWorker.register("sw.js", { scope: "./", updateViaCache: "none" }).catch(e => console.warn("sw", e)));
  }
  addEventListener("beforeinstallprompt", e => { e.preventDefault(); deferred = e; });
  let prompting = false;
  addEventListener("appinstalled", () => { deferred = null; });
  const canInstall = () => !prompting && !standalone() && (!!deferred || ios);
  function install() {
    if (prompting) return false;
    if (deferred) {
      // beforeinstallprompt is a single-use event. Consume it before opening
      // the browser dialog, and do not clear a newer event when this one ends.
      const event = deferred; deferred = null; prompting = true;
      const failed = () => K.toast?.(L("설치 창을 열지 못했어요. 브라우저 메뉴에서 다시 시도하세요", "Couldn't open the install prompt. Try again from the browser menu"));
      try {
        Promise.all([event.prompt(), event.userChoice])
          .then(() => { prompting = false; }, () => { prompting = false; failed(); });
        return true;
      } catch (_) { prompting = false; failed(); return false; }
    }
    if (ios && !standalone()) { K.toast?.("📲 " + L("Safari 아래쪽 공유 단추에서 '홈 화면에 추가'를 누르세요", "In Safari, tap Share, then 'Add to Home Screen'"), true); return true; }
    K.toast?.(L("이 브라우저에서는 메뉴의 '앱 설치'나 '홈 화면에 추가'를 쓰세요", "Use your browser menu's 'Install app' or 'Add to Home Screen'"));
    return false;
  }
  K.onBuilt(() => {
    if (!standalone() && K.addButton) {
      K.addButton("pwa", "📲", L("홈 화면에 추가", "Add to home screen"), install);
      K.dock?.assign?.("pwa", "settings");
    }
  });
  K.pwa = { standalone, canInstall, install };
})();
