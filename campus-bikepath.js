/* campus-bikepath.js: 🚲 타슈 빌려 갑천 자전거길 달리기. 엑스포 쪽(doryong-sinseong) 300m에서 출발, 주말 9~18시, 하루 한 번. 도안 호수공원까지 여섯 구간 11km.
   - 구간마다 속도(느긋, 보통, 쌩쌩)를 미리 정하고, 경치 좋은 두 곳(월평 꽃길, 갑천 습지)에서 쉴지 정한다.
   - 맞바람 구간은 4km/h 느려지고 힘이 더 들고, 가수원교 오르막은 6km/h 느려진다. 힘(100)이 바닥나면 그 구간 남은 길은 끌고 걷는다(6km/h).
   - 타슈는 1시간까지 무료, 넘으면 30분마다 500원(campus-tashu fareFor). 쉴 때마다 8분, 힘 +15.
   - 친구와 가면 친구마다 편한 속도가 있다(한마디로 짐작). 같은 속도로 달린 구간만큼 우정(why bikepath).
   - ride(plan) 앞서 sim(plan) 순수 함수로 걸린 분, 남은 힘, 같이 달린 구간 계산.
   이벤트 bikePath {min, fee, together, stops, mate, first}
   API: KRPG.bikePath = {open(), ride(plan), sim(plan, matePace), pace(id), SEGS, state}  plan = {p:[0~2 x6], stop:{2:1,4:1}, mate}  저장 "kaist.bikepath.v1"  끄기 ?bikepath=0, 시험 ?bikepathany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]bikepath=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), P = a => L(a[0], a[1]);
  const KEY = "kaist.bikepath.v1", ANY = /[?&]bikepathany=1\b/.test(location.search), PLACE = "doryong-sinseong";
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  // [이모지, 이름, km, 종류]
  const SEGS = [["🌉", ["엑스포다리 아래", "Under the Expo Bridge"], 2, "flat"], ["🌬️", ["대덕대교 맞바람", "Headwind at Daedeok Bridge"], 2.5, "wind"], ["🌼", ["월평 둔치 꽃길", "Wolpyeong riverside flowers"], 2, "scenic"], ["⛰️", ["가수원교 오르막", "Gasuwon Bridge climb"], 1, "hill"], ["🦢", ["갑천 습지", "Gapcheon wetland"], 2, "scenic"], ["🏞️", ["도안 호수공원", "Doan Lake Park"], 1.5, "flat"]];
  const PACE = [["느긋", "Easy", 12, 4], ["보통", "Steady", 16, 7], ["쌩쌩", "Fast", 20, 12]];
  const MATE = [["\"난 천천히 풍경 보면서 가는 게 좋아. 숨차면 말을 못 하잖아.\"", "\"I like going slow and taking in the view. Can't talk when you're out of breath.\""], ["\"너무 느려도 졸리고 너무 빨라도 힘들고. 적당히!\"", "\"Too slow and I get sleepy, too fast and I'm dead. Somewhere in between!\""], ["\"바람 가르면서 쌩쌩 달리는 맛에 자전거 타는 거지!\"", "\"The whole point is cutting through the wind at full speed!\""]];
  const jo = (w, a, b) => { const c = (w || "").charCodeAt((w || "").length - 1); return w + (c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28 ? a : b); };
  const fare = m => K.tashu?.fareFor ? K.tashu.fareFor(m) : (m <= 60 ? 0 : Math.ceil((m - 60) / 30) * 500);
  // 순수: 걸린 분, 남은 힘, 같이 달린 구간, 걷기 구간
  function sim(plan, matePace) {
    let min = 0, hp = 100, together = 0; const walked = [];
    SEGS.forEach((s, i) => {
      const p = PACE[plan.p[i] ?? 1], spd = Math.max(6, p[2] - (s[3] === "wind" ? 4 : s[3] === "hill" ? 6 : 0)), cost = p[3] + (s[3] === "wind" ? 3 : s[3] === "hill" ? 8 : 0);
      let km = s[2];
      const can = hp / cost;
      if (can >= km) { min += km / spd * 60; hp -= km * cost; }
      else { min += can / spd * 60 + (km - can) / 6 * 60; hp = 0; walked.push(i); }
      if (plan.stop?.[i] && s[3] === "scenic") { min += 8; hp = Math.min(100, hp + 15); }
      if (matePace != null && (plan.p[i] ?? 1) === matePace && !walked.includes(i)) together++;
    });
    return { min: Math.round(min), hp: Math.round(hp), together, walked };
  }
  let S = { day: -1, n: 0, best: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12, wd = () => K.clock?.calendar?.weekday ?? 6;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const near = () => { if (ANY) return true; const p = K.player?.pos, q = (K.transit?.places?.() || []).find(x => x.id === PLACE); return !!p && !!q && Math.hypot(q.x - p.x, q.z - p.z) < 300; };
    const isTime = () => ANY || ((wd() === 0 || wd() === 6) && h() >= 9 && h() < 18);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const pace = id => mix("bp" + id) % 3;
    function ride(plan) {
      if (S.day === d() || !near() || !isTime() || !plan || !Array.isArray(plan.p) || plan.p.length !== 6) return null;
      const mate = plan.mate && friends().includes(plan.mate) ? plan.mate : null;
      const r = sim(plan, mate ? pace(mate) : null), fee = fare(r.min), stops = Object.keys(plan.stop || {}).filter(i => plan.stop[i] && SEGS[i]?.[3] === "scenic").length;
      if (fee && K.wallet) K.wallet.spend(fee, L("타슈 추가 요금", "Tashu overtime fee"));
      S.day = d(); S.n++; if (S.best == null || r.min < S.best) S.best = r.min;
      S.last = { day: d(), ...r, fee, stops, mate, p: plan.p.slice() }; save();
      if (mate && r.together) K.bonds?.add?.(mate, Math.min(4, 1 + Math.floor(r.together / 2)), "bikepath");
      K.clock?.advance?.(r.min + 20);
      K.rpg?.addXP?.(30 + stops * 10 + (fee ? 0 : 20) + (mate ? r.together * 4 : 0), L("갑천 자전거길", "Gapcheon bike path"));
      K.life?.add?.("fun", 12);
      K.emit("bikePath", { min: r.min, fee, together: r.together, stops, mate, first: S.n === 1 });
      return { ...r, fee, stops, mate };
    }

    let dialog = null, note = null, plan = { p: [1, 1, 1, 1, 1, 1], stop: {}, mate: null };
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "bikepath"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🚲 갑천 자전거길", "🚲 Gapcheon bike path")), ...parts); if (!dialog.open) dialog.showModal();
    }
    function open() {
      const parts = [];
      if (note) { parts.push(el("p", "say", note)); note = null; }
      parts.push(el("p", "sub", L(`달린 날 ${S.n}번`, `${S.n} rides`) + (S.best != null ? L(`, 가장 빠른 기록 ${S.best}분`, `, best ${S.best} min`) : "")));
      if (!near()) { parts.push(el("p", null, L("엑스포 쪽 타슈 정류장에서 주말 9~18시에 빌려 도안 호수공원까지 11km를 달려요. 타슈는 1시간까지 무료.", "Rent a Tashu near Expo on weekends 9:00-18:00 and ride 11 km to Doan Lake Park. The first hour is free."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("주말 9~18시에 달려요.", "Rides run weekends 9:00-18:00."))); return frame(parts); }
      if (S.day === d()) { parts.push(el("p", null, L("오늘은 이미 달렸어요. 허벅지가 묵직하다.", "You already rode today. Your thighs feel it."))); return frame(parts); }
      const fs = friends();
      if (fs.length) {
        const row = el("div", "row");
        for (const id of fs.slice(0, 6)) { const b = btn((plan.mate === id ? "✅ " : "") + nm(id), () => { plan.mate = plan.mate === id ? null : id; open(); }); b.dataset.mate = id; row.append(b); }
        parts.push(el("p", null, L("같이 달릴 친구:", "Riding with:")), row);
        if (plan.mate) parts.push(el("p", "letter", `${nm(plan.mate)}: ${P(MATE[pace(plan.mate)])}`));
      }
      SEGS.forEach((s, i) => {
        const row = el("div", "row"); row.append(el("span", null, `${s[0]} ${P(s[1])} ${s[2]}km`));
        PACE.forEach((p, k) => { const b = btn((plan.p[i] === k ? "✅ " : "") + L(p[0], p[1]), () => { plan.p[i] = k; open(); }); b.dataset.pace = i + ":" + k; row.append(b); });
        if (s[3] === "scenic") { const b = btn((plan.stop[i] ? "✅ " : "") + L("쉬기", "Stop"), () => { plan.stop[i] = plan.stop[i] ? 0 : 1; open(); }); b.dataset.stop = i; row.append(b); }
        parts.push(row);
      });
      const est = sim(plan, null);
      parts.push(el("p", "sub", L(`어림: ${est.min}분, 도착 때 힘 ${est.hp}`, `Estimate: ${est.min} min, ${est.hp} energy left`) + (est.walked.length ? L(", 중간에 힘이 바닥나요", ", you'll run out of energy") : "") + (est.min > 60 ? L(`, 추가 요금 ${fare(est.min)}원`, `, overtime fee ₩${fare(est.min)}`) : "")));
      const go = btn(L("🚲 출발", "🚲 Go"), () => {
        const r = ride(plan); if (!r) return;
        const lines = [];
        if (r.walked.length) lines.push(L(`${P(SEGS[r.walked[0]][1])}에서 다리가 풀려 자전거를 끌고 걸었다.`, `Your legs gave out at ${P(SEGS[r.walked[0]][1])} and you walked the bike.`));
        if (r.stops) lines.push(L(`쉬는 곳 ${r.stops}곳에서 강바람을 쐬었다.`, `Took in the river breeze at ${r.stops} stop(s).`));
        if (r.mate) lines.push(r.together >= 4 ? L(`${jo(nm(r.mate), "과", "와")} 나란히 달리며 수다가 끊이지 않았다.`, `You rode side by side with ${nm(r.mate)}, chatting the whole way.`) : L(`${jo(nm(r.mate), "과", "와")} 자꾸 떨어져서 "기다려!"를 몇 번이나 외쳤다.`, `You and ${nm(r.mate)} kept drifting apart. Lots of "Wait up!"`));
        lines.push(L(`도안 호수공원 도착, ${r.min}분.`, `Arrived at Doan Lake Park in ${r.min} min.`) + (r.fee ? L(` 1시간을 넘겨 ${r.fee}원 더 냈다.`, ` Over an hour, so ₩${r.fee} extra.`) : L(" 1시간 안이라 무료!", " Under an hour, so free!")));
        note = lines.join(" "); plan = { p: [1, 1, 1, 1, 1, 1], stop: {}, mate: null }; open();
      });
      go.dataset.go = "1"; parts.push(go);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (ANY || !near() || !isTime() || S.day === d()) return null;
      return { ic: "🚴", color: "#8fd18f", t: L("갑천 자전거길", "Gapcheon bike path"), m: L("타슈 1시간 무료", "Tashu free for 1 hr"), go: open, later: true };
    });
    K.bikePath = { open, ride, sim, pace, SEGS, get state() { return S; } };
  });
})();