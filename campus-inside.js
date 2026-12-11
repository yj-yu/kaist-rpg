/* campus-inside.js: KRPG.inside(건물 실내에 있는지)를 채운다.
   여러 모듈(낚시, 괴담, 분실물, 길 묻기, 물수제비, 연못 물안개, 청설모 등)이 K.inside를 보고 실내에서는 쉬는데,
   KAIST 판에는 이 값이 없어서 늘 바깥으로 여겨졌다. 실내 공간 판정 K.interiors.roomAt(x, z)로 0.25초마다 갱신한다.
   이미 다른 모듈이 K.inside를 정의했으면 건드리지 않는다. */
(function () {
  "use strict";
  const K = window.KRPG;
  K.onBuilt(function () {
    if ("inside" in K) return;
    let v = false, wait = 0;
    const read = () => { const p = K.player?.pos; v = !!(p && K.interiors?.roomAt?.(p.x, p.z)); };
    Object.defineProperty(K, "inside", { configurable: true, get() { return v; } });
    K.onFrame(dt => { wait -= dt || .016; if (wait > 0) return; wait = .25; read(); });
    read();
  });
})();
