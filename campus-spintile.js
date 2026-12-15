/* campus-spintile.js: ☯️ 디자인센터(N25-1) 반 바퀴 대칭 타일 무늬 알바. 월요일 15~18시, 주마다 한 번, 건물 카드.
   - 바닥 칸에 무늬 점이 찍혀 있다. 칸을 점마다 한 조각씩 나눠 칠한다. 조각은 제 점을 가운데 두고 반 바퀴 돌려도 같은 모양이어야 하고, 이어져 있어야 한다(텐타이 쇼 퍼즐, Galaxies).
   - 판 둘(5x5, 6x6). 답이 하나뿐이고 네모가 아닌 조각이 둘(6x6은 셋) 넘는 판만 낸다.
   - 점을 눌러 붓 색을 고르고 칸을 누르면 그 칸과 점 둘레 맞은편 칸이 함께 칠해진다. 같은 색 칸을 다시 누르면 지운다. 한 번까지 틀리면 판마다 별 하나.
   - 친구(우정 1단계)와 오면 판마다 한 번 조각 하나를 칠해 준다.
   수고비 12000 + 별마다 3000, 우정 +2(별 둘 +3).
   이벤트 spinTile {stars, friend, first, pay}
   API: KRPG.spinTile = {open(), start(friend), pick(k), paint(p), check(), reset(), hint(), cur(), mirror, core, valid, solve, make, state}
   저장 "kaist.spintile.v1"  끄기 ?spintile=0, 시험 ?spintileany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]spintile=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.spintile.v1", ANY = /[?&]spintileany=1\b/.test(location.search), CODE = "N25-1";
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const nbr = (n, p) => { const x = p % n, y = (p / n) | 0, o = []; if (x > 0) o.push(p - 1); if (x < n - 1) o.push(p + 1); if (y > 0) o.push(p - n); if (y < n - 1) o.push(p + n); return o; };
  const COL = ["#f87171", "#fb923c", "#facc15", "#a3e635", "#34d399", "#22d3ee", "#60a5fa", "#a78bfa", "#f472b6", "#fda4af", "#d6d3d1", "#fde68a", "#99f6e4", "#c4b5fd"];
  // 무늬 점 C=[a,b]는 두 배 좌표(칸 (x,y)의 가운데 = (2x+1, 2y+1)). 칸 p를 점 둘레로 반 바퀴 돌린 칸
  const mirror = (n, C, p) => { const x = C[0] - (p % n) - 1, y = C[1] - ((p / n) | 0) - 1; return x >= 0 && y >= 0 && x < n && y < n ? y * n + x : -1; };
  // 점에 닿은 칸들(꼭 그 조각)
  const core = (n, C) => { const xs = C[0] % 2 ? [(C[0] - 1) / 2] : [C[0] / 2 - 1, C[0] / 2], ys = C[1] % 2 ? [(C[1] - 1) / 2] : [C[1] / 2 - 1, C[1] / 2], o = []; for (const y of ys) for (const x of xs) o.push(y * n + x); return o; };
  function connected(n, own, k) { const cells = []; own.forEach((v, p) => { if (v === k) cells.push(p); }); if (!cells.length) return false; const seen = new Set([cells[0]]), st = [cells[0]]; while (st.length) { const u = st.pop(); for (const t of nbr(n, u)) if (own[t] === k && !seen.has(t)) { seen.add(t); st.push(t); } } return seen.size === cells.length; }
  // own[p] = 조각 번호. 모든 조각이 점 둘레로 반 바퀴 대칭, 이어짐, 점 닿은 칸 포함
  function valid(n, cs, own) {
    if (own.some(v => !(v >= 0 && v < cs.length))) return false;
    for (let k = 0; k < cs.length; k++) { if (core(n, cs[k]).some(p => own[p] !== k)) return false; for (let p = 0; p < n * n; p++) if (own[p] === k && own[mirror(n, cs[k], p)] !== k) return false; if (!connected(n, own, k)) return false; }
    return true;
  }
  function solve(n, cs, lim = 2) {
    const N = n * n, own = new Array(N).fill(-1); let cnt = 0, first = null, steps = 0;
    for (let k = 0; k < cs.length; k++) for (const p of core(n, cs[k])) { if (own[p] >= 0 && own[p] !== k) return { cnt: 0 }; own[p] = k; }
    // 칸에서 점까지 막히지 않고 갈 수 있는지(빈 칸이나 제 조각 칸으로)
    const reach = (k) => { const seen = new Set(), st = core(n, cs[k]).slice(); st.forEach(p => seen.add(p)); while (st.length) { const u = st.pop(); for (const t of nbr(n, u)) if (!seen.has(t) && (own[t] === k || own[t] < 0)) { seen.add(t); st.push(t); } } return seen; };
    const go = () => {
      if (cnt >= lim) return; if (++steps > 200000) { cnt = lim; return; }
      const R = cs.map((_, k) => reach(k));
      let bp = -1, bo = null;
      for (let p = 0; p < N; p++) if (own[p] < 0) { const o = []; for (let k = 0; k < cs.length; k++) { if (!R[k].has(p)) continue; const m = mirror(n, cs[k], p); if (m >= 0 && (own[m] < 0 || own[m] === k) && R[k].has(m)) o.push(k); } if (!o.length) return; if (!bo || o.length < bo.length) { bo = o; bp = p; if (o.length === 1) break; } }
      if (bp < 0) { if (valid(n, cs, own)) { cnt++; if (!first) first = own.slice(); } return; }
      for (const k of bo) { const m = mirror(n, cs[k], bp); own[bp] = k; own[m] = k; go(); own[bp] = -1; own[m] = -1; }
    };
    go(); return { cnt, first, steps };
  }
  function make(seed) {
    let v = mix("gx1" + seed); const R = q => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % q; };
    const one = n => {
      for (let t = 0; t < 3000; t++) {
        const N = n * n, own = new Array(N).fill(-1), cs = [];
        for (let tries = 0; tries < 60; tries++) {
          const C = [1 + R(2 * n - 1), 1 + R(2 * n - 1)], cr = core(n, C); if (cr.some(p => own[p] >= 0)) continue;
          const k = cs.length; cs.push(C); cr.forEach(p => own[p] = k);
          const want = 2 + R(7); let sz = cr.length;
          for (let g = 0; g < 40 && sz < want; g++) { const fr = []; own.forEach((o, p) => { if (o === k) for (const u of nbr(n, p)) if (own[u] < 0) fr.push(u); }); if (!fr.length) break; const c = fr[R(fr.length)], m = mirror(n, C, c); if (m < 0 || own[m] >= 0) continue; own[c] = k; own[m] = k; sz += c === m ? 1 : 2; }
        }
        // 남은 칸은 저마다 한 칸 조각
        own.forEach((o, p) => { if (o < 0) { own[p] = cs.length; cs.push([2 * (p % n) + 1, 2 * ((p / n) | 0) + 1]); } });
        if (cs.filter((C, k) => own.filter(x => x === k).length === 1).length > 2) continue;
        const odd = cs.filter((_, k) => { const ps = []; own.forEach((o, p) => { if (o === k) ps.push(p); }); const xs = ps.map(p => p % n), ys = ps.map(p => (p / n) | 0); return (Math.max(...xs) - Math.min(...xs) + 1) * (Math.max(...ys) - Math.min(...ys) + 1) !== ps.length; }).length;
        if (odd < (n > 5 ? 3 : 2)) continue;
        if (!valid(n, cs, own) || solve(n, cs).cnt !== 1) continue;
        return { n, cs, sol: own };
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
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 16, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const isDay = () => ANY || cal().weekday === 1;
    const isTime = () => ANY || (isDay() && h() >= 15 && h() < 18);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    // 처음 판: 점에 닿은 칸만 칠해 둠
    const fresh = P => { const o = new Array(P.n * P.n).fill(-1); P.cs.forEach((C, k) => core(P.n, C).forEach(p => { o[p] = k; })); return o; };
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const ps = make(wk()); if (!ps) return null;
      S.cur = { ps, i: 0, g: fresh(ps[0]), brush: 0, stars: 0, friend, hinted: -1, miss: 0 };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function pick(k) { const c = S.cur; k = +k; if (!c || !(k >= 0 && k < c.ps[c.i].cs.length)) return null; c.brush = k; save(); return k; }
    const locked = (P, p) => P.cs.some(C => core(P.n, C).includes(p));
    function paint(p) {
      const c = S.cur; p = +p; if (!c) return null; const P = c.ps[c.i], n = P.n; if (!(p >= 0 && p < n * n) || locked(P, p)) return null;
      const k = c.brush, m = mirror(n, P.cs[k], p);
      if (c.g[p] === k) { c.g[p] = -1; if (m >= 0 && !locked(P, m) && c.g[m] === k) c.g[m] = -1; save(); return { erased: true }; }
      if (m < 0) return { out: true };
      c.g[p] = k; if (!locked(P, m)) c.g[m] = k; save(); return { painted: [p, m] };
    }
    function check() {
      const c = S.cur; if (!c) return null; const P = c.ps[c.i];
      if (c.g.some(x => x < 0)) return { blank: true };
      if (!valid(P.n, P.cs, c.g)) { c.miss++; save(); return { wrong: true, miss: c.miss }; }
      const sc = c.miss <= 1 ? 1 : 0, res = { done: true, miss: c.miss, star: sc };
      c.stars += sc; c.i++; c.miss = 0;
      if (c.i < 2) { c.g = fresh(c.ps[c.i]); c.brush = 0; save(); return res; }
      const stars = c.stars, pay = 12000 + 3000 * stars;
      S.cur = null; S.n++; S.stars += stars; S.earned += pay; S.last = { day: d(), stars, friend: c.friend, pay }; save();
      K.wallet?.earn?.(pay, L("대칭 타일 알바", "Symmetric tile shift"));
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "spinTile");
      K.rpg?.addXP?.(20 + stars * 12, L("대칭 타일 무늬", "Symmetric tile pattern"));
      K.emit("spinTile", { stars, friend: c.friend, first: S.n === 1, pay });
      return { ...res, end: { stars, pay } };
    }
    function reset() { const c = S.cur; if (!c) return false; c.g = fresh(c.ps[c.i]); save(); return true; }
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted === c.i) return null; const P = c.ps[c.i];
      let best = -1, bo = 0; P.cs.forEach((_, k) => { let o = 0; P.sol.forEach((v, p) => { if ((v === k) !== (c.g[p] === k)) o++; }); if (o > bo) { bo = o; best = k; } });
      if (best < 0) return null;
      P.sol.forEach((v, p) => { if (v === best) c.g[p] = best; else if (c.g[p] === best) c.g[p] = -1; });
      c.hinted = c.i; save(); return { size: P.sol.filter(v => v === best).length };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "spintile"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("☯️ 디자인센터 타일 작업실", "☯️ Design center tile studio")), ...parts); if (!dialog.open) dialog.showModal();
    }
    function board(c) {
      const P = c.ps[c.i], n = P.n, Z = n === 5 ? 56 : 48, W = Z * n + 12, NS = "http://www.w3.org/2000/svg", sv = document.createElementNS(NS, "svg");
      sv.setAttribute("viewBox", `0 0 ${W} ${W}`); sv.setAttribute("width", W); sv.setAttribute("height", W); sv.style.cssText = "display:block;margin:6px auto;background:#1c1917;border-radius:10px";
      const add = (t, a, par) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); (par || sv).append(e); return e; };
      for (let p = 0; p < n * n; p++) {
        const x = p % n, y = (p / n) | 0, v = c.g[p], g = add("g", { "data-cell": p, style: "cursor:pointer" }); g.addEventListener("click", () => { const z = paint(p); if (z?.out) note = L("그 칸은 점 둘레 맞은편이 판 밖이라 이 색으로 못 칠해요.", "That square's mirror around the dot falls off the board, so it can't take this color."); open(); });
        add("rect", { x: 6 + x * Z + 1, y: 6 + y * Z + 1, width: Z - 2, height: Z - 2, rx: 4, fill: v >= 0 ? COL[v % COL.length] : "#57534e" }, g);
      }
      P.cs.forEach((C, k) => {
        const g = add("g", { "data-dot": k, style: "cursor:pointer" }); g.addEventListener("click", () => { pick(k); open(); });
        add("circle", { cx: 6 + C[0] * Z / 2, cy: 6 + C[1] * Z / 2, r: c.brush === k ? 11 : 8, fill: "#fafaf9", stroke: c.brush === k ? "#0f172a" : COL[k % COL.length], "stroke-width": c.brush === k ? 4 : 3 }, g);
      });
      return sv;
    }
    const doneMsg = z => z.end ? L(`마지막 조각까지 칠하자 무늬마다 돌려 봐도 똑같은 바닥 타일 도안이 나온다. 디자이너: "이대로 굽기만 하면 되겠네요." 별 ${z.end.stars}개, 수고비 ${z.end.pay.toLocaleString()}원.`, `With the last piece colored, every motif in the floor tile design looks the same when turned. Designer: "Ready for the kiln as is." ${z.end.stars} stars, ${z.end.pay.toLocaleString()} won.`) : L("이 도안은 통과. 큰 도안으로.", "This design passes. On to the bigger one.");
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const P = c.ps[c.i];
        parts.push(el("p", "letter", L(`도안 ${c.i + 1}/2. 흰 점마다 조각 하나. 조각은 제 점을 가운데 두고 반 바퀴 돌려도 같은 모양이고 이어져 있어야 해요. 점을 눌러 색을 고르고 칸을 누르면 맞은편 칸까지 함께 칠해져요. 같은 색을 다시 누르면 지워요. 틀린 확인 ${c.miss}번.`, `Design ${c.i + 1}/2. One piece per white dot. Each piece must look the same turned halfway around its dot, and stay connected. Tap a dot to pick its color, then tap squares; the mirror square gets painted too. Tap the same color again to erase. Wrong checks: ${c.miss}.`)));
        parts.push(board(c));
        const r2 = el("div", "row");
        const cb = btn(L("✅ 돌려 보기", "✅ Spin check"), () => { const z = check(); if (z?.done) note = doneMsg(z); else if (z?.blank) note = L("아직 안 칠한 칸이 있어요.", "Some squares are still unpainted."); else if (z) note = L("도안을 반 바퀴 돌려 보니 어딘가 모양이 어긋나거나 조각이 끊겼다. 디자이너: \"점 둘레를 다시 봐요.\"", "Turning the design halfway, some piece doesn't match or is split. Designer: \"Look around the dots again.\""); open(); }); cb.dataset.go = "check"; r2.append(cb);
        const rs = btn(L("🔄 처음부터", "🔄 Restart"), () => { reset(); open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (c.friend && c.hinted !== c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); if (z) note = L(`${nm(c.friend)}: ${z.size}칸 조각 하나는 내가 칠했어. "구석 칸은 맞은편이 판 안에 있는 점만 가질 수 있어. 구석부터 봐."`, `${nm(c.friend)}: I painted one ${z.size}-square piece. "A corner square can only go to a dot whose mirror stays on the board. Start from the corners."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개, 번 돈 ${S.earned.toLocaleString()}원`, `${S.n} weeks, ${S.stars} stars, ${S.earned.toLocaleString()} won earned`)));
      if (!isDay()) { parts.push(el("p", null, L("월요일 15~18시, 디자인센터 타일 작업실에서 대칭 무늬 도안 칠할 알바를 구해요.", "Mondays 15:00-18:00, the design center tile studio hires help coloring symmetric patterns."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 도안은 다 칠했어요. 가마 앞에 타일이 줄지어 있다.", "This week's designs are done. Tiles line up in front of the kiln."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("도안 작업은 15~18시예요.", "Design work runs 15:00-18:00."))); return frame(parts); }
      parts.push(el("p", null, L("디자이너: \"바닥 타일 무늬예요. 흰 점마다 조각 하나인데, 점을 가운데 두고 반 바퀴 돌려도 같아야 해요. 그래야 어느 쪽에서 걸어와도 무늬가 똑같아 보여요.\"", "Designer: \"It's a floor tile pattern. One piece per white dot, and each must look the same turned halfway around its dot. That way it reads the same from any direction.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("☯️ 도안 받기", "☯️ Take the design"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.d !== CODE || !isDay()) return;
      const card = document.getElementById("card"), rw = card?.querySelector(".row"); if (!rw || card.hidden) return;
      card.querySelector("#spintile-card")?.remove();
      const box = el("div", "fact"); box.id = "spintile-card";
      const b = btn(L("☯️ 대칭 타일 알바", "☯️ Symmetric tile shift"), () => { K.closeCard?.(); open(); }); b.style.color = ""; box.append(b); rw.before(box);
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "☯️", color: "#57534e", t: L("대칭 타일 칠하는 중", "Coloring tile patterns"), m: L(`도안 ${S.cur.i + 1}/2`, `Design ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 18) return null;
      return { ic: "☯️", color: "#57534e", t: L("대칭 타일 알바", "Symmetric tile shift"), m: L("월 15~18시, 디자인센터(N25-1)", "Mon 15:00-18:00, N25-1"), go: open, later: h() < 13 };
    });
    K.spinTile = { open, start, pick, paint, check, reset, hint, cur, mirror, core, valid, solve, make, get state() { return S; } };
  });
})();
