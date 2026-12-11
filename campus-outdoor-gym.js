/* campus-outdoor-gym.js: 공원과 동네 마당의 야외 운동 기구. 한국 공원에 흔한 허리 돌리기, 하늘 걷기, 철봉, 어깨 돌리기 바퀴.
   OSM park, recreation_ground, village_green 면(© OpenStreetMap contributors, ODbL) 가운데 600~80000m²인 곳마다
   보행로에서 3~8m 안쪽 빈 땅을 찾아 길을 따라 2.6m 간격으로 기구 네 개를 한 줄로 놓는다(자리와 종류는 지어낸 것).
   E로 운동하면 체력 +6, 하루 처음이면 +4 XP. 합친 메시를 160m 칸으로 나눠 가까운 칸만(KaistProps.chunks). 기구 바닥은 보행 충돌. */
window.KRPG.onBuilt(K => {
  "use strict";
  const T = window.THREE, P = window.KaistProps, D = K.D, low = K.tier === "low", L = (ko, en) => window.I18N ? window.I18N.L(ko, en) : ko;
  if (!P || !D || !P.chunks) return;
  const area = p => { let s = 0; for (let i = 0, j = p.length - 1; i < p.length; j = i++) s += p[j][0] * p[i][1] - p[i][0] * p[j][1]; return Math.abs(s) / 2; };
  const KINDS = ["twist", "walker", "bar", "wheel"];
  const NAMES = { twist: ["허리 돌리기", "waist twister"], walker: ["하늘 걷기", "air walker"], bar: ["철봉", "pull-up bar"], wheel: ["어깨 돌리기", "shoulder wheel"] };
  const spots = [], solids = [];
  const clearAt = (x, z) => P.free(K, x, z) && !K.roadAt(x, z) && !P.crowded(K, x, z, 1.5) && !spots.some(s => (s.x - x) ** 2 + (s.z - z) ** 2 < 4);
  for (const a of D.a) {
    if (!["park", "recreation_ground", "village_green"].includes(a.t) || !a.p || a.p.length < 3) continue;
    const A = area(a.p); if (A < 600 || A > 80000) continue;
    let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
    for (const [x, z] of a.p) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
    let done = false;
    for (let x = x0 + 4; x < x1 && !done; x += 6) for (let z = z0 + 4; z < z1 && !done; z += 6) {
      if (!P.inside(a.p, x, z) || !clearAt(x, z)) continue;
      const w = P.nearestWay(K, x, z, ["footway", "path", "pedestrian"]);
      if (!w || w.d < 3 || w.d > 8) continue;
      const ux = w.s.ux, uz = w.s.uz, row = [];
      for (let k = 0; k < 4; k++) {
        const px = x + ux * (k - 1.5) * 2.6, pz = z + uz * (k - 1.5) * 2.6;
        if (!P.inside(a.p, px, pz) || !clearAt(px, pz)) break;
        row.push([px, pz]);
      }
      if (row.length < 3) continue;
      const face = Math.atan2(w.px - x, w.pz - z);
      row.forEach(([px, pz], k) => spots.push({ kind: KINDS[k % 4], x: px, y: P.ground(K, px, pz), z: pz, yaw: face }));
      done = true;
    }
  }
  if (!spots.length) return;
  const seg = low ? 6 : 10, m = new T.Matrix4();
  const geo = P.build(add => {
    for (const s of spots) {
      const put = (g, c) => { m.makeRotationY(s.yaw).setPosition(s.x, s.y, s.z); add(g.applyMatrix4(m), c); };
      const bar = (a, b, r, c) => { const A = new T.Vector3(...a), B = new T.Vector3(...b), ax = B.clone().sub(A), g = new T.CylinderGeometry(r, r, ax.length(), seg, 1, true); g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), ax.normalize())); A.lerp(B, .5); put(g.translate(A.x, A.y, A.z), c); };
      put(new T.CylinderGeometry(.35, .35, .06, seg).translate(0, .03, 0), "#9a9a96");
      if (s.kind === "twist") {
        bar([0, 0, -.3], [0, 1.2, -.3], .06, "#2f7fd0"); bar([-.3, 1.15, -.3], [.3, 1.15, -.3], .03, "#f2c230");
        put(new T.CylinderGeometry(.28, .28, .06, seg).translate(0, .25, 0), "#f2c230");
      } else if (s.kind === "walker") {
        bar([-.4, 0, 0], [0, 1.6, 0], .05, "#2f9b55"); bar([.4, 0, 0], [0, 1.6, 0], .05, "#2f9b55"); bar([-.45, 1.6, 0], [.45, 1.6, 0], .05, "#2f9b55");
        for (const sx of [-.18, .18]) { bar([sx, 1.6, 0], [sx, .35, .1], .03, "#d8343c"); put(new T.BoxGeometry(.16, .04, .3).translate(sx, .32, .12), "#2b2d2f"); }
      } else if (s.kind === "bar") {
        bar([-.7, 0, 0], [-.7, 2.1, 0], .05, "#d8343c"); bar([.7, 0, 0], [.7, 2.1, 0], .05, "#d8343c"); bar([-.72, 2.05, 0], [.72, 2.05, 0], .025, "#c9cfd2");
      } else {
        bar([0, 0, -.2], [0, 1.7, -.2], .07, "#e07b25");
        put(new T.TorusGeometry(.4, .035, 6, seg * 2).translate(0, 1.4, -.08), "#2f7fd0");
        bar([.38, 1.4, -.05], [.38, 1.4, .1], .025, "#f2c230");
      }
      solids.push({ x: s.x, z: s.z, yaw: s.yaw, hw: s.kind === "bar" ? .75 : .35, hd: .3 });
    }
  });
  P.chunks(K, geo, { name: "campus-outdoor-gym", cell: 160, range: low ? 120 : 220, castShadow: !low });
  if (P.solid) P.solid(K, solids);
  const KEY = "kaist.outdoorGym.v1", today = () => new Date().toISOString().slice(0, 10);
  let day = ""; try { day = localStorage.getItem(KEY) || ""; } catch (e) {}
  let until = 0;
  function near() {
    const p = K.player?.pos;
    if (!p || K.vehicles?.active) return null;
    let nearest = null, distanceLimitSq = 2.6;
    for (const spot of spots) {
      const distanceSq = (spot.x - p.x) ** 2 + (spot.z - p.z) ** 2;
      if (distanceSq < distanceLimitSq) {
        nearest = spot;
        distanceLimitSq = distanceSq;
      }
    }
    return nearest;
  }
  K.interactors = K.interactors || [];
  K.interactors.push({
    prompt() { const s = near(); return s ? L(`${NAMES[s.kind][0]} 하기`, `Use the ${NAMES[s.kind][1]}`) : null; },
    interact() {
      const s = near(); if (!s) return false;
      const now = Date.now();
      if (now < until) { K.toast(L("숨 좀 고르고 다시 해요.", "Catch your breath first.")); return true; }
      until = now + 15000;
      const c = K.combat; if (c && c.hp > 0) c.applyHealth(Math.min(c.maxHp, c.hp + 6));
      const LINE = { twist: ["허리를 좌우로 스무 번 돌렸다.", "Twenty twists left and right."], walker: ["하늘을 걷듯 다리를 휘저었다.", "You stride through the air."], bar: ["철봉에 매달려 세 개를 했다. 네 번째는 다음에.", "Three pull-ups. The fourth can wait."], wheel: ["바퀴를 끝까지 돌렸다. 어깨가 시원하다.", "You spin the wheel. Shoulders feel loose."] }[s.kind];
      let msg = L(LINE[0], LINE[1]) + L("  체력 +6", "  HP +6");
      if (day !== today()) { day = today(); try { localStorage.setItem(KEY, day); } catch (e) {} if (K.rpg) { K.rpg.addXP(4, L("야외 운동", "Outdoor workout")); msg += "  +4 XP"; } }
      K.toast(msg); K.emit && K.emit("propAction", { kind: "gym" });
      return true;
    }
  });
  K.outdoorGym = { spots };
});
