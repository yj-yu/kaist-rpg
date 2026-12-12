/* KAIST RPG 서비스 워커(sw.js): 홈 화면 앱(PWA)으로 설치하고, 인터넷이 끊겼을 때 마지막으로 받은 파일로 혼자 하기를 열 수 있게 한다.
   여러 사람이 자주 배포하므로 언제나 네트워크 먼저: 받으면 그대로 쓰고 사본을 캐시에 둔다. 네트워크가 실패할 때만 캐시를 준다.
   그래서 새 배포가 늦게 보이는 일은 없다. 다른 주소(멀티플레이 서버, 지도 타일 등), GET이 아닌 요청, 큰 파일(8MB 넘음)은 건드리지 않는다.
   캐시는 "kaist-rt-v1" 하나, 항목 600개를 넘으면 오래된 것부터 지운다. 끄기: 주소에 ?sw=0 (campus-pwa.js가 등록을 지움). */
"use strict";
const RT = "kaist-rt-v1", MAX = 600, BIG = 8 << 20;
const SCOPE = new URL("./", self.location.href);
self.addEventListener("install", e => { self.skipWaiting(); e.waitUntil(caches.open(RT).then(c => c.addAll(["./", "index.html", "manifest.webmanifest", "app-icons/icon-192.png"])).catch(() => {})); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("kaist-") && k !== RT).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
function mine(req) {
  if (req.method !== "GET") return false;
  const u = new URL(req.url);
  if (u.origin !== SCOPE.origin || !u.pathname.startsWith(SCOPE.pathname) || u.pathname.endsWith("/sw.js")) return false;
  return !req.headers.get("range");
}
async function trim(cache) { const ks = await cache.keys(); for (let i = 0; i < ks.length - MAX; i++) await cache.delete(ks[i]); }
self.addEventListener("fetch", e => {
  const req = e.request; if (!mine(req)) return;
  e.respondWith((async () => {
    try {
      const res = await fetch(req);
      const len = +res.headers.get("content-length") || 0;
      if (res.ok && res.status === 200 && len < BIG) { const copy = res.clone(); caches.open(RT).then(c => c.put(req, copy).then(() => trim(c))).catch(() => {}); }
      return res;
    } catch (err) {
      // 배포 버전이 지정된 하위 자원에는 다른 버전의 JS/모델을 섞지 않는다.
      // 오프라인 문서와 버전 없는 요청은 기존 경로 대체를 유지한다.
      const c = await caches.open(RT);
      const versioned = req.mode !== "navigate" && new URL(req.url).searchParams.has("v");
      const hit = await c.match(req) || (!versioned ? await c.match(req, { ignoreSearch: true }) : null) || (req.mode === "navigate" ? await c.match("index.html") : null);
      if (hit) return hit;
      throw err;
    }
  })());
});
