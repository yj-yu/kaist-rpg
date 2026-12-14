/* campus-waterrocket.js: 💦 물로켓 과녁 대회. 토요일 10~13시, 항공우주공학과(N7-2) 건물 카드에서 주마다 한 번. 학과 동아리가 운동장에서 연다.
   - 페트병 로켓에 물을 얼마나 채울지(10~60%), 펌프로 몇 기압까지 넣을지(2~6), 발사대를 몇 도로 세울지(20~70도) 정한다.
   - 세 번 쏜다. 떨어진 자리와 과녁(그날 35~75m)의 거리를 알려 준다. 3m 안이면 명중, 1m 안이면 한가운데.
   - 바람(그날 정해짐, 앞바람이나 뒷바람)이 날아가는 동안 로켓을 민다. 물은 3분의 1쯤일 때 가장 멀리 간다.
   - 친구(우정 1단계)와 오면 친구가 펌프를 맡아 한 번 귀띔한다. 명중하면 우정 +3, 아니면 +2(why waterrocket).
   - land({water, bar, ang}, wind) -> m 순수 함수.
   이벤트 waterRocket {err, hit, bull, friend, first}
   API: KRPG.waterRocket = {open(), start(friend), set(k, v), launch(), cur(), land, day(seed), state}  저장 "kaist.waterrocket.v1"  끄기 ?waterrocket=0, 시험 ?waterrocketany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]waterrocket=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.waterrocket.v1", ANY = /[?&]waterrocketany=1\b/.test(location.search), SHOTS = 3;
  const RANGE = { water: [0.1, 0.6, 0.05], bar: [2, 6, 0.5], ang: [20, 70, 5] };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  function land(p, wind) {
    const f = p.water, th = p.ang * Math.PI / 180, g = 9.8;
    const v0 = 28 * Math.sqrt(p.bar / 4) * (f * (1 - f) * (1 - f) / (4 / 27));
    const tof = 2 * v0 * Math.sin(th) / g, drag = 1 / (1 + 0.012 * v0);
    return Math.round((v0 * v0 * Math.sin(2 * th) / g * drag + (wind || 0) * tof * 0.5) * 10) / 10;
  }
  const day = seed => ({ target: 35 + mix("wr:t" + seed) % 41, wind: (mix("wr:w" + seed) % 7) - 3 });
  let S = { week: null, n: 0, hits: 0, bulls: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 11, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const isDay = () => ANY || cal().weekday === 6;
    const isTime = () => ANY || (isDay() && h() >= 10 && h() < 13);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() : "w" + Math.floor(d() / 7);
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const t = day(wk());
      S.cur = { ...t, p: { water: 0.5, bar: 3, ang: 60 }, shots: [], friend };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function set(k, v) {
      const c = S.cur, r = RANGE[k]; if (!c || !r) return null;
      const x = Math.round(Math.max(r[0], Math.min(r[1], v)) / r[2]) * r[2];
      c.p[k] = Math.round(x * 100) / 100; save(); return c.p[k];
    }
    function launch() {
      const c = S.cur; if (!c || c.shots.length >= SHOTS) return null;
      const m = land(c.p, c.wind), err = Math.round(Math.abs(m - c.target) * 10) / 10;
      c.shots.push({ p: { ...c.p }, m, err }); K.clock?.advance?.(10); save();
      if (err <= 1 || c.shots.length >= SHOTS) return { m, err, done: end() };
      return { m, err };
    }
    function end() {
      const c = S.cur, err = Math.min(...c.shots.map(s => s.err)), hit = err <= 3, bull = err <= 1; S.cur = null;
      S.n++; if (hit) S.hits++; if (bull) S.bulls++;
      S.last = { day: d(), err, hit, bull, target: c.target, friend: c.friend }; save();
      if (c.friend) K.bonds?.add?.(c.friend, hit ? 3 : 2, "waterrocket");
      K.rpg?.addXP?.(30 + (hit ? 40 : 0) + (bull ? 30 : 0), L("물로켓 대회", "Water rocket contest"));
      K.life?.add?.("fun", 4);
      K.emit("waterRocket", { err, hit, bull, friend: c.friend, first: S.n === 1 });
      return S.last;
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "waterrocket"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("💦 물로켓 과녁 대회", "💦 Water rocket target contest")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const windTx = w => w === 0 ? L("바람 없음", "No wind") : w > 0 ? L(`뒷바람 ${w}m/s`, `Tailwind ${w} m/s`) : L(`앞바람 ${-w}m/s`, `Headwind ${-w} m/s`);
    const label = { water: [["물", "Water"], v => Math.round(v * 100) + "%"], bar: [["압력", "Pressure"], v => v + L("기압", " bar")], ang: [["각도", "Angle"], v => v + "°"] };
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        parts.push(el("p", "sub", L(`과녁 ${c.target}m, ${windTx(c.wind)}. 남은 발사 ${SHOTS - c.shots.length}번. 3m 안이면 명중.`, `Target ${c.target} m, ${windTx(c.wind)}. ${SHOTS - c.shots.length} launches left. Within 3 m is a hit.`)));
        for (const k of ["water", "bar", "ang"]) {
          const r = el("div", "row"), lb = label[k], st = RANGE[k][2];
          r.append(el("span", null, `${L(lb[0][0], lb[0][1])} ${lb[1](c.p[k])}`));
          [[-2, "−−"], [-1, "−"], [1, "+"], [2, "++"]].forEach(([m, t]) => { const b = btn(t, () => { set(k, c.p[k] + m * st); open(); }); b.dataset.k = k; b.dataset.m = m; r.append(b); });
          parts.push(r);
        }
        c.shots.forEach((s, i) => parts.push(el("p", "sub", L(`${i + 1}발: 물 ${Math.round(s.p.water * 100)}%, ${s.p.bar}기압, ${s.p.ang}도 → ${s.m}m (과녁에서 ${s.err}m)`, `Shot ${i + 1}: water ${Math.round(s.p.water * 100)}%, ${s.p.bar} bar, ${s.p.ang}° → ${s.m} m (${s.err} m off)`))));
        if (c.friend && !c.shots.length) parts.push(el("p", "letter", L(`${nm(c.friend)}: "물은 3분의 1쯤이 제일 멀리 가. 너무 많으면 무겁고 너무 적으면 밀 게 없어. 펌프는 내가 할게."`, `${nm(c.friend)}: "About a third water goes farthest. Too much is heavy, too little has nothing to push. I'll pump."`)));
        const go = btn(L("💦 발사!", "💦 Launch!"), () => { const z = launch(); if (!z) return; note = z.done ? (z.done.bull ? L(`${z.m}m, 과녁 한가운데! 동아리 사람들이 물벼락을 맞으며 환호한다.`, `${z.m} m, dead center! The club cheers, getting splashed.`) : z.done.hit ? L(`가장 가까운 발이 ${z.done.err}m. 명중!`, `Closest shot ${z.done.err} m off. A hit!`) : L(`가장 가까운 발이 ${z.done.err}m. 다음 주에 다시.`, `Closest shot ${z.done.err} m off. Next week, then.`)) : L(`${z.m}m에 떨어졌다. 과녁까지 ${z.err}m.`, `Landed at ${z.m} m. ${z.err} m from the target.`); open(); });
        go.dataset.launch = "1"; parts.push(go);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`나간 날 ${S.n}번, 명중 ${S.hits}번, 한가운데 ${S.bulls}번`, `${S.n} contests, ${S.hits} hits, ${S.bulls} bullseyes`)));
      if (!isDay()) { parts.push(el("p", null, L("토요일 10~13시, 항공우주공학과 동아리가 운동장에서 물로켓 과녁 대회를 열어요.", "Saturdays 10:00-13:00, the aerospace club runs a water rocket target contest on the field."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주엔 쐈어요. 운동화가 아직 축축하다.", "You already launched this week. Your sneakers are still damp."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("대회는 10~13시.", "The contest runs 10:00-13:00."))); return frame(parts); }
      parts.push(el("p", null, L("동아리 회장: \"페트병, 물, 펌프. 과녁 하나. 세 발. 젖는 건 각오해.\"", "Club president: \"Bottle, water, pump. One target. Three shots. Expect to get wet.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const go = btn(L("💦 로켓 받기", "💦 Get a rocket"), () => { if (start(mate)) mate = null; open(); }); go.dataset.go = "1"; parts.push(go);
      frame(parts);
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.d !== "N7-2" || !isDay()) return;
      const card = document.getElementById("card"), rw = card?.querySelector(".row"); if (!rw || card.hidden) return;
      card.querySelector("#waterrocket-card")?.remove();
      const box = el("div", "fact"); box.id = "waterrocket-card";
      const b = btn(L("💦 물로켓 대회", "💦 Water rocket contest"), () => { K.closeCard?.(); open(); }); b.style.color = ""; box.append(b); rw.before(box);
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "💦", color: "#48cae4", t: L("물로켓 쏘는 중", "Launching water rockets"), m: L(`과녁 ${S.cur.target}m, ${SHOTS - S.cur.shots.length}발 남음`, `Target ${S.cur.target} m, ${SHOTS - S.cur.shots.length} left`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 13) return null;
      return { ic: "💦", color: "#48cae4", t: L("물로켓 과녁 대회", "Water rocket contest"), m: L("토 10~13시, 항공우주공학과(N7-2)", "Sat 10:00-13:00, Aerospace (N7-2)"), go: open, later: h() < 8 };
    });
    K.waterRocket = { open, start, set, launch, cur, land, day, get state() { return S; } };
  });
})();
