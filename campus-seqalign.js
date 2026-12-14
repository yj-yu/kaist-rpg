/* campus-seqalign.js: 🧬 의과학연구센터(E7) 유전자 서열 정렬 검수 알바. 수요일 13~16시, 주마다 한 번, 건물 카드.
   - 두 서열(A, C, G, T)을 위아래로 맞춘다. 칸이 같으면 +2, 다르면 -1, 빈칸(-)과 맞서면 -2.
   - 글자를 누르면 그 앞에 빈칸이 들어가고, 빈칸을 누르면 빠진다. 짧은 줄 끝은 빈칸으로 채워 센다.
   - 점수가 최고점(DP)에 닿으면 통과. 그냥 나란히 두기나 눈앞에서만 맞추기(greedy)로는 못 닿는 판만 낸다.
   - 판 둘(8글자, 11글자). 점검에서 한 번까지 틀리면 판마다 별 하나.
   - 친구(우정 1단계)와 오면 판마다 한 번 처음 어긋난 칸까지 맞는 정렬로 고쳐 준다(why seqAlign, 우정 +2, 별 둘 +3).
   이벤트 seqAlign {stars, friend, first, pay}
   API: KRPG.seqAlign = {open(), start(friend), tap(r, k), check(), reset(), hint(), cur(), score, best, greedy, make, state}
   저장 "kaist.seqalign.v1"  끄기 ?seqalign=0, 시험 ?seqalignany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]seqalign=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.seqalign.v1", ANY = /[?&]seqalignany=1\b/.test(location.search), CODE = "E7";
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const M = 2, X = -1, G = -2;

  function score(t, b) {
    const n = Math.max(t.length, b.length); let s = 0;
    for (let i = 0; i < n; i++) { const p = t[i] || "-", q = b[i] || "-"; if (p === "-" && q === "-") continue; s += p === "-" || q === "-" ? G : p === q ? M : X; }
    return s;
  }
  function best(a, b) {
    const n = a.length, m = b.length, D = Array.from({ length: n + 1 }, () => Array(m + 1).fill(0));
    for (let i = 1; i <= n; i++) D[i][0] = i * G; for (let j = 1; j <= m; j++) D[0][j] = j * G;
    for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++) D[i][j] = Math.max(D[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? M : X), D[i - 1][j] + G, D[i][j - 1] + G);
    const T = [], B = []; let i = n, j = m;
    while (i || j) {
      if (i && j && D[i][j] === D[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? M : X)) { T.push(a[--i]); B.push(b[--j]); }
      else if (i && D[i][j] === D[i - 1][j] + G) { T.push(a[--i]); B.push("-"); }
      else { T.push("-"); B.push(b[--j]); }
    }
    return { s: D[n][m], t: T.reverse(), b: B.reverse() };
  }
  // 눈앞만 보는 정렬: 같으면 맞추고, 다음 글자가 맞으면 빈칸 하나, 아니면 그냥 맞섬
  function greedy(a, b) {
    const T = [], B = []; let i = 0, j = 0;
    while (i < a.length || j < b.length) {
      if (i < a.length && j < b.length && a[i] === b[j]) { T.push(a[i++]); B.push(b[j++]); }
      else if (i + 1 < a.length && j < b.length && a[i + 1] === b[j]) { T.push(a[i++]); B.push("-"); }
      else if (j + 1 < b.length && i < a.length && a[i] === b[j + 1]) { T.push("-"); B.push(b[j++]); }
      else if (i < a.length && j < b.length) { T.push(a[i++]); B.push(b[j++]); }
      else if (i < a.length) { T.push(a[i++]); B.push("-"); } else { T.push("-"); B.push(b[j++]); }
    }
    return score(T, B);
  }
  function make(seed) {
    let v = mix("sq" + seed); const R = m => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % m; };
    const one = (len, edits) => {
      for (let t = 0; t < 400; t++) {
        const a = Array.from({ length: len }, () => "ACGT"[R(4)]), b = a.slice();
        for (let e = 0; e < edits; e++) { const k = R(3), p = R(b.length); if (k === 0) b[p] = "ACGT"[R(4)]; else if (k === 1 && b.length > len - 2) b.splice(p, 1); else if (b.length < len + 2) b.splice(p, 0, "ACGT"[R(4)]); }
        const o = best(a, b);
        if (!o.t.includes("-") || !o.b.includes("-") || o.s - score(a, b) < 4 || o.s - greedy(a, b) < 2) continue;
        return { a: a.join(""), b: b.join(""), best: o.s };
      }
      return null;
    };
    const p = one(8, 3), q = one(11, 4);
    return p && q ? [p, q] : null;
  }

  let S = { week: null, n: 0, stars: 0, earned: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 14, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const jo = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 0xac00; return w + (c >= 0 && c < 11172 && !(c % 28) ? b : a); };
    const isDay = () => ANY || cal().weekday === 3;
    const isTime = () => ANY || (isDay() && h() >= 13 && h() < 16);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    const fresh = c => { const P = c.ps[c.i]; c.rows = [P.a.split(""), P.b.split("")]; };
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const ps = make(wk()); if (!ps) return null;
      S.cur = { ps, i: 0, stars: 0, friend, hinted: -1, miss: 0 }; fresh(S.cur);
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    const now = c => score(c.rows[0], c.rows[1]);
    function tap(r, k) {
      const c = S.cur; r = +r; k = +k; if (!c || !(r === 0 || r === 1)) return null; const row = c.rows[r];
      if (!(k >= 0 && k < row.length)) return null;
      if (row[k] === "-") row.splice(k, 1);
      else { const P = c.ps[c.i]; if (row.length >= Math.max(P.a.length, P.b.length) + 4) return null; row.splice(k, 0, "-"); }
      save(); return row.join("");
    }
    function check() {
      const c = S.cur; if (!c) return null; const P = c.ps[c.i], s = now(c);
      if (s < P.best) { c.miss++; save(); return { low: true, s, best: P.best, miss: c.miss }; }
      const st = c.miss <= 1 ? 1 : 0, res = { done: true, miss: c.miss, star: st };
      c.stars += st; c.i++; c.miss = 0;
      if (c.i < 2) { fresh(c); save(); return res; }
      const stars = c.stars, pay = 12000 + 3000 * stars;
      S.cur = null; S.n++; S.stars += stars; S.earned += pay; S.last = { day: d(), stars, friend: c.friend, pay }; save();
      K.wallet?.earn?.(pay, L("유전자 서열 정렬 알바", "Gene alignment shift"));
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "seqAlign");
      K.rpg?.addXP?.(20 + stars * 12, L("서열 정렬", "Sequence alignment"));
      K.emit("seqAlign", { stars, friend: c.friend, first: S.n === 1, pay });
      return { ...res, end: { stars, pay } };
    }
    function reset() { const c = S.cur; if (!c) return false; fresh(c); save(); return true; }
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted === c.i) return null; const P = c.ps[c.i], o = best(P.a, P.b);
      const n = Math.max(c.rows[0].length, c.rows[1].length, o.t.length);
      let k = 0; while (k < n && (c.rows[0][k] || "-") === (o.t[k] || "-") && (c.rows[1][k] || "-") === (o.b[k] || "-")) k++;
      if (k >= o.t.length) return null;
      const fix = (orig, al) => { const head = al.slice(0, k + 1), used = head.filter(x => x !== "-").length; return head.concat(orig.slice(used).split("")); };
      c.rows = [fix(P.a, o.t), fix(P.b, o.b)]; c.hinted = c.i; save(); return { at: k + 1 };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "seqalign"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🧬 유전자 서열 정렬 검수", "🧬 Gene alignment check")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const doneMsg = z => z.end ? L(`검수표에 도장이 찍혔어요. 연구원이 "이 정렬이면 변이 위치가 바로 보여요" 한다. 별 ${z.end.stars}개, ${z.end.pay.toLocaleString()}원.`, `The checklist gets its stamp. The researcher says, "With this alignment the mutations jump out." ${z.end.stars} stars, ${z.end.pay.toLocaleString()} won.`) : L("이 서열은 최고점에 닿았어요. 다음 서열.", "This pair hits the top score. Next pair.");
    const COL = { A: "#22c55e", C: "#3b82f6", G: "#f59e0b", T: "#ef4444", "-": "#334155" };
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const P = c.ps[c.i], s = now(c), n = Math.max(c.rows[0].length, c.rows[1].length);
        parts.push(el("p", "letter", L(`서열 ${c.i + 1}/2. 같으면 +2, 다르면 -1, 빈칸과 맞서면 -2. 글자를 누르면 그 앞에 빈칸이 들어가고, 빈칸을 누르면 빠져요. 지금 ${s}점, 최고점 ${P.best}점. 틀린 점검 ${c.miss}번.`, `Pair ${c.i + 1}/2. Match +2, mismatch -1, against a gap -2. Tap a letter to put a gap before it, tap a gap to remove it. Now ${s}, best ${P.best}. Wrong checks: ${c.miss}.`)));
        const g = el("div"); g.style.cssText = `display:grid;grid-template-columns:repeat(${n},1fr);gap:2px;max-width:${n * 26}px;margin:6px auto;font-family:monospace`;
        for (let r = 0; r < 3; r++) for (let k = 0; k < n; k++) {
          if (r === 1) { const p = c.rows[0][k] || "-", q = c.rows[1][k] || "-", m = el("div", null, p === "-" && q === "-" ? "" : p === "-" || q === "-" ? " " : p === q ? "|" : "x"); m.style.cssText = "text-align:center;font-size:13px;color:" + (p === q && p !== "-" ? "#86efac" : "#fca5a5"); g.append(m); continue; }
          const ri = r ? 1 : 0, x = c.rows[ri][k];
          if (x == null) { g.append(el("div")); continue; }
          const b = el("button", null, x); b.type = "button"; b.dataset.r = ri; b.dataset.k = k;
          b.style.cssText = `padding:4px 0;font-size:15px;font-weight:700;font-family:monospace;border-radius:5px;border:1px solid #0f172a;background:${COL[x]};color:#fff`;
          b.onclick = () => { tap(ri, k); open(); };
          g.append(b);
        }
        parts.push(g);
        const r2 = el("div", "row");
        const cb = btn(L("✅ 점검", "✅ Check"), () => { const z = check(); if (z?.done) note = doneMsg(z); else if (z) note = L(`아직 ${z.s}점이에요. 최고점 ${z.best}점까지 올릴 수 있어요.`, `Only ${z.s} so far. It can reach ${z.best}.`); open(); }); cb.dataset.go = "check"; r2.append(cb);
        const rs = btn(L("🔄 빈칸 다 빼기", "🔄 Remove gaps"), () => { reset(); open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (c.friend && c.hinted !== c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); if (z) note = L(`${jo(nm(c.friend), "이", "가")} ${z.at}번째 칸까지 맞춰 놨어요. "빈칸 하나가 뒤를 통째로 맞춰 주기도 해."`, `${nm(c.friend)} aligns it up to column ${z.at}. "One gap can line up everything after it."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개, 번 돈 ${S.earned.toLocaleString()}원`, `${S.n} weeks, ${S.stars} stars, earned ${S.earned.toLocaleString()} won`)));
      if (!isDay()) { parts.push(el("p", null, L("수요일 13~16시, 의과학연구센터에서 유전자 서열 정렬을 손으로 검수할 학생을 찾아요.", "Wednesdays 13:00-16:00, the Biomedical Research Center needs students to hand-check gene alignments."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 검수는 끝났어요. 시퀀서가 조용히 돈다.", "This week's checks are done. The sequencer hums quietly."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("서열 검수는 13~16시예요.", "Alignment checks run 13:00-16:00."))); return frame(parts); }
      parts.push(el("p", null, L("연구원: \"프로그램이 낸 정렬이 이상할 때가 있어. 그냥 나란히 놓으면 한 글자 밀린 뒤가 다 틀려 보이거든. 빈칸을 넣어서 점수가 제일 높게 맞춰 줘.\"", "Researcher: \"Sometimes the software's alignment looks off. Line them up flat and one slipped letter makes everything after look wrong. Add gaps until the score is as high as it gets.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("🧬 서열 받기", "🧬 Take the sequences"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.d !== CODE || !isDay()) return;
      const card = document.getElementById("card"), rw = card?.querySelector(".row"); if (!rw || card.hidden) return;
      card.querySelector("#seqalign-card")?.remove();
      const box = el("div", "fact"); box.id = "seqalign-card";
      const b = btn(L("🧬 유전자 서열 정렬 알바", "🧬 Gene alignment shift"), () => { K.closeCard?.(); open(); }); b.style.color = ""; box.append(b); rw.before(box);
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🔡", color: "#86efac", t: L("서열 정렬 검수 중", "Checking alignments"), m: L(`서열 ${S.cur.i + 1}/2`, `Pair ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 16) return null;
      return { ic: "🔡", color: "#86efac", t: L("유전자 서열 정렬 알바", "Gene alignment shift"), m: L("수 13~16시, 의과학연구센터(E7)", "Wed 13:00-16:00, E7"), go: open, later: h() < 11 };
    });
    K.seqAlign = { open, start, tap, check, reset, hint, cur, score, best, greedy, make, get state() { return S; } };
  });
})();
