/* campus-fleamat.js: 🪆 유등천 둔치 벼룩시장 돗자리 자리 배치 봉사. 화요일 15~18시, 주마다 한 번, 중구 남쪽 300m 안.
   - 둔치 칸이 네모난 구역으로 나뉘어 있다. 숫자가 적힌 구역엔 그 수만큼 돗자리를 편다(헤야와케 퍼즐, Heyawake).
   - 돗자리끼리 변으로 붙으면 안 되고, 빈 땅은 모두 이어져야 한다. 가로나 세로로 빈 땅이 곧게 이어지며 구역 경계를 둘 넘으면 안 된다(자전거가 내달리지 못하게).
   - 판 둘(5x5, 6x6). 답이 하나뿐이고 남은 숫자 하나라도 빼면 답이 여럿이 되는 판만 낸다.
   - 칸을 누르면 돗자리, 빈 땅 표시, 모름 차례. 모름은 빈 땅으로 친다. 한 번까지 틀리면 판마다 별 하나.
   - 친구(우정 1단계)와 오면 판마다 한 번 구역 하나를 다 맞춰 준다. 봉사 2시간, 우정 +2(별 둘 +3).
   이벤트 fleaMat {stars, friend, first}
   API: KRPG.fleaMat = {open(), start(friend), cycle(p), check(), reset(), hint(), cur(), linesOk, valid, solve, make, state}
   저장 "kaist.fleamat.v1"  끄기 ?fleamat=0, 시험 ?fleamatany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]fleamat=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.fleamat.v1", ANY = /[?&]fleamatany=1\b/.test(location.search), PLACE = "junggu-south";
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const nbr = (n, p) => { const x = p % n, y = (p / n) | 0, o = []; if (x > 0) o.push(p - 1); if (x < n - 1) o.push(p + 1); if (y > 0) o.push(p - n); if (y < n - 1) o.push(p + n); return o; };
  // 가로세로 줄마다 빈 칸(0)이 이어진 토막이 구역 경계를 둘 넘으면 안 됨. 모르는 칸(-1)과 돗자리(1)는 토막을 끊음
  function linesOk(n, room, g) {
    for (let t = 0; t < 2; t++) for (let a = 0; a < n; a++) { let ch = 0, prev = -1; for (let b = 0; b < n; b++) { const p = t ? b * n + a : a * n + b; if (g[p] !== 0) { ch = 0; prev = -1; continue; } if (prev >= 0 && room[p] !== room[prev]) { if (++ch >= 2) return false; } prev = p; } }
    return true;
  }
  // 어긴 토막 수
  function linesBad(n, room, g) { let bad = 0; for (let t = 0; t < 2; t++) for (let a = 0; a < n; a++) { let ch = 0, prev = -1; for (let b = 0; b < n; b++) { const p = t ? b * n + a : a * n + b; if (g[p] !== 0) { ch = 0; prev = -1; continue; } if (prev >= 0 && room[p] !== room[prev] && ++ch === 2) bad++; prev = p; } } return bad; }
  function whitesOk(n, g) { const s0 = g.findIndex(x => x !== 1); if (s0 < 0) return false; const seen = new Set([s0]), st = [s0]; while (st.length) { const u = st.pop(); for (const t of nbr(n, u)) if (g[t] !== 1 && !seen.has(t)) { seen.add(t); st.push(t); } } return seen.size === g.filter(x => x !== 1).length; }
  // g: 1 돗자리, 0 빈 땅. num[r]: 구역 r의 돗자리 수(-1 없음)
  function valid(n, room, num, g) {
    for (let p = 0; p < n * n; p++) if (g[p] === 1 && nbr(n, p).some(t => g[t] === 1)) return false;
    const cnt = num.map(() => 0); g.forEach((v, p) => { if (v === 1) cnt[room[p]]++; });
    if (num.some((k, r) => k >= 0 && cnt[r] !== k)) return false;
    const w = g.map(x => x === 1 ? 1 : 0); return linesOk(n, room, w) && whitesOk(n, w);
  }
  function solve(n, room, num, lim = 2) {
    const N = n * n, g = new Array(N).fill(-1), cnt = num.map(() => 0), left = num.map(() => 0); room.forEach(r => left[r]++);
    let out = 0, first = null, steps = 0;
    const go = p => {
      if (out >= lim) return; if (++steps > 300000) { out = lim; return; }
      if (p === N) { if (valid(n, room, num, g)) { out++; if (!first) first = g.slice(); } return; }
      const r = room[p]; left[r]--;
      for (const v of [0, 1]) {
        if (v === 1 && ((p % n > 0 && g[p - 1] === 1) || (p >= n && g[p - n] === 1))) continue;
        g[p] = v; cnt[r] += v;
        const ok = num[r] < 0 || (cnt[r] <= num[r] && cnt[r] + left[r] >= num[r]);
        // 이 칸에서 끝나는 가로, 세로 빈 땅 토막만 확인하면 충분
        if (ok && linesOk(n, room, g)) {
          go(p + 1);
        }
        g[p] = -1; cnt[r] -= v;
      }
      left[r]++;
    };
    go(0); return { cnt: out, first, steps };
  }
  function make(seed) {
    let v = mix("hy1" + seed); const R = q => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % q; };
    const rooms = n => { const room = new Array(n * n).fill(0); let k = 0; const cut = (x0, y0, w, h) => { const a = w * h; if (a <= 4 || (a <= 8 && R(3) === 0)) { for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) room[y * n + x] = k; k++; return; } const vert = w > h || (w === h && R(2)); if (vert) { const c = 1 + R(w - 1); cut(x0, y0, c, h); cut(x0 + c, y0, w - c, h); } else { const c = 1 + R(h - 1); cut(x0, y0, w, c); cut(x0, y0 + c, w, h - c); } }; cut(0, 0, n, n); return { room, k }; };
    const one = n => {
      for (let t = 0; t < 1500; t++) {
        const { room, k } = rooms(n), N = n * n, g = new Array(N).fill(0), ord = [...Array(N).keys()];
        for (let i = ord.length - 1; i > 0; i--) { const j = R(i + 1); [ord[i], ord[j]] = [ord[j], ord[i]]; }
        const can = p => !g[p] && !nbr(n, p).some(u => g[u]) && (g[p] = 1, whitesOk(n, g) ? (g[p] = 0, true) : (g[p] = 0, false));
        // 줄 규칙을 어기는 토막을 가장 많이 줄이는 자리부터 돗자리
        for (let fix = 0; fix < N; fix++) {
          const b0 = linesBad(n, room, g); if (!b0) break;
          let best = -1, bb = b0; for (const p of ord) if (can(p)) { g[p] = 1; const x = linesBad(n, room, g); g[p] = 0; if (x < bb) { bb = x; best = p; } }
          if (best < 0) break; g[best] = 1;
        }
        // 몇 개 더 무작위로(규칙 안 깨는 것만)
        const extra = R(3); let ex = 0; for (const p of ord) { if (ex >= extra) break; if (can(p)) { g[p] = 1; if (linesBad(n, room, g)) g[p] = 0; else ex++; } }
        if (!linesOk(n, room, g)) continue;
        const num = Array.from({ length: k }, (_, r) => g.filter((x, p) => x && room[p] === r).length);
        if (solve(n, room, num).cnt !== 1) continue;
        const o2 = [...num.keys()]; for (let i = o2.length - 1; i > 0; i--) { const j = R(i + 1); [o2[i], o2[j]] = [o2[j], o2[i]]; }
        for (const r of o2) { const x = num[r]; num[r] = -1; if (solve(n, room, num).cnt !== 1) num[r] = x; }
        return { n, room, num, sol: g };
      }
      return null;
    };
    const p = one(5), q = one(6);
    return p && q ? [p, q] : null;
  }

  // 플레이어 칸: -1 모름, 1 돗자리, 0 빈 땅 표시
  const asG = g => g.map(x => x === 1 ? 1 : 0);
  let S = { week: null, n: 0, stars: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 16, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const isDay = () => ANY || cal().weekday === 2;
    const isTime = () => ANY || (isDay() && h() >= 15 && h() < 18);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    const blank = P => new Array(P.n * P.n).fill(-1);
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime() || !near()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const ps = make(wk()); if (!ps) return null;
      S.cur = { ps, i: 0, g: blank(ps[0]), stars: 0, friend, hinted: -1, miss: 0 };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function cycle(p) { const c = S.cur; p = +p; if (!c) return null; const P = c.ps[c.i]; if (!(p >= 0 && p < P.n * P.n)) return null; c.g[p] = c.g[p] < 0 ? 1 : c.g[p] === 1 ? 0 : -1; save(); return c.g[p]; }
    function check() {
      const c = S.cur; if (!c) return null; const P = c.ps[c.i];
      if (!c.g.some(x => x === 1)) return { blank: true };
      if (!valid(P.n, P.room, P.num, asG(c.g))) { c.miss++; save(); return { wrong: true, miss: c.miss }; }
      const st = c.miss <= 1 ? 1 : 0, res = { done: true, miss: c.miss, star: st };
      c.stars += st; c.i++; c.miss = 0;
      if (c.i < 2) { c.g = blank(c.ps[c.i]); save(); return res; }
      const stars = c.stars;
      S.cur = null; S.n++; S.stars += stars; S.last = { day: d(), stars, friend: c.friend }; save();
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "fleaMat");
      K.rpg?.addXP?.(25 + stars * 12, L("벼룩시장 자리 봉사", "Flea market layout volunteering"));
      K.emit("fleaMat", { stars, friend: c.friend, first: S.n === 1 });
      return { ...res, end: { stars } };
    }
    function reset() { const c = S.cur; if (!c) return false; c.g = blank(c.ps[c.i]); save(); return true; }
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted === c.i) return null; const P = c.ps[c.i];
      let best = -1, bo = 0; P.num.forEach((_, r) => { let o = 0; P.room.forEach((rr, p) => { if (rr === r && (c.g[p] === 1) !== (P.sol[p] === 1)) o++; else if (rr === r && c.g[p] < 0) o += 0.5; }); if (o > bo) { bo = o; best = r; } });
      if (best < 0) return null;
      P.room.forEach((rr, p) => { if (rr === best) c.g[p] = P.sol[p] ? 1 : 0; });
      c.hinted = c.i; save(); return { mats: P.sol.filter((x, p) => x && P.room[p] === best).length };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "fleamat"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🪆 유등천 둔치 벼룩시장", "🪆 Yudeungcheon riverside flea market")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const doneMsg = z => z.end ? L(`돗자리를 다 펴자 손님들이 구불구불 천천히 둘러본다. 시장 반장님: "자전거도 안 끼어들고 통로도 다 이어졌네." 별 ${z.end.stars}개, 봉사 2시간.`, `With every mat laid, shoppers wander slowly along winding aisles. Market leader: "No bikes cutting through, and every aisle connects." ${z.end.stars} stars, 2 volunteer hours.`) : L("이쪽 둔치는 다 폈어요. 다리 밑 둔치로.", "This stretch is set. On to the one under the bridge.");
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const P = c.ps[c.i], n = P.n, top = new Map();
        P.room.forEach((r, p) => { if (!top.has(r)) top.set(r, p); });
        parts.push(el("p", "letter", L(`둔치 ${c.i + 1}/2. 숫자 적힌 구역엔 그 수만큼 돗자리를 펴요. 돗자리끼리 옆으로 붙으면 안 되고, 빈 땅은 다 이어져야 해요. 빈 땅이 곧게 이어지며 굵은 경계를 둘 넘으면 자전거가 내달려요. 칸을 누르면 돗자리, 빈 땅, 모름 차례. 틀린 확인 ${c.miss}번.`, `Stretch ${c.i + 1}/2. A numbered zone gets that many mats. Mats can't touch side by side, and open ground must all connect. An open straight line crossing two bold borders lets bikes race through. Tap a square: mat, open, unknown. Wrong checks: ${c.miss}.`)));
        const box = el("div"); box.style.cssText = `display:grid;grid-template-columns:repeat(${n},46px);gap:0;margin:8px auto;width:max-content;background:#365314;padding:5px;border-radius:10px`;
        for (let p = 0; p < n * n; p++) {
          const x = p % n, y = (p / n) | 0, v = c.g[p], r = P.room[p], t = btn("", () => { cycle(p); open(); }); t.dataset.sq = p;
          const num = top.get(r) === p && P.num[r] >= 0 ? `<small style="position:absolute;left:3px;top:1px;font-size:12px;font-weight:900;color:#1a2e05">${P.num[r]}</small>` : "";
          t.innerHTML = num + (v === 1 ? "🟥" : v === 0 ? "○" : "");
          const bd = (q, ok) => ok && P.room[q] === r ? "1px solid #a3e635" : "3px solid #1a2e05";
          t.style.cssText = `position:relative;width:46px;height:46px;padding:0;border-radius:0;font-size:18px;color:#3f6212;background:${v === 1 ? "#fca5a5" : v === 0 ? "#ecfccb" : "#bef264"};border-top:${bd(p - n, y > 0)};border-bottom:${bd(p + n, y < n - 1)};border-left:${bd(p - 1, x > 0)};border-right:${bd(p + 1, x < n - 1)}`;
          box.append(t);
        }
        parts.push(box);
        const r2 = el("div", "row");
        const cb = btn(L("✅ 시장 열어 보기", "✅ Open the market"), () => { const z = check(); if (z?.done) note = doneMsg(z); else if (z?.blank) note = L("아직 편 돗자리가 없어요.", "No mats laid yet."); else if (z) note = L("손님을 들여 보니 어딘가 막히거나 자전거가 쌩 지나간다. 반장님: \"돗자리 수나 통로를 다시 봐요.\"", "Shoppers get stuck somewhere, or a bike zips straight through. Leader: \"Check the mat counts and the aisles.\""); open(); }); cb.dataset.go = "check"; r2.append(cb);
        const rs = btn(L("🔄 처음부터", "🔄 Restart"), () => { reset(); open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (c.friend && c.hinted !== c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); if (z) note = L(`${nm(c.friend)}: 구역 하나는 내가 폈어(돗자리 ${z.mats}장). "0 구역은 다 빈 땅이고, 좁은 구역에 숫자가 크면 칸을 하나 걸러 펴야 해."`, `${nm(c.friend)}: I laid out one zone (${z.mats} mats). "A 0 zone is all open, and a big number in a narrow zone means every other square."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개`, `${S.n} weeks, ${S.stars} stars`)));
      if (!isDay()) { parts.push(el("p", null, L("화요일 15~18시, 유등천 둔치 벼룩시장에서 돗자리 자리 잡을 봉사자를 찾아요.", "Tuesdays 15:00-18:00, the Yudeungcheon flea market needs volunteers to lay out mats."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 시장은 자리가 다 잡혔어요. 흥정 소리가 둔치에 퍼진다.", "This week's market is laid out. Haggling drifts along the riverbank."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("자리 잡기는 15~18시예요.", "Layout runs 15:00-18:00."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L("중구 남쪽 유등천 둔치로 가요.", "Head to the Yudeungcheon riverbank in southern Jung-gu."))); return frame(parts); }
      parts.push(el("p", null, L("시장 반장님: \"구역마다 들어올 집 수가 정해져 있어요. 돗자리끼리 붙으면 물건이 섞이고, 통로가 끊기면 손님이 못 돌아요. 길이 너무 곧게 뚫리면 자전거가 쌩 지나가서 위험하고요.\"", "Market leader: \"Each zone has a set number of sellers. Mats side by side mix up the goods, and broken aisles strand shoppers. A path that runs too straight lets bikes zip through, which is dangerous.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("🪆 배치도 받기", "🪆 Take the layout"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🪆", color: "#4d7c0f", t: L("벼룩시장 자리 잡는 중", "Laying out the flea market"), m: L(`둔치 ${S.cur.i + 1}/2`, `Stretch ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 18) return null;
      return { ic: "🪆", color: "#4d7c0f", t: L("벼룩시장 자리 봉사", "Flea market layout volunteering"), m: L("화 15~18시, 중구 남쪽", "Tue 15:00-18:00, southern Jung-gu"), go: open, later: h() < 13 };
    });
    K.fleaMat = { open, start, cycle, check, reset, hint, cur, linesOk, valid, solve, make, get state() { return S; } };
  });
})();
