/* campus-snowball.js: ❄️ 눈싸움. 눈 오는 날(K.weather.kind === "snow") 10~17시, 오리연못 둘레(50m)에서 친구들(우정 1단계 이상, 셋까지)과 눈싸움. 하루 한 번.
   - 옆에서 본 마당에 눈 벽이 셋(8m, 12m, 16m). 친구 머리가 벽 하나 뒤로 빼꼼 나온다. 각도와 힘을 정해 눈뭉치를 던진다(열 개).
   - 바람이 던질 때마다 바뀐다(←, → 세기 표시). 눈뭉치는 벽 위를 넘어(벽 높이 1.2m) 벽 바로 뒤 머리 높이(1.0~1.7m)에 닿아야 맞는다.
   - 맞히면 친구가 다른 벽으로 옮긴다. 빗나가면 친구가 되던진다(맞은 횟수는 그냥 웃음거리).
   - 비행은 순수 함수 fly(angle, power, wind, x): 높이 1.5m에서 출발, 중력 9.8, 바람은 가로 가속도.
   - 끝나면 같이 한 친구 모두 우정 +2(why "snowball"), 다섯 번 넘게 맞히면 XP 더.
   이벤트 snowball {hits, ids, got}
   API: KRPG.snowball = {open(), start(ids), toss(angle, power), fly, hitAt, state}  저장 "kaist.snowball.v1"  끄기 ?snowball=0, 시험 ?snowballany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]snowball=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.snowball.v1", ANY = /[?&]snowballany=1\b/.test(location.search), POND = { x: 140, z: 218 }, BALLS = 10;
  const WALLS = [8, 12, 16], WALL_H = 1.2, G = 9.8;
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const jo = (w, a, b) => { const c = (w || "").charCodeAt((w || "").length - 1); return w + (c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28 ? a : b); };
  // 가로 x에 닿을 때의 높이(못 닿으면 null). angle 도, power m/s, wind m/s² (오른쪽 +)
  function fly(angle, power, wind, x) {
    const a = angle * Math.PI / 180, vx = power * Math.cos(a), vy = power * Math.sin(a);
    let t;
    if (Math.abs(wind) < 1e-6) t = x / vx;
    else { const disc = vx * vx + 2 * wind * x; if (disc < 0) return null; t = (-vx + Math.sqrt(disc)) / wind; }
    if (!(t >= 0)) return null;
    const y = 1.5 + vy * t - G / 2 * t * t;
    return y;
  }
  // 벽 w 뒤 머리에 맞나: 벽에서 벽 높이 넘고, 벽 0.4m 뒤에서 머리 높이
  function hitAt(angle, power, wind, w) {
    const X = WALLS[w], y0 = fly(angle, power, wind, X), y1 = fly(angle, power, wind, X + .4);
    return y0 != null && y1 != null && y0 > WALL_H && y1 >= 1.0 && y1 <= 1.7;
  }
  let S = { day: -1, cur: null, n: 0, best: 0, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12;
    const snowy = () => ANY || K.weather?.kind === "snow";
    const near = () => { if (ANY) return true; const p = K.player?.pos; return !!(p && Math.hypot(POND.x - p.x, POND.z - p.z) < 50); };
    const openNow = () => ANY || (snowy() && h() >= 10 && h() < 17);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const windOf = c => ((mix("sbw:" + c.seed + ":" + c.thrown) % 9) - 4) * 0.5; // -2 ~ 2
    function start(ids) {
      if (S.cur || S.day === d() || !openNow() || !near()) return null;
      const fs = friends(); ids = (ids || []).filter(id => fs.includes(id)).slice(0, 3); if (!ids.length) return null;
      S.day = d(); const c = { seed: "sb:" + d(), ids, thrown: 0, hits: 0, got: 0, wall: 1, who: 0, path: null, msg: null };
      c.wind = windOf(c); S.cur = c; save(); return c;
    }
    function toss(angle, power) {
      const c = S.cur; if (!c) return null;
      angle = Math.max(10, Math.min(70, +angle || 0)); power = Math.max(6, Math.min(20, +power || 0));
      const hit = hitAt(angle, power, c.wind, c.wall);
      c.path = { angle, power, wind: c.wind }; c.thrown++;
      if (hit) { c.hits++; c.msg = "hit"; c.wall = (c.wall + 1 + mix("sbm:" + c.seed + c.thrown) % 2) % 3; c.who = (c.who + 1) % c.ids.length; }
      else { const back = mix("sbb:" + c.seed + c.thrown) % 3 === 0; if (back) c.got++; c.msg = back ? "got" : "miss"; }
      c.wind = windOf(c); save();
      if (c.thrown >= BALLS) return finish();
      return { hit, c };
    }
    function finish() {
      const c = S.cur; S.cur = null; S.n++; S.best = Math.max(S.best, c.hits);
      S.last = { day: d(), hits: c.hits, ids: c.ids, got: c.got }; save();
      for (const id of c.ids) K.bonds?.add?.(id, 2, "snowball");
      K.rpg?.addXP?.(25 + c.hits * 6, L("눈싸움", "Snowball fight"));
      K.life?.add?.("fun", 12); K.life?.add?.("energy", -8);
      K.emit("snowball", { hits: c.hits, ids: c.ids, got: c.got });
      return { done: true, hits: c.hits, got: c.got, ids: c.ids, c };
    }

    let dialog = null, pick = [], ang = 40, pow = 12;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "snowball"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("❄️ 오리연못 눈싸움", "❄️ Snowball fight at the duck pond")), ...parts); if (!dialog.open) dialog.showModal();
    }
    function scene(c) {
      const cv = el("canvas"); cv.width = 340; cv.height = 170; cv.style.cssText = "width:100%;background:#cfe3f3;border-radius:8px";
      const g = cv.getContext("2d"), sx = x => 14 + x * 17, sy = y => 150 - y * 34;
      g.fillStyle = "#f7fbff"; g.fillRect(0, sy(0), 340, 20);
      g.font = "20px sans-serif"; g.fillText("🧍", sx(0) - 10, sy(0.4));
      WALLS.forEach((X, i) => {
        g.fillStyle = "#ffffff"; g.strokeStyle = "#9fb9cc"; g.fillRect(sx(X) - 6, sy(WALL_H), 12, sy(0) - sy(WALL_H)); g.strokeRect(sx(X) - 6, sy(WALL_H), 12, sy(0) - sy(WALL_H));
        if (c && i === c.wall) g.fillText("🙂", sx(X + .4) - 4, sy(1.2));
      });
      if (c?.path) {
        g.strokeStyle = c.msg === "hit" ? "#e05a5a" : "#5a7ad0"; g.setLineDash([4, 4]); g.beginPath();
        for (let x = 0; x <= 19; x += .25) { const y = fly(c.path.angle, c.path.power, c.path.wind, x); if (y == null || y < 0) break; const px = sx(x), py = sy(y); x ? g.lineTo(px, py) : g.moveTo(px, py); }
        g.stroke(); g.setLineDash([]);
      }
      return cv;
    }
    function open(note) {
      const c = S.cur, parts = [];
      if (note) parts.push(el("p", "say", note));
      if (!c) {
        if (S.day === d()) { if (!note) parts.push(el("p", null, S.last ? L(`오늘 눈싸움은 끝. 맞힌 눈뭉치 ${S.last.hits}개.`, `Today's snowball fight is over. Hits: ${S.last.hits}.`) : "")); return frame(parts); }
        if (!openNow() || !near()) { parts.push(el("p", null, L("눈 오는 날 10~17시, 오리연못 둘레에서 친구들과 눈싸움을 할 수 있어요. 바람을 보고 각도와 힘을 맞춰 눈 벽 뒤 머리를 맞혀요.", "On snowy days, 10:00-17:00, have a snowball fight with friends around the duck pond. Read the wind, set angle and power, and hit the heads behind the snow walls."))); return frame(parts); }
        const fs = friends();
        if (!fs.length) { parts.push(el("p", null, L("같이 눈싸움할 친구가 아직 없어요.", "No friends to throw snow at yet."))); return frame(parts); }
        parts.push(el("p", null, L("편을 고르자. 상대할 친구(셋까지):", "Pick your opponents (up to three):")));
        const row = el("div", "row"); for (const id of fs.slice(0, 6)) { const b = btn((pick.includes(id) ? "✅ " : "") + nm(id), () => { pick = pick.includes(id) ? pick.filter(x => x !== id) : pick.concat(id).slice(-3); open(); }); b.dataset.mate = id; row.append(b); } parts.push(row);
        if (pick.length) { const go = btn(L("❄️ 눈 벽 쌓고 시작", "❄️ Build walls and start"), () => { start(pick); pick = []; open(); }); go.dataset.start = "1"; parts.push(go); }
        return frame(parts);
      }
      const who = nm(c.ids[c.who]), wd = c.wind;
      parts.push(el("p", "sub", L(`눈뭉치 ${BALLS - c.thrown}개 남음, 맞힘 ${c.hits}, 맞음 ${c.got}`, `${BALLS - c.thrown} snowballs left, hits ${c.hits}, got hit ${c.got}`)));
      if (c.msg) parts.push(el("p", "sub", c.msg === "hit" ? L("퍽! 명중. 상대가 다른 벽으로 옮긴다.", "Thwack! Direct hit. They scramble to another wall.") : c.msg === "got" ? L("빗나갔다. 그리고 얼굴로 날아온 답장.", "Missed. And the reply lands right on your face.") : L("빗나갔다. 벽에 퍽.", "Missed. Splat on the wall.")));
      parts.push(el("p", null, L(`${jo(who, "이", "가")} ${WALLS[c.wall]}m 벽 뒤에서 빼꼼. 바람 `, `${who} peeks from behind the ${WALLS[c.wall]} m wall. Wind `) + (wd === 0 ? L("없음", "calm") : (wd > 0 ? "→ " : "← ") + Math.abs(wd).toFixed(1))));
      parts.push(scene(c));
      const mk = (lab, min, max, v, set, id) => { const w = el("label"); w.style.cssText = "display:block;margin:4px 0"; const s = el("span", null, `${lab} ${v}`); const i = el("input"); i.type = "range"; i.min = min; i.max = max; i.value = v; i.id = id; i.style.width = "100%"; i.oninput = () => { set(+i.value); s.textContent = `${lab} ${i.value}`; }; w.append(s, i); return w; };
      parts.push(mk(L("각도", "Angle"), 10, 70, ang, v => { ang = v; }, "sb-angle"), mk(L("힘", "Power"), 6, 20, pow, v => { pow = v; }, "sb-power"));
      const t = btn(L("☃️ 던지기", "☃️ Throw"), () => { const r = toss(ang, pow); if (r?.done) return endView(r); open(); }); t.dataset.toss = "1"; parts.push(t);
      frame(parts);
    }
    function endView(r) {
      open(r.hits >= 6 ? L(`눈뭉치 열 개 가운데 ${r.hits}개 명중! ${r.ids.map(nm).join(", ")}, 눈을 털며 항복을 외쳤다.`, `${r.hits} of ten snowballs hit! ${r.ids.map(nm).join(", ")} shake off the snow and surrender.`) : L(`${r.hits}개 맞히고 ${r.got}번 맞았다. 다 같이 젖은 장갑을 들고 매점 유자차를 마시러 갔다.`, `${r.hits} hits, got hit ${r.got} times. Everyone carries soggy gloves to the store for hot citron tea.`));
    }
    let told = -1;
    K.onFrame(() => {
      if (ANY || told === d() || S.day === d() || !openNow() || !friends().length || document.querySelector("dialog[open]")) return;
      if (near()) { told = d(); K.toast?.(L("❄️ 연못 둘레에 눈이 소복하다. 눈싸움하기 딱 좋다. 목표판에서 열 수 있어요.", "❄️ Fresh snow all around the pond. Perfect for a snowball fight. Open it from your goals.")); }
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "❄️", color: "#a8d8ff", t: L("눈싸움 중", "Snowball fight"), m: L("던지기 창 열기", "Open the throw view"), go: open, urgent: true };
      if (ANY || !openNow() || S.day === d() || !friends().length) return null;
      return { ic: "☃️", color: "#a8d8ff", t: L("눈 오는 날 눈싸움", "Snow-day snowball fight"), m: L("오리연못, 17시까지", "Duck pond, until 17:00"), x: POND.x, z: POND.z, go: near() ? open : undefined, urgent: true };
    });
    K.snowball = { open, start, toss, fly, hitAt, WALLS, get state() { return S; } };
  });
})();
