/* campus-expovan.js: 🚐 도룡 신성 엑스포 행사 셔틀 배차 알바. 토요일 8~11시, 주마다 한 번, 도룡 신성 300m 안.
   - 행사장 정류장 넷(과학관, 한빛탑, 엑스포다리, 컨벤션센터) 사이 운행 일정이 정해져 있다. 승합차 한 대는 한 운행을 마치고
     다음 운행 출발지까지 빈 차로 가서 제시각에 출발할 수 있어야 이어 맡는다.
   - 승합차는 딱 최소 대수(DAG 최소 경로 덮개 = 운행 수 - 최대 매칭)만 준다. 운행을 다 배정하면 통과.
   - "출발 순서대로 처음 되는 차"(first fit)와 "가장 먼저 비는 차"(earliest free) 둘 다 차가 모자라는 판만 낸다.
   - 판 둘(운행 일곱, 운행 아홉). 운행을 누르고 차를 누르면 배정, 배정된 운행을 누르면 빠진다. 못 잇는 차는 거절.
   - 점검에서 한 번까지 틀리면 판마다 별 하나. 친구(우정 1단계)와 오면 판마다 한 번 꼬인 배정을 풀고 운행 하나를 맞는 차에 넣어 준다.
   수고비 14000 + 별마다 3000, 우정 +2(별 둘 +3).
   이벤트 expoVan {stars, friend, first, pay}
   API: KRPG.expoVan = {open(), start(friend), sel(j), put(k), check(), reset(), hint(), cur(), fits, cover, firstFit, earliest, make, state}
   저장 "kaist.expovan.v1"  끄기 ?expovan=0, 시험 ?expovanany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]expovan=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.expovan.v1", ANY = /[?&]expovanany=1\b/.test(location.search), PLACE = "doryong-sinseong";
  const STOPS = [["과학관", "Science museum"], ["한빛탑", "Hanbit Tower"], ["엑스포다리", "Expo Bridge"], ["컨벤션센터", "Convention center"]];
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };

  // 운행 a 다음에 b를 같은 차가 맡을 수 있나(빈 차 이동 포함)
  const fits = (P, a, b) => { const x = P.trips[a], y = P.trips[b]; return x.s + x.d + P.tt[x.to][y.fr] <= y.s; };
  // 최소 차 대수와 차마다 운행 줄(최대 매칭으로)
  function cover(P) {
    const n = P.trips.length, mt = Array(n).fill(-1);
    const aug = (a, seen) => { for (let b = 0; b < n; b++) { if (!fits(P, a, b) || seen[b]) continue; seen[b] = 1; if (mt[b] < 0 || aug(mt[b], seen)) { mt[b] = a; return true; } } return false; };
    let m = 0; for (let a = 0; a < n; a++) if (aug(a, [])) m++;
    const nx = Array(n).fill(-1); mt.forEach((a, b) => { if (a >= 0) nx[a] = b; });
    const chains = []; for (let b = 0; b < n; b++) if (mt[b] < 0) { const ch = []; for (let v = b; v >= 0; v = nx[v]) ch.push(v); chains.push(ch); }
    return { k: n - m, chains };
  }
  const bySt = P => P.trips.map((_, i) => i).sort((a, b) => P.trips[a].s - P.trips[b].s || a - b);
  // 출발 순서대로 처음 되는 차
  function firstFit(P) { const cars = []; for (const t of bySt(P)) { const c = cars.find(c => fits(P, c[c.length - 1], t)); if (c) c.push(t); else cars.push([t]); } return cars.length; }
  // 출발 순서대로 가장 먼저 빈 차
  function earliest(P) {
    const cars = [], end = c => { const x = P.trips[c[c.length - 1]]; return x.s + x.d; };
    for (const t of bySt(P)) { const ok = cars.filter(c => fits(P, c[c.length - 1], t)).sort((a, b) => end(a) - end(b)); if (ok.length) ok[0].push(t); else cars.push([t]); }
    return cars.length;
  }
  function make(seed) {
    let v = mix("ev" + seed); const R = m => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % m; };
    const one = cnt => {
      for (let t = 0; t < 3000; t++) {
        const tt = Array.from({ length: 4 }, () => Array(4).fill(0));
        for (let a = 0; a < 4; a++) for (let b = a + 1; b < 4; b++) tt[a][b] = tt[b][a] = 5 + 5 * R(3);
        const trips = Array.from({ length: cnt }, () => { const fr = R(4); let to = R(3); if (to >= fr) to++; return { s: 5 * R(31), d: 10 + 5 * R(3), fr, to }; });
        trips.sort((a, b) => a.s - b.s);
        const P = { tt, trips }, c = cover(P); if (c.k < 3 || c.k > 4) continue;
        if (firstFit(P) <= c.k || earliest(P) <= c.k) continue;
        return { ...P, k: c.k, sol: c.chains };
      }
      return null;
    };
    const p = one(7), q = one(9);
    return p && q ? [p, q] : null;
  }

  let S = { week: null, n: 0, stars: 0, earned: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 9, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const jo = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 0xac00; return w + (c >= 0 && c < 11172 && !(c % 28) ? b : a); };
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const isDay = () => ANY || cal().weekday === 6;
    const isTime = () => ANY || (isDay() && h() >= 8 && h() < 11);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    const fresh = c => { c.at = {}; c.pick = -1; };
    const carTrips = (c, k) => Object.keys(c.at).map(Number).filter(j => c.at[j] === k).sort((a, b) => c.ps[c.i].trips[a].s - c.ps[c.i].trips[b].s);
    const okSeq = (P, seq) => seq.every((j, x) => !x || fits(P, seq[x - 1], j));
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime() || !near()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const ps = make(wk()); if (!ps) return null;
      S.cur = { ps, i: 0, stars: 0, friend, hinted: -1, miss: 0 }; fresh(S.cur);
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function sel(j) {
      const c = S.cur; j = +j; if (!c || !(j >= 0 && j < c.ps[c.i].trips.length)) return null;
      if (j in c.at) { delete c.at[j]; c.pick = -1; save(); return "off"; }
      c.pick = c.pick === j ? -1 : j; save(); return "pick";
    }
    function put(k) {
      const c = S.cur; k = +k; if (!c || c.pick < 0) return null; const P = c.ps[c.i];
      if (!(k >= 0 && k < P.k)) return null;
      const seq = [...carTrips(c, k), c.pick].sort((a, b) => P.trips[a].s - P.trips[b].s);
      if (!okSeq(P, seq)) return "clash";
      c.at[c.pick] = k; c.pick = -1; save(); return "put";
    }
    function check() {
      const c = S.cur; if (!c) return null; const P = c.ps[c.i], left = P.trips.length - Object.keys(c.at).length;
      if (left > 0) { c.miss++; save(); return { left, miss: c.miss }; }
      const st = c.miss <= 1 ? 1 : 0, res = { done: true, miss: c.miss, star: st };
      c.stars += st; c.i++; c.miss = 0;
      if (c.i < 2) { fresh(c); save(); return res; }
      const stars = c.stars, pay = 14000 + 3000 * stars;
      S.cur = null; S.n++; S.stars += stars; S.earned += pay; S.last = { day: d(), stars, friend: c.friend, pay }; save();
      K.wallet?.earn?.(pay, L("엑스포 셔틀 배차 알바", "Expo shuttle dispatch shift"));
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "expoVan");
      K.rpg?.addXP?.(20 + stars * 12, L("엑스포 셔틀 배차", "Expo shuttle dispatch"));
      K.emit("expoVan", { stars, friend: c.friend, first: S.n === 1, pay });
      return { ...res, end: { stars, pay } };
    }
    function reset() { const c = S.cur; if (!c) return false; fresh(c); save(); return true; }
    // 정답 줄(chain)에 맞춰 차를 하나씩 대응시키고, 어긋난 운행은 빼고, 남은 운행 하나를 맞는 차에
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted === c.i) return null; const P = c.ps[c.i], chOf = {}; P.sol.forEach((ch, x) => ch.forEach(j => { chOf[j] = x; }));
      const map = {}; let off = 0;
      for (let k = 0; k < P.k; k++) {
        const ts = carTrips(c, k); if (!ts.length) continue; const ch = chOf[ts[0]];
        if (ch in map) { ts.forEach(j => { delete c.at[j]; off++; }); continue; }
        map[ch] = k; ts.forEach(j => { if (chOf[j] !== ch) { delete c.at[j]; off++; } });
      }
      const rest = P.trips.map((_, j) => j).filter(j => !(j in c.at)).sort((a, b) => P.trips[a].s - P.trips[b].s);
      c.hinted = c.i; c.pick = -1;
      if (!rest.length) { save(); return { off }; }
      const j = rest[0], ch = chOf[j]; let k = map[ch];
      if (k == null) { const used = new Set(Object.values(map)); for (let q = 0; q < P.k; q++) if (!used.has(q) && !carTrips(c, q).length) { k = q; break; } }
      if (k == null) { save(); return { off }; }
      c.at[j] = k; save(); return { off, j, k };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "expovan"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🚐 엑스포 셔틀 배차", "🚐 Expo shuttle dispatch")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const hm = m => { const t = 9 * 60 + m; return `${(t / 60) | 0}:${String(t % 60).padStart(2, "0")}`; };
    const sn = i => L(STOPS[i][0], STOPS[i][1]);
    const doneMsg = z => z.end ? L(`셔틀이 하루 내내 한 번도 안 늦었어요. 행사 실장님이 "차 한 대 덜 빌렸네" 한다. 별 ${z.end.stars}개, ${z.end.pay.toLocaleString()}원.`, `The shuttles were never late all day. The event manager says, "We rented one van fewer." ${z.end.stars} stars, ${z.end.pay.toLocaleString()} won.`) : L("오전 운행표는 다 짰어요. 오후 운행표.", "Morning schedule done. Afternoon schedule.");
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const P = c.ps[c.i], left = P.trips.length - Object.keys(c.at).length;
        parts.push(el("p", "letter", L(`운행표 ${c.i + 1}/2. 운행을 누르고 차를 누르면 배정돼요. 한 차는 운행을 마친 곳에서 다음 출발지까지 빈 차로 가서 제시각에 떠나야 해요. 차 ${P.k}대뿐. 남은 운행 ${left}개, 틀린 점검 ${c.miss}번.`, `Schedule ${c.i + 1}/2. Tap a trip, then a van. A van must drive empty from where it finished to the next start and leave on time. Only ${P.k} vans. Trips left: ${left}, wrong checks: ${c.miss}.`)));
        const mt = el("p", "sub", L("빈 차 이동(분): ", "Empty drive (min): ") + [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]].map(([a, b]) => `${sn(a)}-${sn(b)} ${P.tt[a][b]}`).join(", "));
        parts.push(mt);
        const chip = j => { const x = P.trips[j], b = el("button", null, `${hm(x.s)} ${sn(x.fr)}→${sn(x.to)} ${hm(x.s + x.d)}`); b.type = "button"; b.dataset.trip = j; b.style.cssText = `margin:2px;padding:4px 6px;border-radius:6px;font-size:12px;white-space:nowrap;color:#0f172a;background:#c7d2fe;border:3px solid ${c.pick === j ? "#fde047" : "transparent"}`; b.onclick = () => { sel(j); open(); }; return b; };
        const tray = el("div"); tray.style.cssText = "display:flex;flex-wrap:wrap;justify-content:center;min-height:34px;margin:4px 0;padding:4px;border:1px dashed #475569;border-radius:8px";
        P.trips.map((_, j) => j).filter(j => !(j in c.at)).forEach(j => tray.append(chip(j)));
        if (!left) tray.append(el("span", "sub", L("운행이 다 배정됐어요", "All trips assigned")));
        parts.push(tray);
        const rack = el("div"); rack.style.cssText = "display:flex;flex-direction:column;gap:6px;margin:6px 0";
        for (let k = 0; k < P.k; k++) {
          const row = el("div"); row.dataset.car = k; row.style.cssText = "display:flex;flex-wrap:wrap;align-items:center;gap:2px;padding:6px;border-radius:8px;background:#1e293b;border:2px solid #334155;cursor:pointer";
          row.onclick = e => { if (e.target.dataset.trip != null) return; const r = put(k); if (r === "clash") note = L(`${k + 1}호차는 그 운행 시각에 못 대요.`, `Van ${k + 1} can't make that trip on time.`); open(); };
          row.append(el("b", null, `🚐${k + 1}`));
          carTrips(c, k).forEach(j => row.append(chip(j)));
          rack.append(row);
        }
        parts.push(rack);
        const r2 = el("div", "row");
        const cb = btn(L("✅ 점검", "✅ Check"), () => { const z = check(); if (z?.done) note = doneMsg(z); else if (z) note = L(`아직 운행 ${z.left}개가 차가 없어요. 차를 더 빌릴 수는 없어요.`, `${z.left} trips still have no van. No more vans available.`); open(); }); cb.dataset.go = "check"; r2.append(cb);
        const rs = btn(L("🔄 다 빼기", "🔄 Clear"), () => { reset(); open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (c.friend && c.hinted !== c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); if (z) note = L(`${jo(nm(c.friend), "이", "가")} ${z.off ? `꼬인 운행 ${z.off}개를 빼고 ` : ""}운행 하나를 맞는 차에 넣었어요. "제일 먼저 비는 차가 아니라, 끝나는 곳에서 다음 출발지가 가까운 차를 봐."`, `${nm(c.friend)} ${z.off ? `pulls ${z.off} tangled trip(s) and ` : ""}puts one trip on the right van. "Not the van that frees up first. Look at which one ends near the next start."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개, 번 돈 ${S.earned.toLocaleString()}원`, `${S.n} weeks, ${S.stars} stars, earned ${S.earned.toLocaleString()} won`)));
      if (!isDay()) { parts.push(el("p", null, L("토요일 8~11시, 도룡 신성 엑스포 행사장 셔틀 승합차 배차표를 짤 사람을 찾아요.", "Saturdays 08:00-11:00, the Expo event grounds in Doryong-Sinseong need someone to plan the shuttle van schedule."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 배차표는 다 짰어요. 승합차들이 줄지어 서 있다.", "This week's schedule is done. The vans stand in a row."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("배차 알바는 8~11시예요.", "Dispatch runs 08:00-11:00."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L("도룡 신성 동네로 가요.", "Head to Doryong-Sinseong."))); return frame(parts); }
      parts.push(el("p", null, L("행사 실장: \"승합차는 빌린 만큼만 있어. 출발 순서대로 되는 차에 넣거나 제일 먼저 비는 차에 넣으면 꼭 한 대가 모자라더라. 빈 차 이동 시간까지 따져서 짜 줘.\"", "Event manager: \"We only have the vans we rented. Put each trip on the first van that works, or the one that frees up first, and we're always one short. Count the empty drives too.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("🚐 운행표 받기", "🚐 Take the schedule"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🚥", color: "#c7d2fe", t: L("셔틀 배차 짜는 중", "Planning shuttles"), m: L(`운행표 ${S.cur.i + 1}/2`, `Schedule ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 11) return null;
      return { ic: "🚥", color: "#c7d2fe", t: L("엑스포 셔틀 배차 알바", "Expo shuttle dispatch shift"), m: L("토 8~11시, 도룡 신성", "Sat 08:00-11:00, Doryong-Sinseong"), go: open, later: h() < 6 };
    });
    K.expoVan = { open, start, sel, put, check, reset, hint, cur, fits, cover, firstFit, earliest, make, get state() { return S; } };
  });
})();
