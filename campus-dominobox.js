/* campus-dominobox.js: 🎴 나눔관(W7) 보드게임 대여함 도미노 상자 정리 알바(기숙사 자치회). 수요일 19~22시, 주마다 한 번, 건물 카드.
   - 반납된 도미노 상자 뚜껑이 열려 칸막이가 다 빠졌다. 상자 안엔 눈 숫자만 빼곡하다. 어느 두 칸이 한 장인지 다시 묶는다(도미노사 퍼즐).
   - 한 벌에는 0-0부터 n-n까지 모든 짝이 딱 한 장씩 있다. 판 둘(0~4 열다섯 장 6x5, 0~5 스물한 장 7x6). 답이 하나뿐인 배치만 낸다.
   - 칸을 누르고 붙은 칸을 누르면 한 장으로 묶는다. 묶인 칸을 누르면 푼다. 점검에서 틀리면 틀린 한 번. 한 번까지 틀리면 판마다 별 하나.
   - 친구(우정 1단계)와 오면 판마다 한 번 맞는 한 장을 묶어 준다(겹친 묶음은 푼다).
   수고비 12000 + 별마다 3000, 우정 +2(별 둘 +3).
   이벤트 dominoBox {stars, friend, first, pay}
   API: KRPG.dominoBox = {open(), start(friend), tap(i), check(), reset(), hint(), cur(), solve, valid, make, state}
   저장 "kaist.dominobox.v1"  끄기 ?dominobox=0, 시험 ?dominoboxany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]dominobox=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.dominobox.v1", ANY = /[?&]dominoboxany=1\b/.test(location.search), CODE = "W7";
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const pk = (a, b) => a < b ? a * 10 + b : b * 10 + a;
  const adj = (i, j, W) => (Math.abs(i - j) === 1 && ((i / W) | 0) === ((j / W) | 0)) || Math.abs(i - j) === W;

  // 풀이 수 세기(lim까지). mate[i] = 같은 장의 다른 칸
  function solve(g, W, H, lim) {
    const N = W * H, mate = new Array(N).fill(-1), used = new Set(); let cnt = 0, first = null;
    const go = () => {
      if (cnt >= lim) return; const i = mate.indexOf(-1);
      if (i < 0) { cnt++; if (!first) first = mate.slice(); return; }
      for (const j of [(i % W) + 1 < W ? i + 1 : -1, i + W < N ? i + W : -1]) {
        if (j < 0 || mate[j] >= 0) continue; const k = pk(g[i], g[j]); if (used.has(k)) continue;
        mate[i] = j; mate[j] = i; used.add(k); go(); used.delete(k); mate[i] = mate[j] = -1;
      }
    };
    go(); return { cnt, first };
  }
  // 다 묶였고 같은 짝이 두 번 나오지 않으면 맞다. 겹친 짝 칸 목록도 돌려준다
  function valid(g, mate) {
    const seen = new Map(), dup = new Set(); let full = true;
    mate.forEach((j, i) => { if (j < 0) { full = false; return; } if (j < i) return; const k = pk(g[i], g[j]); if (seen.has(k)) { dup.add(i); dup.add(j); const o = seen.get(k); dup.add(o); dup.add(mate[o]); } else seen.set(k, i); });
    return { ok: full && !dup.size, full, dup };
  }
  function make(seed) {
    let v = mix("db1" + seed); const R = q => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % q; };
    const one = (n, W, H) => {
      const N = W * H;
      for (let t = 0; t < 2000; t++) {
        const mate = new Array(N).fill(-1);
        const tile = () => { const i = mate.indexOf(-1); if (i < 0) return true; const o = []; if ((i % W) + 1 < W && mate[i + 1] < 0) o.push(i + 1); if (i + W < N) o.push(i + W); if (o.length === 2 && R(2)) o.reverse(); for (const j of o) { mate[i] = j; mate[j] = i; if (tile()) return true; mate[i] = mate[j] = -1; } return false; };
        if (!tile()) continue;
        const ds = []; for (let a = 0; a <= n; a++) for (let b = a; b <= n; b++) ds.push([a, b]);
        for (let i = ds.length - 1; i > 0; i--) { const j = R(i + 1); [ds[i], ds[j]] = [ds[j], ds[i]]; }
        const g = new Array(N); let k = 0;
        for (let i = 0; i < N; i++) if (mate[i] > i) { const d = ds[k++], f = R(2); g[i] = d[f]; g[mate[i]] = d[1 - f]; }
        if (solve(g, W, H, 2).cnt === 1) return { n, W, H, g, ans: mate };
      }
      return null;
    };
    const p = one(4, 6, 5), q = one(5, 7, 6);
    return p && q ? [p, q] : null;
  }

  let S = { week: null, n: 0, stars: 0, earned: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 20, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const isDay = () => ANY || cal().weekday === 3;
    const isTime = () => ANY || (isDay() && h() >= 19 && h() < 22);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    const blank = P => new Array(P.W * P.H).fill(-1);
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const ps = make(wk()); if (!ps) return null;
      S.cur = { ps, i: 0, mate: blank(ps[0]), sel: -1, stars: 0, friend, hinted: -1, miss: 0 };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    const unpair = (m, i) => { const j = m[i]; if (j >= 0) { m[i] = -1; m[j] = -1; } };
    function tap(i) {
      const c = S.cur; i = +i; if (!c) return null; const P = c.ps[c.i]; if (!(i >= 0 && i < P.W * P.H)) return null;
      if (c.mate[i] >= 0) { unpair(c.mate, i); c.sel = -1; save(); return { unpaired: true }; }
      if (c.sel < 0 || c.sel === i) { c.sel = c.sel === i ? -1 : i; save(); return { sel: c.sel }; }
      if (!adj(c.sel, i, P.W)) { c.sel = i; save(); return { sel: i }; }
      c.mate[c.sel] = i; c.mate[i] = c.sel; c.sel = -1; save(); return { paired: true };
    }
    function check() {
      const c = S.cur; if (!c) return null; const P = c.ps[c.i], v = valid(P.g, c.mate);
      if (!v.ok) { c.miss++; save(); return { full: v.full, dup: v.dup.size / 2, miss: c.miss }; }
      const st = c.miss <= 1 ? 1 : 0, res = { done: true, miss: c.miss, star: st };
      c.stars += st; c.i++; c.miss = 0; c.sel = -1;
      if (c.i < 2) { c.mate = blank(c.ps[c.i]); save(); return res; }
      const stars = c.stars, pay = 12000 + 3000 * stars;
      S.cur = null; S.n++; S.stars += stars; S.earned += pay; S.last = { day: d(), stars, friend: c.friend, pay }; save();
      K.wallet?.earn?.(pay, L("보드게임 대여함 정리 알바", "Board game locker shift"));
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "dominoBox");
      K.rpg?.addXP?.(20 + stars * 12, L("도미노 상자 정리", "Domino box sorting"));
      K.emit("dominoBox", { stars, friend: c.friend, first: S.n === 1, pay });
      return { ...res, end: { stars, pay } };
    }
    function reset() { const c = S.cur; if (!c) return false; c.mate = blank(c.ps[c.i]); c.sel = -1; save(); return true; }
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted === c.i) return null; const A = c.ps[c.i].ans;
      const i = A.findIndex((j, k) => c.mate[k] !== j); if (i < 0) return null; const j = A[i];
      unpair(c.mate, i); unpair(c.mate, j); c.mate[i] = j; c.mate[j] = i; c.sel = -1; c.hinted = c.i; save(); return { i, j };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "dominobox"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🎴 나눔관 도미노 상자 정리", "🎴 W7 domino box sorting")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const doneMsg = z => z.end ? L(`자치회 총무가 대여 장부에 "이상 없음" 도장을 찍는다. "다음 주 도미노 대회 때 안 모자라겠다." 별 ${z.end.stars}개, ${z.end.pay.toLocaleString()}원.`, `The council treasurer stamps "All present" in the lending log. "We won't come up short at next week's domino night." ${z.end.stars} stars, ${z.end.pay.toLocaleString()} won.`) : L("이 상자는 한 장도 안 빠졌어요. 다음 상자.", "Not a single tile missing from this box. Next box.");
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const P = c.ps[c.i], v = valid(P.g, c.mate), used = new Set();
        c.mate.forEach((j, i) => { if (j > i) used.add(pk(P.g[i], P.g[j])); });
        parts.push(el("p", "letter", L(`상자 ${c.i + 1}/2. 0-0부터 ${P.n}-${P.n}까지 모든 짝이 한 장씩 들어 있어요. 칸을 누르고 붙은 칸을 누르면 한 장으로 묶고, 묶인 칸을 누르면 풀어요. 틀린 점검 ${c.miss}번.`, `Box ${c.i + 1}/2. Every pair from 0-0 to ${P.n}-${P.n} is in here exactly once. Tap a square, then a neighbor, to mark one tile; tap a marked square to undo. Wrong checks: ${c.miss}.`)));
        const box = el("div"); box.style.cssText = `display:grid;grid-template-columns:repeat(${P.W},40px);gap:0;margin:8px auto;width:max-content;background:#1c1917;padding:6px;border-radius:10px`;
        for (let i = 0; i < P.W * P.H; i++) {
          const j = c.mate[i], t = el("button", null, String(P.g[i])); t.type = "button"; t.dataset.cell = i;
          const bd = k => j >= 0 && (j === i + k) ? "0" : "3px"; // 같은 장 쪽 테두리는 없앰
          const col = j < 0 ? (c.sel === i ? "#ca8a04" : "#44403c") : v.dup.has(i) ? "#b91c1c" : "#f5f5f4";
          t.style.cssText = `width:40px;height:40px;padding:0;font-size:19px;font-weight:900;border-style:solid;border-color:#1c1917;border-width:${bd(-P.W)} ${bd(1)} ${bd(P.W)} ${bd(-1)};border-radius:0;background:${col};color:${j < 0 ? "#fef3c7" : v.dup.has(i) ? "#fff" : "#1c1917"}`;
          t.onclick = () => { tap(i); open(); }; box.append(t);
        }
        parts.push(box);
        const list = el("p", "sub"); list.style.cssText = "font-size:12px;line-height:1.7;word-spacing:2px";
        const xs = []; for (let a = 0; a <= P.n; a++) for (let b = a; b <= P.n; b++) xs.push((used.has(pk(a, b)) ? "✔" : "") + a + "\u2011" + b);
        list.textContent = L("한 벌: ", "Set: ") + xs.join("  "); parts.push(list);
        const r2 = el("div", "row");
        const cb = btn(L("✅ 점검", "✅ Check"), () => { const z = check(); if (z?.done) note = doneMsg(z); else if (z) note = !z.full ? L("아직 안 묶인 칸이 있어요. 빈 칸 없이 다 묶어야 해요.", "Some squares are still loose. Every square needs a tile.") : L(`같은 짝이 두 번 나온 곳이 ${z.dup}군데 있어요.`, `${z.dup} pair(s) show up twice.`); open(); }); cb.dataset.go = "check"; r2.append(cb);
        const rs = btn(L("🔄 다 풀기", "🔄 Clear"), () => { reset(); open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (c.friend && c.hinted !== c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); if (z) note = L(`${nm(c.friend)}: 이 한 장은 확실해. "구석 칸은 묶을 데가 둘뿐이야. 그리고 이미 쓴 짝이 되는 쪽은 지워 가."`, `${nm(c.friend)}: This tile is certain. "A corner square only has two partners. And cross off any side that would repeat a pair you've used."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개, 번 돈 ${S.earned.toLocaleString()}원`, `${S.n} weeks, ${S.stars} stars, earned ${S.earned.toLocaleString()} won`)));
      if (!isDay()) { parts.push(el("p", null, L("수요일 19~22시, 나눔관 자치회가 보드게임 대여함을 정리할 학생을 찾아요.", "Wednesdays 19:00-22:00, the W7 dorm council needs someone to sort the board game locker."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 대여함은 정리 끝. 도미노 상자가 반듯하게 쌓여 있다.", "The locker is sorted this week. The domino boxes sit in neat stacks."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("대여함 정리는 19~22시예요.", "Locker sorting runs 19:00-22:00."))); return frame(parts); }
      parts.push(el("p", null, L("자치회 총무: \"도미노 상자가 반납될 때마다 칸막이가 다 빠져 와. 빠진 장이 있는지 보려면 어느 두 칸이 한 장인지부터 다시 묶어야 해. 한 벌에 같은 짝은 절대 두 장 없어.\"", "Council treasurer: \"Every returned domino box comes back with the dividers gone. To see if any tile is missing, you have to work out which two squares make each tile. A set never has the same pair twice.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("🎴 대여함 열쇠 받기", "🎴 Take the locker key"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.d !== CODE || !isDay()) return;
      const card = document.getElementById("card"), rw = card?.querySelector(".row"); if (!rw || card.hidden) return;
      card.querySelector("#dominobox-card")?.remove();
      const box = el("div", "fact"); box.id = "dominobox-card";
      const b = btn(L("🎴 보드게임 대여함 정리 알바", "🎴 Board game locker shift"), () => { K.closeCard?.(); open(); }); b.style.color = ""; box.append(b); rw.before(box);
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🎴", color: "#78716c", t: L("도미노 상자 정리 중", "Sorting domino boxes"), m: L(`상자 ${S.cur.i + 1}/2`, `Box ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 22) return null;
      return { ic: "🎴", color: "#78716c", t: L("보드게임 대여함 정리 알바", "Board game locker shift"), m: L("수 19~22시, 나눔관(W7)", "Wed 19:00-22:00, W7"), go: open, later: h() < 17 };
    });
    K.dominoBox = { open, start, tap, check, reset, hint, cur, solve, valid, make, get state() { return S; } };
  });
})();
