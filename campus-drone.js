/* campus-drone.js: 🚁 도안 갑천 둔치 드론 사진. 도안(doan-gwanjeo) 300m, 일요일 10~16시, 한 주 한 번.
   - 위에서 본 100x100 둔치. 이륙장(50,90)에서 떠서 찍을 것 셋(여섯 가운데 seed)을 찍고 돌아온다. 배터리 26칸.
   - 한 칸마다 여덟 방향 가운데 하나로 8만큼 밀거나 제자리. 그 칸 바람(wind(seed, t))이 더해진다. 바람 세기 0~4.
   - 📸 찍기는 칸을 쓰지 않는다. 찍을 것 8 안이면 찍힌다. 바람 3 이상인 칸에 찍으면 흔들린 사진(1점), 아니면 2점.
   - 비행 금지 구역 둘(사람 많은 잔디밭, 다리 위 찻길). 들어가면 호루라기 -2점, 두 번이면 바로 내려야 한다(그 자리 착륙, 회수 안 됨).
   - 배터리가 다 되기 전 이륙장 8 안으로 돌아오면 +2점, 못 오면 드론을 찾으러 강가를 헤맨다(0점, 시간 더 감).
   - 친구와 오면 친구가 바람 보기(다음 두 칸 바람을 미리 알려 줌). 우정 +1, 사진 둘 이상 깨끗하면 +1 더(why drone).
   - step(pos, dir, w)와 wind(seed, t)는 순수 함수.
   이벤트 droneShot {score, photos, clean, safe, friend, first}
   API: KRPG.drone = {open(), start(friend), move(dir), shoot(), cur(), step, wind, DIRS, state}  저장 "kaist.drone.v1"  끄기 ?drone=0, 시험 ?droneany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]drone=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), P = a => L(a[0], a[1]);
  const KEY = "kaist.drone.v1", ANY = /[?&]droneany=1\b/.test(location.search), PLACE = "doan-gwanjeo", BAT = 26, PAD = [50, 90];
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const DIRS = [[0, -1, "⬆️"], [1, -1, "↗️"], [1, 0, "➡️"], [1, 1, "↘️"], [0, 1, "⬇️"], [-1, 1, "↙️"], [-1, 0, "⬅️"], [-1, -1, "↖️"]];
  const SPOTS = [
    ["🦆", ["오리 떼", "Flock of ducks"], [22, 30]], ["🪨", ["징검다리", "Stepping stones"], [70, 40]], ["🌾", ["억새밭", "Silver grass field"], [18, 62]],
    ["🚲", ["자전거 행렬", "Line of cyclists"], [80, 70]], ["🪺", ["물새 둥지", "Waterbird nest"], [45, 15]], ["⛲", ["분수", "Fountain"], [62, 22]]
  ];
  const NOFLY = [[["사람 많은 잔디밭", "Crowded lawn"], [35, 55], 11], [["다리 위 찻길", "Road on the bridge"], [78, 12], 10]];
  const clampF = v => Math.max(0, Math.min(100, v));
  const step = (p, dir, w) => { const D = dir == null ? [0, 0] : DIRS[dir], k = D[0] && D[1] ? 8 / Math.SQRT2 : 8; return [clampF(Math.round((p[0] + D[0] * k + w[0]) * 10) / 10), clampF(Math.round((p[1] + D[1] * k + w[1]) * 10) / 10)]; };
  const wind = (seed, t) => { const m = mix(seed + "w" + (t * 7919 + t)), a = (m % 8) * Math.PI / 4, s = (m >>> 3) % 5; return [Math.round(Math.cos(a) * s * 10) / 10, Math.round(Math.sin(a) * s * 10) / 10, s]; };
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  let S = { week: -1, n: 0, best: 0, photos: 0, lost: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12, wd = () => K.clock?.calendar?.weekday ?? 0, wk = () => Math.floor(d() / 7);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const near = () => { if (ANY) return true; const p = K.player?.pos, q = (K.transit?.places?.() || []).find(x => x.id === PLACE); return !!p && !!q && Math.hypot(q.x - p.x, q.z - p.z) < 300; };
    const isTime = () => ANY || (wd() === 0 && h() >= 10 && h() < 16);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    function start(friend) {
      if (S.cur || S.week === wk() || !near() || !isTime()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const seed = "dr" + (ANY ? "any" + d() : wk()), tg = SPOTS.map((_, i) => i).sort((a, b) => mix(seed + (a * 7919 + a)) - mix(seed + (b * 7919 + b))).slice(0, 3);
      S.cur = { seed, tg, got: {}, pos: PAD.slice(), t: 0, whistle: 0, friend, trail: [PAD.slice()], down: false };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    const zoneAt = p => NOFLY.findIndex(z => dist(p, z[1]) < z[2]);
    function move(dir) {
      const c = S.cur; if (!c || c.down || (dir != null && !DIRS[dir])) return null;
      const w = wind(c.seed, c.t); c.pos = step(c.pos, dir, w); c.t++; c.trail.push(c.pos.slice());
      let zone = -1;
      if ((zone = zoneAt(c.pos)) >= 0) { c.whistle++; if (c.whistle >= 2) c.down = true; }
      save();
      if (c.down || c.t >= BAT) return { pos: c.pos, zone, done: end() };
      return { pos: c.pos, zone, w };
    }
    function shoot() {
      const c = S.cur; if (!c || c.down) return null;
      const w = wind(c.seed, c.t), hit = c.tg.find(i => c.got[i] == null && dist(c.pos, SPOTS[i][2]) < 8);
      if (hit == null) return { hit: null };
      c.got[hit] = w[2] >= 3 ? 1 : 2; save();
      return { hit, clean: c.got[hit] === 2 };
    }
    function land() { const c = S.cur; if (!c || c.down) return null; if (dist(c.pos, PAD) >= 8) return null; return { done: end() }; }
    function end() {
      const c = S.cur; S.cur = null; S.n++;
      const safe = !c.down && dist(c.pos, PAD) < 8, pv = Object.values(c.got), clean = pv.filter(v => v === 2).length;
      const score = pv.reduce((a, b) => a + b, 0) + (safe ? 2 : 0) - c.whistle * 2;
      S.best = Math.max(S.best, score); S.photos += pv.length; if (!safe) S.lost++;
      S.last = { day: d(), score, photos: pv.length, clean, safe, whistle: c.whistle, friend: c.friend }; save();
      if (c.friend) K.bonds?.add?.(c.friend, clean >= 2 ? 2 : 1, "drone");
      K.clock?.advance?.(safe ? 60 : 120);
      K.rpg?.addXP?.(30 + Math.max(0, score) * 10, L("드론 사진", "Drone photos"));
      K.life?.add?.("fun", 12);
      K.emit("droneShot", { score, photos: pv.length, clean, safe, friend: c.friend, first: S.n === 1 });
      return S.last;
    }

    let dialog = null, note = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "drone"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🚁 갑천 둔치 드론 사진", "🚁 Drone photos at Gapcheon"), ), ...parts); if (!dialog.open) dialog.showModal();
    }
    const windTx = w => w[2] === 0 ? L("잔잔", "calm") : `${["➡️", "↘️", "⬇️", "↙️", "⬅️", "↖️", "⬆️", "↗️"][Math.round(Math.atan2(w[1], w[0]) / (Math.PI / 4) + 8) % 8]} ${w[2]}`;
    function draw(c) {
      const cv = el("canvas"); cv.width = 260; cv.height = 260; cv.style.cssText = "display:block;margin:6px auto;border-radius:8px;max-width:100%";
      const g = cv.getContext("2d"), s = 2.6;
      g.fillStyle = "#6c9a5a"; g.fillRect(0, 0, 260, 260);
      g.fillStyle = "#4f7fa8"; g.beginPath(); g.moveTo(0, 95); g.bezierCurveTo(90, 70, 170, 140, 260, 105); g.lineTo(260, 135); g.bezierCurveTo(170, 170, 90, 100, 0, 125); g.fill();
      for (const z of NOFLY) { g.fillStyle = "rgba(220,60,60,.35)"; g.beginPath(); g.arc(z[1][0] * s, z[1][1] * s, z[2] * s, 0, 7); g.fill(); }
      g.font = "16px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
      for (const i of c.tg) { const p = SPOTS[i][2]; g.globalAlpha = c.got[i] != null ? 0.35 : 1; g.fillText(SPOTS[i][0], p[0] * s, p[1] * s); g.globalAlpha = 1; g.strokeStyle = "rgba(255,255,255,.5)"; g.beginPath(); g.arc(p[0] * s, p[1] * s, 8 * s, 0, 7); g.stroke(); }
      g.fillText("🅿️", PAD[0] * s, PAD[1] * s);
      g.strokeStyle = "#ffe08a"; g.beginPath(); c.trail.forEach((p, i) => i ? g.lineTo(p[0] * s, p[1] * s) : g.moveTo(p[0] * s, p[1] * s)); g.stroke();
      g.fillText("🚁", c.pos[0] * s, c.pos[1] * s);
      return cv;
    }
    function open() {
      const parts = [];
      if (note) { parts.push(el("p", "say", note)); note = null; }
      const c = S.cur;
      if (c) {
        const w = wind(c.seed, c.t);
        parts.push(el("p", "sub", L(`배터리 ${BAT - c.t}칸, 지금 바람 ${windTx(w)}, 호루라기 ${c.whistle}번`, `Battery ${BAT - c.t}, wind now ${windTx(w)}, whistles ${c.whistle}`)));
        parts.push(el("p", "letter", c.tg.map(i => `${SPOTS[i][0]} ${P(SPOTS[i][1])} ${c.got[i] == null ? "▫️" : c.got[i] === 2 ? "✅" : "〰️"}`).join("  ")));
        if (c.friend) parts.push(el("p", null, L(`${nm(c.friend)}: "다음 칸 바람 ${windTx(wind(c.seed, c.t + 1))}, 그다음 ${windTx(wind(c.seed, c.t + 2))}."`, `${nm(c.friend)}: "Next wind ${windTx(wind(c.seed, c.t + 1))}, then ${windTx(wind(c.seed, c.t + 2))}."`)));
        parts.push(draw(c));
        const pad = el("div"); pad.style.cssText = "display:grid;grid-template-columns:repeat(3,52px);gap:4px;justify-content:center";
        const order = [7, 0, 1, 6, -1, 2, 5, 4, 3];
        for (const k of order) { const b = btn(k < 0 ? "⏸️" : DIRS[k][2], () => { const z = move(k < 0 ? null : k); note = z.done ? (z.done.safe ? L(`착륙! ${z.done.score}점.`, `Landed! ${z.done.score} pts.`) : L(`드론이 내려앉았다. 강가 풀숲을 한참 뒤졌다. ${z.done.score}점.`, `The drone went down. A long search in the riverside grass. ${z.done.score} pts.`)) : z.zone >= 0 ? L(`호루라기! ${P(NOFLY[z.zone][0])} 위는 비행 금지예요.`, `Whistle! No flying over the ${P(NOFLY[z.zone][0]).toLowerCase()}.`) : null; open(); }); b.dataset.dir = k < 0 ? "hold" : k; pad.append(b); }
        parts.push(pad);
        const r = el("div", "row");
        const sh = btn(L("📸 찍기", "📸 Shoot"), () => { const z = shoot(); note = z.hit == null ? L("찍을 게 화면에 없다.", "Nothing to shoot in frame.") : z.clean ? L(`${P(SPOTS[z.hit][1])}, 선명하게 찍혔다!`, `${P(SPOTS[z.hit][1])}, nice and sharp!`) : L(`${P(SPOTS[z.hit][1])}, 바람에 흔들렸다.`, `${P(SPOTS[z.hit][1])}, blurred by the wind.`); open(); }); sh.dataset.shoot = "1"; r.append(sh);
        if (dist(c.pos, PAD) < 8 && c.t > 0) { const ld = btn(L("🛬 착륙", "🛬 Land"), () => { const z = land(); note = L(`착륙! ${z.done.score}점.`, `Landed! ${z.done.score} pts.`); open(); }); ld.dataset.land = "1"; r.append(ld); }
        parts.push(r);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`드론 ${S.n}번, 최고 ${S.best}점, 찍은 사진 ${S.photos}장`, `${S.n} flights, best ${S.best}, ${S.photos} photos`)));
      if (S.week === wk() && !ANY) { parts.push(el("p", null, L("이번 주 비행은 했어요. 배터리 충전 중.", "You flew this week. Batteries charging."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("일요일 10~16시, 도안 갑천 둔치 드론 비행장에서 사진을 찍어요.", "Sundays 10:00-16:00, take photos at the Doan Gapcheon drone field."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L("도안 갑천 둔치로 가요.", "Head to the Gapcheon riverside in Doan."))); return frame(parts); }
      parts.push(el("p", null, L("찍을 것 셋을 찍고 배터리가 다 되기 전에 돌아와요. 바람 센 칸에 찍으면 흔들려요. 빨간 곳은 비행 금지. 친구와 오면 다음 바람을 알려 줘요.", "Shoot three targets and get back before the battery dies. Shots in strong wind blur. Red areas are no-fly. A friend can call out the next winds.")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn(nm(id), () => { start(id); open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const go = btn(L("🚁 혼자 띄우기", "🚁 Fly solo"), () => { start(null); open(); }); go.dataset.solo = "1"; parts.push(go);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🚁", color: "#7fc8f8", t: L("드론 비행 중", "Flying the drone"), m: L(`배터리 ${BAT - S.cur.t}칸`, `Battery ${BAT - S.cur.t}`), go: open, urgent: true };
      if (ANY || wd() !== 0 || S.week === wk() || h() >= 16) return null;
      return { ic: "🚁", color: "#7fc8f8", t: L("갑천 둔치 드론 사진", "Gapcheon drone photos"), m: L("일 10~16시, 도안", "Sun 10:00-16:00, Doan"), go: open, later: true };
    });
    K.drone = { open, start, move, shoot, land, cur, step, wind, DIRS, SPOTS, NOFLY, get state() { return S; } };
  });
})();
