/* campus-peermatch.js: 🪢 중구 남쪽 청소년 문화의집 또래 멘토링 짝짓기 봉사. 금요일 16~19시, 주마다 한 번.
   - 대학생 멘토와 청소년이 서로 좋아하는 순서를 적어 냈다. 멘토마다 아이 하나씩 짝을 지어 준다.
   - 지금 짝보다 서로를 더 좋아하는 멘토와 아이가 하나라도 있으면(블로킹 쌍) 그 둘이 몰래 짝을 바꾼다. 그런 쌍이 없는 짝(안정 짝)을 만들면 판 하나 끝.
   - 판 둘(넷, 다섯 쌍). 확인에서 한 번까지 틀리면 판마다 별 하나. 아이 차례로 가장 좋은 멘토 고르기, 멘토 차례로 고르기 둘 다 안정이 아닌 판만 낸다.
   - 친구(우정 1단계)와 오면 판마다 한 번 짝 하나를 맞게 묶어 준다(why peerMatch, 우정 +2, 별 둘 +3). 봉사 2시간.
   이벤트 peerMatch {stars, friend, first}
   API: KRPG.peerMatch = {open(), start(friend), sel(m), link(e), check(), reset(), hint(), cur(), blocking, gs, greedyE, greedyM, countStable, make, state}
   저장 "kaist.peermatch.v1"  끄기 ?peermatch=0, 시험 ?peermatchany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]peermatch=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.peermatch.v1", ANY = /[?&]peermatchany=1\b/.test(location.search), PLACE = "junggu-south";
  const MENTORS = [["🤖", "로봇", "robots"], ["🎸", "기타", "guitar"], ["📚", "책", "books"], ["⚽", "축구", "soccer"], ["🧪", "실험", "experiments"]];
  const KIDS = [["🦊", "여우", "Fox"], ["🐼", "판다", "Panda"], ["🐸", "개구리", "Frog"], ["🐰", "토끼", "Bunny"], ["🐻", "곰", "Bear"]];
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };

  // P = {n, mp:[멘토마다 아이 순서], ep:[아이마다 멘토 순서]}. pair[m] = 아이 번호
  const rk = (list, x) => list.indexOf(x);
  function blocking(P, pair) {
    const kidOf = pair, mOf = []; pair.forEach((e, m) => { mOf[e] = m; });
    for (let m = 0; m < P.n; m++) for (let e = 0; e < P.n; e++) {
      if (kidOf[m] === e) continue;
      if (rk(P.mp[m], e) < rk(P.mp[m], kidOf[m]) && rk(P.ep[e], m) < rk(P.ep[e], mOf[e])) return [m, e];
    }
    return null;
  }
  // 아이가 고르는 게일 섀플리(아이에게 가장 좋은 안정 짝)
  function gs(P) {
    const pair = Array(P.n).fill(-1), next = Array(P.n).fill(0), free = [...Array(P.n).keys()];
    while (free.length) {
      const e = free.shift(), m = P.ep[e][next[e]++], cur = pair[m];
      if (cur < 0) pair[m] = e; else if (rk(P.mp[m], e) < rk(P.mp[m], cur)) { pair[m] = e; free.push(cur); } else free.push(e);
    }
    return pair;
  }
  function greedyE(P) { const pair = Array(P.n).fill(-1); for (let e = 0; e < P.n; e++) { const m = P.ep[e].find(x => pair[x] < 0); pair[m] = e; } return pair; }
  function greedyM(P) { const pair = Array(P.n).fill(-1), used = new Set(); for (let m = 0; m < P.n; m++) { const e = P.mp[m].find(x => !used.has(x)); pair[m] = e; used.add(e); } return pair; }
  function countStable(P) {
    let c = 0; const a = [...Array(P.n).keys()];
    const perm = k => { if (k === P.n) { if (!blocking(P, a)) c++; return; } for (let i = k; i < P.n; i++) { [a[k], a[i]] = [a[i], a[k]]; perm(k + 1); [a[k], a[i]] = [a[i], a[k]]; } };
    perm(0); return c;
  }
  function make(seed) {
    let v = mix("pm" + seed); const R = m => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % m; };
    const shuf = n => { const a = [...Array(n).keys()]; for (let i = n - 1; i > 0; i--) { const j = R(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const out = [];
    for (const n of [4, 5]) {
      for (let t = 0; t < 500; t++) {
        const P = { n, mp: [...Array(n)].map(() => shuf(n)), ep: [...Array(n)].map(() => shuf(n)) };
        if (!blocking(P, greedyE(P)) || !blocking(P, greedyM(P))) continue;
        const g = gs(P); if (g.every((e, m) => P.mp[m][0] === e) || g.every((e, m) => P.ep[e][0] === m)) continue;
        if (countStable(P) > 2) continue;
        out.push(P); break;
      }
    }
    return out.length === 2 ? out : null;
  }

  let S = { week: null, n: 0, stars: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 17, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const jo = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 0xac00; return w + (c >= 0 && c < 11172 && !(c % 28) ? b : a); };
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const isDay = () => ANY || cal().weekday === 5;
    const isTime = () => ANY || (isDay() && h() >= 16 && h() < 19);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    const mn = m => L(`${MENTORS[m][1]} 멘토`, `${MENTORS[m][2]} mentor`), kn = e => L(KIDS[e][1], KIDS[e][2]);
    const fresh = c => { c.pair = Array(c.ps[c.i].n).fill(-1); c.sel = -1; c.miss = 0; };
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime() || !near()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const ps = make(wk()); if (!ps) return null;
      S.cur = { ps, i: 0, stars: 0, friend, hinted: -1 }; fresh(S.cur);
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function sel(m) { const c = S.cur; m = +m; if (!c || !(m >= 0 && m < c.ps[c.i].n)) return null; c.sel = c.sel === m ? -1 : m; save(); return c.sel; }
    function link(e) {
      const c = S.cur; e = +e; if (!c || c.sel < 0 || !(e >= 0 && e < c.ps[c.i].n)) return null;
      const m = c.sel;
      if (c.pair[m] === e) c.pair[m] = -1;
      else { c.pair = c.pair.map(x => x === e ? -1 : x); c.pair[m] = e; }
      c.sel = -1; save(); return c.pair.slice();
    }
    function check() {
      const c = S.cur; if (!c) return null; const P = c.ps[c.i];
      if (c.pair.some(x => x < 0)) return { open: true };
      const b = blocking(P, c.pair); if (b) { c.miss++; save(); return { block: b, miss: c.miss }; }
      const st = c.miss <= 1 ? 1 : 0, res = { done: true, miss: c.miss, star: st };
      c.stars += st; c.i++;
      if (c.i < 2) { fresh(c); save(); return res; }
      const stars = c.stars;
      S.cur = null; S.n++; S.stars += stars; S.last = { day: d(), stars, friend: c.friend }; save();
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "peerMatch");
      K.rpg?.addXP?.(25 + stars * 12, L("멘토링 짝짓기 봉사", "Mentoring match volunteering"));
      K.emit("peerMatch", { stars, friend: c.friend, first: S.n === 1 });
      return { ...res, end: { stars } };
    }
    function reset() { const c = S.cur; if (!c) return false; const m = c.miss; fresh(c); c.miss = m; save(); return true; }
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted === c.i) return null;
      const g = gs(c.ps[c.i]), m = g.findIndex((e, k) => c.pair[k] !== e); if (m < 0) return null;
      c.hinted = c.i; c.sel = m; link(g[m]); return { m, e: g[m] };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "peermatch"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🪢 또래 멘토링 짝짓기", "🪢 Peer mentoring match")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const doneMsg = z => z.end ? L(`아무도 몰래 바꾸고 싶은 짝이 없어요. 문화의집 선생님이 명단을 게시판에 붙인다. 별 ${z.end.stars}개, 봉사 2시간.`, `Nobody wants to secretly swap. The youth center teacher pins the list up. ${z.end.stars} stars, 2 volunteer hours.`) : L("이 모둠은 다 안정이에요. 다음 모둠.", "This group is stable. Next group.");
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const P = c.ps[c.i];
        parts.push(el("p", "letter", L(`모둠 ${c.i + 1}/2. 멘토를 누르고 아이를 누르면 짝이 돼요. 순서는 왼쪽이 제일 좋아하는 쪽. 지금 짝보다 서로를 더 좋아하는 멘토와 아이가 남으면 안 돼요. 틀린 확인 ${c.miss}번.`, `Group ${c.i + 1}/2. Tap a mentor, then a kid, to pair them. Lists run from favorite on the left. No mentor and kid may like each other more than their current partners. Wrong checks: ${c.miss}.`)));
        const grid = el("div"); grid.style.cssText = "display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:6px 0";
        const colM = el("div"), colK = el("div");
        colM.append(el("div", "sub", L("멘토(좋아하는 아이 순)", "Mentors (kids they prefer)"))); colK.append(el("div", "sub", L("아이(좋아하는 멘토 순)", "Kids (mentors they prefer)")));
        for (let m = 0; m < P.n; m++) {
          const e = c.pair[m], b = btn(`${MENTORS[m][0]}${e >= 0 ? " ➜ " + KIDS[e][0] : ""}`, () => { sel(m); open(); });
          b.dataset.m = m; b.style.cssText += `;width:100%;text-align:left;font-size:18px;margin:2px 0;${c.sel === m ? "outline:2px solid #fbbf24;background:#78350f" : ""}`;
          const pr = el("div", "sub", P.mp[m].map(x => KIDS[x][0]).join(" ")); pr.style.cssText = "font-size:14px;margin:0 0 4px 6px";
          colM.append(b, pr);
        }
        for (let e = 0; e < P.n; e++) {
          const m = c.pair.indexOf(e), b = btn(`${KIDS[e][0]} ${kn(e)}${m >= 0 ? " ✓" : ""}`, () => { const z = link(e); if (z == null) note = L("멘토를 먼저 눌러요.", "Tap a mentor first."); open(); });
          b.dataset.e = e; b.style.cssText += ";width:100%;text-align:left;font-size:16px;margin:2px 0";
          const pr = el("div", "sub", P.ep[e].map(x => MENTORS[x][0]).join(" ")); pr.style.cssText = "font-size:14px;margin:0 0 4px 6px";
          colK.append(b, pr);
        }
        grid.append(colM, colK); parts.push(grid);
        const r2 = el("div", "row");
        const cb = btn(L("📋 짝 확인", "📋 Check pairs"), () => {
          const z = check();
          if (z?.open) note = L("아직 짝 없는 멘토가 있어요.", "Some mentors still have no kid.");
          else if (z?.block) { const [m, e] = z.block; note = L(`${MENTORS[m][0]} ${jo(mn(m), "과", "와")} ${KIDS[e][0]} ${jo(kn(e), "은", "는")} 지금 짝보다 서로가 더 좋대요. 몰래 바꿀 거예요.`, `The ${mn(m)} ${MENTORS[m][0]} and ${kn(e)} ${KIDS[e][0]} both like each other more than their partners. They'd swap behind your back.`); }
          else if (z?.done) note = doneMsg(z);
          open();
        });
        cb.dataset.go = "check"; r2.append(cb);
        const rs = btn(L("🔄 짝 다 풀기", "🔄 Clear pairs"), () => { reset(); open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (c.friend && c.hinted !== c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); if (z) note = L(`${jo(nm(c.friend), "이", "가")} ${MENTORS[z.m][0]}${KIDS[z.e][0]} 짝을 묶었어요. "아이들이 먼저 고르게 해 보고, 멘토가 더 좋아하는 아이가 오면 바꾸는 거야."`, `${nm(c.friend)} pairs ${MENTORS[z.m][0]} with ${KIDS[z.e][0]}. "Let the kids ask first, and a mentor trades up only for a kid they like more."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개`, `${S.n} weeks, ${S.stars} stars`)));
      if (!isDay()) { parts.push(el("p", null, L("금요일 16~19시, 중구 남쪽 청소년 문화의집에서 또래 멘토링 짝짓기를 도울 봉사자를 찾아요.", "Fridays 16:00-19:00, the youth center south of Jung-gu needs a volunteer to match peer mentors."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 짝은 다 정했어요. 게시판 명단 앞에 아이들이 모여 있다.", "This week's pairs are set. Kids crowd around the list on the board."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("문화의집 멘토링은 16~19시예요.", "Mentoring at the youth center runs 16:00-19:00."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L("중구 남쪽 동네로 가요.", "Head to south Jung-gu."))); return frame(parts); }
      parts.push(el("p", null, L("문화의집 선생님: \"지난 학기엔 짝을 대충 정했더니 한 달 만에 몰래 바꾼 애들이 생겼어. 멘토도 아이도 좋아하는 순서를 적어 냈으니까, 서로 지금 짝보다 더 좋아하는 둘이 안 남게 짝을 지어 줘.\"", "Youth center teacher: \"Last term we matched people loosely and within a month some swapped behind our backs. Mentors and kids both wrote their preferences. Pair them so no two people like each other more than their partners.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("🪢 명단 받기", "🪢 Take the lists"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🪢", color: "#f9a8d4", t: L("멘토링 짝 짓는 중", "Matching mentors"), m: L(`모둠 ${S.cur.i + 1}/2`, `Group ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 19) return null;
      return { ic: "🪢", color: "#f9a8d4", t: L("또래 멘토링 짝짓기 봉사", "Peer mentoring match"), m: L("금 16~19시, 중구 남쪽", "Fri 16:00-19:00, south Jung-gu"), go: open, later: h() < 14 };
    });
    K.peerMatch = { open, start, sel, link, check, reset, hint, cur, blocking, gs, greedyE, greedyM, countStable, make, get state() { return S; } };
  });
})();
