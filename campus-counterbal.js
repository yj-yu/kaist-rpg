/* campus-counterbal.js: 🧠 fMRI 실험 순서 짜기. 금요일 10~13시, fMRI 센터(N23) 건물 카드에서 주마다 한 번.
   - 뇌 영상 실험은 보여 주는 순서가 결과를 흔든다(앞 자극의 여운). 그래서 참가자마다 순서를 바꿔 균형을 맞춘다.
     표 하나는 참가자(줄) x 순서(칸). 규칙 셋: 줄마다 자극이 한 번씩, 칸마다 한 번씩, 그리고 "X 바로 다음 Y"가 표 전체에서 딱 한 번씩.
   - 표 둘: 4x4(자극 넷), 6x6(자극 여섯). 몇 칸은 미리 채워져 있고 답은 하나뿐이다. 빈칸을 눌러 자극을 바꾼다.
   - 제출은 표마다 두 번. 첫 번에 맞으면 별 둘, 두 번째에 맞으면 별 하나. 틀리면 어긋난 규칙 수를 알려 준다.
   - 일당 14,000원 + 별마다 1,500원.
   - 친구(우정 1단계)와 오면 표마다 한 칸을 대신 채워 준다(why counterBal, 우정 +2, 별 넷이면 +3).
   이벤트 counterBal {stars, friend, first}
   API: KRPG.counterBal = {open(), start(friend), cycle(r,c), submit(), hint(), cur(), check, count, make, williams, state}  저장 "kaist.counterbal.v1"  끄기 ?counterbal=0, 시험 ?counterbalany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]counterbal=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.counterbal.v1", ANY = /[?&]counterbalany=1\b/.test(location.search), CODE = "N23";
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const STIM = [["😀", "얼굴", "faces"], ["🏠", "집", "houses"], ["🔤", "글자", "letters"], ["🔊", "소리", "sounds"], ["🖐️", "손", "hands"], ["🌳", "나무", "trees"]];
  // 윌리엄스 방진(자극 수 짝수): 첫 줄 0,1,n-1,2,n-2,... 둘째 줄부터 한 칸씩 더함
  function williams(n) { const f = [0]; for (let k = 1, lo = 1, hi = n - 1; k < n; k++) f.push(k % 2 ? lo++ : hi--); return Array.from({ length: n }, (_, i) => f.map(x => (x + i) % n)); }
  // 어긋난 규칙 수(빈칸 null 은 셈하지 않음)
  function check(g) {
    const n = g.length; let bad = 0;
    for (let i = 0; i < n; i++) { const r = new Set(), c = new Set(); for (let j = 0; j < n; j++) { if (g[i][j] != null) { if (r.has(g[i][j])) bad++; r.add(g[i][j]); } if (g[j][i] != null) { if (c.has(g[j][i])) bad++; c.add(g[j][i]); } } }
    const pr = new Map(); for (let i = 0; i < n; i++) for (let j = 0; j + 1 < n; j++) { const a = g[i][j], b = g[i][j + 1]; if (a == null || b == null) continue; const k = a * n + b; pr.set(k, (pr.get(k) || 0) + 1); }
    for (const v of pr.values()) if (v > 1) bad += v - 1;
    return bad;
  }
  const full = g => g.every(r => r.every(x => x != null));
  // 빈칸을 채우는 방법 수(lim 까지만 셈)
  function count(g, lim = 2) {
    const n = g.length, w = g.map(r => r.slice()); let found = 0;
    const cells = []; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (w[i][j] == null) cells.push([i, j]);
    const pairs = new Set(); for (let i = 0; i < n; i++) for (let j = 0; j + 1 < n; j++) if (w[i][j] != null && w[i][j + 1] != null) pairs.add(w[i][j] * n + w[i][j + 1]);
    function ok(i, j, v) {
      for (let k = 0; k < n; k++) if (w[i][k] === v || w[k][j] === v) return false;
      if (j > 0 && w[i][j - 1] != null && pairs.has(w[i][j - 1] * n + v)) return false;
      if (j + 1 < n && w[i][j + 1] != null && pairs.has(v * n + w[i][j + 1])) return false;
      return true;
    }
    function go(k) {
      if (found >= lim) return;
      if (k === cells.length) { found++; return; }
      const [i, j] = cells[k];
      for (let v = 0; v < n; v++) {
        if (!ok(i, j, v)) continue;
        w[i][j] = v; const a = j > 0 && w[i][j - 1] != null ? w[i][j - 1] * n + v : -1, b = j + 1 < n && w[i][j + 1] != null ? v * n + w[i][j + 1] : -1;
        if (a === b && a >= 0) { w[i][j] = null; continue; }
        if (a >= 0) pairs.add(a); if (b >= 0) pairs.add(b);
        go(k + 1);
        if (a >= 0) pairs.delete(a); if (b >= 0) pairs.delete(b); w[i][j] = null;
      }
    }
    go(0); return found;
  }
  function make(seed) {
    let v = mix("cb" + seed); const R = m => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % m; };
    const shuf = a => { for (let i = a.length - 1; i > 0; i--) { const j = R(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    return [[4, 6], [6, 14]].map(([n, keep]) => {
      const sym = shuf([...Array(n).keys()]), rows = shuf([...Array(n).keys()]), rev = R(2) === 1, W = williams(n);
      const sol = rows.map(i => { const r = W[i].map(x => sym[x]); return rev ? r.reverse() : r; });
      const g = sol.map(r => r.slice());
      const order = shuf([...Array(n * n).keys()]); let left = n * n;
      for (const k of order) { if (left <= keep) break; const i = Math.floor(k / n), j = k % n, x = g[i][j]; g[i][j] = null; if (count(g) !== 1) g[i][j] = x; else left--; }
      return { n, sol, given: g };
    });
  }
  let S = { week: null, n: 0, stars: 0, earned: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 11, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const isDay = () => ANY || cal().weekday === 5;
    const isTime = () => ANY || (isDay() && h() >= 10 && h() < 13);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    function begin(c) { const q = c.qs[c.i]; c.g = q.given.map(r => r.slice()); c.fixed = q.given.map(r => r.map(x => x != null)); c.tries = 0; c.hinted = false; }
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      S.cur = { qs: make(wk()), i: 0, stars: 0, friend }; begin(S.cur);
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function cycle(r, c) {
      const C = S.cur; if (!C || C.fixed[r]?.[c] !== false) return null;
      const n = C.g.length, x = C.g[r][c]; C.g[r][c] = x == null ? 0 : x + 1 < n ? x + 1 : null; save(); return C.g[r][c];
    }
    function hint() {
      const C = S.cur; if (!C || !C.friend || C.hinted) return null;
      const q = C.qs[C.i]; let at = null;
      for (let i = 0; i < q.n && !at; i++) for (let j = 0; j < q.n && !at; j++) if (!C.fixed[i][j] && C.g[i][j] !== q.sol[i][j]) at = [i, j];
      if (!at) return null;
      C.g[at[0]][at[1]] = q.sol[at[0]][at[1]]; C.fixed[at[0]][at[1]] = true; C.hinted = true; save(); return at;
    }
    function submit() {
      const C = S.cur; if (!C) return null;
      const bad = check(C.g), done = full(C.g) && !bad; C.tries++;
      if (!done && C.tries < 2) { save(); return { ok: false, bad, blank: C.g.flat().filter(x => x == null).length, again: true }; }
      const st = done ? (C.tries === 1 ? 2 : 1) : 0; C.stars += st; C.i++; K.clock?.advance?.(50);
      const res = { ok: done, stars: st, bad };
      if (C.i >= C.qs.length) { res.end = finish(); return res; }
      begin(C); save(); return res;
    }
    function finish() {
      const c = S.cur, pay = 14000 + 1500 * c.stars; S.cur = null; S.n++; S.stars += c.stars; S.earned += pay;
      S.last = { day: d(), stars: c.stars, friend: c.friend, pay }; save();
      K.wallet?.earn?.(pay, L("fMRI 실험 순서 짜기", "fMRI order design"));
      if (c.friend) K.bonds?.add?.(c.friend, c.stars === 4 ? 3 : 2, "counterBal");
      K.rpg?.addXP?.(25 + c.stars * 8, L("fMRI 실험 순서 짜기", "fMRI order design"));
      K.emit("counterBal", { stars: c.stars, friend: c.friend, first: S.n === 1 });
      return S.last;
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "counterbal"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🧠 fMRI 실험 순서 짜기", "🧠 fMRI order design")), ...parts); if (!dialog.open) dialog.showModal();
    }
    function grid(C) {
      const n = C.g.length, t = el("div"); t.style.cssText = `display:grid;grid-template-columns:auto repeat(${n},1fr);gap:4px;margin:6px 0`;
      t.append(el("span"));
      for (let j = 0; j < n; j++) { const s = el("span", "sub", String(j + 1)); s.style.textAlign = "center"; t.append(s); }
      for (let i = 0; i < n; i++) {
        t.append(el("span", "sub", L(`참가자 ${i + 1}`, `P${i + 1}`)));
        for (let j = 0; j < n; j++) {
          const x = C.g[i][j], b = btn(x == null ? "?" : STIM[x][0], () => { cycle(i, j); open(); });
          b.dataset.cell = i + ":" + j; if (C.fixed[i][j]) { b.disabled = true; b.style.opacity = "0.5"; b.style.borderStyle = "dashed"; b.dataset.fixed = "1"; }
          b.style.minWidth = "0"; b.style.padding = "6px 0"; t.append(b);
        }
      }
      return t;
    }
    function open() {
      const parts = [], C = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (C) {
        const n = C.g.length;
        parts.push(el("p", "sub", L(`표 ${C.i + 1}/2: 자극 ${n}가지, 참가자 ${n}명. 별 ${C.stars}개. 제출 ${2 - C.tries}번 남음`, `Table ${C.i + 1}/2: ${n} stimuli, ${n} participants. ${C.stars} stars. ${2 - C.tries} submissions left`)));
        parts.push(el("p", "letter", L("줄마다 한 번, 칸마다 한 번, \"X 바로 다음 Y\"는 표 전체에서 딱 한 번. 빈칸을 누르면 자극이 바뀌어요.", "Once per row, once per column, and each \"X right before Y\" exactly once in the whole table. Tap a blank to change it.")));
        parts.push(el("p", "sub", STIM.slice(0, n).map(s => `${s[0]} ${L(s[1], s[2])}`).join(", ")));
        parts.push(el("p", "sub", L("숫자는 보여 주는 순서, 흐린 칸은 미리 정해진 칸이에요.", "Numbers are viewing order. Faded cells are preset.")), grid(C));
        if (C.friend && !C.hinted) { const hb = btn(L(`🙋 ${nm(C.friend)}에게 한 칸 부탁`, `🙋 Ask ${nm(C.friend)} for one cell`), () => { if (hint()) note = L(`${nm(C.friend)}: "여긴 이거야. 바로 앞이랑 짝이 겹치거든."`, `${nm(C.friend)}: "This one goes here. The pair before it was already used."`); open(); }); hb.dataset.go = "hint"; parts.push(hb); }
        const go = btn(L("📋 순서표 제출", "📋 Submit the table"), () => {
          const z = submit(); if (!z) return;
          if (z.again) note = z.blank ? L(`빈칸이 ${z.blank}개 남았어요. 어긋난 규칙 ${z.bad}개.`, `${z.blank} blanks left. ${z.bad} rule breaks.`) : L(`연구원: "어긋난 규칙이 ${z.bad}개 있어요. 한 번 더 봐 줄래요?"`, `Researcher: "${z.bad} rule breaks. Want another look?"`);
          else note = z.ok ? (z.stars === 2 ? L("연구원: \"완벽해요. 이 순서로 참가자 모집 공고 올릴게요.\"", "Researcher: \"Perfect. We'll post the recruitment with this order.\"") : L("연구원: \"이번엔 맞아요. 고마워요.\"", "Researcher: \"Got it this time. Thanks.\"")) : L("연구원이 남은 칸을 직접 고쳐 채웠다.", "The researcher fixed the remaining cells.");
          if (z.end) note += " " + L(`작업이 끝났다. 별 ${z.end.stars}개, 일당 ${z.end.pay.toLocaleString()}원.`, `Work done. ${z.end.stars} stars, pay ₩${z.end.pay.toLocaleString()}.`);
          open();
        }); go.dataset.go = "submit"; parts.push(go);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개, 번 돈 ${S.earned.toLocaleString()}원`, `${S.n} weeks, ${S.stars} stars, ₩${S.earned.toLocaleString()} earned`)));
      if (!isDay()) { parts.push(el("p", null, L("금요일 10~13시, fMRI 센터에서 실험 자극 순서표를 짤 사람을 구해요.", "Fridays 10:00-13:00, the fMRI center needs help ordering experiment stimuli."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 순서표는 끝났어요. 스캐너 쪽에서 삑삑 소리가 들린다.", "This week's tables are done. Beeping drifts over from the scanner room."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("작업은 10~13시예요.", "Work runs 10:00-13:00."))); return frame(parts); }
      parts.push(el("p", null, L("연구원: \"얼굴 다음에 집을 보면 뇌가 얼굴 여운을 조금 끌고 가요. 그래서 누가 무엇 다음에 무엇을 보는지까지 고르게 맞춰야 해요.\"", "Researcher: \"See a house right after a face and the brain carries a bit of the face along. So we even out who sees what right after what.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const go = btn(L("🧠 순서표 짜기", "🧠 Start ordering"), () => { if (start(mate)) mate = null; open(); }); go.dataset.go = "start"; parts.push(go);
      frame(parts);
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.d !== CODE || !isDay()) return;
      const card = document.getElementById("card"), rw = card?.querySelector(".row"); if (!rw || card.hidden) return;
      card.querySelector("#counterbal-card")?.remove();
      const box = el("div", "fact"); box.id = "counterbal-card";
      const b = btn(L("🧠 fMRI 실험 순서 짜기", "🧠 fMRI order design"), () => { K.closeCard?.(); open(); }); b.style.color = ""; box.append(b); rw.before(box);
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🧠", color: "#f0abfc", t: L("fMRI 순서표 짜는 중", "Ordering fMRI stimuli"), m: L(`표 ${S.cur.i + 1}/2`, `Table ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 13) return null;
      return { ic: "🧠", color: "#f0abfc", t: L("fMRI 실험 순서 짜기", "fMRI order design"), m: L("금 10~13시, N23", "Fri 10:00-13:00, N23"), go: open, later: h() < 8 };
    });
    K.counterBal = { open, start, cycle, submit, hint, cur, check, count, make, williams, STIM, get state() { return S; } };
  });
})();
