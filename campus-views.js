/* campus-views.js: 🏔️ 전망 명소 도장 (koreaworld-rpg view-core를 KRPG로 다시 씀)
   대전 둘레 전망 자리에 걸어 올라가 카메라를 직접 3/4 바퀴(270도) 넘게 돌려 둘러보면 도장. 카메라는 절대 대신 돌리지 않는다.
   산(peak)은 그 둘레 250m 지형(K.hAt)에서 가장 높은 칸을 정상으로 다시 잡고, 정상 25m 안이면서 높이 6m 안이어야 한다.
   전망대(view)는 자리 40m 안이면 된다. "캠퍼스 꼭대기"는 캠퍼스 지형에서 가장 높은 칸을 찾아 쓴다.
   위치는 공개 지도에서 읽은 대략값(위도, 경도)이다. 좌표 변환: x = (경도-127.361)*cos(위도)*111320, z = -(위도-36.37)*110574.
   저장 localStorage "kaist.views.v1" {got:{id:시각}}
   이벤트 viewStamp {id, first}  API KRPG.views = {open(), list(), top(id), turned(), state}  끄기 ?views=0 */
(function () {
  const K = window.KRPG; if (!K) return;
  if (/[?&]views=0/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.views.v1";
  let S = { got: {} };
  try { const s = JSON.parse(localStorage.getItem(KEY) || "null"); if (s) S = { ...S, ...s, got: s.got || {} }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const XZ = (lat, lon) => [Math.round((lon - 127.361) * Math.cos(lat * Math.PI / 180) * 111320), Math.round(-(lat - 36.37) * 110574)];
  // [id, 이름, 영어, 종류, 위도, 경도, 한 줄]
  const RAW = [
    ["useongi", "우성이산", "Useongisan", "peak", 36.3815, 127.3735, ["캠퍼스 바로 옆 작은 산. 연구단지 지붕들이 한눈에 보인다.", "A small hill right by campus. The research park rooftops spread out below."]],
    ["hanbit", "한빛탑 광장", "Hanbit Tower Plaza", "view", 36.3765, 127.3876, ["엑스포의 상징 한빛탑 아래. 갑천 건너 둔산 빌딩 숲이 보인다.", "Below the Expo's Hanbit Tower. Dunsan's towers rise across the Gapcheon."]],
    ["expobridge", "엑스포다리", "Expo Bridge", "view", 36.3727, 127.3858, ["밤이면 불이 들어오는 다리. 강바람이 시원하다.", "A bridge that lights up at night. The river breeze is cool."]],
    ["dosolsan", "도솔산", "Dosolsan", "peak", 36.3418, 127.3530, ["월평동 뒤 낮은 산. 갑천이 크게 굽이치는 게 보인다.", "A low hill behind Wolpyeong. The Gapcheon makes a big bend below."]],
    ["gubongsan", "구봉산", "Gubongsan", "peak", 36.2948, 127.3428, ["아홉 봉우리 능선. 서남쪽 들판이 넓게 펼쳐진다.", "A ridge of nine peaks. Fields stretch wide to the southwest."]],
    ["bomunsan", "보문산 전망대", "Bomunsan Lookout", "peak", 36.3060, 127.4200, ["대전 사람들의 뒷동산. 원도심과 대전역이 발아래.", "Daejeon's backyard mountain. Old downtown and the station at your feet."]],
    ["sikjangsan", "식장산", "Sikjangsan", "peak", 36.3108, 127.4878, ["대전에서 손꼽히는 야경 명소. 해 뜰 때도 좋다.", "One of Daejeon's best night views. Sunrise is great too."]],
    ["gyejoksan", "계족산", "Gyejoksan", "peak", 36.3906, 127.4527, ["황톳길로 유명한 산. 대청호 쪽까지 보인다.", "Known for its red-clay trail. You can see toward Daecheong Lake."]]
  ];

  K.onBuilt(() => {
    const V = RAW.map(([id, n, en, kind, lat, lon, d]) => { const [x, z] = XZ(lat, lon); return { id, n, en, kind, x, z, d }; });
    // 캠퍼스 꼭대기: 캠퍼스 지형에서 가장 높은 칸
    try {
      const b = K.bounds; let best = null;
      if (Array.isArray(b)) for (let x = b[0] + 40; x < b[2] - 40; x += 20) for (let z = b[1] + 40; z < b[3] - 40; z += 20) { const h = K.hAt(x, z); if (Number.isFinite(h) && (!best || h > best.h)) best = { x, z, h }; }
      if (best) V.unshift({ id: "campustop", n: "캠퍼스 꼭대기", en: "Campus Summit", kind: "peak", x: best.x, z: best.z, d: ["캠퍼스에서 가장 높은 곳. 건물 지붕 사이로 연못이 반짝인다.", "The highest spot on campus. The pond glints between rooftops."] });
    } catch (e) {}
    const H = (x, z) => { const h = K.hAt?.(x, z); return Number.isFinite(h) ? h : null; };
    // 산 정상 다시 잡기 (지형을 읽을 수 있을 때 한 번)
    function top(v) {
      if (v.kind !== "peak") return v;
      if (v.top && v.top.h != null) return v.top;
      let best = null;
      for (let dx = -250; dx <= 250; dx += 12) for (let dz = -250; dz <= 250; dz += 12) {
        if (dx * dx + dz * dz > 250 * 250) continue;
        const h = H(v.x + dx, v.z + dz); if (h != null && (!best || h > best.h)) best = { x: v.x + dx, z: v.z + dz, h };
      }
      if (best) v.top = best;
      return best || v;
    }
    const list = () => V;
    let near = null, turn = 0, lastYaw = null, acc = 0;
    function atTop(v, p) {
      if (v.kind !== "peak") return Math.hypot(p.x - v.x, p.z - v.z) < 40;
      const t = top(v); if (!t || t.h == null) return false;
      const here = H(p.x, p.z);
      return Math.hypot(p.x - t.x, p.z - t.z) < 25 && here != null && t.h - here < 6;
    }
    K.onFrame(() => {
      const now = performance.now(); if (now - acc < 120) return; acc = now;
      const p = K.player?.pos; if (!p) return;
      const v = V.find(v => Math.hypot(p.x - v.x, p.z - v.z) < 600) || null;
      if (v !== near) { near = v; turn = 0; lastYaw = null; if (v) K.refreshGoals?.(); }
      if (!v) return;
      if (!atTop(v, p)) { turn = 0; lastYaw = null; return; }
      const y = K.player.cam?.yaw; if (!Number.isFinite(y)) return;
      if (lastYaw == null) { lastYaw = y; if (!v.hinted) { v.hinted = true; K.toast?.("🏔️ " + L(`${v.n}에 섰어요. 천천히 한 바퀴 둘러봐요.`, `You're at ${v.en}. Slowly look all around.`)); } return; }
      const d = Math.atan2(Math.sin(y - lastYaw), Math.cos(y - lastYaw)); lastYaw = y; turn += Math.abs(d);
      if (turn >= Math.PI * 1.5) { turn = -1e9; stamp(v); }
    });
    function stamp(v) {
      const first = !S.got[v.id]; S.got[v.id] = S.got[v.id] || Date.now(); save();
      if (first) K.rpg?.addXP?.(60, L("전망 도장", "View stamp"));
      K.life?.note?.("🏔️", `${v.n}에서 한 바퀴 둘러봤다.`, `Took in the view from ${v.en}.`); K.life?.add?.("fun", 20);
      K.emit("viewStamp", { id: v.id, first });
      K.toast?.("🏔️ " + L(`${v.n} 도장! ${v.d[0]}${first ? " +60 XP" : ""}`, `${v.en} stamp! ${v.d[1]}${first ? " +60 XP" : ""}`), true);
      K.refreshGoals?.(); return first;
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (!near) return null; const p = K.player.pos, t = top(near);
      const done = !!S.got[near.id], h = H(p.x, p.z), dh = near.kind === "peak" && t.h != null && h != null ? Math.round(t.h - h) : null;
      return { ic: "🏔️", color: "#5a8f6a", t: L(`전망: ${near.n}${done ? " (도장 있음)" : ""}`, `View: ${near.en}${done ? " (stamped)" : ""}`), m: L(`${Math.round(Math.hypot(p.x - t.x, p.z - t.z))}m${dh != null && dh > 2 ? `, ${dh}m 더 오르기` : ""}. 정상에서 화면을 한 바퀴 돌려요`, `${Math.round(Math.hypot(p.x - t.x, p.z - t.z))} m${dh != null && dh > 2 ? `, climb ${dh} m more` : ""}. Turn the camera all around at the top`), x: t.x, z: t.z, place: L(near.n, near.en) };
    });
    let dialog = null;
    const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
    function open() {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "views"; dialog.addEventListener("click", e => { if (e.target === dialog) dialog.close(); }); document.body.append(dialog); }
      const n = V.filter(v => S.got[v.id]).length;
      const parts = [el("h2", null, "🏔️ " + L("전망 명소 도장", "Viewpoint Stamps")), el("p", "sub", L(`${n}/${V.length}. 걸어 올라가 화면을 한 바퀴 돌려 둘러보면 도장. 🚕 택시로 산 아래까지 갈 수 있어요. 위치는 대략값이에요.`, `${n}/${V.length}. Climb up and turn the view all around for a stamp. A 🚕 taxi gets you to the foot. Locations are approximate.`))];
      const ul = el("ul"); ul.style.cssText = "list-style:none;padding:0";
      for (const v of V) {
        const li = el("li"); li.style.cssText = "padding:6px 0;border-bottom:1px solid #ffffff14";
        li.append(document.createTextNode(`${S.got[v.id] ? "✅" : "⬜"} ${L(v.n, v.en)} `));
        const b = el("button", null, L("길 안내", "Guide")); b.type = "button"; b.style.marginLeft = "6px"; b.onclick = () => { dialog.close(); const t = top(v); K.gwanakUI?.guideToStop?.({ x: t.x, z: t.z, name: v.n, en: v.en }); };
        li.append(b); ul.append(li);
      }
      const r = el("div", "row"), c = el("button", null, L("닫기", "Close")); c.type = "button"; c.onclick = () => dialog.close(); r.append(c);
      dialog.replaceChildren(...parts, ul, r); if (!dialog.open) dialog.showModal();
    }
    K.views = { open, list, top, stamp, turned: () => turn, near: () => near, get state() { return S; } };
  });
})();
