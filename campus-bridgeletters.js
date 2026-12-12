/* campus-bridgeletters.js: ✉️ 다리 밑 편지. 레벨 3부터, 캠퍼스 오리연못(40m) 벤치에서 낡은 편지 한 통을 줍는다. "다음 편지는 ○○에." 이어지는 편지 넷.
   - 편지마다 단서 한 줄(동네 이름은 안 나옴). 단서로 동네를 고르면(틀려도 다시) 그 동네(260m)에 가서 다음 편지를 찾는다(onFrame 자동).
   - 네 번째 편지에서 쓴 사람이 밝혀진다: 오래전 대전 초등학교 선생님이 졸업생들에게 남긴 편지 놀이. 그 졸업생 하나가 내가 아는 인물(만난 인물 가운데 이름으로 정해짐).
   - 마지막: 오리연못으로 돌아와 그 인물에게 편지 묶음을 건넨다. XP 150, 그 인물 우정 +10, 앨범.
   이벤트 letterFound {i, place}, lettersDone {id}
   API: KRPG.bridgeLetters = {open(), start(), guess(ans), found(), give(), LETTERS, state}  저장 "kaist.bridgeletters.v1"  끄기 ?bridgeletters=0, 시험 ?lettersany=1(자리, 레벨 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]bridgeletters=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => Array.isArray(a) ? L(a[0], a[1]) : a;
  const KEY = "kaist.bridgeletters.v1", ANY = /[?&]lettersany=1\b/.test(location.search), POND = { x: 140, z: 218 };
  // step: 0 아직, 1~4 편지 i 찾는 중(guessed면 그 동네로), 5 건네기, 6 끝
  let S = { step: 0, guessed: false, tries: 0, who: null, done: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  // 편지: [단서, 답 동네, 찾았을 때 글]
  const LETTERS = [
    [["\"우리가 처음 소풍 간 곳. 다리 셋이 보이는 호수, 너희는 오리배를 타겠다고 울었지.\"", "\"Where we went on our first field trip. A lake with three bridges in view. You cried to ride the swan boats.\""], "doan-gwanjeo", ["호숫가 벤치 다리 밑에 비닐로 싼 편지. \"잘 찾았구나. 다음은 기차 소리가 나는 곳.\"", "Under a lakeside bench, a letter in plastic. \"You found it. Next: where you hear trains.\""]],
    [["\"기차 소리가 나는 곳. 수학여행 가던 날 다 같이 김밥을 먹은 광장.\"", "\"Where you hear trains. The plaza where we all ate gimbap before the school trip.\""], "station-market", ["역 광장 화단 돌 틈에 편지. \"키 큰 시계탑 아래서 너희 줄 세우느라 목이 쉬었지. 다음은 물이 따뜻한 거리.\"", "Between stones in a plaza flowerbed. \"I lost my voice lining you up under the clock. Next: the street with warm water.\""]],
    [["\"물이 따뜻한 거리. 겨울 방학 전날 발 담그고 귤 까 먹었던 곳.\"", "\"The street with warm water. Where we soaked our feet and ate tangerines before winter break.\""], "yuseong-center", ["족욕장 옆 안내판 뒤에 편지. \"마지막 편지는 과학을 꿈꾸던 아이들이 가고 싶어 하던 곳에.\"", "Behind a sign by the foot bath. \"The last letter is where the kids who dreamed of science wanted to go.\""]],
    [["\"과학을 꿈꾸던 아이들이 가고 싶어 하던 곳. 엑스포 다리 건너 둥근 지붕.\"", "\"Where the kids who dreamed of science wanted to go. The round roof across the Expo bridge.\""], "doryong-sinseong", ["과학관 앞 우체통 모양 조형물 속에 마지막 편지. 서명이 있다. '해솔초 6학년 2반 담임.' 그리고 졸업생 이름 목록.", "Inside a mailbox-shaped sculpture outside the science museum, the last letter. It's signed: 'Homeroom teacher, Haesol Elementary, Class 6-2.' Below, a list of graduates."]]
  ];
  const OPTS = ["doan-gwanjeo", "station-market", "yuseong-center", "doryong-sinseong", "noeun", "dunsan-tanbang"];
  const hash = s => { let h = 17; for (const ch of String(s)) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h; };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };

  K.onBuilt(() => {
    const lv = () => K.rpg?.level?.() ?? 1;
    const place = id => (K.transit?.places?.() || []).find(p => p.id === id);
    const pname = id => K.transit?.nameOf?.(id) || id;
    const nearAt = (x, z, r) => { const p = K.player?.pos; return !!(p && Math.hypot(x - p.x, z - p.z) < r); };
    const near = id => { if (ANY) return true; const q = place(id); return !!(q && nearAt(q.x, q.z, 260)); };
    const nearPond = () => ANY || nearAt(POND.x, POND.z, 40);
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const met = () => (K.specials?.list?.() || []).filter(s => s.met).map(s => s.id);
    const cur = () => LETTERS[S.step - 1];
    function start() { if (S.step) return false; S.step = 1; S.guessed = false; save(); return true; }
    function guess(ans) { if (S.step < 1 || S.step > 4 || S.guessed) return null; S.tries++; const ok = cur()[1] === ans; if (ok) S.guessed = true; save(); return { ok }; }
    function found() {
      if (S.step < 1 || S.step > 4 || !S.guessed || !near(cur()[1])) return null;
      const i = S.step - 1, at = cur()[1];
      S.step++; S.guessed = false;
      if (S.step === 5) { const m = met(); S.who = m.length ? m[hash("letters" + m.join()) % m.length] : null; }
      save(); K.rpg?.addXP?.(25, L("다리 밑 편지", "Bridge letters"));
      K.emit("letterFound", { i, place: at });
      return { i, text: LETTERS[i][2] };
    }
    function give() {
      if (S.step !== 5 || !nearPond()) return null;
      const id = S.who; S.step = 6; S.done = 1; save();
      K.rpg?.addXP?.(150, L("다리 밑 편지", "Bridge letters"));
      if (id) K.bonds?.add?.(id, 10, "letters");
      K.emit("lettersDone", { id });
      return { id };
    }
    let acc = 0, dialog = null;
    K.onFrame(() => {
      const now = performance.now(); if (now - acc < 2500) return; acc = now;
      if (S.step === 0 && !ANY && lv() >= 3 && nearAt(POND.x, POND.z, 40)) { S.step = -1; save(); K.toast?.(L("✉️ 연못 벤치 틈에 누렇게 바랜 편지가 끼어 있다. 목표판에서 읽어 봐요.", "✉️ A yellowed letter is wedged in a pond bench. Read it from the goals panel."), true); }
      if (S.step >= 1 && S.step <= 4 && S.guessed) { const r = found(); if (r) { K.toast?.("✉️ " + P(r.text), true); if (S.step === 5) setTimeout(open, 600); } }
    });
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "bridgeletters"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    const title = () => el("h2", null, L("✉️ 다리 밑 편지", "✉️ The Bridge Letters"));
    function open() {
      const parts = [title()];
      if (S.step <= 0) {
        parts.push(el("p", null, L("\"이 편지를 찾은 사람에게. 오래전 내 반 아이들과 했던 보물찾기를 다시 숨겨 두었습니다. 아이들이 어른이 되어 찾으러 오길 바라며. 다음 편지는 아래 단서에.\"", "\"To whoever finds this. I re-hid the treasure hunt I once did with my class, hoping the kids would come find it as grown-ups. The next letter is in the clue below.\"")));
        const b = btn(L("✉️ 이어서 찾아보기", "✉️ Follow the trail"), () => { start(); open(); }); b.id = "letters-start"; parts.push(b);
      } else if (S.step <= 4) {
        const c = cur(); parts.push(el("p", "sub", L(`편지 ${S.step}/4`, `Letter ${S.step}/4`)), el("p", null, P(c[0])));
        if (S.guessed) parts.push(el("p", "say", L(`📍 ${pname(c[1])}에 가면 찾을 수 있다.`, `📍 Go to ${pname(c[1])} to find it.`)));
        else { const row = el("div"); row.style.cssText = "display:flex;flex-wrap:wrap;gap:4px"; const k = S.step; for (const o of [...OPTS.slice(k), ...OPTS.slice(0, k)]) { const b = btn(pname(o), () => { const r = guess(o); if (!r) return; if (!r.ok) K.toast?.(L("음, 거기는 아닌 것 같다.", "Hmm, doesn't sound like it.")); open(); }); b.dataset.guess = o; row.append(b); } parts.push(row); }
      } else if (S.step === 5) {
        const id = S.who;
        parts.push(el("p", null, L("졸업생 이름 목록을 훑다가 눈이 멈춘다. 아는 이름이다.", "Scanning the graduates' names, your eyes stop. You know this one.")));
        if (id) parts.push(el("p", null, L(`${emo(id)} ${nm(id)}. 오리연못에서 만나 편지 묶음을 건네자.`, `${emo(id)} ${nm(id)}. Meet at the duck pond and hand over the bundle.`)));
        if (nearPond()) { const b = btn(L("✉️ 편지 묶음 건네기", "✉️ Hand over the letters"), () => { const r = give(); if (r) endView(r); }); b.id = "letters-give"; parts.push(b); }
      } else parts.push(el("p", null, L("편지 묶음은 이제 원래 주인에게 돌아갔다.", "The letters are back with their owner.")));
      frame(parts);
    }
    function endView(r) {
      const h3 = el("h3", null, L("✉️ 열두 살의 나에게", "✉️ To my twelve-year-old self")); h3.id = "letters-done";
      const parts = [title(), h3];
      parts.push(el("p", null, r.id ? L(`${nm(r.id)}, 편지를 한 장씩 넘기다 웃음을 터뜨린다. "오리배 타겠다고 운 거 나야. 선생님이 이걸 아직... 다음 주에 반 단톡에 올려야겠다. 고마워, 진짜로."`, `${nm(r.id)} flips through the letters and bursts out laughing. "I'm the one who cried for the swan boat. Our teacher still... I'm posting this to the class chat next week. Thank you, really."`) : L("편지 묶음을 연못가 우체통에 넣었다. 언젠가 주인을 찾아가길.", "You drop the bundle in the pond-side mailbox. May it find its owners someday.")));
      parts.push(el("p", "sub", L("XP +150" + (r.id ? ", 우정 +10" : ""), "+150 XP" + (r.id ? ", +10 friendship" : ""))));
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      const G = { ic: "✉️", color: "#b08a5a", go: () => open() };
      if (S.step === -1) return { ...G, t: L("연못 벤치의 편지", "The letter on the pond bench"), m: L("읽어 보기", "Read it") };
      if (S.step >= 1 && S.step <= 4) { if (!S.guessed) return { ...G, t: L(`다리 밑 편지 ${S.step}/4`, `Bridge letter ${S.step}/4`), m: L("단서 풀기", "Solve the clue") }; const q = place(cur()[1]); return { ...G, t: L(`다리 밑 편지 ${S.step}/4`, `Bridge letter ${S.step}/4`), m: pname(cur()[1]), ...(q ? { x: q.x, z: q.z, place: pname(cur()[1]) } : {}) }; }
      if (S.step === 5) return { ...G, t: L("편지 묶음 건네기", "Deliver the letters"), m: L("오리연못에서", "At the duck pond"), x: POND.x, z: POND.z, place: L("오리연못", "Duck pond") };
      return null;
    });
    K.bridgeLetters = { open, start, guess, found, give, LETTERS, get state() { return S; } };
  });
})();
