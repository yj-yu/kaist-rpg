/* campus-thinning.js: 🌲 보문산 숲 가꾸기 조사 봉사. 일요일 13~17시, 중구 남쪽 동네에서 주마다 한 번.
   - 산림 해설가를 따라 빽빽한 숲 조각(구획) 둘에서 솎아 낼 나무에 끈을 단다(베는 건 나중에 작업반이 한다).
     나무마다 가슴높이 지름(cm)이 있고, 가지가 퍼지는 품(수관 반지름)은 지름에 비례한다. 두 나무의 품이 겹치면 서로 햇빛을 빼앗는다.
     남은 나무끼리 품이 하나도 겹치지 않게 끈을 달고, 남은 나무의 지름 제곱 합(자라는 힘, 탄소 흡수에 비례)을 크게 한다. 보호수는 못 벤다.
   - make는 "큰 나무부터 남기기"가 손해인 구획만 낸다. 최대면 별 둘, 90% 이상이면 별 하나(구획 둘, 별 넷까지).
   - 친구(우정 1단계)와 오면 구획마다 꼭 솎아야 할 나무 하나를 짚어 준다(why thinning, 우정 +2, 별 넷이면 +3). 봉사 시간 2시간(volunteerhours).
   이벤트 thinning {stars, friend, first}
   API: KRPG.thinning = {open(), start(friend), mark(i), done(), hint(), cur(), best, greedy, value, clash, make, state}  저장 "kaist.thinning.v1"  끄기 ?thinning=0, 시험 ?thinningany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]thinning=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.thinning.v1", ANY = /[?&]thinningany=1\b/.test(location.search), PLACE = "junggu-south", W = 100, CR = 0.9;
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const KINDS = [["소나무", "pine"], ["상수리나무", "sawtooth oak"], ["리기다소나무", "pitch pine"], ["굴참나무", "cork oak"], ["산벚나무", "wild cherry"]];
  const rad = t => t.dbh * CR / 2; // 그림 단위(구획 100 x 100) 수관 반지름
  const clash = (a, b) => Math.hypot(a.x - b.x, a.y - b.y) < rad(a) + rad(b);
  // 남긴 나무(keep 집합, 비트) 값. 품이 겹치면 -1
  function value(P, keep) {
    let v = 0; for (let i = 0; i < P.t.length; i++) { if (!(keep >> i & 1)) { if (P.t[i].old) return -1; continue; } for (let j = i + 1; j < P.t.length; j++) if (keep >> j & 1 && clash(P.t[i], P.t[j])) return -1; v += P.t[i].dbh * P.t[i].dbh; }
    return v;
  }
  function best(P) { let b = { v: -1, keep: 0 }; for (let k = 0; k < 1 << P.t.length; k++) { const v = value(P, k); if (v > b.v) b = { v, keep: k }; } return b; }
  function greedy(P) {
    const ord = P.t.map((t, i) => i).sort((a, b) => (P.t[b].old - P.t[a].old) || P.t[b].dbh - P.t[a].dbh); let keep = 0;
    for (const i of ord) if (P.t.every((u, j) => !(keep >> j & 1) || !clash(P.t[i], u))) keep |= 1 << i;
    return { v: value(P, keep), keep };
  }
  function make(seed) {
    let v = mix("th" + seed); const R = m => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % m; };
    const out = [];
    for (let tr = 0; tr < 800 && out.length < 2; tr++) {
      const n = 10 + R(3), t = [];
      for (let g = 0; g < 400 && t.length < n; g++) {
        const dbh = 12 + R(27), x = 10 + R(81), y = 10 + R(81);
        if (t.some(u => Math.hypot(u.x - x, u.y - y) < (u.dbh + dbh) * CR * 0.22)) continue; // 줄기끼리 너무 붙지 않게
        t.push({ x, y, dbh, k: R(KINDS.length), old: false });
      }
      if (t.length < n) continue;
      const P = { t };
      const edges = []; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (clash(t[i], t[j])) edges.push([i, j]);
      if (edges.length < n || edges.length > n * 2) continue;
      // 보호수 하나: 품이 겹치는 큰 나무
      const cand = t.map((u, i) => i).filter(i => edges.some(e => e.includes(i)) && t[i].dbh >= 26); if (!cand.length) continue;
      t[cand[R(cand.length)]].old = true;
      const b = best(P), g = greedy(P);
      if (b.v <= 0 || g.v >= b.v * 0.97) continue;
      let same = 0; for (let k = 0; k < 1 << n; k++) if (value(P, k) === b.v) same++; if (same !== 1) continue;
      out.push(P);
    }
    return out.length === 2 ? out : null;
  }
  let S = { week: null, n: 0, stars: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 14, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const isDay = () => ANY || cal().weekday === 0;
    const isTime = () => ANY || (isDay() && h() >= 13 && h() < 17);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime() || !near()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const ps = make(wk()); if (!ps) return null;
      S.cur = { ps, i: 0, keep: (1 << ps[0].t.length) - 1, stars: 0, friend, hinted: false };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    const P = () => S.cur.ps[S.cur.i];
    function mark(i) { const c = S.cur; if (!c || !(i >= 0 && i < P().t.length) || P().t[i].old) return null; c.keep ^= 1 << i; save(); return !(c.keep >> i & 1); }
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted) return null;
      const b = best(P()), i = P().t.findIndex((t, j) => !(b.keep >> j & 1) && c.keep >> j & 1); if (i < 0) return null;
      c.keep &= ~(1 << i); c.hinted = true; save(); return i;
    }
    const left = c => { const p = P(), out = []; for (let i = 0; i < p.t.length; i++) for (let j = i + 1; j < p.t.length; j++) if (c.keep >> i & 1 && c.keep >> j & 1 && clash(p.t[i], p.t[j])) out.push([i, j]); return out; };
    function done() {
      const c = S.cur; if (!c) return null;
      if (left(c).length) return { clash: left(c).length };
      const p = P(), v = value(p, c.keep), b = best(p), st = v === b.v ? 2 : v >= b.v * 0.9 ? 1 : 0;
      c.stars += st; c.i++; c.hinted = false; K.clock?.advance?.(70);
      const res = { v, best: b.v, stars: st, cut: p.t.length - p.t.filter((t, i) => c.keep >> i & 1).length };
      if (c.i >= c.ps.length) { res.end = finish(); return res; }
      c.keep = (1 << P().t.length) - 1; save(); return res;
    }
    function finish() {
      const c = S.cur; S.cur = null; S.n++; S.stars += c.stars;
      S.last = { day: d(), stars: c.stars, friend: c.friend }; save();
      if (c.friend) K.bonds?.add?.(c.friend, c.stars === 4 ? 3 : 2, "thinning");
      K.rpg?.addXP?.(30 + c.stars * 8, L("보문산 숲 가꾸기 조사", "Bomunsan forest survey"));
      K.emit("thinning", { stars: c.stars, friend: c.friend, first: S.n === 1 });
      return S.last;
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "thinning"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🌲 보문산 숲 가꾸기 조사", "🌲 Bomunsan forest survey")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const NS = "http://www.w3.org/2000/svg";
    function svg(c) {
      const p = P(), bad = new Set(left(c).flat()), s = document.createElementNS(NS, "svg");
      s.setAttribute("viewBox", `-12 -12 ${W + 24} ${W + 24}`); s.style.cssText = "width:100%;max-width:340px;background:#1f3a2a;border-radius:8px;display:block;margin:6px auto";
      p.t.forEach((t, i) => {
        const on = c.keep >> i & 1, g = document.createElementNS(NS, "g"); g.dataset.tree = i; g.style.cursor = t.old ? "default" : "pointer";
        const crown = document.createElementNS(NS, "circle"); crown.setAttribute("cx", t.x); crown.setAttribute("cy", t.y); crown.setAttribute("r", rad(t));
        crown.setAttribute("fill", on ? (bad.has(i) ? "rgba(248,113,113,0.28)" : "rgba(134,239,172,0.22)") : "none");
        crown.setAttribute("stroke", on ? (bad.has(i) ? "#f87171" : "#86efac") : "#64748b"); crown.setAttribute("stroke-width", "0.6"); if (!on) crown.setAttribute("stroke-dasharray", "2 2");
        const stem = document.createElementNS(NS, "circle"); stem.setAttribute("cx", t.x); stem.setAttribute("cy", t.y); stem.setAttribute("r", Math.max(1.4, t.dbh / 12)); stem.setAttribute("fill", t.old ? "#facc15" : on ? "#a16207" : "#475569");
        const tx = document.createElementNS(NS, "text"); tx.setAttribute("x", t.x); tx.setAttribute("y", t.y - Math.max(1.4, t.dbh / 12) - 1); tx.setAttribute("font-size", "4"); tx.setAttribute("text-anchor", "middle"); tx.setAttribute("fill", "#e5e7eb"); tx.textContent = on ? t.dbh : "🎀";
        g.append(crown, stem, tx); g.addEventListener("click", () => { if (mark(i) != null) open(); }); s.append(g);
      });
      return s;
    }
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const p = P(), kept = p.t.filter((t, i) => c.keep >> i & 1), v = kept.reduce((a, t) => a + t.dbh * t.dbh, 0), n = left(c).length;
        parts.push(el("p", "sub", L(`구획 ${c.i + 1}/2. 별 ${c.stars}개. 남긴 나무 ${kept.length}그루, 지름 제곱 합 ${v.toLocaleString()}, 겹친 품 ${n}쌍`, `Plot ${c.i + 1}/2. ${c.stars} stars. ${kept.length} trees kept, diameter² sum ${v.toLocaleString()}, ${n} overlapping pairs`)));
        parts.push(el("p", "letter", L("숫자는 가슴높이 지름(cm), 동그라미는 가지가 퍼진 품. 품이 겹치지 않게 솎아 낼 나무를 누르면 끈(🎀)이 달려요. 노란 줄기는 보호수.", "Numbers are trunk diameters (cm); rings are crowns. Tap trees to tie a ribbon (🎀) so no crowns overlap. Yellow trunks are protected.")));
        parts.push(svg(c));
        const r = el("div", "row");
        p.t.forEach((t, i) => { if (t.old) return; const b = btn(`${c.keep >> i & 1 ? "" : "🎀"}${t.dbh}`, () => { mark(i); open(); }); b.dataset.mark = i; b.style.minWidth = "0"; r.append(b); });
        parts.push(r);
        if (c.friend && !c.hinted) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 물어보기`, `🙋 Ask ${nm(c.friend)}`), () => { const i = hint(); if (i != null) note = L(`${nm(c.friend)}: "지름 ${p.t[i].dbh}짜리는 솎는 게 낫겠다. 옆 나무들을 다 살려."`, `${nm(c.friend)}: "Thin the ${p.t[i].dbh}cm one. It frees up all its neighbors."`); open(); }); hb.dataset.go = "hint"; parts.push(hb); }
        const go = btn(L("✅ 이 구획 끝", "✅ Done with this plot"), () => {
          const z = done(); if (!z) return;
          if (z.clash) note = L(`아직 품이 겹친 나무가 ${z.clash}쌍 있어요(빨간 동그라미).`, `${z.clash} pairs of crowns still overlap (red rings).`);
          else {
            note = z.stars === 2 ? L(`해설가: "이렇게 두면 남은 나무가 가장 잘 커요."`, `Guide: "Left like this, the remaining trees grow best."`) : L(`해설가: "나쁘지 않아요. 가장 좋은 건 지름 제곱 합 ${z.best.toLocaleString()}이었어요."`, `Guide: "Not bad. The best was a diameter² sum of ${z.best.toLocaleString()}."`);
            if (z.end) note += " " + L(`조사가 끝났다. 별 ${z.end.stars}개, 봉사 2시간.`, `Survey done. ${z.end.stars} stars, 2 volunteer hours.`);
          }
          open();
        }); go.dataset.go = "done"; parts.push(go);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}번 참여, 별 ${S.stars}개`, `${S.n} times, ${S.stars} stars`)));
      if (!isDay()) { parts.push(el("p", null, L("일요일 13~17시, 보문산 숲 가꾸기 조사 봉사가 있어요(중구 남쪽).", "Sundays 13:00-17:00, there's a forest survey volunteer session on Bomunsan (Southern Jung-gu)."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 조사는 끝났어요. 신발에 솔잎이 잔뜩 붙었다.", "This week's survey is done. Pine needles cling to your shoes."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("조사는 13~17시예요.", "The survey runs 13:00-17:00."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L("중구 남쪽 동네로 가야 해요. 버스를 타 보세요.", "Head to Southern Jung-gu. Try the bus."))); return frame(parts); }
      parts.push(el("p", null, L("산림 해설가: \"빽빽하면 다 같이 가늘어져요. 몇 그루를 비워 줘야 남은 나무가 굵어지죠. 큰 나무만 남긴다고 정답은 아니에요.\"", "Forest guide: \"Too crowded and everything stays thin. Clear a few and the rest thicken. Keeping only the biggest isn't always right.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const go = btn(L("🌲 숲으로", "🌲 Into the forest"), () => { if (start(mate)) mate = null; open(); }); go.dataset.go = "start"; parts.push(go);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🪵", color: "#4ade80", t: L("숲 가꾸기 조사 중", "On the forest survey"), m: L(`구획 ${S.cur.i + 1}/2`, `Plot ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 17) return null;
      return { ic: "🪵", color: "#4ade80", t: L("보문산 숲 가꾸기 조사", "Bomunsan forest survey"), m: L("일 13~17시, 중구 남쪽", "Sun 13:00-17:00, Southern Jung-gu"), go: open, later: h() < 11 };
    });
    K.thinning = { open, start, mark, done, hint, cur, best, greedy, value, clash, make, get state() { return S; } };
  });
})();
