/* campus-midpoint.js: 📌 중간에서 만나. 서로 다른 동네에 사는 친구 셋이 단톡방에서 "주말에 어디서 볼래? 네가 정해." 하고 묻는다.
   - 열이틀쯤마다 금요일 18~23시. 친구 셋(우정 1단계 이상)의 집 동네(K.friendHome, 없으면 이름으로 정한 동네)가 둘 이상으로 갈릴 때만.
   - 후보 동네 넷. 친구마다 시내버스 어림 시간(거리 1km에 3분 + 기다림 10분, 같은 동네면 0분)이 표로 보인다.
   - 공평한 곳: 가장 오래 걸리는 친구의 시간이 가장 짧은 곳(같으면 셋의 합이 작은 곳). 맞히면 친구들이 "딱 중간이네" 하고, 한 친구 집 앞을 고르면 나머지가 투덜댄다.
   - 다음 날 토요일 11~20시에 그 동네로 버스(busRide)를 타고 가면 넷이 만난다. 셋 다 우정 +2, 공평하게 골랐으면 +1 더(why midpoint).
   - mins(a, b)와 fair(homes, cands, pos) 순수 함수.
   이벤트 midpoint {ids, hood, fair, met}
   API: KRPG.midpoint = {open(), offer(ids), pick(i), cur(), mins, fair, state}  저장 "kaist.midpoint.v1"  끄기 ?midpoint=0, 시험 ?midpointany=1(시간 조건 없음, 자동 제안 없음) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]midpoint=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.midpoint.v1", ANY = /[?&]midpointany=1\b/.test(location.search), GAP = 12;
  const HOODS = ["noeun", "doan-gwanjeo", "dunsan-tanbang", "yuseong-center", "wolpyeong-galma", "gwanpyeong-jeonmin", "daedeok-songchon", "yongjeon-gayang", "junggu-south", "station-market", "daeheung-eunhaeng-seonhwa", "doryong-sinseong"];
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  // a, b: {x, z} 좌표. 같은 곳이면 0분
  const mins = (a, b) => { const m = Math.hypot(a.x - b.x, a.z - b.z); return m < 50 ? 0 : Math.round(m / 1000 * 3 + 10); };
  // homes: 동네 id 셋, cands: 후보 동네 id, pos: id -> {x, z}. 반환: 후보마다 [시간 셋], 공평한 후보 번호들
  function fair(homes, cands, pos) {
    const t = cands.map(c => homes.map(h => mins(pos[h], pos[c])));
    const key = r => Math.max(...r) * 1000 + r.reduce((a, x) => a + x, 0);
    const best = Math.min(...t.map(key));
    return { t, best: cands.map((_, i) => i).filter(i => key(t[i]) === best) };
  }
  let S = { next: 6, n: 0, fair: 0, met: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 19, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const hoodName = id => K.transit?.nameOf?.(id) || id;
    const pos = () => { const o = {}; for (const p of K.transit?.places?.() || []) o[p.id] = { x: p.x, z: p.z }; return o; };
    const homeOf = id => { const hm = K.friendHome?.(id); return HOODS.includes(hm) ? hm : HOODS[mix("home:" + id) % HOODS.length]; };
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    function offer(ids) {
      if (S.cur) return null;
      const P = pos(); if (Object.keys(P).length < 4) return null;
      const fs = friends(); ids = (ids || fs.slice().sort((a, b) => mix(d() + a) - mix(d() + b)).slice(0, 3)).filter(id => fs.includes(id)).slice(0, 3);
      if (ids.length < 3) return null;
      const homes = ids.map(homeOf); if (new Set(homes).size < 2) return null;
      // 후보: 친구 집 하나(투덜 후보) + 나머지 동네 가운데 셋. 공평한 곳이 하나는 들도록 열둘 전체에서 가장 공평한 곳을 넣는다.
      const all = fair(homes, HOODS.filter(x => P[x]), P), allC = HOODS.filter(x => P[x]);
      const top = allC[all.best[0]];
      const others = allC.filter(x => x !== top && x !== homes[0]).sort((a, b) => mix(d() + ":" + a) - mix(d() + ":" + b)).slice(0, 2);
      const cands = [top, homes[0], ...others].filter((x, i, a) => a.indexOf(x) === i).sort((a, b) => mix("o" + d() + a) - mix("o" + d() + b));
      S.cur = { ids, homes, cands, day: d(), pick: null, meet: null }; save();
      K.toast?.(L(`📌 단톡방: "${nm(ids[0])}: 주말에 넷이 볼래? 어디서 볼지는 네가 정해!"`, `📌 Group chat: "${nm(ids[0])}: Hang out this weekend, all four of us? You pick where!"`));
      return S.cur;
    }
    const cur = () => S.cur;
    function pick(i) {
      const c = S.cur; if (!c || c.pick != null || !c.cands[i]) return null;
      const f = fair(c.homes, c.cands, pos()), ok = f.best.includes(i);
      c.pick = i; c.fair = ok; c.meet = ANY ? d() : d() + (cal().weekday === 5 ? 1 : 0); S.n++; if (ok) S.fair++; save();
      return { ok, t: f.t[i] };
    }
    function meet() {
      const c = S.cur; if (!c || c.pick == null) return null;
      const hood = c.cands[c.pick]; S.cur = null; S.met++; S.next = d() + GAP;
      S.last = { day: d(), ids: c.ids, hood, fair: c.fair }; save();
      for (const id of c.ids) K.bonds?.add?.(id, c.fair ? 3 : 2, "midpoint");
      K.rpg?.addXP?.(60 + (c.fair ? 30 : 0), L("중간에서 만나", "Meet in the middle"));
      K.life?.add?.("social", 15);
      K.emit("midpoint", { ids: c.ids, hood, fair: c.fair, met: true });
      showMeet(c, hood);
      return S.last;
    }
    K.on("busRide", e => {
      const c = S.cur; if (!c || c.pick == null || e?.to !== c.cands[c.pick]) return;
      if (!ANY && (d() !== c.meet || h() < 11 || h() >= 20)) return;
      setTimeout(meet, 400);
    });
    K.onFrame?.(() => {
      const c = S.cur;
      if (c && !ANY && ((c.pick == null && d() > c.day) || (c.pick != null && d() > c.meet))) { S.cur = null; S.next = d() + 5; save(); }
      if (!ANY && !S.cur && d() >= S.next && cal().weekday === 5 && h() >= 18 && h() < 23) { if (!offer()) { S.next = d() + 7; save(); } }
    });

    let dialog = null, note = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "midpoint"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("📌 중간에서 만나", "📌 Meet in the middle")), ...parts); if (!dialog.open) dialog.showModal();
    }
    function showMeet(c, hood) {
      note = c.fair ? L(`${hoodName(hood)}에 넷이 모였다. ${nm(c.ids[1])}: "진짜 딱 중간이네. 다음에도 네가 정해."`, `All four of you meet in ${hoodName(hood)}. ${nm(c.ids[1])}: "Right in the middle. You pick next time too."`) : L(`${hoodName(hood)}에 넷이 모였다. ${nm(c.ids[2])}: "나 한 시간 걸렸어... 그래도 왔다!" 다들 웃는다.`, `All four of you meet in ${hoodName(hood)}. ${nm(c.ids[2])}: "Took me an hour... but I made it!" Everyone laughs.`);
      open();
    }
    function open() {
      const parts = [];
      if (note) { parts.push(el("p", "say", note)); note = null; }
      const c = S.cur;
      parts.push(el("p", "sub", L(`정한 약속 ${S.n}번, 딱 중간 ${S.fair}번, 만난 날 ${S.met}번`, `${S.n} plans made, ${S.fair} right in the middle, ${S.met} meetups`)));
      if (!c) { parts.push(el("p", null, L("서로 다른 동네에 사는 친구들이 가끔 금요일 저녁에 주말 약속 장소를 정해 달라고 해요.", "Friends from different neighborhoods sometimes ask you on Friday evening to pick a weekend spot."))); return frame(parts); }
      parts.push(el("p", null, c.ids.map((id, k) => `${nm(id)}: ${hoodName(c.homes[k])}`).join(", ")));
      const P = pos(), f = fair(c.homes, c.cands, P);
      if (c.pick == null) {
        parts.push(el("p", "sub", L("버스로 걸리는 시간(어림). 가장 오래 걸리는 친구가 덜 기다리게 골라 봐요.", "Rough bus times. Pick so the friend with the longest trip waits the least.")));
        c.cands.forEach((x, i) => { const b = btn(`📍 ${hoodName(x)}: ` + f.t[i].map(m => L(`${m}분`, `${m} min`)).join(" / "), () => { const z = pick(i); if (!z) return; note = z.ok ? L(`단톡방: "오 거기 딱 중간이다!" 토요일 11~20시에 ${hoodName(x)}로 버스 타고 가요.`, `Group chat: "Oh, that's right in the middle!" Take the bus to ${hoodName(x)} on Saturday, 11:00-20:00.`) : L(`단톡방: "음... 누구는 좀 멀겠다. 그래도 가지 뭐!" 토요일 11~20시에 ${hoodName(x)}로 버스 타고 가요.`, `Group chat: "Hmm... it's a trek for someone. We'll come anyway!" Take the bus to ${hoodName(x)} on Saturday, 11:00-20:00.`); open(); }); b.dataset.cand = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b); });
      } else parts.push(el("p", null, L(`약속: ${hoodName(c.cands[c.pick])}, 토요일 11~20시. 버스로 가면 만나요.`, `Plan: ${hoodName(c.cands[c.pick])}, Saturday 11:00-20:00. Take the bus there to meet up.`)));
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      const c = S.cur; if (!c) return null;
      if (c.pick == null) return { ic: "📌", color: "#d96b8a", t: L("주말 약속 장소 정하기", "Pick the weekend meetup spot"), m: L("친구 셋, 단톡방", "Three friends, group chat"), go: open, urgent: true };
      return { ic: "📌", color: "#d96b8a", t: L("중간에서 만나", "Meet in the middle"), m: L(`${hoodName(c.cands[c.pick])}, 토 11~20시`, `${hoodName(c.cands[c.pick])}, Sat 11:00-20:00`), go: () => K.transit?.open?.() || open(), urgent: d() === c.meet };
    });
    K.midpoint = { open, offer, pick, cur, mins, fair, HOODS, get state() { return S; } };
  });
})();
