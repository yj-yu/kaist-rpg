/* campus-grill.js: 🥓 유성 고깃집에서 고기 굽는 담당. 유성 도심(yuseong-center) 300m, 금, 토 18~22시, 한 주 한 번, 친구 한 명 이상(셋까지).
   - 불판에 삼겹살 넷과 목살 둘. 1분마다 아래쪽 면이 한 단계 익는다. 삼겹살은 두 면 다 3~4가 알맞고 5부터 탄다. 목살은 두꺼워서 4~5가 알맞고 6부터 탄다.
   - 1분 동안 할 수 있는 손질은 둘: 뒤집기, 또는 친구 앞접시에 올리기. 14분이 지나면 남은 고기는 내가 먹는다(점수 없음).
   - 친구마다 입맛이 있다(바싹, 촉촉). 바싹은 알맞은 범위 끝까지 익은 면, 촉촉은 덜 익은 쪽이 범위 시작인 고기를 좋아한다.
   - 점수: 알맞게 올린 고기 2점, 입맛 맞추면 1점 더, 탄 걸 올리면 -2. 친구 우정 +1, 입맛 맞춘 고기 받으면 +1 더(why grill).
   - tick(), flip(i), serve(i, who)로 상태가 바뀐다. good(p)와 likes(p, pref)는 순수 함수.
   이벤트 grill {good, pref, burnt, mates, first}
   API: KRPG.grill = {open(), start(mates), flip(i), serve(i, who), tick(), cur(), pref(id), good, likes, KINDS, state}  저장 "kaist.grill.v1"  끄기 ?grill=0, 시험 ?grillany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]grill=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), P = a => L(a[0], a[1]);
  const KEY = "kaist.grill.v1", ANY = /[?&]grillany=1\b/.test(location.search), PLACE = "yuseong-center", MIN = 14, ACT = 2;
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const KINDS = { belly: [["삼겹살", "Pork belly"], 3, 4], neck: [["목살", "Pork neck"], 4, 5] };
  const PREF = [["바싹", "crispy"], ["촉촉", "juicy"]];
  const HINT = [["\"고기는 바삭바삭해야 고기지.\"", "\"Meat's gotta be crispy.\""], ["\"너무 익히면 질겨. 촉촉한 게 좋아.\"", "\"Overcooked is tough. I like it juicy.\""]];
  const good = p => { const k = KINDS[p.k]; return p.a >= k[1] && p.b >= k[1] && p.a <= k[2] && p.b <= k[2]; };
  const burnt = p => { const k = KINDS[p.k]; return p.a > k[2] || p.b > k[2]; };
  const likes = (p, pref) => { const k = KINDS[p.k]; if (!good(p)) return false; return pref === 0 ? Math.min(p.a, p.b) === k[2] : Math.max(p.a, p.b) === k[1]; };
  let S = { week: -1, n: 0, best: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 19, wd = () => K.clock?.calendar?.weekday ?? 5, wk = () => Math.floor(d() / 7);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const near = () => { if (ANY) return true; const p = K.player?.pos, q = (K.transit?.places?.() || []).find(x => x.id === PLACE); return !!p && !!q && Math.hypot(q.x - p.x, q.z - p.z) < 300; };
    const isTime = () => ANY || ((wd() === 5 || wd() === 6) && h() >= 18 && h() < 22);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const pref = id => mix("gr" + id) % 2;
    function start(mates) {
      if (S.cur || S.week === wk() || !near() || !isTime()) return null;
      const fs = friends(); mates = [...new Set(mates || [])].filter(id => fs.includes(id)).slice(0, 3);
      if (!mates.length) return null;
      S.cur = { mates, t: 0, acts: ACT, ps: ["belly", "belly", "neck", "belly", "neck", "belly"].map(k => ({ k, a: 0, b: 0, down: "a", to: null })), log: [] };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function flip(i) { const c = S.cur, p = c?.ps[i]; if (!c || !p || p.to || c.acts <= 0) return null; p.down = p.down === "a" ? "b" : "a"; c.acts--; save(); return p; }
    function serve(i, who) {
      const c = S.cur, p = c?.ps[i]; if (!c || !p || p.to || c.acts <= 0 || !c.mates.includes(who)) return null;
      p.to = who; c.acts--; const r = { good: good(p), burnt: burnt(p), like: likes(p, pref(who)) }; c.log.push({ i, who, ...r }); save();
      if (c.ps.every(q => q.to)) return { ...r, done: end() };
      return r;
    }
    function tick() {
      const c = S.cur; if (!c) return null;
      for (const p of c.ps) if (!p.to) p[p.down]++;
      c.t++; c.acts = ACT; save();
      if (c.t >= MIN) return { done: end() };
      return { t: c.t };
    }
    function end() {
      const c = S.cur; S.cur = null; S.n++;
      const g = c.log.filter(x => x.good).length, pf = c.log.filter(x => x.like).length, bt = c.log.filter(x => x.burnt).length;
      const score = g * 2 + pf - bt * 2;
      S.best = Math.max(S.best, score); S.last = { day: d(), good: g, pref: pf, burnt: bt, score, mates: c.mates }; save();
      for (const id of c.mates) K.bonds?.add?.(id, 1 + (c.log.some(x => x.who === id && x.like) ? 1 : 0), "grill");
      K.wallet?.spend?.(12000, L("고깃집 내 몫", "My share at the BBQ place"));
      K.clock?.advance?.(90);
      K.rpg?.addXP?.(25 + Math.max(0, score) * 6, L("고기 굽기", "Grill duty"));
      K.life?.add?.("social", 10); K.life?.add?.("hunger", 40);
      K.emit("grill", { good: g, pref: pf, burnt: bt, mates: c.mates.slice(), first: S.n === 1 });
      return { good: g, pref: pf, burnt: bt, score };
    }

    let dialog = null, note = null, pick = [], sel = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "grill"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🥓 고기 굽는 담당", "🥓 On grill duty")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const face = (p, s) => { const v = p[s], k = KINDS[p.k]; return v > k[2] ? "⬛" : v >= k[1] ? "🟫" : v >= 1 ? "🟥" : "🩷"; };
    function open() {
      const parts = [];
      if (note) { parts.push(el("p", "say", note)); note = null; }
      const c = S.cur;
      if (c) {
        parts.push(el("p", "sub", L(`${c.t}/${MIN}분, 이번 1분 손질 ${c.acts}번 남음`, `${c.t}/${MIN} min, ${c.acts} moves left this minute`)));
        for (const id of c.mates) parts.push(el("p", "letter", `${nm(id)}: ${P(HINT[pref(id)])}`));
        parts.push(el("p", "sub", L("🩷 날것 🟥 익는 중 🟫 알맞음 ⬛ 탐. 왼쪽이 아랫면.", "🩷 raw 🟥 cooking 🟫 just right ⬛ burnt. Left is the side down.")));
        c.ps.forEach((p, i) => {
          const row = el("div", "row"), dn = p.down, up = dn === "a" ? "b" : "a";
          row.append(el("span", null, `${P(KINDS[p.k][0])} ${face(p, dn)}${face(p, up)}` + (p.to ? " → " + nm(p.to) : "")));
          if (!p.to) {
            const f = btn(L("뒤집기", "Flip"), () => { flip(i); open(); }); f.dataset.flip = i; f.disabled = c.acts <= 0; row.append(f);
            for (const id of c.mates) { const s = btn(L(`${nm(id)} 접시`, `To ${nm(id)}`), () => { const r = serve(i, id); if (!r) return; note = r.burnt ? L(`${nm(id)}: "이거 탄 거 아니야?"`, `${nm(id)}: "Isn't this burnt?"`) : r.like ? L(`${nm(id)}: "와, 딱 내 스타일!"`, `${nm(id)}: "Wow, exactly how I like it!"`) : r.good ? L(`${nm(id)}: "맛있다!"`, `${nm(id)}: "Tasty!"`) : L(`${nm(id)}: "음, 좀 덜 익은 것 같은데…"`, `${nm(id)}: "Hmm, a bit underdone…"`); if (r.done) note += " " + L(`불판 정리 끝. 점수 ${r.done.score}.`, `Grill cleared. Score ${r.done.score}.`); open(); }); s.dataset.serve = i + ":" + id; s.disabled = c.acts <= 0; row.append(s); }
          }
          parts.push(row);
        });
        const nx = btn(L("⏱️ 1분 지나기", "⏱️ Next minute"), () => { const r = tick(); if (r?.done) note = L(`시간이 다 됐다. 남은 고기는 내가 먹었다. 점수 ${r.done.score}.`, `Time's up. You eat the leftovers. Score ${r.done.score}.`); open(); }); nx.dataset.tick = "1"; parts.push(nx);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`굽기 담당 ${S.n}번, 최고 점수 ${S.best}`, `${S.n} grill duties, best score ${S.best}`)));
      if (!near()) { parts.push(el("p", null, L("금, 토 저녁 18~22시에 유성 고깃집에서 친구들과 고기를 구워요. 굽는 사람은 늘 정해져 있죠. 바로 당신.", "Fri and Sat 18:00-22:00, grill with friends at a Yuseong BBQ place. Someone always ends up on grill duty. That's you."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("고깃집 모임은 금, 토 18~22시.", "BBQ nights are Fri and Sat 18:00-22:00."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주는 이미 구웠어요. 옷에서 아직 고기 냄새가 난다.", "Already grilled this week. Your clothes still smell like it."))); return frame(parts); }
      const fs = friends();
      if (!fs.length) { parts.push(el("p", null, L("같이 갈 친구가 있어야 해요.", "You need a friend to go with."))); return frame(parts); }
      const row = el("div", "row");
      for (const id of fs.slice(0, 8)) { const b = btn((pick.includes(id) ? "✅ " : "") + nm(id), () => { const i = pick.indexOf(id); if (i >= 0) pick.splice(i, 1); else if (pick.length < 3) pick.push(id); open(); }); b.dataset.mate = id; row.append(b); }
      parts.push(el("p", null, L("같이 갈 친구(셋까지):", "Who's coming (up to 3):")), row);
      const go = btn(L("🥓 집게 들기", "🥓 Grab the tongs"), () => { if (start(pick)) pick = []; open(); }); go.dataset.go = "1"; go.disabled = !pick.length; parts.push(go);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🥓", color: "#d9825b", t: L("고기 굽는 중", "Grilling"), m: L(`${S.cur.t}/${MIN}분`, `${S.cur.t}/${MIN} min`), go: open, urgent: true };
      if (ANY || !near() || !isTime() || S.week === wk() || !friends().length) return null;
      return { ic: "🥓", color: "#d9825b", t: L("유성 고깃집 모임", "Yuseong BBQ night"), m: L("굽기 담당은 나", "You're on grill duty"), go: open, later: true };
    });
    K.grill = { open, start, flip, serve, tick, cur, pref, good, likes, KINDS, get state() { return S; } };
  });
})();