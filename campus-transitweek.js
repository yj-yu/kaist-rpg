/* campus-transitweek.js: 🗓️ 이번 주 교통 미션. 월요일마다 대중교통 미션 셋이 새로 나온다(주 번호로 섞음).
   - 미션 후보: 시내버스 N번, 지하철 N번, 타슈 N번, 서로 다른 동네 셋에 내리기, 새벽 첫차(5~7시) 타기, 30분 안에 버스와 지하철 갈아타기, 처음 가는 동네에 내리기.
   - 미션마다 XP 30과 2,000원(교통비 돌려받기 느낌). 셋 다 하면 XP 60 더, 칭호 단계.
   - 목표판에 남은 미션 하나(가장 가까운 것). 휴대폰 버스 앱 대신 목표판 줄을 누르면 창이 열린다.
   이벤트 transitWeek {id, all, week}
   API: KRPG.transitWeek = {open(), missions(), progress(id), state}  저장 "kaist.transitweek.v1"  끄기 ?transitweek=0 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]transitweek=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.transitweek.v1";
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  // id, 아이콘, 목표 수, 이름(n) 함수
  const POOL = {
    bus: ["🚌", 4, n => L(`시내버스 ${n}번 타기`, `Ride the city bus ${n} times`)],
    subway: ["🚇", 2, n => L(`지하철 ${n}번 타기`, `Ride the metro ${n} times`)],
    bike: ["🚲", 2, n => L(`타슈 ${n}번 타기`, `Ride a Tashu bike ${n} times`)],
    hoods: ["🏘️", 3, n => L(`서로 다른 동네 ${n}곳에 내리기`, `Get off in ${n} different neighborhoods`)],
    dawn: ["🌅", 1, () => L("새벽 5~7시 버스 타기", "Take a bus between 5 and 7 a.m.")],
    transfer: ["🔁", 1, () => L("30분 안에 버스와 지하철 갈아타기", "Transfer between bus and metro within 30 minutes")],
    fresh: ["🧭", 1, () => L("처음 가는 동네에 내리기", "Get off in a neighborhood for the first time")]
  };
  let S = { week: -1, ids: [], prog: {}, hoods: [], done: {}, weeks: 0, lastRide: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = Object.assign(S, o); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12, mins = () => d() * 1440 + h() * 60;
    const week = () => Math.floor(d() / 7); // 게임 0일은 월요일(3월 2일)
    function roll() {
      const w = week(); if (S.week === w) return;
      const keys = Object.keys(POOL).sort((a, b) => mix(w + ":tw:" + a) - mix(w + ":tw:" + b));
      S.week = w; S.ids = keys.slice(0, 3); S.prog = {}; S.hoods = []; S.done = {}; save();
    }
    roll();
    const need = id => POOL[id][1];
    function bump(id, n = 1, set) {
      roll(); if (!S.ids.includes(id) || S.done[id]) return;
      S.prog[id] = set != null ? set : (S.prog[id] || 0) + n;
      if (S.prog[id] >= need(id)) {
        S.done[id] = 1;
        K.rpg?.addXP?.(30, L("교통 미션", "Transit mission")); K.wallet?.earn?.(2000, L("교통 미션 보상", "Transit mission reward"));
        const all = S.ids.every(k => S.done[k]); if (all) { S.weeks++; K.rpg?.addXP?.(60, L("이번 주 교통 미션 완료", "Weekly transit missions complete")); }
        K.toast?.(`${POOL[id][0]} ` + L(`교통 미션 완료: ${POOL[id][2](need(id))}`, `Transit mission done: ${POOL[id][2](need(id))}`) + (all ? L(" 이번 주 셋 다!", " All three this week!") : ""), true);
        save(); K.emit("transitWeek", { id, all, week: S.week });
      } else save();
    }
    K.on("busRide", e => {
      if (!e) return; const mode = e.mode || "bus";
      if (mode === "taxi") return;
      if (mode === "bus") bump("bus"); else if (mode === "subway") bump("subway"); else if (mode === "bike") bump("bike");
      if (mode === "bus" && h() >= 5 && h() < 7) bump("dawn");
      if (e.to && e.to !== "kaist" && !S.hoods.includes(e.to)) { S.hoods.push(e.to); save(); bump("hoods", 0, S.hoods.length); }
      if (e.first) bump("fresh");
      const t = mins(), l = S.lastRide;
      if (l && (mode === "bus" || mode === "subway") && l.mode !== mode && (l.mode === "bus" || l.mode === "subway") && t - l.t <= 30) bump("transfer");
      S.lastRide = { mode, t }; save();
    });

    (K.goalHooks = K.goalHooks || []).push(() => {
      roll(); const left = S.ids.filter(k => !S.done[k]); if (!left.length) return null;
      const k = left.sort((a, b) => (need(b) - (S.prog[b] || 0) <= 0) - (need(a) - (S.prog[a] || 0) <= 0) || ((S.prog[b] || 0) / need(b)) - ((S.prog[a] || 0) / need(a)))[0];
      return { ic: "🗓️", color: "#48cae4", t: L(`이번 주 교통 미션 ${S.ids.length - left.length}/3`, `This week's transit missions ${S.ids.length - left.length}/3`), m: `${POOL[k][0]} ${POOL[k][2](need(k))} (${S.prog[k] || 0}/${need(k)})`, go: () => open(), later: true };
    });

    let dialog = null;
    function open() {
      roll();
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "transitweek"; document.body.append(dialog); }
      const parts = [el("h2", null, L("🗓️ 이번 주 교통 미션", "🗓️ This week's transit missions"))];
      for (const k of S.ids) { const p = el("p", S.done[k] ? "say" : null, `${S.done[k] ? "✅" : POOL[k][0]} ${POOL[k][2](need(k))}  ${Math.min(S.prog[k] || 0, need(k))}/${need(k)}`); p.dataset.mission = k; parts.push(p); }
      parts.push(el("p", "sub", L(`미션마다 XP 30, 2,000원. 셋 다 하면 XP 60 더. 모두 해낸 주 ${S.weeks}번`, `Each mission: 30 XP, 2,000 won. All three: 60 XP more. Perfect weeks: ${S.weeks}`)));
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    K.transitWeek = { open, missions: () => (roll(), S.ids.slice()), progress: id => S.prog[id] || 0, POOL, get state() { return S; } };
  });
})();
