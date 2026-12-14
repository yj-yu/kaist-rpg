/* campus-gpupack.js: 🖥️ KI빌딩(E4) GPU 서버 작업 배치 알바. 목요일 9~12시, 주마다 한 번, 건물 카드.
   - 밤새 돌릴 학습 작업들(GPU 메모리 크기)을 서버에 나눠 싣는다. 서버 한 대에 실을 수 있는 양은 정해져 있다.
   - 서버 수는 딱 최소(빈 채우기 정답)만큼만 준다. 작업을 다 실으면 통과.
   - 목록 순서대로 처음 들어가는 서버에 싣는 길(first fit)과 큰 것부터 싣는 길(큰 것 first fit)로는 서버가 모자라는 판만 낸다.
   - 판 둘(서버 10GB에 작업 8개, 12GB에 작업 10개). 작업을 누르고 서버를 누르면 실림, 실린 작업을 누르면 내려옴.
   - 점검에서 한 번까지 틀리면 판마다 별 하나. 친구(우정 1단계)와 오면 판마다 한 번, 막힌 배치를 풀고 맞는 자리에 작업 하나를 실어 준다.
   이벤트 gpuPack {stars, friend, first, pay}
   API: KRPG.gpuPack = {open(), start(friend), sel(j), put(k), check(), reset(), hint(), cur(), solve, firstFit, make, state}
   저장 "kaist.gpupack.v1"  끄기 ?gpupack=0, 시험 ?gpupackany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]gpupack=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.gpupack.v1", ANY = /[?&]gpupackany=1\b/.test(location.search), CODE = "E4";
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };

  // 서버 k대, 용량 cap, 이미 실린 양 loads에 남은 작업 rest(크기 배열의 번호)를 다 실을 수 있는 배치. 없으면 null. 결과 {j: 서버}
  function solve(sz, cap, k, fixed = {}) {
    const loads = Array(k).fill(0), at = {};
    for (const j in fixed) { loads[fixed[j]] += sz[j]; at[j] = fixed[j]; if (loads[fixed[j]] > cap) return null; }
    const rest = sz.map((_, j) => j).filter(j => !(j in fixed)).sort((a, b) => sz[b] - sz[a] || a - b);
    const go = i => {
      if (i === rest.length) return true;
      const j = rest[i], seen = new Set();
      for (let s = 0; s < k; s++) {
        if (loads[s] + sz[j] > cap || seen.has(loads[s])) continue; seen.add(loads[s]);
        loads[s] += sz[j]; at[j] = s; if (go(i + 1)) return true; loads[s] -= sz[j]; delete at[j];
      }
      return false;
    };
    return go(0) ? at : null;
  }
  const fewest = (sz, cap) => { for (let k = Math.ceil(sz.reduce((a, x) => a + x, 0) / cap); k <= sz.length; k++) if (solve(sz, cap, k)) return k; return sz.length; };
  // 주어진 순서대로 처음 들어가는 서버에 싣기: 쓴 서버 수
  function firstFit(sz, cap, order = sz.map((_, j) => j)) {
    const loads = [];
    for (const j of order) { const s = loads.findIndex(x => x + sz[j] <= cap); if (s >= 0) loads[s] += sz[j]; else loads.push(sz[j]); }
    return loads.length;
  }
  const ffd = (sz, cap) => firstFit(sz, cap, sz.map((_, j) => j).sort((a, b) => sz[b] - sz[a] || a - b));
  function make(seed) {
    let v = mix("gp" + seed); const R = m => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % m; };
    const one = (cap, cnt) => {
      for (let t = 0; t < 6000; t++) {
        const sz = Array.from({ length: cnt }, () => 2 + R(cap - 3));
        const k = fewest(sz, cap), tot = sz.reduce((a, x) => a + x, 0);
        if (k !== Math.ceil(tot / cap) || k * cap - tot > 2) continue;
        if (firstFit(sz, cap) <= k || ffd(sz, cap) <= k) continue;
        return { sz, cap, k, sol: solve(sz, cap, k) };
      }
      return null;
    };
    const p = one(10, 8), q = one(12, 10);
    return p && q ? [p, q] : null;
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
    const fresh = c => { c.at = {}; c.pick = -1; };
    const loads = c => { const P = c.ps[c.i], o = Array(P.k).fill(0); for (const j in c.at) o[c.at[j]] += P.sz[j]; return o; };
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const ps = make(wk()); if (!ps) return null;
      S.cur = { ps, i: 0, stars: 0, friend, hinted: -1, miss: 0 }; fresh(S.cur);
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    // 작업 누르기: 실린 작업이면 내림, 아니면 고름
    function sel(j) {
      const c = S.cur; j = +j; if (!c || !(j >= 0 && j < c.ps[c.i].sz.length)) return null;
      if (j in c.at) { delete c.at[j]; c.pick = -1; save(); return "off"; }
      c.pick = c.pick === j ? -1 : j; save(); return "pick";
    }
    function put(s) {
      const c = S.cur; s = +s; if (!c || c.pick < 0) return null; const P = c.ps[c.i];
      if (!(s >= 0 && s < P.k)) return null;
      if (loads(c)[s] + P.sz[c.pick] > P.cap) return "full";
      c.at[c.pick] = s; c.pick = -1; save(); return "put";
    }
    function check() {
      const c = S.cur; if (!c) return null; const P = c.ps[c.i], left = P.sz.length - Object.keys(c.at).length;
      if (left > 0) { c.miss++; save(); return { left, miss: c.miss }; }
      const st = c.miss <= 1 ? 1 : 0, res = { done: true, miss: c.miss, star: st };
      c.stars += st; c.i++; c.miss = 0;
      if (c.i < 2) { fresh(c); save(); return res; }
      const stars = c.stars, pay = 12000 + 3000 * stars;
      S.cur = null; S.n++; S.stars += stars; S.earned += pay; S.last = { day: d(), stars, friend: c.friend, pay }; save();
      K.wallet?.earn?.(pay, L("GPU 서버 배치 알바", "GPU server packing shift"));
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "gpuPack");
      K.rpg?.addXP?.(20 + stars * 12, L("GPU 서버 배치", "GPU server packing"));
      K.emit("gpuPack", { stars, friend: c.friend, first: S.n === 1, pay });
      return { ...res, end: { stars, pay } };
    }
    function reset() { const c = S.cur; if (!c) return false; fresh(c); save(); return true; }
    // 지금 배치로는 다 못 실으면 하나씩 내려 풀리는 데까지, 그 뒤 정답 자리에 작업 하나(가장 큰 것)를 싣는다
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted === c.i) return null; const P = c.ps[c.i];
      let off = 0;
      while (!solve(P.sz, P.cap, P.k, c.at)) { const js = Object.keys(c.at).map(Number).sort((a, b) => P.sz[a] - P.sz[b]); let done = false; for (const j of js) { const t = { ...c.at }; delete t[j]; if (solve(P.sz, P.cap, P.k, t)) { c.at = t; off++; done = true; break; } } if (!done) { const j = js[0]; delete c.at[j]; off++; } }
      const sol = solve(P.sz, P.cap, P.k, c.at), rest = P.sz.map((_, j) => j).filter(j => !(j in c.at)).sort((a, b) => P.sz[b] - P.sz[a]);
      if (!rest.length) { c.hinted = c.i; save(); return { off }; }
      const j = rest[0]; c.at[j] = sol[j]; c.pick = -1; c.hinted = c.i; save(); return { off, j, s: sol[j] };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "gpupack"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🖥️ GPU 서버 작업 배치", "🖥️ GPU job packing")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const doneMsg = z => z.end ? L(`작업이 밤새 돌아갈 준비를 마쳤어요. 연구원이 "서버 하나도 안 놀리네" 한다. 별 ${z.end.stars}개, ${z.end.pay.toLocaleString()}원.`, `The jobs are set to run overnight. The researcher says, "Not a single server idle." ${z.end.stars} stars, ${z.end.pay.toLocaleString()} won.`) : L("이 판은 다 실었어요. 다음 판.", "This batch is loaded. Next one.");
    const JOBC = ["#38bdf8", "#a78bfa", "#f472b6", "#fb923c", "#4ade80", "#facc15", "#f87171", "#2dd4bf", "#c084fc", "#60a5fa"];
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const P = c.ps[c.i], lo = loads(c), left = P.sz.length - Object.keys(c.at).length;
        parts.push(el("p", "letter", L(`판 ${c.i + 1}/2. 작업을 누르고 서버를 누르면 실려요. 실린 작업을 누르면 내려와요. 서버 ${P.k}대, 한 대에 ${P.cap}GB까지. 남은 작업 ${left}개, 틀린 점검 ${c.miss}번.`, `Batch ${c.i + 1}/2. Tap a job, then a server to load it. Tap a loaded job to take it off. ${P.k} servers, ${P.cap} GB each. Jobs left: ${left}, wrong checks: ${c.miss}.`)));
        const chip = j => { const b = el("button", null, `${P.sz[j]}GB`); b.type = "button"; b.dataset.job = j; b.style.cssText = `margin:2px;padding:4px 8px;border-radius:6px;font-weight:700;color:#0f172a;background:${JOBC[j % JOBC.length]};border:3px solid ${c.pick === j ? "#fde047" : "transparent"};white-space:nowrap`; b.onclick = () => { sel(j); open(); }; return b; };
        const tray = el("div"); tray.style.cssText = "display:flex;flex-wrap:wrap;justify-content:center;min-height:34px;margin:4px 0;padding:4px;border:1px dashed #475569;border-radius:8px";
        P.sz.forEach((_, j) => { if (!(j in c.at)) tray.append(chip(j)); });
        if (!left) tray.append(el("span", "sub", L("대기열이 비었어요", "Queue empty")));
        parts.push(tray);
        const rack = el("div"); rack.style.cssText = "display:flex;flex-direction:column;gap:6px;margin:6px 0";
        for (let s = 0; s < P.k; s++) {
          const row = el("div"); row.dataset.server = s; row.style.cssText = `display:flex;align-items:center;gap:4px;padding:6px;border-radius:8px;background:#1e293b;border:2px solid ${c.pick >= 0 && lo[s] + P.sz[c.pick] <= P.cap ? "#fde047" : "#334155"};cursor:pointer`;
          row.onclick = e => { if (e.target.dataset.job != null) return; const r = put(s); if (r === "full") note = L(`서버 ${s + 1}에 자리가 모자라요.`, `Server ${s + 1} doesn't have room.`); open(); };
          row.append(el("b", null, `#${s + 1}`));
          P.sz.forEach((_, j) => { if (c.at[j] === s) row.append(chip(j)); });
          const sp = el("span", "sub", `${lo[s]}/${P.cap}`); sp.style.marginLeft = "auto"; row.append(sp);
          rack.append(row);
        }
        parts.push(rack);
        const r2 = el("div", "row");
        const cb = btn(L("✅ 점검", "✅ Check"), () => { const z = check(); if (z?.done) note = doneMsg(z); else if (z) note = L(`아직 작업 ${z.left}개가 대기열에 있어요. 서버를 더 받을 수는 없어요.`, `${z.left} jobs still in the queue. No extra servers.`); open(); }); cb.dataset.go = "check"; r2.append(cb);
        const rs = btn(L("🔄 다 내리기", "🔄 Unload all"), () => { reset(); open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (c.friend && c.hinted !== c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); if (z) note = L(`${jo(nm(c.friend), "이", "가")} ${z.off ? `작업 ${z.off}개를 내리고 ` : ""}큰 작업 하나를 맞는 서버에 실었어요. "작은 것끼리 짝을 맞춰서 빈틈을 메워야 해."`, `${nm(c.friend)} ${z.off ? `takes off ${z.off} job(s) and ` : ""}loads one big job onto the right server. "Pair the small ones to fill the gaps."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개, 번 돈 ${S.earned.toLocaleString()}원`, `${S.n} weeks, ${S.stars} stars, earned ${S.earned.toLocaleString()} won`)));
      if (!isDay()) { parts.push(el("p", null, L("목요일 9~12시, KI빌딩 서버실에서 밤새 돌릴 학습 작업을 서버에 나눠 실을 학생을 찾아요.", "Thursdays 09:00-12:00, the KI Building server room needs a student to pack overnight training jobs onto servers."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 작업은 다 실었어요. 서버 팬 소리가 고르다.", "This week's jobs are loaded. The server fans hum evenly."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("서버 배치는 9~12시예요.", "Server packing runs 09:00-12:00."))); return frame(parts); }
      parts.push(el("p", null, L("연구원: \"오늘 밤 쓸 수 있는 서버가 딱 이만큼이야. 대기열 순서대로 넣거나 큰 것부터 막 넣으면 꼭 하나가 남더라. 빈틈 없이 다 실어 줘.\"", "Researcher: \"This is exactly how many servers we get tonight. Load the queue in order, or just biggest first, and one job always gets left over. Pack them all with no gaps.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("🖥️ 대기열 받기", "🖥️ Get the queue"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.d !== CODE || !isDay()) return;
      const card = document.getElementById("card"), rw = card?.querySelector(".row"); if (!rw || card.hidden) return;
      card.querySelector("#gpupack-card")?.remove();
      const box = el("div", "fact"); box.id = "gpupack-card";
      const b = btn(L("🖥️ GPU 서버 배치 알바", "🖥️ GPU server packing shift"), () => { K.closeCard?.(); open(); }); b.style.color = ""; box.append(b); rw.before(box);
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🎚️", color: "#38bdf8", t: L("GPU 작업 싣는 중", "Packing GPU jobs"), m: L(`판 ${S.cur.i + 1}/2`, `Batch ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 12) return null;
      return { ic: "🎚️", color: "#38bdf8", t: L("GPU 서버 배치 알바", "GPU server packing shift"), m: L("목 9~12시, KI빌딩(E4)", "Thu 09:00-12:00, KI Building (E4)"), go: open, later: h() < 7 };
    });
    K.gpuPack = { open, start, sel, put, check, reset, hint, cur, solve, firstFit, ffd, fewest, make, get state() { return S; } };
  });
})();
