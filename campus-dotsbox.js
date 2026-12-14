/* campus-dotsbox.js: 🔳 기숙사 휴게실 땅따먹기(점 잇기). 화, 수 21~24시, 기숙사 건물 카드에서 하루 한 판.
   - 친구(우정 1단계, 없으면 같은 층 선배)와 점 4x4(칸 3x3) 종이에 번갈아 선을 하나씩 긋는다. 네 변을 다 닫은 사람이 그 칸을 갖고 한 번 더 긋는다.
   - 칸 다섯 이상이면 이김(별 하나), 여섯 이상이면 별 둘. 친구와 하면 이기든 지든 우정 +2(why dotsBox), 별 둘이면 +3.
   - 상대는 "닫을 수 있으면 닫고, 아니면 세 변짜리 칸을 안 만드는 선, 그것도 없으면 가장 적게 내주는 선"을 긋는다.
     잡을 수 있는 칸은 늘 다 잡기 때문에, 마지막 줄을 일부러 두 칸 남겨 주는 수(더블 딜)에 약하다.
   이벤트 dotsBox {stars, mine, theirs, friend, first}
   API: KRPG.dotsBox = {open(), start(friend), draw(line), cur(), lines, boxes, sides, aiMove, give, state}  저장 "kaist.dotsbox.v1"  끄기 ?dotsbox=0, 시험 ?dotsboxany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]dotsbox=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.dotsbox.v1", ANY = /[?&]dotsboxany=1\b/.test(location.search), R = 3, C = 3;
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  // 선 이름: "h:r:c"(r 0..R, c 0..C-1), "v:r:c"(r 0..R-1, c 0..C)
  const LINES = []; for (let r = 0; r <= R; r++) for (let c = 0; c < C; c++) LINES.push(`h:${r}:${c}`); for (let r = 0; r < R; r++) for (let c = 0; c <= C; c++) LINES.push(`v:${r}:${c}`);
  const lines = () => LINES.slice();
  const boxEdges = (r, c) => [`h:${r}:${c}`, `h:${r + 1}:${c}`, `v:${r}:${c}`, `v:${r}:${c + 1}`];
  const boxes = () => { const o = []; for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) o.push([r, c]); return o; };
  const sides = (drawn, r, c) => boxEdges(r, c).filter(e => drawn.includes(e)).length;
  // 이 선으로 닫히는 칸들
  const closes = (drawn, ln) => boxes().filter(([r, c]) => boxEdges(r, c).includes(ln) && sides(drawn, r, c) === 3);
  // 이 선을 그으면 상대에게 생기는 세 변 칸 수
  const makesThree = (drawn, ln) => boxes().filter(([r, c]) => boxEdges(r, c).includes(ln) && sides(drawn, r, c) === 2).length;
  // 이 선을 긋고 나서 상대가 욕심껏 다 잡으면 몇 칸 가져가나
  function give(drawn, ln) {
    let d = [...drawn, ln], n = 0;
    for (;;) { const ln2 = LINES.find(x => !d.includes(x) && closes(d, x).length); if (!ln2) break; n += closes(d, ln2).length; d = [...d, ln2]; }
    return n;
  }
  function aiMove(drawn, seed) {
    const free = LINES.filter(x => !drawn.includes(x)); if (!free.length) return null;
    const take = free.find(x => closes(drawn, x).length); if (take) return take;
    const safe = free.filter(x => !makesThree(drawn, x)); if (safe.length) return safe[mix(seed + ":" + drawn.length) % safe.length];
    let best = free[0], bv = Infinity; for (const x of free) { const g = give(drawn, x); if (g < bv) { bv = g; best = x; } } return best;
  }
  let S = { day: null, n: 0, wins: 0, stars: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 22, d = () => K.clock?.day ?? 0;
    const nm = id => id ? (K.specials?.info?.(id)?.name || id) : L("같은 층 선배", "the senior down the hall");
    const isDay = () => ANY || cal().weekday === 2 || cal().weekday === 3;
    const isTime = () => ANY || (isDay() && h() >= 21);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const dk = () => ANY ? "any" + d() + ":" + S.n : d();
    function start(friend) {
      if (S.cur || S.day === dk() || !isTime()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      S.cur = { drawn: [], own: {}, mine: 0, theirs: 0, friend, seed: "db" + dk(), log: [] };
      S.day = dk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function claim(c, ln, who) { const got = closes(c.drawn, ln); c.drawn.push(ln); got.forEach(([r, cc]) => { c.own[r + ":" + cc] = who; if (who === "me") c.mine++; else c.theirs++; }); return got.length; }
    function finish(c) {
      const st = c.mine >= 6 ? 2 : c.mine >= 5 ? 1 : 0;
      S.cur = null; S.n++; S.stars += st; if (st) S.wins++; S.last = { day: d(), stars: st, friend: c.friend, mine: c.mine }; save();
      if (c.friend) K.bonds?.add?.(c.friend, st === 2 ? 3 : 2, "dotsBox");
      K.rpg?.addXP?.(15 + st * 10, L("휴게실 땅따먹기", "Lounge dots and boxes"));
      K.emit("dotsBox", { stars: st, mine: c.mine, theirs: c.theirs, friend: c.friend, first: S.n === 1 });
      return { end: true, stars: st, mine: c.mine, theirs: c.theirs };
    }
    function draw(ln) {
      const c = S.cur; if (!c || !LINES.includes(ln) || c.drawn.includes(ln)) return null;
      c.log = [];
      if (claim(c, ln, "me")) { save(); return c.drawn.length === LINES.length ? finish(c) : { again: true }; }
      // 상대 차례: 닫는 동안 계속
      for (;;) {
        const m = aiMove(c.drawn, c.seed); if (!m) break;
        const got = claim(c, m, "them"); c.log.push(m);
        if (c.drawn.length === LINES.length) return finish(c);
        if (!got) break;
      }
      save(); return { ai: c.log.slice() };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "dotsbox"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🔳 휴게실 땅따먹기", "🔳 Lounge dots and boxes")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const NS = "http://www.w3.org/2000/svg", mk = (t, a) => { const n = document.createElementNS(NS, t); for (const k in a) n.setAttribute(k, a[k]); return n; };
    const G = 70, O = 20;
    function board(c) {
      const s = mk("svg", { viewBox: `0 0 ${C * G + 2 * O} ${R * G + 2 * O}` }); s.style.cssText = "width:100%;max-width:300px;display:block;margin:4px auto;background:#fefce8;border-radius:6px;touch-action:manipulation";
      boxes().forEach(([r, cc]) => { const w = c.own[r + ":" + cc]; if (!w) return; s.append(mk("rect", { x: O + cc * G + 4, y: O + r * G + 4, width: G - 8, height: G - 8, fill: w === "me" ? "#bfdbfe" : "#fed7aa" })); const t = mk("text", { x: O + cc * G + G / 2, y: O + r * G + G / 2 + 7, "font-size": 20, "text-anchor": "middle" }); t.textContent = w === "me" ? "🙂" : "😼"; s.append(t); });
      const last = new Set(c.log);
      LINES.forEach(ln => {
        const [k, r, cc] = ln.split(":"), x1 = O + +cc * G, y1 = O + +r * G, x2 = k === "h" ? x1 + G : x1, y2 = k === "h" ? y1 : y1 + G, on = c.drawn.includes(ln);
        s.append(mk("line", { x1, y1, x2, y2, stroke: on ? (last.has(ln) ? "#ea580c" : "#1c1917") : "#e7e5e4", "stroke-width": on ? 5 : 3, "stroke-linecap": "round" }));
        if (!on) { const hit = mk("line", { x1, y1, x2, y2, stroke: "transparent", "stroke-width": 22, "data-line": ln, style: "cursor:pointer" }); hit.addEventListener("click", () => act(ln)); s.append(hit); }
      });
      for (let r = 0; r <= R; r++) for (let cc = 0; cc <= C; cc++) s.append(mk("circle", { cx: O + cc * G, cy: O + r * G, r: 5, fill: "#1c1917" }));
      return s;
    }
    function act(ln) {
      const c = S.cur, who = c ? nm(c.friend) : "", z = draw(ln); if (!z) return;
      if (z.end) note = (z.stars ? L(`이겼어요! ${z.mine} 대 ${z.theirs}. ${who}: "한 판 더… 아니 내일 하자."`, `You win, ${z.mine} to ${z.theirs}! ${who}: "One more... no, tomorrow."`) : L(`졌어요. ${z.mine} 대 ${z.theirs}. ${who}: "마지막에 두 칸 남겨 주는 거, 그거 알면 달라져."`, `You lose, ${z.mine} to ${z.theirs}. ${who}: "Leaving two boxes at the end. Learn that and it changes."`));
      else if (z.again) note = L("칸을 닫았어요! 한 번 더.", "Box closed! Go again.");
      else note = L(`${who} 차례가 끝났어요.`, `${who}'s turn is over.`);
      open();
    }
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        parts.push(el("p", "letter", L(`🙂 나 ${c.mine} : ${c.theirs} 😼 ${nm(c.friend)}. 점 사이 선을 누르세요. 네 변을 닫으면 그 칸을 갖고 한 번 더. 다섯 칸이면 이겨요.`, `🙂 You ${c.mine} : ${c.theirs} 😼 ${nm(c.friend)}. Tap between dots. Close all four sides to take a box and go again. Five boxes wins.`)));
        parts.push(board(c));
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}판, 이긴 판 ${S.wins}`, `${S.n} games, ${S.wins} won`)));
      if (!isDay()) { parts.push(el("p", null, L("화, 수 밤 21시부터 기숙사 휴게실에서 땅따먹기 한 판.", "Tue and Wed from 21:00, a game of dots and boxes in the dorm lounge."))); return frame(parts); }
      if (S.day === dk()) { parts.push(el("p", null, L("오늘은 한 판 했어요. 종이에 낙서만 남았다.", "You've played today. Only doodles left on the paper."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("휴게실 땅따먹기는 21시부터예요.", "Lounge games start at 21:00."))); return frame(parts); }
      parts.push(el("p", null, L("이면지 한 장, 볼펜 하나. \"세 변 칸만 안 만들면 되는 거 아냐?\" \"끝에 가 봐야 알지.\"", "A scrap sheet, one pen. \"Just don't leave a three-sided box, right?\" \"You'll see at the end.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const go = btn(L("🔳 한 판 하기", "🔳 Play a game"), () => { if (start(mate)) mate = null; open(); }); go.dataset.go = "start"; parts.push(go);
      frame(parts);
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.k !== "dorm" || !isTime() || S.day === dk()) return;
      const card = document.getElementById("card"), rw = card?.querySelector(".row"); if (!rw || card.hidden) return;
      card.querySelector("#dotsbox-card")?.remove();
      const box = el("div", "fact"); box.id = "dotsbox-card";
      const b = btn(L("🔳 휴게실 땅따먹기", "🔳 Lounge dots and boxes"), () => { K.closeCard?.(); open(); }); b.style.color = ""; box.append(b); rw.before(box);
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🔳", color: "#fef9c3", t: L("땅따먹기 하는 중", "Playing dots and boxes"), m: `${S.cur.mine} : ${S.cur.theirs}`, go: open, urgent: true };
      if (ANY || !isDay() || S.day === dk()) return null;
      return { ic: "🔳", color: "#fef9c3", t: L("휴게실 땅따먹기", "Lounge dots and boxes"), m: L("화수 21시~, 기숙사", "Tue/Wed from 21:00, dorm"), go: open, later: h() < 21 };
    });
    K.dotsBox = { open, start, draw, cur, lines, boxes, sides, aiMove, give, get state() { return S; } };
  });
})();
