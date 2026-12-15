/* campus-mobilehang.js: 🐋 관저 동네 육아 나눔터 아기 모빌 만들기 봉사. 금요일 10~13시, 주마다 한 번, 도안 관저 300m 안.
   - 막대 몇 개가 실로 매달린 모빌 틀. 막대마다 받침점에서 왼쪽, 오른쪽 팔 길이(칸 수)가 적혀 있다. 끝 고리마다 무게가 다른 나무 고래를 하나씩 단다.
   - 모든 막대가 수평이 되게(왼팔 x 왼쪽 무게 = 오른팔 x 오른쪽 무게) 고래를 단다(돌림힘 균형 퍼즐).
   - 판 둘(고래 다섯, 일곱). 고래 무게 묶음으로 맞는 배치가 딱 하나뿐인 판만 낸다.
   - 고래를 고르고 고리를 누르면 단다. 단 고리를 누르면 뗀다. 점검에서 기울면 틀린 한 번. 한 번까지 틀리면 판마다 별 하나.
   - 친구(우정 1단계)와 오면 판마다 한 번 고래 하나를 맞는 고리에 달아 준다. 봉사 2시간, 우정 +2(별 둘 +3).
   이벤트 mobileHang {stars, friend, first}
   API: KRPG.mobileHang = {open(), start(friend), pick(j), hook(k), check(), reset(), hint(), cur(), ok, count, make, state}
   저장 "kaist.mobilehang.v1"  끄기 ?mobilehang=0, 시험 ?mobilehangany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]mobilehang=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.mobilehang.v1", ANY = /[?&]mobilehangany=1\b/.test(location.search), PLACE = "doan-gwanjeo";
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const gcd = (a, b) => b ? gcd(b, a % b) : a;

  // 모빌 T: 끝 {leaf: k} 또는 막대 {l, r, p, q}(p 왼팔, q 오른팔). w[k]는 k번 고리의 무게(null이면 빈 고리)
  const leaves = (T, o = []) => { if (T.leaf != null) o.push(T); else { leaves(T.l, o); leaves(T.r, o); } return o; };
  const W = (T, w) => T.leaf != null ? w[T.leaf] : W(T.l, w) + W(T.r, w);
  const full = (T, w) => T.leaf != null ? w[T.leaf] != null : full(T.l, w) && full(T.r, w);
  function ok(T, w) { if (T.leaf != null) return w[T.leaf] != null; return ok(T.l, w) && ok(T.r, w) && T.p * W(T.l, w) === T.q * W(T.r, w); }
  // 무게 묶음 ws로 맞는 서로 다른 배치 수(lim까지)
  function count(T, ws, lim = 9) {
    const n = ws.length, seen = new Set(), cur = [], used = new Array(n).fill(false); let c = 0;
    const go = () => {
      if (c >= lim) return;
      if (cur.length === n) { const k = cur.join(); if (!seen.has(k) && ok(T, cur)) { seen.add(k); c++; } return; }
      const tried = new Set(); for (let i = 0; i < n; i++) if (!used[i] && !tried.has(ws[i])) { tried.add(ws[i]); used[i] = true; cur.push(ws[i]); go(); cur.pop(); used[i] = false; }
    };
    go(); return c;
  }
  function make(seed) {
    let v = mix("mh1" + seed); const R = q => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % q; };
    const tree = (n, dep) => {
      if (n === 1) return { leaf: -1 }; if (!dep) return null;
      for (let t = 0; t < 20; t++) { const a = 1 + R(n - 1), l = tree(a, dep - 1), r = tree(n - a, dep - 1); if (l && r) return { l, r, p: 0, q: 0 }; }
      return null;
    };
    const arms = (T, w) => { if (T.leaf != null) return true; if (!arms(T.l, w) || !arms(T.r, w)) return false; const A = W(T.l, w), B = W(T.r, w), g = gcd(A, B); T.p = B / g; T.q = A / g; return T.p <= 6 && T.q <= 6; };
    const one = n => {
      for (let t = 0; t < 3000; t++) {
        const T = tree(n, 3); if (!T) continue; leaves(T).forEach((x, i) => { x.leaf = i; });
        const w = []; for (let i = 0; i < n; i++) w.push(1 + R(9)); if (!arms(T, w)) continue;
        const ws = w.slice().sort((a, b) => a - b);
        if (count(T, ws, 2) === 1) return { n, T, ws, ans: w };
      }
      return null;
    };
    const p = one(5), q = one(7);
    return p && q ? [p, q] : null;
  }

  let S = { week: null, n: 0, stars: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 11, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const isDay = () => ANY || cal().weekday === 5;
    const isTime = () => ANY || (isDay() && h() >= 10 && h() < 13);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    const fresh = P => ({ put: new Array(P.n).fill(-1), sel: -1 });
    const wts = (P, b) => b.put.map(j => j < 0 ? null : P.ws[j]);
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime() || !near()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const ps = make(wk()); if (!ps) return null;
      S.cur = { ps, i: 0, b: fresh(ps[0]), stars: 0, friend, hinted: -1, miss: 0 };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    // 바구니의 j번 고래 고르기(이미 단 고래면 무시)
    function pick(j) { const c = S.cur; j = +j; if (!c) return null; const b = c.b; if (!(j >= 0 && j < c.ps[c.i].n) || b.put.includes(j)) return null; b.sel = b.sel === j ? -1 : j; save(); return b.sel; }
    function hook(k) {
      const c = S.cur; k = +k; if (!c) return null; const b = c.b; if (!(k >= 0 && k < b.put.length)) return null;
      if (b.sel < 0) { if (b.put[k] < 0) return null; b.put[k] = -1; save(); return { off: true }; }
      b.put[k] = b.sel; b.sel = -1; save(); return { on: true };
    }
    function check() {
      const c = S.cur; if (!c) return null; const P = c.ps[c.i], w = wts(P, c.b);
      if (w.some(x => x == null)) return { blank: true };
      if (!ok(P.T, w)) { c.miss++; save(); return { tilt: true, miss: c.miss }; }
      const st = c.miss <= 1 ? 1 : 0, res = { done: true, miss: c.miss, star: st };
      c.stars += st; c.i++; c.miss = 0;
      if (c.i < 2) { c.b = fresh(c.ps[c.i]); save(); return res; }
      const stars = c.stars;
      S.cur = null; S.n++; S.stars += stars; S.last = { day: d(), stars, friend: c.friend }; save();
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "mobileHang");
      K.rpg?.addXP?.(25 + stars * 12, L("아기 모빌 만들기 봉사", "Baby mobile volunteering"));
      K.emit("mobileHang", { stars, friend: c.friend, first: S.n === 1 });
      return { ...res, end: { stars } };
    }
    function reset() { const c = S.cur; if (!c) return false; c.b = fresh(c.ps[c.i]); save(); return true; }
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted === c.i) return null; const P = c.ps[c.i], b = c.b, w = wts(P, b);
      const k = P.ans.findIndex((x, i) => w[i] !== x); if (k < 0) return null;
      // 맞는 무게의 고래 중 빈 것, 없으면 틀린 고리에 달린 것을 떼어 옴
      let j = -1; for (let t = 0; t < P.n; t++) if (P.ws[t] === P.ans[k] && !b.put.includes(t)) { j = t; break; }
      if (j < 0) for (let i = 0; i < P.n; i++) if (b.put[i] >= 0 && P.ws[b.put[i]] === P.ans[k] && w[i] !== P.ans[i]) { j = b.put[i]; b.put[i] = -1; break; }
      if (j < 0) return null;
      b.put[k] = j; b.sel = -1; c.hinted = c.i; save(); return { k, w: P.ans[k] };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "mobilehang"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🐋 관저 나눔터 아기 모빌", "🐋 Gwanjeo baby mobile")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const doneMsg = z => z.end ? L(`모빌을 아기 침대 위에 걸자 고래들이 천천히 돈다. 아기가 손을 뻗는다. 엄마 아빠들이 사진을 찍는다. 별 ${z.end.stars}개, 봉사 2시간.`, `Hung over the crib, the whales turn slowly. The baby reaches up. The parents take pictures. ${z.end.stars} stars, 2 volunteer hours.`) : L("모빌이 수평으로 섰다. 다음 모빌.", "The mobile hangs level. On to the next one.");
    function draw(P, b) {
      const NS = "http://www.w3.org/2000/svg", mk = (t, a) => { const n = document.createElementNS(NS, t); for (const k in a) n.setAttribute(k, a[k]); return n; };
      const U = 46, Wd = P.n * U + 10, w = wts(P, b); let H = 0;
      const pos = new Map(); let li = 0;
      const lay = (T, dep) => {
        if (T.leaf != null) { const x = 5 + (li++ + 0.5) * U; pos.set(T, { x, y: 0 }); return x; }
        const lx = lay(T.l, dep + 1), rx = lay(T.r, dep + 1), x = lx + (rx - lx) * T.p / (T.p + T.q); pos.set(T, { x, lx, rx, dep }); return x;
      };
      lay(P.T, 0);
      const s = mk("svg", {}); s.style.cssText = "width:100%;max-width:340px;display:block;margin:6px auto;background:#fef9c3;border-radius:12px";
      const rows = [];
      const put = (T, top) => {
        const o = pos.get(T);
        if (T.leaf != null) {
          const cy = top + 22, k = T.leaf, v = w[k]; H = Math.max(H, cy + 22);
          s.append(mk("line", { x1: o.x, y1: top - 4, x2: o.x, y2: cy - 17, stroke: "#78716c", "stroke-width": 1.5 }));
          const g = mk("g", { "data-hook": k }); g.style.cursor = "pointer";
          g.append(mk("circle", { cx: o.x, cy, r: 18, fill: v == null ? "#fff" : "#38bdf8", stroke: v == null ? "#a8a29e" : "#0369a1", "stroke-width": 2, "stroke-dasharray": v == null ? "4 3" : "" }));
          const t = mk("text", { x: o.x, y: cy + 6, "text-anchor": "middle", "font-size": 17, "font-weight": 800, fill: v == null ? "#a8a29e" : "#fff" }); t.textContent = v == null ? "?" : v; g.append(t);
          g.addEventListener("click", () => { hook(k); open(); }); s.append(g); return;
        }
        const y = top + 26, bal = full(T, w) ? (T.p * W(T.l, w) === T.q * W(T.r, w) ? "#16a34a" : "#dc2626") : "#57534e";
        s.append(mk("line", { x1: o.x, y1: top - 4, x2: o.x, y2: y, stroke: "#78716c", "stroke-width": 1.5 }));
        s.append(mk("line", { x1: o.lx, y1: y, x2: o.rx, y2: y, stroke: bal, "stroke-width": 5, "stroke-linecap": "round" }));
        s.append(mk("circle", { cx: o.x, cy: y, r: 4, fill: "#1c1917" }));
        const lab = (x, n) => { const t = mk("text", { x, y: y - 6, "text-anchor": "middle", "font-size": 12, "font-weight": 700, fill: "#44403c" }); t.textContent = n; s.append(t); };
        lab((o.lx + o.x) / 2, T.p); lab((o.x + o.rx) / 2, T.q);
        put(T.l, y + 4); put(T.r, y + 4);
      };
      put(P.T, 8);
      s.setAttribute("viewBox", `0 0 ${Wd} ${H + 6}`);
      return s;
    }
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const P = c.ps[c.i], b = c.b;
        parts.push(el("p", "letter", L(`모빌 ${c.i + 1}/2. 막대 위 숫자는 받침점에서 끝까지 팔 길이예요. 왼팔 x 왼쪽 무게 = 오른팔 x 오른쪽 무게면 수평(초록), 아니면 빨강. 고래를 고르고 고리를 눌러 달아요. 틀린 점검 ${c.miss}번.`, `Mobile ${c.i + 1}/2. Numbers on a bar are arm lengths from the pivot. Left arm x left weight = right arm x right weight means level (green); otherwise red. Pick a whale, then tap a hook. Wrong checks: ${c.miss}.`)));
        parts.push(draw(P, b));
        const tray = el("div", "row"); tray.style.cssText = "flex-wrap:wrap;gap:6px;justify-content:center";
        P.ws.forEach((x, j) => {
          const used = b.put.includes(j), t = btn(`🐋${x}`, () => { pick(j); open(); }); t.dataset.tray = j; t.disabled = used;
          t.style.cssText += `;min-width:52px;opacity:${used ? 0.3 : 1};background:${b.sel === j ? "#ca8a04" : "#334155"};border:2px solid ${b.sel === j ? "#fde047" : "#475569"}`;
          tray.append(t);
        });
        parts.push(tray);
        const r2 = el("div", "row");
        const cb = btn(L("✅ 점검", "✅ Check"), () => { const z = check(); if (z?.done) note = doneMsg(z); else if (z?.blank) note = L("아직 빈 고리가 있어요.", "Some hooks are still empty."); else if (z) note = L("손을 떼자 모빌이 한쪽으로 기운다. 빨간 막대부터 다시.", "You let go and the mobile tips over. Start with the red bars."); open(); }); cb.dataset.go = "check"; r2.append(cb);
        const rs = btn(L("🔄 다 떼기", "🔄 Clear"), () => { reset(); open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (c.friend && c.hinted !== c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); if (z) note = L(`${nm(c.friend)}: 무게 ${z.w} 고래는 여기야. "맨 아래 막대부터 맞춰. 팔 길이 비를 보면 양쪽 무게 비가 나와."`, `${nm(c.friend)}: The ${z.w} whale goes here. "Start from the lowest bars. The arm ratio tells you the weight ratio."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개`, `${S.n} weeks, ${S.stars} stars`)));
      if (!isDay()) { parts.push(el("p", null, L("금요일 10~13시, 관저 동네 육아 나눔터에서 아기 모빌 만들기를 도울 봉사자를 찾아요.", "Fridays 10:00-13:00, the Gwanjeo parenting center needs volunteers to help build baby mobiles."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 모빌은 다 걸렸어요. 나눔터 천장에 고래가 헤엄친다.", "This week's mobiles are all hung. Whales swim across the center's ceiling."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("모빌 만들기는 10~13시예요.", "Mobile making runs 10:00-13:00."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L("도안, 관저 쪽으로 가요.", "Head to Doan and Gwanjeo."))); return frame(parts); }
      parts.push(el("p", null, L("나눔터 선생님: \"아기 침대에 걸 모빌인데, 고래 무게가 다 달라서 아무렇게나 달면 한쪽으로 기울어요. 막대가 다 수평이어야 빙글빙글 잘 돌거든요.\"", "Center teacher: \"These mobiles go over cribs, but every whale weighs something different, so hang them any old way and it tips. Every bar has to be level for it to spin nicely.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("🐋 모빌 틀 받기", "🐋 Take a mobile frame"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🐋", color: "#0284c7", t: L("아기 모빌 만드는 중", "Building a baby mobile"), m: L(`모빌 ${S.cur.i + 1}/2`, `Mobile ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 13) return null;
      return { ic: "🐋", color: "#0284c7", t: L("아기 모빌 만들기 봉사", "Baby mobile volunteering"), m: L("금 10~13시, 관저", "Fri 10:00-13:00, Gwanjeo"), go: open, later: h() < 8 };
    });
    K.mobileHang = { open, start, pick, hook, check, reset, hint, cur, ok, count, make, get state() { return S; } };
  });
})();
