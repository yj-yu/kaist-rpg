/* campus-cluehunt.js: KAIST 보물찾기. 관악 RPG의 cluehunt를 KRPG API로 다시 만든 것.
   - 주(월요일 시작)마다 새로 짜이는 쪽지 다섯 장 코스. 같은 주면 누구나 같은 코스.
   - 첫 장소는 수수께끼로만 알려 준다. 그 건물에 가서 E로 살펴보면(visit 이벤트) 쪽지를 찾는다.
   - 쪽지에는 다음 장소의 암호(초성, 거꾸로 읽기, 건물 번호 셈)가 있다. 보기 셋 중 맞히면 다음 장소로 안내, 틀리면 게임 시간 10분을 헤매고 보기가 섞인다.
   - 다섯 번째 장소에 보물 상자: XP와 주마다 다른 기념품. 기록: 끝낸 주 수, 가장 빠른 완주(게임 시간 분), 실수.
   저장 localStorage "kaist.cluehunt.v1" {week, step, solved, start, miss, done, weeks, best, keep:{}}
   API: KRPG.cluehunt = { course(), open(), state }  끄기: ?cluehunt=0 */
(function () {
  "use strict";
  if (/[?&]cluehunt=0\b/.test(location.search)) return;
  const K = window.KRPG, L = (a, b) => I18N.L(a, b), P = a => L(a[0], a[1]);
  const KEY = "kaist.cluehunt.v1";
  const rec = v => v !== null && typeof v === "object" && !Array.isArray(v);
  const fresh = () => ({ week: -1, step: 0, solved: false, start: 0, miss: 0, done: false, weeks: 0, best: 0, keep: {} });
  let S = fresh();
  try { const s = JSON.parse(localStorage.getItem(KEY) || "null"); if (rec(s)) S = { ...S, ...s, keep: rec(s.keep) ? s.keep : {} }; } catch (_) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (_) {} };
  // 현지 날짜 기준 주 번호(월요일 시작)
  const weekNo = () => { const d = new Date(), day = Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 864e5); return Math.floor((day + 3) / 7); };
  const rng = seed => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const gameMin = () => (K.clock && Number.isFinite(K.clock.minutes) ? K.clock.minutes : Date.now() / 6e4);

  // 첫 장소 수수께끼. 실제 학교 공식 소개에 있는 사실과 분위기만 쓴다.
  const RIDDLES = [
    ["E14", ["학교의 결재 서류가 모두 모였다가 흩어지는 곳. 유리문을 밀면 행정의 심장이 뛴다.", "Where every school document gathers and scatters. Push the glass doors to hear the admin heartbeat."]],
    ["E9", ["이름에는 문화가 들었지만 캠퍼스에서 가장 조용하다. 시험 기간엔 밤에도 불이 켜져 있다.", "Its name says culture, yet it's the quietest place on campus. During exams the lights stay on all night."]],
    ["E15", ["입학식으로 들어와 졸업식으로 나간다. 같은 무대, 다른 표정.", "You enter at the entrance ceremony and leave at commencement. Same stage, different faces."]],
    ["N11", ["북쪽 기숙사 사람들의 배꼽시계가 가리키는 곳.", "Where the stomach clocks of the north dorms all point."]],
    ["W9", ["지붕 없는 무대. 비가 오면 배우도 관객도 같이 젖는다.", "A stage with no roof. When it rains, actors and audience get wet together."]],
    ["N3", ["땀 흘린 만큼 샤워가 시원한 곳. 물에 뜨는 법도 여기서 배운다.", "The more you sweat, the better the shower. You can learn to float here too."]],
    ["E3", ["전기와 컴퓨터가 한 지붕 아래 산다. 밤에도 모니터 불빛이 꺼지지 않는다.", "Electricity and computers share a roof. Monitor glow never sleeps here."]],
    ["N13-1", ["동아리 방들이 다닥다닥. 기타 소리, 회의 소리, 라면 냄새가 함께 새어 나온다.", "Club rooms packed together. Guitars, meetings and ramen smells all leak out."]],
    ["E11", ["새내기 강의가 가장 많이 열리는 곳. 연못의 거위가 창밖에서 수업을 엿듣는다.", "Most freshman classes happen here. Geese from the pond eavesdrop through the windows."]],
    ["N7", ["바퀴 달린 것, 날개 달린 것을 만드는 사람들의 본거지.", "Home base for people who build things with wheels and wings."]],
    ["E6", ["수학, 물리, 화학, 생명이 한 건물 이름 아래 모였다.", "Math, physics, chemistry and biology gathered under one building name."]],
    ["N22", ["졸업생들이 회사를 키우는 둥지.", "A nest where graduates grow their companies."]],
    ["W2-1", ["여러 나라 말이 오가는 서쪽의 안내소.", "The western help desk where many languages meet."]],
    ["E13", ["우리나라 첫 인공위성을 하늘로 보낸 사람들이 일한 곳.", "Where the people who sent Korea's first satellite into the sky worked."]],
    ["N25", ["스케치북과 3D 프린터가 나란히 쌓여 있는 곳.", "Sketchbooks and 3D printers stacked side by side."]]
  ];
  const KEEPS = [
    ["황동 나침반 배지", "Brass compass badge"], ["거위 발자국 도장", "Goose footprint stamp"], ["우리별 모형 열쇠고리", "Satellite model keychain"],
    ["손때 묻은 캠퍼스 지도", "Well-thumbed campus map"], ["연못 조약돌", "Pond pebble"], ["축제 손목띠", "Festival wristband"],
    ["실험실 고무장갑 한 짝", "One lab glove"], ["넙죽이 도장 카드", "Nupzuki stamp card"]
  ];
  const NOTE_XP = 25, CHEST_XP = 160;
  const CHO = "ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ";
  const chosung = s => [...s].map(c => { const k = c.charCodeAt(0) - 0xAC00; return k >= 0 && k < 11172 ? CHO[Math.floor(k / 588)] : c; }).join("");

  K.onBuilt(function () {
    const byCode = new Map();
    for (const B of K.buildings) if (B.b.in && B.b.d && B.b.n && !byCode.has(B.b.d)) byCode.set(B.b.d, B);
    const nameKo = B => B.b.n, nameEn = B => B.b.en || B.b.n;
    const name = B => (I18N.lang === "en" ? nameEn(B) : nameKo(B));
    // 보기와 코스에 쓸 건물: 이름이 있고 경비실, 기계실 같은 곳은 뺀다
    const pool = [...byCode.values()].filter(B => B.b.k !== "other" && !/경비실|기계실|창고|숙소|아파트/.test(B.b.n) && B.b.n.length >= 3);
    const riddles = RIDDLES.filter(r => byCode.has(r[0]));
    let course = [];

    function build(w) {
      const r = rng(w * 104729 + 7);
      const first = riddles[Math.floor(r() * riddles.length)];
      const used = new Set([first[0]]), list = [byCode.get(first[0])];
      const rest = pool.filter(B => !used.has(B.b.d));
      while (list.length < 5 && rest.length) list.push(rest.splice(Math.floor(r() * rest.length), 1)[0]);
      course = list.map((B, i) => ({ B, cipher: i ? ["cho", "rev", "num"][Math.floor(r() * 3)] : null, riddle: i ? null : first[1] }));
      if (S.week !== w) { const keep = S.keep, weeks = S.weeks, best = S.best; S = { ...fresh(), week: w, keep, weeks, best }; save(); }
    }
    build(weekNo());
    function refreshWeek() {
      const week = weekNo();
      if (S.week === week) return false;
      build(week);
      return true;
    }

    function cipherText(c) {
      const B = c.B, code = B.b.d;
      if (c.cipher === "num") {
        const m = /^([A-Z])(\d+)(.*)$/.exec(code);
        if (m) { const n = +m[2], a = Math.max(1, Math.floor(n / 2)); return L(`건물 번호: ${m[1]}(${a} + ${n - a})${m[3]}`, `Building code: ${m[1]}(${a} + ${n - a})${m[3]}`); }
      }
      if (c.cipher === "rev") return L("거꾸로 읽기: ", "Read backwards: ") + [...name(B)].reverse().join("");
      if (I18N.lang === "en") return "Initials: " + nameEn(B).split(/\s+/).map(w => w[0]).join(" ").toUpperCase();
      return "초성: " + chosung(nameKo(B));
    }
    // 보기 셋: 정답 + 다른 건물 둘. 틀릴 때마다 섞는 순서가 바뀐다.
    function options(i) {
      const r = rng(S.week * 31 + i * 7 + S.miss * 13), { B: right, cipher } = course[i];
      const others = pool.filter(B => B !== right && !course.some(c => c.B === B));
      const out = [right];
      // Two buildings can have the same translated name or initials. Each visible
      // cipher must identify just one choice in the language currently shown.
      const clues = new Set([cipherText(course[i])]);
      while (out.length < 3 && others.length) {
        const B = others.splice(Math.floor(r() * others.length), 1)[0];
        const clue = cipherText({ B, cipher });
        if (clues.has(clue)) continue;
        out.push(B);
        clues.add(clue);
      }
      for (let k = out.length - 1; k > 0; k--) { const j = Math.floor(r() * (k + 1)); [out[k], out[j]] = [out[j], out[k]]; }
      return out;
    }

    function guide(B) { if (K.gwanakUI?.guideToStop) K.gwanakUI.guideToStop({ x: B.c[0], z: B.c[1], name: nameKo(B), en: nameEn(B) }); }

    // 쪽지 찾기: 지금 단계의 건물에서 E
    K.on("visit", e => {
      if (!e?.B) return;
      if (refreshWeek()) render();
      const c = course[S.step]; if (S.done || !c || S.solved || e.B.b.d !== c.B.b.d) return;
      if (!S.step && !S.start) S.start = gameMin();
      S.solved = true; save();
      if (S.step === course.length - 1) return finish();
      K.rpg.addXP(NOTE_XP, L("보물찾기 쪽지", "Treasure hunt note"));
      K.toast?.("📜 " + L(`쪽지 ${S.step + 1}/5를 찾았다! 암호를 풀어 보자.`, `Found note ${S.step + 1}/5! Crack the code.`), true);
      setTimeout(open, 600);
    });

    function finish() {
      const k = KEEPS[S.week % KEEPS.length], took = Math.max(1, Math.round(gameMin() - (S.start || gameMin())));
      S.done = true; S.weeks++; if (!S.best || took < S.best) S.best = took; S.keep[k[0]] = (S.keep[k[0]] || 0) + 1; save();
      K.rpg.addXP(CHEST_XP, L("보물 상자", "Treasure chest"));
      K.toast?.("🎁 " + L(`보물 상자를 열었다! ${k[0]}, 게임 시간 ${took}분`, `Opened the chest! ${k[1]}, ${took} game minutes`), true);
      K.emit("cluehuntDone", { week: S.week, minutes: took, miss: S.miss });
      setTimeout(open, 600);
    }

    // 화면
    let dialog = null;
    const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
    const btn = (x, f) => { const b = el("button", null, x); b.type = "button"; b.onclick = f; return b; };
    const css = document.createElement("style");
    css.textContent = "#cluehunt .note{background:#f6edd4;color:#3b2f1a;border-radius:6px;padding:12px 14px;margin:8px 0;font-family:'Nanum Pen Script',cursive,system-ui;font-size:16px;line-height:1.55;box-shadow:inset 0 0 0 1px #d7c49a}" +
      "#cluehunt .steps{display:flex;gap:6px;margin:6px 0}#cluehunt .steps i{flex:1;height:6px;border-radius:3px;background:#2a3a52}#cluehunt .steps i.ok{background:#f3c04f}" +
      "#cluehunt .opts{display:flex;flex-direction:column;gap:6px}#cluehunt .opts button{text-align:left}#cluehunt .sub{color:#9fb3c8;font-size:13px;margin:4px 0}";
    document.head.append(css);
    function render() {
      if (!dialog || !dialog.open) return;
      dialog.replaceChildren();
      const h = el("h2", null, "🗺️ " + L("KAIST 보물찾기", "KAIST Treasure Hunt")); h.id = "cluehunt-title";
      const bar = el("div", "steps"); for (let i = 0; i < 5; i++) { const b = el("i"); if (i < S.step + (S.solved || S.done ? 1 : 0)) b.className = "ok"; bar.append(b); }
      const sub = el("p", "sub", L(`이번 주 코스, 월요일에 바뀝니다. 끝낸 주 ${S.weeks}번, 최고 기록 ${S.best ? S.best + "분" : "없음"}, 이번 주 실수 ${S.miss}`,
        `This week's course, resets Monday. Weeks done ${S.weeks}, best ${S.best ? S.best + " min" : "none"}, mistakes this week ${S.miss}`));
      const note = el("div", "note"), opts = el("div", "opts"), row = el("div", "row");
      const c = course[S.step];
      if (S.done) {
        note.textContent = L("이번 주 보물은 찾았다. 다음 주 월요일에 새 쪽지가 숨겨진다.", "You found this week's treasure. New notes get hidden next Monday.");
        const kept = Object.keys(S.keep);
        if (kept.length) note.append(el("br"), document.createTextNode("🎒 " + kept.map(k => { const e = KEEPS.find(x => x[0] === k); return (e ? P(e) : k) + (S.keep[k] > 1 ? " x" + S.keep[k] : ""); }).join(", ")));
      } else if (!S.solved) {
        if (!S.step) note.textContent = L("첫 쪽지가 숨은 곳: ", "Where the first note hides: ") + P(c.riddle) + L("\n(그 건물에 가서 E로 살펴보세요)", "\n(Go there and press E at the building)");
        else { note.textContent = L(`쪽지 ${S.step + 1}은 ${name(c.B)}에 있다. 가서 E로 살펴보자.`, `Note ${S.step + 1} is at ${name(c.B)}. Go and press E there.`); row.append(btn("🧭 " + L("안내", "Guide"), () => { guide(c.B); dialog.close(); })); }
      } else {
        const next = course[S.step + 1];
        note.textContent = L("다음 장소의 암호. ", "Code for the next place. ") + cipherText(next);
        for (const B of options(S.step + 1)) {
          const label = next.cipher === "num" ? B.b.d + " " + name(B) : name(B);
          opts.append(btn(label, () => {
            if (refreshWeek()) {
              render();
              K.toast?.(L("새 주간 코스가 시작됐어요. 첫 쪽지를 찾아보세요.", "A new weekly course has started. Look for its first note."));
              return;
            }
            if (B === next.B) { S.step++; S.solved = false; save(); K.toast?.("✅ " + L("정답! 다음 장소: ", "Correct! Next: ") + name(B)); guide(B); render(); K.emit("cluehunt", { step: S.step }); }
            else { S.miss++; save(); K.clock?.advance?.(10); K.toast?.("❌ " + L("엉뚱한 곳을 10분 헤맸다. 보기가 섞였다.", "You wandered the wrong way for 10 minutes. The options got shuffled.")); render(); }
          }));
        }
      }
      note.style.whiteSpace = "pre-line";
      row.append(btn(L("닫기", "Close"), () => dialog.close()));
      dialog.append(h, bar, sub, note, opts, row);
    }
    function open() {
      refreshWeek();
      if (!dialog) {
        dialog = el("dialog", "album"); dialog.id = "cluehunt"; dialog.setAttribute("aria-labelledby", "cluehunt-title");
        dialog.addEventListener("click", e => { if (e.target === dialog) dialog.close(); });
        document.body.append(dialog);
      }
      if (!dialog.open) dialog.showModal();
      render();
    }
    if (K.addButton) K.addButton("cluehunt", "🗺️", L("보물찾기", "Treasure hunt"), open);
    // 미니맵 표시: 암호를 풀어 알게 된 다음 장소만(첫 장소는 수수께끼라 숨긴다)
    const target = () => { if (S.done || S.solved || !S.step) return null; const B = course[S.step]?.B; return B && { x: B.c[0], z: B.c[1] }; };
    K.cluehunt = { course: () => course.map(c => c.B.b.d), open, target, get state() { return S; } };
  });
})();
