/* campus-lightstrand.js: 🎇 도안 관저 호수공원 겨울 전구 줄 잇기 봉사. 목요일 16~19시, 주마다 한 번, 도안 관저 300m 안.
   - 산책로 격자에 같은 색 전구 소켓이 둘씩 있다. 같은 색끼리 전구 줄로 잇되 줄끼리 겹치거나 엇갈리면 안 되고, 모든 칸이 빛나야 한다(넘버링크).
   - 판 둘(5x5 색 4~6, 6x6 색 5~7). 격자를 무작위 길로 나눠 만들어 답이 꼭 있다(다른 답도 인정).
   - 소켓을 누르면 그 색 줄을 새로 시작하고, 옆 칸을 차례로 누르면 늘어난다. 마지막 칸을 다시 누르면 한 칸 되돌린다.
   - 점검에서 한 번까지 틀리면 판마다 별 하나. 친구(우정 1단계)와 오면 판마다 한 번 한 색 줄을 통째로 이어 준다(why lightStrand, 우정 +2, 별 둘 +3). 봉사 2시간.
   이벤트 lightStrand {stars, friend, first}
   API: KRPG.lightStrand = {open(), start(friend), tap(cell), check(), reset(), hint(), cur(), judge, make, state}
   저장 "kaist.lightstrand.v1"  끄기 ?lightstrand=0, 시험 ?lightstrandany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]lightstrand=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.lightstrand.v1", ANY = /[?&]lightstrandany=1\b/.test(location.search), PLACE = "doan-gwanjeo";
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const COL = ["#ef4444", "#22c55e", "#3b82f6", "#eab308", "#a855f7", "#f97316", "#06b6d4"];
  const NAMES = [["빨강", "red"], ["초록", "green"], ["파랑", "blue"], ["노랑", "yellow"], ["보라", "purple"], ["주황", "orange"], ["하늘", "cyan"]];
  const adj = (n, a, b) => (Math.abs(a - b) === 1 && ((a / n) | 0) === ((b / n) | 0)) || Math.abs(a - b) === n;

  // P: {n, ends: [[a, b]] 색마다 소켓 둘, sol: [[칸...]]}, 줄 paths: 색마다 소켓에서 시작한 칸 목록
  function judge(P, paths) {
    const n = P.n, seen = new Array(n * n).fill(-1); let open = 0;
    paths.forEach((p, k) => {
      p.forEach(x => { if (seen[x] < 0) seen[x] = k; });
      const [a, b] = P.ends[k], ok = p.length >= 2 && ((p[0] === a && p[p.length - 1] === b) || (p[0] === b && p[p.length - 1] === a));
      if (!ok) open++;
    });
    const dark = seen.filter(x => x < 0).length;
    return { open, dark, ok: !open && !dark };
  }
  function make(seed) {
    let v = mix("ls" + seed); const R = q => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % q; };
    const nb = (n, a) => [a - n, a + n, a % n ? a - 1 : -1, a % n < n - 1 ? a + 1 : -1].filter(b => b >= 0 && b < n * n);
    const one = (n, kmin, kmax) => {
      for (let t = 0; t < 6000; t++) {
        const own = new Array(n * n).fill(-1), paths = [];
        const order = Array.from({ length: n * n }, (_, i) => i); for (let i = order.length - 1; i > 0; i--) { const j = R(i + 1); [order[i], order[j]] = [order[j], order[i]]; }
        let bad = false;
        for (const s of order) {
          if (own[s] >= 0) continue;
          const p = [s]; own[s] = paths.length; const want = 3 + R(2 * n);
          // 양쪽 끝으로 늘린다
          for (let g = 0; g < 2; g++) {
            while (p.length < want) {
              const e = g ? p[p.length - 1] : p[0], fr = nb(n, e).filter(b => own[b] < 0 && nb(n, b).filter(x => own[x] === paths.length).length === 1);
              if (!fr.length) break; const b = fr[R(fr.length)]; own[b] = paths.length; if (g) p.push(b); else p.unshift(b);
            }
          }
          if (p.length < 3) { bad = true; break; }
          paths.push(p);
        }
        if (bad || paths.length < kmin || paths.length > kmax) continue;
        return { n, ends: paths.map(p => [p[0], p[p.length - 1]]), sol: paths };
      }
      return null;
    };
    const a = one(5, 4, 6), b = one(6, 5, 7);
    return a && b ? [a, b] : null;
  }

  let S = { week: null, n: 0, stars: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 17, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const isDay = () => ANY || cal().weekday === 4;
    const isTime = () => ANY || (isDay() && h() >= 16 && h() < 19);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    const blank = P => P.ends.map(() => []);
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime() || !near()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const ps = make(wk()); if (!ps) return null;
      S.cur = { ps, i: 0, paths: blank(ps[0]), act: -1, stars: 0, friend, hinted: -1, miss: 0 };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    const socketOf = (P, x) => P.ends.findIndex(e => e.includes(x));
    const ownerOf = (paths, x) => paths.findIndex(p => p.includes(x));
    function tap(x) {
      const c = S.cur; x = +x; if (!c) return null; const P = c.ps[c.i], s = socketOf(P, x);
      if (s >= 0) {
        const p = c.paths[s], last = p[p.length - 1];
        if (c.act === s && p.length > 1 && last === x) { p.pop(); save(); return "back"; }
        if (c.act === s && p.length && p[0] !== x && !p.includes(x) && adj(P.n, last, x)) { const o = ownerOf(c.paths, x); if (o >= 0 && o !== s) return "busy"; p.push(x); save(); return "end"; }
        c.paths[s] = [x]; c.act = s; save(); return "start";
      }
      const k = c.act; if (k < 0) return "pick";
      const p = c.paths[k], last = p[p.length - 1];
      if (x === last && p.length > 1) { p.pop(); save(); return "back"; }
      if (!p.length || !adj(P.n, last, x) || p.includes(x)) return "no";
      if (p.length > 1 && socketOf(P, last) === k) return "no";
      const o = ownerOf(c.paths, x); if (o >= 0 && o !== k) return "busy";
      p.push(x); save(); return "go";
    }
    function check() {
      const c = S.cur; if (!c) return null; const P = c.ps[c.i], z = judge(P, c.paths);
      if (!z.ok) { c.miss++; save(); return { ...z, miss: c.miss }; }
      const st = c.miss <= 1 ? 1 : 0, res = { done: true, miss: c.miss, star: st };
      c.stars += st; c.i++; c.miss = 0; c.act = -1;
      if (c.i < 2) { c.paths = blank(c.ps[c.i]); save(); return res; }
      const stars = c.stars;
      S.cur = null; S.n++; S.stars += stars; S.last = { day: d(), stars, friend: c.friend }; save();
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "lightStrand");
      K.rpg?.addXP?.(25 + stars * 12, L("호수공원 전구 줄 봉사", "Lake park light strand volunteering"));
      K.emit("lightStrand", { stars, friend: c.friend, first: S.n === 1 });
      return { ...res, end: { stars } };
    }
    function reset() { const c = S.cur; if (!c) return false; c.paths = blank(c.ps[c.i]); c.act = -1; save(); return true; }
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted === c.i) return null; const P = c.ps[c.i];
      const k = P.sol.findIndex((s, j) => JSON.stringify(s) !== JSON.stringify(c.paths[j]) && JSON.stringify(s.slice().reverse()) !== JSON.stringify(c.paths[j])); if (k < 0) return null;
      const s = P.sol[k];
      c.paths = c.paths.map((p, j) => j === k ? s.slice() : (p.some(x => s.includes(x)) ? [] : p));
      c.act = -1; c.hinted = c.i; save(); return { k };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "lightstrand"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🎇 호수공원 전구 줄 잇기", "🎇 Lake park light strands")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const doneMsg = z => z.end ? L(`스위치를 올리자 산책로가 한꺼번에 빛난다. 지나가던 아이가 "우와" 하고 멈춰 선다. 별 ${z.end.stars}개, 봉사 2시간.`, `You flip the switch and the whole path lights up at once. A passing kid stops: "Whoa." ${z.end.stars} stars, 2 volunteer hours.`) : L("이 구역은 다 켜졌어요. 다음 구역.", "This section is lit. Next one.");
    const why = z => L(`덜 이은 색 ${z.open}개, 불 꺼진 칸 ${z.dark}개예요.`, `${z.open} colors unfinished, ${z.dark} dark cells.`);
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const P = c.ps[c.i], n = P.n, G = 46, W = n * G, xy = x => [(x % n) * G + G / 2, ((x / n) | 0) * G + G / 2], z = judge(P, c.paths);
        parts.push(el("p", "letter", L(`구역 ${c.i + 1}/2. 같은 색 소켓끼리 전구 줄로 이어요. 소켓을 누르면 그 색을 새로 시작하고, 옆 칸을 차례로 누르면 늘어나요. 마지막 칸을 다시 누르면 되돌려요. 줄끼리 겹치면 안 되고 모든 칸이 빛나야 해요. 불 꺼진 칸 ${z.dark}개, 틀린 점검 ${c.miss}번.`, `Section ${c.i + 1}/2. Join each pair of same-colored sockets with a strand. Tap a socket to start that color, then tap neighboring cells to extend. Tap the last cell again to step back. Strands can't overlap and every cell must glow. Dark cells: ${z.dark}, wrong checks: ${c.miss}.`)));
        const box = el("div"); box.style.cssText = `position:relative;width:${W}px;height:${W}px;margin:6px auto;background:#0b1220;border-radius:6px`;
        let svg = `<svg width="${W}" height="${W}" style="position:absolute;left:0;top:0;pointer-events:none">`;
        c.paths.forEach((p, k) => { if (p.length > 1) svg += `<polyline points="${p.map(x => xy(x).join(",")).join(" ")}" fill="none" stroke="${COL[k]}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round" opacity=".85"/>`; });
        box.innerHTML = svg + "</svg>";
        for (let x = 0; x < n * n; x++) {
          const s = socketOf(P, x), o = ownerOf(c.paths, x), b = el("button", null, s >= 0 ? "●" : o >= 0 ? "✦" : ""); b.type = "button"; b.dataset.cell = x;
          b.style.cssText = `position:absolute;left:${(x % n) * G + 2}px;top:${((x / n) | 0) * G + 2}px;width:${G - 4}px;height:${G - 4}px;padding:0;border-radius:6px;font-size:${s >= 0 ? 24 : 12}px;color:${s >= 0 ? COL[s] : o >= 0 ? "#fef9c3" : "#334155"};background:${s >= 0 && c.act === s ? "rgba(255,255,255,.18)" : "transparent"};border:1px solid #1e293b`;
          b.onclick = () => { const r = tap(x); if (r === "busy") note = L("다른 색 줄이 지나가는 칸이에요.", "Another strand runs through there."); else if (r === "pick") note = L("먼저 소켓(●)을 눌러 색을 골라요.", "Tap a socket (●) first to pick a color."); open(); };
          box.append(b);
        }
        parts.push(box);
        const r2 = el("div", "row");
        const cb = btn(L("✅ 점검", "✅ Check"), () => { const q = check(); if (q?.done) note = doneMsg(q); else if (q) note = why(q); open(); }); cb.dataset.go = "check"; r2.append(cb);
        const rs = btn(L("🔄 다 풀기", "🔄 Clear"), () => { reset(); open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (c.friend && c.hinted !== c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const q = hint(); if (q) note = L(`${nm(c.friend)}: ${NAMES[q.k][0]} 줄 통째로 잇기. "가장자리에 붙은 소켓부터 벽을 따라 돌려 봐. 가운데는 남는 칸이 알아서 정해 줘."`, `${nm(c.friend)}: the whole ${NAMES[q.k][1]} strand laid. "Start from sockets on the edge and run along the wall. The leftover cells decide the middle for you."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개`, `${S.n} weeks, ${S.stars} stars`)));
      if (!isDay()) { parts.push(el("p", null, L("목요일 16~19시, 도안 호수공원 겨울 전구 줄을 이을 봉사자를 찾아요.", "Thursdays 16:00-19:00, Doan Lake Park needs helpers to string its winter lights."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 전구는 다 이었어요. 호수에 불빛이 비친다.", "This week's lights are strung. They shimmer on the lake."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("전구 봉사는 16~19시예요.", "Light stringing runs 16:00-19:00."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L("도안, 관저 동네로 가요.", "Head to Doan and Gwanjeo."))); return frame(parts); }
      parts.push(el("p", null, L("공원 관리 주무관: \"같은 색 소켓끼리 줄을 이어야 불이 들어와. 줄끼리 엉키면 합선이고, 어두운 칸이 남으면 민원 들어와. 해 지기 전에 부탁해.\"", "Park officer: \"Lights only work if each pair of same-colored sockets is joined. Tangled strands short out, and any dark patch means complaints. Please finish before sunset.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("🎇 전구 줄 받기", "🎇 Take the light strands"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🎇", color: "#fde047", t: L("전구 줄 잇는 중", "Stringing lights"), m: L(`구역 ${S.cur.i + 1}/2`, `Section ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 19) return null;
      return { ic: "🎇", color: "#fde047", t: L("호수공원 전구 줄 봉사", "Lake park light strand volunteering"), m: L("목 16~19시, 도안 관저", "Thu 16:00-19:00, Doan-Gwanjeo"), go: open, later: h() < 14 };
    });
    K.lightStrand = { open, start, tap, check, reset, hint, cur, judge, make, get state() { return S; } };
  });
})();
