/* campus-firedrill.js: 🚨 화재 대피 훈련. 학기마다 한 번, 평일 10~16시에 대피 장소 표지(campus-assembly-points.js)가 있는 큰 건물 40m 안에 있으면 훈련 경보가 울린다.
   - 먼저 고른다: 계단이냐 엘리베이터냐(엘리베이터는 훈련 중 멈춤, 20초 손해), 노트북을 챙기냐(챙기면 10초 손해).
   - 그다음 실제 시간 90초 안에 그 건물 대피 장소 표지(6m)까지 걷거나 뛴다. 목표판이 표지를 가리킨다.
   - 도착하면 안전 요원이 시간을 불러 준다. 60초 안 + 계단이면 "모범 대피", XP. 90초가 지나면 "다음엔 더 빨리".
   이벤트 fireDrill {step: "alarm"|"done", code, sec, stairs, laptop, ok}
   API: KRPG.fireDrill = {start(sign), choose(stairs, laptop), arrive(), open(), state}  저장 "kaist.firedrill.v1"  끄기 ?firedrill=0, 시험 ?firedrillany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]firedrill=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.firedrill.v1", ANY = /[?&]firedrillany=1\b/.test(location.search), LIMIT = 90, GOOD = 60;
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  let S = { sem: -1, n: 0, best: null, good: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12, wd = () => K.clock?.calendar?.weekday ?? 0, sem = () => Math.floor(d() / 28);
    const signs = () => K.assemblyPoints?.signs || [];
    const P = () => K.player?.pos;
    let D = null; // 지금 훈련 {sign, t0, pen, stairs, laptop, chosen}
    function start(sign) {
      if (D) return null; sign = sign || signs()[0]; if (!sign) return null;
      D = { sign, t0: 0, pen: 0, chosen: false }; S.sem = sem(); save();
      K.emit("fireDrill", { step: "alarm", code: sign.code });
      K.toast?.(L(`🚨 따르르릉! "${sign.name || sign.code} 화재 대피 훈련입니다. 가까운 대피 장소로 이동해 주세요."`, `🚨 Brrring! "This is a fire drill for ${sign.code || "this building"}. Please move to the nearest assembly point."`), true);
      view(); K.refreshGoals?.(); return D;
    }
    function choose(stairs, laptop) {
      if (!D || D.chosen) return null;
      D.stairs = !!stairs; D.laptop = !!laptop; D.pen = (stairs ? 0 : 20) + (laptop ? 10 : 0); D.chosen = true; D.t0 = performance.now();
      dialog?.close(); K.refreshGoals?.(); return D;
    }
    const sec = () => D && D.chosen ? Math.round((performance.now() - D.t0) / 1000) + D.pen : 0;
    function arrive() {
      if (!D || !D.chosen) return null;
      const p = P(); if (!ANY && !(p && Math.hypot(p.x - D.sign.x, p.z - D.sign.z) < 6)) return null;
      const s = sec(), ok = s <= GOOD && D.stairs, r = { code: D.sign.code, sec: s, stairs: D.stairs, laptop: D.laptop, ok };
      D = null; S.n++; if (S.best == null || s < S.best) S.best = s; if (ok) S.good++; save();
      K.rpg?.addXP?.(ok ? 60 : 25, L("대피 훈련", "Fire drill"));
      K.emit("fireDrill", { step: "done", ...r });
      K.refreshGoals?.(); endView(r); return r;
    }
    function giveUp() {
      if (!D) return; const code = D.sign.code; D = null; save();
      K.emit("fireDrill", { step: "done", code, sec: LIMIT + 1, ok: false });
      K.toast?.(L("🚨 훈련이 끝났다. 안전 요원: \"다음엔 표지 있는 데까지 꼭 나와 주세요.\"", "🚨 Drill's over. Safety officer: \"Next time, please make it out to the sign.\""), true); K.refreshGoals?.();
    }

    let dialog = null;
    const ensure = () => { if (!dialog) { dialog = el("dialog", "album"); dialog.id = "firedrill"; document.body.append(dialog); } };
    let pick = { stairs: null, laptop: null };
    function view() {
      ensure(); const parts = [el("h2", null, L("🚨 화재 대피 훈련", "🚨 Fire drill"))];
      parts.push(el("p", null, L("복도에 비상벨이 울린다. 다들 웅성거리며 일어난다.", "The alarm rings down the hall. Everyone stands up, murmuring.")));
      const r1 = el("div", "row");
      const s1 = btn(`${pick.stairs === true ? "✅ " : ""}${L("계단으로", "Take the stairs")}`, () => { pick.stairs = true; view(); }); s1.dataset.stairs = "1";
      const s0 = btn(`${pick.stairs === false ? "✅ " : ""}${L("엘리베이터로", "Take the elevator")}`, () => { pick.stairs = false; view(); }); s0.dataset.stairs = "0";
      r1.append(s1, s0); parts.push(r1);
      const r2 = el("div", "row");
      const l1 = btn(`${pick.laptop === true ? "✅ " : ""}${L("노트북 챙기기", "Grab my laptop")}`, () => { pick.laptop = true; view(); }); l1.dataset.laptop = "1";
      const l0 = btn(`${pick.laptop === false ? "✅ " : ""}${L("몸만 나가기", "Just go")}`, () => { pick.laptop = false; view(); }); l0.dataset.laptop = "0";
      r2.append(l1, l0); parts.push(r2);
      if (pick.stairs != null && pick.laptop != null) { const g = btn(L("🏃 대피 시작 (90초)", "🏃 Evacuate (90 s)"), () => { choose(pick.stairs, pick.laptop); pick = { stairs: null, laptop: null }; }); g.dataset.go = "1"; parts.push(g); }
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function endView(r) {
      ensure();
      const parts = [el("h2", null, L("🟩 대피 장소 도착", "🟩 Reached the assembly point")),
        el("p", "say", L(`안전 요원: "${r.sec}초! ${r.ok ? "오늘 제일 모범적인 대피예요." : r.stairs ? "조금만 더 서두르면 좋겠어요." : "엘리베이터는 불나면 멈춰요. 다음엔 꼭 계단!"}"`, `Safety officer: "${r.sec} seconds! ${r.ok ? "Model evacuation today." : r.stairs ? "A little quicker next time." : "Elevators stop in a fire. Stairs next time!"}"`))];
      if (r.laptop) parts.push(el("p", null, L("품에 안은 노트북이 묵직하다. 실험 파일은 무사하다.", "The laptop is heavy in your arms. The experiment files are safe.")));
      const rw = el("div", "row"); rw.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(rw);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    let tick = 0;
    K.onFrame?.(dt => {
      tick += dt || 0; if (tick < 0.5) return; tick = 0;
      if (D) { if (D.chosen) { if (sec() - D.pen > LIMIT) giveUp(); else arrive(); } return; }
      if (ANY || S.sem === sem() || d() % 28 < 5 || wd() < 1 || wd() > 5 || h() < 10 || h() >= 16 || document.querySelector("dialog[open]") || K.vehicles?.active) return;
      const p = P(); if (!p) return;
      // 표지 둘레 큰 건물 40m 안에 있을 때(표지 자체에서 70m 안)
      const s = signs().find(x => Math.hypot(x.x - p.x, x.z - p.z) < 70 && Math.hypot(x.x - p.x, x.z - p.z) > 15); if (!s) return;
      if ((Math.floor(p.x) + Math.floor(p.z) + d()) % 9 !== 0) return; // 같은 날 늘 울리지 않게
      start(s);
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (!D) return null;
      if (!D.chosen) return { urgent: true, ic: "🚨", color: "#e05a4e", t: L("화재 대피 훈련", "Fire drill"), m: L("계단, 노트북 고르기", "Stairs? Laptop?"), go: () => view() };
      return { urgent: true, ic: "🟩", color: "#4ea86a", t: L("대피 장소로!", "To the assembly point!"), m: L(`${Math.max(0, LIMIT - (sec() - D.pen))}초 남음`, `${Math.max(0, LIMIT - (sec() - D.pen))} s left`), x: D.sign.x, z: D.sign.z, place: L("대피 장소", "Assembly point") };
    });
    K.fireDrill = { start, choose, arrive, open: view, cur: () => D, get state() { return S; } };
  });
})();
