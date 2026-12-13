/* campus-running.js: 🏃 캠퍼스 러닝 코스. 스포츠 컴플렉스(N3) 앞 60m 안에서 게임 6~22시에 코스 셋 가운데 하나를 골라 달린다.
   - 체크포인트는 코스 건물 앞 걸을 수 있는 자리에 하나씩 차례로 빛기둥(메시 하나)이 서고, 10m 안에 들어가면 다음으로 넘어간다. 마지막은 N3로 돌아오기.
   - 시간은 실제 시각으로 잰다. 코스 길이로 정한 기준(직선 거리로 완주 8m/s, 금 10.5m/s)보다 빠르면 메달. 차나 자전거를 타면 기록 무효.
   - 레벨 2부터 라이벌 한결의 기록(직선 9.5m/s)이 코스마다 있고, 완주하면 겨룬 결과로 rivalDuel {kind:"run"}.
   - 화, 목 저녁(19~21시)은 러닝 크루의 날: 만난 친구 둘(우정 1+)이 같이 뛰고, 기준 안에 들어오면 우정 +2씩, XP 덤.
   이벤트 runDone {course, ms, medal, crew, pb}  (medal 0 없음, 1 완주 기준, 2 금)
   API: KRPG.running = {open(), start(id), stop(), COURSES, state}  저장 "kaist.running.v1"  끄기 ?running=0 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]running=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => Array.isArray(a) ? L(a[0], a[1]) : a;
  const KEY = "kaist.running.v1";
  let S = { best: {}, n: 0, gold: 0, crew: 0, crewDay: -1 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const COURSES = [
    { id: "north", ic: "🌲", n: ["북측 한 바퀴", "North loop"], cp: ["N4", "N5", "N25", "N10", "N13"] },
    { id: "center", ic: "🏛️", n: ["대강당, 본관 길", "Auditorium and main hall"], cp: ["E15", "E11", "E9", "E14"] },
    { id: "west", ic: "🎭", n: ["노천극장 서측 길", "West side by the amphitheater"], cp: ["W8", "W9", "N7", "N13"] }
  ];
  const mmss = ms => { const s = Math.max(0, ms / 1000); return `${Math.floor(s / 60)}:${(s % 60).toFixed(1).padStart(4, "0")}`; };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };

  K.onBuilt(() => {
    const T = K.T || window.THREE;
    const h = () => K.clock?.hour ?? 12, d = () => K.clock?.day ?? 0, wd = () => K.clock?.calendar?.weekday ?? 1;
    const B = code => (K.buildings || []).find(b => b?.b?.d === code && b.p);
    const home = () => { const b = B("N3"); return b ? spot(b, null) : null; };
    const nearHome = () => { const q = home(), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 60); };
    const crewNight = () => (wd() === 2 || wd() === 4) && h() >= 19 && h() < 21;
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id).sort((a, b) => (K.bonds?.score?.(b) || 0) - (K.bonds?.score?.(a) || 0));
    const nm = id => K.specials?.info?.(id)?.name || id;
    // 건물 둘레에서 걸을 수 있는 자리(앞 자리 기억)
    const spots = {};
    function spot(b, from) {
      const k = b.b.d; if (spots[k]) return spots[k];
      let best = null, bd = 1e9;
      for (const [bx, bz] of b.p) for (const [dx, dz] of [[4, 0], [-4, 0], [0, 4], [0, -4], [5, 5], [-5, -5], [5, -5], [-5, 5]]) {
        const x = bx + dx, z = bz + dz;
        if (K.player?.blocked?.(x, z) || K.interiors?.roomAt?.(x, z)) continue;
        if (K.distToBuilding && K.distToBuilding(b, x, z) < 2) continue;
        const r = from ? Math.hypot(x - from.x, z - from.z) : Math.hypot(x - b.c[0], z - b.c[1] - 999);
        if (r < bd) { bd = r; best = { x, z }; }
      }
      return (spots[k] = best || { x: b.c[0], z: b.c[1] });
    }
    function route(c) {
      const out = [], h0 = home(); let from = h0;
      for (const code of c.cp) { const b = B(code); if (!b) continue; const s = spot(b, from); out.push({ ...s, code, name: L(b.b.n, b.b.en || b.b.n) }); from = s; }
      out.push({ ...h0, code: "N3", name: L("스포츠 컴플렉스", "Sports complex") });
      let len = 0, prev = h0; for (const q of out) { len += Math.hypot(q.x - prev.x, q.z - prev.z); prev = q; }
      return { pts: out, len };
    }
    // 빛기둥 하나
    let beam = null;
    function showBeam(q) {
      if (!T) return;
      if (!beam) { beam = new T.Mesh(new T.CylinderGeometry(1.6, 1.6, 36, 12, 1, true), new T.MeshBasicMaterial({ color: 0x4dd6ff, transparent: true, opacity: .25, depthWrite: false, side: T.DoubleSide })); beam.name = "campus-running"; K.scene.add(beam); }
      const y = (K.walkHeightAt ? K.walkHeightAt(q.x, q.z) : 0) || 0; beam.position.set(q.x, y + 18, q.z); beam.visible = true;
    }
    const chip = el("div"); chip.id = "campus-running"; chip.hidden = true; chip.setAttribute("role", "status");
    chip.style.cssText = "position:fixed;left:50%;bottom:170px;transform:translateX(-50%);background:rgba(10,20,40,.82);color:#eaf6ff;padding:6px 14px;border-radius:14px;font-weight:600;z-index:30;pointer-events:none";
    document.body.append(chip);
    let R = null;
    const rivalMs = len => len / 9.5 * 1000;
    function start(id) {
      const c = COURSES.find(x => x.id === id); if (!c || R || !nearHome() || h() < 6 || h() >= 22) return null;
      if (K.vehicles?.active) { K.toast?.(L("차에서 내려서 달려요.", "Get out of the car to run.")); return null; }
      const r = route(c), crew = crewNight() && S.crewDay !== d() ? friends().slice(0, 2) : [];
      R = { id, ...r, i: 0, t0: performance.now(), foul: false, crew };
      showBeam(R.pts[0]); chip.hidden = false;
      K.toast?.(L(`🏃 ${P(c.n)} 출발! ${Math.round(r.len)}m` + (crew.length ? `, ${crew.map(nm).join(", ")} 함께` : ""), `🏃 ${P(c.n)}: go! ${Math.round(r.len)} m` + (crew.length ? ` with ${crew.map(nm).join(", ")}` : "")));
      return R;
    }
    function stop() { R = null; chip.hidden = true; if (beam) beam.visible = false; }
    function finish() {
      const len = R.len, ms = performance.now() - R.t0, c = COURSES.find(x => x.id === R.id), par = R.len / 8 * 1000, gold = R.len / 10.5 * 1000;
      const foul = R.foul, medal = foul ? 0 : ms <= gold ? 2 : ms <= par ? 1 : 0, old = S.best[R.id], pb = !foul && (!old || ms < old), crew = R.crew;
      if (pb) S.best[R.id] = Math.round(ms);
      S.n++; if (medal === 2) S.gold++;
      if (crew.length) { S.crew++; S.crewDay = d(); if (medal) for (const id of crew) K.bonds?.add?.(id, 2, "running"); }
      save(); stop();
      K.life?.add?.("energy", -15); K.life?.add?.("fun", 10); K.life?.add?.("clean", -15);
      if (!foul) K.rpg?.addXP?.(15 + medal * 10 + (crew.length ? 10 : 0), L("캠퍼스 러닝", "Campus run"));
      K.emit("runDone", { course: R?.id || c.id, ms: Math.round(ms), medal, crew, pb });
      // 라이벌 한결의 기록(직선 9.5m/s)과 겨루기: 레벨 2부터, 기록 무효면 안 겨룸
      if (!foul && K.rival && (K.rpg?.level?.() ?? 1) >= 2) { const rv = rivalMs(len), win = ms < rv; setTimeout(() => K.toast?.(win ? L(`😼 한결: "${mmss(rv)}가 내 기록인데... 이번엔 인정. 다음엔 안 져."`, `😼 Hangyeol: "My time was ${mmss(rv)}... fine, you win this one."`) : L(`😼 한결: "내 기록은 ${mmss(rv)}. 아직 멀었네?"`, `😼 Hangyeol: "My record is ${mmss(rv)}. Not even close?"`), true), 1200); K.emit("rivalDuel", { kind: "run", win }); }
      K.toast?.(foul ? L("🏃 완주! 그런데 탈것을 타서 기록은 무효예요.", "🏃 Finished! But you rode something, so no record.") : `🏃 ${P(c.n)} ${mmss(ms)} ` + (medal === 2 ? "🥇" : medal ? "🏅" : "") + (pb ? L(" 새 기록!", " New best!") : "") + (crew.length && medal ? L(` 크루 ${crew.map(nm).join(", ")} 우정 +2`, ` Crew ${crew.map(nm).join(", ")} +2 friendship`) : ""), true);
      return { ms, medal, pb };
    }
    const ARROWS = ["⬆️", "↗️", "➡️", "↘️", "⬇️", "↙️", "⬅️", "↖️"]; let fwd = null;
    const arrow = (dx, dz) => { if (!K.camera || !T) return ""; fwd = fwd || new T.Vector3(); K.camera.getWorldDirection(fwd); let a = Math.atan2(dx, dz) - Math.atan2(fwd.x, fwd.z); a = Math.atan2(Math.sin(a), Math.cos(a)); return ARROWS[(Math.round(-a / (Math.PI / 4)) + 8) % 8] + " "; };
    K.onFrame(() => {
      if (!R) return;
      const p = K.player?.pos; if (!p) return;
      if (K.vehicles?.active || (K.speedMul || 1) > 1.05) R.foul = true;
      const q = R.pts[R.i], dist = Math.hypot(q.x - p.x, q.z - p.z);
      if (beam) beam.material.opacity = .18 + .08 * Math.sin(performance.now() / 240);
      if (dist < 10) {
        R.i++; K.audio?.tune?.([[784, 0, .08], [1047, 80, .12]]);
        if (R.i >= R.pts.length) return void finish();
        showBeam(R.pts[R.i]);
      }
      const n = R.pts[R.i], dd = Math.round(Math.hypot(n.x - p.x, n.z - p.z));
      chip.textContent = `${arrow(n.x - p.x, n.z - p.z)}🏃 ${R.i + 1}/${R.pts.length} ${n.name} ${dd}m  ⏱ ${mmss(performance.now() - R.t0)}` + (R.foul ? L("  (기록 무효)", "  (no record)") : "");
    });
    let dialog = null;
    function open() {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "running"; document.body.append(dialog); }
      const parts = [el("h2", null, L("🏃 캠퍼스 러닝 코스", "🏃 Campus Running Routes"))];
      if (R) { parts.push(el("p", null, L("달리는 중이에요. 그만둘까요?", "You're mid-run. Quit?"))); const q = btn(L("그만 달리기", "Stop running"), () => { stop(); dialog.close(); }); parts.push(q); }
      else if (h() < 6 || h() >= 22) parts.push(el("p", null, L("아침 6시부터 밤 10시까지 달릴 수 있어요.", "Open 6 a.m. to 10 p.m.")));
      else if (!nearHome()) { parts.push(el("p", null, L("스포츠 컴플렉스(N3) 앞에서 출발해요.", "Runs start at the sports complex (N3)."))); const g = btn(L("🧭 길 안내", "🧭 Guide me"), () => { dialog.close(); const q = home(); if (q) K.gwanakUI?.guideToStop?.({ x: q.x, z: q.z, name: "스포츠 컴플렉스 (N3)", en: "Sports complex (N3)" }); }); parts.push(g); }
      else {
        if (crewNight() && S.crewDay !== d()) parts.push(el("p", "sub", friends().length ? L(`오늘은 러닝 크루의 날! ${friends().slice(0, 2).map(nm).join(", ")}이(가) 같이 뛰어요.`, `Crew night! ${friends().slice(0, 2).map(nm).join(", ")} will run with you.`) : L("오늘은 러닝 크루의 날. 친구를 사귀면 같이 뛰어요.", "Crew night. Make friends and they'll run with you.")));
        for (const c of COURSES) {
          const r = route(c), b = S.best[c.id];
          const x = btn(`${c.ic} ${P(c.n)}  ${Math.round(r.len)}m  ` + L(`기준 ${mmss(r.len / 8 * 1000)}, 금 ${mmss(r.len / 10.5 * 1000)}`, `par ${mmss(r.len / 8 * 1000)}, gold ${mmss(r.len / 10.5 * 1000)}`) + (b ? L(`  내 최고 ${mmss(b)}`, `  best ${mmss(b)}`) : "") + (K.rival && (K.rpg?.level?.() ?? 1) >= 2 ? L(`  😼 한결 ${mmss(rivalMs(r.len))}`, `  😼 Hangyeol ${mmss(rivalMs(r.len))}`) : ""), () => { if (start(c.id)) dialog.close(); });
          x.dataset.course = c.id; x.style.cssText += ";display:block;width:100%;text-align:left;margin:4px 0"; parts.push(x);
        }
        parts.push(el("p", "sub", L("달리기 키(Shift)를 눌러요. 차나 자전거를 타면 기록이 남지 않아요.", "Hold the run key (Shift). Rides don't count.")));
      }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    K.on("visit", ({ B: b } = {}) => {
      if (b?.b?.d !== "N3") return;
      const card = document.getElementById("card"), row = card?.querySelector(".row"); if (!row || card.hidden) return;
      card.querySelector("#run-card")?.remove();
      const box = el("div", "fact"); box.id = "run-card";
      const x = btn(L("🏃 러닝 코스 달리기", "🏃 Run a campus route"), () => { K.closeCard?.(); open(); }); x.id = "run-open"; x.style.color = ""; box.append(x); row.before(box);
    });
    (K.goalHooks = K.goalHooks || []).push(() => R ? null : crewNight() && S.crewDay !== d() && friends().length ? { ic: "🏃", color: "#4dd6ff", t: L("러닝 크루의 날", "Running crew night"), m: L("스포츠 컴플렉스(N3), 19~21시", "Sports complex (N3), 19 to 21"), go: () => open() } : null);
    K.running = { open, start, stop, COURSES, route: id => route(COURSES.find(c => c.id === id)), get state() { return S; }, get run() { return R; } };
  });
})();
