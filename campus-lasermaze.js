/* campus-lasermaze.js: 🪞 물리학과 광학 실험실, 레이저 거울 미로. 목요일 13~16시, 물리학과(E6-2) 건물 카드에서 주마다 한 번.
   - 7x7 광학 테이블. 왼쪽 벽 한 줄에서 레이저가 들어온다. 검은 칸은 받침대(빛을 막음), 🎯 칸이 검출기.
   - 빈 칸을 누르면 거울이 / → \ → 없음 차례로 바뀐다. 거울은 판마다 (그 판의 최소 꺾임 + 1)개까지.
   - "쏘기"를 누르면 빛길이 그려진다. 검출기에 닿으면 다음 판. 판은 셋(꺾임 2, 3, 4번짜리), 그 주 씨앗으로 만든다.
   - make(seed, turns)는 숨은 빛길을 먼저 그리고 그 둘레 밖에 받침대를 놓아 늘 풀린다. 거울 없이 바로 닿는 판은 버린다.
   - 판마다 첫 쏘기에 맞히면 2점, 그 뒤면 1점. 6점이면 별. 친구(우정 1단계)와 오면 판마다 거울 하나 자리를 귀띔(why lasermaze). 우정 +2, 별이면 +3.
   - trace(lv, mirrors), make(seed, turns) 순수 함수.
   이벤트 laserMaze {pts, star, friend, first}
   API: KRPG.laserMaze = {open(), start(friend), toggle(k), fire(), cur(), trace, make, state}  저장 "kaist.lasermaze.v1"  끄기 ?lasermaze=0, 시험 ?lasermazeany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]lasermaze=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.lasermaze.v1", ANY = /[?&]lasermazeany=1\b/.test(location.search), N = 7, TURNS = [2, 3, 4];
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  // lv = {r: 들어오는 줄, t: [x, y] 검출기, blocks: [칸 번호], par}, mirrors = {칸 번호: "/" 또는 "\\"}
  function trace(lv, m) {
    let x = -1, y = lv.r, dx = 1, dy = 0; const path = [];
    for (let i = 0; i < 200; i++) {
      x += dx; y += dy;
      if (x < 0 || y < 0 || x >= N || y >= N) return { hit: false, path };
      const k = y * N + x; if (lv.blocks.includes(k)) return { hit: false, path };
      path.push(k); if (x === lv.t[0] && y === lv.t[1]) return { hit: true, path };
      const c = m[k]; if (c === "/") [dx, dy] = [-dy, -dx]; else if (c === "\\") [dx, dy] = [dy, dx];
    }
    return { hit: false, path };
  }
  function make(seed, turns) {
    for (let a = 0; a < 500; a++) {
      let rnd = mix(seed + ":" + a);
      const R = n => { rnd = (Math.imul(rnd ^ (rnd >>> 13), 1103515245) + 12345) >>> 0; return (rnd >>> 8) % n; };
      const r = R(N); let x = -1, y = r, dx = 1, dy = 0, ok = true; const used = new Set(), sol = {};
      for (let t = 0; t <= turns && ok; t++) {
        const len = 1 + R(4);
        for (let s = 0; s < len; s++) { x += dx; y += dy; if (x < 0 || y < 0 || x >= N || y >= N || used.has(y * N + x)) { ok = false; break; } used.add(y * N + x); }
        if (!ok || t === turns) break;
        const up = R(2), nd = dx ? [0, up ? -1 : 1] : [up ? -1 : 1, 0];
        sol[y * N + x] = (dx === 1 && nd[1] === -1) || (dx === -1 && nd[1] === 1) || (dy === 1 && nd[0] === -1) || (dy === -1 && nd[0] === 1) ? "/" : "\\";
        [dx, dy] = nd;
      }
      if (!ok) continue;
      const blocks = []; let g = 0;
      while (blocks.length < 7 && g++ < 100) { const k = R(N * N); if (!used.has(k) && !blocks.includes(k)) blocks.push(k); }
      const lv = { r, t: [x, y], blocks, par: turns };
      if (!trace(lv, sol).hit || trace(lv, {}).hit) continue;
      return { lv, sol };
    }
    return null;
  }
  let S = { week: null, n: 0, stars: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 14, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const isDay = () => ANY || cal().weekday === 4;
    const isTime = () => ANY || (isDay() && h() >= 13 && h() < 16);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() : "w" + Math.floor(d() / 7);
    const board = i => make(S.cur.seed + ":" + i, TURNS[i]);
    function hintFor(i, friend) { if (!friend) return {}; const z = make(S.cur.seed + ":" + i, TURNS[i]), ks = Object.keys(z.sol); const k = ks[mix(friend + i) % ks.length]; return { [k]: z.sol[k] }; }
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      S.cur = { seed: wk(), i: 0, m: {}, shots: 0, pts: 0, last: null, friend };
      S.cur.m = hintFor(0, friend); S.cur.fixed = Object.keys(S.cur.m);
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function toggle(k) {
      const c = S.cur; if (!c) return null; k = String(k);
      const lv = board(c.i).lv, kk = +k;
      if (!(kk >= 0 && kk < N * N) || lv.blocks.includes(kk) || kk === lv.t[1] * N + lv.t[0] || c.fixed.includes(k)) return null;
      const now = c.m[k], next = now === "/" ? "\\" : now === "\\" ? null : "/";
      if (!now && Object.keys(c.m).length >= lv.par + 1) return null;
      if (next) c.m[k] = next; else delete c.m[k];
      c.last = null; save(); return next;
    }
    function fire() {
      const c = S.cur; if (!c) return null;
      const lv = board(c.i).lv, z = trace(lv, c.m); c.shots++; c.last = z.path; K.clock?.advance?.(3);
      if (!z.hit) { save(); return { hit: false, path: z.path }; }
      const got = c.shots === 1 ? 2 : 1; c.pts += got;
      const res = { hit: true, got, path: z.path };
      c.i++; c.shots = 0; c.last = null;
      if (c.i >= TURNS.length) { res.end = finish(); return res; }
      c.m = hintFor(c.i, c.friend); c.fixed = Object.keys(c.m); save(); return res;
    }
    function finish() {
      const c = S.cur; S.cur = null;
      const star = c.pts === 6; S.n++; if (star) S.stars++;
      S.last = { day: d(), pts: c.pts, star, friend: c.friend }; save();
      if (c.friend) K.bonds?.add?.(c.friend, star ? 3 : 2, "lasermaze");
      K.rpg?.addXP?.(30 + c.pts * 8 + (star ? 15 : 0), L("광학 실험실", "Optics lab"));
      K.life?.add?.("fun", 3);
      K.emit("laserMaze", { pts: c.pts, star, friend: c.friend, first: S.n === 1 });
      return S.last;
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "lasermaze"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🪞 레이저 거울 미로", "🪞 Laser mirror maze")), ...parts); if (!dialog.open) dialog.showModal();
    }
    function grid(c) {
      const lv = board(c.i).lv, lit = new Set(c.last || []);
      const g = el("div"); g.style.cssText = `display:grid;grid-template-columns:22px repeat(${N},1fr);gap:2px;max-width:320px;margin:6px 0`;
      for (let y = 0; y < N; y++) {
        const s = el("span", null, y === lv.r ? "🔴" : ""); s.style.cssText = "align-self:center;font-size:12px"; g.append(s);
        for (let x = 0; x < N; x++) {
          const k = y * N + x, blk = lv.blocks.includes(k), tgt = x === lv.t[0] && y === lv.t[1], m = c.m[k];
          const b = btn(tgt ? "🎯" : m === "/" ? "╱" : m === "\\" ? "╲" : "", () => { toggle(k); open(); });
          b.dataset.k = k; b.disabled = blk || tgt;
          b.style.cssText = `min-width:0;min-height:38px;padding:0;font-size:18px;color:#e0f2fe;background:${blk ? "#020617" : lit.has(k) ? "rgba(239,68,68,.45)" : "#1e293b"};${c.fixed.includes(String(k)) ? "outline:2px solid #a5f3fc;" : ""}`;
          g.append(b);
        }
      }
      return g;
    }
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const lv = board(c.i).lv;
        parts.push(el("p", "sub", L(`판 ${c.i + 1}/3. 거울 ${Object.keys(c.m).length}/${lv.par + 1}개. 빨간 점에서 빛이 들어와요. 지금 ${c.pts}점.`, `Board ${c.i + 1}/3. Mirrors ${Object.keys(c.m).length}/${lv.par + 1}. The beam enters at the red dot. Score so far: ${c.pts}.`)));
        if (c.friend && c.fixed.length && !c.shots) parts.push(el("p", "letter", L(`${nm(c.friend)}: "파란 테 거울은 내가 맞춰 뒀어. 나머진 너한테 맡길게."`, `${nm(c.friend)}: "I set the mirror with the blue frame. The rest is yours."`)));
        parts.push(grid(c));
        const go = btn(L("🔴 쏘기", "🔴 Fire"), () => {
          const z = fire();
          if (!z.hit) note = L("빛이 엉뚱한 데로 새 버렸다. 빨갛게 지나간 길을 보고 다시 맞춰 봐요.", "The beam strayed. Follow the red trail and adjust.");
          else if (z.end) note = L(`검출기 불이 세 번 다 켜졌다! 조교가 엄지를 든다. 오늘 ${z.end.pts}점${z.end.star ? ", 별 하나!" : "."}`, `All three detectors lit! The TA gives a thumbs up. ${z.end.pts} points today${z.end.star ? ", plus a star!" : "."}`);
          else note = L(`삐! 검출기에 닿았다. (${z.got}점) 다음 판.`, `Beep! The detector caught it. (${z.got} pts) Next board.`);
          open();
        }); go.dataset.fire = "1"; parts.push(go);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`실험한 날 ${S.n}번, 별 ${S.stars}개`, `${S.n} lab days, ${S.stars} stars`)));
      if (!isDay()) { parts.push(el("p", null, L("목요일 13~16시, 물리학과 광학 실험실에서 거울로 레이저 길을 내요.", "Thursdays 13:00-16:00, steer a laser with mirrors in the Physics optics lab."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주엔 했어요. 눈을 감아도 빨간 선이 보이는 것 같다.", "Done this week. You can still see red lines with your eyes closed."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("광학 실험실은 13~16시.", "The optics lab runs 13:00-16:00."))); return frame(parts); }
      parts.push(el("p", null, L("조교: \"보안경 쓰고, 빛길에 눈 대지 말고요. 들어온 각도 그대로 반사돼서 나가요. 거울은 아껴 쓰세요.\"", "The TA: \"Goggles on, and never put your eye in the beam. It reflects at the angle it comes in. Use mirrors sparingly.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const go = btn(L("🥽 보안경 쓰기", "🥽 Put on goggles"), () => { if (start(mate)) mate = null; open(); }); go.dataset.go = "1"; parts.push(go);
      frame(parts);
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.d !== "E6-2" || !isDay()) return;
      const card = document.getElementById("card"), rw = card?.querySelector(".row"); if (!rw || card.hidden) return;
      card.querySelector("#lasermaze-card")?.remove();
      const box = el("div", "fact"); box.id = "lasermaze-card";
      const b = btn(L("🪞 광학 실험실", "🪞 Optics lab"), () => { K.closeCard?.(); open(); }); b.style.color = ""; box.append(b); rw.before(box);
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🪞", color: "#f87171", t: L("레이저 길 내는 중", "Steering the laser"), m: L(`판 ${S.cur.i + 1}/3`, `Board ${S.cur.i + 1}/3`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 16) return null;
      return { ic: "🪞", color: "#f87171", t: L("물리학과 광학 실험실", "Physics optics lab"), m: L("목 13~16시, 물리학과(E6-2)", "Thu 13:00-16:00, Physics (E6-2)"), go: open, later: h() < 11 };
    });
    K.laserMaze = { open, start, toggle, fire, cur, trace, make, get state() { return S; } };
  });
})();
