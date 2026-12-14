/* campus-quakefind.js: 🌋 지진 진앙 찾기. 화요일 14~17시, 관평 전민 동네(연구단지 지진 관측소 시민 교실)에서 주마다 한 번.
   - 관측소 세 곳의 지진계 기록에서 P파(먼저 오는 떨림)와 S파(뒤에 오는 큰 떨림)의 도착 시각 차이를 읽는다.
     거리(km) = 시각 차(초) x 8. 관측소마다 그 거리로 원을 그리면 세 원이 만나는 곳이 진앙이다.
   - 지도는 100km x 100km(한 칸 5km, 20 x 20). 관측소를 골라 반지름을 5km씩 늘이고 줄여 원을 그린 뒤 진앙 칸을 누른다.
   - 지진 둘. 진앙과 2.5km 안이면 별 둘, 7.5km 안이면 별 하나(별 넷까지).
   - 친구(우정 1단계)와 오면 지진마다 원 하나를 맞게 그려 준다(why quakeFind, 우정 +2, 별 넷이면 +3).
   이벤트 quakeFind {stars, friend, first}
   API: KRPG.quakeFind = {open(), start(friend), ring(s, dr), pickCell(x, y), hint(), cur(), dist, lag, make, state}  저장 "kaist.quakefind.v1"  끄기 ?quakefind=0, 시험 ?quakefindany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]quakefind=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.quakefind.v1", ANY = /[?&]quakefindany=1\b/.test(location.search), PLACE = "gwanpyeong-jeonmin", G = 20, CELL = 5, VK = 8;
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const SN = [["가", "A"], ["나", "B"], ["다", "C"]];
  // km 좌표(칸 가운데 = (x + 0.5) x 5)
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const lag = km => Math.round(km / VK * 2) / 2; // 0.5초 단위로 읽음
  function make(seed) {
    let v = mix("qf" + seed); const R = m => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % m; };
    const out = [];
    for (let t = 0; t < 500 && out.length < 2; t++) {
      const st = []; for (let i = 0; i < 3; i++) st.push({ x: (2 + R(16) + 0.5) * CELL, y: (2 + R(16) + 0.5) * CELL });
      // 관측소끼리 넉넉히 떨어지고 한 줄에 서지 않게
      if (st.some((a, i) => st.some((b, j) => j > i && dist(a, b) < 30))) continue;
      const ar = Math.abs((st[1].x - st[0].x) * (st[2].y - st[0].y) - (st[2].x - st[0].x) * (st[1].y - st[0].y)) / 2; if (ar < 600) continue;
      const ep = { x: (R(G) + 0.5) * CELL, y: (R(G) + 0.5) * CELL };
      const lags = st.map(s => lag(dist(s, ep))); if (lags.some(l => l < 1.5 || l > 9)) continue;
      out.push({ st, ep, lags, p0: 2 + R(4) });
    }
    return out.length === 2 ? out : null;
  }
  let S = { week: null, n: 0, stars: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 15, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const isDay = () => ANY || cal().weekday === 2;
    const isTime = () => ANY || (isDay() && h() >= 14 && h() < 17);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime() || !near()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const qs = make(wk()); if (!qs) return null;
      S.cur = { qs, i: 0, r: [0, 0, 0], stars: 0, friend, hinted: false, sel: 0 };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    const Q = () => S.cur.qs[S.cur.i];
    function ring(s, dr) { const c = S.cur; if (!c || !(s >= 0 && s < 3)) return null; c.sel = s; c.r[s] = Math.max(0, Math.min(140, c.r[s] + dr)); save(); return c.r[s]; }
    function hint() { const c = S.cur; if (!c || !c.friend || c.hinted) return null; const q = Q(), s = c.r.findIndex((r, i) => r !== q.lags[i] * VK); const k = s < 0 ? 0 : s; c.r[k] = q.lags[k] * VK; c.sel = k; c.hinted = true; save(); return k; }
    function pickCell(x, y) {
      const c = S.cur; if (!c || !(x >= 0 && x < G && y >= 0 && y < G)) return null;
      const q = Q(), e = dist({ x: (x + 0.5) * CELL, y: (y + 0.5) * CELL }, q.ep), st = e <= 2.5 ? 2 : e <= 7.5 ? 1 : 0;
      c.stars += st; c.i++; c.r = [0, 0, 0]; c.hinted = false; c.sel = 0; K.clock?.advance?.(45);
      const res = { err: Math.round(e * 10) / 10, stars: st, ep: [Math.floor(q.ep.x / CELL), Math.floor(q.ep.y / CELL)] };
      if (c.i >= c.qs.length) { res.end = finish(); return res; }
      save(); return res;
    }
    function finish() {
      const c = S.cur; S.cur = null; S.n++; S.stars += c.stars;
      S.last = { day: d(), stars: c.stars, friend: c.friend }; save();
      if (c.friend) K.bonds?.add?.(c.friend, c.stars === 4 ? 3 : 2, "quakeFind");
      K.rpg?.addXP?.(30 + c.stars * 8, L("지진 진앙 찾기", "Find the epicenter"));
      K.emit("quakeFind", { stars: c.stars, friend: c.friend, first: S.n === 1 });
      return S.last;
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "quakefind"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🌋 지진 진앙 찾기", "🌋 Find the epicenter")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const NS = "http://www.w3.org/2000/svg", mk = (t, a) => { const n = document.createElementNS(NS, t); for (const k in a) n.setAttribute(k, a[k]); return n; };
    // 지진계 기록: 0~16초(1초 = 14), P 도착 = p0, S 도착 = p0 + lag
    function trace(q, i) {
      const PX = 14, s = mk("svg", { viewBox: "0 0 240 40" }); s.style.cssText = "width:100%;display:block;background:#0f172a;border-radius:4px;margin:2px 0";
      for (let t = 0; t <= 16; t++) { s.append(mk("line", { x1: 10 + t * PX, y1: 33, x2: 10 + t * PX, y2: t % 2 ? 35 : 37, stroke: "#64748b", "stroke-width": 0.6 })); if (t % 2 === 0) { const tx = mk("text", { x: 10 + t * PX, y: 39.8, "font-size": 4, fill: "#94a3b8", "text-anchor": "middle" }); tx.textContent = t; s.append(tx); } }
      const p = q.p0, sv = q.p0 + q.lags[i]; let dpath = "M10 17";
      let v = mix("tr" + i + q.ep.x + q.ep.y);
      for (let k = 1; k <= 16 * PX; k++) { const t = k / PX; v = Math.imul(v ^ (v >>> 13), 2654435761) >>> 0; const n = (v % 1000) / 1000 - 0.5; const amp = t < p ? 0.4 : t < sv ? 4 : 14 * Math.exp(-(t - sv) / 4.5) + 1; dpath += ` L${(10 + k).toFixed(1)} ${(17 + n * amp * 2).toFixed(1)}`; }
      s.append(mk("path", { d: dpath, fill: "none", stroke: "#fbbf24", "stroke-width": 0.7 }));
      const lb = mk("text", { x: 2, y: 8, "font-size": 6, fill: "#e5e7eb" }); lb.textContent = L(SN[i][0], SN[i][1]); s.append(lb);
      return s;
    }
    function map(c) {
      const q = Q(), W = G * CELL, s = mk("svg", { viewBox: `0 0 ${W} ${W}` }); s.style.cssText = "width:100%;max-width:330px;display:block;margin:6px auto;background:#14261b;border-radius:6px";
      for (let k = 0; k <= G; k++) { s.append(mk("line", { x1: k * CELL, y1: 0, x2: k * CELL, y2: W, stroke: "#22392b", "stroke-width": 0.3 })); s.append(mk("line", { x1: 0, y1: k * CELL, x2: W, y2: k * CELL, stroke: "#22392b", "stroke-width": 0.3 })); }
      for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) { const r = mk("rect", { x: x * CELL, y: y * CELL, width: CELL, height: CELL, fill: "transparent" }); r.dataset.cell = x + ":" + y; r.style.cursor = "crosshair"; r.addEventListener("click", () => { const z = pickCell(x, y); if (z) { note = z.stars === 2 ? L(`관측소 연구원: "정확해요! ${z.err}km 차이."`, `Researcher: "Spot on! ${z.err}km off."`) : z.stars ? L(`관측소 연구원: "가까워요. ${z.err}km 차이."`, `Researcher: "Close. ${z.err}km off."`) : L(`관측소 연구원: "진앙은 ${z.err}km 떨어진 곳이었어요."`, `Researcher: "The epicenter was ${z.err}km away."`); if (z.end) note += " " + L(`교실 끝. 별 ${z.end.stars}개.`, `Class over. ${z.end.stars} stars.`); open(); } }); s.append(r); }
      q.st.forEach((p, i) => {
        if (c.r[i]) s.append(mk("circle", { cx: p.x, cy: p.y, r: c.r[i], fill: "none", stroke: ["#f87171", "#60a5fa", "#4ade80"][i], "stroke-width": c.sel === i ? 1 : 0.6, "pointer-events": "none" }));
        s.append(mk("polygon", { points: `${p.x},${p.y - 3} ${p.x - 2.6},${p.y + 1.8} ${p.x + 2.6},${p.y + 1.8}`, fill: ["#f87171", "#60a5fa", "#4ade80"][i], "pointer-events": "none" }));
        const tx = mk("text", { x: p.x + 3, y: p.y - 2, "font-size": 4.5, fill: "#f8fafc", "pointer-events": "none" }); tx.textContent = L(SN[i][0], SN[i][1]); s.append(tx);
      });
      return s;
    }
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const q = Q();
        parts.push(el("p", "sub", L(`지진 ${c.i + 1}/2. 별 ${c.stars}개`, `Quake ${c.i + 1}/2. ${c.stars} stars`)));
        parts.push(el("p", "letter", L("작은 떨림(P파)이 시작된 때부터 큰 떨림(S파)이 시작된 때까지 몇 초인지 읽어요. 거리 = 초 x 8km. 한 칸은 5km.", "Read the seconds from the first small shaking (P wave) to the big shaking (S wave). Distance = seconds x 8km. One cell is 5km.")));
        q.st.forEach((_, i) => parts.push(trace(q, i)));
        q.st.forEach((_, i) => {
          const r = el("div", "row"); r.append(el("span", null, L(`${SN[i][0]} 원 ${c.r[i]}km`, `${SN[i][1]} ring ${c.r[i]}km`)));
          [[-10, "−10"], [-5, "−5"], [5, "+5"], [10, "+10"]].forEach(([dr, t]) => { const b = btn(t, () => { ring(i, dr); open(); }); b.dataset.ring = i + ":" + dr; r.append(b); });
          parts.push(r);
        });
        if (c.friend && !c.hinted) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 원 하나 부탁`, `🙋 Ask ${nm(c.friend)} for one ring`), () => { const k = hint(); if (k != null) note = L(`${nm(c.friend)}: "${SN[k][0]} 관측소는 ${Q().lags[k]}초 차이니까 ${Q().lags[k] * VK}km야."`, `${nm(c.friend)}: "Station ${SN[k][1]} has a ${Q().lags[k]}s gap, so ${Q().lags[k] * VK}km."`); open(); }); hb.dataset.go = "hint"; parts.push(hb); }
        parts.push(el("p", "sub", L("원이 만나는 칸을 눌러 진앙을 찍어요.", "Tap the cell where the rings meet.")));
        parts.push(map(c));
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}번 참여, 별 ${S.stars}개`, `${S.n} classes, ${S.stars} stars`)));
      if (!isDay()) { parts.push(el("p", null, L("화요일 14~17시, 관평 전민 연구단지 지진 관측소에서 시민 교실이 열려요.", "Tuesdays 14:00-17:00, the research-park seismic station in Gwanpyeong-Jeonmin runs a public class."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 교실은 끝났어요. 지진계 바늘이 조용히 떨고 있다.", "This week's class is over. The seismograph needle trembles quietly."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("교실은 14~17시예요.", "Class runs 14:00-17:00."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L("관평 전민 동네로 가야 해요. 버스를 타 보세요.", "Head to Gwanpyeong-Jeonmin. Try the bus."))); return frame(parts); }
      parts.push(el("p", null, L("관측소 연구원: \"P파는 빠르고 S파는 느려요. 둘 사이가 벌어질수록 멀리서 난 지진이죠. 관측소 세 곳이면 위치가 나와요.\"", "Researcher: \"P waves are fast, S waves slow. The bigger the gap, the farther the quake. Three stations pin it down.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const go = btn(L("🌋 기록 받기", "🌋 Get the records"), () => { if (start(mate)) mate = null; open(); }); go.dataset.go = "start"; parts.push(go);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🌋", color: "#fb923c", t: L("진앙 찾는 중", "Locating the epicenter"), m: L(`지진 ${S.cur.i + 1}/2`, `Quake ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 17) return null;
      return { ic: "🌋", color: "#fb923c", t: L("지진 관측소 시민 교실", "Seismic station public class"), m: L("화 14~17시, 관평 전민", "Tue 14:00-17:00, Gwanpyeong-Jeonmin"), go: open, later: h() < 12 };
    });
    K.quakeFind = { open, start, ring, pickCell, hint, cur, dist, lag, make, get state() { return S; } };
  });
})();
