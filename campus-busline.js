/* campus-busline.js: 🚏 버스 노선 수첩. 시내버스(busRide mode bus)로 두 동네 사이를 오가면 그 구간 노선 번호를 수첩에 적는다.
   - 노선은 두 곳(KAIST와 시내 12동네, 13곳) 사이마다 하나, 모두 78개. 거리로 종류가 정해진다:
     6km 넘으면 급행(빨강, "급행 N"), 3~6km 간선(파랑, 세 자리), 3km 안 지선(초록, 두 자리). 번호는 게임 속 번호(실제 노선과 다름).
   - 처음 탄 노선은 알림과 XP 10. 5, 15, 30, 50개마다 칭호 셈(busLine 이벤트). 종류 셋을 다 타 보면 XP 40 더.
   - 📱 노선 수첩(시내 탭): 종류별로 탄 노선과 횟수, 지금 동네에서 아직 안 탄 노선 하나 추천.
   - line(a, b, pos) -> {key, num, type, km} 순수 함수(a, b 순서 상관없음).
   이벤트 busLine {key, num, type, n, first}
   API: KRPG.busLine = {open(), line, ride(from, to), state}  저장 "kaist.busline.v1"  끄기 ?busline=0 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]busline=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.busline.v1", HOME = { x: 168.7, z: 540.8 };
  const HOODS = ["noeun", "doan-gwanjeo", "dunsan-tanbang", "yuseong-center", "wolpyeong-galma", "gwanpyeong-jeonmin", "daedeok-songchon", "yongjeon-gayang", "junggu-south", "station-market", "daeheung-eunhaeng-seonhwa", "doryong-sinseong"];
  const TYPES = { x: { ic: "🟥", n: ["급행", "Express"] }, m: { ic: "🟦", n: ["간선", "Trunk"] }, b: { ic: "🟩", n: ["지선", "Feeder"] } };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  // pos: id -> {x, z}. 없는 곳은 KAIST 정문
  function line(a, b, pos) {
    const [p, q] = [a, b].sort(), key = p + "|" + q;
    const A = pos[p] || HOME, B = pos[q] || HOME, km = Math.hypot(A.x - B.x, A.z - B.z) / 1000;
    const h = mix("line:" + key), type = km > 6 ? "x" : km >= 3 ? "m" : "b";
    const num = type === "x" ? String(1 + h % 9) : type === "m" ? String(100 * (1 + h % 9) + (h >>> 8) % 100) : String(10 + (h >>> 4) % 90);
    return { key, num, type, km: Math.round(km * 10) / 10 };
  }
  let S = { got: {}, types: {}, bonus: false };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o, got: o.got || {}, types: o.types || {} }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const pos = () => { const o = {}; for (const p of K.transit?.places?.() || []) o[p.id] = { x: p.x, z: p.z }; return o; };
    const node = id => HOODS.includes(id) ? id : "kaist";
    const name = id => id === "kaist" ? L("KAIST", "KAIST") : (K.transit?.nameOf?.(id) || id);
    const label = ln => ln.type === "x" ? L(`급행 ${ln.num}`, `Express ${ln.num}`) : L(`${ln.num}번`, `No. ${ln.num}`);
    function ride(from, to) {
      const a = node(from), b = node(to); if (a === b) return null;
      const ln = line(a, b, pos()), g = S.got[ln.key], first = !g;
      S.got[ln.key] = { n: (g?.n || 0) + 1, num: ln.num, type: ln.type };
      if (first) S.types[ln.type] = (S.types[ln.type] || 0) + 1;
      const n = Object.keys(S.got).length; save();
      if (first) {
        K.rpg?.addXP?.(10, L("새 버스 노선", "New bus line"));
        setTimeout(() => K.toast?.(`🚏 ${TYPES[ln.type].ic} ` + L(`${label(ln)} 처음 타 봄 (노선 ${n}/78)`, `First ride on ${label(ln)} (${n}/78 lines)`)), 2600);
        if (!S.bonus && S.types.x && S.types.m && S.types.b) { S.bonus = true; save(); K.rpg?.addXP?.(40, L("버스 세 종류", "All three bus types")); }
      }
      K.emit("busLine", { key: ln.key, num: ln.num, type: ln.type, n, first });
      return { ...ln, n, first };
    }
    K.on("busRide", e => { if (!e || (e.mode && e.mode !== "bus")) return; ride(e.from, e.to); });

    let dialog = null;
    function open() {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "busline"; document.body.append(dialog); }
      const P = pos(), parts = [], n = Object.keys(S.got).length;
      parts.push(el("p", "sub", L(`탄 노선 ${n}/78. 급행 🟥, 간선 🟦, 지선 🟩`, `${n}/78 lines ridden. Express 🟥, trunk 🟦, feeder 🟩`)));
      for (const t of ["x", "m", "b"]) {
        const rows = Object.entries(S.got).filter(([, g]) => g.type === t);
        parts.push(el("h3", null, `${TYPES[t].ic} ${L(TYPES[t].n[0], TYPES[t].n[1])} ${rows.length}`));
        if (!rows.length) { parts.push(el("p", "sub", L("아직 없음", "None yet"))); continue; }
        const ul = el("ul");
        rows.sort((a, b) => b[1].n - a[1].n).forEach(([k, g]) => { const [a, b] = k.split("|"); ul.append(el("li", null, `${label({ num: g.num, type: t })}  ${name(a)} ↔ ${name(b)}  ×${g.n}`)); });
        parts.push(ul);
      }
      const here = node(K.transit?.state?.last?.at || "kaist");
      const todo = ["kaist", ...HOODS].filter(id => id !== here).map(id => line(here, id, P)).filter(ln => !S.got[ln.key]);
      if (todo.length) { const ln = todo[mix("pick:" + here + ":" + n) % todo.length], other = ln.key.split("|").find(x => x !== here); parts.push(el("p", "letter", L(`아직 안 탄 노선: ${TYPES[ln.type].ic} ${label(ln)} ${name(here)} → ${name(other)} (${ln.km}km)`, `A line you haven't ridden: ${TYPES[ln.type].ic} ${label(ln)} ${name(here)} → ${name(other)} (${ln.km} km)`))); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🚏 버스 노선 수첩", "🚏 Bus line notebook")), ...parts); if (!dialog.open) dialog.showModal();
    }
    K.busLine = { open, line, ride, get state() { return S; } };
  });
})();
