/* campus-sampletray.js: 🥼 기초과학연구원 KAIST 캠퍼스(E22) 시료 트레이 라벨 알바. 목요일 13~16시, 주마다 한 번, 건물 카드.
   - 트레이 판이 굵은 선으로 칸 묶음(구역)에 나뉜다. 칸이 k개인 구역에는 시료 1~k번이 하나씩 들어간다.
   - 맞닿은 칸(대각선 포함)에는 같은 번호를 두면 안 된다(섞임 방지). 몇 칸은 미리 붙어 있다(수구루).
   - 판 둘(5x5, 6x6). 미리 붙은 칸만으로 답이 하나로 정해지는 판만 낸다.
   - 칸을 누를 때마다 번호가 1, 2, ... 구역 크기, 빈칸으로 돈다. 겹치는 칸은 빨간 테. 점검에서 한 번까지 틀리면 판마다 별 하나.
   - 친구(우정 1단계)와 오면 판마다 한 번 칸 하나를 맞게 채워 준다.
   수고비 12000 + 별마다 3000, 우정 +2(별 둘 +3).
   이벤트 sampleTray {stars, friend, first, pay}
   API: KRPG.sampleTray = {open(), start(friend), tap(cell), check(), reset(), hint(), cur(), clash, count, make, state}
   저장 "kaist.sampletray.v1"  끄기 ?sampletray=0, 시험 ?sampletrayany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]sampletray=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.sampletray.v1", ANY = /[?&]sampletrayany=1\b/.test(location.search), CODE = "E22";
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const TINT = ["#1e3a5f", "#3b2f5c", "#1f4d3a", "#5c3b1f", "#4a1f3b"];

  // P: {n, reg[] 칸마다 구역 번호, size[] 구역 크기}
  const nb = (n, i) => { const r = (i / n) | 0, c = i % n, o = []; for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) { if (!dr && !dc) continue; const y = r + dr, x = c + dc; if (y >= 0 && x >= 0 && y < n && x < n) o.push(y * n + x); } return o; };
  const orth = (n, i) => nb(n, i).filter(j => j % n === i % n || ((j / n) | 0) === ((i / n) | 0));
  // 겹치는 칸: 이웃에 같은 번호, 구역 안에 같은 번호, 구역 크기보다 큰 번호
  function clash(P, v) {
    const bad = new Set();
    v.forEach((x, i) => {
      if (!x) return; if (x > P.size[P.reg[i]]) bad.add(i);
      for (const j of nb(P.n, i)) if (v[j] === x) bad.add(i);
      v.forEach((y, j) => { if (j !== i && y === x && P.reg[j] === P.reg[i]) bad.add(i); });
    });
    return bad;
  }
  // 답 개수(lim까지), first에 처음 찾은 답
  function count(P, given, lim = 2, R = null, cap = 200000) {
    const N = P.n * P.n, v = given.slice(); let found = 0, first = null, steps = 0;
    const cand = i => { const s = []; for (let x = 1; x <= P.size[P.reg[i]]; x++) { if (nb(P.n, i).some(j => v[j] === x)) continue; let dup = false; for (let j = 0; j < N; j++) if (j !== i && v[j] === x && P.reg[j] === P.reg[i]) { dup = true; break; } if (!dup) s.push(x); } return s; };
    const go = () => {
      if (++steps > cap) { found = Math.max(found, lim); return; }
      let bi = -1, bc = null;
      for (let i = 0; i < N; i++) if (!v[i]) { const c = cand(i); if (!c.length) return; if (!bc || c.length < bc.length) { bi = i; bc = c; if (c.length === 1) break; } }
      if (bi < 0) { found++; if (!first) first = v.slice(); return; }
      if (R) for (let k = bc.length - 1; k > 0; k--) { const j = R(k + 1); [bc[k], bc[j]] = [bc[j], bc[k]]; }
      for (const x of bc) { v[bi] = x; go(); v[bi] = 0; if (found >= lim) return; }
    };
    go(); return { found, first };
  }
  function regions(n, R) {
    const N = n * n, reg = new Array(N).fill(-1), size = []; let k = 0;
    for (let s = 0; s < N; s++) {
      if (reg[s] >= 0) continue; const want = 3 + R(3), cells = [s]; reg[s] = k;
      while (cells.length < want) {
        const fr = []; cells.forEach(i => orth(n, i).forEach(j => { if (reg[j] < 0 && !fr.includes(j)) fr.push(j); }));
        if (!fr.length) break; const j = fr[R(fr.length)]; reg[j] = k; cells.push(j);
      }
      size.push(cells.length); k++;
    }
    return { n, reg, size };
  }
  function make(seed) {
    for (let k = 0; k < 6; k++) { const r = make1(seed + (k ? ":" + k : "")); if (r) return r; }
    return null;
  }
  function make1(seed) {
    let v = mix("st1" + seed); const R = q => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % q; };
    const one = n => {
      for (let t = 0; t < 200; t++) {
        const P = regions(n, R); if (P.size.filter(s => s === 1).length > 2) continue;
        const z = count(P, new Array(n * n).fill(0), 1, R, 3000); if (!z.first) continue;
        const sol = z.first, g = sol.slice(), ord = [...g.keys()];
        for (let k = ord.length - 1; k > 0; k--) { const j = R(k + 1); [ord[k], ord[j]] = [ord[j], ord[k]]; }
        for (const i of ord) { const keep = g[i]; g[i] = 0; if (count(P, g, 2).found !== 1) g[i] = keep; }
        // 너무 적게 붙어 있으면 막막하니 n - 1칸까지는 채워 둔다
        for (const i of ord) { if (g.filter(x => x).length >= n - 1) break; g[i] = sol[i]; }
        return { ...P, given: g, sol };
      }
      return null;
    };
    const p = one(5), q = one(6);
    return p && q ? [p, q] : null;
  }

  let S = { week: null, n: 0, stars: 0, earned: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 14, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const isDay = () => ANY || cal().weekday === 4;
    const isTime = () => ANY || (isDay() && h() >= 13 && h() < 16);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const ps = make(wk()); if (!ps) return null;
      S.cur = { ps, i: 0, v: ps[0].given.slice(), stars: 0, friend, hinted: -1, miss: 0 };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function tap(i) {
      const c = S.cur; i = +i; if (!c) return null; const P = c.ps[c.i];
      if (!(i >= 0 && i < c.v.length) || P.given[i]) return null;
      c.v[i] = c.v[i] >= P.size[P.reg[i]] ? 0 : c.v[i] + 1; save(); return c.v[i];
    }
    function check() {
      const c = S.cur; if (!c) return null; const P = c.ps[c.i], left = c.v.filter(x => !x).length, bad = clash(P, c.v).size;
      if (left || bad) { c.miss++; save(); return { left, bad, miss: c.miss }; }
      const st = c.miss <= 1 ? 1 : 0, res = { done: true, miss: c.miss, star: st };
      c.stars += st; c.i++; c.miss = 0;
      if (c.i < 2) { c.v = c.ps[c.i].given.slice(); save(); return res; }
      const stars = c.stars, pay = 12000 + 3000 * stars;
      S.cur = null; S.n++; S.stars += stars; S.earned += pay; S.last = { day: d(), stars, friend: c.friend, pay }; save();
      K.wallet?.earn?.(pay, L("시료 트레이 라벨 알바", "Sample tray labeling shift"));
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "sampleTray");
      K.rpg?.addXP?.(20 + stars * 12, L("시료 트레이 라벨", "Sample tray labeling"));
      K.emit("sampleTray", { stars, friend: c.friend, first: S.n === 1, pay });
      return { ...res, end: { stars, pay } };
    }
    function reset() { const c = S.cur; if (!c) return false; c.v = c.ps[c.i].given.slice(); save(); return true; }
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted === c.i) return null; const P = c.ps[c.i];
      // 틀린 칸이 있으면 그걸, 없으면 후보가 가장 적은 빈칸을 고친다
      let i = c.v.findIndex((x, j) => x && x !== P.sol[j]);
      if (i < 0) { let best = 1e9; c.v.forEach((x, j) => { if (x) return; const k = P.size[P.reg[j]]; if (k < best) { best = k; i = j; } }); }
      if (i < 0) return null; c.v[i] = P.sol[i]; c.hinted = c.i; save(); return { i, x: P.sol[i] };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "sampletray"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🥼 시료 트레이 라벨 붙이기", "🥼 Sample tray labeling")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const pos = (P, i) => L(`${((i / P.n) | 0) + 1}행 ${(i % P.n) + 1}열`, `row ${((i / P.n) | 0) + 1}, column ${(i % P.n) + 1}`);
    const doneMsg = z => z.end ? L(`연구원이 트레이를 냉장고에 넣고 엄지를 든다. "이번엔 섞일 일 없겠네요." 별 ${z.end.stars}개, ${z.end.pay.toLocaleString()}원.`, `The researcher slides the trays into the fridge and gives a thumbs-up. "No mix-ups this time." ${z.end.stars} stars, ${z.end.pay.toLocaleString()} won.`) : L("이 트레이는 됐어요. 다음 트레이.", "This tray is done. Next tray.");
    const why = z => z.left ? L(`아직 빈칸이 ${z.left}개 있어요.`, `${z.left} cells are still empty.`) : L(`겹치는 칸이 ${z.bad}개 있어요(빨간 테).`, `${z.bad} cells clash (red outline).`);
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const P = c.ps[c.i], n = P.n, bad = clash(P, c.v);
        parts.push(el("p", "letter", L(`트레이 ${c.i + 1}/2. 굵은 선 구역마다 칸이 k개면 1~k번을 하나씩. 맞닿은 칸(대각선 포함)에는 같은 번호 금지. 칸을 누르면 번호가 바뀌어요. 틀린 점검 ${c.miss}번.`, `Tray ${c.i + 1}/2. Each outlined group of k cells holds samples 1 to k once each. Touching cells, diagonals included, can't share a number. Tap a cell to change its number. Wrong checks: ${c.miss}.`)));
        // 구역 색: 이웃 구역과 다른 색
        const nreg = P.size.length, col = new Array(nreg).fill(-1);
        for (let r = 0; r < nreg; r++) { const used = new Set(); P.reg.forEach((x, i) => { if (x !== r) return; orth(n, i).forEach(j => { if (P.reg[j] !== r && col[P.reg[j]] >= 0) used.add(col[P.reg[j]]); }); }); let k = 0; while (used.has(k)) k++; col[r] = k % TINT.length; }
        const g = el("div"); g.style.cssText = `display:grid;grid-template-columns:repeat(${n},1fr);max-width:${n * 52}px;margin:6px auto;border:3px solid #e2e8f0`;
        for (let i = 0; i < n * n; i++) {
          const r = (i / n) | 0, q = i % n, x = el("button", null, c.v[i] ? String(c.v[i]) : ""); x.type = "button"; x.dataset.cell = i;
          const bd = j => j < 0 || P.reg[j] !== P.reg[i] ? "3px solid #e2e8f0" : "1px solid #475569";
          x.style.cssText = `height:48px;font-size:20px;font-weight:800;padding:0;border-radius:0;background:${TINT[col[P.reg[i]]]};color:${P.given[i] ? "#fde047" : "#fff"};border-top:${bd(r ? i - n : -1)};border-left:${bd(q ? i - 1 : -1)};border-right:${bd(q < n - 1 ? i + 1 : -1)};border-bottom:${bd(r < n - 1 ? i + n : -1)};${bad.has(i) ? "box-shadow:inset 0 0 0 3px #ef4444" : ""}`;
          x.onclick = () => { tap(i); open(); }; g.append(x);
        }
        parts.push(g);
        const r2 = el("div", "row");
        const cb = btn(L("✅ 점검", "✅ Check"), () => { const z = check(); if (z?.done) note = doneMsg(z); else if (z) note = why(z); open(); }); cb.dataset.go = "check"; r2.append(cb);
        const rs = btn(L("🔄 다 지우기", "🔄 Clear"), () => { reset(); open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (c.friend && c.hinted !== c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); if (z) note = L(`${nm(c.friend)}: ${pos(P, z.i)}은 ${z.x}번. "작은 구역부터 봐. 두 칸짜리 옆에 1, 2가 이미 있으면 바로 정해져."`, `${nm(c.friend)}: ${pos(P, z.i)} is ${z.x}. "Start with the small groups. If a two-cell group already touches a 1 or 2, it's decided."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개, 번 돈 ${S.earned.toLocaleString()}원`, `${S.n} weeks, ${S.stars} stars, earned ${S.earned.toLocaleString()} won`)));
      if (!isDay()) { parts.push(el("p", null, L("목요일 13~16시, 기초과학연구원 연구실이 시료 트레이 라벨을 붙일 학생을 찾아요.", "Thursdays 13:00-16:00, a lab at E22 needs a student to label sample trays."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 트레이는 다 붙였어요. 냉장고 문에 체크 표시가 줄지어 있다.", "This week's trays are labeled. A row of check marks lines the fridge door."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("라벨 알바는 13~16시예요.", "The labeling shift runs 13:00-16:00."))); return frame(parts); }
      parts.push(el("p", null, L("연구원: \"트레이 구역마다 1번부터 차례로 시료가 하나씩 들어가요. 맞닿은 칸에 같은 번호가 있으면 피펫 잡다 헷갈려서 섞여요. 대각선도요. 몇 칸은 미리 붙여 뒀어요.\"", "Researcher: \"Each group on the tray gets samples numbered from 1, one each. If touching cells share a number, someone grabs the wrong one with the pipette. Diagonals count too. A few labels are already on.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("🥼 트레이 받기", "🥼 Take the trays"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.d !== CODE || !isDay()) return;
      const card = document.getElementById("card"), rw = card?.querySelector(".row"); if (!rw || card.hidden) return;
      card.querySelector("#sampletray-card")?.remove();
      const box = el("div", "fact"); box.id = "sampletray-card";
      const b = btn(L("🥼 시료 트레이 라벨 알바", "🥼 Sample tray labeling shift"), () => { K.closeCard?.(); open(); }); b.style.color = ""; box.append(b); rw.before(box);
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🥼", color: "#0ea5e9", t: L("시료 트레이 라벨 붙이는 중", "Labeling sample trays"), m: L(`트레이 ${S.cur.i + 1}/2`, `Tray ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 16) return null;
      return { ic: "🥼", color: "#0ea5e9", t: L("시료 트레이 라벨 알바", "Sample tray labeling shift"), m: L("목 13~16시, 기초과학연구원(E22)", "Thu 13:00-16:00, E22"), go: open, later: h() < 11 };
    });
    K.sampleTray = { open, start, tap, check, reset, hint, cur, clash, count, make, get state() { return S; } };
  });
})();
