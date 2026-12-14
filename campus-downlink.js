/* campus-downlink.js: 🛰️ 인공위성연구센터(E13) 끊긴 교신 데이터 복구 알바. 화요일 10~13시, 주마다 한 번, 건물 카드.
   - 큐브위성이 보낸 숫자판(카쿠로). 흰 칸마다 1~9. 가로, 세로로 이어진 칸 묶음마다 합(체크섬)이 정해져 있고, 한 묶음 안에선 숫자가 겹치면 안 된다.
   - 몇 칸은 제대로 받은 값(고정). 답이 하나뿐인 판만 낸다(받은 값은 다른 답 둘을 가르는 칸에서 골라 넣음).
   - 판 둘(4x4, 5x5). 칸을 고르고 숫자판을 누른다. 점검에서 한 번까지 틀리면 판마다 별 하나.
   - 친구(우정 1단계)와 오면 판마다 한 번 비었거나 틀린 칸 하나를 맞게 채워 준다(why downLink, 우정 +2, 별 둘 +3).
   이벤트 downLink {stars, friend, first, pay}
   API: KRPG.downLink = {open(), start(friend), pick(c), put(v), check(), reset(), hint(), cur(), runs, verdict, count, make, state}
   저장 "kaist.downlink.v1"  끄기 ?downlink=0, 시험 ?downlinkany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]downlink=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.downlink.v1", ANY = /[?&]downlinkany=1\b/.test(location.search), CODE = "E13";
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const TPL = [["...#", "....", "....", "#..."], ["..#..", ".....", "#...#", ".....", "..#.."]], MAXG = { 4: 3, 5: 5 };
  const white = (t, c) => t[(c / t.length) | 0][c % t.length] === ".";

  // 칸 묶음: {cells, dir(0 가로, 1 세로)}
  function runs(t) {
    const n = t.length, R = [];
    for (const dir of [0, 1]) for (let a = 0; a < n; a++) {
      let cur = [];
      for (let b = 0; b <= n; b++) { const y = dir ? b : a, x = dir ? a : b; if (b < n && t[y][x] === ".") cur.push(y * n + x); else { if (cur.length > 1) R.push({ cells: cur, dir }); cur = []; } }
    }
    return R;
  }
  function count(t, sums, given = [], lim = 2) {
    const n = t.length, R = runs(t), of = Array.from({ length: n * n }, () => []); R.forEach((r, i) => r.cells.forEach(c => of[c].push(i)));
    const order = []; for (let c = 0; c < n * n; c++) if (white(t, c)) order.push(c);
    const v = Array(n * n).fill(0); let sols = 0, found = null, other = null;
    const ok = ri => {
      const r = R[ri]; let s = 0, left = 0, used = 0;
      for (const c of r.cells) { if (v[c]) { if (used & (1 << v[c])) return false; used |= 1 << v[c]; s += v[c]; } else left++; }
      if (!left) return s === sums[ri];
      let mn = 0, mx = 0, k = 0; for (let d = 1; d <= 9 && k < left; d++) if (!(used & (1 << d))) { mn += d; k++; }
      k = 0; for (let d = 9; d >= 1 && k < left; d--) if (!(used & (1 << d))) { mx += d; k++; }
      return s + mn <= sums[ri] && s + mx >= sums[ri];
    };
    const rec = i => {
      if (sols >= lim) return;
      if (i === order.length) { sols++; if (!found) found = v.slice(); else if (!other) other = v.slice(); return; }
      const c = order[i];
      for (let d = given[c] || 1; d <= (given[c] || 9); d++) { v[c] = d; if (of[c].every(ok)) rec(i + 1); }
      v[c] = 0;
    };
    rec(0); return { sols, found, other };
  }
  function verdict(P, v) {
    const R = runs(P.t);
    for (let c = 0; c < v.length; c++) if (white(P.t, c) && !v[c]) return { empty: c };
    for (let i = 0; i < R.length; i++) { const xs = R[i].cells.map(c => v[c]); if (new Set(xs).size !== xs.length) return { dup: i }; if (xs.reduce((a, b) => a + b, 0) !== P.sums[i]) return { sum: i }; }
    return { ok: true };
  }
  function make(seed) {
    let s = mix("dl" + seed); const Rn = m => { s = Math.imul(s ^ (s >>> 15), 2246822507) >>> 0; s = (s ^ (s >>> 13)) >>> 0; return s % m; };
    const out = TPL.map(t => {
      const n = t.length, R = runs(t);
      for (let tries = 0; tries < 500; tries++) {
        const v = Array(n * n).fill(0); let bad = false;
        for (let c = 0; c < n * n && !bad; c++) {
          if (!white(t, c)) continue; const used = new Set();
          R.forEach(r => { if (r.cells.includes(c)) r.cells.forEach(q => v[q] && used.add(v[q])); });
          const opts = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter(d => !used.has(d)); if (!opts.length) bad = true; else v[c] = opts[Rn(opts.length)];
        }
        if (bad) continue;
        const sums = R.map(r => r.cells.reduce((a, c) => a + v[c], 0)), given = Array(n * n).fill(0);
        let k = count(t, sums, given);
        while (k.sols > 1) { const diff = []; for (let c = 0; c < n * n; c++) if (k.found[c] !== k.other[c]) diff.push(c); const c = diff[Rn(diff.length)]; given[c] = v[c]; k = count(t, sums, given); }
        if (given.filter(x => x).length > MAXG[n]) continue;
        return { t, sums, sol: v, given };
      }
      return null;
    });
    return out.every(Boolean) ? out : null;
  }

  let S = { week: null, n: 0, stars: 0, earned: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 11, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const jo = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 0xac00; return w + (c >= 0 && c < 11172 && !(c % 28) ? b : a); };
    const isDay = () => ANY || cal().weekday === 2;
    const isTime = () => ANY || (isDay() && h() >= 10 && h() < 13);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    const fresh = c => { const P = c.ps[c.i]; c.v = P.given.slice(); c.sel = -1; };
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const ps = make(wk()); if (!ps) return null;
      S.cur = { ps, i: 0, stars: 0, friend, hinted: -1, miss: 0 }; fresh(S.cur);
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function pick(c) { const C = S.cur; c = +c; if (!C) return null; const P = C.ps[C.i]; if (!(c >= 0 && c < P.sol.length) || !white(P.t, c) || P.given[c]) return null; C.sel = c; save(); return c; }
    function put(x) { const C = S.cur; x = +x; if (!C || C.sel < 0 || !(x >= 0 && x <= 9)) return null; C.v[C.sel] = x; save(); return x; }
    function check() {
      const C = S.cur; if (!C) return null; const P = C.ps[C.i], v = verdict(P, C.v);
      if (!v.ok) { C.miss++; save(); return { ...v, miss: C.miss }; }
      const st = C.miss <= 1 ? 1 : 0, res = { done: true, miss: C.miss, star: st };
      C.stars += st; C.i++; C.miss = 0;
      if (C.i < 2) { fresh(C); save(); return res; }
      const stars = C.stars, pay = 12000 + 3000 * stars;
      S.cur = null; S.n++; S.stars += stars; S.earned += pay; S.last = { day: d(), stars, friend: C.friend, pay }; save();
      K.wallet?.earn?.(pay, L("위성 교신 복구 알바", "Satellite downlink shift"));
      if (C.friend) K.bonds?.add?.(C.friend, stars === 2 ? 3 : 2, "downLink");
      K.rpg?.addXP?.(20 + stars * 12, L("교신 데이터 복구", "Downlink recovery"));
      K.emit("downLink", { stars, friend: C.friend, first: S.n === 1, pay });
      return { ...res, end: { stars, pay } };
    }
    function reset() { const C = S.cur; if (!C) return false; fresh(C); save(); return true; }
    function hint() {
      const C = S.cur; if (!C || !C.friend || C.hinted === C.i) return null; const P = C.ps[C.i];
      const k = C.v.findIndex((x, c) => white(P.t, c) && x !== P.sol[c]); if (k < 0) return null;
      C.v[k] = P.sol[k]; C.hinted = C.i; save(); return { k, v: P.sol[k] };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "downlink"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🛰️ 끊긴 교신 데이터 복구", "🛰️ Broken downlink recovery")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const doneMsg = z => z.end ? L(`체크섬이 모두 맞아요. 연구원이 "다음 패스 때 명령 다시 올리면 되겠다" 한다. 별 ${z.end.stars}개, ${z.end.pay.toLocaleString()}원.`, `Every checksum matches. The researcher says, "We can resend commands on the next pass." ${z.end.stars} stars, ${z.end.pay.toLocaleString()} won.`) : L("이 프레임은 복구했어요. 다음 프레임.", "This frame is recovered. Next frame.");
    const why = v => v.empty != null ? L("아직 빈 칸이 있어요.", "Some cells are still empty.") : v.dup != null ? L("한 묶음 안에 같은 숫자가 있어요.", "A group repeats a digit.") : L("합이 안 맞는 묶음이 있어요.", "A group's sum is off.");
    function open() {
      const parts = [], C = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (C) {
        const P = C.ps[C.i], n = P.t.length, R = runs(P.t), clue = new Map();
        R.forEach((r, i) => { const f = r.cells[0], y = (f / n) | 0, x = f % n, key = r.dir ? `${y - 1},${x}` : `${y},${x - 1}`; const o = clue.get(key) || {}; o[r.dir ? "dn" : "rt"] = P.sums[i]; clue.set(key, o); });
        parts.push(el("p", "letter", L(`프레임 ${C.i + 1}/2. 칸을 고르고 숫자를 눌러요. → 옆 숫자는 오른쪽 묶음의 합, ↓ 숫자는 아래 묶음의 합. 한 묶음 안에선 1~9가 겹치면 안 돼요. 회색 칸은 제대로 받은 값. 틀린 점검 ${C.miss}번.`, `Frame ${C.i + 1}/2. Pick a cell, then a digit. → is the sum of the group to the right, ↓ the group below. No repeats of 1-9 inside a group. Gray cells arrived intact. Wrong checks: ${C.miss}.`)));
        const g = el("div"); g.style.cssText = `display:grid;grid-template-columns:repeat(${n + 1},1fr);gap:2px;max-width:${(n + 1) * 48}px;margin:6px auto`;
        for (let y = -1; y < n; y++) for (let x = -1; x < n; x++) {
          const c = y * n + x, isW = y >= 0 && x >= 0 && P.t[y][x] === ".";
          if (!isW) {
            const o = clue.get(`${y},${x}`), b = el("div"); b.style.cssText = "aspect-ratio:1;background:#1f2937;border-radius:4px;font-size:11px;line-height:1.15;color:#fde68a;display:flex;flex-direction:column;justify-content:center;align-items:center";
            if (o) { if (o.rt != null) b.append(el("span", null, "→" + o.rt)); if (o.dn != null) b.append(el("span", null, "↓" + o.dn)); }
            g.append(b); continue;
          }
          const fixed = !!P.given[c], b = el("button", null, C.v[c] ? String(C.v[c]) : ""); b.type = "button"; b.dataset.cell = c;
          b.style.cssText = `aspect-ratio:1;padding:0;font-size:18px;font-weight:700;border-radius:4px;border:2px solid ${C.sel === c ? "#38bdf8" : "#475569"};background:${fixed ? "#94a3b8" : "#f8fafc"};color:#0f172a`;
          b.onclick = () => { pick(c); open(); };
          g.append(b);
        }
        parts.push(g);
        const pad = el("div"); pad.style.cssText = "display:grid;grid-template-columns:repeat(5,1fr);gap:4px;max-width:260px;margin:6px auto";
        for (let x = 1; x <= 10; x++) { const k = x % 10, b = btn(k ? String(k) : "⌫", () => { put(k); open(); }); b.dataset.d = k; b.style.padding = "6px 0"; pad.append(b); }
        parts.push(pad);
        const r2 = el("div", "row");
        const cb = btn(L("✅ 체크섬 점검", "✅ Verify checksums"), () => { const z = check(); if (z?.done) note = doneMsg(z); else if (z) note = why(z); open(); }); cb.dataset.go = "check"; r2.append(cb);
        const rs = btn(L("🔄 다 지우기", "🔄 Clear all"), () => { reset(); open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (C.friend && C.hinted !== C.i) { const hb = btn(L(`🙋 ${nm(C.friend)}에게 부탁`, `🙋 Ask ${nm(C.friend)}`), () => { const z = hint(); if (z) note = L(`${jo(nm(C.friend), "이", "가")} 한 칸을 ${z.v}로 채웠어요. "두 칸에 3이면 1, 2뿐이잖아. 그런 데부터."`, `${nm(C.friend)} fills a cell with ${z.v}. "Two cells summing to 3 can only be 1 and 2. Start there."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개, 번 돈 ${S.earned.toLocaleString()}원`, `${S.n} weeks, ${S.stars} stars, earned ${S.earned.toLocaleString()} won`)));
      if (!isDay()) { parts.push(el("p", null, L("화요일 10~13시, 인공위성연구센터에서 끊겨 들어온 교신 데이터를 체크섬으로 복구할 학생을 찾아요.", "Tuesdays 10:00-13:00, the Satellite Technology Research Center needs students to rebuild broken downlink data from checksums."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 프레임은 다 복구했어요. 안테나가 다음 패스를 기다린다.", "This week's frames are recovered. The antenna waits for the next pass."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("교신 복구는 10~13시예요.", "Downlink recovery runs 10:00-13:00."))); return frame(parts); }
      parts.push(el("p", null, L("지상국 연구원: \"새벽 패스 때 잡음이 껴서 숫자가 듬성듬성 빠졌어. 줄마다 체크섬은 살아 있으니까 거꾸로 채워 줘. 한 묶음 안에 같은 숫자는 없게 보냈어.\"", "Ground station researcher: \"Noise on the dawn pass knocked out a lot of digits. The checksums survived, so work backward. We never repeat a digit within a group.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("🛰️ 프레임 받기", "🛰️ Take the frames"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.d !== CODE || !isDay()) return;
      const card = document.getElementById("card"), rw = card?.querySelector(".row"); if (!rw || card.hidden) return;
      card.querySelector("#downlink-card")?.remove();
      const box = el("div", "fact"); box.id = "downlink-card";
      const b = btn(L("🛰️ 교신 데이터 복구 알바", "🛰️ Downlink recovery shift"), () => { K.closeCard?.(); open(); }); b.style.color = ""; box.append(b); rw.before(box);
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "📼", color: "#fde68a", t: L("교신 데이터 복구 중", "Recovering downlink"), m: L(`프레임 ${S.cur.i + 1}/2`, `Frame ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 13) return null;
      return { ic: "📼", color: "#fde68a", t: L("위성 교신 복구 알바", "Satellite downlink shift"), m: L("화 10~13시, 인공위성연구센터(E13)", "Tue 10:00-13:00, E13"), go: open, later: h() < 8 };
    });
    K.downLink = { open, start, pick, put, check, reset, hint, cur, runs, verdict, count, make, get state() { return S; } };
  });
})();
