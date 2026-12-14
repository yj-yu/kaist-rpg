/* campus-hangshow.js: 🪝 미술관 휴관일 그림 걸기 알바. 월요일 10~16시(미술관 쉬는 날), 둔산 탄방 동네에서 주마다 한 번.
   - 그림 일곱 점을 벽 둘에 건다. 벽마다 길이가 있고, 양 끝 여백 40cm, 그림 사이 30cm를 띄워야 한다(그림 n점이면 너비 합 + 80 + 30 x (n - 1)).
     그림마다 큐레이터 중요도(★1~3)가 있고, 같은 연작 둘은 같은 벽에 걸거나 둘 다 창고로 보내야 한다. 못 거는 그림은 창고로.
   - 건 그림 중요도 합이 가장 크면 별 둘, 하나 모자라면 별 하나. 벽이 넘치거나 연작이 갈리면 다시 맞춘다(벌점 없음).
   - make는 "중요한 그림부터 들어가는 벽에 걸기"가 손해인 판만 낸다.
   - 친구(우정 1단계)와 오면 한 번, 그림 하나를 가장 좋은 자리에 걸어 준다(why hangShow, 우정 +2, 별 둘이면 +3). 일당 16,000원 + 별마다 2,000원.
   이벤트 hangShow {stars, friend, first}
   API: KRPG.hangShow = {open(), start(friend), put(i, w), submit(), hint(), cur(), used, check, best, greedy, make, state}  저장 "kaist.hangshow.v1"  끄기 ?hangshow=0, 시험 ?hangshowany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]hangshow=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const T = a => L(a[0], a[1]);
  const KEY = "kaist.hangshow.v1", ANY = /[?&]hangshowany=1\b/.test(location.search), PLACE = "dunsan-tanbang", END = 80, GAP = 30;
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const TITLES = [["갑천의 새벽", "Dawn on Gapcheon"], ["원도심 골목", "Old-town alley"], ["푸른 실험실", "Blue lab"], ["보문산 안개", "Mist on Bomunsan"], ["한밭 들녘", "Hanbat fields"], ["밤의 엑스포 다리", "Expo bridge at night"], ["시장의 오후", "Market afternoon"], ["창가의 화분", "Pot by the window"], ["철길 옆 집", "House by the tracks"], ["겨울 운동장", "Winter field"], ["거위 세 마리", "Three geese"], ["빗속 정류장", "Bus stop in the rain"]];
  // a[i]: 0 창고, 1 벽 1, 2 벽 2
  const used = (P, a, w) => { const ws = P.p.filter((_, i) => a[i] === w).map(p => p.w); return ws.length ? ws.reduce((x, y) => x + y, 0) + END + GAP * (ws.length - 1) : 0; };
  function check(P, a) {
    const over = [1, 2].filter(w => used(P, a, w) > P.walls[w - 1]);
    const split = P.pair && a[P.pair[0]] !== a[P.pair[1]];
    const score = P.p.reduce((s, p, i) => s + (a[i] ? p.v : 0), 0);
    return { ok: !over.length && !split, over, split, score };
  }
  function best(P) { const n = P.p.length; let b = { score: -1, a: null }; for (let m = 0; m < 3 ** n; m++) { const a = []; let x = m; for (let i = 0; i < n; i++) { a.push(x % 3); x = Math.floor(x / 3); } const c = check(P, a); if (c.ok && c.score > b.score) b = { score: c.score, a }; } return b; }
  function greedy(P) {
    const ord = P.p.map((_, i) => i).sort((x, y) => P.p[y].v - P.p[x].v || P.p[y].w - P.p[x].w), a = P.p.map(() => 0);
    for (const i of ord) { if (a[i]) continue; const grp = P.pair && P.pair.includes(i) ? P.pair : [i]; for (const w of [1, 2]) { grp.forEach(j => { a[j] = w; }); if (check(P, a).over.length === 0) break; grp.forEach(j => { a[j] = 0; }); } }
    return { a, score: check(P, a).ok ? check(P, a).score : -1 };
  }
  function make(seed) {
    let v = mix("hs" + seed); const R = m => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % m; };
    for (let t = 0; t < 400; t++) {
      const used_ = new Set(), p = [];
      while (p.length < 7) { const k = R(TITLES.length); if (used_.has(k)) continue; used_.add(k); p.push({ t: k, w: 60 + R(15) * 10, v: 1 + R(3) }); }
      const walls = [380 + R(10) * 20, 300 + R(10) * 20];
      const total = p.reduce((s, x) => s + x.w, 0); if (total + 2 * END < walls[0] + walls[1] + 60) continue; // 다 걸 수는 없게
      const i = R(7), j = (i + 1 + R(6)) % 7, P = { p, walls, pair: [i, j] };
      const b = best(P), g = greedy(P); if (b.score <= 0 || g.score >= b.score) continue;
      let same = 0; for (let m = 0; m < 3 ** 7; m++) { const a = []; let x = m; for (let k = 0; k < 7; k++) { a.push(x % 3); x = Math.floor(x / 3); } const c = check(P, a); if (c.ok && c.score === b.score) same++; }
      if (same > 6) continue;
      P.best = b.score; P.ans = b.a; return P;
    }
    return null;
  }
  let S = { week: null, n: 0, stars: 0, earned: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 11, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const isDay = () => ANY || cal().weekday === 1;
    const isTime = () => ANY || (isDay() && h() >= 10 && h() < 16);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime() || !near()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const P = make(wk()); if (!P) return null;
      S.cur = { P, a: Array(7).fill(0), lock: Array(7).fill(false), friend, hinted: false };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function put(i, w) { const c = S.cur; if (!c || !(i >= 0 && i < 7) || c.lock[i] || ![0, 1, 2].includes(w)) return null; c.a[i] = w; save(); return check(c.P, c.a); }
    function hint() { const c = S.cur; if (!c || !c.friend || c.hinted) return null; const i = c.P.ans.findIndex((w, k) => w && c.a[k] !== w && !c.lock[k]); if (i < 0) return null; c.a[i] = c.P.ans[i]; c.lock[i] = true; c.hinted = true; save(); return i; }
    function submit() {
      const c = S.cur; if (!c) return null;
      const z = check(c.P, c.a); if (!z.ok) return { ok: false, ...z };
      const st = z.score >= c.P.best ? 2 : z.score >= c.P.best - 1 ? 1 : 0, pay = 16000 + 2000 * st;
      S.cur = null; S.n++; S.stars += st; S.earned += pay; S.last = { day: d(), stars: st, friend: c.friend, pay }; save();
      K.wallet?.earn?.(pay, L("미술관 그림 걸기", "Gallery hanging"));
      if (c.friend) K.bonds?.add?.(c.friend, st === 2 ? 3 : 2, "hangShow");
      K.rpg?.addXP?.(25 + st * 12, L("미술관 그림 걸기", "Gallery hanging"));
      K.emit("hangShow", { stars: st, friend: c.friend, first: S.n === 1 });
      return { ok: true, score: z.score, best: c.P.best, stars: st, pay };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "hangshow"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🪝 미술관 그림 걸기", "🪝 Gallery hanging")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const NS = "http://www.w3.org/2000/svg", mk = (t, a) => { const n = document.createElementNS(NS, t); for (const k in a) n.setAttribute(k, a[k]); return n; };
    function wallSvg(c, w) {
      const P = c.P, len = P.walls[w - 1], s = mk("svg", { viewBox: `0 0 ${Math.max(len, used(P, c.a, w)) + 10} 70` }); s.style.cssText = "width:100%;display:block;background:#f5f5f4;border-radius:4px;margin:2px 0";
      s.append(mk("rect", { x: 0, y: 60, width: len, height: 6, fill: "#a8a29e" }));
      let x = 40; P.p.forEach((p, i) => { if (c.a[i] !== w) return; const hgt = 30 + (p.w % 30); s.append(mk("rect", { x, y: 50 - hgt, width: p.w, height: hgt, fill: ["#fca5a5", "#93c5fd", "#86efac", "#fde68a", "#c4b5fd", "#f9a8d4", "#fdba74"][i], stroke: "#57534e", "stroke-width": 2 })); const tx = mk("text", { x: x + p.w / 2, y: 50 - hgt / 2 + 5, "font-size": 14, "text-anchor": "middle", fill: "#1c1917" }); tx.textContent = String(i + 1); s.append(tx); x += p.w + GAP; });
      if (used(P, c.a, w) > len) s.append(mk("rect", { x: len, y: 0, width: used(P, c.a, w) - len + 10, height: 70, fill: "rgba(239,68,68,0.35)" }));
      return s;
    }
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const P = c.P, z = check(P, c.a);
        parts.push(el("p", "letter", L(`벽 끝 여백 40cm씩, 그림 사이 30cm. 같은 연작(🔗) 둘은 같은 벽이나 둘 다 창고. 중요도 합 ★${z.score}`, `40cm margin at each wall end, 30cm between paintings. The linked pair (🔗) shares a wall or both go to storage. Importance ★${z.score}`)));
        [1, 2].forEach(w => { parts.push(el("div", "sub", L(`벽 ${w}: ${used(P, c.a, w)}/${P.walls[w - 1]}cm`, `Wall ${w}: ${used(P, c.a, w)}/${P.walls[w - 1]}cm`))); parts.push(wallSvg(c, w)); });
        P.p.forEach((p, i) => {
          const r = el("div", "row"); r.style.flexWrap = "nowrap";
          r.append(el("span", null, `${i + 1}. ${T(TITLES[p.t])} ${p.w}cm ${"★".repeat(p.v)}${P.pair.includes(i) ? " 🔗" : ""}`));
          [[0, "📦"], [1, L("벽1", "W1")], [2, L("벽2", "W2")]].forEach(([w, t]) => { const b = btn((c.a[i] === w ? "✅" : "") + t, () => { put(i, w); open(); }); b.dataset.put = i + ":" + w; b.style.minWidth = "0"; b.style.padding = "4px 7px"; b.style.whiteSpace = "nowrap"; if (c.lock[i]) b.disabled = true; r.append(b); });
          parts.push(r);
        });
        if (c.friend && !c.hinted) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 하나 부탁`, `🙋 Ask ${nm(c.friend)} for one`), () => { const i = hint(); if (i != null) note = L(`${nm(c.friend)}: "${i + 1}번은 벽 ${c.P.ans[i]}에 거는 게 좋겠어."`, `${nm(c.friend)}: "Painting ${i + 1} belongs on wall ${c.P.ans[i]}."`); open(); }); hb.dataset.go = "hint"; parts.push(hb); }
        const go = btn(L("✅ 설치 끝", "✅ Done hanging"), () => {
          const r = submit(); if (!r) return;
          if (!r.ok) note = r.over.length ? L(`벽 ${r.over[0]}${r.over[0] === 2 ? "가" : "이"} 넘쳐요. 여백과 간격까지 셈해 보세요.`, `Wall ${r.over[0]} overflows. Count the margins and gaps too.`) : L("연작 둘이 갈라졌어요.", "The linked pair got split up.");
          else note = (r.stars === 2 ? L(`큐레이터: "완벽해요. 중요한 그림이 다 걸렸네요." (★${r.score})`, `Curator: "Perfect. All the key pieces are up." (★${r.score})`) : L(`큐레이터: "고마워요. 가장 좋게 걸면 ★${r.best}였어요." (★${r.score})`, `Curator: "Thanks. The best hang was ★${r.best}." (★${r.score})`)) + " " + L(`별 ${r.stars}개, 일당 ${r.pay.toLocaleString()}원.`, `${r.stars} stars, pay ₩${r.pay.toLocaleString()}.`);
          open();
        }); go.dataset.go = "done"; parts.push(go);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개, 번 돈 ${S.earned.toLocaleString()}원`, `${S.n} weeks, ${S.stars} stars, ₩${S.earned.toLocaleString()} earned`)));
      if (!isDay()) { parts.push(el("p", null, L("월요일(미술관 쉬는 날) 10~16시, 둔산 미술관에서 전시 설치 일손을 구해요.", "Mondays (when the museum is closed) 10:00-16:00, the Dunsan art museum needs hands to hang a show."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 설치는 끝났어요. 내일이면 관람객이 온다.", "This week's hanging is done. Visitors come tomorrow."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("설치는 10~16시예요.", "Hanging runs 10:00-16:00."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L("둔산 탄방 동네로 가야 해요. 지하철이나 버스를 타 보세요.", "Head to Dunsan-Tanbang. Try the subway or bus."))); return frame(parts); }
      parts.push(el("p", null, L("큐레이터: \"중요한 그림부터 막 걸면 벽이 금방 차요. 작은 그림 몇 점이 더 빛날 때도 있어요.\"", "Curator: \"Hang the big important ones first and the walls fill fast. Sometimes a few small pieces shine more.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const go = btn(L("🪝 설치 시작", "🪝 Start hanging"), () => { if (start(mate)) mate = null; open(); }); go.dataset.go = "start"; parts.push(go);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🪝", color: "#e7e5e4", t: L("그림 거는 중", "Hanging paintings"), m: L("둔산 미술관", "Dunsan art museum"), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 16) return null;
      return { ic: "🪝", color: "#e7e5e4", t: L("미술관 휴관일 그림 걸기", "Gallery hanging on closing day"), m: L("월 10~16시, 둔산 탄방", "Mon 10:00-16:00, Dunsan-Tanbang"), go: open, later: h() < 8 };
    });
    K.hangShow = { open, start, put, submit, hint, cur, used, check, best, greedy, make, get state() { return S; } };
  });
})();
