/* campus-proctorseat.js: 👁️ 창의학습관(E11) 시험 감독 자리 배치 알바. 월요일 18~21시, 주마다 한 번, 건물 카드.
   - 시험장 좌석표가 색 구역(분반)으로 나뉘어 있다. 감독은 줄마다 한 명, 열마다 한 명, 구역마다 한 명.
   - 두 감독이 붙어 앉으면(대각선 포함) 잡담한다고 안 된다. 답이 하나뿐인 판만 낸다.
   - 판 둘(6x6, 7x7). 칸을 누르면 감독, 빈자리 표시(✕), 빈칸 순. 점검에서 한 번까지 틀리면 판마다 별 하나. 다 지우기 있음.
   - 친구(우정 1단계)와 오면 판마다 한 번 잘못 앉힌 감독을 빼거나 맞는 자리에 앉힌다(why proctorSeat, 우정 +2, 별 둘 +3).
   이벤트 proctorSeat {stars, friend, first, pay}
   API: KRPG.proctorSeat = {open(), start(friend), tap(i), check(), reset(), hint(), cur(), verdict, count, make, state}
   저장 "kaist.proctorseat.v1"  끄기 ?proctorseat=0, 시험 ?proctorseatany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]proctorseat=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.proctorseat.v1", ANY = /[?&]proctorseatany=1\b/.test(location.search), CODE = "E11";
  const TINT = ["#fca5a5", "#fdba74", "#fde047", "#86efac", "#93c5fd", "#c4b5fd", "#f9a8d4"];
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };

  // reg: 칸마다 구역 번호. 답 세기(줄마다 하나씩 되짚기)
  function count(reg, n, lim = 2) {
    let sols = 0, found = null; const col = Array(n).fill(-1), usedC = new Set(), usedR = new Set();
    const rec = r => {
      if (sols >= lim) return; if (r === n) { sols++; if (!found) found = col.slice(); return; }
      for (let c = 0; c < n; c++) {
        if (usedC.has(c) || (r > 0 && Math.abs(col[r - 1] - c) <= 1)) continue; const g = reg[r * n + c]; if (usedR.has(g)) continue;
        col[r] = c; usedC.add(c); usedR.add(g); rec(r + 1); usedC.delete(c); usedR.delete(g); col[r] = -1;
      }
    };
    rec(0); return { sols, found };
  }
  // on: 감독 앉힌 칸 목록
  function verdict(reg, n, on) {
    const S2 = new Set(on);
    for (const i of on) { const x = i % n, y = (i / n) | 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { if (!dx && !dy) continue; const a = x + dx, b = y + dy; if (a >= 0 && b >= 0 && a < n && b < n && S2.has(b * n + a)) return { touch: i }; } }
    for (let k = 0; k < n; k++) {
      if (on.filter(i => ((i / n) | 0) === k).length !== 1) return { row: k };
      if (on.filter(i => i % n === k).length !== 1) return { col: k };
      if (on.filter(i => reg[i] === k).length !== 1) return { reg: k };
    }
    return { ok: true };
  }
  function make(seed) {
    let v = mix("ps" + seed); const R = m => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % m; };
    const one = n => {
      for (let t = 0; t < 3000; t++) {
        const col = [];
        const place = r => { if (r === n) return true; const cs = [...Array(n).keys()]; for (let i = n - 1; i > 0; i--) { const j = R(i + 1); [cs[i], cs[j]] = [cs[j], cs[i]]; } for (const c of cs) { if (col.includes(c) || (r > 0 && Math.abs(col[r - 1] - c) <= 1)) continue; col[r] = c; if (place(r + 1)) return true; col.length = r; } return false; };
        if (!place(0)) continue;
        const reg = Array(n * n).fill(-1); col.forEach((c, r) => { reg[r * n + c] = r; }); let left = n * n - n, guard = 0;
        while (left && guard++ < 20000) {
          const i = R(n * n); if (reg[i] >= 0) continue; const x = i % n, y = (i / n) | 0;
          const nb = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => [x + a, y + b]).filter(([a, b]) => a >= 0 && b >= 0 && a < n && b < n).map(([a, b]) => reg[b * n + a]).filter(g => g >= 0);
          if (!nb.length) continue; reg[i] = nb[R(nb.length)]; left--;
        }
        if (left || count(reg, n).sols !== 1) continue;
        return { n, reg, sol: col.map((c, r) => r * n + c) };
      }
      return null;
    };
    const a = one(6), b = one(7);
    return a && b ? [a, b] : null;
  }

  let S = { week: null, n: 0, stars: 0, earned: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 19, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const jo = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 0xac00; return w + (c >= 0 && c < 11172 && !(c % 28) ? b : a); };
    const isDay = () => ANY || cal().weekday === 1;
    const isTime = () => ANY || (isDay() && h() >= 18 && h() < 21);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    const fresh = c => { c.mark = Array(c.ps[c.i].n ** 2).fill(0); };
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const ps = make(wk()); if (!ps) return null;
      S.cur = { ps, i: 0, stars: 0, friend, hinted: -1, miss: 0 }; fresh(S.cur);
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    const onList = c => c.mark.map((m, i) => m === 1 ? i : -1).filter(i => i >= 0);
    // 빈칸 → 감독 → ✕ → 빈칸
    function tap(i) { const c = S.cur; i = +i; if (!c || !(i >= 0 && i < c.mark.length)) return null; c.mark[i] = (c.mark[i] + 1) % 3; save(); return c.mark[i]; }
    function check() {
      const c = S.cur; if (!c) return null; const P = c.ps[c.i], v = verdict(P.reg, P.n, onList(c));
      if (!v.ok) { c.miss++; save(); return { ...v, miss: c.miss }; }
      const st = c.miss <= 1 ? 1 : 0, res = { done: true, miss: c.miss, star: st };
      c.stars += st; c.i++; c.miss = 0;
      if (c.i < 2) { fresh(c); save(); return res; }
      const stars = c.stars, pay = 12000 + 3000 * stars;
      S.cur = null; S.n++; S.stars += stars; S.earned += pay; S.last = { day: d(), stars, friend: c.friend, pay }; save();
      K.wallet?.earn?.(pay, L("시험 감독 자리 배치 알바", "Proctor seating shift"));
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "proctorSeat");
      K.rpg?.addXP?.(20 + stars * 12, L("감독 자리 배치", "Proctor seating"));
      K.emit("proctorSeat", { stars, friend: c.friend, first: S.n === 1, pay });
      return { ...res, end: { stars, pay } };
    }
    function reset() { const c = S.cur; if (!c) return false; fresh(c); save(); return true; }
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted === c.i) return null; const P = c.ps[c.i];
      const wrong = onList(c).find(i => !P.sol.includes(i));
      if (wrong != null) { c.hinted = c.i; c.mark[wrong] = 0; save(); return { off: wrong }; }
      const add = P.sol.find(i => c.mark[i] !== 1); if (add == null) return null;
      c.hinted = c.i; c.mark[add] = 1; save(); return { on: add };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "proctorseat"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("👁️ 시험 감독 자리 배치", "👁️ Proctor seating")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const doneMsg = z => z.end ? L(`배치표 통과. 학사팀 선생님이 내일 시험장 문에 붙인다. 별 ${z.end.stars}개, 수고비 ${z.end.pay.toLocaleString()}원.`, `Seating approved. The academic office will post it on tomorrow's exam room door. ${z.end.stars} stars, ${z.end.pay.toLocaleString()} won.`) : L("배치표 통과. 다음 시험장.", "Seating approved. Next exam room.");
    const why = (v, n) => v.touch != null ? L("감독 둘이 붙어 앉았어요. 잡담하면 안 되죠.", "Two proctors sit side by side. No chatting.") : v.row != null ? L(`${v.row + 1}번째 줄 감독이 한 명이 아니에요.`, `Row ${v.row + 1} doesn't have exactly one proctor.`) : v.col != null ? L(`${v.col + 1}번째 열 감독이 한 명이 아니에요.`, `Column ${v.col + 1} doesn't have exactly one proctor.`) : L("감독이 한 명이 아닌 분반 구역이 있어요.", "A section doesn't have exactly one proctor.");
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const P = c.ps[c.i];
        parts.push(el("p", "letter", L(`시험장 ${c.i + 1}/2. 칸을 누르면 감독 👁️, 빈자리 ✕, 빈칸 순. 줄, 열, 색 구역마다 감독 한 명. 감독끼리 붙으면(대각선도) 안 돼요. 틀린 점검 ${c.miss}번.`, `Room ${c.i + 1}/2. Tap to cycle proctor 👁️, empty ✕, blank. One proctor per row, column and color section. No two may touch, diagonals included. Wrong checks: ${c.miss}.`)));
        const box = el("div"); box.style.cssText = `display:grid;grid-template-columns:repeat(${P.n},1fr);gap:0;max-width:${P.n * 42}px;margin:6px auto;border:2px solid #0f172a`;
        c.mark.forEach((m, i) => {
          const x = i % P.n, y = (i / P.n) | 0, g = P.reg[i], bd = (a, b) => a >= 0 && b >= 0 && a < P.n && b < P.n && P.reg[b * P.n + a] !== g ? "2px solid #0f172a" : "1px solid rgba(15,23,42,.25)";
          const b = btn(m === 1 ? "👁️" : m === 2 ? "✕" : "", () => { tap(i); open(); }); b.dataset.cell = i;
          b.style.cssText += `;aspect-ratio:1;padding:0;min-width:0;border-radius:0;font-size:18px;color:#334155;background:${TINT[g % TINT.length]};border-top:${bd(x, y - 1)};border-bottom:${bd(x, y + 1)};border-left:${bd(x - 1, y)};border-right:${bd(x + 1, y)}`;
          box.append(b);
        });
        parts.push(box);
        const r2 = el("div", "row");
        const cb = btn(L("✅ 점검", "✅ Check"), () => { const z = check(); if (z?.done) note = doneMsg(z); else if (z) note = why(z, P.n); open(); }); cb.dataset.go = "check"; r2.append(cb);
        const rs = btn(L("🔄 다 지우기", "🔄 Clear"), () => { reset(); open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (c.friend && c.hinted !== c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); if (z) note = z.off != null ? L(`${jo(nm(c.friend), "이", "가")} 감독 하나를 뺐어요. "좁은 구역부터 봐. 앉을 데가 몇 군데 없잖아."`, `${nm(c.friend)} removes a proctor. "Start with the small sections. They have few seats."`) : L(`${jo(nm(c.friend), "이", "가")} 감독 하나를 앉혔어요. "좁은 구역부터 봐. 앉을 데가 몇 군데 없잖아."`, `${nm(c.friend)} seats a proctor. "Start with the small sections. They have few seats."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개, 번 돈 ${S.earned.toLocaleString()}원`, `${S.n} weeks, ${S.stars} stars, earned ${S.earned.toLocaleString()} won`)));
      if (!isDay()) { parts.push(el("p", null, L("월요일 18~21시, 창의학습관(E11) 학사팀에서 시험 감독 자리 배치를 도울 학생을 찾아요.", "Mondays 18:00-21:00, the academic office at E11 needs help placing exam proctors."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 배치표는 끝났어요. 복도에 시험 시간표가 붙어 있다.", "This week's charts are done. Exam timetables line the hallway."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("배치 알바는 18~21시예요.", "The seating shift runs 18:00-21:00."))); return frame(parts); }
      parts.push(el("p", null, L("학사팀 선생님: \"분반마다 감독 한 명, 줄마다 열마다 한 명씩이어야 사각지대가 없어. 감독끼리 붙어 앉으면 꼭 수다를 떨더라. 대각선으로도 붙이지 마.\"", "Academic office staff: \"One proctor per section, row and column leaves no blind spots. Proctors seated together always chat, so not even diagonally.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("👁️ 좌석표 받기", "👁️ Take the seating charts"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.d !== CODE || !isDay()) return;
      const card = document.getElementById("card"), rw = card?.querySelector(".row"); if (!rw || card.hidden) return;
      card.querySelector("#proctorseat-card")?.remove();
      const box = el("div", "fact"); box.id = "proctorseat-card";
      const b = btn(L("👁️ 감독 자리 배치 알바", "👁️ Proctor seating shift"), () => { K.closeCard?.(); open(); }); b.style.color = ""; box.append(b); rw.before(box);
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "👁️", color: "#fda4af", t: L("감독 자리 배치 중", "Placing proctors"), m: L(`시험장 ${S.cur.i + 1}/2`, `Room ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 21) return null;
      return { ic: "👁️", color: "#fda4af", t: L("시험 감독 자리 배치 알바", "Proctor seating shift"), m: L("월 18~21시, 창의학습관(E11)", "Mon 18:00-21:00, E11"), go: open, later: h() < 16 };
    });
    K.proctorSeat = { open, start, tap, check, reset, hint, cur, verdict, count, make, get state() { return S; } };
  });
})();
