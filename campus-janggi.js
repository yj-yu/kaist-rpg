/* campus-janggi.js: ♟️ 중구 공원 박보 장기. 중구 남쪽 동네(junggu-south) 정류장 300m 안, 화목토 14~17시, 하루 한 번.
   - 공원 정자에서 장기 두는 어르신이 박보(묘수풀이)를 낸다. 내가 초(아래, 파랑), 어르신이 한(위, 빨강). 한 수로 외통 장군을 부르면 풀린다.
   - 판은 셋(쉬움, 보통, 어려움). 판마다 세 번까지. 첫 수에 맞히면 별. 틀린 수가 장군이면 어르신이 "멍군!" 하고 피한다.
   - 친구(우정 1단계)와 오면 훈수 한 번(움직일 말을 짚어 줌, 그 판은 별 없음). 같이 온 친구 우정 +2(셋 다 풀면 +3).
   - 장기 규칙: 궁성 대각선(궁, 사, 차, 포, 졸), 포는 한 말을 넘되 포는 못 넘고 못 잡음, 마와 상은 길목이 막히면 못 감. 빅장은 따지지 않는다.
   - make(seed, lvl)는 무작위 배치 가운데 외통 수가 딱 하나인 판만 고른다. pseudo/legal/mates/mated/inCheck 순수 함수.
   이벤트 janggi {solved, stars, friend, first}
   API: KRPG.janggi = {open(), start(friend), move(f,t), hint(), cur(), make, legal, mates, state}  저장 "kaist.janggi.v1"  끄기 ?janggi=0, 시험 ?janggiany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]janggi=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.janggi.v1", ANY = /[?&]janggiany=1\b/.test(location.search), PLACE = "junggu-south", LV = 3;
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const W = 9, H = 10;
  const inPal = (x, y) => x >= 3 && x <= 5 && ((y >= 0 && y <= 2) || (y >= 7 && y <= 9));
  const palC = y => (y <= 2 ? 1 : 8);
  // 궁성 대각선 한 칸: 두 점이 같은 궁성 안이고 하나가 가운데
  const diag1 = (x, y, dx, dy) => { const a = x + dx, b = y + dy; if (!inPal(x, y) || !inPal(a, b) || palC(y) !== palC(b)) return false; const c = palC(y); return (x === 4 && y === c) || (a === 4 && b === c); };
  const at = (bd, x, y) => (x < 0 || y < 0 || x >= W || y >= H) ? undefined : bd[y * W + x];
  function pseudo(bd, side) {
    const out = [], fwd = side === "P" ? -1 : 1;
    for (let i = 0; i < W * H; i++) {
      const p = bd[i]; if (!p || p[0] !== side) continue;
      const x = i % W, y = (i / W) | 0, k = p[1];
      const add = (a, b) => { if (a < 0 || b < 0 || a >= W || b >= H) return; const q = bd[b * W + a]; if (q && q[0] === side) return; out.push([i, b * W + a]); };
      const ORTH = [[1, 0], [-1, 0], [0, 1], [0, -1]], DG = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
      if (k === "K" || k === "A") {
        ORTH.forEach(([dx, dy]) => { if (inPal(x + dx, y + dy) && palC(y + dy) === palC(y)) add(x + dx, y + dy); });
        DG.forEach(([dx, dy]) => { if (diag1(x, y, dx, dy)) add(x + dx, y + dy); });
      } else if (k === "S") {
        [[0, fwd], [1, 0], [-1, 0]].forEach(([dx, dy]) => add(x + dx, y + dy));
        [[1, fwd], [-1, fwd]].forEach(([dx, dy]) => { if (diag1(x, y, dx, dy)) add(x + dx, y + dy); });
      } else if (k === "N") {
        ORTH.forEach(([dx, dy]) => { if (at(bd, x + dx, y + dy) !== null) return; if (dx) { add(x + 2 * dx, y + 1); add(x + 2 * dx, y - 1); } else { add(x + 1, y + 2 * dy); add(x - 1, y + 2 * dy); } });
      } else if (k === "B") {
        ORTH.forEach(([dx, dy]) => {
          if (at(bd, x + dx, y + dy) !== null) return;
          (dx ? [[dx, 1], [dx, -1]] : [[1, dy], [-1, dy]]).forEach(([ex, ey]) => { const mx = x + dx + ex, my = y + dy + ey; if (at(bd, mx, my) !== null) return; add(mx + ex, my + ey); });
        });
      } else if (k === "R" || k === "C") {
        const rays = ORTH.map(([dx, dy]) => { const r = []; let a = x + dx, b = y + dy; while (a >= 0 && b >= 0 && a < W && b < H) { r.push([a, b]); a += dx; b += dy; } return r; });
        if (inPal(x, y)) DG.forEach(([dx, dy]) => { const r = []; let a = x, b = y; while (diag1(a, b, dx, dy)) { a += dx; b += dy; r.push([a, b]); } if (r.length) rays.push(r); });
        rays.forEach(r => {
          if (k === "R") { for (const [a, b] of r) { const q = bd[b * W + a]; if (q) { if (q[0] !== side) out.push([i, b * W + a]); break; } out.push([i, b * W + a]); } return; }
          let j = 0; while (j < r.length && !bd[r[j][1] * W + r[j][0]]) j++;
          if (j >= r.length || bd[r[j][1] * W + r[j][0]][1] === "C") return;
          for (j++; j < r.length; j++) { const [a, b] = r[j], q = bd[b * W + a]; if (q) { if (q[0] !== side && q[1] !== "C") out.push([i, b * W + a]); break; } out.push([i, b * W + a]); }
        });
      }
    }
    return out;
  }
  const play = (bd, [f, t]) => { const n = bd.slice(); n[t] = n[f]; n[f] = null; return n; };
  const other = s => (s === "P" ? "E" : "P");
  function inCheck(bd, side) { const ki = bd.findIndex(p => p && p[0] === side && p[1] === "K"); if (ki < 0) return true; return pseudo(bd, other(side)).some(m => m[1] === ki); }
  const legal = (bd, side) => pseudo(bd, side).filter(m => !inCheck(play(bd, m), side));
  const mated = (bd, side) => inCheck(bd, side) && legal(bd, side).length === 0;
  const mates = bd => legal(bd, "P").filter(m => mated(play(bd, m), "E"));
  const MEMO = new Map();
  function make(seed, lvl) {
    const key = seed + ":" + lvl; if (MEMO.has(key)) return MEMO.get(key);
    let v = mix("jg" + key);
    const R = k => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % k; };
    for (let tries = 0; tries < 20000; tries++) {
      const bd = Array(W * H).fill(null);
      const put = (p, xs, ys) => { for (let t = 0; t < 30; t++) { const i = (ys[0] + R(ys[1] - ys[0] + 1)) * W + xs[0] + R(xs[1] - xs[0] + 1); if (!bd[i]) { bd[i] = p; return i; } } return -1; };
      put("EK", [3, 5], [0, 2]); put("PK", [3, 5], [7, 9]);
      const nA = lvl === 0 ? R(2) : 1 + R(2); for (let a = 0; a < nA; a++) put("EA", [3, 5], [0, 2]);
      if (lvl >= 2) put(["ES", "EN", "EB", "EC"][R(4)], [0, 8], [0, 4]);
      const pool = ["PR", "PC", "PN", "PS", "PR", "PC", "PN", "PB"], n = lvl === 0 ? 2 : 3;
      for (let a = 0; a < n; a++) { const p = pool[R(pool.length)]; put(p, [0, 8], p === "PS" ? [1, 4] : [0, 8]); }
      if (inCheck(bd, "E") || inCheck(bd, "P")) continue;
      const m = mates(bd);
      if (m.length === 1) { const z = { bd, sol: m[0] }; MEMO.set(key, z); return z; }
    }
    return make(seed + "+", lvl);
  }
  let S = { day: null, n: 0, solved: 0, stars: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const G = { PK: "楚", EK: "漢", A: "士", R: "車", C: "包", N: "馬", B: "象", PS: "卒", ES: "兵" };
  const glyph = p => G[p] || G[p[1]];
  const FILES = "abcdefghi";
  const sq = i => FILES[i % W] + (H - ((i / W) | 0));

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 15, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const pname = () => K.transit?.nameOf?.(PLACE) || L("중구 남쪽", "South Jung-gu");
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const isDay = () => ANY || [2, 4, 6].includes(cal().weekday);
    const isTime = () => ANY || (isDay() && h() >= 14 && h() < 17);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const today = () => ANY ? "any" + d() + ":" + S.n : "d" + d();
    const board = c => { const z = make(c.seed, c.r); c.bd = z.bd.slice(); c.tries = 0; c.hinted = false; };
    function start(friend) {
      if (S.cur || S.day === today() || !isTime() || !near()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      S.cur = { seed: today(), r: 0, solved: 0, stars: 0, friend, hint: !!friend }; board(S.cur);
      S.day = today(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function hint() {
      const c = S.cur; if (!c || !c.hint) return null;
      c.hint = false; c.hinted = true; save();
      return make(c.seed, c.r).sol[0];
    }
    function move(f, t) {
      const c = S.cur; if (!c) return null;
      if (!legal(c.bd, "P").some(m => m[0] === f && m[1] === t)) return { ok: false, illegal: true };
      const after = play(c.bd, [f, t]);
      if (mated(after, "E")) {
        const star = !c.tries && !c.hinted; c.solved++; if (star) c.stars++;
        const res = { ok: true, star, lvl: c.r, piece: c.bd[f] };
        return next(c, res);
      }
      c.tries++;
      const res = { ok: false, check: inCheck(after, "E"), tries: c.tries };
      if (c.tries >= 3) { res.sol = make(c.seed, c.r).sol; return next(c, res); }
      save(); return res;
    }
    function next(c, res) {
      c.r++; K.clock?.advance?.(20);
      if (c.r >= LV) { res.end = finish(); return res; }
      board(c); save(); return res;
    }
    function finish() {
      const c = S.cur; S.cur = null; S.n++; S.solved += c.solved; S.stars += c.stars;
      S.last = { day: d(), solved: c.solved, stars: c.stars, friend: c.friend }; save();
      if (c.friend) K.bonds?.add?.(c.friend, c.solved === LV ? 3 : 2, "janggi");
      K.rpg?.addXP?.(30 + c.solved * 15 + c.stars * 5, L("공원 박보 장기", "Park janggi puzzles"));
      K.life?.add?.("fun", 2);
      K.emit("janggi", { solved: c.solved, stars: c.stars, friend: c.friend, first: S.n === 1 });
      return S.last;
    }

    const VOICES = [
      ["허허, 젊은 사람이 장기를 아네. 박보 하나 풀어 볼 텐가?", "Heh, a young one who knows janggi. Care to try a puzzle?"],
      ["또 왔구먼. 오늘 건 내가 어젯밤에 맞춰 둔 판이야.", "Back again. I set today's boards up last night."],
      ["학교에서 머리 쓰는 거 배운다며? 여기선 한 수만 보면 돼.", "They teach you to think at that school, right? Here you only need one move."],
      ["우리 손주도 대전에서 공부해. 자네 보면 생각나.", "My grandkid studies in Daejeon too. You remind me of them."],
      ["이제 자네가 낸 박보도 하나 보고 싶구먼.", "Someday I'd like to see a puzzle you set yourself."]
    ];
    let dialog = null, note = null, mate = null, pick = null, mark = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "janggi"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("♟️ 공원 박보 장기", "♟️ Janggi puzzles in the park")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const inPalSq = i => inPal(i % W, (i / W) | 0);
    function grid(c) {
      const targets = pick != null ? legal(c.bd, "P").filter(m => m[0] === pick).map(m => m[1]) : [];
      const g = el("div"); g.style.cssText = `display:grid;grid-template-columns:repeat(${W},1fr);gap:1px;max-width:320px;margin:8px 0;background:#7c5a2a;padding:3px;border-radius:6px`;
      for (let i = 0; i < W * H; i++) {
        const p = c.bd[i];
        const b = btn(p ? glyph(p) : (targets.includes(i) ? "•" : ""), () => {
          if (pick == null || (p && p[0] === "P")) { pick = p && p[0] === "P" ? (pick === i ? null : i) : null; return open(); }
          if (!targets.includes(i)) { pick = null; return open(); }
          const f = pick; pick = null; mark = null;
          const z = move(f, i);
          if (z?.ok) note = (z.star ? L("\"장군! ...허허, 외통이로구먼.\" 별 하나.", "\"Check! ...Heh, that's mate.\" A star.") : L("\"장군! 외통이야. 훈수 덕은 좀 봤지만.\"", "\"Check, and mate. You had a little help, though.\""));
          else if (z?.sol) note = L(`"세 번이면 됐어. 답은 ${sq(z.sol[0])}의 말을 ${sq(z.sol[1])}로." 어르신이 판을 다시 놓는다.`, `"Three tries is enough. The answer was ${sq(z.sol[0])} to ${sq(z.sol[1])}." The old player resets the board.`);
          else if (z && !z.ok) note = z.check ? L(`"장군? 멍군이다!" 어르신의 궁이 슬쩍 피한다. (${z.tries}/3)`, `"Check? I block it!" The red general slips away. (${z.tries}/3)`) : L(`"그건 장군도 아니구먼." (${z.tries}/3)`, `"That's not even check." (${z.tries}/3)`);
          if (z?.end) note += " " + L(`오늘 ${z.end.solved}판을 풀었다. 어르신이 보온병 보리차를 한 잔 따라 주신다.`, `You solved ${z.end.solved} today. The old player pours you a cup of barley tea from a thermos.`);
          open();
        });
        b.dataset.i = i;
        const bg = i === pick ? "#fde68a" : i === mark ? "#bbf7d0" : targets.includes(i) ? "#fef3c7" : inPalSq(i) ? "#e9c98f" : "#f3d9a4";
        b.style.cssText = `min-width:0;aspect-ratio:1;padding:0;font-size:17px;font-weight:700;background:${bg};color:${p ? (p[0] === "P" ? "#1d4ed8" : "#b91c1c") : "#92400e"};border-radius:${p ? "50%" : "2px"}`;
        g.append(b);
      }
      return g;
    }
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        parts.push(el("p", "sub", L(`박보 ${c.r + 1}/${LV}. 내 말(파랑)을 누르고 갈 곳을 눌러요. 한 수로 외통 장군. 시도 ${c.tries}/3.`, `Puzzle ${c.r + 1}/${LV}. Tap your piece (blue), then where it goes. Checkmate in one. Tries ${c.tries}/3.`)));
        parts.push(grid(c));
        parts.push(el("p", "sub", L("車 차: 곧게 끝까지. 包 포: 말 하나를 넘어서(포는 못 넘음). 馬 마: 한 칸 곧게, 한 칸 비스듬히. 象 상: 한 칸 곧게, 두 칸 비스듬히. 卒 졸: 앞, 옆 한 칸. 궁성 안에선 대각선 줄로도 다녀요.", "車 Chariot: straight, any distance. 包 Cannon: jumps exactly one piece (not a cannon). 馬 Horse: one straight, one diagonal. 象 Elephant: one straight, two diagonal. 卒 Soldier: one forward or sideways. Inside the palace, pieces can also use its diagonal lines.")));
        if (c.hint && c.friend) { const b = btn(L(`🤫 ${nm(c.friend)}의 훈수`, `🤫 Tip from ${nm(c.friend)}`), () => { const f = hint(); if (f != null) { mark = f; note = L(`${nm(c.friend)}: "이 말 써 봐..." 어르신: "어허, 훈수는 반칙인데."`, `${nm(c.friend)}: "Try this piece..." The old player: "Hey now, no coaching."`); } open(); }); b.dataset.hint = "1"; parts.push(b); }
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`공원에 간 날 ${S.n}번, 푼 박보 ${S.solved}판, 별 ${S.stars}개`, `${S.n} park visits, ${S.solved} puzzles solved, ${S.stars} stars`)));
      if (!isDay()) { parts.push(el("p", null, L(`화, 목, 토 14~17시에 ${pname()} 공원 정자에서 어르신들이 장기를 둬요.`, `Tue, Thu and Sat 14:00-17:00, the elders play janggi at the pavilion in a ${pname()} park.`))); return frame(parts); }
      if (S.day === today()) { parts.push(el("p", null, L("오늘은 벌써 한 판 했어요. 어르신은 이제 옆 사람이랑 두신다.", "You already played today. The old player has moved on to a game with a neighbor."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("정자 장기판은 14~17시에 펼쳐져요.", "The pavilion board is out 14:00-17:00."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L(`${pname()} 정류장 근처 공원 정자로 가요. 버스로 갈 수 있어요.`, `Head to the park pavilion near the ${pname()} stop. A bus will get you there.`))); return frame(parts); }
      const vv = VOICES[Math.min(S.n, VOICES.length - 1)];
      parts.push(el("p", null, L("장기 두는 어르신: \"" + vv[0] + "\"", "The janggi player: \"" + vv[1] + "\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const go = btn(L("♟️ 판 앞에 앉기", "♟️ Sit down at the board"), () => { if (start(mate)) mate = null; open(); }); go.dataset.go = "1"; parts.push(go);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "♟️", color: "#fbbf24", t: L("박보 장기 푸는 중", "Solving janggi puzzles"), m: L(`박보 ${S.cur.r + 1}/${LV}`, `Puzzle ${S.cur.r + 1}/${LV}`), go: open, urgent: true };
      if (ANY || !isDay() || S.day === today() || h() >= 17) return null;
      return { ic: "♟️", color: "#fbbf24", t: L("공원 박보 장기", "Janggi puzzles in the park"), m: L(`화목토 14~17시, ${pname()}`, `Tue/Thu/Sat 14:00-17:00, ${pname()}`), go: open, later: h() < 12 };
    });
    K.janggi = { open, start, move, hint, cur, make, legal: b => legal(b, "P"), mates, mated: b => mated(b, "E"), get state() { return S; } };
  });
})();
