/* campus-magnetbox.js: 🔴 노은 도서관 어린이 자석 블록 교실 정리 봉사. 목요일 14~17시, 주마다 한 번, 노은 300m 안.
   - 판에 두 칸짜리 블록 자리가 나뉘어 있다. 자리마다 자석 블록(한쪽 N, 한쪽 S)이나 나무 블록을 넣는다(자석 퍼즐, Magnets).
   - 같은 극끼리는 변으로 붙으면 밀어내서 안 된다. 줄 끝 숫자는 그 줄의 N 칸 수(왼쪽, 위)와 S 칸 수(오른쪽, 아래).
   - 판 둘(4x4, 6x6). 답이 하나뿐인 판만 낸다(가지치기 전수).
   - 칸을 누르면 그 블록이 N이 여기, S가 여기, 나무, 빈자리 차례로 바뀐다. 빈자리는 나무로 친다. 한 번까지 틀리면 판마다 별 하나.
   - 친구(우정 1단계)와 오면 판마다 한 번 한 줄의 블록을 다 넣어 준다. 봉사 2시간, 우정 +2(별 둘 +3).
   이벤트 magnetBox {stars, friend, first}
   API: KRPG.magnetBox = {open(), start(friend), tap(p), check(), reset(), hint(), cur(), cells, counts, valid, solve, make, state}
   저장 "kaist.magnetbox.v1"  끄기 ?magnetbox=0, 시험 ?magnetboxany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]magnetbox=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.magnetbox.v1", ANY = /[?&]magnetboxany=1\b/.test(location.search), PLACE = "noeun";
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const nbr = (n, p) => { const x = p % n, y = (p / n) | 0, o = []; if (x > 0) o.push(p - 1); if (x < n - 1) o.push(p + 1); if (y > 0) o.push(p - n); if (y < n - 1) o.push(p + n); return o; };
  // D: 도미노 [[a,b],...] (a<b 칸 번호). st[k]: 0 빈 블록, 1 a가 +, 2 a가 -. 칸 값: 1 +, -1 -, 0 없음
  function cells(n, D, st) { const g = new Array(n * n).fill(0); D.forEach(([a, b], k) => { if (st[k] === 1) { g[a] = 1; g[b] = -1; } else if (st[k] === 2) { g[a] = -1; g[b] = 1; } }); return g; }
  function counts(n, g) { const r = { rp: [], rm: [], cp: [], cm: [] }; for (let i = 0; i < n; i++) { let a = 0, b = 0, c = 0, d = 0; for (let j = 0; j < n; j++) { const u = g[i * n + j], v = g[j * n + i]; if (u > 0) a++; if (u < 0) b++; if (v > 0) c++; if (v < 0) d++; } r.rp.push(a); r.rm.push(b); r.cp.push(c); r.cm.push(d); } return r; }
  function valid(n, D, C, st) {
    const g = cells(n, D, st);
    for (let p = 0; p < n * n; p++) if (g[p] && nbr(n, p).some(t => g[t] === g[p])) return false;
    const k = counts(n, g); return ["rp", "rm", "cp", "cm"].every(t => k[t].every((x, i) => x === C[t][i]));
  }
  function solve(n, D, C, lim = 2) {
    const N = n * n, g = new Array(N).fill(0), st = new Array(D.length).fill(-1), own = new Array(N);
    D.forEach(([a, b], k) => { own[a] = k; own[b] = k; });
    const cnt = { rp: new Array(n).fill(0), rm: new Array(n).fill(0), cp: new Array(n).fill(0), cm: new Array(n).fill(0) };
    // 줄마다 아직 안 정한 칸 수
    const fr = new Array(n).fill(n), fc = new Array(n).fill(n);
    let out = 0, first = null, steps = 0;
    const put = (p, v, s) => { const r = (p / n) | 0, c = p % n; g[p] = v; fr[r] -= s; fc[c] -= s; if (v > 0) { cnt.rp[r] += s; cnt.cp[c] += s; } else if (v < 0) { cnt.rm[r] += s; cnt.cm[c] += s; } };
    const okLine = (p) => { const r = (p / n) | 0, c = p % n; return cnt.rp[r] <= C.rp[r] && cnt.rm[r] <= C.rm[r] && cnt.cp[c] <= C.cp[c] && cnt.cm[c] <= C.cm[c] && C.rp[r] - cnt.rp[r] + C.rm[r] - cnt.rm[r] <= fr[r] && C.cp[c] - cnt.cp[c] + C.cm[c] - cnt.cm[c] <= fc[c]; };
    const go = k => {
      if (out >= lim) return; if (++steps > 400000) { out = lim; return; }
      if (k === D.length) { if (valid(n, D, C, st)) { out++; if (!first) first = st.slice(); } return; }
      const [a, b] = D[k];
      for (const s of [0, 1, 2]) {
        const va = s === 1 ? 1 : s === 2 ? -1 : 0, vb = -va;
        if (va && (nbr(n, a).some(t => g[t] === va) || nbr(n, b).some(t => g[t] === vb))) continue;
        put(a, va, 1); put(b, vb, 1); st[k] = s;
        if (okLine(a) && okLine(b)) go(k + 1);
        put(a, va, -1); put(b, vb, -1); g[a] = 0; g[b] = 0; st[k] = -1;
      }
    };
    go(0); return { cnt: out, first, steps };
  }
  function make(seed) {
    let v = mix("mg1" + seed); const R = q => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % q; };
    const tile = n => { // 무작위 도미노 깔기
      for (let t = 0; t < 200; t++) { const used = new Array(n * n).fill(false), D = []; let ok = true;
        for (let p = 0; p < n * n && ok; p++) { if (used[p]) continue; const o = []; if (p % n < n - 1 && !used[p + 1]) o.push(p + 1); if (p + n < n * n) o.push(p + n); if (!o.length) { ok = false; break; } const q = o[R(o.length)]; used[p] = used[q] = true; D.push([p, q]); }
        if (ok) return D; }
      return null;
    };
    const one = n => {
      for (let t = 0; t < 400; t++) {
        const D = tile(n); if (!D) continue; const st = new Array(D.length).fill(0), g = new Array(n * n).fill(0);
        const ord = [...D.keys()]; for (let i = ord.length - 1; i > 0; i--) { const j = R(i + 1); [ord[i], ord[j]] = [ord[j], ord[i]]; }
        for (const k of ord) { if (R(10) < 3) continue; const [a, b] = D[k], s = 1 + R(2), va = s === 1 ? 1 : -1;
          const tryS = [s, 3 - s]; for (const s2 of tryS) { const x = s2 === 1 ? 1 : -1; if (nbr(n, a).some(u => g[u] === x) || nbr(n, b).some(u => g[u] === -x)) continue; st[k] = s2; g[a] = x; g[b] = -x; break; } }
        if (st.filter(Boolean).length < D.length * 0.5) continue;
        const C = counts(n, cells(n, D, st));
        if (solve(n, D, C).cnt !== 1) continue;
        return { n, D, C, sol: st };
      }
      return null;
    };
    const p = one(4), q = one(6);
    return p && q ? [p, q] : null;
  }

  // 플레이어 블록: -1 빈자리, 0 나무, 1 앞 칸 N, 2 앞 칸 S
  const asSt = s => s.map(x => x < 0 ? 0 : x);
  let S = { week: null, n: 0, stars: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 15, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const isDay = () => ANY || cal().weekday === 4;
    const isTime = () => ANY || (isDay() && h() >= 14 && h() < 17);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    const blank = P => new Array(P.D.length).fill(-1);
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime() || !near()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const ps = make(wk()); if (!ps) return null;
      S.cur = { ps, i: 0, s: blank(ps[0]), stars: 0, friend, hinted: -1, miss: 0 };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    // 칸 p를 누르면 그 칸이 N인 블록 -> S인 블록 -> 나무 -> 빈자리
    function tap(p) {
      const c = S.cur; p = +p; if (!c) return null; const P = c.ps[c.i], k = P.D.findIndex(([a, b]) => a === p || b === p); if (k < 0) return null;
      const front = P.D[k][0] === p, nS = front ? 1 : 2, sS = front ? 2 : 1, x = c.s[k];
      c.s[k] = x === nS ? sS : x === sS ? 0 : x === 0 ? -1 : nS; save(); return c.s[k];
    }
    function check() {
      const c = S.cur; if (!c) return null; const P = c.ps[c.i];
      if (c.s.every(x => x < 0)) return { blank: true };
      if (!valid(P.n, P.D, P.C, asSt(c.s))) { c.miss++; save(); return { wrong: true, miss: c.miss }; }
      const st = c.miss <= 1 ? 1 : 0, res = { done: true, miss: c.miss, star: st };
      c.stars += st; c.i++; c.miss = 0;
      if (c.i < 2) { c.s = blank(c.ps[c.i]); save(); return res; }
      const stars = c.stars;
      S.cur = null; S.n++; S.stars += stars; S.last = { day: d(), stars, friend: c.friend }; save();
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "magnetBox");
      K.rpg?.addXP?.(25 + stars * 12, L("어린이 자석 교실 봉사", "Kids' magnet class volunteering"));
      K.emit("magnetBox", { stars, friend: c.friend, first: S.n === 1 });
      return { ...res, end: { stars } };
    }
    function reset() { const c = S.cur; if (!c) return false; c.s = blank(c.ps[c.i]); save(); return true; }
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted === c.i) return null; const P = c.ps[c.i], n = P.n;
      // 틀린 블록이 가장 많은 줄
      let best = -1, bo = 0;
      for (let r = 0; r < n; r++) { const ks = new Set(); P.D.forEach(([a, b], k) => { if (((a / n) | 0) === r || ((b / n) | 0) === r) ks.add(k); }); const off = [...ks].filter(k => c.s[k] !== P.sol[k]).length; if (off > bo) { bo = off; best = r; } }
      if (best < 0) return null;
      P.D.forEach(([a, b], k) => { if (((a / n) | 0) === best || ((b / n) | 0) === best) c.s[k] = P.sol[k]; });
      c.hinted = c.i; save(); return { row: best + 1 };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "magnetbox"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🔴 노은 도서관 어린이 자석 교실", "🔴 Noeun library kids' magnet class")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const doneMsg = z => z.end ? L(`마지막 블록을 넣자 판이 딸깍 닫힌다. 사서 선생님: "밀어내는 블록 하나 없이 깔끔하네요. 다음 주 아이들이 좋아하겠어요." 별 ${z.end.stars}개, 봉사 2시간.`, `The last block goes in and the box clicks shut. Librarian: "Not one block pushing another. The kids will love it next week." ${z.end.stars} stars, 2 volunteer hours.`) : L("이 상자는 다 정리했어요. 큰 상자로.", "This box is sorted. On to the big box.");
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const P = c.ps[c.i], n = P.n, g = cells(n, P.D, asSt(c.s)), own = new Array(n * n);
        P.D.forEach(([a, b], k) => { own[a] = k; own[b] = k; });
        parts.push(el("p", "letter", L(`상자 ${c.i + 1}/2. 두 칸 자리마다 자석 블록(N과 S)이나 나무 블록을 넣어요. 같은 극끼리 옆에 붙으면 안 돼요. 왼쪽과 위 숫자는 그 줄 N 칸 수, 오른쪽과 아래는 S 칸 수예요. 칸을 누르면 N, S, 나무, 빈자리 차례. 빈자리는 나무로 쳐요. 틀린 확인 ${c.miss}번.`, `Box ${c.i + 1}/2. Each two-square slot holds a magnet block (N and S) or a wooden block. Same poles can't sit side by side. Left and top numbers count N squares in that line, right and bottom count S. Tap a square: N, S, wood, empty. Empty counts as wood. Wrong checks: ${c.miss}.`)));
        const box = el("div"); box.style.cssText = `display:grid;grid-template-columns:repeat(${n + 2},36px);gap:2px;margin:8px auto;width:max-content;background:#e0f2fe;padding:5px;border-radius:10px;color:#0f172a`;
        const lab = (x, col) => { const t = el("div", null, x == null ? "" : String(x)); t.style.cssText = `width:36px;height:30px;display:flex;align-items:center;justify-content:center;font-weight:800;color:${col}`; return t; };
        const k0 = counts(n, g), done = (a, b) => a === b ? "#64748b" : null;
        box.append(lab("")); for (let x = 0; x < n; x++) box.append(lab(P.C.cp[x], done(k0.cp[x], P.C.cp[x]) || "#dc2626")); box.append(lab(""));
        for (let y = 0; y < n; y++) {
          box.append(lab(P.C.rp[y], done(k0.rp[y], P.C.rp[y]) || "#dc2626"));
          for (let x = 0; x < n; x++) {
            const p = y * n + x, k = own[p], v = g[p], st = c.s[k], [a, b] = P.D[k], t = btn(v > 0 ? "N" : v < 0 ? "S" : st === 0 ? "🪵" : "", () => { tap(p); open(); }); t.dataset.sq = p;
            const o = a === p ? b : a, side = o === p + 1 ? "right" : o === p - 1 ? "left" : o === p + n ? "bottom" : "top";
            t.style.cssText = `width:36px;height:36px;padding:0;font-size:16px;font-weight:900;color:#fff;background:${v > 0 ? "#dc2626" : v < 0 ? "#2563eb" : st === 0 ? "#d6b98c" : "#cbd5e1"};border:3px solid #334155;border-${side}:1px dashed #94a3b8;border-radius:6px`;
            box.append(t);
          }
          box.append(lab(P.C.rm[y], done(k0.rm[y], P.C.rm[y]) || "#2563eb"));
        }
        box.append(lab("")); for (let x = 0; x < n; x++) box.append(lab(P.C.cm[x], done(k0.cm[x], P.C.cm[x]) || "#2563eb")); box.append(lab(""));
        parts.push(box);
        const r2 = el("div", "row");
        const cb = btn(L("✅ 상자 닫아 보기", "✅ Close the box"), () => { const z = check(); if (z?.done) note = doneMsg(z); else if (z?.blank) note = L("아직 넣은 블록이 없어요.", "No blocks in yet."); else if (z) note = L("뚜껑을 덮으려는데 블록이 툭 튀어 오른다. 사서 선생님: \"같은 극이 붙었거나 줄 숫자가 안 맞나 봐요.\"", "As the lid comes down, a block pops up. Librarian: \"Same poles touching, or a line count is off.\""); open(); }); cb.dataset.go = "check"; r2.append(cb);
        const rs = btn(L("🔄 처음부터", "🔄 Restart"), () => { reset(); open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (c.friend && c.hinted !== c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); if (z) note = L(`${nm(c.friend)}: ${z.row}번째 줄은 내가 채웠어. "N 숫자와 S 숫자를 더한 게 줄 칸 수에 가까우면 나무 블록이 거의 없다는 뜻이야."`, `${nm(c.friend)}: I filled row ${z.row}. "When N plus S is close to the row length, there's hardly any wood in it."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개`, `${S.n} weeks, ${S.stars} stars`)));
      if (!isDay()) { parts.push(el("p", null, L("목요일 14~17시, 노은 도서관 어린이 자석 교실에서 블록 상자 정리할 봉사자를 찾아요.", "Thursdays 14:00-17:00, the Noeun library kids' magnet class needs volunteers to sort block boxes."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 상자는 다 정리했어요. 책장 옆에 상자가 가지런하다.", "This week's boxes are sorted and lined up by the shelves."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("상자 정리는 14~17시예요.", "Box sorting runs 14:00-17:00."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L("유성구 노은동 쪽으로 가요.", "Head to Noeun-dong in Yuseong."))); return frame(parts); }
      parts.push(el("p", null, L("사서 선생님: \"아이들이 자석 블록을 다 쏟아 놨어요. 상자 줄마다 N이 몇 칸, S가 몇 칸인지 적힌 대로 넣어야 다음 수업에 써요. 같은 극끼리 붙이면 뚜껑이 안 닫혀요.\"", "Librarian: \"The kids dumped out all the magnet blocks. Each line of the box has to match how many N and S squares it says, or we can't use it next class. Put same poles together and the lid won't close.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("🔴 상자 받기", "🔴 Take a box"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🔴", color: "#dc2626", t: L("자석 블록 정리 중", "Sorting magnet blocks"), m: L(`상자 ${S.cur.i + 1}/2`, `Box ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 17) return null;
      return { ic: "🔴", color: "#dc2626", t: L("어린이 자석 교실 봉사", "Kids' magnet class volunteering"), m: L("목 14~17시, 노은", "Thu 14:00-17:00, Noeun"), go: open, later: h() < 12 };
    });
    K.magnetBox = { open, start, tap, check, reset, hint, cur, cells, counts, valid, solve, make, get state() { return S; } };
  });
})();
