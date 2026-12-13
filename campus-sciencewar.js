/* campus-sciencewar.js: 🏆 학생대제전(사이언스 워). 해마다 9월 셋째 금요일과 토요일, 캠퍼스에서 열리는 두 과학기술대 학생 교류전.
   - 실제 대제전(2002년부터, 일곱 종목, 네 종목을 먼저 따면 이김. content/facts.json)을 본뜬 게임 행사. 선수, 결과, 문제는 모두 지어낸 것.
   - 종목 일곱, 시간표(금: 과학퀴즈 13~15, 인공지능 15~17, 해킹 19~21 / 토: 축구 10~12, 농구 12~14, 야구 14~16, e스포츠 19~21).
   - 그 시간에 캠퍼스에 있으면 참가하거나 응원한다. 퀴즈, 인공지능, 해킹은 문제 셋(둘 맞히면 이김). 운동, e스포츠는 응원 셋(상황에 맞는 응원 둘이면 이길 확률 75%, 아니면 45%).
   - 안 간 종목은 그 시간이 끝나면 날짜로 정해진 결과(반반). 한쪽이 4승이면 끝. 이기면 칭호, 지면 '내년엔 우리가'.
   이벤트 scienceWar {step: play|end, id, win, us, them}  why 없음(친구 하나와 하는 일이 아님)
   API: KRPG.scienceWar = {EVENTS, open(id), play(id, picks), active(), isDay(cal), state}  저장 "kaist.sciencewar.v1"  끄기 ?sciencewar=0, 시험 ?sciencewarany=1(오늘이 첫날, 시간 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]sciencewar=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.sciencewar.v1", ANY = /[?&]sciencewarany=1\b/.test(location.search);
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const CHEER = [["📣", ["응원가 크게", "Sing the fight song"]], ["🤫", ["조용히 집중", "Quiet focus"]], ["🌊", ["파도타기", "Start a wave"]]];
  // id, 아이콘, 이름, 날(0 금, 1 토), 시간, 종류, 문항: [상황/질문, 고를 것(퀴즈만), 정답]
  const EVENTS = [
    ["quiz", "🧪", ["과학퀴즈", "Science quiz"], 0, [13, 15], "q", [
      [["햇빛이 태양에서 지구까지 오는 데 걸리는 시간은?", "How long does sunlight take to reach Earth?"], [["약 8초", "About 8 seconds"], ["약 8분", "About 8 minutes"], ["약 8시간", "About 8 hours"]], 1],
      [["원자 번호 6번 원소는?", "Which element has atomic number 6?"], [["질소", "Nitrogen"], ["산소", "Oxygen"], ["탄소", "Carbon"]], 2],
      [["DNA에서 아데닌(A)과 짝을 이루는 염기는?", "In DNA, which base pairs with adenine (A)?"], [["티민(T)", "Thymine (T)"], ["구아닌(G)", "Guanine (G)"], ["사이토신(C)", "Cytosine (C)"]], 0]]],
    ["ai", "🤖", ["인공지능", "AI"], 0, [15, 17], "q", [
      [["과적합을 줄이는 방법이 아닌 것은?", "Which does NOT reduce overfitting?"], [["드롭아웃 쓰기", "Use dropout"], ["학습 데이터로만 성능 재기", "Measure only on training data"], ["데이터 늘리기", "Add more data"]], 1],
      [["학습률을 너무 크게 잡으면?", "If the learning rate is far too high?"], [["손실이 출렁이거나 커진다", "Loss oscillates or blows up"], ["학습이 무조건 빨라진다", "Training always gets faster"], ["모델이 작아진다", "The model gets smaller"]], 0],
      [["검증 데이터는 주로 무엇에 쓰나?", "What is validation data mainly for?"], [["최종 점수 발표", "Announcing the final score"], ["가중치 직접 학습", "Training the weights"], ["하이퍼파라미터 고르기", "Choosing hyperparameters"]], 2]]],
    ["hack", "🔐", ["해킹", "Hacking"], 0, [19, 21], "q", [
      [["SQL 주입을 막는 기본 방법은?", "Basic defense against SQL injection?"], [["매개변수화된 쿼리", "Parameterized queries"], ["쿼리를 길게 쓰기", "Write longer queries"], ["DB 이름 숨기기", "Hide the DB name"]], 0],
      [["비밀번호는 어떻게 저장하나?", "How should passwords be stored?"], [["평문 그대로", "Plain text"], ["솔트를 넣은 느린 해시", "Salted slow hash"], ["Base64로 바꿔서", "Base64-encoded"]], 1],
      [["XSS를 막으려면 사용자 입력을 화면에 낼 때?", "To prevent XSS, when showing user input?"], [["굵게 표시", "Make it bold"], ["그대로 넣기", "Insert as is"], ["이스케이프해서 넣기", "Escape it"]], 2]]],
    ["soccer", "⚽", ["축구", "Soccer"], 1, [10, 12], "c", [
      [["우리 팀 페널티킥 직전", "Right before our penalty kick"], null, 1], [["동점골이 들어갔다", "We just tied it up"], null, 0], [["하프타임, 관중석이 늘어졌다", "Halftime, the stands are drooping"], null, 2]]],
    ["basket", "🏀", ["농구", "Basketball"], 1, [12, 14], "c", [
      [["우리 선수 자유투", "Our player at the free-throw line"], null, 1], [["작전 타임, 다들 앉아 있다", "Timeout, everyone sitting"], null, 2], [["버저비터 3점슛 성공", "Buzzer-beater three!"], null, 0]]],
    ["baseball", "⚾", ["야구", "Baseball"], 1, [14, 16], "c", [
      [["7회 초, 관중석이 조용하다", "Top of the 7th, quiet stands"], null, 2], [["역전 적시타", "Go-ahead RBI hit"], null, 0], [["우리 투수가 풀카운트", "Our pitcher at a full count"], null, 1]]],
    ["esports", "🎮", ["e스포츠", "Esports"], 1, [19, 21], "c", [
      [["한타 직전, 선수들이 작전을 짠다", "Right before a team fight, players planning"], null, 1], [["상대 본진을 깼다", "We broke their base"], null, 0], [["세트 사이 쉬는 시간", "Break between sets"], null, 2]]]
  ];
  let S = { d0: -99, res: {}, end: 0, n: 0, wins: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = Object.assign(S, o); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; return b; };
  const jo = (w, a, b) => { const c = w.charCodeAt(w.length - 1); return w + (c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28 ? a : b); };
  const isDay = c => !!c && c.month === 9 && ((c.weekday === 5 && c.date >= 15 && c.date <= 21) || (c.weekday === 6 && c.date >= 16 && c.date <= 22));

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12;
    const onCampus = () => { if (ANY) return true; const p = K.player?.pos, q = (K.transit?.places?.() || []).find(x => x.id === "kaist"); return !!p && Math.hypot(p.x - (q?.x ?? 0), p.z - (q?.z ?? 0)) < 900; };
    const score = () => { let us = 0, them = 0; for (const v of Object.values(S.res)) v ? us++ : them++; return [us, them]; };
    const active = () => S.d0 >= 0 && d() >= S.d0 && d() <= S.d0 + 1 && !S.end;
    const E = id => EVENTS.find(e => e[0] === id);
    const open1 = e => ANY || (d() === S.d0 + e[3] && h() >= e[4][0] && h() < e[4][1]);
    const over = e => !ANY && (d() > S.d0 + e[3] || (d() === S.d0 + e[3] && h() >= e[4][1]));
    function done() {
      const [us, them] = score(); if (us < 4 && them < 4) return;
      S.end = 1; S.n++; if (us >= 4) S.wins++; save();
      K.toast?.("🏆 " + (us >= 4 ? L(`대제전 끝! 우리 학교 ${us}:${them} 승리. 운동장에 교가가 울린다.`, `The festival's over! We win ${us}-${them}. The school song echoes over the field.`) : L(`대제전 끝. ${us}:${them}로 졌다. 그래도 저녁 교류 파티는 다 같이. 내년엔 우리가.`, `The festival's over. We lost ${us}-${them}. Still, everyone shares the evening mixer. Next year is ours.`)), true);
      K.rpg?.addXP?.(us >= 4 ? 80 : 40, L("학생대제전", "Science War"));
      K.emit("scienceWar", { step: "end", win: us >= 4, us, them });
    }
    function set(id, win, played) {
      if (S.res[id] != null || S.end) return;
      S.res[id] = win ? 1 : 0; save();
      const e = E(id), [us, them] = score();
      if (!played) K.toast?.(`${e[1]} ${P(e[2])}: ` + (win ? L(`우리 학교 승리! (${us}:${them})`, `We win! (${us}-${them})`) : L(`아쉽게 졌다. (${us}:${them})`, `A narrow loss. (${us}-${them})`)));
      K.emit("scienceWar", { step: "play", id, win: !!win, us, them, played: !!played });
      done();
    }
    function play(id, picks) {
      const e = E(id); if (!e || !active() || S.res[id] != null || !open1(e) || !onCampus() || !Array.isArray(picks) || picks.length !== 3 || picks.some(p => ![0, 1, 2].includes(p))) return null;
      const hits = picks.filter((p, i) => p === e[6][i][2]).length;
      const win = e[5] === "q" ? hits >= 2 : (mix(S.d0 + ":" + id) % 100) < (hits >= 2 ? 75 : 45);
      K.rpg?.addXP?.(30 + hits * 5, P(e[2]));
      set(id, win, true);
      return { hits, win };
    }
    let tick = 0;
    K.onFrame(dt => {
      tick += dt; if (tick < 2) return; tick = 0;
      const c = K.clock?.calendar;
      if (!active() && !S.end && (ANY ? S.d0 < 0 : (c && c.month === 9 && c.weekday === 5 && c.date >= 15 && c.date <= 21 && S.d0 !== d()))) {
        S = { d0: d(), res: {}, end: 0, n: S.n, wins: S.wins }; save();
        K.toast?.("🏆 " + L("오늘부터 이틀 동안 학생대제전! 원정 온 학교와 일곱 종목을 겨뤄요. 시간표는 목표판에.", "The Science War starts today, two days against the visiting school in seven events. Schedule's on your goal board."), true);
        return;
      }
      if (S.end && S.d0 >= 0 && c && !(c.month === 9 && c.date >= 15 && c.date <= 22) && !ANY) { S.end = 0; S.d0 = -99; save(); return; }
      if (!active()) return;
      for (const e of EVENTS) if (S.res[e[0]] == null && over(e)) set(e[0], (mix(S.d0 + ":auto:" + e[0]) % 100) < 50, false);
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (!active()) return null;
      const next = EVENTS.find(e => S.res[e[0]] == null); if (!next) return null;
      const [us, them] = score(), now = open1(next) && onCampus();
      return { ic: "🏆", color: "#ffca28", t: L(`학생대제전 ${us}:${them}, 다음 ${P(next[2])}`, `Science War ${us}-${them}, next: ${P(next[2])}`), m: L(`${next[3] ? "토" : "금"} ${next[4][0]}~${next[4][1]}시 캠퍼스`, `${next[3] ? "Sat" : "Fri"} ${next[4][0]}:00-${next[4][1]}:00 on campus`), go: now ? () => open(next[0]) : undefined, later: !now };
    });
    let dialog = null, picks = null, cur = null;
    function open(id, last) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "sciencewar"; document.body.append(dialog); }
      const [us, them] = score();
      const parts = [el("h2", null, L(`🏆 학생대제전 ${us}:${them}`, `🏆 Science War ${us}-${them}`))];
      const fin = () => { const r = el("div", "row"); const c = el("button", null, L("닫기", "Close")); c.type = "button"; c.style.color = "#eef2ff"; c.onclick = () => { picks = null; dialog.close(); }; r.append(c); parts.push(r); dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal(); };
      if (last) { parts.push(last); return fin(); }
      const e = E(id) || EVENTS.find(x => S.res[x[0]] == null);
      if (!active() || !e) { parts.push(el("p", null, L("학생대제전은 9월 셋째 금요일과 토요일에 열려요.", "The Science War is held on the third Friday and Saturday of September."))); return fin(); }
      if (!open1(e) || !onCampus()) { parts.push(el("p", null, L(`${jo(P(e[2]), "은", "는")} ${e[3] ? "토" : "금"}요일 ${e[4][0]}~${e[4][1]}시, 캠퍼스에서.`, `${P(e[2])}: ${e[3] ? "Saturday" : "Friday"} ${e[4][0]}:00-${e[4][1]}:00 on campus.`))); return fin(); }
      if (cur !== e[0]) { cur = e[0]; picks = []; }
      picks = picks || [];
      const k = picks.length;
      parts.push(el("p", "sub", `${e[1]} ${P(e[2])} ${k + 1}/3, ` + (e[5] === "q" ? L("우리 팀 문제 풀이에 힘 보태기", "help your team answer") : L("상황에 맞는 응원 고르기", "pick the right cheer for the moment"))));
      const Q = e[6][k];
      parts.push(el("p", "say", P(Q[0])));
      const opts = e[5] === "q" ? Q[1].map(o => P(o)) : CHEER.map(c => `${c[0]} ${P(c[1])}`);
      const sh = mix(S.d0 + ":" + e[0] + ":" + k) % 3;
      [0, 1, 2].map(j => (j + sh) % 3).forEach(i => { const b = btn(opts[i], () => { picks = [...picks, i]; if (picks.length < 3) return open(e[0]); const ps = picks; picks = null; cur = null; const r = play(e[0], ps); if (!r) return open(e[0]); const p = el("div"); p.id = "sciencewar-result"; p.append(el("p", "say", `${e[1]} ${P(e[2])}: ` + (r.win ? L("이겼다! 관중석이 들썩인다.", "We won! The stands erupt.") : L("졌다. 상대 학교 선수와 악수.", "We lost. Handshakes with the other side."))), el("p", "sub", e[5] === "q" ? L(`셋 중 ${r.hits}개 맞힘`, `${r.hits} of 3 right`) : L(`응원 셋 중 ${r.hits}번 딱 맞음`, `${r.hits} of 3 cheers spot on`))); open(e[0], p); }); b.dataset.a = i; parts.push(b); });
      return fin();
    }
    K.scienceWar = { EVENTS, open, play, active, isDay, get state() { return S; } };
  });
})();
