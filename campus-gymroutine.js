/* campus-gymroutine.js: 🏋️ 스포츠 컴플렉스(N3) 헬스장 루틴. N3 건물 카드에서 6~23시, 하루 한 번.
   - 부위를 고른다: 상체, 하체, 유산소, 스트레칭. 어제 한 부위를 또 하면 근육통이라 효과가 적다(이틀 쉬면 제대로).
   - 무게를 고른다: 가볍게, 알맞게, 무겁게. 무겁게는 그 부위 단계가 둘 이상이고 쉬었을 때만 성공. 성공 세 번마다 부위 단계 +1(최대 5).
   - 한 주(7일)에 세 번 이상 가면 꾸준한 주가 이어진다. 네 주 이어지면 칭호.
   - 운동 친구(우정 1단계 이상, 주마다 하나)가 요일 둘에 나온다. 그날 가면 보조해 줘서 무겁게도 성공, 우정 +1(why "gym").
   - XP 15(무겁게 성공이면 25). 기운 -10, 재미 +5.
   이벤트 gym {part, w, ok, sore, buddy, week, streak, lv}
   API: KRPG.gymRoutine = {open(), train(part, w), buddy(), buddyDays(), sore(part), PARTS, state}  저장 "kaist.gymroutine.v1"  끄기 ?gymroutine=0, 시험 ?gymroutineany=1(시각 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]gymroutine=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.gymroutine.v1", ANY = /[?&]gymroutineany=1\b/.test(location.search);
  const PARTS = {
    upper: ["💪", ["상체", "Upper body"], ["벤치 프레스", "bench press"]],
    lower: ["🦵", ["하체", "Lower body"], ["스쿼트", "squats"]],
    cardio: ["🏃", ["유산소", "Cardio"], ["러닝머신", "treadmill"]],
    stretch: ["🧘", ["스트레칭", "Stretching"], ["매트 스트레칭", "mat stretches"]]
  };
  const W = [["🪶", ["가볍게", "Light"]], ["⚖️", ["알맞게", "Moderate"]], ["🔥", ["무겁게(단계 2부터)", "Heavy (lv 2+)"]]];
  const DAYS = [["일", "Sun"], ["월", "Mon"], ["화", "Tue"], ["수", "Wed"], ["목", "Thu"], ["금", "Fri"], ["토", "Sat"]];
  let S = { day: -1, last: {}, lv: {}, good: {}, weeks: {}, streak: 0, best: 0, n: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = Object.assign(S, o); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; b.style.cssText += ";margin:3px"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12;
    const wk = (x = d()) => Math.floor(x / 7);
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const openNow = () => ANY || h() >= 6 && h() < 23;
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const buddy = () => { const f = friends(); return f.length ? f[mix(wk() + ":gymbuddy") % f.length] : null; };
    const buddyDays = () => { const a = mix(wk() + ":gd1") % 7; let b = mix(wk() + ":gd2") % 7; if (b === a) b = (a + 3) % 7; return [a, b]; };
    const weekday = () => K.clock?.calendar?.weekday ?? (d() % 7);
    const buddyToday = () => { const b = buddy(); return b && buddyDays().includes(weekday()) ? b : null; };
    const sore = p => p !== "stretch" && S.last[p] != null && d() - S.last[p] < 2;
    // 지난주까지 이어진 꾸준한 주
    function rollWeeks() {
      let s = 0; for (let w = wk() - 1; w >= 0 && (S.weeks[w] || 0) >= 3; w--) s++;
      return s + ((S.weeks[wk()] || 0) >= 3 ? 1 : 0);
    }
    function train(part, w) {
      if (!PARTS[part] || !(w >= 0 && w <= 2) || S.day === d() || !openNow()) return null;
      const so = sore(part), bud = buddyToday(), lv = S.lv[part] || 0;
      let ok = true;
      if (w === 2 && !bud && (so || lv < 2)) ok = false;
      S.day = d(); S.n++;
      S.weeks[wk()] = (S.weeks[wk()] || 0) + 1;
      if (part !== "stretch") S.last[part] = d();
      let up = false;
      if (ok && !so && w >= 1 && part !== "stretch") { S.good[part] = (S.good[part] || 0) + 1; if (S.good[part] % 3 === 0 && lv < 5) { S.lv[part] = lv + 1; up = true; } }
      if (part === "stretch") { for (const p of ["upper", "lower"]) if (S.last[p] === d() - 1) S.last[p] = d() - 2; }
      S.streak = rollWeeks(); S.best = Math.max(S.best, S.streak);
      for (const k of Object.keys(S.weeks)) if (+k < wk() - 8) delete S.weeks[k];
      save();
      K.clock?.advance?.(60);
      K.rpg?.addXP?.(ok && w === 2 ? 25 : 15, L("헬스장 운동", "Gym workout"));
      K.life?.add?.("energy", -10); K.life?.add?.("fun", 5);
      if (bud) K.bonds?.add?.(bud, 1, "gym");
      K.emit("gym", { part, w, ok, sore: so, buddy: bud, week: S.weeks[wk()], streak: S.streak, lv: S.lv[part] || 0 });
      return { ok, sore: so, buddy: bud, up, lv: S.lv[part] || 0 };
    }

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "gymroutine"; document.body.append(dialog); }
      const row = el("div", "row"); row.append(btn(L("닫기", "Close"), () => dialog.close()));
      dialog.replaceChildren(el("h2", null, L("🏋️ 스포츠 컴플렉스 헬스장", "🏋️ Sports Complex gym")), ...parts, row);
      if (!dialog.open) dialog.showModal();
    }
    function status() {
      const box = el("div", "sub");
      box.append(el("p", null, L(`이번 주 ${S.weeks[wk()] || 0}번(세 번이면 꾸준한 주), 이어진 주 ${rollWeeks()}`, `This week: ${S.weeks[wk()] || 0} (3 makes a steady week), streak ${rollWeeks()} weeks`)));
      box.append(el("p", null, Object.entries(PARTS).filter(([k]) => k !== "stretch").map(([k, p]) => `${p[0]} ${P(p[1])} ${L("단계", "lv")} ${S.lv[k] || 0}`).join("  ")));
      const b = buddy(); if (b) box.append(el("p", null, L(`이번 주 운동 친구 ${emo(b)} ${nm(b)}: ${buddyDays().map(i => DAYS[i][0]).join(", ")}요일`, `Gym buddy this week ${emo(b)} ${nm(b)}: ${buddyDays().map(i => DAYS[i][1]).join(", ")}`)));
      return box;
    }
    function open(msg) {
      const parts = [];
      if (msg) parts.push(msg);
      else if (S.day === d()) parts.push(el("p", null, L("오늘 운동은 끝. 내일 근육이 말해 줄 거예요.", "Done for today. Your muscles will report in tomorrow.")));
      else if (!openNow()) parts.push(el("p", null, L("헬스장은 6~23시에 열어요.", "The gym is open 06:00-23:00.")));
      else {
        const bud = buddyToday();
        if (bud) parts.push(el("p", "say", L(`${emo(bud)} ${nm(bud)}이(가) 벤치에서 손을 흔든다. "오늘 보조 내가 해 줄게."`, `${emo(bud)} ${nm(bud)} waves from a bench. "I'll spot you today."`)));
        let part = null;
        const pr = el("div"), wr = el("div");
        Object.entries(PARTS).forEach(([k, p]) => { const b = btn(`${p[0]} ${P(p[1])}${sore(k) ? L(" (근육통)", " (sore)") : ""}`, () => { part = k; pr.querySelectorAll("button").forEach(x => x.style.outline = ""); b.style.outline = "2px solid #ffd166"; wr.hidden = false; }); b.dataset.part = k; pr.append(b); });
        W.forEach((x, i) => { const b = btn(`${x[0]} ${P(x[1])}`, () => {
          if (!part) return; const r = train(part, i); if (!r) return open();
          const p = PARTS[part], box = el("div"); box.id = "gymroutine-done";
          box.append(el("p", "say", r.sore ? L(`어제 한 ${P(p[1])}. 근육통 때문에 ${P(p[2])}가 영 무겁다. 오늘은 반쯤만.`, `${P(p[1])} again after yesterday. Sore, so the ${P(p[2])} feel heavy. Half effort today.`)
            : !r.ok ? L(`무겁게 ${P(p[2])}. 마지막 한 개를 못 올리고 내려놨다. 단계를 더 올리고 오자.`, `Heavy ${P(p[2])}. Couldn't finish the last rep. Build up a bit more first.`)
            : part === "stretch" ? L("매트에서 천천히 몸을 풀었다. 어제 뭉친 데가 풀린다.", "Slow stretches on the mat. Yesterday's knots loosen up.")
            : L(`${P(p[2])} 세트를 다 했다.`, `Finished your ${P(p[2])} sets.`)));
          if (r.buddy) box.append(el("p", null, L(`${nm(r.buddy)}이(가) 옆에서 받쳐 줬다. (우정 +1)`, `${nm(r.buddy)} spotted you. (bond +1)`)));
          if (r.up) box.append(el("p", null, L(`${p[0]} ${P(p[1])} 단계 ${r.lv}!`, `${p[0]} ${P(p[1])} level ${r.lv}!`)));
          open(box);
        }); b.dataset.w = i; wr.append(b); });
        wr.hidden = true;
        parts.push(el("p", null, L("오늘은 어디를 할까요?", "What are you training today?")), pr, wr);
      }
      parts.push(status());
      frame(parts);
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.d !== "N3") return;
      const card = document.getElementById("card"), rw = card?.querySelector(".row"); if (!rw || card.hidden) return;
      card.querySelector("#gymroutine-card")?.remove();
      const box = el("div", "fact"); box.id = "gymroutine-card";
      const b = btn(L("🏋️ 헬스장", "🏋️ Gym"), () => { K.closeCard?.(); open(); }); b.style.color = ""; box.append(b); rw.before(box);
    });
    K.gymRoutine = { open, train, buddy, buddyDays, sore, PARTS, get state() { return S; } };
  });
})();
