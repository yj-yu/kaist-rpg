/* campus-thermoroom.js: 🌡️ 용전 가양 경로당 겨울 난방 기록 되살리기 봉사. 수요일 10~13시, 주마다 한 번, 용전 가양 300m 안.
   - 방마다 막대 온도계가 붙어 있었는데 지난주 기록지가 물에 젖어 눈금이 지워졌다. 남은 건 줄마다, 칸마다 빨갛게 찬 눈금 수뿐.
   - 온도계는 둥근 아래 끝(구)부터 끊김 없이 찬다(thermometers 퍼즐). 줄, 칸 수에 맞게 온도계마다 어디까지 찼는지 되살린다.
   - make는 답이 하나뿐인 판만 낸다(5x5, 6x6). 칸을 누르면 그 온도계가 거기까지 차고, 맨 위 찬 칸을 다시 누르면 한 칸 내려간다.
   - 점검에서 한 번까지 틀리면 판마다 별 하나. 친구(우정 1단계)와 오면 판마다 한 번 온도계 하나를 맞게 채워 준다(why thermoRoom, 우정 +2, 별 둘 +3). 봉사 2시간.
   이벤트 thermoRoom {stars, friend, first}
   API: KRPG.thermoRoom = {open(), start(friend), tap(cell), check(), reset(), hint(), cur(), counts, solve, make, state}
   저장 "kaist.thermoroom.v1"  끄기 ?thermoroom=0, 시험 ?thermoroomany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]thermoroom=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.thermoroom.v1", ANY = /[?&]thermoroomany=1\b/.test(location.search), PLACE = "yongjeon-gayang";
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };

  // P: {n, th: [[구 칸, ..., 끝 칸]], rows[], cols[]}, 채움 lv[]: 온도계마다 찬 칸 수
  function counts(P, lv) {
    const n = P.n, r = new Array(n).fill(0), c = new Array(n).fill(0);
    P.th.forEach((t, i) => { for (let k = 0; k < lv[i]; k++) { r[(t[k] / n) | 0]++; c[t[k] % n]++; } });
    return { r, c };
  }
  // 답 개수(2에서 멈춤)와 첫 답
  function solve(P, cap = 2) {
    const n = P.n, m = P.th.length, r = new Array(n).fill(0), c = new Array(n).fill(0), rr = new Array(n).fill(0), cc = new Array(n).fill(0);
    for (const t of P.th) for (const x of t) { rr[(x / n) | 0]++; cc[x % n]++; }
    const lv = new Array(m).fill(0); let cnt = 0, first = null;
    const ok = () => { for (let i = 0; i < n; i++) if (r[i] > P.rows[i] || r[i] + rr[i] < P.rows[i] || c[i] > P.cols[i] || c[i] + cc[i] < P.cols[i]) return false; return true; };
    function go(i) {
      if (cnt >= cap) return;
      if (i === m) { cnt++; if (!first) first = lv.slice(); return; }
      const t = P.th[i];
      for (const x of t) { rr[(x / n) | 0]--; cc[x % n]--; }
      for (let k = 0; k <= t.length; k++) {
        if (k > 0) { const x = t[k - 1]; r[(x / n) | 0]++; c[x % n]++; }
        lv[i] = k; if (ok()) go(i + 1); if (cnt >= cap) break;
      }
      for (let k = Math.min(lv[i], t.length); k > 0; k--) { const x = t[k - 1]; r[(x / n) | 0]--; c[x % n]--; }
      lv[i] = 0;
      for (const x of t) { rr[(x / n) | 0]++; cc[x % n]++; }
    }
    go(0);
    return { count: cnt, sol: first };
  }
  function make(seed) {
    let v = mix("thr" + seed); const R = q => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % q; };
    const one = n => {
      for (let t = 0; t < 3000; t++) {
        const own = new Array(n * n).fill(-1), th = [];
        const order = Array.from({ length: n * n }, (_, i) => i); for (let i = order.length - 1; i > 0; i--) { const j = R(i + 1); [order[i], order[j]] = [order[j], order[i]]; }
        let bad = false;
        for (const s of order) {
          if (own[s] >= 0) continue;
          const want = 2 + R(3), path = [s]; own[s] = th.length;
          while (path.length < want) {
            const a = path[path.length - 1], ns = [a - n, a + n, a % n ? a - 1 : -1, a % n < n - 1 ? a + 1 : -1].filter(b => b >= 0 && b < n * n && own[b] < 0);
            if (!ns.length) break; const b = ns[R(ns.length)]; own[b] = th.length; path.push(b);
          }
          if (path.length < 2) { bad = true; break; }
          th.push(path);
        }
        if (bad) continue;
        const lv = th.map(p => R(p.length + 1));
        if (lv.filter((k, i) => k > 0 && k < th[i].length).length < 2) continue;
        const P = { n, th }; const z = counts(P, lv); P.rows = z.r; P.cols = z.c;
        const fill = P.rows.reduce((x, y) => x + y, 0); if (fill < n * n * 0.35 || fill > n * n * 0.65 || [...P.rows, ...P.cols].filter(x => x === 0 || x === n).length > 2) continue;
        const S = solve(P); if (S.count !== 1) continue;
        P.sol = S.sol; return P;
      }
      return null;
    };
    const p = one(5), q = one(6);
    return p && q ? [p, q] : null;
  }

  let S = { week: null, n: 0, stars: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 11, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const jo = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 0xac00; return w + (c >= 0 && c < 11172 && !(c % 28) ? b : a); };
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const isDay = () => ANY || cal().weekday === 3;
    const isTime = () => ANY || (isDay() && h() >= 10 && h() < 13);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime() || !near()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const ps = make(wk()); if (!ps) return null;
      S.cur = { ps, i: 0, lv: new Array(ps[0].th.length).fill(0), stars: 0, friend, hinted: -1, miss: 0 };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    const whose = (P, x) => { for (let i = 0; i < P.th.length; i++) { const k = P.th[i].indexOf(x); if (k >= 0) return [i, k]; } return [-1, -1]; };
    function tap(x) {
      const c = S.cur; if (!c) return null; const P = c.ps[c.i], [i, k] = whose(P, +x); if (i < 0) return null;
      c.lv[i] = c.lv[i] === k + 1 ? k : k + 1; save(); return c.lv[i];
    }
    function check() {
      const c = S.cur; if (!c) return null; const P = c.ps[c.i], z = counts(P, c.lv);
      const bad = z.r.some((x, i) => x !== P.rows[i]) || z.c.some((x, i) => x !== P.cols[i]);
      if (bad) { c.miss++; save(); return { rows: z.r.filter((x, i) => x !== P.rows[i]).length, cols: z.c.filter((x, i) => x !== P.cols[i]).length, miss: c.miss }; }
      const st = c.miss <= 1 ? 1 : 0, res = { done: true, miss: c.miss, star: st };
      c.stars += st; c.i++; c.miss = 0;
      if (c.i < 2) { c.lv = new Array(c.ps[c.i].th.length).fill(0); save(); return res; }
      const stars = c.stars;
      S.cur = null; S.n++; S.stars += stars; S.last = { day: d(), stars, friend: c.friend }; save();
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "thermoRoom");
      K.rpg?.addXP?.(25 + stars * 12, L("경로당 난방 기록 봉사", "Senior center heating log volunteering"));
      K.emit("thermoRoom", { stars, friend: c.friend, first: S.n === 1 });
      return { ...res, end: { stars } };
    }
    function reset() { const c = S.cur; if (!c) return false; c.lv.fill(0); save(); return true; }
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted === c.i) return null; const P = c.ps[c.i];
      let i = P.sol.findIndex((s, j) => s !== c.lv[j] && s > 0); if (i < 0) i = P.sol.findIndex((s, j) => s !== c.lv[j]); if (i < 0) return null;
      c.lv[i] = P.sol[i]; c.hinted = c.i; save(); return { th: i, lv: P.sol[i] };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "thermoroom"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🌡️ 경로당 난방 기록", "🌡️ Senior center heating log")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const doneMsg = z => z.end ? L(`어르신들이 되살린 기록지를 돌려 보며 "그날 작은방이 추웠지" 하고 맞장구친다. 귤 한 봉지를 쥐여 주신다. 별 ${z.end.stars}개, 봉사 2시간.`, `The seniors pass the restored log around: "Right, the small room was cold that day." They press a bag of tangerines into your hands. ${z.end.stars} stars, 2 volunteer hours.`) : L("이 기록지는 맞아요. 다음 장.", "This sheet is right. Next one.");
    const why = z => L(`안 맞는 줄 ${z.rows}개, 칸 ${z.cols}개예요.`, `${z.rows} rows and ${z.cols} columns don't match.`);
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const P = c.ps[c.i], n = P.n, G = 44, W = G * n, z = counts(P, c.lv);
        const own = new Array(n * n), pos = new Array(n * n); P.th.forEach((t, i) => t.forEach((x, k) => { own[x] = i; pos[x] = k; }));
        parts.push(el("p", "letter", L(`기록지 ${c.i + 1}/2. 오른쪽과 아래 숫자는 그 줄, 그 칸에 찬 눈금 수예요. 온도계는 동그란 끝부터 이어서 차요. 칸을 누르면 거기까지 차고, 맨 위 찬 칸을 다시 누르면 한 칸 내려가요. 틀린 점검 ${c.miss}번.`, `Sheet ${c.i + 1}/2. Numbers on the right and bottom are how many cells are filled in that row or column. Each thermometer fills from its round bulb without gaps. Tap a cell to fill up to it; tap the top filled cell again to lower it one step. Wrong checks: ${c.miss}.`)));
        const box = el("div"); box.style.cssText = `position:relative;width:${W + 30}px;height:${W + 26}px;margin:6px auto`;
        const xy = x => [(x % n) * G + G / 2, ((x / n) | 0) * G + G / 2];
        let svg = `<svg width="${W + 30}" height="${W + 26}" style="position:absolute;left:0;top:0">`;
        for (let x = 0; x < n * n; x++) svg += `<rect x="${(x % n) * G + 1}" y="${((x / n) | 0) * G + 1}" width="${G - 2}" height="${G - 2}" rx="4" fill="#1e293b"/>`;
        P.th.forEach((t, i) => {
          const pts = t.map(xy).map(p => p.join(",")).join(" ");
          svg += `<polyline points="${pts}" fill="none" stroke="#cbd5e1" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/>`;
          if (c.lv[i] > 0) { const f = t.slice(0, c.lv[i]).map(xy); if (f.length === 1) f.push(f[0]); svg += `<polyline points="${f.map(p => p.join(",")).join(" ")}" fill="none" stroke="#ef4444" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>`; }
          const [bx, by] = xy(t[0]); svg += `<circle cx="${bx}" cy="${by}" r="13" fill="${c.lv[i] > 0 ? "#ef4444" : "#cbd5e1"}" stroke="#64748b" stroke-width="2"/>`;
        });
        for (let i = 0; i < n; i++) {
          svg += `<text x="${W + 8}" y="${i * G + G / 2 + 5}" font-size="15" font-weight="700" fill="${z.r[i] === P.rows[i] ? "#86efac" : z.r[i] > P.rows[i] ? "#fca5a5" : "#fef3c7"}">${P.rows[i]}</text>`;
          svg += `<text x="${i * G + G / 2 - 4}" y="${W + 19}" font-size="15" font-weight="700" fill="${z.c[i] === P.cols[i] ? "#86efac" : z.c[i] > P.cols[i] ? "#fca5a5" : "#fef3c7"}">${P.cols[i]}</text>`;
        }
        box.innerHTML = svg + "</svg>";
        for (let x = 0; x < n * n; x++) {
          const b = el("button"); b.type = "button"; b.dataset.cell = x; b.setAttribute("aria-label", L(`온도계 ${own[x] + 1}, ${pos[x] + 1}번째 눈금`, `Thermometer ${own[x] + 1}, mark ${pos[x] + 1}`));
          b.style.cssText = `position:absolute;left:${(x % n) * G}px;top:${((x / n) | 0) * G}px;width:${G}px;height:${G}px;padding:0;background:transparent;border:0`;
          b.onclick = () => { tap(x); open(); }; box.append(b);
        }
        parts.push(box);
        const r2 = el("div", "row");
        const cb = btn(L("✅ 점검", "✅ Check"), () => { const q = check(); if (q?.done) note = doneMsg(q); else if (q) note = why(q); open(); }); cb.dataset.go = "check"; r2.append(cb);
        const rs = btn(L("🔄 비우기", "🔄 Clear"), () => { reset(); open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (c.friend && c.hinted !== c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const q = hint(); if (q) note = L(`${jo(nm(c.friend), "이", "가")} 온도계 하나를 맞게 채워 줬어요. "숫자가 0인 줄부터 지워. 그 줄을 지나는 온도계는 거기서 멈춰야 하니까."`, `${nm(c.friend)} fills one thermometer correctly. "Start from the rows with 0. Any thermometer crossing them has to stop before that."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개`, `${S.n} weeks, ${S.stars} stars`)));
      if (!isDay()) { parts.push(el("p", null, L("수요일 10~13시, 가양동 경로당이 지워진 난방 기록지를 되살릴 봉사자를 찾아요.", "Wednesdays 10:00-13:00, a Gayang-dong senior center needs helpers to restore smudged heating logs."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 기록지는 다 됐어요. 보일러가 조용히 돌아가요.", "This week's logs are done. The boiler hums quietly."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("경로당 봉사는 10~13시예요.", "Senior center volunteering runs 10:00-13:00."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L("용전, 가양 동네로 가요.", "Head to Yongjeon and Gayang."))); return frame(parts); }
      parts.push(el("p", null, L("경로당 총무 어르신: \"방마다 온도계를 매일 적었는데 주전자 물이 쏟아져서 눈금이 다 번졌어. 줄마다 몇 칸 찼는지 합계만 남았네. 보건소에 내야 하는데 좀 맞춰 줄 수 있나?\"", "The center's elderly treasurer: \"We logged every room's thermometer daily, but the kettle spilled and the marks ran. Only the row and column totals survived. The health center wants it. Could you piece it back?\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("🌡️ 기록지 받기", "🌡️ Take the logs"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🌡️", color: "#ef4444", t: L("난방 기록 되살리는 중", "Restoring heating logs"), m: L(`기록지 ${S.cur.i + 1}/2`, `Sheet ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 13) return null;
      return { ic: "🌡️", color: "#ef4444", t: L("경로당 난방 기록 봉사", "Senior center heating log volunteering"), m: L("수 10~13시, 용전 가양", "Wed 10:00-13:00, Yongjeon-Gayang"), go: open, later: h() < 8 };
    });
    K.thermoRoom = { open, start, tap, check, reset, hint, cur, counts, solve, make, get state() { return S; } };
  });
})();
