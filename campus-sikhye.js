/* campus-sikhye.js: 🍶 송촌 시장 식혜 나누기. 대덕, 송촌 동네(daedeok-songchon) 정류장 300m 안, 토요일 10~14시, 주마다 한 번.
   - 시장 식혜 가게 할머니가 큰 통 식혜를 두 집 몫으로 똑같이 나눠 달란다. 저울은 고장, 있는 건 눈금 없는 통 셋뿐(예: 8L, 5L, 3L).
   - 한 통에서 다른 통으로 붓는다: 받는 통이 차거나 붓는 통이 빌 때까지. 두 통에 정확히 절반씩 담기면 끝. 판은 셋(그 주 씨앗으로 다섯 가운데 셋).
   - 판마다 가장 적은 붓기(BFS로 미리 셈)와 견준다: 같으면 별 3, 2번 안 더면 2, 그 밖 1. 붓기 30번 넘기면 할머니가 직접 나눔(0).
   - "처음부터"로 통을 되돌릴 수 있지만 센 붓기 수는 그대로.
   - 친구(우정 1단계)와 오면 판마다 첫 붓기를 귀띔한다(why sikhye). 우정 +2, 별 아홉이면 +3. 식혜 한 병을 가방에(sikhye).
   - solve(cap) 가장 짧은 붓기 순서, pour(cap, s, i, j) 순수 함수.
   이벤트 sikhye {stars, of, friend, first}
   API: KRPG.sikhye = {open(), start(friend), move(i,j), reset(), cur(), solve, pour, SETS, state}  저장 "kaist.sikhye.v1"  끄기 ?sikhye=0, 시험 ?sikhyeany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]sikhye=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.sikhye.v1", ANY = /[?&]sikhyeany=1\b/.test(location.search), PLACE = "daedeok-songchon", LIMIT = 30;
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const SETS = [[8, 5, 3], [12, 8, 5], [10, 7, 3], [12, 9, 4], [12, 7, 5]];
  function pour(cap, s, i, j) { if (i === j || !s[i] || s[j] === cap[j]) return null; const t = s.slice(), m = Math.min(s[i], cap[j] - s[j]); t[i] -= m; t[j] += m; return t; }
  const done = (cap, s) => s.filter(x => x === cap[0] / 2).length === 2;
  function solve(cap) {
    const start = [cap[0], 0, 0], q = [[start, []]], seen = new Set([start.join()]);
    while (q.length) { const [s, p] = q.shift(); if (done(cap, s)) return p; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { const t = pour(cap, s, i, j); if (t && !seen.has(t.join())) { seen.add(t.join()); q.push([t, p.concat([[i, j]])]); } } }
    return null;
  }
  const setsOf = seed => SETS.map((c, i) => [c, i]).sort((a, b) => mix(seed + a[1]) - mix(seed + b[1])).slice(0, 3).map(x => x[0]).sort((a, b) => solve(a).length - solve(b).length);
  let S = { week: null, n: 0, perfect: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 11, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const pname = () => K.transit?.nameOf?.(PLACE) || L("대덕, 송촌", "Daedeok-Songchon");
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const isDay = () => ANY || cal().weekday === 6;
    const isTime = () => ANY || (isDay() && h() >= 10 && h() < 14);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() : "w" + Math.floor(d() / 7);
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.sikhye) K.bag.ITEMS.sikhye = { ic: "🍶", n: ["시장 식혜", "Market sikhye"], price: 2000, hp: 20, d: ["체력 20. 송촌 시장 할머니가 싸 준 한 병.", "20 HP. A bottle from the Songchon market grandmother."] }; };
    setTimeout(reg, 0);
    const round = c => { const cap = c.sets[c.r]; c.cap = cap; c.s = [cap[0], 0, 0]; c.moves = 0; c.par = solve(cap).length; };
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime() || !near()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      S.cur = { sets: setsOf(wk()), r: 0, stars: [], friend }; round(S.cur);
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function move(i, j) {
      const c = S.cur; if (!c) return null;
      const t = pour(c.cap, c.s, i, j); if (!t) return null;
      c.s = t; c.moves++; K.clock?.advance?.(1);
      if (done(c.cap, c.s)) return next(c.moves <= c.par ? 3 : c.moves <= c.par + 2 ? 2 : 1);
      if (c.moves >= LIMIT) return next(0);
      save(); return { s: t };
    }
    function reset() { const c = S.cur; if (!c) return null; c.s = [c.cap[0], 0, 0]; save(); return c.s; }
    function next(st) {
      const c = S.cur; c.stars.push(st);
      const res = { solved: st > 0, st, moves: c.moves, par: c.par };
      c.r++;
      if (c.r >= c.sets.length) { res.end = finish(); return res; }
      round(c); save(); return res;
    }
    function finish() {
      const c = S.cur; S.cur = null;
      const stars = c.stars.reduce((a, b) => a + b, 0), of = c.sets.length * 3;
      S.n++; if (stars === of) S.perfect++;
      S.last = { day: d(), stars, of, friend: c.friend }; save();
      reg(); K.bag?.add?.("sikhye", 1);
      if (c.friend) K.bonds?.add?.(c.friend, stars === of ? 3 : 2, "sikhye");
      K.rpg?.addXP?.(25 + stars * 5, L("식혜 나누기", "Sikhye sharing"));
      K.life?.add?.("fun", 3);
      K.emit("sikhye", { stars, of, friend: c.friend, first: S.n === 1 });
      return S.last;
    }

    let dialog = null, note = null, mate = null, from = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "sikhye"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🍶 식혜 나누기", "🍶 Sharing the sikhye")), ...parts); if (!dialog.open) dialog.showModal();
    }
    function jugs(c) {
      const g = el("div"); g.style.cssText = "display:flex;gap:10px;align-items:flex-end;margin:8px 0";
      c.cap.forEach((cp, i) => {
        const b = btn("", () => { if (from == null) { from = i; open(); return; } const f = from; from = null; if (f === i) return open(); const z = move(f, i); if (z?.end || z?.solved !== undefined) note = z.solved ? L(`두 통에 딱 ${c.cap[0] / 2}L씩! ${z.moves}번 부었다(가장 적게는 ${z.par}번). 별 ${z.st}개.`, `Exactly ${c.cap[0] / 2} L in two jugs! ${z.moves} pours (fewest possible: ${z.par}). ${z.st} stars.`) : z?.st === 0 ? L("할머니가 웃으며 국자로 직접 나누신다. \"이건 손이 기억하는 거야.\"", "The grandmother laughs and splits it with a ladle. \"My hands remember this one.\"") : null; if (z?.end) note = (note || "") + " " + L(`오늘 별 ${z.end.stars}/${z.end.of}. 식혜 한 병을 받았다.`, `Today: ${z.end.stars}/${z.end.of} stars. You got a bottle of sikhye.`); open(); });
        b.dataset.jug = i;
        const hpx = 30 + cp * 9, fill = Math.round(c.s[i] / cp * 100);
        b.style.cssText = `width:70px;height:${hpx}px;padding:0;position:relative;border:2px solid ${from === i ? "#fde047" : "#94a3b8"};border-radius:6px 6px 12px 12px;background:linear-gradient(to top,#f5deb3 ${fill}%,#1e293b ${fill}%);color:${fill >= 50 ? "#0f172a" : "#e2e8f0"};font-weight:700`;
        b.append(document.createTextNode(`${c.s[i]}/${cp}L`));
        g.append(b);
      });
      return g;
    }
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        parts.push(el("p", "sub", L(`판 ${c.r + 1}/${c.sets.length}. ${c.cap[0]}L를 ${c.cap[0] / 2}L씩 둘로. 붓기 ${c.moves}번. 붓는 통을 누르고 받을 통을 눌러요.`, `Round ${c.r + 1}/${c.sets.length}. Split ${c.cap[0]} L into two ${c.cap[0] / 2} L. ${c.moves} pours. Tap the jug to pour from, then the one to pour into.`)));
        if (c.friend && !c.moves) { const f = solve(c.cap)[0]; parts.push(el("p", "letter", L(`${nm(c.friend)}: "처음엔 ${c.cap[f[0]]}L 통에서 ${c.cap[f[1]]}L 통으로 붓자."`, `${nm(c.friend)}: "First, pour the ${c.cap[f[0]]} L jug into the ${c.cap[f[1]]} L one."`))); }
        if (from != null) parts.push(el("p", null, L(`${c.cap[from]}L 통을 들었다. 어디로 부을까?`, `You lift the ${c.cap[from]} L jug. Pour where?`)));
        parts.push(jugs(c));
        const rs = btn(L("↩️ 처음부터", "↩️ Start over"), () => { reset(); from = null; open(); }); rs.dataset.reset = "1"; parts.push(rs);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`도운 날 ${S.n}번, 별 다 받은 날 ${S.perfect}번`, `${S.n} Saturdays helped, ${S.perfect} perfect`)));
      if (!isDay()) { parts.push(el("p", null, L(`토요일 10~14시, ${pname()} 시장 식혜 가게 할머니가 일손을 찾으세요.`, `Saturdays 10:00-14:00, the sikhye grandmother at the ${pname()} market needs a hand.`))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주엔 도와드렸어요. 손에서 아직 엿기름 냄새가 난다.", "You helped this week. Your hands still smell of malt."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("식혜 가게 일손은 10~14시.", "The sikhye stall needs help 10:00-14:00."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L(`${pname()} 정류장 근처 시장으로 가요. 버스로 갈 수 있어요.`, `Head to the market near the ${pname()} stop. A bus will get you there.`))); return frame(parts); }
      parts.push(el("p", null, L("할머니: \"저울이 또 고장이야. 이 큰 통을 두 집에 똑같이 나눠야 하는데, 눈금 없는 통밖에 없네. 학생이 머리 좀 써 줘.\"", "The grandmother: \"My scale's broken again. I need to split this big jug evenly for two homes, and all I have are jugs with no markings. Use that head of yours.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const go = btn(L("🍶 통 들기", "🍶 Pick up the jugs"), () => { if (start(mate)) { mate = null; from = null; } open(); }); go.dataset.go = "1"; parts.push(go);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🍶", color: "#f5deb3", t: L("식혜 나누는 중", "Sharing the sikhye"), m: L(`판 ${S.cur.r + 1}/${S.cur.sets.length}`, `Round ${S.cur.r + 1}/${S.cur.sets.length}`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 14) return null;
      return { ic: "🍶", color: "#f5deb3", t: L("송촌 시장 식혜 나누기", "Songchon market sikhye"), m: L(`토 10~14시, ${pname()}`, `Sat 10:00-14:00, ${pname()}`), go: open, later: h() < 8 };
    });
    K.sikhye = { open, start, move, reset, cur, solve, pour, SETS, get state() { return S; } };
  });
})();
