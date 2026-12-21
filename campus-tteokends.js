/* campus-tteokends.js: 🥮 대덕 송촌 경로당 말벗 봉사, 할머니와 "양 끝 떡 집기". 수요일 13~16시, 주마다 한 번, 대덕 송촌 300m 안.
   - 떡 접시가 한 줄로 놓여 있다. 나부터 번갈아 줄의 왼쪽 끝이나 오른쪽 끝 접시 하나를 가져간다. 접시마다 떡 개수가 다르다.
   - 할머니는 이 놀이의 고수라 늘 가장 좋은 수를 둔다. 내가 끝까지 잘 두면 얻을 수 있는 최대 떡 수(DP)를 채우면 이긴 판.
   - 판 둘(접시 8, 10). "두 끝 중 큰 접시 집기"(greedy)로는 최대를 못 채우는 판만 낸다.
   - 끝 접시를 누르면 가져간다. 할머니 차례는 바로 이어진다. 최대를 못 채우고 끝나면 틀린 한 번으로 세고 같은 판을 다시.
   - 한 번까지 틀리면 판마다 별 하나. 친구(우정 1단계)와 오면 판마다 한 번 지금 집을 쪽을 귀띔해 준다. 봉사 2시간, 우정 +2(별 둘 +3).
   이벤트 tteokEnds {stars, friend, first}
   API: KRPG.tteokEnds = {open(), start(friend), take(side), reset(), hint(), cur(), best, move, greedy, make, state}
   저장 "kaist.tteokends.v1"  끄기 ?tteokends=0, 시험 ?tteokendsany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]tteokends=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.tteokends.v1", ANY = /[?&]tteokendsany=1\b/.test(location.search), PLACE = "daedeok-songchon";
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };

  // v[lo..hi]에서 지금 둘 사람이 얻는 최대(상대도 최선): 표로
  function table(v) {
    const n = v.length, T = Array.from({ length: n }, () => new Array(n).fill(0)), pre = [0]; v.forEach(x => pre.push(pre[pre.length - 1] + x));
    for (let len = 1; len <= n; len++) for (let lo = 0; lo + len - 1 < n; lo++) {
      const hi = lo + len - 1, sum = pre[hi + 1] - pre[lo];
      T[lo][hi] = len === 1 ? v[lo] : Math.max(sum - T[lo + 1][hi], sum - T[lo][hi - 1]);
    }
    return T;
  }
  const best = v => table(v)[0][v.length - 1];
  // 지금 [lo, hi]에서 가장 좋은 쪽(0 왼쪽, 1 오른쪽). 같으면 왼쪽
  function move(v, lo, hi) {
    if (lo === hi) return 0; const T = table(v), pre = [0]; v.forEach(x => pre.push(pre[pre.length - 1] + x));
    const sum = pre[hi + 1] - pre[lo]; return sum - T[lo + 1][hi] >= sum - T[lo][hi - 1] ? 0 : 1;
  }
  // 나는 큰 끝을 집고 할머니는 최선을 둘 때 내 떡 수
  function greedy(v) {
    let lo = 0, hi = v.length - 1, me = 0, turn = 0;
    while (lo <= hi) { const s = turn ? move(v, lo, hi) : (v[lo] >= v[hi] ? 0 : 1), x = s ? v[hi--] : v[lo++]; if (!turn) me += x; turn ^= 1; }
    return me;
  }
  function make(seed) {
    let v = mix("te1" + seed); const R = q => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % q; };
    const one = n => {
      for (let t = 0; t < 3000; t++) {
        const a = []; for (let i = 0; i < n; i++) a.push(1 + R(9));
        const b = best(a); if (b - greedy(a) < 2) continue;
        return { v: a, opt: b };
      }
      return null;
    };
    const p = one(8), q = one(10);
    return p && q ? [p, q] : null;
  }

  let S = { week: null, n: 0, stars: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 14, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const isDay = () => ANY || cal().weekday === 3;
    const isTime = () => ANY || (isDay() && h() >= 13 && h() < 16);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    const fresh = P => ({ lo: 0, hi: P.v.length - 1, me: 0, gm: 0, log: [] });
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime() || !near()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const ps = make(wk()); if (!ps) return null;
      S.cur = { ps, i: 0, b: fresh(ps[0]), stars: 0, friend, hinted: -1, miss: 0 };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function finish() {
      const c = S.cur, st = c.miss <= 1 ? 1 : 0, res = { done: true, miss: c.miss, star: st };
      c.stars += st; c.i++; c.miss = 0;
      if (c.i < 2) { c.b = fresh(c.ps[c.i]); save(); return res; }
      const stars = c.stars;
      S.cur = null; S.n++; S.stars += stars; S.last = { day: d(), stars, friend: c.friend }; save();
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "tteokEnds");
      K.rpg?.addXP?.(25 + stars * 12, L("경로당 말벗 봉사", "Senior center visit"));
      K.emit("tteokEnds", { stars, friend: c.friend, first: S.n === 1 });
      return { ...res, end: { stars } };
    }
    // 내가 한쪽을 집고, 남았으면 할머니가 최선으로 집는다
    function take(side) {
      const c = S.cur; side = +side; if (!c || (side !== 0 && side !== 1)) return null; const P = c.ps[c.i], b = c.b; if (b.lo > b.hi) return null;
      const x = side ? P.v[b.hi--] : P.v[b.lo++]; b.me += x; b.log.push(["me", side, x]);
      if (b.lo <= b.hi) { const g = move(P.v, b.lo, b.hi), y = g ? P.v[b.hi--] : P.v[b.lo++]; b.gm += y; b.log.push(["gm", g, y]); }
      if (b.lo > b.hi) {
        if (b.me >= P.opt) return finish();
        c.miss++; const z = { lost: true, me: b.me, opt: P.opt, miss: c.miss }; c.b = fresh(P); save(); return z;
      }
      save(); return { me: b.me, gm: b.gm };
    }
    // 이미 기운 판을 접으면 진 판으로 센다
    function reset() { const c = S.cur; if (!c) return false; const P = c.ps[c.i], b = c.b; if (b.lo <= b.hi && b.log.length && b.me + table(P.v)[b.lo][b.hi] < P.opt) c.miss++; c.b = fresh(P); save(); return true; }
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted === c.i) return null; const P = c.ps[c.i], b = c.b;
      // 이미 손해 본 판이면 처음부터
      const T = table(P.v), can = b.me + (b.lo <= b.hi ? T[b.lo][b.hi] : 0); let back = false;
      if (can < P.opt) { back = true; c.b = fresh(P); }
      c.hinted = c.i; save(); return { side: move(P.v, c.b.lo, c.b.hi), back };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "tteokends"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🥮 경로당 양 끝 떡 집기", "🥮 Rice cakes from the ends")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const doneMsg = z => z.end ? L(`할머니가 무릎을 탁 친다. "아이고, 나한테서 떡을 이만큼 가져간 사람은 처음이네." 둘이 떡을 나눠 먹는다. 별 ${z.end.stars}개, 봉사 2시간.`, `Grandma slaps a knee. "Well! Nobody's ever taken this many rice cakes off me." You share them over tea. ${z.end.stars} stars, 2 volunteer hours.`) : L("한 판 더 하재요. 할머니가 새 접시를 내온다.", "Grandma wants another round and brings out fresh plates.");
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const P = c.ps[c.i], b = c.b;
        parts.push(el("p", "letter", L(`판 ${c.i + 1}/2. 나부터 번갈아 줄 양 끝 접시 하나를 가져가요. 할머니는 늘 가장 좋은 수를 둬요. 떡 ${P.opt}개 이상 모으면 이긴 판. 내 떡 ${b.me}개, 할머니 떡 ${b.gm}개, 틀린 횟수 ${c.miss}번.`, `Round ${c.i + 1}/2. Taking turns, starting with you, take one plate from either end of the row. Grandma always plays the best move. Collect ${P.opt} or more rice cakes to win the round. You: ${b.me}, Grandma: ${b.gm}, misses: ${c.miss}.`)));
        const row = el("div"); row.style.cssText = "display:flex;flex-wrap:nowrap;justify-content:center;gap:3px;max-width:350px;margin:8px auto";
        P.v.forEach((x, i) => {
          const gone = i < b.lo || i > b.hi, end = !gone && (i === b.lo || i === b.hi), side = i === b.lo ? 0 : 1;
          const t = el("button", null, gone ? "" : `🍡\n${x}`); t.type = "button"; if (end) t.dataset.side = side;
          t.style.cssText = `white-space:pre-line;width:31px;height:56px;padding:1px;border-radius:50%/40%;font-weight:800;font-size:15px;color:#fff;background:${gone ? "transparent" : end ? "#b45309" : "#334155"};border:2px ${gone ? "dashed #475569" : end ? "solid #fde047" : "solid #64748b"};opacity:${gone ? .4 : 1}`;
          if (end) t.onclick = () => { const z = take(side); if (z?.lost) note = L(`떡 ${z.me}개로 끝났어요. ${z.opt}개는 모을 수 있었어요. 할머니가 웃으며 접시를 다시 늘어놓는다.`, `You ended with ${z.me}. ${z.opt} was possible. Grandma laughs and sets the plates out again.`); else if (z?.done) note = doneMsg(z); open(); };
          row.append(t);
        });
        parts.push(row);
        const lg = b.log.slice(-2).map(([w, s, x]) => (w === "me" ? L("나", "Me") : L("할머니", "Grandma")) + L(`: ${s ? "오른쪽" : "왼쪽"} ${x}개`, `: ${s ? "right" : "left"} ${x}`)).join("  ");
        if (lg) parts.push(el("p", "sub", lg));
        const r2 = el("div", "row");
        const rs = btn(L("🔄 처음부터", "🔄 Restart"), () => { reset(); open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (c.friend && c.hinted !== c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); if (z) note = L(`${nm(c.friend)}: ${z.back ? "이번 판은 벌써 기울었어. 처음부터. " : ""}지금은 ${z.side ? "오른쪽" : "왼쪽"}. "눈앞의 큰 접시만 보지 마. 내가 집고 나면 할머니 앞에 뭐가 드러나는지 봐."`, `${nm(c.friend)}: ${z.back ? "This round is already lost. Start over. " : ""}Take the ${z.side ? "right" : "left"} one now. "Don't just grab the bigger plate. Look at what you leave exposed for Grandma."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개`, `${S.n} weeks, ${S.stars} stars`)));
      if (!isDay()) { parts.push(el("p", null, L("수요일 13~16시, 송촌 경로당에서 어르신 말벗 봉사자를 찾아요.", "Wednesdays 13:00-16:00, the Songchon senior center looks for volunteers to keep the elders company."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주는 할머니랑 실컷 놀았어요. 다음 주엔 설욕하겠다고 벼르신다.", "You played plenty with Grandma this week. Grandma's vowing revenge next week."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("경로당 봉사는 13~16시예요.", "The senior center visit runs 13:00-16:00."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L("대덕, 송촌 동네로 가요.", "Head to Daedeok and Songchon."))); return frame(parts); }
      parts.push(el("p", null, L("할머니: \"학생, 떡 집기 할 줄 알아? 줄 양 끝에서만 하나씩 번갈아 가져가는 거야. 큰 접시만 덥석 집으면 내가 다 가져간다? 우리 손주도 한 번을 못 이겼어.\"", "Grandma: \"Do you know the rice cake game? We take turns grabbing one plate from either end of the row. Grab only the big ones and I'll take everything, you know. My grandkid has never beaten me once.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("🥮 한 판 하기", "🥮 Play a round"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🥮", color: "#b45309", t: L("할머니와 떡 집기 중", "Rice cake game with Grandma"), m: L(`판 ${S.cur.i + 1}/2`, `Round ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 16) return null;
      return { ic: "🥮", color: "#b45309", t: L("경로당 말벗 봉사", "Senior center visit"), m: L("수 13~16시, 대덕 송촌", "Wed 13:00-16:00, Daedeok-Songchon"), go: open, later: h() < 11 };
    });
    K.tteokEnds = { open, start, take, reset, hint, cur, best, move, greedy, make, get state() { return S; } };
  });
})();
