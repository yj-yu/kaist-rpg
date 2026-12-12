/* campus-bikeride.js: 🚲 공공자전거 빌려 타기 (koreaworld-rpg 따릉이 대여를 KRPG로 다시 씀)
   campus-bike-share.js 대여소(K.bikeShare.spots)에 남은 자전거가 있으면 E로 빌린다. 타는 동안 걷기 속도가 1.6배(K.speedMul),
   발밑에 자전거 한 대(합친 메시 1개)가 따라온다. 아무 대여소에서나 E로 반납하면 요금을 낸다:
   게임 시각 60분까지 1,000원, 그 뒤 30분마다 500원. 버스나 차를 타면 그 자리에서 반납 처리한다.
   이벤트 bikeRide {m, min, fee}  API KRPG.bikeRide = {rent(spot), giveBack(), riding(), state}  끄기 ?bikeride=0 */
(function () {
  const K = window.KRPG; if (!K) return;
  if (/[?&]bikeride=0/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.bikeride.v1";
  let S = { rides: 0, m: 0 };
  try { const s = JSON.parse(localStorage.getItem(KEY) || "null"); if (s) S = { ...S, ...s }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const MUL = 1.6;

  K.onBuilt(() => {
    const T = K.T || window.THREE;
    let ride = null, mesh = null;
    const mins = () => K.clock?.minutes ?? Date.now() / 10000;
    const fee = min => 1000 + Math.max(0, Math.ceil((min - 60) / 30)) * 500;
    const spots = () => K.bikeShare?.spots || [];
    const nearSpot = r => { const p = K.player?.pos; if (!p) return null; return spots().find(s => (s.x - p.x) ** 2 + (s.z - p.z) ** 2 < r * r) || null; };
    function makeBike() {
      const g = new T.Group(), dark = new T.MeshLambertMaterial({ color: "#1c1c1c" }), lime = new T.MeshLambertMaterial({ color: "#c8d43a" });
      for (const z of [-.5, .5]) { const w = new T.Mesh(new T.TorusGeometry(.32, .035, 4, 14), dark); w.rotation.y = Math.PI / 2; w.position.set(0, .32, z); g.add(w); }
      const bar = (a, b, r, m) => { const d = new T.Vector3(...b).sub(new T.Vector3(...a)), c = new T.Mesh(new T.CylinderGeometry(r, r, d.length(), 5), m); c.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); c.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()); g.add(c); };
      bar([0, .32, 0], [0, .8, -.2], .03, lime); bar([0, .32, 0], [0, .65, .4], .03, lime); bar([0, .65, -.14], [0, .65, .4], .028, lime);
      bar([0, .8, -.2], [0, .32, -.5], .02, lime); bar([0, .65, .4], [0, .32, .5], .022, lime); bar([0, .65, .4], [0, .98, .38], .02, dark);
      bar([-.28, .98, .38], [.28, .98, .38], .016, dark);
      const seat = new T.Mesh(new T.BoxGeometry(.14, .06, .26), dark); seat.position.set(0, .84, -.2); g.add(seat);
      const basket = new T.Mesh(new T.BoxGeometry(.3, .18, .24), new T.MeshLambertMaterial({ color: "#3a9a4a" })); basket.position.set(0, .84, .62); g.add(basket);
      g.name = "rented-bike"; return g;
    }
    function rent(s) {
      if (ride || !T) return false;
      s = s || nearSpot(5.5); if (!s) return false;
      if (s.count <= 0) { K.toast?.("🚲 " + L("남은 자전거가 없어요.", "No bikes left here.")); return false; }
      if (K.wallet && K.wallet.balance() < 1000) { K.toast?.("🚲 " + L("기본요금 1,000원이 있어야 빌릴 수 있어요.", "You need 1,000 won to rent."), true); return false; }
      s.count--; if (s.mesh) s.mesh.count = s.count;
      ride = { t0: mins(), m: 0, last: [K.player.pos.x, K.player.pos.z] };
      if (!mesh) { mesh = makeBike(); K.scene.add(mesh); }
      mesh.visible = true; K.speedMul = MUL;
      K.toast?.("🚲 " + L("자전거를 빌렸어요. 아무 대여소에서나 E로 반납해요. 60분까지 1,000원.", "Bike rented. Return it at any dock with E. 1,000 won for the first 60 min."), true);
      K.refreshGoals?.(); return true;
    }
    function giveBack(s, why) {
      if (!ride) return null;
      const min = Math.max(0, Math.round(mins() - ride.t0)), f = fee(min), m = Math.round(ride.m);
      K.wallet?.spend?.(f, L("공공자전거", "Bike share"));
      if (s) { s.count = Math.min(8, s.count + 1); if (s.mesh) s.mesh.count = s.count; }
      ride = null; K.speedMul = 1; if (mesh) mesh.visible = false;
      S.rides++; S.m += m; save();
      const xp = Math.min(40, 5 + Math.floor(m / 100)); K.rpg?.addXP?.(xp, L("자전거", "Bike"));
      K.emit("bikeRide", { m, min, fee: f });
      K.toast?.("🚲 " + (why || L("반납했어요.", "Returned.")) + " " + L(`${m}m, ${min}분, 요금 ${K.wallet?.won?.(f) || f}. +${xp} XP`, `${m} m, ${min} min, fee ${K.wallet?.won?.(f) || f}. +${xp} XP`), true);
      K.refreshGoals?.(); return { m, min, fee: f };
    }
    K.on("busRide", () => { if (ride) giveBack(null, L("버스를 타느라 정류장 옆 대여소에 맡겼어요.", "Left it at the dock by the stop to take the bus.")); });
    let acc = 0;
    K.onFrame(dt => {
      if (!ride) return;
      const p = K.player.pos;
      if (K.vehicles?.active) { giveBack(null, L("차를 타느라 길가 대여소에 맡겼어요.", "Left it at a roadside dock to drive.")); return; }
      if (K.speedMul !== MUL) K.speedMul = MUL;
      mesh.position.set(p.x, p.y, p.z); mesh.rotation.y = K.player.yaw || 0;
      if ((acc += dt) < .5) return; acc = 0;
      const d = Math.hypot(p.x - ride.last[0], p.z - ride.last[1]); if (d < 60) ride.m += d; ride.last = [p.x, p.z];
    });
    (K.interactors = K.interactors || []).push({
      priority: 0.6,
      prompt: () => { const s = nearSpot(5.5); if (!s || document.querySelector("dialog[open]")) return null; return ride ? "🚲 " + L("자전거 반납", "Return bike") : s.count > 0 ? "🚲 " + L("자전거 빌리기 (1,000원)", "Rent a bike (1,000 won)") : null; },
      interact: () => { const s = nearSpot(5.5); if (!s) return false; return ride ? !!giveBack(s) : rent(s); }
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (!ride) return null;
      const min = Math.max(0, Math.round(mins() - ride.t0)), p = K.player.pos;
      const s = spots().slice().sort((a, b) => ((a.x - p.x) ** 2 + (a.z - p.z) ** 2) - ((b.x - p.x) ** 2 + (b.z - p.z) ** 2))[0];
      return { ic: "🚲", color: "#3a9a4a", t: L("자전거 타는 중", "Riding a bike"), m: L(`${min}분, 지금 반납하면 ${fee(min).toLocaleString()}원`, `${min} min, ${fee(min).toLocaleString()} won if returned now`), ...(s ? { x: s.x, z: s.z, place: L("가까운 대여소", "Nearest dock") } : {}) };
    });
    K.bikeRide = { rent, giveBack, riding: () => !!ride, fee, get state() { return S; } };
  });
})();
