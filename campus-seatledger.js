/* campus-seatledger.js: 🎦 대흥동 소극장 예매 장부 되살리기 봉사. 수요일 14~17시, 주마다 한 번, 대흥 은행 선화 300m 안.
   - 물에 젖은 예매 장부에 줄마다 "팔린 자리 번호의 합"만, 칸(세로)마다 "팔린 줄 번호의 합"만 남았다(가쿠라스).
   - 어느 자리가 팔렸는지 되살린다. 판 둘(5x5, 6x6). 답이 하나뿐인 판만 낸다.
   - 칸을 누르면 빈칸, 팔림(■), 안 팔림 표시(✕) 차례로 바뀐다. 점검에서 한 번까지 틀리면 판마다 별 하나.
   - 친구(우정 1단계)와 오면 판마다 한 번 틀리거나 빈 칸 하나를 바로잡아 준다(why seatLedger, 우정 +2, 별 둘 +3). 봉사 2시간.
   이벤트 seatLedger {stars, friend, first}
   API: KRPG.seatLedger = {open(), start(friend), tap(i), check(), reset(), hint(), cur(), clues, count, verdict, make, state}
   저장 "kaist.seatledger.v1"  끄기 ?seatledger=0, 시험 ?seatledgerany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]seatledger=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.seatledger.v1", ANY = /[?&]seatledgerany=1\b/.test(location.search), PLACE = "daeheung-eunhaeng-seonhwa";
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };

  // g[i] 1 = 팔림. 줄 단서 = 팔린 칸의 (칸 번호+1) 합, 칸 단서 = 팔린 줄의 (줄 번호+1) 합
  function clues(n, g) {
    const rows = Array(n).fill(0), cols = Array(n).fill(0);
    for (let i = 0; i < n * n; i++) if (g[i] === 1) { const y = (i / n) | 0, x = i % n; rows[y] += x + 1; cols[x] += y + 1; }
    return { rows, cols };
  }
  function count(P, cap = 2) {
    const n = P.n, opts = P.rows.map(s => { const o = []; for (let m = 0; m < 1 << n; m++) { let t = 0; for (let x = 0; x < n; x++) if (m >> x & 1) t += x + 1; if (t === s) o.push(m); } return o; });
    const cs = Array(n).fill(0), rem = y => (n * (n + 1)) / 2 - (y * (y + 1)) / 2; // y줄부터 끝까지 더할 수 있는 줄 번호 합
    let found = 0, sol = null; const pick = Array(n).fill(0);
    const go = y => {
      if (found >= cap) return;
      if (y === n) { if (cs.every((v, x) => v === P.cols[x])) { found++; if (!sol) sol = pick.slice(); } return; }
      for (const m of opts[y]) {
        let ok = true; for (let x = 0; x < n && ok; x++) { const v = cs[x] + (m >> x & 1 ? y + 1 : 0); if (v > P.cols[x] || v + rem(y + 1) < P.cols[x]) ok = false; }
        if (!ok) continue;
        for (let x = 0; x < n; x++) if (m >> x & 1) cs[x] += y + 1; pick[y] = m; go(y + 1); for (let x = 0; x < n; x++) if (m >> x & 1) cs[x] -= y + 1;
      }
    };
    go(0);
    return { n: found, sol: sol && Array.from({ length: n * n }, (_, i) => sol[(i / n) | 0] >> (i % n) & 1) };
  }
  function verdict(P, g) {
    const c = clues(P.n, g);
    for (let y = 0; y < P.n; y++) if (c.rows[y] !== P.rows[y]) return { ok: false, row: y, have: c.rows[y], want: P.rows[y] };
    for (let x = 0; x < P.n; x++) if (c.cols[x] !== P.cols[x]) return { ok: false, col: x, have: c.cols[x], want: P.cols[x] };
    return { ok: true };
  }
  function make(seed) {
    let v = mix("sl" + seed); const R = m => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % m; };
    const one = n => {
      for (let t = 0; t < 6000; t++) {
        const g = Array.from({ length: n * n }, () => R(100) < 45 ? 1 : 0), c = clues(n, g);
        if (c.rows.some(s => !s) || c.cols.some(s => !s)) continue;
        const P = { n, ...c }, k = count(P); if (k.n !== 1) continue;
        return { ...P, sol: k.sol };
      }
      return null;
    };
    const p = one(5), q = one(6);
    return p && q ? [p, q] : null;
  }

  let S = { week: null, n: 0, stars: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 15, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const jo = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 0xac00; return w + (c >= 0 && c < 11172 && !(c % 28) ? b : a); };
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const isDay = () => ANY || cal().weekday === 3;
    const isTime = () => ANY || (isDay() && h() >= 14 && h() < 17);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    const fresh = c => { const n = c.ps[c.i].n; c.g = Array(n * n).fill(0); };
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime() || !near()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const ps = make(wk()); if (!ps) return null;
      S.cur = { ps, i: 0, stars: 0, friend, hinted: -1, miss: 0 }; fresh(S.cur);
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function tap(x) { const c = S.cur; x = +x; if (!c || !(x >= 0 && x < c.g.length)) return null; c.g[x] = (c.g[x] + 1) % 3; save(); return c.g[x]; }
    function check() {
      const c = S.cur; if (!c) return null; const v = verdict(c.ps[c.i], c.g);
      if (!v.ok) { c.miss++; save(); return { ...v, miss: c.miss }; }
      const st = c.miss <= 1 ? 1 : 0, res = { done: true, miss: c.miss, star: st };
      c.stars += st; c.i++; c.miss = 0;
      if (c.i < 2) { fresh(c); save(); return res; }
      const stars = c.stars;
      S.cur = null; S.n++; S.stars += stars; S.last = { day: d(), stars, friend: c.friend }; save();
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "seatLedger");
      K.rpg?.addXP?.(25 + stars * 12, L("소극장 예매 장부 봉사", "Small theater ledger volunteering"));
      K.emit("seatLedger", { stars, friend: c.friend, first: S.n === 1 });
      return { ...res, end: { stars } };
    }
    function reset() { const c = S.cur; if (!c) return false; fresh(c); save(); return true; }
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted === c.i) return null; const P = c.ps[c.i];
      let x = c.g.findIndex((v, k) => v === 1 && !P.sol[k]); if (x < 0) x = c.g.findIndex((v, k) => P.sol[k] && v !== 1); if (x < 0) return null;
      c.g[x] = P.sol[x] ? 1 : 2; c.hinted = c.i; save(); return { x, sold: !!P.sol[x] };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "seatledger"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🎦 소극장 예매 장부", "🎦 Small theater ledger")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const doneMsg = z => z.end ? L(`되살린 장부가 매표소 기록과 딱 맞는다. 극장 대표가 다음 공연 초대권을 봉사 확인서 위에 얹어 준다. 별 ${z.end.stars}개, 봉사 2시간.`, `The restored ledger matches the box office record. The theater director tops your volunteer form with a ticket to the next show. ${z.end.stars} stars, 2 volunteer hours.`) : L("이 공연 장부는 되살렸어요. 다음 공연.", "This show's ledger is restored. Next show.");
    const why = z => z.row != null ? L(`${z.row + 1}줄 자리 번호 합: 지금 ${z.have}, 장부엔 ${z.want}.`, `Row ${z.row + 1} seat numbers add up to ${z.have}. The ledger says ${z.want}.`) : L(`${z.col + 1}번 자리 줄 번호 합: 지금 ${z.have}, 장부엔 ${z.want}.`, `Seat ${z.col + 1}'s row numbers add up to ${z.have}. The ledger says ${z.want}.`);
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const P = c.ps[c.i], n = P.n, now = clues(n, c.g);
        parts.push(el("p", "letter", L(`공연 ${c.i + 1}/2. 오른쪽 숫자는 그 줄에서 팔린 자리 번호의 합, 아래 숫자는 그 자리 번호에서 팔린 줄 번호의 합이에요. 칸을 누르면 빈칸, 팔림(■), 안 팔림(✕) 차례. 틀린 점검 ${c.miss}번.`, `Show ${c.i + 1}/2. The right number is the sum of sold seat numbers in that row; the bottom number is the sum of row numbers sold in that seat column. Tap to cycle empty, sold (■), not sold (✕). Wrong checks: ${c.miss}.`)));
        const g = el("div"); g.style.cssText = `display:grid;grid-template-columns:22px repeat(${n},1fr) 34px;gap:3px;max-width:${n * 48 + 60}px;margin:6px auto;align-items:center`;
        const lab = (t, ok) => { const x = el("div", null, t); x.style.cssText = `text-align:center;font-weight:800;font-size:13px;color:${ok == null ? "#94a3b8" : ok ? "#86efac" : "#fde047"}`; return x; };
        g.append(lab("")); for (let x = 0; x < n; x++) g.append(lab(String(x + 1))); g.append(lab(""));
        for (let y = 0; y < n; y++) {
          g.append(lab(String(y + 1)));
          for (let x = 0; x < n; x++) {
            const i = y * n + x, v = c.g[i], b = el("button", null, v === 1 ? "■" : v === 2 ? "✕" : ""); b.type = "button"; b.dataset.cell = i;
            b.style.cssText = `aspect-ratio:1;padding:0;font-size:20px;font-weight:900;border-radius:5px;color:${v === 1 ? "#7f1d1d" : "#64748b"};background:${v === 1 ? "#f87171" : "#fef3c7"};border:1px solid #78350f`;
            b.onclick = () => { tap(i); open(); }; g.append(b);
          }
          const rl = lab(String(P.rows[y]), now.rows[y] === P.rows[y]); rl.dataset.row = y; g.append(rl);
        }
        g.append(lab("")); for (let x = 0; x < n; x++) g.append(lab(String(P.cols[x]), now.cols[x] === P.cols[x])); g.append(lab(""));
        parts.push(g);
        const r2 = el("div", "row");
        const cb = btn(L("✅ 점검", "✅ Check"), () => { const z = check(); if (z?.done) note = doneMsg(z); else if (z) note = why(z); open(); }); cb.dataset.go = "check"; r2.append(cb);
        const rs = btn(L("🔄 다 지우기", "🔄 Clear"), () => { reset(); open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (c.friend && c.hinted !== c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); if (z) note = L(`${jo(nm(c.friend), "이", "가")} ${((z.x / P.n) | 0) + 1}줄 ${(z.x % P.n) + 1}번 자리를 ${z.sold ? "팔림으로" : "안 팔림으로"} 바로잡았어요. "합이 아주 크거나 아주 작은 줄부터 봐. 만들 방법이 몇 개 없어."`, `${nm(c.friend)} sets row ${((z.x / P.n) | 0) + 1}, seat ${(z.x % P.n) + 1} to ${z.sold ? "sold" : "not sold"}. "Start with very big or very small sums. Few ways to make them."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개`, `${S.n} weeks, ${S.stars} stars`)));
      if (!isDay()) { parts.push(el("p", null, L("수요일 14~17시, 대흥동 소극장이 물에 젖은 예매 장부를 되살릴 봉사자를 찾아요.", "Wednesdays 14:00-17:00, a small Daeheung-dong theater needs volunteers to restore a water-damaged ticket ledger."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 장부는 다 되살렸어요. 무대에서 리허설 소리가 들린다.", "This week's ledgers are restored. Rehearsal sounds drift from the stage."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("장부 봉사는 14~17시예요.", "Ledger volunteering runs 14:00-17:00."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L("대흥 은행 선화 동네로 가요.", "Head to Daeheung-Eunhaeng-Seonhwa."))); return frame(parts); }
      parts.push(el("p", null, L("극장 대표: \"비가 새서 장부가 다 번졌어. 줄마다 팔린 자리 번호 합, 자리마다 팔린 줄 번호 합만 겨우 읽혀. 어느 자리가 팔렸는지 되살려 줘. 단골들 자리를 지켜야 하거든.\"", "Theater director: \"The roof leaked and the ledger ran. All we can read is, per row, the sum of sold seat numbers, and per seat, the sum of sold row numbers. Work out which seats were sold. We have regulars' seats to keep.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("🎦 장부 받기", "🎦 Take the ledger"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🎦", color: "#f87171", t: L("예매 장부 되살리는 중", "Restoring the ledger"), m: L(`공연 ${S.cur.i + 1}/2`, `Show ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 17) return null;
      return { ic: "🎦", color: "#f87171", t: L("소극장 예매 장부 봉사", "Small theater ledger volunteering"), m: L("수 14~17시, 대흥 은행 선화", "Wed 14:00-17:00, Daeheung-Eunhaeng-Seonhwa"), go: open, later: h() < 12 };
    });
    K.seatLedger = { open, start, tap, check, reset, hint, cur, clues, count, verdict, make, get state() { return S; } };
  });
})();
