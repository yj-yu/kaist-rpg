/* campus-fibernet.js: 🧵 중앙기계실(E12) 캠퍼스 광케이블 잇기 보조. 목요일 9~12시, 건물 카드에서 주마다 한 번.
   - 새 실험동들을 광케이블로 잇는다. 땅 파는 길 후보마다 비용(거리, 찻길 밑은 두 배)이 있다. 길을 눌러 케이블을 깔고 빼며, 모든 건물이 기계실과 이어지면 완료할 수 있다.
   - 판 둘(건물 7, 8). 깐 길 비용 합이 가장 작으면(크러스컬 최소 신장 나무) 판마다 별 하나(최대 둘).
   - 판은 "건물마다 기계실까지 가장 짧은 길로 따로 잇기"와 "막 이은 건물에서 가장 가까운 곳으로 잇기" 둘 다 손해인 것만 낸다.
   - 친구(우정 1단계)와 오면 판마다 한 번 꼭 깔아야 할 길 하나를 깔아 준다(why fiberNet, 우정 +2, 별 둘 +3). 수고비 14000 + 별마다 2500.
   이벤트 fiberNet {stars, friend, first, pay}
   API: KRPG.fiberNet = {open(), start(friend), lay(e), finish(), hint(), cur(), mst, star, chain, connected, make, state}
   저장 "kaist.fibernet.v1"  끄기 ?fibernet=0, 시험 ?fibernetany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]fibernet=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.fibernet.v1", ANY = /[?&]fibernetany=1\b/.test(location.search), CODE = "E12";
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const NS = "http://www.w3.org/2000/svg", sv = (tg, a) => { const n = document.createElementNS(NS, tg); for (const k in a) n.setAttribute(k, a[k]); return n; };
  // G = {pts, edges:[[a,b,w,road]]}. on = 깐 길 번호 목록
  function connected(G, on) {
    const N = G.pts.length, par = G.pts.map((_, i) => i), f = x => par[x] === x ? x : (par[x] = f(par[x]));
    for (const i of on) { const [a, b] = G.edges[i]; par[f(a)] = f(b); }
    return G.pts.every((_, i) => f(i) === f(0));
  }
  function mst(G) {
    const par = G.pts.map((_, i) => i), f = x => par[x] === x ? x : (par[x] = f(par[x])), set = []; let w = 0;
    G.edges.map((e, i) => [e[2], i]).sort((x, y) => x[0] - y[0]).forEach(([c, i]) => { const [a, b] = G.edges[i]; if (f(a) !== f(b)) { par[f(a)] = f(b); set.push(i); w += c; } });
    return { w, set };
  }
  // 건물마다 기계실(0)까지 가장 짧은 길을 따로 이은 합집합 비용
  function star(G) {
    const N = G.pts.length, dist = Array(N).fill(Infinity), via = Array(N).fill(-1), done = Array(N).fill(false); dist[0] = 0;
    for (let k = 0; k < N; k++) { let u = -1; for (let i = 0; i < N; i++) if (!done[i] && (u < 0 || dist[i] < dist[u])) u = i; done[u] = true; G.edges.forEach(([a, b, w], i) => { const v = a === u ? b : b === u ? a : -1; if (v >= 0 && dist[u] + w < dist[v]) { dist[v] = dist[u] + w; via[v] = i; } }); }
    return via.reduce((t, i) => t + (i >= 0 ? G.edges[i][2] : 0), 0);
  }
  // 막 이은 건물에서 가장 가까운 안 이은 건물로(없으면 이은 것 아무 데서나 가장 싼 길)
  function chain(G) {
    const inT = new Set([0]); let last = 0, w = 0;
    while (inT.size < G.pts.length) {
      let best = null;
      for (const pref of [true, false]) {
        G.edges.forEach(([a, b, c]) => { const ok = (inT.has(a) && !inT.has(b)) || (inT.has(b) && !inT.has(a)); if (!ok) return; if (pref && a !== last && b !== last) return; if (!best || c < best[2]) best = [a, b, c]; });
        if (best) break;
      }
      if (!best) return Infinity;
      const nw = inT.has(best[0]) ? best[1] : best[0]; inT.add(nw); last = nw; w += best[2];
    }
    return w;
  }
  function make(seed) {
    let v = mix("fn" + seed); const R = m => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % m; };
    const out = [];
    for (let k = 0; k < 2; k++) {
      for (let t = 0; t < 400; t++) {
        const n = 7 + k, cells = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]; for (let i = 11; i > 0; i--) { const j = R(i + 1); [cells[i], cells[j]] = [cells[j], cells[i]]; }
        const pick = cells.slice(0, n), pts = pick.map(c => [50 + (c % 4) * 80 + R(24) - 12, 50 + ((c / 4) | 0) * 100 + R(24) - 12]);
        const edges = [];
        for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) {
          const dd = Math.hypot(pts[a][0] - pts[b][0], pts[a][1] - pts[b][1]); if (dd > 150) continue;
          const road = R(4) === 0; edges.push([a, b, Math.round(dd / 10) * (road ? 20 : 10), road]);
        }
        // 엇갈리는 길은 하나만 남긴다
        const cross = (p, q) => { const [a, b] = p, [c, d] = q; if (a === c || a === d || b === c || b === d) return false; const P = pts, o = (x, y, z) => Math.sign((P[y][0] - P[x][0]) * (P[z][1] - P[x][1]) - (P[y][1] - P[x][1]) * (P[z][0] - P[x][0])); return o(a, b, c) !== o(a, b, d) && o(c, d, a) !== o(c, d, b); };
        const keep = []; edges.sort((x, y) => x[2] - y[2]).forEach(e => { if (!keep.some(q => cross(e, q))) keep.push(e); });
        const G = { pts, edges: keep };
        if (keep.length < n + 2 || !connected(G, keep.map((_, i) => i))) continue;
        const m = mst(G).w; if (star(G) <= m || chain(G) <= m) continue;
        out.push({ ...G, best: m }); break;
      }
    }
    return out.length === 2 ? out : null;
  }
  let S = { week: null, n: 0, stars: 0, earned: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 10, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const jo = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 0xac00; return w + (c >= 0 && c < 11172 && !(c % 28) ? b : a); };
    const isDay = () => ANY || cal().weekday === 4;
    const isTime = () => ANY || (isDay() && h() >= 9 && h() < 12);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const ps = make(wk()); if (!ps) return null;
      S.cur = { ps, i: 0, on: [], stars: 0, friend, hinted: -1 };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    const costOf = c => c.on.reduce((t, i) => t + c.ps[c.i].edges[i][2], 0);
    function lay(e) { const c = S.cur; e = +e; if (!c || !c.ps[c.i].edges[e]) return null; c.on = c.on.includes(e) ? c.on.filter(x => x !== e) : [...c.on, e]; save(); return { on: c.on.slice(), cost: costOf(c) }; }
    function finish() {
      const c = S.cur; if (!c) return null; const G = c.ps[c.i]; if (!connected(G, c.on)) return { open: true };
      const w = costOf(c), st = w <= G.best ? 1 : 0, res = { done: true, w, best: G.best, star: st };
      c.stars += st; c.i++; c.on = [];
      if (c.i < 2) { save(); return res; }
      const stars = c.stars, pay = 14000 + 2500 * stars;
      S.cur = null; S.n++; S.stars += stars; S.earned += pay; S.last = { day: d(), stars, friend: c.friend, pay }; save();
      K.wallet?.earn?.(pay, L("광케이블 설계 보조", "Fiber layout helper"));
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "fiberNet");
      K.rpg?.addXP?.(20 + stars * 12, L("광케이블 잇기", "Fiber network"));
      K.emit("fiberNet", { stars, friend: c.friend, first: S.n === 1, pay });
      return { ...res, end: { stars, pay } };
    }
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted === c.i) return null;
      const e = mst(c.ps[c.i]).set.find(x => !c.on.includes(x)); if (e == null) return null;
      c.hinted = c.i; c.on.push(e); save(); return { e };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "fibernet"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🧵 캠퍼스 광케이블 잇기", "🧵 Campus fiber network")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const lab = i => i === 0 ? L("기계실", "Plant") : String.fromCharCode(64 + i);
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const G = c.ps[c.i], ok = connected(G, c.on);
        parts.push(el("p", "letter", L(`도면 ${c.i + 1}/2. 길을 눌러 케이블을 깔거나 빼요. 모든 건물이 기계실과 이어지면 완료. 찻길 밑(빨간 길)은 비용 두 배. 지금 ${costOf(c)}.`, `Plan ${c.i + 1}/2. Tap a trench to lay or remove cable. Done when every building links to the plant. Under-road trenches (red) cost double. Now: ${costOf(c)}.`)));
        const svg = sv("svg", { viewBox: "0 0 340 330", width: "100%" }); svg.style.cssText = "max-width:340px;display:block;margin:6px auto;background:#0f172a;border-radius:10px";
        G.edges.forEach(([a, b, w, road], i) => {
          const on = c.on.includes(i), [x1, y1] = G.pts[a], [x2, y2] = G.pts[b], g = sv("g", { "data-edge": i, style: "cursor:pointer" });
          g.append(sv("line", { x1, y1, x2, y2, stroke: "transparent", "stroke-width": 18 }));
          g.append(sv("line", { x1, y1, x2, y2, stroke: on ? "#22d3ee" : road ? "#f87171" : "#64748b", "stroke-width": on ? 6 : 3, "stroke-dasharray": on ? "" : "5 4" }));
          const t = sv("text", { x: (x1 + x2) / 2 + 3, y: (y1 + y2) / 2 - 3, fill: on ? "#a5f3fc" : "#fde68a", "font-size": 11 }); t.textContent = w; g.append(t);
          g.addEventListener("click", () => { lay(i); open(); });
          svg.append(g);
        });
        G.pts.forEach(([x, y], i) => {
          svg.append(sv("rect", { x: x - 15, y: y - 13, width: 30, height: 26, rx: 5, fill: i === 0 ? "#f59e0b" : "#334155", stroke: "#e2e8f0", "stroke-width": 1.5 }));
          const t = sv("text", { x, y: y + 4, fill: "#fff", "font-size": i === 0 ? 9 : 13, "text-anchor": "middle" }); t.textContent = lab(i); svg.append(t);
        });
        parts.push(svg);
        const r2 = el("div", "row");
        const fb = btn(L("✅ 도면 완료", "✅ Finish plan"), () => { const z = finish(); if (z?.open) note = L("아직 이어지지 않은 건물이 있어요.", "Some buildings aren't connected yet."); else if (z) note = z.end ? L(`비용 ${z.w}(가장 적게 ${z.best}). 시설팀장님이 도면에 결재 도장을 찍는다. 별 ${z.end.stars}개, 수고비 ${z.end.pay.toLocaleString()}원.`, `Cost ${z.w} (lowest ${z.best}). The facilities chief stamps the plan. ${z.end.stars} stars, ${z.end.pay.toLocaleString()} won.`) : L(`비용 ${z.w}(가장 적게 ${z.best}). 다음 도면.`, `Cost ${z.w} (lowest ${z.best}). Next plan.`); open(); });
        fb.dataset.go = "finish"; if (!ok) fb.style.opacity = "0.6"; r2.append(fb);
        if (c.friend && c.hinted !== c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); if (z) { const [a, b] = G.edges[z.e]; note = L(`${jo(nm(c.friend), "이", "가")} ${lab(a)}${a === 0 ? "과" : "와"} ${lab(b)} 사이에 케이블을 깔았어요. "다 기계실로 따로 끌 필요 없어. 가까운 건물끼리 이으면 돼."`, `${nm(c.friend)} lays cable between ${lab(a)} and ${lab(b)}. "No need to run everything back to the plant. Link neighbors."`); } open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개, 번 돈 ${S.earned.toLocaleString()}원`, `${S.n} weeks, ${S.stars} stars, earned ${S.earned.toLocaleString()} won`)));
      if (!isDay()) { parts.push(el("p", null, L("목요일 9~12시, 중앙기계실 시설팀에서 광케이블 도면을 도울 학생을 찾아요.", "Thursdays 09:00-12:00, the facilities team at E12 needs a student to help with fiber layouts."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 도면은 끝났어요. 굴착기가 벌써 땅을 파고 있다.", "This week's plans are done. The excavator is already digging."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("시설팀 일은 9~12시예요.", "Facilities hours are 09:00-12:00."))); return frame(parts); }
      parts.push(el("p", null, L("시설팀장님: \"건물마다 기계실까지 따로 끌면 땅을 두 번 세 번 파게 돼. 모든 건물이 어떻게든 이어지기만 하면 되니까 전체 비용을 가장 적게 짜 봐. 찻길 밑은 막고 파야 해서 두 배야.\"", "Facilities chief: \"Running each building to the plant separately means digging the same ground twice. As long as everything's connected somehow, keep the total cost lowest. Under a road costs double since we have to close it.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("🧵 도면 받기", "🧵 Take the plans"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.d !== CODE || !isDay()) return;
      const card = document.getElementById("card"), rw = card?.querySelector(".row"); if (!rw || card.hidden) return;
      card.querySelector("#fibernet-card")?.remove();
      const box = el("div", "fact"); box.id = "fibernet-card";
      const b = btn(L("🧵 광케이블 도면 돕기", "🧵 Fiber layout"), () => { K.closeCard?.(); open(); }); b.style.color = ""; box.append(b); rw.before(box);
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🧵", color: "#67e8f9", t: L("광케이블 도면 짜는 중", "Laying out fiber"), m: L(`도면 ${S.cur.i + 1}/2`, `Plan ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 12) return null;
      return { ic: "🧵", color: "#67e8f9", t: L("광케이블 설계 보조", "Fiber layout helper"), m: L("목 9~12시, 중앙기계실(E12)", "Thu 09:00-12:00, E12"), go: open, later: h() < 7 };
    });
    K.fiberNet = { open, start, lay, finish, hint, cur, mst, star, chain, connected, make, get state() { return S; } };
  });
})();
