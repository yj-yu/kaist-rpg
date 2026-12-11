/* campus-busarrive.js: 🚌 시내버스가 정류장에 실제로 들어온다. campus-transit.js가 타기 전에 arrive(pos), 내린 뒤 depart(pos)를 부른다.
   - 버스 모양은 OLEV 모형(K.makeOlevModel)을 시내버스 색으로 칠해 한 번만 만들고 다시 쓴다(탈 때만 장면에 있음).
   - 가까운 찻길(K.roadAt 차도)을 찾아 길 방향으로 25m 밖에서 미끄러져 들어와 멈추고, 내린 뒤에는 앞으로 떠난다.
   API: KRPG.busArrive = {arrive(pos) → Promise, depart(pos), mesh}  끄기: ?busarrive=0 */
(function () {
  "use strict";
  if (/[?&]busarrive=0\b/.test(location.search)) return;
  const K = window.KRPG;
  const CAR = /^(primary|secondary|tertiary|residential|unclassified|service|trunk)(_link)?$/;
  K.onBuilt(function () {
    const T = K.T || window.THREE;
    let mesh = null, anim = null;
    function make() {
      if (mesh || !K.makeOlevModel) return mesh;
      mesh = K.makeOlevModel(T, { width: 2.5, length: 11, height: 3.2 });
      mesh.traverse(o => { if (o.isMesh && o.material?.vertexColors) { o.material = o.material.clone(); o.material.color.set("#6fbf8f"); } });
      mesh.visible = false; K.scene.add(mesh);
      return mesh;
    }
    const isRoad = (x, z) => { try { const r = K.roadAt(x, z); return !!r && CAR.test(r.type || ""); } catch (e) { return false; } };
    // 가까운 찻길 점과 그 방향
    function roadNear(p) {
      let best = null;
      for (let r = 2; r <= 22 && !best; r += 2) for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, x = p.x + r * Math.cos(a), z = p.z + r * Math.sin(a); if (isRoad(x, z)) { best = { x, z }; break; } }
      if (!best) return null;
      // 길 방향: 이 점에서 가장 멀리 길이 이어지는 쪽
      let yaw = 0, far = -1;
      for (let i = 0; i < 18; i++) { const a = i * Math.PI / 18; let n = 0; for (let s = 2; s <= 20; s += 2) { if (isRoad(best.x + Math.sin(a) * s, best.z + Math.cos(a) * s) && isRoad(best.x - Math.sin(a) * s, best.z - Math.cos(a) * s)) n++; else break; } if (n > far) { far = n; yaw = a; } }
      return { ...best, yaw };
    }
    const ground = (x, z) => { try { return K.walkHeightAt ? K.walkHeightAt(x, z) : K.hAt(x, z); } catch (e) { return 0; } };
    function play(from, to, yaw, sec, hide) {
      return new Promise(res => {
        const m = make(); if (!m) return res();
        m.visible = true; m.rotation.set(0, yaw, 0);
        anim = { t: 0, sec, from, to, res, hide };
      });
    }
    K.onFrame(dt => {
      if (!anim || !mesh) return;
      anim.t += dt; const k = Math.min(1, anim.t / anim.sec), e = anim.hide ? k * k : 1 - (1 - k) * (1 - k);
      const x = anim.from.x + (anim.to.x - anim.from.x) * e, z = anim.from.z + (anim.to.z - anim.from.z) * e;
      mesh.position.set(x, ground(x, z), z);
      if (k >= 1) { const a = anim; anim = null; if (a.hide) mesh.visible = false; a.res(); }
    });
    async function arrive(p) {
      const r = roadNear(p); if (!r || !make()) return;
      // 버스 앞이 지나갈 방향(정류장 쪽이 오른편이 되게)
      let yaw = r.yaw; const side = Math.sin(yaw) * (p.z - r.z) - Math.cos(yaw) * (p.x - r.x); if (side > 0) yaw += Math.PI;
      const fx = Math.sin(yaw), fz = Math.cos(yaw);
      await play({ x: r.x - fx * 28, z: r.z - fz * 28 }, { x: r.x, z: r.z }, yaw, 1.6, false);
      await new Promise(res => setTimeout(res, 500));
    }
    function depart(p) {
      const r = roadNear(p); if (!r || !make()) return;
      let yaw = r.yaw; const side = Math.sin(yaw) * (p.z - r.z) - Math.cos(yaw) * (p.x - r.x); if (side > 0) yaw += Math.PI;
      const fx = Math.sin(yaw), fz = Math.cos(yaw);
      mesh.position.set(r.x, ground(r.x, r.z), r.z);
      play({ x: r.x, z: r.z }, { x: r.x + fx * 40, z: r.z + fz * 40 }, yaw, 2.4, true);
    }
    K.busArrive = { arrive, depart, roadNear, get mesh() { return mesh; } };
  });
})();
