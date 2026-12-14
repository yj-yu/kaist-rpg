/* campus-shelfsort.js: 📗 노은 공공도서관 서가 정리 봉사. 일요일 10~14시, 노은 동네에서 주마다 한 번.
   - 반납 뒤 뒤섞인 서가 둘(책 아홉 권씩)을 청구기호 순서로 바로잡는다. 한 번 옮기기 = 책 한 권을 빼서 원하는 자리에 꽂기.
   - 서가마다 가장 적게 옮기면 별 하나(최대 둘). 가장 적은 수는 "이미 순서가 맞는 가장 긴 줄"을 그대로 두고 나머지만 옮기는 것.
   - make는 "앞에서부터 순서가 어긋난 책을 제자리에 꽂기"가 손해인 서가만 낸다.
   - 친구(우정 1단계)와 오면 서가마다 한 번, 그대로 둬도 되는 책 하나에 책갈피를 꽂아 준다(why shelfSort, 우정 +2, 별 둘이면 +3).
   이벤트 shelfSort {stars, friend, first}  봉사 시간 2시간(volunteerhours)
   API: KRPG.shelfSort = {open(), start(friend), move(from, to), hint(), cur(), lis, naive, make, state}  저장 "kaist.shelfsort.v1"  끄기 ?shelfsort=0, 시험 ?shelfsortany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]shelfsort=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.shelfsort.v1", ANY = /[?&]shelfsortany=1\b/.test(location.search), PLACE = "noeun", N = 9;
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const CALLS = ["004.7", "155.4", "325.2", "331.5", "407", "512.1", "530.1", "574.8", "610.2", "641.5", "699.1", "780.9", "811.6", "813.7", "818", "911.0", "951.9", "990.1"];
  const COLORS = ["#fca5a5", "#fdba74", "#fde68a", "#bef264", "#86efac", "#5eead4", "#7dd3fc", "#a5b4fc", "#d8b4fe", "#f9a8d4"];
  // 가장 긴 증가 부분열(위치 목록)
  function lis(a) {
    const n = a.length, len = Array(n).fill(1), prev = Array(n).fill(-1);
    for (let i = 0; i < n; i++) for (let j = 0; j < i; j++) if (a[j] < a[i] && len[j] + 1 > len[i]) { len[i] = len[j] + 1; prev[i] = j; }
    let b = 0; for (let i = 1; i < n; i++) if (len[i] > len[b]) b = i;
    const out = []; for (let i = n ? b : -1; i >= 0; i = prev[i]) out.unshift(i);
    return out;
  }
  // 앞에서부터: 앞 책보다 작은 책을 만나면 제자리에 꽂기(삽입 정렬). 옮긴 수
  const naive = a => { let m = 0, top = -Infinity; for (const x of a) { if (x < top) m++; else top = x; } return m; };
  function make(seed) {
    let v = mix("ss" + seed); const R = m => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % m; };
    const out = [];
    for (let s = 0; s < 2; s++) {
      for (let t = 0; t < 400; t++) {
        const pool = [...Array(CALLS.length).keys()]; const pick = []; while (pick.length < N) pick.push(pool.splice(R(pool.length), 1)[0]);
        const a = pick.slice(); for (let i = a.length - 1; i > 0; i--) { const j = R(i + 1); [a[i], a[j]] = [a[j], a[i]]; }
        const best = N - lis(a).length; if (best < 3 || best > 6 || naive(a) <= best) continue;
        out.push({ a, best }); break;
      }
    }
    return out.length === 2 ? out : null;
  }
  let S = { week: null, n: 0, stars: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 11, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const isDay = () => ANY || cal().weekday === 0;
    const isTime = () => ANY || (isDay() && h() >= 10 && h() < 14);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime() || !near()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const sh = make(wk()); if (!sh) return null;
      S.cur = { sh, i: 0, a: sh[0].a.slice(), moves: 0, stars: 0, friend, mark: null, hints: 0 };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    const sorted = a => a.every((x, i) => !i || a[i - 1] < x);
    // from 자리의 책을 빼서, 남은 줄의 to 자리 앞에 꽂는다(to = 남은 길이면 맨 끝)
    function move(from, to) {
      const c = S.cur; if (!c || !(from >= 0 && from < N) || !(to >= 0 && to <= N - 1)) return null;
      const a = c.a.slice(), [x] = a.splice(from, 1); a.splice(to, 0, x);
      if (a.join() === c.a.join()) return null;
      c.a = a; c.moves++; save();
      if (!sorted(a)) return { done: false };
      const b = c.sh[c.i].best, st = c.moves <= b ? 1 : 0, res = { done: true, moves: c.moves, best: b, star: st };
      c.stars += st; c.i++; c.mark = null;
      if (c.i < 2) { c.a = c.sh[c.i].a.slice(); c.moves = 0; save(); return res; }
      const stars = c.stars;
      S.cur = null; S.n++; S.stars += stars; S.last = { day: d(), stars, friend: c.friend }; save();
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "shelfSort");
      K.rpg?.addXP?.(25 + stars * 12, L("도서관 서가 정리", "Library shelving"));
      K.emit("shelfSort", { stars, friend: c.friend, first: S.n === 1 });
      return { ...res, end: { stars } };
    }
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hints > c.i) return null;
      const keep = lis(c.a), k = keep.find(i => c.a[i] !== c.mark) ?? keep[0]; c.mark = c.a[k]; c.hints = c.i + 1; save(); return k;
    }

    let dialog = null, note = null, mate = null, sel = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "shelfsort"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("📗 도서관 서가 정리", "📗 Library shelving")), ...parts); if (!dialog.open) dialog.showModal();
    }
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        parts.push(el("p", "letter", L(`서가 ${c.i + 1}/2. 청구기호가 작은 것부터 왼쪽에. 책을 누르고, 꽂을 틈(▾)을 누르면 한 번 옮겨요. 옮긴 수 ${c.moves}.`, `Shelf ${c.i + 1}/2. Smallest call number on the left. Tap a book, then a gap (▾) to move it. Moves: ${c.moves}.`)));
        const shelf = el("div"); shelf.style.cssText = "display:flex;align-items:flex-end;justify-content:center;gap:0;margin:8px 0;border-bottom:6px solid #78350f;padding-top:8px;overflow-x:auto";
        const gap = to => { const g = btn("▾", () => { if (sel == null) return; const from = sel; sel = null; const z = move(from, to > from ? to - 1 : to); if (z?.done) note = z.end ? L(`마지막 서가도 끝! ${z.moves}번 옮김(가장 적게 ${z.best}). 사서 선생님: "이번 주 서가가 제일 반듯하네요." 별 ${z.end.stars}개, 봉사 2시간.`, `Last shelf done! ${z.moves} moves (fewest ${z.best}). Librarian: "The neatest shelves all week." ${z.end.stars} stars, 2 volunteer hours.`) : L(`서가 끝! ${z.moves}번 옮김(가장 적게 ${z.best}). 다음 서가.`, `Shelf done! ${z.moves} moves (fewest ${z.best}). Next shelf.`); open(); }); g.dataset.gap = to; g.style.cssText = "min-width:0;padding:2px 3px;background:transparent;border:none;color:" + (sel != null ? "#fbbf24" : "#57534e") + ";align-self:center"; return g; };
        shelf.append(gap(0));
        c.a.forEach((k, i) => {
          const b = el("button"); b.type = "button"; b.dataset.book = i;
          b.style.cssText = `width:30px;height:${70 + (k % 4) * 8}px;padding:2px 0;writing-mode:vertical-rl;font-size:11px;background:${COLORS[k % COLORS.length]};color:#1c1917;border:2px solid ${sel === i ? "#f59e0b" : "#44403c"};border-radius:3px;${sel === i ? "transform:translateY(-8px);" : ""}`;
          b.textContent = CALLS[k] + (c.mark === k ? " 🔖" : "");
          b.onclick = () => { sel = sel === i ? null : i; open(); };
          shelf.append(b, gap(i + 1));
        });
        parts.push(shelf);
        if (c.friend && c.hints <= c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const k = hint(); if (k != null) note = L(`${nm(c.friend)}: "${CALLS[c.a[k]]} 책은 그대로 둬도 돼." 하고 책갈피를 꽂았어요.`, `${nm(c.friend)}: "${CALLS[c.a[k]]} can stay," and slips in a bookmark.`); open(); }); hb.dataset.go = "hint"; parts.push(hb); }
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개`, `${S.n} weeks, ${S.stars} stars`)));
      if (!isDay()) { parts.push(el("p", null, L("일요일 10~14시, 노은 공공도서관에서 서가 정리 봉사자를 찾아요.", "Sundays 10:00-14:00, the Noeun public library needs shelving volunteers."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 서가는 끝났어요. 책등이 가지런하다.", "This week's shelves are done. The spines line up neatly."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("서가 정리는 10~14시예요.", "Shelving runs 10:00-14:00."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L("노은 동네로 가야 해요. 지하철을 타 보세요.", "Head to Noeun. Try the subway."))); return frame(parts); }
      parts.push(el("p", null, L("사서 선생님: \"앞에서부터 하나하나 고치면 손이 많이 가요. 이미 순서대로 서 있는 책들은 그냥 두고, 나머지만 옮겨 보세요.\"", "Librarian: \"Fixing one by one from the left takes many moves. Leave the books already in order and move only the rest.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const go = btn(L("📗 서가 앞에 서기", "📗 Start shelving"), () => { if (start(mate)) { mate = null; sel = null; } open(); }); go.dataset.go = "start"; parts.push(go);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "📗", color: "#bbf7d0", t: L("서가 정리 중", "Shelving books"), m: L(`서가 ${S.cur.i + 1}/2`, `Shelf ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 14) return null;
      return { ic: "📗", color: "#bbf7d0", t: L("도서관 서가 정리 봉사", "Library shelving"), m: L("일 10~14시, 노은", "Sun 10:00-14:00, Noeun"), go: open, later: h() < 8 };
    });
    K.shelfSort = { open, start, move, hint, cur, lis, naive, make, get state() { return S; } };
  });
})();
