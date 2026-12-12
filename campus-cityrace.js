/* campus-cityrace.js: 🏁 한결과 시내 도착 경주. 레벨 2부터 한 주에 한 번쯤(9~19시, 캠퍼스 안) 라이벌 한결이 도전장을 보낸다: "누가 먼저 ○○ 동네에 가나."
   - 받으면 그 자리에서 출발. 게임 시각으로 잰다. 한결은 버스로 간다(거리/300+5분의 1.2배 + 정류장까지 4분).
   - 나는 시내버스, 도시철도, 타슈, 택시 아무거나(택시면 한결이 "그건 돈으로 이긴 거야" 하고 투덜댄다). 그 동네 260m 안에 닿으면 끝.
   - 이기면 XP 50, 지면 XP 15. rivalDuel {kind:"race"}. 세 시간 넘으면 한결이 먼저 도착해 끝.
   이벤트 cityRace {to, win, mine, his, taxi}
   API: KRPG.cityRace = {offer(to), accept(), cur, state}  저장 "kaist.cityrace.v1"  끄기 ?cityrace=0, 시험 ?racenow=1(곧바로 도전장) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]cityrace=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.cityrace.v1", NOW = /[?&]racenow=1\b/.test(location.search);
  let S = { week: -1, n: 0, w: 0, cur: null, offer: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const TARGETS = ["yuseong-center", "noeun", "dunsan-tanbang", "wolpyeong-galma", "doryong-sinseong", "daeheung-eunhaeng-seonhwa", "station-market"];

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12, mins = () => d() * 1440 + Math.round(h() * 60);
    const lv = () => K.rpg?.level?.() ?? 1;
    const place = id => (K.transit?.places?.() || []).find(p => p.id === id);
    const pname = id => K.transit?.nameOf?.(id) || id;
    const onCampus = () => { const p = K.player?.pos; return !!p && Math.hypot(p.x - 100, p.z - 50) < 900; };
    let taxi = false;
    function offer(to) {
      if (S.cur || S.offer) return null;
      to = to || TARGETS[(d() * 7 + S.n) % TARGETS.length];
      S.offer = { to, day: d() }; S.week = Math.floor(d() / 7); save();
      K.toast?.(L(`😼 한결: "${pname(to)}까지 누가 먼저 가나 붙자. 목표판에서 받아. 지는 사람이 음료수!"`, `😼 Hangyeol: "Race you to ${pname(to)}. Accept on the goals panel. Loser buys drinks!"`), true);
      return S.offer;
    }
    function accept() {
      const o = S.offer; if (!o || S.cur) return null;
      const q = place(o.to), p = K.player?.pos; if (!q || !p) return null;
      const dist = Math.hypot(q.x - p.x, q.z - p.z), his = Math.round((dist / 300 + 5) * 1.2) + 4;
      S.cur = { to: o.to, t0: mins(), his }; S.offer = null; taxi = false; save();
      K.toast?.(L(`🏁 출발! 한결은 버스로 간다(예상 ${his}분). 아무 교통이나 타요.`, `🏁 Go! Hangyeol takes the bus (about ${his} min). Use any transport.`), true);
      return S.cur;
    }
    function end(win, mine) {
      const c = S.cur; S.cur = null; S.n++; if (win) S.w++; save();
      K.rpg?.addXP?.(win ? 50 : 15, L("한결과 시내 경주", "City race with Hangyeol"));
      const line = win ? (taxi ? L(`😼 한결: "택시는 돈으로 이긴 거잖아... 그래도 진 건 진 거다. 음료수 살게."`, `😼 Hangyeol: "A taxi is just winning with money... but a loss is a loss. Drinks on me."`) : L(`😼 한결: "${mine}분? 환승을 어떻게 한 거야. 다음엔 노선도 외워 온다."`, `😼 Hangyeol: "${mine} minutes? How'd you transfer that fast? I'm memorizing the map next time."`)) : L(`😼 한결: "${c.his}분 만에 왔는데 넌 어디야? 음료수는 딸기우유로."`, `😼 Hangyeol: "I got here in ${c.his} minutes. Where are you? Strawberry milk, please."`);
      K.toast?.(line, true);
      if (K.rival) K.emit("rivalDuel", { kind: "race", win });
      K.emit("cityRace", { to: c.to, win, mine, his: c.his, taxi });
    }
    K.on("taxiRide", () => { if (S.cur) taxi = true; });
    let acc = 0;
    K.onFrame(() => {
      const now = performance.now(); if (now - acc < 1500) return; acc = now;
      const c = S.cur;
      if (c) {
        const el = mins() - c.t0, q = place(c.to), p = K.player?.pos;
        if (q && p && Math.hypot(q.x - p.x, q.z - p.z) < 260) return end(el < c.his, el);
        if (el > 180) return end(false, el);
        return;
      }
      if (S.offer && d() > S.offer.day) { S.offer = null; save(); }
      if (S.offer || lv() < 2 || !K.transit) return;
      if (!(NOW && !S.n) && (Math.floor(d() / 7) === S.week || h() < 9 || h() >= 19 || Math.random() > 0.02)) return;
      if (!onCampus() || !(K.transit.places?.() || []).length) return;
      offer();
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) { const q = place(S.cur.to), el = mins() - S.cur.t0; return { ic: "🏁", color: "#e07a5f", t: L(`한결과 경주: ${pname(S.cur.to)}`, `Race to ${pname(S.cur.to)}`), m: L(`${el}분 지남, 한결 예상 ${S.cur.his}분`, `${el} min so far, Hangyeol ~${S.cur.his} min`), ...(q ? { x: q.x, z: q.z, place: pname(S.cur.to) } : {}) }; }
      if (S.offer) return { ic: "🏁", color: "#e07a5f", t: L("한결의 도전장", "Hangyeol's challenge"), m: L(`${pname(S.offer.to)}까지 먼저 가기. 누르면 출발`, `First to ${pname(S.offer.to)}. Tap to start`), go: () => accept() };
      return null;
    });
    K.cityRace = { offer, accept, get cur() { return S.cur; }, get state() { return S; } };
  });
})();
