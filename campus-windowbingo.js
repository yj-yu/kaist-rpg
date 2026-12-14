/* campus-windowbingo.js: 🚌 창밖 빙고(휴대폰 앱 wbingo, 시내 탭). 달마다 4x4 판, 시내버스나 지하철을 타면 창밖 풍경 칸이 찍힌다.
   - 풍경 스물(왜가리, 지하철 출입구, 한빛탑, 시장 좌판 등). 풍경마다 보이는 동네가 정해져 있다. 그달 판은 그중 열여섯(seed).
   - 탈 때마다(busRide, mode bus 또는 subway) 출발 동네와 도착 동네에서 보이는 칸 가운데 아직 안 찍힌 것 하나가 찍힌다(seed로 하나).
   - 줄(가로, 세로, 대각 열 줄) 하나마다 XP 25, 판을 다 채우면 교통비 돌려받기 3000원(wallet.earn)과 칭호.
   - 같은 동네만 오가면 금방 막힌다. 판에 맞춰 동네를 골라 타야 한다. 앱에 칸마다 보이는 동네를 적어 준다.
   - lines(marked)과 visible(sight, hood)는 순수 함수.
   이벤트 windowBingo {sight, line, full}
   API: KRPG.windowBingo = {open(), card(), mark(from, to), lines, visible, SIGHTS, state}  저장 "kaist.windowbingo.v1"  끄기 ?windowbingo=0 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]windowbingo=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), P = a => L(a[0], a[1]);
  const KEY = "kaist.windowbingo.v1";
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const Y = "yuseong-center", N = "noeun", DR = "doryong-sinseong", G = "gwanpyeong-jeonmin", DT = "dunsan-tanbang", W = "wolpyeong-galma", DA = "doan-gwanjeo", E = "daeheung-eunhaeng-seonhwa", ST = "station-market", YJ = "yongjeon-gayang", SC = "daedeok-songchon", JS = "junggu-south";
  const SIGHTS = [
    ["🪶", ["왜가리", "Grey heron"], [DA, W, G]], ["🚇", ["지하철 출입구", "Metro entrance"], [N, Y, W, DT, E, ST]], ["🗼", ["한빛탑", "Hanbit Tower"], [DR, DT]],
    ["🐟", ["시장 생선 좌판", "Market fish stall"], [ST, JS, YJ]], ["♨️", ["온천 족욕장", "Hot spring footbath"], [Y]], ["⛪", ["오래된 성당 종탑", "Old church belfry"], [E, ST]],
    ["⛰️", ["산 능선", "Mountain ridge"], [SC, JS, Y]], ["🏢", ["아파트 숲", "Apartment forest"], [N, DA, DT, G]], ["🌉", ["갑천 다리", "Gapcheon bridge"], [DR, DT, W, DA]],
    ["🛝", ["놀이터", "Playground"], [G, N, SC, YJ]], ["🎸", ["거리 공연", "Street busker"], [E, Y]], ["💐", ["꽃집 앞 양동이", "Flower buckets"], [E, DT, YJ]],
    ["🚧", ["트램 공사 가림막", "Tram works fence"], [DA, DT, W, JS]], ["🚲", ["타슈 정류장", "Tashu station"], [DR, Y, DT, N, W]], ["🧺", ["옥상 빨래", "Rooftop laundry"], [ST, JS, SC, YJ]],
    ["🏛️", ["시청 광장", "City Hall plaza"], [DT]], ["🎡", ["놀이공원 관람차", "Amusement park wheel"], [JS]], ["🚂", ["기차 지붕", "Train roofs"], [ST, SC]],
    ["🧑‍🔬", ["연구소 정문", "Research institute gate"], [DR, G, Y]], ["🦢", ["호수 오리배", "Swan boats on the lake"], [DA]]
  ];
  const visible = (i, hood) => SIGHTS[i][2].includes(hood);
  const LINES = [...[0, 1, 2, 3].map(r => [0, 1, 2, 3].map(c => r * 4 + c)), ...[0, 1, 2, 3].map(c => [0, 1, 2, 3].map(r => r * 4 + c)), [0, 5, 10, 15], [3, 6, 9, 12]];
  const lines = marked => LINES.filter(l => l.every(k => marked[k])).length;
  let S = { key: null, card: [], marked: [], lines: 0, full: 0, rides: 0, total: 0, done: [] };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {};
    const key = () => `${cal().year || 0}-${cal().month || 0}`;
    const pname = id => K.transit?.nameOf?.(id) || id;
    function card() {
      if (S.key !== key()) {
        const k = key(); S.key = k; S.card = SIGHTS.map((_, i) => i).sort((a, b) => mix(k + (a * 7919 + a)) - mix(k + (b * 7919 + b))).slice(0, 16); S.marked = Array(16).fill(0); S.lines = 0; S.rides = 0; save();
      }
      return S.card;
    }
    function mark(from, to) {
      card(); const hoods = [from, to].filter(Boolean);
      const cand = S.card.map((s, k) => k).filter(k => !S.marked[k] && hoods.some(h => visible(S.card[k], h)));
      S.rides++;
      if (!cand.length) { save(); return null; }
      const k = cand[mix(S.key + "r" + S.rides) % cand.length]; S.marked[k] = 1; S.total++;
      const n = lines(S.marked), newLine = n > S.lines, full = S.marked.every(Boolean) && !S.done.includes(S.key);
      if (newLine) { K.rpg?.addXP?.((n - S.lines) * 25, L("창밖 빙고 줄", "Window bingo line")); S.lines = n; }
      if (full) { S.full++; S.done.push(S.key); if (S.done.length > 24) S.done.shift(); K.wallet?.earn?.(3000, L("창밖 빙고 교통비", "Window bingo fare refund")); }
      save();
      K.emit("windowBingo", { sight: S.card[k], line: newLine, full });
      return { k, sight: S.card[k], newLine, full };
    }
    K.on("busRide", e => {
      if (!e || !(e.mode === "bus" || e.mode === "subway")) return;
      const r = mark(e.from, e.to); if (!r) return;
      const s = SIGHTS[r.sight];
      setTimeout(() => K.toast?.(`🚌 ${L("창밖 빙고", "Window bingo")}: ${s[0]} ${P(s[1])}` + (r.full ? L(" 판을 다 채웠다! 교통비 3000원.", " Card complete! ₩3,000 fare refund.") : r.newLine ? L(" 한 줄 완성!", " Line complete!") : "")), 2600);
    });

    let dialog = null;
    function open() {
      card();
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "windowbingo"; document.body.append(dialog); }
      const parts = [el("h2", null, L(`🚌 창밖 빙고 ${cal().month || ""}월`, `🚌 Window bingo, month ${cal().month || ""}`))];
      parts.push(el("p", "sub", L(`시내버스나 지하철을 타면 출발, 도착 동네에서 보이는 칸이 하나씩 찍혀요. 줄 ${S.lines}/10, 판 완성 ${S.full}번`, `Ride a city bus or the metro and one square visible at either end gets marked. Lines ${S.lines}/10, cards done ${S.full}`)));
      const g = el("div"); g.style.cssText = "display:grid;grid-template-columns:repeat(4,1fr);gap:4px";
      S.card.forEach((i, k) => { const c = el("div", null); c.style.cssText = `padding:6px 2px;border-radius:8px;text-align:center;font-size:12px;line-height:1.25;background:${S.marked[k] ? "rgba(120,200,140,.35)" : "rgba(255,255,255,.06)"}`; c.dataset.cell = k; c.append(el("div", null, SIGHTS[i][0]), el("div", null, P(SIGHTS[i][1]))); if (!S.marked[k]) { const w = el("div", "sub", SIGHTS[i][2].slice(0, 2).map(pname).join(", ") + (SIGHTS[i][2].length > 2 ? "…" : "")); w.style.fontSize = "10px"; c.append(w); } g.append(c); });
      parts.push(g);
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    K.windowBingo = { open, card, mark, lines, visible, SIGHTS, get state() { return S; } };
  });
})();
