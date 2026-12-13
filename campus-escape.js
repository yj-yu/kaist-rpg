/* campus-escape.js: 🗝️ 방탈출 동아리의 지하 미궁. 학생회관(N12) 건물 카드에서 하루 한 번 들어가는 글 던전.
   - 방 여섯 개를 지나 출구까지. 방마다 상황이 나오고 어떻게 풀지 고른다. 고른 길의 능력치 단계가 높을수록 잘 풀린다(확률 50%+단계x12%, 최대 90%).
   - 풀면 단서 +1, 못 풀면 손전등 배터리가 깎인다(15~25). 배터리가 0이면 운영진이 불을 켜 주고 끝(참가 XP만).
   - 🍫 초콜릿(가방)을 먹으면 배터리 +20. 우정 2단계 이상 친구를 데려가면 한 번 '힌트 찬스'(무조건 성공).
   - 출구에 닿으면 단서 수만큼 XP, 최고 기록. 같이 간 친구 우정 +4.
   이벤트 escapeRoom {room, ok}, escapeDone {clues, out, mate}
   API: KRPG.escape = {start(mate), choose(i), useChoco(), hint(), cur(), state, ROOMS}  저장 "kaist.escape.v1"  끄기 ?escape=0 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]escape=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), P = a => L(a[0], a[1]);
  const KEY = "kaist.escape.v1", ROOMS_N = 6, HOST = "N12";
  let S = { day: -1, cur: null, best: 0, runs: 0, outs: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const day = () => K.clock?.day ?? Math.floor(Date.now() / 864e5);
  // [상황], [[고르기, 능력치]...]
  const ROOMS = [
    [["벽에 숫자 자물쇠가 달린 상자. 옆 칠판엔 미적분 문제가 반쯤 지워져 있다.", "A box with a number lock. A half-erased calculus problem on the board beside it."], [[["남은 식으로 답을 거꾸로 맞춘다", "Work backward from what's left"], "int"], [["상자를 흔들어 소리로 짐작한다", "Shake the box and guess by sound"], "str"], [["칠판 지운 흔적의 모양을 읽는다", "Read the shape of the eraser marks"], "art"]]],
    [["문이 무겁다. 손잡이에 '밀지 마시오'라고 적혀 있다.", "The door is heavy. The handle says 'Do not push'."], [[["당긴다. 온 힘으로", "Pull. With everything"], "str"], [["글씨를 다시 본다. 뒤집힌 거울 글씨다", "Look again. It's mirror writing"], "int"], [["문 너머에 말을 걸어 본다", "Talk to whoever's behind the door"], "cha"]]],
    [["어두운 방에 운영진 한 명이 유령 분장을 하고 서 있다. 대사를 까먹은 눈치다.", "A staffer in ghost makeup stands in the dark. They seem to have forgotten their lines."], [[["'첫 대사가 뭐였죠?' 하고 같이 맞춰 준다", "Help them remember the first line"], "cha"], [["무서운 척 비명을 질러 분위기를 살린다", "Fake a scream to save the mood"], "art"], [["조용히 지나간다", "Tiptoe past"], "str"]]],
    [["바닥에 색깔 타일. 빨강, 파랑, 노랑. 천장에 '무지개는 거꾸로'라는 쪽지.", "Colored floor tiles: red, blue, yellow. A ceiling note: 'The rainbow, backward.'"], [[["무지개 순서를 거꾸로 밟는다", "Step the rainbow in reverse"], "int"], [["색 배치가 그림이 되는지 본다", "See if the colors form a picture"], "art"], [["한 번에 건너뛴다", "Jump across in one go"], "str"]]],
    [["라디오에서 잡음 섞인 목소리가 숫자를 읽는다. 다섯 자리다.", "A crackly radio reads out numbers. Five digits."], [[["받아 적고 규칙을 찾는다", "Write them down and find the pattern"], "int"], [["음악처럼 리듬으로 외운다", "Memorize them as a rhythm"], "art"], [["라디오를 두드려 소리를 맑게 한다", "Tap the radio to clear the signal"], "str"]]],
    [["책장에 꽂힌 책 중 하나만 거꾸로 꽂혀 있다. 아니, 셋이다.", "One book on the shelf is upside down. No, three are."], [[["제목 첫 글자를 이어 읽는다", "Read the first letters of the titles"], "int"], [["책등 색이 무엇을 가리키는지 본다", "Check what the spine colors point to"], "art"], [["책장을 통째로 밀어 본다", "Push the whole shelf"], "str"]]],
    [["거울 앞에 '웃어야 열린다'는 쪽지. 거울 속 내가 지쳐 보인다.", "A note by the mirror: 'Smile to open.' Your reflection looks tired."], [[["진심으로 웃어 본다", "Give it a real smile"], "cha"], [["거울 테두리 나사를 푼다", "Unscrew the mirror frame"], "str"], [["쪽지 뒷면을 확인한다", "Check the back of the note"], "int"]]],
    [["계단이 둘. 왼쪽엔 '정답', 오른쪽엔 '오답'이라고 적혀 있다. 너무 쉽다.", "Two staircases, labeled 'right' and 'wrong'. Too easy."], [[["둘 다 조금씩 내려가 본다", "Take a few steps down each"], "str"], [["운영진 표정을 살핀다", "Watch the staffer's face"], "cha"], [["'너무 쉽다'는 것 자체가 힌트라고 본다", "Decide 'too easy' is the clue itself"], "int"]]],
    [["커다란 시계가 거꾸로 돈다. 시침이 3을 지날 때 딸깍 소리가 난다.", "A big clock runs backward. It clicks as the hour hand passes 3."], [[["3시에 맞춰 시곗바늘을 멈춘다", "Stop the hands at 3"], "int"], [["딸깍 소리 나는 곳을 귀로 찾는다", "Find the click by ear"], "art"], [["시계 뒤 벽을 두드려 빈 곳을 찾는다", "Knock on the wall behind for a hollow"], "str"]]],
    [["다른 팀이 같은 방에 갇혀 있다. 서로 단서를 반씩 갖고 있다.", "Another team is stuck in the same room. Each of you holds half the clues."], [[["단서를 바꾸자고 제안한다", "Offer to trade clues"], "cha"], [["상대 단서를 보지 않고 내 것만으로 풀어 본다", "Try solving with only yours"], "int"], [["둘 다 합쳐 그림으로 그려 본다", "Sketch both halves together"], "art"]]],
    [["실험실처럼 꾸민 방. 비커 다섯 개에 색이 다른 물이 들어 있다. 하나만 무게가 다르다.", "A mock lab. Five beakers of colored water, and one weighs differently."], [[["양팔 저울로 두 번 만에 찾는다", "Find it in two weighings on the balance"], "int"], [["하나씩 들어 보며 손으로 느낀다", "Lift each and feel the difference"], "str"], [["색 이름의 첫 글자를 이어 본다", "Join the first letters of the color names"], "art"]]],
    [["운영진이 수수께끼를 낸다. '아침엔 네 발, 점심엔 두 발...' 하다가 스스로 웃는다.", "A staffer starts a riddle, 'four legs in the morning...', then cracks up."], [[["같이 웃고 다음 줄을 기다린다", "Laugh along and wait for the next line"], "cha"], [["끝까지 듣기 전에 답을 말한다", "Answer before they finish"], "int"], [["수수께끼를 노래로 바꿔 불러 준다", "Turn the riddle into a song"], "art"]]],
    [["천장이 낮은 통로. 기어서 가야 한다. 바닥에 화살표가 희미하다.", "A low tunnel. You'll have to crawl. Faint arrows on the floor."], [[["팔꿈치로 빠르게 기어간다", "Elbow-crawl fast"], "str"], [["화살표 간격으로 거리를 계산한다", "Work out the distance from the arrow spacing"], "int"], [["손전등을 비스듬히 비춰 그림자를 본다", "Angle the flashlight to read the shadows"], "art"]]],
    [["포스터 열두 장이 붙어 있다. 동아리 모집 포스터인데 하나만 날짜가 미래다.", "Twelve club recruiting posters. One has a date in the future."], [[["날짜를 하나씩 비교한다", "Compare every date"], "int"], [["디자인이 어색한 걸 고른다", "Pick the one with odd design"], "art"], [["포스터 뒤를 다 들춰 본다", "Peek behind every poster"], "str"]]],
    [["전화기가 울린다. 받으니 '거위가 출구를 막았다'는 목소리.", "A phone rings. A voice says, 'A goose is blocking the exit.'"], [[["거위를 달래는 법을 묻는다", "Ask how to calm a goose"], "cha"], [["다른 출구가 있는지 지도를 떠올린다", "Recall the map for another exit"], "int"], [["거위 흉내로 대답한다", "Answer in goose"], "art"]]],
    [["문 옆 키패드. 벽에 흩어진 방 번호들이 답일 것 같다.", "A keypad by the door. The room numbers scattered on the walls might be the code."], [[["번호를 방 순서대로 입력한다", "Enter them in room order"], "int"], [["운영진 손가락 자국을 본다", "Look for fingerprint smudges"], "art"], [["키패드를 세게 누른다. 여러 번", "Press the keys hard. Many times"], "str"]]]
  ];
  const STAT = { int: "🧠", str: "💪", cha: "💬", art: "🎨" };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; return b; };

  K.onBuilt(() => {
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const lv = k => K.skills?.statLv?.(k) || 0;
    const rnd = () => (/[?&]escapeluck=1\b/.test(location.search) ? 0 : Math.random());
    function start(mate) {
      if (S.cur || S.day === day()) return false;
      if (mate && (K.bonds?.level?.(mate) || 0) < 2) mate = null;
      const order = ROOMS.map((_, i) => i).sort((a, b) => ((a * 37 + day() * 11) % 97) - ((b * 37 + day() * 11) % 97)).slice(0, ROOMS_N);
      S.cur = { order, i: 0, bat: 100, clues: 0, mate: mate || null, hint: !!mate, log: [] }; S.day = day(); S.runs++; save();
      return true;
    }
    function finish(out) {
      const c = S.cur; if (!c) return null;
      const xp = out ? 50 + c.clues * 15 : 20 + c.clues * 5;
      K.rpg?.addXP?.(xp, out ? L("방탈출 성공", "Escaped the maze") : L("방탈출 도전", "Escape room attempt"));
      if (c.mate) K.bonds?.add?.(c.mate, out ? 4 : 2, "escape");
      if (out) { S.outs++; if (c.clues > S.best) S.best = c.clues; }
      const r = { clues: c.clues, out, mate: c.mate, xp }; S.last = r; S.cur = null; save();
      K.emit("escapeDone", r); return r;
    }
    function choose(i, useHint) {
      const c = S.cur; if (!c) return null;
      const room = ROOMS[c.order[c.i]], o = room[1][i]; if (!o) return null;
      let ok;
      if (useHint && c.hint) { ok = true; c.hint = false; }
      else ok = rnd() < Math.min(0.9, 0.5 + lv(o[1]) * 0.12);
      let loss = 0;
      if (ok) c.clues++; else { loss = 15 + Math.floor((c.order[c.i] * 7 + c.i * 3) % 11); c.bat = Math.max(0, c.bat - loss); }
      c.log.push(ok ? 1 : 0); c.i++; save();
      K.skills?.gain?.(o[1], ok ? 3 : 1);
      K.emit("escapeRoom", { room: c.order[c.i - 1], ok });
      if (c.bat <= 0) return { ok, loss, end: finish(false) };
      if (c.i >= ROOMS_N) return { ok, loss, end: finish(true) };
      return { ok, loss };
    }
    function useChoco() {
      const c = S.cur, n = K.bag?.state?.inv?.choco || 0; if (!c || !n) return false;
      const ok = K.bag?.use?.("choco"); if (ok === false) return false;
      c.bat = Math.min(100, c.bat + 20); save(); return true;
    }

    let dialog = null;
    const css = el("style");
    css.textContent = "#escape .sub{color:#9fb3c8;font-size:13px;margin:4px 0}#escape .say{white-space:pre-line;background:#0b0f17;border:1px solid #2b3a55;border-radius:10px;padding:12px;margin:8px 0;line-height:1.6}#escape .opts{display:flex;flex-direction:column;gap:6px;margin-top:8px}#escape .opts button{text-align:left}#escape button{color:#eef2ff!important}"
      + "#escape .bat{height:10px;border-radius:5px;background:#33415c;overflow:hidden;margin:4px 0}#escape .bat i{display:block;height:100%;background:#f6c453}#escape .ok{color:#7bd88f;font-weight:700}#escape .no{color:#f08a7a;font-weight:700}#escape .pick.on{outline:2px solid #f2cc8f}";
    document.head.append(css);
    function frame(parts, lock) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "escape"; dialog.addEventListener("click", e => { if (e.target === dialog && !S.cur) dialog.close(); }); dialog.addEventListener("cancel", e => { if (S.cur) e.preventDefault(); }); document.body.append(dialog); }
      if (!lock) { const row = el("div", "row"); row.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(row); }
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    const head = () => { const c = S.cur, h = el("h2", null, L(`🗝️ 지하 미궁 ${Math.min(c.i + 1, ROOMS_N)}/${ROOMS_N}번 방`, `🗝️ The Maze, room ${Math.min(c.i + 1, ROOMS_N)}/${ROOMS_N}`)); const bar = el("div", "bat"), i = el("i"); i.style.width = c.bat + "%"; bar.append(i); return [h, el("p", "sub", L(`🔦 배터리 ${c.bat}, 🔍 단서 ${c.clues}${c.mate ? `, ${emo(c.mate)} ${nm(c.mate)} 동행${c.hint ? " (힌트 찬스 남음)" : ""}` : ""}`, `🔦 Battery ${c.bat}, 🔍 Clues ${c.clues}${c.mate ? `, with ${nm(c.mate)}${c.hint ? " (hint left)" : ""}` : ""}`)), bar]; };
    function room(msg) {
      const c = S.cur; if (!c) return;
      const r = ROOMS[c.order[c.i]], parts = [...head()];
      if (msg) parts.push(msg);
      parts.push(el("div", "say", P(r[0])));
      const box = el("div", "opts");
      r[1].forEach((o, i) => { const b = btn(`${STAT[o[1]]} ${P(o[0])}`, () => act(i, false)); b.dataset.opt = i; box.append(b); });
      parts.push(box);
      const tools = el("div", "row");
      if (c.hint) { const h = btn(L(`💡 ${nm(c.mate)}에게 힌트 받기`, `💡 Ask ${nm(c.mate)} for a hint`), () => act(0, true)); h.id = "esc-hint"; tools.append(h); }
      tools.append(btn(L("🍫 초콜릿 먹기(+20)", "🍫 Eat chocolate (+20)"), () => room(useChoco() ? el("p", "ok", L("당 충전! 배터리 +20", "Sugar rush! Battery +20")) : el("p", "no", L("초콜릿이 없어요", "No chocolate")))));
      parts.push(tools); frame(parts, true);
    }
    function act(i, hint) {
      const r = choose(i, hint); if (!r) return;
      const msg = r.ok ? el("p", "ok", L("풀었다! 단서 +1", "Solved! +1 clue")) : el("p", "no", L(`막혔다. 헤매느라 배터리 -${r.loss}`, `Stuck. Wandering drained ${r.loss} battery`));
      if (!r.end) return room(msg);
      const e = r.end, parts = [el("h2", null, e.out ? L("🗝️ 탈출 성공!", "🗝️ You escaped!") : L("🗝️ 불이 켜졌다", "🗝️ The lights came on")), msg];
      parts.push(el("div", "say", e.out ? L(`출구 문이 열리자 운영진이 박수를 친다. 단서 ${e.clues}개, XP +${e.xp}.`, `The exit opens and the staff applaud. ${e.clues} clues, +${e.xp} XP.`) : L(`손전등이 꺼지자 운영진이 불을 켜 줬다. "다음엔 초콜릿 챙겨 와요." 단서 ${e.clues}개, XP +${e.xp}.`, `Your flashlight died and the staff turned on the lights. "Bring chocolate next time." ${e.clues} clues, +${e.xp} XP.`)));
      if (e.mate) parts.push(el("p", "sub", `${emo(e.mate)} ${nm(e.mate)}: ` + (e.out ? L('"우리 꽤 잘 맞는다. 다음 테마도 같이 하자."', '"We make a good team. Next theme together?"') : L('"무섭진 않았어. 진짜로."', '"I wasn\'t scared. Really."'))));
      frame(parts);
    }
    function open() {
      const parts = [el("h2", null, L("🗝️ 방탈출 동아리의 지하 미궁", "🗝️ The Escape Club's Basement Maze"))];
      if (S.cur) return room();
      parts.push(el("p", null, L(`동아리가 학생회관 지하에 꾸민 방 ${ROOMS_N}개짜리 미궁. 하루 한 번, 손전등 하나로 출구까지.`, `A ${ROOMS_N}-room maze the club built in the student center basement. Once a day, one flashlight, find the exit.`)));
      parts.push(el("p", "sub", L(`최고 기록 단서 ${S.best}개, 탈출 ${S.outs}/${S.runs}`, `Best ${S.best} clues, escaped ${S.outs}/${S.runs}`)));
      if (S.day === day()) { parts.push(el("p", null, L("오늘 입장은 끝났어요. 내일 새 방 배치로 와요.", "Today's entry is used. Come back tomorrow for a new layout."))); return frame(parts); }
      const fs = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 2).map(s => s.id);
      let mate = null; const box = el("div", "opts");
      if (fs.length) { parts.push(el("p", "sub", L("단짝 이상 친구 한 명을 데려가면 힌트 찬스 한 번.", "Bring a close friend for one free hint."))); for (const id of fs.slice(0, 6)) { const b = btn(`${emo(id)} ${nm(id)}`, () => { mate = mate === id ? null : id; box.querySelectorAll(".pick").forEach(x => x.classList.toggle("on", x.dataset.mate === mate)); }); b.className = "pick"; b.dataset.mate = id; box.append(b); } parts.push(box); }
      const r = el("div", "row"), go = btn(L("입장하기", "Enter"), () => { if (start(mate)) room(); }); go.id = "esc-go"; r.append(go); parts.push(r);
      frame(parts);
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.d !== HOST) return;
      const card = document.getElementById("card"), row = card?.querySelector(".row"); if (!row || card.hidden) return;
      card.querySelector("#esc-card")?.remove();
      const box = el("div", "fact"); box.id = "esc-card";
      const b = btn(L("🗝️ 방탈출 동아리 지하 미궁", "🗝️ Escape club basement maze"), () => { K.closeCard?.(); open(); }); b.id = "esc-open"; box.append(b); row.before(box);
    });
    K.escape = { start, choose, useChoco, open, cur: () => S.cur, get state() { return S; }, ROOMS };
  });
})();
