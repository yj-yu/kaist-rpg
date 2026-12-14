/* campus-truckload.js: 🚚 용전 물류센터 택배 상차 알바. 금요일 20~24시, 용전 가양 동네에서 주마다 한 번.
   - 컨베이어로 상자 여덟 개가 정해진 순서로 온다(순서표는 미리 다 보인다). 트럭 칸은 셋, 칸마다 세 개까지 쌓는다.
     상자마다 내릴 곳(1~4번째 정류장)이 있고, 기사님은 1번부터 내린다. 늦게 내릴 상자가 먼저 내릴 상자 위에 있으면 그 상자를 들어 옮겨야 한다(옮김 하나).
   - 🥚 깨지는 상자 위엔 아무것도 못 올리고, 🧱 무거운 상자는 바닥이나 무거운 상자 위에만 놓는다.
   - 다 실으면 옮김 수를 센다. 가장 적으면 별 둘, 하나 많으면 별 하나. 막히면 한 칸 되돌리기.
   - make는 "빈자리 많은 칸이나 맞는 칸에 바로 넣기"가 손해이거나 막히는 판만 낸다.
   - 친구(우정 1단계)와 오면 한 번, 지금 올 상자를 가장 좋은 칸에 넣어 준다(why truckLoad, 우정 +2, 별 둘이면 +3). 일당 17,000원 + 별마다 2,000원.
   이벤트 truckLoad {stars, moves, friend, first}
   API: KRPG.truckLoad = {open(), start(friend), place(col), undo(), submit(), hint(), cur(), stack, canPut, cost, best, greedy, make, state}  저장 "kaist.truckload.v1"  끄기 ?truckload=0, 시험 ?truckloadany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]truckload=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.truckload.v1", ANY = /[?&]truckloadany=1\b/.test(location.search), PLACE = "yongjeon-gayang", N = 8, COLS = 3, H = 3;
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const STOPS = [["", ""], ["가양 마트", "Gayang mart"], ["용전 사거리", "Yongjeon crossroads"], ["홍도동 빌라", "Hongdo villas"], ["복합 터미널", "Bus terminal"]];
  const KIND = { n: "", h: "🧱", f: "🥚" };
  // a[k]: k번째 상자를 넣은 칸. 칸마다 아래에서 위로.
  const stack = (P, a) => { const c = Array.from({ length: COLS }, () => []); a.forEach((w, k) => c[w].push(k)); return c; };
  const canPut = (P, c, w, k) => { const s = c[w]; if (s.length >= H) return false; const top = s.length ? P.b[s[s.length - 1]] : null; if (top && top.k === "f") return false; if (P.b[k].k === "h" && top && top.k !== "h") return false; return true; };
  // 옮김: 아래에 더 먼저 내릴 상자가 있는 상자 수
  const cost = (P, a) => stack(P, a).reduce((t, s) => t + s.filter((k, i) => s.slice(0, i).some(j => P.b[j].s < P.b[k].s)).length, 0);
  function bestFrom(P, a0) {
    let b = { cost: Infinity, a: null }, n = 0;
    const go = a => {
      if (a.length === N) { const x = cost(P, a); if (x < b.cost) { b = { cost: x, a: a.slice() }; n = 1; } else if (x === b.cost) n++; return; }
      const c = stack(P, a); for (let w = 0; w < COLS; w++) if (canPut(P, c, w, a.length)) { a.push(w); go(a); a.pop(); }
    };
    go(a0.slice()); b.count = n; return b;
  }
  const best = P => bestFrom(P, []);
  function greedy(P) {
    const a = [];
    for (let k = 0; k < N; k++) {
      const c = stack(P, a), ok = [0, 1, 2].filter(w => canPut(P, c, w, k)); if (!ok.length) return { a, cost: Infinity };
      const fit = ok.filter(w => !c[w].length || P.b[c[w][c[w].length - 1]].s >= P.b[k].s);
      const pick = fit.length ? fit.sort((x, y) => (c[x].length ? P.b[c[x][c[x].length - 1]].s : 9) - (c[y].length ? P.b[c[y][c[y].length - 1]].s : 9))[0] : ok.sort((x, y) => c[x].length - c[y].length)[0];
      a.push(pick);
    }
    return { a, cost: cost(P, a) };
  }
  function make(seed) {
    let v = mix("tl" + seed); const R = m => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % m; };
    for (let t = 0; t < 300; t++) {
      const b = []; for (let k = 0; k < N; k++) { const r = R(10); b.push({ s: 1 + R(4), k: r < 2 ? "h" : r < 4 ? "f" : "n" }); }
      if (b.filter(x => x.k === "f").length > 3 || new Set(b.map(x => x.s)).size < 4) continue;
      const P = { b }, B = best(P), g = greedy(P);
      if (!isFinite(B.cost) || B.cost > 2 || g.cost <= B.cost || (t < 200 && (!isFinite(g.cost) || g.cost < B.cost + 2))) continue; // 막히는 판보다 손해 보는 판을 먼저
      P.best = B.cost; return P;
    }
    return null;
  }
  let S = { week: null, n: 0, stars: 0, earned: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 21, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const isDay = () => ANY || cal().weekday === 5;
    const isTime = () => ANY || (isDay() && h() >= 20);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime() || !near()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const P = make(wk()); if (!P) return null;
      S.cur = { P, a: [], friend, hinted: false, undos: 0 };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function place(w) { const c = S.cur; if (!c || c.a.length >= N || !canPut(c.P, stack(c.P, c.a), w, c.a.length)) return false; c.a.push(w); save(); return true; }
    function undo() { const c = S.cur; if (!c || !c.a.length || (c.lockAt != null && c.a.length <= c.lockAt + 1)) return false; c.a.pop(); c.undos++; save(); return true; }
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted || c.a.length >= N) return null;
      const b = bestFrom(c.P, c.a); if (!isFinite(b.cost)) return null;
      const w = b.a[c.a.length]; c.a.push(w); c.hinted = true; c.lockAt = c.a.length - 1; save(); return w;
    }
    const stuck = () => { const c = S.cur; if (!c || c.a.length >= N) return false; const s = stack(c.P, c.a); return ![0, 1, 2].some(w => canPut(c.P, s, w, c.a.length)); };
    function submit() {
      const c = S.cur; if (!c || c.a.length < N) return null;
      const m = cost(c.P, c.a), st = m <= c.P.best ? 2 : m <= c.P.best + 1 ? 1 : 0, pay = 17000 + 2000 * st;
      S.cur = null; S.n++; S.stars += st; S.earned += pay; S.last = { day: d(), stars: st, friend: c.friend, pay }; save();
      K.wallet?.earn?.(pay, L("택배 상차", "Parcel loading"));
      if (c.friend) K.bonds?.add?.(c.friend, st === 2 ? 3 : 2, "truckLoad");
      K.rpg?.addXP?.(25 + st * 12, L("택배 상차", "Parcel loading"));
      K.emit("truckLoad", { stars: st, moves: m, friend: c.friend, first: S.n === 1 });
      return { moves: m, best: c.P.best, stars: st, pay };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "truckload"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🚚 택배 상차", "🚚 Parcel loading")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const NS = "http://www.w3.org/2000/svg", mk = (t, a) => { const n = document.createElementNS(NS, t); for (const k in a) n.setAttribute(k, a[k]); return n; };
    const COLOR = ["", "#fca5a5", "#fde68a", "#86efac", "#93c5fd"];
    const label = x => `${x.s}${KIND[x.k]}`;
    function truckSvg(c) {
      const s = mk("svg", { viewBox: "0 0 240 130" }); s.style.cssText = "width:100%;max-width:340px;display:block;margin:4px auto;background:#e7e5e4;border-radius:6px";
      s.append(mk("rect", { x: 6, y: 112, width: 228, height: 8, fill: "#57534e" }));
      stack(c.P, c.a).forEach((col, w) => {
        const x = 14 + w * 76;
        col.forEach((k, i) => { const y = 112 - (i + 1) * 34, b = c.P.b[k]; s.append(mk("rect", { x, y, width: 64, height: 32, rx: 3, fill: COLOR[b.s], stroke: "#44403c", "stroke-width": 2 })); const t = mk("text", { x: x + 32, y: y + 22, "font-size": 16, "text-anchor": "middle", fill: "#1c1917" }); t.textContent = label(b); s.append(t); });
        const t = mk("text", { x: x + 32, y: 128, "font-size": 9, "text-anchor": "middle", fill: "#44403c" }); t.textContent = L(`${w + 1}칸`, `Bay ${w + 1}`); s.append(t);
      });
      return s;
    }
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const P = c.P;
        parts.push(el("p", "letter", L("기사님은 1번 정류장부터 내려요. 늦게 내릴 상자를 먼저 내릴 상자 위에 두면 옮겨야 해요. 🥚 위엔 아무것도, 🧱는 바닥이나 🧱 위에만.", "The driver unloads from stop 1. A later box on top of an earlier one has to be moved. Nothing on 🥚, and 🧱 only on the floor or on 🧱.")));
        parts.push(el("div", "sub", STOPS.slice(1).map((x, i) => `${i + 1} ${L(x[0], x[1])}`).join(", ")));
        parts.push(truckSvg(c));
        const q = el("div", "row"); q.style.flexWrap = "wrap"; q.style.gap = "4px";
        P.b.forEach((b, k) => { const t = el("span", null, label(b)); t.style.cssText = `padding:2px 6px;border-radius:4px;background:${COLOR[b.s]};color:#1c1917;opacity:${k < c.a.length ? 0.3 : 1};${k === c.a.length ? "outline:3px solid #f59e0b;" : ""}`; q.append(t); });
        parts.push(el("div", "sub", L("컨베이어 순서", "Conveyor order"))); parts.push(q);
        if (c.a.length < N) {
          const r = el("div", "row"), sk = stack(P, c.a);
          [0, 1, 2].forEach(w => { const b = btn(L(`${w + 1}칸에`, `Bay ${w + 1}`), () => { place(w); open(); }); b.dataset.col = w; if (!canPut(P, sk, w, c.a.length)) b.disabled = true; r.append(b); });
          parts.push(r);
          if (stuck()) parts.push(el("p", "say", L("놓을 칸이 없어요. 한 칸 되돌려 보세요.", "No bay fits. Undo a step.")));
        } else {
          parts.push(el("p", null, L(`다 실었어요. 지금 옮김 ${cost(P, c.a)}개.`, `All loaded. Moves needed now: ${cost(P, c.a)}.`)));
          const go = btn(L("✅ 문 닫기", "✅ Close the doors"), () => {
            const r = submit(); if (!r) return;
            note = (r.stars === 2 ? L(`기사님: "한 번도 안 뒤지고 다 내렸어. 고마워!" (옮김 ${r.moves})`, `Driver: "Didn't have to dig once. Thanks!" (moves ${r.moves})`) : L(`기사님: "몇 개 들어 옮겼네. 잘 실으면 ${r.best}개면 됐어." (옮김 ${r.moves})`, `Driver: "Had to shift a few. Could've been ${r.best}." (moves ${r.moves})`)) + " " + L(`별 ${r.stars}개, 일당 ${r.pay.toLocaleString()}원.`, `${r.stars} stars, pay ₩${r.pay.toLocaleString()}.`);
            open();
          }); go.dataset.go = "done"; parts.push(go);
        }
        const r2 = el("div", "row");
        if (c.a.length) { const u = btn(L("↩️ 되돌리기", "↩️ Undo"), () => { undo(); open(); }); u.dataset.go = "undo"; r2.append(u); }
        if (c.friend && !c.hinted && c.a.length < N) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const w = hint(); note = w != null ? L(`${nm(c.friend)}: "이건 ${w + 1}칸이 좋겠어." 하고 올려 줬어요.`, `${nm(c.friend)}: "This one goes in bay ${w + 1}," and lifts it in.`) : L(`${nm(c.friend)}: "음, 앞에서부터 다시 봐야겠는데."`, `${nm(c.friend)}: "Hmm, we need to rethink from earlier."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        if (r2.children.length) parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개, 번 돈 ${S.earned.toLocaleString()}원`, `${S.n} weeks, ${S.stars} stars, ₩${S.earned.toLocaleString()} earned`)));
      if (!isDay()) { parts.push(el("p", null, L("금요일 20시부터 용전 물류센터에서 택배 상차 일손을 구해요.", "From 20:00 on Fridays, the Yongjeon depot needs hands to load parcel trucks."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 상차는 끝났어요. 트럭이 새벽길을 달리는 중.", "This week's loading is done. The truck is out on the dawn roads."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("상차는 20시부터예요.", "Loading starts at 20:00."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L("용전 가양 동네로 가야 해요. 버스를 타 보세요.", "Head to Yongjeon-Gayang. Try the bus."))); return frame(parts); }
      parts.push(el("p", null, L("반장님: \"빈 칸부터 채우면 편하지? 기사님은 새벽에 상자 뒤지느라 고생해. 순서표 먼저 봐.\"", "Crew lead: \"Filling empty bays first feels easy, right? Then the driver digs through boxes at dawn. Read the order sheet first.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const go = btn(L("🚚 상차 시작", "🚚 Start loading"), () => { if (start(mate)) mate = null; open(); }); go.dataset.go = "start"; parts.push(go);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🚚", color: "#fde68a", t: L("택배 싣는 중", "Loading parcels"), m: L("용전 물류센터", "Yongjeon depot"), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk()) return null;
      return { ic: "🚚", color: "#fde68a", t: L("물류센터 택배 상차", "Depot parcel loading"), m: L("금 20시부터, 용전 가양", "Fri from 20:00, Yongjeon-Gayang"), go: open, later: h() < 18 };
    });
    K.truckLoad = { open, start, place, undo, submit, hint, cur, stack, canPut, cost, best, greedy, make, get state() { return S; } };
  });
})();
