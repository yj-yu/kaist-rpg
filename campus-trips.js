/* campus-trips.js: 🧳 이동 기록과 🎟️ 대전 교통 패스 (koreaworld-rpg trip-core, transit-pass를 KRPG로 다시 씀)
   이동 거리를 수단별로 센다: 걷기, 자전거(K.bikeRide 타는 중), 운전, OLEV 셔틀 운전(K.shuttleJob.vehicle), 버스, 지하철, 택시.
   걷기와 운전은 프레임마다 움직인 거리(한 번에 60m 넘게 뛰면 순간이동으로 보고 뺀다), 버스, 지하철, 택시는 탈 때 직선 거리.
   교통 패스: 버스, 지하철, 택시, 공공자전거, 운전, OLEV 셔틀 여섯 칸 중 다섯을 채우면 완성(+100 XP).
   저장 localStorage "kaist.trips.v1" {m:{mode:미터}, n:{mode:횟수}, pass:{mode:시각}, done}
   이벤트 passStamp {mode}, passDone  API KRPG.trips = {open(), total(), state}  끄기 ?trips=0 */
(function () {
  const K = window.KRPG; if (!K) return;
  if (/[?&]trips=0/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.trips.v1";
  let S = { m: {}, n: {}, pass: {}, done: false };
  try { const s = JSON.parse(localStorage.getItem(KEY) || "null"); if (s) S = { ...S, ...s, m: s.m || {}, n: s.n || {}, pass: s.pass || {} }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const MODES = { walk: ["🚶", ["걷기", "Walking"]], bike: ["🚲", ["공공자전거", "Bike share"]], car: ["🚗", ["운전", "Driving"]], shuttle: ["🚌", ["OLEV 셔틀", "OLEV shuttle"]], bus: ["🚍", ["시내버스", "City bus"]], subway: ["🚇", ["도시철도", "Metro"]], taxi: ["🚕", ["택시", "Taxi"]] };
  const PASS = ["bus", "subway", "taxi", "bike", "car", "shuttle"], GOAL = 5;

  K.onBuilt(() => {
    let last = null, dirty = false, acc = 0, savedAt = 0;
    const add = (mode, m) => { if (!(m > 0)) return; S.m[mode] = (S.m[mode] || 0) + m; dirty = true; };
    function stamp(mode) {
      if (!PASS.includes(mode) || S.pass[mode]) return;
      S.pass[mode] = Date.now(); save();
      K.emit("passStamp", { mode });
      const got = PASS.filter(k => S.pass[k]).length;
      K.toast?.(`🎟️ ${MODES[mode][0]} ` + L(`교통 패스 도장: ${MODES[mode][1][0]} (${got}/${GOAL})`, `Transit pass stamp: ${MODES[mode][1][1]} (${got}/${GOAL})`));
      if (!S.done && got >= GOAL) {
        S.done = true; save(); K.rpg?.addXP?.(100, L("교통 패스", "Transit pass")); K.emit("passDone", {});
        K.toast?.("🎟️ " + L("대전 교통 패스 완성! 이 도시를 다 탈 줄 알게 됐어요. +100 XP", "Daejeon transit pass complete! You can ride it all now. +100 XP"), true);
      }
    }
    function mode() {
      const v = K.vehicles?.active;
      if (v) return v === K.shuttleJob?.vehicle ? "shuttle" : "car";
      if (K.bikeRide?.riding?.()) return "bike";
      return "walk";
    }
    let cur = null;
    K.onFrame(() => {
      const now = performance.now(); if (now - acc < 250) return; acc = now;
      const p = K.player?.pos; if (!p) return;
      const md = mode();
      if (last) { const d = Math.hypot(p.x - last[0], p.z - last[1]); if (d < 60) add(md, d); }
      last = [p.x, p.z];
      if (md !== cur) { if (md === "car" || md === "shuttle") { S.n[md] = (S.n[md] || 0) + 1; stamp(md); dirty = true; } cur = md; }
      if (dirty && now - savedAt > 10000) { save(); dirty = false; savedAt = now; }
    });
    // 순간 이동(버스, 지하철, 택시)은 이벤트가 오는 순간 마지막 자리에서 직선 거리
    const jump = () => { const p = K.player?.pos; if (!p || !last) return 0; const d = Math.hypot(p.x - last[0], p.z - last[1]); last = [p.x, p.z]; return d; };
    K.on("busRide", e => {
      const md = e?.mode === "subway" ? "subway" : e?.mode === "taxi" ? null : e?.mode === "bus" ? "bus" : null; if (!md) return;
      add(md, jump()); S.n[md] = (S.n[md] || 0) + 1; stamp(md); save();
    });
    K.on("taxiRide", e => { add("taxi", e?.m || jump()); last = K.player?.pos ? [K.player.pos.x, K.player.pos.z] : last; S.n.taxi = (S.n.taxi || 0) + 1; stamp("taxi"); save(); });
    K.on("bikeRide", () => { S.n.bike = (S.n.bike || 0) + 1; stamp("bike"); save(); });
    const total = () => Object.values(S.m).reduce((a, b) => a + b, 0);
    const km = m => (m / 1000).toFixed(m < 10000 ? 2 : 1);
    let dialog = null;
    const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
    function open() {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "trips"; dialog.addEventListener("click", e => { if (e.target === dialog) dialog.close(); }); document.body.append(dialog); }
      const parts = [el("h2", null, "🧳 " + L("이동 기록", "Trips")), el("p", "sub", L(`모두 ${km(total())}km`, `${km(total())} km in total`))];
      const ul = el("ul"); ul.style.cssText = "list-style:none;padding:0";
      for (const [k, [ic, n]] of Object.entries(MODES)) { const li = el("li", null, `${ic} ${L(n[0], n[1])}: ${km(S.m[k] || 0)}km${S.n[k] ? L(`, ${S.n[k]}번`, `, ${S.n[k]} times`) : ""}`); li.style.padding = "3px 0"; ul.append(li); }
      parts.push(ul, el("h3", null, "🎟️ " + L(`대전 교통 패스 ${PASS.filter(k => S.pass[k]).length}/${GOAL}${S.done ? " 완성" : ""}`, `Daejeon transit pass ${PASS.filter(k => S.pass[k]).length}/${GOAL}${S.done ? " complete" : ""}`)));
      const row = el("div"); row.style.cssText = "display:flex;gap:8px;flex-wrap:wrap;font-size:22px";
      for (const k of PASS) { const s = el("span", null, MODES[k][0]); s.title = L(MODES[k][1][0], MODES[k][1][1]); s.style.opacity = S.pass[k] ? "1" : ".25"; s.dataset.pass = k; row.append(s); }
      parts.push(row, el("p", "sub", L("여섯 가지 탈것 중 다섯을 타 보면 완성.", "Ride five of the six to complete it.")));
      const r = el("div", "row"), c = el("button", null, L("닫기", "Close")); c.type = "button"; c.onclick = () => dialog.close(); r.append(c); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    addEventListener("pagehide", save);
    K.trips = { open, total, stamp, get state() { return S; } };
  });
})();
