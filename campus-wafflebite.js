/* campus-wafflebite.js: 🧇 노은 공동육아 나눔터 와플 먹기 놀이 봉사. 금요일 15~18시, 주마다 한 번, 노은 300m 안.
   - 칸으로 나뉜 와플(줄마다 길이가 다른 모양) 왼쪽 위 한 칸엔 매운 소스가 발려 있다. 번갈아 한 칸을 골라 그 칸과 오른쪽, 아래쪽 칸을 모두 떼어 먹는다(촘프 놀이).
   - 매운 칸만 남았을 때 차례인 사람이 그걸 먹어야 해서 진다. 꼬마 도윤이는 늘 가장 좋은 수를 둔다. 나는 이길 수 있는 판에서 먼저 둔다.
   - 판 둘(3줄, 4줄). 판마다 이기는 첫 수가 딱 하나인 모양만 낸다. 지면 틀린 한 번으로 세고 그 판을 처음부터. 세 번 지면 별 없이 다음 판.
   - 한 번까지 지면 판마다 별 하나. 친구(우정 1단계)와 오면 판마다 한 번 이기는 칸을 짚어 준다. 봉사 2시간, 우정 +2(별 둘 +3).
   이벤트 waffleBite {stars, friend, first}
   API: KRPG.waffleBite = {open(), start(friend), bite(r, c), reset(), hint(), cur(), win, cut, wins, make, state}
   저장 "kaist.wafflebite.v1"  끄기 ?wafflebite=0, 시험 ?wafflebiteany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]wafflebite=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.wafflebite.v1", ANY = /[?&]wafflebiteany=1\b/.test(location.search), PLACE = "noeun";
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };

  // 모양 a: 줄마다 남은 칸 수(위에서 아래로 늘지 않음). (r, c)를 먹으면 r줄부터 아래 줄 길이가 c를 넘지 않게 잘린다.
  const cut = (a, r, c) => a.map((x, i) => i >= r ? Math.min(x, c) : x);
  const only = a => a[0] === 1 && a.slice(1).every(x => x === 0);
  const M = new Map();
  // 차례인 사람이 이기는가. 매운 칸만 남으면 진다.
  function win(a) {
    if (only(a)) return false; const k = a.join(","); if (M.has(k)) return M.get(k);
    let w = false;
    for (let r = 0; r < a.length && !w; r++) for (let c = 0; c < a[r] && !w; c++) if (r || c) w = !win(cut(a, r, c));
    M.set(k, w); return w;
  }
  function wins(a) { const o = []; for (let r = 0; r < a.length; r++) for (let c = 0; c < a[r]; c++) if ((r || c) && !win(cut(a, r, c))) o.push([r, c]); return o; }
  const left = a => a.reduce((s, x) => s + x, 0);
  // 꼬마의 수: 이길 수 있으면 남는 칸이 가장 많은 이기는 수, 아니면 상대의 이기는 수가 가장 적게, 같으면 적게 먹기
  function kid(a) {
    const w = wins(a); if (w.length) return w.reduce((b, m) => left(cut(a, m[0], m[1])) > left(cut(a, b[0], b[1])) ? m : b);
    let best = null, bs = null;
    for (let r = 0; r < a.length; r++) for (let c = 0; c < a[r]; c++) {
      if (!r && !c) continue; const b = cut(a, r, c), s = [wins(b).length, -left(b)];
      if (!bs || s[0] < bs[0] || (s[0] === bs[0] && s[1] < bs[1])) { bs = s; best = [r, c]; }
    }
    return best;
  }
  function make(seed) {
    let v = mix("wb1" + seed); const R = q => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % q; };
    const one = (rows, lo, hi) => {
      for (let t = 0; t < 600; t++) {
        const a = []; let p = hi; for (let i = 0; i < rows; i++) { p = Math.max(i ? 1 : lo, p - R(3)); a.push(p); }
        if (a[0] < lo || left(a) < rows * 3) continue;
        const w = wins(a); if (w.length === 1) return { a, w: w[0] };
      }
      return null;
    };
    const p = one(3, 4, 6), q = one(4, 5, 7);
    return p && q ? [p, q] : null;
  }

  let S = { week: null, n: 0, stars: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 10, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const isDay = () => ANY || cal().weekday === 5;
    const isTime = () => ANY || (isDay() && h() >= 15 && h() < 18);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    const fresh = P => ({ a: P.a.slice(), kid: null, mine: null });
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime() || !near()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const ps = make(wk()); if (!ps) return null;
      S.cur = { ps, i: 0, b: fresh(ps[0]), stars: 0, friend, hinted: -1, miss: 0 };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function next(won) {
      const c = S.cur, st = won && c.miss <= 1 ? 1 : 0, res = { done: true, won, miss: c.miss, star: st };
      c.stars += st; c.i++; c.miss = 0;
      if (c.i < 2) { c.b = fresh(c.ps[c.i]); save(); return res; }
      const stars = c.stars;
      S.cur = null; S.n++; S.stars += stars; S.last = { day: d(), stars, friend: c.friend }; save();
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "waffleBite");
      K.rpg?.addXP?.(25 + stars * 12, L("나눔터 와플 놀이 봉사", "Waffle game volunteering"));
      K.emit("waffleBite", { stars, friend: c.friend, first: S.n === 1 });
      return { ...res, end: { stars } };
    }
    function lose() {
      const c = S.cur; c.miss++;
      if (c.miss >= 3) return { ...next(false), gaveUp: true };
      c.b = fresh(c.ps[c.i]); save(); return { lost: true, miss: c.miss };
    }
    function bite(r, c0) {
      const c = S.cur; r = +r; c0 = +c0; if (!c) return null; const b = c.b;
      if (!(r >= 0 && r < b.a.length && c0 >= 0 && c0 < b.a[r])) return null;
      if (!r && !c0) return lose();
      b.a = cut(b.a, r, c0); b.mine = [r, c0];
      if (only(b.a)) { b.kid = null; return next(true); }
      const m = kid(b.a); b.a = cut(b.a, m[0], m[1]); b.kid = m;
      if (only(b.a)) return lose();
      save(); return { kid: m };
    }
    function reset() { const c = S.cur; if (!c) return false; c.b = fresh(c.ps[c.i]); save(); return true; }
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted === c.i) return null; let back = false;
      if (!win(c.b.a)) { back = true; c.b = fresh(c.ps[c.i]); }
      c.hinted = c.i; save(); return { m: wins(c.b.a)[0], back };
    }

    let dialog = null, note = null, mate = null;
    const at = m => L(`${m[0] + 1}줄 ${m[1] + 1}번째 칸`, `row ${m[0] + 1}, square ${m[1] + 1}`);
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "wafflebite"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🧇 노은 나눔터 와플 먹기", "🧇 Noeun waffle game")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const after = z => {
      if (!z) return;
      if (z.end) note = L(`도윤이가 매운 칸을 보고 울상이다. "또 해! 다음 주엔 내가 이겨." 엄마가 웃으며 고맙다고 한다. 별 ${z.end.stars}개, 봉사 2시간.`, `Doyun stares at the spicy square and pouts. "Again! I'll win next week." Doyun's mom laughs and thanks you. ${z.end.stars} stars, 2 volunteer hours.`);
      else if (z.gaveUp) note = L("도윤: \"세 번이나 졌네! 다음 와플로 하자.\"", "Doyun: \"That's three losses! Let's do the next waffle.\"");
      else if (z.done) note = L("도윤이가 매운 칸을 먹고 물을 벌컥벌컥 마신다. 다음 와플.", "Doyun eats the spicy square and gulps down water. Next waffle.");
      else if (z.lost) note = L("매운 칸이 내 차례에 남았다. 혀가 얼얼하다. 와플을 새로 받아 다시.", "The spicy square is left on my turn. My tongue burns. A fresh waffle, try again.");
      else if (z.kid) note = L(`도윤이가 ${at(z.kid)}부터 오른쪽 아래를 떼어 먹었다.`, `Doyun bites off from ${at(z.kid)} down and to the right.`);
    };
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const b = c.b, P = c.ps[c.i];
        parts.push(el("p", "letter", L(`와플 ${c.i + 1}/2. 한 칸을 누르면 그 칸과 오른쪽, 아래쪽 칸을 모두 떼어 먹어요. 매운 칸(🌶️)만 남았을 때 차례인 사람이 져요. 내가 먼저. 진 횟수 ${c.miss}번.`, `Waffle ${c.i + 1}/2. Tap a square to eat it and every square right of and below it. Whoever is left with only the spicy square (🌶️) loses. You go first. Losses: ${c.miss}.`)));
        const box = el("div"); box.style.cssText = "display:grid;gap:4px;margin:8px auto;width:max-content";
        box.style.gridTemplateColumns = `repeat(${P.a[0]}, 40px)`;
        for (let r = 0; r < P.a.length; r++) for (let x = 0; x < P.a[0]; x++) {
          const has = x < b.a[r], was = x < P.a[r], kd = b.kid && r >= b.kid[0] && x >= b.kid[1] && was && !has;
          const t = el("button", null, !r && !x ? "🌶️" : ""); t.type = "button";
          t.style.cssText = `width:40px;height:40px;padding:0;border-radius:6px;font-size:20px;${has ? `background:${!r && !x ? "#b45309" : "#d97706"};border:2px solid #fbbf24;box-shadow:inset 0 0 0 5px #f59e0b55` : was ? `background:${kd ? "#7c2d1244" : "transparent"};border:2px dashed ${kd ? "#f97316" : "#475569"}` : "visibility:hidden"}`;
          if (has) { t.dataset.cell = r + "," + x; t.onclick = () => { after(bite(r, x)); open(); }; } else t.disabled = true;
          box.append(t);
        }
        parts.push(box);
        const r2 = el("div", "row");
        const rs = btn(L("🔄 새 와플(진 걸로 치지 않아요)", "🔄 Fresh waffle (no loss)"), () => { reset(); open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (c.friend && c.hinted !== c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); if (z) note = L(`${nm(c.friend)}: ${z.back ? "지금 모양은 도윤이가 이겨. 새 와플로. " : ""}${at(z.m)}을 먹어 봐. "상대한테 지는 모양만 넘겨 주면 돼. 끝에서부터 거꾸로 따져 봐."`, `${nm(c.friend)}: ${z.back ? "Doyun wins from this shape. Fresh waffle. " : ""}Eat ${at(z.m)}. "Just keep handing Doyun losing shapes. Work backward from the end."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개`, `${S.n} weeks, ${S.stars} stars`)));
      if (!isDay()) { parts.push(el("p", null, L("금요일 15~18시, 노은 공동육아 나눔터에서 아이들과 놀아 줄 봉사자를 찾아요.", "Fridays 15:00-18:00, the Noeun co-parenting center needs volunteers to play with the kids."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 와플은 다 먹었어요. 도윤이가 다음 주 복수를 다짐한다.", "This week's waffles are gone. Doyun swears revenge next week."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("나눔터 간식 시간은 15~18시예요.", "Snack time at the center is 15:00-18:00."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L("노은역 쪽으로 가요.", "Head to Noeun Station."))); return frame(parts); }
      parts.push(el("p", null, L("나눔터 선생님: \"도윤이가 와플 먹기 놀이에서 어른들을 다 이겼어요. 왼쪽 위 칸엔 매운 소스를 발라 놨고요. 한 번 상대해 줄래요?\"", "Center teacher: \"Doyun has beaten every grown-up at the waffle game. The top-left square has hot sauce on it. Want to take Doyun on?\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("🧇 도윤이와 한 판", "🧇 Play Doyun"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🧇", color: "#d97706", t: L("와플 먹기 놀이 중", "Playing the waffle game"), m: L(`와플 ${S.cur.i + 1}/2`, `Waffle ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 18) return null;
      return { ic: "🧇", color: "#d97706", t: L("나눔터 와플 놀이 봉사", "Waffle game volunteering"), m: L("금 15~18시, 노은", "Fri 15:00-18:00, Noeun"), go: open, later: h() < 13 };
    });
    K.waffleBite = { open, start, bite, reset, hint, cur, win, cut, wins, kid, make, get state() { return S; } };
  });
})();
