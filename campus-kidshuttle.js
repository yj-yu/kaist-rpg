/* campus-kidshuttle.js: 🚸 도안 학원 차 동승 보호자 알바. 수요일 14~18시, 도안 관저 동네에서 주마다 한 번.
   - 학원 차에 같이 타 아이 다섯을 단지마다 태워 학원에 데려간다. 15:00에 차고에서 떠나고, 길 한 칸에 1분.
   - 아이마다 학교 끝나고 단지 앞에 나오는 시각이 있다. 차가 일찍 가면 아이가 나올 때까지 기다리고, 늦게 가면 아이가 밖에서 기다린다.
   - 태울 순서를 고른다. 수업 시작(마감) 전에 학원에 닿아야 하고, 아이들이 밖에서 기다린 시간 합이 적을수록 좋다.
     가장 적으면 별 둘, 4분 안쪽으로 더하면 별 하나. 늦으면 다시 짠다(벌점 없음).
   - make는 "가장 가까운 단지부터"와 "먼저 나오는 아이부터" 둘 다 손해이거나 늦는 판만 낸다.
   - 친구(우정 1단계)와 오면 한 번, 지금부터 다음에 갈 단지를 짚어 준다(why kidShuttle, 우정 +2, 별 둘이면 +3). 일당 16,000원 + 별마다 2,000원.
   이벤트 kidShuttle {stars, wait, friend, first}
   API: KRPG.kidShuttle = {open(), start(friend), pick(stop), reset(), submit(), hint(), cur(), run, best, nearest, byReady, make, state}  저장 "kaist.kidshuttle.v1"  끄기 ?kidshuttle=0, 시험 ?kidshuttleany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]kidshuttle=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const T = a => L(a[0], a[1]);
  const KEY = "kaist.kidshuttle.v1", ANY = /[?&]kidshuttleany=1\b/.test(location.search), PLACE = "doan-gwanjeo", N = 5, GW = 10, GH = 8;
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const KIDS = [["서윤", "Seoyun"], ["도현", "Dohyun"], ["하은", "Haeun"], ["지호", "Jiho"], ["유나", "Yuna"], ["시우", "Siwoo"], ["채원", "Chaewon"], ["준서", "Junseo"]];
  const APTS = [["호숫가 1단지", "Lakeside Block 1"], ["푸른 2단지", "Green Block 2"], ["새싹 3단지", "Sprout Block 3"], ["관저 5단지", "Gwanjeo Block 5"], ["둔치 7단지", "Riverside Block 7"], ["숲속 9단지", "Forest Block 9"], ["햇살 4단지", "Sunny Block 4"]];
  const dist = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
  const hm = m => { const t = 900 + m; return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`; };
  // ord: 단지 번호 순서(일부여도 됨). 단지마다 도착, 태운 시각, 아이 기다림
  function run(P, ord) {
    let t = 0, at = P.garage, wait = 0; const legs = [];
    for (const i of ord) { const s = P.stops[i]; t += dist(at, s); const pick = Math.max(t, s.r), w = pick - s.r; wait += w; legs.push({ i, arrive: t, pick, wait: w }); t = pick; at = s; }
    const end = ord.length === N ? t + dist(at, P.school) : null;
    return { legs, wait, end, late: end != null && end > P.due };
  }
  function perms(a) { if (a.length <= 1) return [a]; const out = []; a.forEach((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).forEach(p => out.push([x, ...p]))); return out; }
  function bestFrom(P, pre) {
    const left = [...Array(N).keys()].filter(i => !pre.includes(i)); let b = { wait: Infinity, ord: null }, n = 0;
    for (const p of perms(left)) { const o = [...pre, ...p], r = run(P, o); if (r.late) continue; if (r.wait < b.wait) { b = { wait: r.wait, ord: o }; n = 1; } else if (r.wait === b.wait) n++; }
    b.count = n; return b;
  }
  const best = P => bestFrom(P, []);
  function nearest(P) { const o = [], left = new Set([...Array(N).keys()]); let at = P.garage; while (left.size) { const i = [...left].sort((x, y) => dist(at, P.stops[x]) - dist(at, P.stops[y]) || x - y)[0]; o.push(i); left.delete(i); at = P.stops[i]; } return o; }
  const byReady = P => [...Array(N).keys()].sort((x, y) => P.stops[x].r - P.stops[y].r || x - y);
  const loses = (P, o, b) => { const r = run(P, o); return r.late || r.wait > b; };
  function make(seed) {
    let v = mix("ks" + seed); const R = m => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % m; };
    for (let t = 0; t < 500; t++) {
      const used = new Set(), pt = () => { for (;;) { const p = { x: R(GW), y: R(GH) }, k = p.x + "," + p.y; if (!used.has(k)) { used.add(k); return p; } } };
      const garage = pt(), school = pt(), kids = [...Array(KIDS.length).keys()], apts = [...Array(APTS.length).keys()];
      const stops = []; for (let i = 0; i < N; i++) { const p = pt(); stops.push({ ...p, r: 5 + R(6) * 5, kid: kids.splice(R(kids.length), 1)[0], apt: apts.splice(R(apts.length), 1)[0] }); }
      const P = { garage, school, stops, due: 999 };
      // 마감: 가장 빨리 닿는 순서 + 몇 분
      let fast = Infinity; for (const o of perms([...Array(N).keys()])) fast = Math.min(fast, run(P, o).end);
      P.due = fast + 3 + R(5);
      const B = best(P); if (!isFinite(B.wait) || B.count > 2) continue;
      if (!loses(P, nearest(P), B.wait) || !loses(P, byReady(P), B.wait)) continue;
      P.best = B.wait; P.ans = B.ord; return P;
    }
    return null;
  }
  let S = { week: null, n: 0, stars: 0, earned: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 15, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const isDay = () => ANY || cal().weekday === 3;
    const isTime = () => ANY || (isDay() && h() >= 14 && h() < 18);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime() || !near()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const P = make(wk()); if (!P) return null;
      S.cur = { P, ord: [], friend, hinted: false, tries: 0 };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function pick(i) { const c = S.cur; if (!c || !(i >= 0 && i < N) || c.ord.includes(i)) return false; c.ord.push(i); save(); return true; }
    function reset() { const c = S.cur; if (!c) return false; c.ord = c.hinted && c.keep ? c.ord.slice(0, c.keep) : []; save(); return true; }
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted || c.ord.length >= N) return null;
      let b = bestFrom(c.P, c.ord); if (!isFinite(b.wait) || b.wait > c.P.best) { c.ord = []; b = best(c.P); }
      const i = b.ord[c.ord.length]; c.ord.push(i); c.hinted = true; c.keep = c.ord.length; save(); return i;
    }
    function submit() {
      const c = S.cur; if (!c || c.ord.length < N) return null;
      const r = run(c.P, c.ord); if (r.late) { c.tries++; save(); return { ok: false, late: r.end - c.P.due }; }
      const st = r.wait <= c.P.best ? 2 : r.wait <= c.P.best + 4 ? 1 : 0, pay = 16000 + 2000 * st;
      S.cur = null; S.n++; S.stars += st; S.earned += pay; S.last = { day: d(), stars: st, friend: c.friend, pay }; save();
      K.wallet?.earn?.(pay, L("학원 차 동승", "Academy van escort"));
      if (c.friend) K.bonds?.add?.(c.friend, st === 2 ? 3 : 2, "kidShuttle");
      K.rpg?.addXP?.(25 + st * 12, L("학원 차 동승", "Academy van escort"));
      K.emit("kidShuttle", { stars: st, wait: r.wait, friend: c.friend, first: S.n === 1 });
      return { ok: true, wait: r.wait, best: c.P.best, stars: st, pay };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "kidshuttle"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🚸 학원 차 동승", "🚸 Academy van escort")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const NS = "http://www.w3.org/2000/svg", mk = (t, a) => { const n = document.createElementNS(NS, t); for (const k in a) n.setAttribute(k, a[k]); return n; };
    const C = 30;
    function mapSvg(c) {
      const P = c.P, s = mk("svg", { viewBox: `-${C / 2} -${C / 2} ${GW * C} ${GH * C}` }); s.style.cssText = "width:100%;max-width:360px;display:block;margin:4px auto;background:#ecfccb;border-radius:6px;touch-action:manipulation";
      for (let x = 0; x < GW; x++) s.append(mk("line", { x1: x * C, y1: 0, x2: x * C, y2: (GH - 1) * C, stroke: "#d9f99d", "stroke-width": 6 }));
      for (let y = 0; y < GH; y++) s.append(mk("line", { x1: 0, y1: y * C, x2: (GW - 1) * C, y2: y * C, stroke: "#d9f99d", "stroke-width": 6 }));
      let at = P.garage; const pts = [P.garage, ...c.ord.map(i => P.stops[i])]; if (c.ord.length === N) pts.push(P.school);
      for (let k = 1; k < pts.length; k++) { const a = pts[k - 1], b = pts[k]; s.append(mk("polyline", { points: `${a.x * C},${a.y * C} ${b.x * C},${a.y * C} ${b.x * C},${b.y * C}`, fill: "none", stroke: "#f59e0b", "stroke-width": 4, "stroke-linejoin": "round" })); at = b; }
      const tx = (x, y, t, sz) => { const n = mk("text", { x, y, "font-size": sz || 16, "text-anchor": "middle", "pointer-events": "none" }); n.textContent = t; s.append(n); };
      tx(P.garage.x * C, P.garage.y * C + 6, "🚐"); tx(P.school.x * C, P.school.y * C + 6, "🏫");
      P.stops.forEach((p, i) => {
        const done = c.ord.includes(i), g = mk("circle", { cx: p.x * C, cy: p.y * C, r: 12, fill: done ? "#a3a3a3" : "#fde047", stroke: "#713f12", "stroke-width": 2, "data-stop": i, style: "cursor:pointer" });
        g.addEventListener("click", () => { pick(i); open(); }); s.append(g); tx(p.x * C, p.y * C + 5, String(i + 1), 13);
      });
      return s;
    }
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const P = c.P, r = run(P, c.ord);
        parts.push(el("p", "letter", L(`15:00 차고(🚐) 출발, 길 한 칸 1분. 수업 ${hm(P.due)} 전에 학원(🏫)에 닿아야 해요. 단지를 누른 순서대로 태워요.`, `Leave the garage (🚐) at 15:00, one minute per block. Reach the academy (🏫) by ${hm(P.due)}. Tap blocks in pickup order.`)));
        parts.push(mapSvg(c));
        P.stops.forEach((p, i) => { const g = r.legs.find(x => x.i === i); parts.push(el("div", "sub", `${i + 1}. ${T(APTS[p.apt])} ${T(KIDS[p.kid])} ${L("나옴", "out")} ${hm(p.r)}` + (g ? ` → ${L("태움", "picked")} ${hm(g.pick)}${g.wait ? L(` (밖에서 ${g.wait}분)`, ` (waited ${g.wait}m)`) : ""}` : ""))); });
        parts.push(el("p", null, c.ord.length === N ? L(`학원 도착 ${hm(r.end)}${r.late ? " ⚠️" : ""}, 아이들 기다린 시간 합 ${r.wait}분`, `Arrive ${hm(r.end)}${r.late ? " ⚠️" : ""}, kids waited ${r.wait}m in total`) : L(`${c.ord.length}/${N}명 태움, 기다린 시간 ${r.wait}분`, `${c.ord.length}/${N} aboard, waited ${r.wait}m`)));
        const r2 = el("div", "row");
        if (c.ord.length) { const u = btn(L("↩️ 다시 짜기", "↩️ Replan"), () => { reset(); open(); }); u.dataset.go = "reset"; r2.append(u); }
        if (c.friend && !c.hinted && c.ord.length < N) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 물어보기`, `🙋 Ask ${nm(c.friend)}`), () => { const i = hint(); if (i != null) note = L(`${nm(c.friend)}: "다음은 ${i + 1}번 ${T(APTS[c.P.stops[i].apt])}로 가자."`, `${nm(c.friend)}: "Next, block ${i + 1}, ${T(APTS[c.P.stops[i].apt])}."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        if (c.ord.length === N) { const go = btn(L("✅ 학원 도착", "✅ Arrive"), () => {
          const z = submit(); if (!z) return;
          if (!z.ok) note = L(`원장님: "${z.late}분 늦었어요. 수업이 벌써 시작했네요." 다시 짜 보세요.`, `Director: "${z.late} minutes late. Class already started." Replan it.`);
          else note = (z.stars === 2 ? L(`기사님: "애들이 거의 안 기다렸네. 오늘 순서 좋다!" (${z.wait}분)`, `Driver: "The kids barely waited. Good order today!" (${z.wait}m)`) : L(`기사님: "무사히 왔네. 잘 짜면 ${z.best}분이면 돼." (${z.wait}분)`, `Driver: "Made it. A sharper order is ${z.best}m." (${z.wait}m)`)) + " " + L(`별 ${z.stars}개, 일당 ${z.pay.toLocaleString()}원.`, `${z.stars} stars, pay ₩${z.pay.toLocaleString()}.`);
          open();
        }); go.dataset.go = "done"; r2.append(go); }
        if (r2.children.length) parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개, 번 돈 ${S.earned.toLocaleString()}원`, `${S.n} weeks, ${S.stars} stars, ₩${S.earned.toLocaleString()} earned`)));
      if (!isDay()) { parts.push(el("p", null, L("수요일 14~18시, 도안 학원가에서 학원 차에 같이 탈 보호자를 구해요.", "Wednesdays 14:00-18:00, a Doan academy needs an escort to ride the kids' van."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 동승은 끝났어요. 창문 너머로 아이들이 손을 흔든다.", "This week's ride is done. The kids wave through the window."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("동승은 14~18시예요.", "Rides run 14:00-18:00."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L("도안 관저 동네로 가야 해요. 버스를 타 보세요.", "Head to Doan-Gwanjeo. Try the bus."))); return frame(parts); }
      parts.push(el("p", null, L("기사님: \"가까운 데부터 돌면 애들이 아직 안 나와 있고, 먼저 나오는 애부터 가면 길을 빙빙 돌아. 둘 다 봐야 해.\"", "Driver: \"Go nearest first and the kids aren't out yet. Go by who's out first and we drive in circles. You need both.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const go = btn(L("🚸 차에 타기", "🚸 Board the van"), () => { if (start(mate)) mate = null; open(); }); go.dataset.go = "start"; parts.push(go);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🚸", color: "#fef08a", t: L("학원 차 타는 중", "Riding the academy van"), m: L("도안 학원가", "Doan academies"), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 18) return null;
      return { ic: "🚸", color: "#fef08a", t: L("학원 차 동승 알바", "Academy van escort"), m: L("수 14~18시, 도안 관저", "Wed 14:00-18:00, Doan-Gwanjeo"), go: open, later: h() < 12 };
    });
    K.kidShuttle = { open, start, pick, reset, submit, hint, cur, run, best, nearest, byReady, make, get state() { return S; } };
  });
})();
