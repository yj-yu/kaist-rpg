/* campus-lightbox.js: 🧿 갈릴레이관(W3) 기숙사 과학 놀이 부스 숨은 구슬 찾기 알바. 화요일 15~18시, 주마다 한 번, 건물 카드.
   - 덮개 씌운 상자 속에 구슬이 숨어 있다. 가장자리 구멍에 손전등을 비추면 빛이 구슬 바로 앞에선 막히고(H), 앞 대각에 구슬이 하나면 반대쪽으로 꺾이고, 둘이면 되돌아온다(R). 들어가자마자 대각에 구슬이 있어도 되돌아온다. 나간 구멍은 같은 번호로 짝지어 보인다(Black Box).
   - 판 둘(5x5 구슬 셋, 6x6 구슬 넷). 모든 구멍 결과가 같은 다른 구슬 자리가 없고, 꺾이는 빛이 넷 이상, 막힘이 구멍 셋에 하나 이하인 판만.
   - 구멍을 누르면 비추고(처음 한 번만 셈), 칸을 누르면 구슬 짐작을 놓고 뺀다. 짐작이 모든 구멍에서 같은 결과를 내면 맞음.
     비춘 구멍이 2n+2 이하이고 한 번까지 틀리면 판마다 별 하나.
   - 친구(우정 1단계)와 오면 판마다 한 번 맞는 구슬 하나를 놓아 준다(짐작이 꽉 찼으면 틀린 것 하나를 빼고).
   수고비 12000 + 별마다 3000, 우정 +2(별 둘 +3).
   이벤트 lightBox {stars, friend, first, pay}
   API: KRPG.lightBox = {open(), start(friend), fire(k), tap(p), check(), reset(), hint(), cur(), port, shoot, outs, twins, make, state}
   저장 "kaist.lightbox.v1"  끄기 ?lightbox=0, 시험 ?lightboxany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]lightbox=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.lightbox.v1", ANY = /[?&]lightboxany=1\b/.test(location.search), CODE = "W3";
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };

  // 구멍 번호: 위 0..n-1(왼→오른), 오른쪽 n..2n-1(위→아래), 아래 2n..3n-1(왼→오른), 왼쪽 3n..4n-1(위→아래)
  function port(n, k) {
    if (k < n) return [k, -1, 0, 1]; if (k < 2 * n) return [n, k - n, -1, 0];
    if (k < 3 * n) return [k - 2 * n, n, 0, -1]; return [-1, k - 3 * n, 1, 0];
  }
  function portAt(n, x, y) { if (y < 0) return x; if (x >= n) return n + y; if (y >= n) return 2 * n + x; return 3 * n + y; }
  // 빛 한 줄: "H"(구슬에 막힘), "R"(되돌아옴) 또는 나간 구멍 번호. 구슬 바로 앞은 막힘, 앞 대각에 구슬이 하나면 반대쪽으로 꺾이고 둘이면 되돌아옴, 들어가자마자 대각에 구슬이 있으면 되돌아옴
  function shoot(n, balls, k) {
    const B = new Set(balls), has = (x, y) => x >= 0 && y >= 0 && x < n && y < n && B.has(y * n + x);
    let [x, y, dx, dy] = port(n, k), first = true;
    for (let step = 0; step < 4 * n * n + 8; step++) {
      const ax = x + dx, ay = y + dy;
      if (!first && (ax < 0 || ay < 0 || ax >= n || ay >= n)) { const e = portAt(n, ax, ay); return e === k ? "R" : e; }
      if (has(ax, ay)) return "H";
      const l = has(ax + dy, ay - dx), r = has(ax - dy, ay + dx);
      if (first && (l || r)) return "R";
      first = false;
      if (l && r) { dx = -dx; dy = -dy; continue; }
      if (l) { [dx, dy] = [-dy, dx]; continue; }
      if (r) { [dx, dy] = [dy, -dx]; continue; }
      x = ax; y = ay;
    }
    return "R";
  }
  const outs = (n, balls) => Array.from({ length: 4 * n }, (_, k) => shoot(n, balls, k));
  // 구슬 c개 놓는 모든 자리 가운데 결과가 같은 자리 수(1이면 빛으로 하나만 가려낼 수 있음)
  function twins(n, c, balls) {
    const want = outs(n, balls), N = n * n; let cnt = 0;
    const same = a => { for (let k = 0; k < 4 * n; k++) if (shoot(n, a, k) !== want[k]) return false; return true; };
    const rec = (s, a) => { if (cnt > 1) return; if (a.length === c) { if (same(a)) cnt++; return; } for (let p = s; p < N; p++) { a.push(p); rec(p + 1, a); a.pop(); } };
    rec(0, []); return cnt;
  }
  // 판 둘(5x5 구슬 셋, 6x6 구슬 넷). 빛으로 하나만 가려지고, 꺾이는 빛이 넷 이상, 막힘이 구멍 셋에 하나 이하인 판만
  function make(seed) {
    let x = mix("lightbox" + seed) || 1; const rnd = () => { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; };
    const out = [];
    for (const [n, c] of [[5, 3], [6, 4]]) {
      let P = null;
      for (let t = 0; t < 200 && !P; t++) {
        const s = new Set(); while (s.size < c) s.add((rnd() * n * n) | 0);
        const balls = [...s].sort((a, b) => a - b), o = outs(n, balls);
        const bent = o.filter((v, k) => typeof v === "number" && v !== (k + 2 * n) % (4 * n)).length, hit = o.filter(v => v === "H").length;
        if (bent < 4 || hit * 3 > 4 * n) continue;
        if (twins(n, c, balls) !== 1) continue;
        P = { n, c, balls };
      }
      if (!P) return null; out.push(P);
    }
    return out;
  }

  let S = { week: null, n: 0, stars: 0, earned: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 16, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const isDay = () => ANY || cal().weekday === 2;
    const isTime = () => ANY || (isDay() && h() >= 15 && h() < 18);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    const budget = P => 2 * P.n + 2;
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const ps = make(wk()); if (!ps) return null;
      S.cur = { ps, i: 0, fired: [], g: [], stars: 0, friend, hinted: -1, miss: 0 };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    // 구멍 비추기: 결과를 돌려주고, 처음 비춘 구멍만 센다. 나간 구멍도 결과가 보이므로 함께 기록
    function fire(k) {
      const c = S.cur; k = +k; if (!c) return null; const P = c.ps[c.i];
      if (!(k >= 0 && k < 4 * P.n)) return null;
      const r = shoot(P.n, P.balls, k);
      if (!c.fired.includes(k) && !(typeof r === "number" && c.fired.includes(r))) { c.fired.push(k); save(); }
      return r;
    }
    function tap(p) {
      const c = S.cur; p = +p; if (!c) return null; const P = c.ps[c.i]; if (!(p >= 0 && p < P.n * P.n)) return null;
      const i = c.g.indexOf(p); if (i >= 0) c.g.splice(i, 1); else if (c.g.length < P.c) c.g.push(p); else return null;
      save(); return c.g.includes(p);
    }
    function check() {
      const c = S.cur; if (!c) return null; const P = c.ps[c.i];
      if (c.g.length < P.c) return { short: true, left: P.c - c.g.length };
      if (outs(P.n, c.g).join() !== outs(P.n, P.balls).join()) { c.miss++; save(); return { wrong: true, miss: c.miss }; }
      const st = c.miss <= 1 && c.fired.length <= budget(P) ? 1 : 0, res = { done: true, miss: c.miss, probes: c.fired.length, star: st };
      c.stars += st; c.i++; c.miss = 0; c.fired = []; c.g = [];
      if (c.i < 2) { save(); return res; }
      const stars = c.stars, pay = 12000 + 3000 * stars;
      S.cur = null; S.n++; S.stars += stars; S.earned += pay; S.last = { day: d(), stars, friend: c.friend, pay }; save();
      K.wallet?.earn?.(pay, L("과학 놀이 부스 알바", "Science booth shift"));
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "lightBox");
      K.rpg?.addXP?.(20 + stars * 12, L("갈릴레이관 숨은 구슬", "W3 hidden marbles"));
      K.emit("lightBox", { stars, friend: c.friend, first: S.n === 1, pay });
      return { ...res, end: { stars, pay } };
    }
    function reset() { const c = S.cur; if (!c) return false; c.g = []; save(); return true; }
    // 친구: 틀린 짐작 하나를 빼고(꽉 찼을 때) 맞는 구슬 하나를 놓는다
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted === c.i) return null; const P = c.ps[c.i];
      const miss = P.balls.find(b => !c.g.includes(b)); if (miss == null) return null;
      let out = null; if (c.g.length >= P.c) { const w = c.g.findIndex(p => !P.balls.includes(p)); out = c.g[w]; c.g.splice(w, 1); }
      c.g.push(miss); c.hinted = c.i; save(); return { put: miss, out };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "lightbox"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🧿 갈릴레이관 숨은 구슬 상자", "🧿 W3 hidden marble box")), ...parts); if (!dialog.open) dialog.showModal();
    }
    function board(c) {
      const P = c.ps[c.i], n = P.n, Z = n === 5 ? 50 : 44, M = 30, W = Z * n + 2 * M, NS = "http://www.w3.org/2000/svg", sv = document.createElementNS(NS, "svg");
      sv.setAttribute("viewBox", `0 0 ${W} ${W}`); sv.setAttribute("width", W); sv.setAttribute("height", W); sv.style.cssText = "display:block;margin:6px auto;background:#0f172a;border-radius:10px";
      const add = (t, a, par) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); (par || sv).append(e); return e; };
      for (let p = 0; p < n * n; p++) {
        const X = M + (p % n) * Z, Y = M + ((p / n) | 0) * Z, g = add("g", { "data-sq": p, style: "cursor:pointer" });
        g.addEventListener("click", () => { tap(p); open(); });
        add("rect", { x: X + 1, y: Y + 1, width: Z - 2, height: Z - 2, rx: 4, fill: "#334155" }, g);
        if (c.g.includes(p)) add("circle", { cx: X + Z / 2, cy: Y + Z / 2, r: Z * 0.3, fill: "#60a5fa", stroke: "#dbeafe", "stroke-width": 2 }, g);
      }
      // 구멍: 비춘 결과(H 빨강, R 노랑, 나간 짝은 같은 번호)
      const lab = {}; let nx = 1;
      for (const k of c.fired) { const r = shoot(n, P.balls, k); if (typeof r === "number") { lab[k] = lab[r] = nx++; } else lab[k] = r; }
      for (let k = 0; k < 4 * n; k++) {
        let x, y; if (k < n) { x = M + k * Z + Z / 2; y = M / 2; } else if (k < 2 * n) { x = W - M / 2; y = M + (k - n) * Z + Z / 2; } else if (k < 3 * n) { x = M + (k - 2 * n) * Z + Z / 2; y = W - M / 2; } else { x = M / 2; y = M + (k - 3 * n) * Z + Z / 2; }
        const v = lab[k], g = add("g", { "data-port": k, style: "cursor:pointer" }); g.addEventListener("click", () => { fire(k); open(); });
        add("circle", { cx: x, cy: y, r: 12, fill: v == null ? "#1e293b" : v === "H" ? "#7f1d1d" : v === "R" ? "#713f12" : "#14532d", stroke: "#94a3b8", "stroke-width": 1.5 }, g);
        add("text", { x, y: y + 5, "text-anchor": "middle", "font-size": 13, "font-weight": 700, fill: "#f8fafc", "pointer-events": "none" }, g).textContent = v == null ? "" : v;
      }
      return sv;
    }
    const doneMsg = z => z.end ? L(`덮개를 열자 짐작한 자리마다 구슬이 반짝인다. 부스 담당: "손전등 몇 번 만에 다 찾았네요. 다음 체험 아이들한테 시범 좀 보여 줘요." 별 ${z.end.stars}개, 수고비 ${z.end.pay.toLocaleString()}원.`, `Lifting the cover, a marble gleams at every guess. Booth lead: "Found them all in just a few flashes. Show the next group how it's done." ${z.end.stars} stars, ${z.end.pay.toLocaleString()} won.`) : L(`맞혔다. 비춘 구멍 ${z.probes}개. 다음 상자로.`, `Got it with ${z.probes} flashes. On to the next box.`);
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const P = c.ps[c.i];
        parts.push(el("p", "letter", L(`상자 ${c.i + 1}/2. 구슬 ${P.c}개가 숨어 있어요. 가장자리 구멍을 누르면 손전등을 비춰요. 빛은 구슬 바로 앞에서 막히고(H), 앞 대각에 구슬이 하나면 반대쪽으로 꺾이고, 양쪽 대각에 있으면 되돌아와요(R). 들어가자마자 대각에 구슬이 있어도 R. 나간 구멍은 같은 번호로 짝지어요. 칸을 눌러 구슬 짐작을 놓아요. 비춘 구멍 ${c.fired.length}개(${budget(P)}개 이하면 별), 틀린 확인 ${c.miss}번.`, `Box ${c.i + 1}/2. ${P.c} marbles are hidden. Tap an edge hole to shine the flashlight. Light stops right before a marble (H), bends away from a marble diagonally ahead, and turns back if both diagonals have one (R). A marble diagonal to the entry square also gives R. Entry and exit share a number. Tap squares to place your guesses. Holes lit: ${c.fired.length} (${budget(P)} or fewer for a star). Wrong checks: ${c.miss}.`)));
        parts.push(board(c));
        const r2 = el("div", "row");
        const cb = btn(L("✅ 덮개 열어 보기", "✅ Lift the cover"), () => { const z = check(); if (z?.done) note = doneMsg(z); else if (z?.short) note = L(`구슬 짐작이 아직 ${z.left}개 모자라요.`, `You still need ${z.left} more guesses.`); else if (z) note = L("덮개를 들춰 보니 짐작과 다르다. 부스 담당: \"짐작한 자리로 빛을 따라가 봐요. 결과가 하나라도 다르면 틀린 거예요.\"", "Peeking under the cover, the guess is off. Booth lead: \"Trace each beam through your guess. If any result differs, something's wrong.\""); open(); }); cb.dataset.go = "check"; r2.append(cb);
        const rs = btn(L("🔄 짐작 지우기", "🔄 Clear guesses"), () => { reset(); open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (c.friend && c.hinted !== c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); if (z) note = L(`${nm(c.friend)}: 구슬 하나는 내가 찾았어. "R이 바로 나오는 구멍은 입구 양옆 칸을 봐. 막힘은 그 줄 어딘가에 구슬이 있다는 뜻이고."`, `${nm(c.friend)}: I found one marble. "An instant R means a marble beside the entry square. An H means one sits somewhere down that line."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개, 번 돈 ${S.earned.toLocaleString()}원`, `${S.n} weeks, ${S.stars} stars, ${S.earned.toLocaleString()} won earned`)));
      if (!isDay()) { parts.push(el("p", null, L("화요일 15~18시, 갈릴레이관 기숙사 과학 놀이 부스에서 숨은 구슬 상자를 시범 보일 사람을 구해요.", "Tuesdays 15:00-18:00, the W3 dorm science booth hires someone to demo the hidden marble box."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 시범은 끝났어요. 아이들이 손전등을 들고 줄을 서 있다.", "This week's demos are done. Kids line up with flashlights."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("과학 놀이 부스는 15~18시예요.", "The science booth runs 15:00-18:00."))); return frame(parts); }
      parts.push(el("p", null, L("부스 담당: \"덮개 씌운 상자에 구슬을 숨겨 뒀어요. 구멍으로 손전등을 비추면 빛이 구슬 옆에서 꺾이거나 막혀요. 되도록 적게 비추고 자리를 다 맞혀 봐요.\"", "Booth lead: \"There are marbles hidden under the cover. Shine a flashlight through the holes and the light bends or stops near them. Find them all with as few flashes as you can.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("🧿 상자 받기", "🧿 Take the box"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.d !== CODE || !isDay()) return;
      const card = document.getElementById("card"), rw = card?.querySelector(".row"); if (!rw || card.hidden) return;
      card.querySelector("#lightbox-card")?.remove();
      const box = el("div", "fact"); box.id = "lightbox-card";
      const b = btn(L("🧿 과학 놀이 부스 알바", "🧿 Science booth shift"), () => { K.closeCard?.(); open(); }); b.style.color = ""; box.append(b); rw.before(box);
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🧿", color: "#1d4ed8", t: L("숨은 구슬 찾는 중", "Finding hidden marbles"), m: L(`상자 ${S.cur.i + 1}/2`, `Box ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 18) return null;
      return { ic: "🧿", color: "#1d4ed8", t: L("과학 놀이 부스 알바", "Science booth shift"), m: L("화 15~18시, 갈릴레이관(W3)", "Tue 15:00-18:00, W3"), go: open, later: h() < 13 };
    });
    K.lightBox = { open, start, fire, tap, check, reset, hint, cur, port, shoot, outs, twins, make, get state() { return S; } };
  });
})();
