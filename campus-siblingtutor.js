/* campus-siblingtutor.js: ✏️ 동생 숙제 봐 주기. 동생 지우가 대전에 다녀간 뒤(siblingVisit, 놓친 날 빼고) 수요일 20~23시마다 막힌 문제를 문자로 보낸다(한 주 한 번).
   - 고등학교 수학, 과학 문제 열둘 가운데 하나. 보기 셋 중 답을 고르고, 가르치는 방식을 고른다: 답만, 풀이 같이.
   - 맞히고 풀이까지 같이 하면 지우 실력 +2, 답만이면 +1(빨리 끝나서 지우는 좋아함), 틀리면 지우가 학교에서 틀려 와서 0.
   - 네 번마다 모의고사 결과 문자: 등급 = 5 - 실력/3(1등급까지).
   이벤트 siblingTutor {q, ok, how, skill, n}, siblingMock {grade, n}
   API: KRPG.siblingTutor = {open(), ask(), answer(i), teach(how), Q, live(), state}  저장 "kaist.siblingtutor.v1"  끄기 ?siblingtutor=0, 시험 ?siblingtutorany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]siblingtutor=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), P = a => L(a[0], a[1]);
  const KEY = "kaist.siblingtutor.v1", ANY = /[?&]siblingtutorany=1\b/.test(location.search);
  // 물음, 보기 셋, 답 번호
  const Q = [
    [["2x + 3 = 11 이면 x는?", "If 2x + 3 = 11, what is x?"], [["3", "3"], ["4", "4"], ["7", "7"]], 1],
    [["공기 저항 없이 떨어뜨린 공의 1초 뒤 속력은? (중력 가속도 10m/s²)", "Speed of a dropped ball after 1 s, no air resistance? (g = 10 m/s²)"], [["5m/s", "5 m/s"], ["10m/s", "10 m/s"], ["20m/s", "20 m/s"]], 1],
    [["물 분자 하나에 수소 원자는 몇 개?", "How many hydrogen atoms in one water molecule?"], [["1개", "1"], ["2개", "2"], ["3개", "3"]], 1],
    [["sin 30°의 값은?", "What is sin 30°?"], [["1/2", "1/2"], ["√3/2", "√3/2"], ["1", "1"]], 0],
    [["2, 6, 18 다음에 올 수는?", "What comes after 2, 6, 18?"], [["36", "36"], ["54", "54"], ["72", "72"]], 1],
    [["6V 전지에 2Ω 저항을 이으면 흐르는 전류는?", "A 2 Ω resistor on a 6 V battery carries what current?"], [["3A", "3 A"], ["12A", "12 A"], ["0.3A", "0.3 A"]], 0],
    [["log₁₀ 1000의 값은?", "What is log₁₀ 1000?"], [["2", "2"], ["3", "3"], ["100", "100"]], 1],
    [["(x + 1)²을 전개하면?", "Expand (x + 1)²."], [["x² + 1", "x² + 1"], ["x² + 2x + 1", "x² + 2x + 1"], ["2x + 2", "2x + 2"]], 1],
    [["산성 용액의 pH는?", "The pH of an acidic solution is"], [["7보다 작다", "below 7"], ["7이다", "exactly 7"], ["7보다 크다", "above 7"]], 0],
    [["1부터 10까지 더하면?", "Sum of 1 through 10?"], [["45", "45"], ["50", "50"], ["55", "55"]], 2],
    [["달 모양이 날마다 바뀌는 까닭은?", "Why does the Moon's shape change day to day?"], [["지구 그림자가 가려서", "Earth's shadow covers it"], ["달이 돌며 햇빛 받는 면이 보이는 만큼 달라져서", "As it orbits, we see different amounts of its sunlit side"], ["구름이 가려서", "Clouds hide it"]], 1],
    [["원 넓이가 9π일 때 반지름은?", "A circle has area 9π. What is its radius?"], [["3", "3"], ["9", "9"], ["4.5", "4.5"]], 0]
  ];
  let S = { wk: -1, n: 0, skill: 0, cur: null, mocks: 0, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12, week = () => Math.floor(d() / 7);
    const wd = () => K.clock?.calendar?.weekday ?? (d() % 7);
    const met = () => (K.siblingVisit?.state?.n || 0) > 0;
    const live = () => !!S.cur && S.cur.wk === week();
    function ask() {
      if (!met() || S.wk === week() || live()) return null;
      S.cur = { wk: week(), q: (S.n + mix("sib" + week())) % Q.length, pick: null, stage: 0 }; save();
      K.toast?.(L("💬 지우: \"숙제 하나만 봐 줘. 이거 진짜 모르겠어.\"", "💬 Jiwoo: \"Can you check one homework problem? I'm totally stuck.\""), true);
      K.refreshGoals?.(); return S.cur;
    }
    function answer(i) { const c = S.cur; if (!live() || c.stage !== 0 || !(i >= 0 && i < 3)) return null; c.pick = i; c.stage = 1; save(); return { ok: i === Q[c.q][2] }; }
    function teach(how) {
      const c = S.cur; if (!live() || c.stage !== 1 || (how !== "answer" && how !== "walk")) return null;
      const ok = c.pick === Q[c.q][2], gain = ok ? (how === "walk" ? 2 : 1) : 0;
      S.skill += gain; S.n++; S.wk = c.wk; S.last = { q: c.q, ok, how }; S.cur = null; save();
      K.life?.add?.("social", 6);
      K.rpg?.addXP?.(10 + gain * 5, L("동생 숙제", "Sibling's homework"));
      K.emit("siblingTutor", { q: c.q, ok, how, skill: S.skill, n: S.n });
      if (S.n % 4 === 0) {
        const grade = Math.max(1, 5 - Math.floor(S.skill / 3)); S.mocks++; save();
        setTimeout(() => {
          K.toast?.(L(`💬 지우: "모의고사 수학 ${grade}등급! ${grade <= 2 ? "엄마가 고기 사 준대." : grade <= 3 ? "저번보다 올랐어." : "다음엔 더 잘할 거야."}"`, `💬 Jiwoo: "Mock exam math: grade ${grade}! ${grade <= 2 ? "Mom's buying us meat." : grade <= 3 ? "Better than last time." : "Next time I'll do better."}"`), true);
          K.emit("siblingMock", { grade, n: S.mocks });
        }, 1200);
      }
      K.refreshGoals?.();
      return { ok, gain };
    }
    let tick = 0;
    K.onFrame(dt => {
      tick += dt; if (tick < 5) return; tick = 0;
      if (ANY || wd() !== 3 || h() < 20 || h() >= 23) return;
      ask();
    });
    (K.goalHooks = K.goalHooks || []).push(() => live() ? { ic: "✏️", color: "#8fb0e8", t: L("동생 숙제", "Sibling's homework"), m: L("지우가 막힌 문제를 보냈다", "Jiwoo is stuck on a problem"), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "siblingtutor"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("✏️ 지우 숙제", "✏️ Jiwoo's homework")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const opt = (parts, label, attr, v, fn) => { const b = btn(label, fn); b.dataset[attr] = v; b.style.cssText += ";display:block;margin:4px 0;text-align:left;white-space:normal"; parts.push(b); };
    function open(msg) {
      const parts = []; if (msg) { const p = el("div"); p.id = "siblingtutor-say"; for (const m of [].concat(msg)) p.append(el("p", "say", m)); parts.push(p); }
      if (!live()) {
        if (!msg) parts.push(el("p", null, met() ? L(`수요일 밤이면 지우가 숙제를 물어 와요. 지금까지 ${S.n}번.`, `Jiwoo asks for homework help on Wednesday nights. ${S.n} so far.`) : L("동생이 대전에 한번 다녀가면 숙제를 물어 오기 시작해요.", "After your sibling visits Daejeon, they'll start asking for homework help.")));
        return frame(parts);
      }
      const c = S.cur, q = Q[c.q];
      parts.push(el("p", null, P(q[0])));
      if (c.stage === 0) {
        const order = [0, 1, 2].sort((a, b) => mix(c.wk + ":" + a) - mix(c.wk + ":" + b));
        for (const i of order) opt(parts, P(q[1][i]), "i", i, () => { answer(i); open(); });
        return frame(parts);
      }
      parts.push(el("p", null, L(`내 답: ${P(q[1][c.pick])}. 어떻게 알려 줄까?`, `My answer: ${P(q[1][c.pick])}. How should I explain?`)));
      const end = r => open(r.ok
        ? (r.gain === 2 ? L("\"아, 그래서 그렇게 되는구나. 이제 비슷한 거 나와도 풀겠다.\"", "\"Oh, that's why. I could solve similar ones now.\"") : L("\"땡큐! 빨리 끝났다.\" 무슨 원리인지는 모르는 눈치다.", "\"Thanks! Done already.\" Doesn't seem to get why, though."))
        : L("다음 날 문자가 온다. \"선생님이 틀렸대… 정답 다르던데?\" 머쓱하다.", "A text the next day: \"Teacher marked it wrong… the answer was different?\" Awkward."));
      opt(parts, L("답만 알려 준다", "Just give the answer"), "how", "answer", () => end(teach("answer")));
      opt(parts, L("풀이를 같이 따라가 본다", "Walk through it together"), "how", "walk", () => end(teach("walk")));
      frame(parts);
    }
    K.siblingTutor = { open, ask, answer, teach, Q, live, get state() { return S; } };
  });
})();
