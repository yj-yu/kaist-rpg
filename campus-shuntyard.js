/* campus-shuntyard.js: 🚃 대덕 송촌 대전조차장 철도 체험의 날 화차 입환 시연 봉사. 일요일 13~16시, 주마다 한 번, 대덕 송촌 300m 안.
   - 들어오는 선로에 번호 붙은 화차가 뒤섞여 줄지어 있다. 맨 앞 화차를 옆 선로 A나 B에 세워 두거나, 차례가 맞으면 바로 내보낸다.
   - 옆 선로는 막다른 선로라 나중에 넣은 화차가 먼저 나온다(스택 둘). 나가는 선로엔 1번부터 차례로만 나간다.
   - 차례가 된 화차는 저절로 나간다. 작은 번호 위에 큰 번호를 세우면 영영 못 꺼내니 그런 칸은 고를 수 없다. 더 둘 데가 없으면 막힘.
   - 판 둘(화차 7량, 9량). make는 "늘 A 먼저"(greedy)로는 막히는 판만 낸다. 막힘이 한 번까지면 판마다 별 하나.
   - 친구(우정 1단계)와 오면 판마다 한 번 지금 맨 앞 화차를 어디 둘지 알려 주고 옮겨 준다(why shuntYard, 우정 +2, 별 둘 +3). 봉사 2시간.
   이벤트 shuntYard {stars, friend, first}
   API: KRPG.shuntYard = {open(), start(friend), move(t), reset(), hint(), cur(), flow, ways, solve, make, state}
   저장 "kaist.shuntyard.v1"  끄기 ?shuntyard=0, 시험 ?shuntyardany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]shuntyard=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.shuntyard.v1", ANY = /[?&]shuntyardany=1\b/.test(location.search), PLACE = "daedeok-songchon";
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };

  // 상태 G: {q 들어오는 줄(앞이 0번), s: [A, B] 스택(끝이 위), out 나간 수}
  const clone = G => ({ q: G.q.slice(), s: [G.s[0].slice(), G.s[1].slice()], out: G.out });
  // 차례가 된 화차를 모두 내보낸다
  function flow(G) {
    let ch = true;
    while (ch) {
      ch = false;
      if (G.q[0] === G.out + 1) { G.q.shift(); G.out++; ch = true; continue; }
      for (const s of G.s) if (s[s.length - 1] === G.out + 1) { s.pop(); G.out++; ch = true; break; }
    }
    return G;
  }
  // 맨 앞 화차를 둘 수 있는 옆 선로
  const ways = G => G.q.length ? [0, 1].filter(t => { const s = G.s[t]; return !s.length || s[s.length - 1] > G.q[0]; }) : [];
  function solve(G0) {
    const G = flow(clone(G0));
    if (!G.q.length) return G.s[0].length + G.s[1].length ? null : [];
    for (const t of ways(G)) { const H = clone(G); H.s[t].push(H.q.shift()); const r = solve(H); if (r) return [t, ...r]; }
    return null;
  }
  function greedyOk(G0) {
    const G = flow(clone(G0));
    while (G.q.length) { const w = ways(G); if (!w.length) return false; G.s[w[0]].push(G.q.shift()); flow(G); }
    return true;
  }
  const fresh = p => flow({ q: p.slice(), s: [[], []], out: 0 });
  function make(seed) {
    let v = mix("sy" + seed); const R = q => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % q; };
    const one = n => {
      for (let t = 0; t < 8000; t++) {
        const p = Array.from({ length: n }, (_, i) => i + 1); for (let i = n - 1; i > 0; i--) { const j = R(i + 1); [p[i], p[j]] = [p[j], p[i]]; }
        if (p[0] === 1) continue;
        const G = fresh(p); if (!solve(G) || greedyOk(G)) continue;
        return { p };
      }
      return null;
    };
    const a = one(7), b = one(9);
    return a && b ? [a, b] : null;
  }

  let S = { week: null, n: 0, stars: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 14, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const isDay = () => ANY || cal().weekday === 0;
    const isTime = () => ANY || (isDay() && h() >= 13 && h() < 16);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime() || !near()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const ps = make(wk()); if (!ps) return null;
      S.cur = { ps, i: 0, g: fresh(ps[0].p), stars: 0, friend, hinted: -1, miss: 0, stuck: false };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function finish() {
      const c = S.cur, st = c.miss <= 1 ? 1 : 0, res = { done: true, miss: c.miss, star: st };
      c.stars += st; c.i++; c.miss = 0; c.stuck = false;
      if (c.i < 2) { c.g = fresh(c.ps[c.i].p); save(); return res; }
      const stars = c.stars;
      S.cur = null; S.n++; S.stars += stars; S.last = { day: d(), stars, friend: c.friend }; save();
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "shuntYard");
      K.rpg?.addXP?.(25 + stars * 12, L("철도 체험의 날 봉사", "Railway open day volunteering"));
      K.emit("shuntYard", { stars, friend: c.friend, first: S.n === 1 });
      return { ...res, end: { stars } };
    }
    function after() {
      const c = S.cur, G = c.g; flow(G);
      if (!G.q.length && !G.s[0].length && !G.s[1].length) return finish();
      if (!ways(G).length) { c.miss++; c.stuck = true; save(); return { stuck: true, miss: c.miss }; }
      save(); return { ok: true };
    }
    function move(t) {
      const c = S.cur; t = +t; if (!c || c.stuck) return null;
      if (!ways(c.g).includes(t)) return { no: true };
      c.g.s[t].push(c.g.q.shift()); return after();
    }
    function reset() { const c = S.cur; if (!c) return false; c.g = fresh(c.ps[c.i].p); c.stuck = false; save(); return true; }
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted === c.i) return null;
      if (c.stuck || !solve(c.g)) { c.g = fresh(c.ps[c.i].p); c.stuck = false; }
      const r = solve(c.g); if (!r || !r.length) return null;
      const car = c.g.q[0]; c.hinted = c.i; const z = move(r[0]); return { t: r[0], car, z };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "shuntyard"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🚃 대전조차장 입환 시연", "🚃 Daejeon yard shunting demo")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const doneMsg = z => z.end ? L(`마지막 화차가 덜컹 하고 제자리에 선다. 구경하던 아이들이 손뼉을 치고, 기관사님이 기적을 한 번 울려 준다. 별 ${z.end.stars}개, 봉사 2시간.`, `The last car clanks into place. The watching kids clap and the driver gives one blast of the horn. ${z.end.stars} stars, 2 volunteer hours.`) : L("이 열차는 다 정리했어요. 다음 열차.", "This train is sorted. Next one.");
    const car = (n, hot) => { const b = el("span", null, String(n)); b.style.cssText = `display:inline-flex;align-items:center;justify-content:center;width:26px;height:22px;margin:1px;border-radius:4px;font-size:13px;font-weight:800;background:${hot ? "#f59e0b" : "#7c2d12"};color:#fff;border:1px solid #fbbf24`; return b; };
    const track = (label, cars, hotFirst, dir) => {
      const r = el("div"); r.style.cssText = "display:flex;align-items:center;gap:4px;margin:4px 0;padding:4px;border-radius:6px;background:#1e293b;min-height:30px";
      const l = el("span", null, label); l.style.cssText = "width:62px;font-size:12px;font-weight:700;color:#cbd5e1;flex:none"; r.append(l);
      const rail = el("div"); rail.style.cssText = `display:flex;flex-direction:${dir};flex-wrap:wrap;align-items:center;border-bottom:2px solid #94a3b8;flex:1;min-height:24px`;
      cars.forEach((n, k) => rail.append(car(n, hotFirst && k === 0)));
      r.append(rail); return r;
    };
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const G = c.g, w = ways(G);
        parts.push(el("p", "letter", L(`열차 ${c.i + 1}/2. 맨 앞 화차(노란색)를 옆 선로 A나 B에 세워요. 옆 선로는 막다른 길이라 나중에 넣은 게 먼저 나와요. 1번부터 차례가 된 화차는 저절로 나가요. 작은 번호 위에 큰 번호는 못 세워요. 막힌 횟수 ${c.miss}번.`, `Train ${c.i + 1}/2. Park the front car (yellow) on siding A or B. Sidings are dead ends, so the last car in comes out first. Cars leave on their own once it's their turn, starting from 1. A bigger number can't park on a smaller one. Times stuck: ${c.miss}.`)));
        parts.push(track(L("들어옴 →", "Incoming →"), G.q, true, "row"));
        parts.push(track(L("옆 선로 A", "Siding A"), G.s[0], false, "row"));
        parts.push(track(L("옆 선로 B", "Siding B"), G.s[1], false, "row"));
        const o = el("p", "sub", G.out === 1 ? L("나간 화차: 1번", "Departed: car 1") : L(`나간 화차: 1~${G.out}번`, `Departed: cars 1-${G.out}`)); if (!G.out) o.textContent = L("나간 화차: 아직 없음", "Departed: none yet"); parts.push(o);
        const r2 = el("div", "row");
        if (c.stuck) { const s = el("p", "say", L(`맨 앞 ${G.q[0]}번을 둘 데가 없어요. 처음부터 다시 해요.`, `Nowhere to put car ${G.q[0]}. Start over.`)); parts.push(s); }
        [0, 1].forEach(t => { const b = btn(L(`➡️ ${"AB"[t]}에 세우기`, `➡️ Park on ${"AB"[t]}`), () => { const z = move(t); if (z?.done) note = doneMsg(z); open(); }); b.dataset.go = "AB"[t]; b.disabled = c.stuck || !w.includes(t); if (b.disabled) b.style.opacity = ".45"; r2.append(b); });
        const rs = btn(L("🔄 처음부터", "🔄 Restart"), () => { reset(); open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (c.friend && c.hinted !== c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); if (z) { note = L(`${nm(c.friend)}: ${z.car}번은 ${"AB"[z.t]}로. "늘 한쪽부터 채우면 큰 번호가 길을 막아. 금방 나갈 작은 번호랑 오래 기다릴 큰 번호를 다른 선로로 갈라 둬."`, `${nm(c.friend)}: car ${z.car} goes to ${"AB"[z.t]}. "Always filling one side lets a big number block the way. Split the small ones leaving soon from the big ones that wait."`); if (z.z?.done) note = doneMsg(z.z); } open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개`, `${S.n} weeks, ${S.stars} stars`)));
      if (!isDay()) { parts.push(el("p", null, L("일요일 13~16시, 대전조차장 철도 체험의 날에 화차 입환 시연을 도울 봉사자를 찾아요.", "Sundays 13:00-16:00, the Daejeon rail yard open day needs helpers for a car-shunting demo."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 시연은 끝났어요. 화차들이 번호순으로 나란히 서 있다.", "This week's demo is over. The cars stand lined up in order."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("체험의 날 봉사는 13~16시예요.", "Open day volunteering runs 13:00-16:00."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L("대덕, 송촌 동네로 가요.", "Head to Daedeok and Songchon."))); return frame(parts); }
      parts.push(el("p", null, L("조차장 안내 직원: \"아이들 앞에서 뒤섞인 화차를 번호순으로 내보내는 걸 보여 줄 거예요. 옆 선로 둘을 잘 써야 해요. 늘 A부터 채우면 꼭 중간에 막히더라고요.\"", "Yard guide: \"We'll show the kids how to send jumbled cars out in number order. You need to use both sidings well. Always filling A first gets stuck halfway every time.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("🚃 신호 깃발 받기", "🚃 Take the signal flags"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🚃", color: "#f59e0b", t: L("화차 입환 시연 중", "Shunting demo"), m: L(`열차 ${S.cur.i + 1}/2`, `Train ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 16) return null;
      return { ic: "🚃", color: "#f59e0b", t: L("철도 체험의 날 봉사", "Railway open day volunteering"), m: L("일 13~16시, 대덕 송촌", "Sun 13:00-16:00, Daedeok-Songchon"), go: open, later: h() < 11 };
    });
    K.shuntYard = { open, start, move, reset, hint, cur, flow, ways, solve, make, get state() { return S; } };
  });
})();
