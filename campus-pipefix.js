/* campus-pipefix.js: 🪠 가양동 집수리 봉사, 수도관 잇기. 용전, 가양 동네(yongjeon-gayang) 정류장 300m 안, 일요일 9~13시, 주마다 한 번.
   - 동네 집수리 봉사단을 따라 오래된 집 마당 아래 수도관을 다시 잇는다. 칸마다 관 조각(끝, 곧은 관, 꺾인 관, 세 갈래)이 있고 누르면 시계 방향으로 90도 돈다.
   - 가운데 계량기(💧)에서 모든 칸으로 물이 가야 하고, 막히지 않은 끝(새는 곳)이 없어야 한다. 판은 둘(4x4, 5x5).
   - make(seed, n)는 계량기에서 뻗는 나무 모양 관망을 먼저 그리고 조각을 돌려 섞는다. 그래서 늘 풀린다. turns는 원래대로 되돌리는 가장 적은 돌림 수.
   - 판마다 돌린 횟수가 되돌림 수(turns) + 4 안이면 별. 봉사 시간 3시간(volunteerhours RULES), 친구(우정 1단계)와 오면 같이(why pipefix, 우정 +2, 별 둘 +3).
   - make(seed, n), solved(n, tiles) 순수 함수. 조각은 [위, 오른, 아래, 왼] 이음 비트(1,2,4,8).
   이벤트 pipeFix {stars, friend, first}
   API: KRPG.pipeFix = {open(), start(friend), turn(i), cur(), make, solved, state}  저장 "kaist.pipefix.v1"  끄기 ?pipefix=0, 시험 ?pipefixany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]pipefix=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.pipefix.v1", ANY = /[?&]pipefixany=1\b/.test(location.search), PLACE = "yongjeon-gayang", SIZES = [4, 5];
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const DIRS = [[0, -1, 1, 4], [1, 0, 2, 8], [0, 1, 4, 1], [-1, 0, 8, 2]];
  const rot = t => ((t << 1) | (t >> 3)) & 15;
  function make(seed, n) {
    let v = mix("pf" + seed + n);
    const R = k => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % k; };
    const src = Math.floor(n / 2) * n + Math.floor(n / 2), t = Array(n * n).fill(0), seen = new Set([src]), front = [src];
    while (front.length) {
      const i = front[R(front.length)], x = i % n, y = Math.floor(i / n);
      const opts = DIRS.map((d, k) => [x + d[0], y + d[1], k]).filter(([a, b]) => a >= 0 && b >= 0 && a < n && b < n && !seen.has(b * n + a));
      if (!opts.length || (t[i] && [1, 2, 4, 8].filter(b => t[i] & b).length >= 3)) { front.splice(front.indexOf(i), 1); continue; }
      const [a, b, k] = opts[R(opts.length)], j = b * n + a;
      t[i] |= DIRS[k][2]; t[j] |= DIRS[k][3]; seen.add(j); front.push(j);
    }
    if (seen.size < n * n) return make(seed + "+", n);
    const tiles = t.slice(); let turns = 0;
    for (let i = 0; i < tiles.length; i++) { const r = R(4); for (let k = 0; k < r; k++) tiles[i] = rot(tiles[i]); let q = tiles[i], need = 0; while (q !== t[i]) { q = rot(q); need++; } turns += need; }
    if (solved(n, tiles)) return make(seed + "+", n);
    return { n, src, sol: t, tiles, turns };
  }
  function solved(n, t) {
    for (let i = 0; i < n * n; i++) {
      const x = i % n, y = Math.floor(i / n);
      for (const [dx, dy, me, them] of DIRS) {
        const a = x + dx, b = y + dy, has = !!(t[i] & me);
        if (a < 0 || b < 0 || a >= n || b >= n) { if (has) return false; continue; }
        if (has !== !!(t[b * n + a] & them)) return false;
      }
    }
    const src = Math.floor(n / 2) * n + Math.floor(n / 2), seen = new Set([src]), q = [src];
    while (q.length) { const i = q.pop(), x = i % n, y = Math.floor(i / n); DIRS.forEach(([dx, dy, me]) => { const j = (y + dy) * n + x + dx; if (t[i] & me && !seen.has(j)) { seen.add(j); q.push(j); } }); }
    return seen.size === n * n;
  }
  let S = { week: null, n: 0, stars: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 10, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const pname = () => K.transit?.nameOf?.(PLACE) || L("용전, 가양", "Yongjeon-Gayang");
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const isDay = () => ANY || cal().weekday === 0;
    const isTime = () => ANY || (isDay() && h() >= 9 && h() < 13);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() : "w" + Math.floor(d() / 7);
    const board = c => { const z = make(c.seed, SIZES[c.r]); c.n = z.n; c.tiles = z.tiles.slice(); c.par = z.turns; c.turns = 0; };
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime() || !near()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      S.cur = { seed: wk(), r: 0, stars: 0, friend }; board(S.cur);
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function turn(i) {
      const c = S.cur; if (!c || !(i >= 0 && i < c.n * c.n)) return null;
      c.tiles[i] = rot(c.tiles[i]); c.turns++;
      if (!solved(c.n, c.tiles)) { save(); return { ok: false }; }
      const star = c.turns <= c.par + 4; if (star) c.stars++;
      const res = { ok: true, star, turns: c.turns, par: c.par };
      c.r++; K.clock?.advance?.(40);
      if (c.r >= SIZES.length) { res.end = finish(); return res; }
      board(c); save(); return res;
    }
    function finish() {
      const c = S.cur; S.cur = null; S.n++; S.stars += c.stars;
      S.last = { day: d(), stars: c.stars, friend: c.friend }; save();
      if (c.friend) K.bonds?.add?.(c.friend, c.stars === 2 ? 3 : 2, "pipefix");
      K.rpg?.addXP?.(40 + c.stars * 15, L("집수리 봉사", "Home repair volunteering"));
      K.life?.add?.("fun", 2);
      K.emit("pipeFix", { stars: c.stars, friend: c.friend, first: S.n === 1 });
      return S.last;
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "pipefix"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🪠 수도관 잇기", "🪠 Reconnecting the pipes")), ...parts); if (!dialog.open) dialog.showModal();
    }
    // 이음 비트를 굵은 선으로 그리는 작은 svg
    const glyph = (t, src) => `<svg viewBox="0 0 30 30" width="100%" height="100%"><g stroke="#7dd3fc" stroke-width="6" stroke-linecap="round">${t & 1 ? '<line x1="15" y1="15" x2="15" y2="0"/>' : ""}${t & 2 ? '<line x1="15" y1="15" x2="30" y2="15"/>' : ""}${t & 4 ? '<line x1="15" y1="15" x2="15" y2="30"/>' : ""}${t & 8 ? '<line x1="15" y1="15" x2="0" y2="15"/>' : ""}</g>${src ? '<circle cx="15" cy="15" r="7" fill="#38bdf8"/>' : '<circle cx="15" cy="15" r="3.5" fill="#7dd3fc"/>'}</svg>`;
    function grid(c) {
      const src = Math.floor(c.n / 2) * c.n + Math.floor(c.n / 2);
      const g = el("div"); g.style.cssText = `display:grid;grid-template-columns:repeat(${c.n},1fr);gap:2px;max-width:300px;margin:8px 0`;
      for (let i = 0; i < c.n * c.n; i++) {
        const b = btn("", () => {
          const z = turn(i);
          if (z?.ok) note = (z.star ? L(`물이 콸콸! 새는 곳 없이 이었다. ${z.turns}번 돌림, 별 하나.`, `Water flows! No leaks. ${z.turns} turns, a star.`) : L(`물이 돈다. ${z.turns}번 돌렸다.`, `The water runs. ${z.turns} turns.`)) + (z.end ? " " + L(`할머니가 수도꼭지를 틀어 보시고 고맙다며 시원한 음료수를 건네신다. 봉사 3시간.`, `The grandmother tries the tap and hands you a cold drink with thanks. Three volunteer hours.`) : "");
          open();
        });
        b.dataset.i = i; b.innerHTML = glyph(c.tiles[i], i === src);
        b.style.cssText = "min-width:0;aspect-ratio:1;padding:2px;background:#1e293b";
        g.append(b);
      }
      return g;
    }
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        parts.push(el("p", "sub", L(`마당 ${c.r + 1}/${SIZES.length}. 조각을 눌러 돌려요. 가운데 계량기에서 모든 칸으로, 새는 끝 없이. 돌린 횟수 ${c.turns}.`, `Yard ${c.r + 1}/${SIZES.length}. Tap a piece to rotate it. Water from the center meter to every square, no open ends. Turns: ${c.turns}.`)));
        if (c.friend && !c.turns) parts.push(el("p", "letter", L(`${nm(c.friend)}: "모서리 칸부터 봐. 바깥으로 나가는 관은 다 틀린 거야."`, `${nm(c.friend)}: "Start from the edges. Any pipe pointing outside is wrong."`)));
        parts.push(grid(c));
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`봉사한 날 ${S.n}번, 별 ${S.stars}개`, `${S.n} Sundays volunteered, ${S.stars} stars`)));
      if (!isDay()) { parts.push(el("p", null, L(`일요일 9~13시, ${pname()} 집수리 봉사단이 오래된 집 수도관을 고쳐요.`, `Sundays 9:00-13:00, the ${pname()} home repair volunteers fix pipes in old houses.`))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주엔 다녀왔어요. 무릎에 흙 자국이 남았다.", "You went this week. Your knees still have dirt marks."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("봉사단은 9~13시에 모여요.", "The volunteers meet 9:00-13:00."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L(`${pname()} 정류장 근처 봉사단 모임 터로 가요. 버스로 갈 수 있어요.`, `Head to the volunteers' meeting spot near the ${pname()} stop. A bus will get you there.`))); return frame(parts); }
      parts.push(el("p", null, L("봉사단 반장님: \"이 댁 마당 밑 관이 엉망이야. 조각은 다 맞는데 방향이 다 틀어졌어. 돌려서 이어 보자.\"", "The volunteer leader: \"The pipes under this yard are a mess. Every piece is right, they're just all turned the wrong way. Let's rotate them back.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const go = btn(L("🧤 장갑 끼기", "🧤 Glove up"), () => { if (start(mate)) mate = null; open(); }); go.dataset.go = "1"; parts.push(go);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🪠", color: "#7dd3fc", t: L("수도관 잇는 중", "Reconnecting pipes"), m: L(`마당 ${S.cur.r + 1}/${SIZES.length}`, `Yard ${S.cur.r + 1}/${SIZES.length}`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 13) return null;
      return { ic: "🪠", color: "#7dd3fc", t: L("가양동 집수리 봉사", "Gayang home repair volunteering"), m: L(`일 9~13시, ${pname()}`, `Sun 9:00-13:00, ${pname()}`), go: open, later: h() < 7 };
    });
    K.pipeFix = { open, start, turn, cur, make, solved, get state() { return S; } };
  });
})();
