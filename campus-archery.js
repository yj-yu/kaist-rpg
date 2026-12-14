/* campus-archery.js: 🏹 동네 활터 국궁 체험. 용전 가양 쪽(yongjeon-gayang) 하차 지점 300m, 토, 일 10~17시, 하루 한 순(화살 다섯).
   - 처음 사대에 서면 인사부터: 맞는 인사("활 배웁니다")를 고르면 사범님이 웃는다(우정 아님, 첫인상).
   - 빌린 활은 날마다 조준이 조금 다르다(숨은 값). 높낮이(#ar-elev)와 좌우(#ar-aim)를 정해 쏘면 과녁 어디에 갔는지 보인다.
     화살마다 바람이 바뀐다(깃발로 미리 보임). 바람 1마다 좌우로 1.2m 민다. 과녁은 가로 2m, 세로 2.66m(가운데에서 ±1, ±1.33).
   - shot(elev, aim, wind, seed) 순수 함수. 다섯 발 다 맞히면 몰기. 친구와 가면 친구 점수도(정해진 실력) 나오고 우정 +2(why "archery").
   이벤트 archery {hits, mate, first}
   API: KRPG.archery = {open(), start(mate), bow(k), shoot(elev, aim), shot(), cur(), state}  저장 "kaist.archery.v1"  끄기 ?archery=0, 시험 ?archeryany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]archery=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), P = a => L(a[0], a[1]);
  const KEY = "kaist.archery.v1", ANY = /[?&]archeryany=1\b/.test(location.search), PLACE = "yongjeon-gayang";
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const jo = (w, a, b) => { const c = (w || "").charCodeAt((w || "").length - 1); return w + (c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28 ? a : b); };
  const u = (s, a, b) => a + (mix(s) % 1000) / 999 * (b - a);
  // 과녁 앞 착지점(m). sight: 그날 활의 숨은 높낮이 영점
  function shot(elev, aim, wind, seed, sight) {
    const y = (elev - sight) * 4 + u(seed + "ny", -.2, .2), x = aim * 4 + wind * 1.2 + u(seed + "nx", -.2, .2);
    return { x: Math.round(x * 100) / 100, y: Math.round(y * 100) / 100, hit: Math.abs(x) <= 1 && Math.abs(y) <= 1.33 };
  }
  const BOWS = [["\"활 배웁니다.\"", "\"I'm here to learn the bow.\""], ["\"한 발 쏴 보겠습니다!\"", "\"Let me take a shot!\""], ["(말없이 사대에 선다)", "(Steps up silently)"]];
  let S = { day: -1, n: 0, best: 0, hits: 0, molgi: 0, bowOk: null, run: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12, wd = () => K.clock?.calendar?.weekday ?? 6;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const near = () => { if (ANY) return true; const p = K.player?.pos, q = (K.transit?.places?.() || []).find(x => x.id === PLACE); return !!p && !!q && Math.hypot(q.x - p.x, q.z - p.z) < 300; };
    const isTime = () => ANY || ((wd() === 0 || wd() === 6) && h() >= 10 && h() < 17);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    function start(mate) {
      if (S.run || S.day === d() || !near() || !isTime()) return null;
      if (mate && !friends().includes(mate)) mate = null;
      const seed = "ar" + d();
      const winds = [0, 1, 2, 3, 4].map(i => Math.round(u(seed + "w" + i, -1.5, 1.5) * 10) / 10);
      S.day = d(); S.run = { seed, sight: Math.round(u(seed + "s", -1, 1) * 10) / 10, winds, i: 0, log: [], mate: mate || null, greet: S.bowOk == null }; save();
      return S.run;
    }
    const cur = () => S.run;
    function bow(k) { const r = S.run; if (!r || !r.greet || !BOWS[k]) return null; r.greet = false; S.bowOk = k === 0; save(); return S.bowOk; }
    function shoot(elev, aim) {
      const r = S.run; if (!r || r.greet || r.i >= 5) return null;
      elev = Math.max(-2, Math.min(2, Number(elev) || 0)); aim = Math.max(-2, Math.min(2, Number(aim) || 0));
      const s = shot(elev, aim, r.winds[r.i], r.seed + r.i, r.sight);
      r.log.push({ ...s, elev, aim, wind: r.winds[r.i] }); r.i++; save();
      if (r.i >= 5) return end();
      return s;
    }
    function end() {
      const r = S.run; S.run = null; S.n++;
      const hits = r.log.filter(x => x.hit).length, first = S.n === 1;
      const mateHits = r.mate ? 1 + mix("am" + r.mate + d()) % 4 : null;
      S.hits += hits; S.best = Math.max(S.best, hits); if (hits === 5) S.molgi++;
      S.last = { day: d(), hits, mate: r.mate, mateHits, log: r.log }; save();
      if (r.mate) K.bonds?.add?.(r.mate, 2, "archery");
      K.clock?.advance?.(60);
      K.rpg?.addXP?.(10 + hits * 6, L("국궁", "Korean archery"));
      K.life?.add?.("fun", 10);
      K.emit("archery", { hits, mate: r.mate, first });
      return { done: true, hits, mateHits, last: r.log[r.log.length - 1] };
    }

    let dialog = null, note = null, mate = null, elev = 0, aim = 0;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "archery"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🏹 동네 활터", "🏹 Neighborhood archery range")), ...parts); if (!dialog.open) dialog.showModal();
    }
    function target(log) {
      const cv = el("canvas"); cv.width = 200; cv.height = 240; cv.style.cssText = "width:160px;display:block;margin:6px auto;background:#cfe3c4;border-radius:6px";
      const g = cv.getContext("2d"), S2 = 40, cx = 100, cy = 120; // 1m = 40px
      g.fillStyle = "#2f4f7a"; g.fillRect(cx - S2, cy - 1.33 * S2, 2 * S2, 2.66 * S2);
      g.fillStyle = "#d8443b"; g.beginPath(); g.arc(cx, cy, S2 * .45, 0, 7); g.fill();
      log.forEach((s, k) => { g.fillStyle = s.hit ? "#ffd84d" : "#222"; g.beginPath(); g.arc(cx + Math.max(-2.4, Math.min(2.4, s.x)) * S2, cy - Math.max(-2.9, Math.min(2.9, s.y)) * S2, 5, 0, 7); g.fill(); g.fillStyle = "#000"; g.font = "10px sans-serif"; g.fillText(String(k + 1), cx + Math.max(-2.4, Math.min(2.4, s.x)) * S2 + 6, cy - Math.max(-2.9, Math.min(2.9, s.y)) * S2 - 4); });
      return cv;
    }
    const where = s => {
      const v = Math.abs(s.y) <= 1.33 ? "" : s.y > 0 ? L(`위로 ${(s.y - 1.33).toFixed(1)}m 넘음`, `${(s.y - 1.33).toFixed(1)}m over the top`) : L(`아래로 ${(-s.y - 1.33).toFixed(1)}m 짧음`, `${(-s.y - 1.33).toFixed(1)}m short`);
      const hz = Math.abs(s.x) <= 1 ? "" : s.x > 0 ? L(`오른쪽으로 ${(s.x - 1).toFixed(1)}m 빗나감`, `${(s.x - 1).toFixed(1)}m wide right`) : L(`왼쪽으로 ${(-s.x - 1).toFixed(1)}m 빗나감`, `${(-s.x - 1).toFixed(1)}m wide left`);
      return s.hit ? L("관중! 과녁 맞는 소리가 탕 울린다.", "Hit! The target rings with a clean thwack.") : [v, hz].filter(Boolean).join(", ");
    };
    function open() {
      const parts = [];
      if (note) { parts.push(el("p", "say", note)); note = null; }
      const r = S.run;
      if (r && r.greet) {
        parts.push(el("p", null, L("사대에 섰다. 옆 사람들이 쳐다본다. 첫마디는?", "You step onto the line. People glance over. First words?")));
        for (const k of [2, 0, 1]) { const b = btn(P(BOWS[k]), () => { const ok = bow(k); note = ok ? L("사범님: \"오, 예법을 아네. 어깨 힘 빼고, 숨 내쉬면서.\"", "Instructor: \"Oh, you know the etiquette. Relax the shoulders, breathe out as you release.\"") : L("사범님: \"허허, 여기선 '활 배웁니다' 하고 서는 거야. 자, 어깨 힘 빼고.\"", "Instructor: \"Ha, here you say 'I'm here to learn the bow' first. Now, relax the shoulders.\""); open(); }); b.dataset.bow = k; b.style.cssText += ";display:block;margin:4px 0"; parts.push(b); }
        return frame(parts);
      }
      if (r) {
        parts.push(el("p", "sub", L(`${r.i + 1}/5발, 관중 ${r.log.filter(x => x.hit).length}`, `Arrow ${r.i + 1}/5, hits ${r.log.filter(x => x.hit).length}`) + (r.mate ? L(`, 옆 사대에 ${nm(r.mate)}`, `, ${nm(r.mate)} on the next line`) : "")));
        parts.push(target(r.log));
        if (r.log.length) parts.push(el("p", null, L("지난 화살: ", "Last arrow: ") + where(r.log[r.log.length - 1])));
        const w = r.winds[r.i];
        parts.push(el("p", null, w === 0 ? L("🚩 깃발이 축 늘어졌다. 바람 없음.", "🚩 The flag hangs limp. No wind.") : L(`🚩 깃발이 ${w > 0 ? "오른쪽" : "왼쪽"}으로 ${Math.abs(w)}만큼 날린다.`, `🚩 The flag streams ${w > 0 ? "right" : "left"}, strength ${Math.abs(w)}.`)));
        const mk = (id, lab, v, set) => { const p = el("p", null, `${lab}: ${v.toFixed(1)}`); const sl = el("input"); sl.type = "range"; sl.min = -20; sl.max = 20; sl.step = 1; sl.value = Math.round(v * 10); sl.id = id; sl.style.width = "100%"; sl.oninput = () => { set(Number(sl.value) / 10); p.textContent = `${lab}: ${(Number(sl.value) / 10).toFixed(1)}`; }; parts.push(p, sl); };
        mk("ar-elev", L("높낮이 (위 +)", "Elevation (up +)"), elev, v => { elev = v; });
        mk("ar-aim", L("좌우 (오른쪽 +)", "Left-right (right +)"), aim, v => { aim = v; });
        const b = btn(L("🏹 쏘기", "🏹 Release"), () => { const x = shoot(elev, aim); if (x?.done) note = L(`한 순 끝. 다섯 발 가운데 ${x.hits}발 관중.`, `Round over. ${x.hits} of 5 hit.`) + (x.hits === 5 ? L(" 몰기! 사범님이 박수를 친다.", " A perfect five! The instructor applauds.") : "") + (x.mateHits != null ? L(` 친구는 ${x.mateHits}발.`, ` Your friend hit ${x.mateHits}.`) : ""); open(); });
        b.dataset.shoot = "1"; parts.push(b);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`지금까지 관중 ${S.hits}발, 한 순 최고 ${S.best}발, 몰기 ${S.molgi}번`, `Total hits ${S.hits}, best round ${S.best}, perfect rounds ${S.molgi}`)));
      if (S.last?.log) parts.push(target(S.last.log));
      if (!near()) { parts.push(el("p", null, L("용전 가양 쪽 동네 활터에서 주말 10~17시에 국궁 체험을 해요. 과녁까지 145m.", "The neighborhood range near Yongjeon-Gayang runs archery taster sessions on weekends 10:00-17:00. 145m to the target."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("체험은 토, 일 10~17시.", "Sessions are Sat-Sun 10:00-17:00."))); return frame(parts); }
      if (S.day === d()) { parts.push(el("p", null, L("오늘은 한 순 쐈어요. 팔이 뻐근하다.", "One round today. Your arm is sore."))); return frame(parts); }
      const fs = friends();
      if (fs.length) { const row = el("div", "row"); for (const id of fs.slice(0, 6)) { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; row.append(b); } parts.push(el("p", null, L("같이 쏠 친구:", "Shooting with:")), row); }
      const go = btn(L("🏹 사대에 서기", "🏹 Step up to the line"), () => { start(mate); mate = null; elev = 0; aim = 0; open(); }); go.dataset.go = "1"; parts.push(go);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.run) return { ic: "🏹", color: "#d9b26a", t: L("활 쏘는 중", "At the archery line"), m: L("이어서", "Continue"), go: open, urgent: true };
      if (ANY || !near() || !isTime() || S.day === d()) return null;
      return { ic: "🏹", color: "#d9b26a", t: L("동네 활터", "Archery range"), m: L(`몰기 ${S.molgi}번`, `${S.molgi} perfect rounds`), go: open, later: true };
    });
    K.archery = { open, start, bow, shoot, shot, cur, get state() { return S; } };
  });
})();
