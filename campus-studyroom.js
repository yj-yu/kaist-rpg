/* campus-studyroom.js: 📐 갈마 꿈터 공부방(지어낸 곳). 월평 갈마 동네(260m)에서 화, 목 16~19시, 초등학교 4학년 하준이 수학을 봐 준다.
   - 여덟 번 만난다. 하루 한 번. 만날 때마다 하준이 기분(시무룩, 졸림, 들뜸)과 오늘 문제(분수, 시계, 곱셈, 문장제)가 나온다.
   - 다가가는 법 셋: 먼저 이야기 들어 주기, 놀이로 바꾸기, 그림으로 그려 보기. 시무룩하면 이야기, 졸리면 놀이, 들뜨면 그림이 맞다.
     맞으면 믿음 +2, 아니면 +0(하준이는 그래도 끝까지 푼다). 네 번째엔 쪽지 시험 점수, 여덟 번째엔 학교 발표회.
   - 끝나면 하준이 감사 카드(가방), 믿음이 12 넘으면 하준이가 그린 내 얼굴 그림도 붙어 있다.
   이벤트 tutorStep {n, ok, mood, topic}, tutorDone {trust}
   API: KRPG.studyRoom = {open(), teach(how), today(), state}  저장 "kaist.studyroom.v1"  끄기 ?studyroom=0, 시험 ?tutorany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]studyroom=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.studyroom.v1", ANY = /[?&]tutorany=1\b/.test(location.search), PLACE = "wolpyeong-galma", TOTAL = 8;
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const MOODS = {
    sad: [["하준이가 가방을 내려놓지도 않고 책상에 엎드려 있다.", "Hajun is slumped on the desk, backpack still on."], "talk"],
    sleepy: [["하준이가 연필을 쥔 채 꾸벅꾸벅 존다.", "Hajun is nodding off, pencil still in hand."], "game"],
    hyper: [["하준이가 의자에 가만히 못 앉아 있다. 오늘 체육 시간에 골을 넣었단다.", "Hajun can't sit still. Scored a goal in gym class today."], "draw"]
  };
  const TOPICS = {
    frac: [["분수", "Fractions"], ["피자 한 판을 넷이 나누면?", "A pizza shared four ways?"]],
    clock: [["시계 보기", "Telling time"], ["긴바늘이 9에 있으면 몇 분?", "The long hand is on 9. How many minutes?"]],
    times: [["곱셈", "Multiplication"], ["7 곱하기 8이 자꾸 헷갈린다.", "7 times 8 keeps slipping away."]],
    word: [["문장제", "Word problems"], ["사과 문제인데 글이 길어서 읽다가 지친다.", "It's an apple problem, but the text is so long Hajun gives up reading."]]
  };
  const HOWS = {
    talk: [["👂 먼저 이야기 들어 주기", "👂 Listen first"], ["\"오늘 무슨 일 있었어?\" 한참 듣고 나니 하준이가 먼저 공책을 폈다.", "\"Rough day?\" After listening a while, Hajun opened the notebook first."], ["이야기는 들었지만 하준이 눈이 자꾸 감긴다.", "You talked, but Hajun's eyes kept drooping."]],
    game: [["🎲 놀이로 바꾸기", "🎲 Turn it into a game"], ["문제마다 주사위를 굴리자 하준이 눈이 반짝 떠졌다.", "Rolling a die for each problem snapped Hajun wide awake."], ["놀이는 재밌었지만 문제는 반쯤 남았다.", "The game was fun, but half the problems were left."]],
    draw: [["✏️ 그림으로 그려 보기", "✏️ Draw it out"], ["하준이가 직접 그림을 그리며 풀었다. 남은 기운이 다 그림에 들어갔다.", "Hajun drew it all out. Every bit of leftover energy went into the drawing."], ["그림은 그렸는데 하준이 마음은 딴 데 있다.", "You drew it out, but Hajun's mind was elsewhere."]]
  };
  const BEATS = {
    4: [["하준이가 쪽지 시험지를 내밀었다.", "Hajun hands over a quiz sheet."], ["70점! 처음으로 반 평균을 넘었대요.", "70! Above the class average for the first time."], ["50점. 그래도 지난번보다 20점 올랐어요.", "50. Still twenty points up from last time."]],
    8: [["오늘은 학교 수학 발표회. 하준이가 앞에 나가 칠판에 분수를 그린다.", "Today is the school math show. Hajun goes up and draws fractions on the board."], ["떨리는 목소리로 끝까지 설명했다. 박수 소리에 하준이가 나를 찾아 손을 흔든다.", "Shaky voice, but Hajun explained it all. Hearing the applause, Hajun finds me and waves."], ["중간에 말이 막혔지만 그림을 가리키며 끝냈다. 선생님이 엄지를 들었다.", "Hajun stalled halfway, then pointed at the drawing and finished. The teacher gave a thumbs-up."]]
  };
  let S = { n: 0, trust: 0, day: -1, done: 0, log: [] };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = Object.assign(S, o); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 17, wd = () => K.clock?.calendar?.weekday ?? 2;
    const openNow = () => ANY || ((wd() === 2 || wd() === 4) && h() >= 16 && h() < 19);
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 260); };
    const pname = () => K.transit?.nameOf?.(PLACE) || PLACE;
    const today = () => { const m = mix(d() + ":tutor:" + S.n), mk = Object.keys(MOODS), tk = Object.keys(TOPICS); return { mood: mk[m % 3], topic: tk[(m >>> 4) % 4] }; };
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.tutor_card) K.bag.ITEMS.tutor_card = { ic: "💌", n: ["하준이 감사 카드", "Hajun's thank-you card"], price: 0, buff: 10, d: ["삐뚤빼뚤한 글씨로 \"선생님 고마워요\". 보면 10분 동안 XP +10%.", "\"Thank you teacher\" in wobbly letters. +10% XP for 10 min."] }; };
    setTimeout(reg, 0);

    function teach(how) {
      if (S.done || S.day === d() || !openNow() || !near() || !HOWS[how]) return null;
      const t = today(), ok = MOODS[t.mood][1] === how;
      S.n++; S.day = d(); if (ok) S.trust += 2; S.log = [...(S.log || []), { day: d(), mood: t.mood, topic: t.topic, how, ok }].slice(-8);
      const n = S.n; let fin = false;
      if (n >= TOTAL) { S.done = 1; fin = true; reg(); K.bag?.add?.("tutor_card", 1); }
      save();
      K.life?.add?.("social", 12); K.life?.add?.("energy", -12); K.clock?.advance?.(90);
      K.rpg?.addXP?.(20 + (ok ? 10 : 0) + (fin ? 60 : 0), L("공부방 수학 봉사", "Study-room math volunteering"));
      K.emit("tutorStep", { n, ok, mood: t.mood, topic: t.topic });
      if (fin) K.emit("tutorDone", { trust: S.trust });
      return { ok, n, fin, trust: S.trust, mood: t.mood, topic: t.topic };
    }

    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.done || S.day === d()) return null;
      if (!S.n && !openNow()) return null;
      const q = (K.transit?.places?.() || []).find(p => p.id === PLACE);
      return { ic: "📐", color: "#8ecae6", t: S.n ? L(`공부방 하준이 수학 ${S.n}/${TOTAL}`, `Hajun's math at the study room ${S.n}/${TOTAL}`) : L("공부방 수학 봉사 구함", "Study room needs a math volunteer"), m: L(`${pname()} 꿈터 공부방, 화목 16~19시`, `Kkumteo study room in ${pname()}, Tue/Thu 16:00-19:00`), x: q?.x, z: q?.z, place: pname(), later: !openNow() };
    });

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "studyroom"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    const say = t => el("p", "say", t);
    function open(last) {
      const parts = [el("h2", null, L("📐 꿈터 공부방", "📐 Kkumteo study room"))];
      if (S.n) parts.push(el("p", "sub", L(`하준이와 ${S.n}/${TOTAL}번, 믿음 ${S.trust}`, `Sessions with Hajun ${S.n}/${TOTAL}, trust ${S.trust}`)));
      if (last) { parts.push(last); return frame(parts); }
      if (S.done) { parts.push(el("p", null, L("하준이는 이제 혼자서도 잘 푼다. 가끔 공부방 창문에 내 이름이 적힌 그림이 붙어 있다.", "Hajun does fine alone now. Sometimes a drawing with my name on it hangs in the study-room window."))); return frame(parts); }
      if (S.day === d()) { parts.push(el("p", null, L("오늘 수업은 끝났어요. 하준이가 다음에 또 오래요.", "Today's session is done. Hajun says come back soon."))); return frame(parts); }
      if (!openNow() || !near()) { parts.push(el("p", null, L(`${pname()} 꿈터 공부방, 화요일과 목요일 16~19시에 열어요.`, `Open this at Kkumteo study room in ${pname()}, Tuesdays and Thursdays 16:00-19:00.`))); return frame(parts); }
      if (!S.n) parts.push(el("p", null, L("동네 공부방 선생님이 부탁한다. \"4학년 하준이가 수학을 무서워해요. 일주일에 두 번만 봐 줄 수 있어요?\"", "The study-room teacher asks: \"Hajun in fourth grade is scared of math. Could you help twice a week?\"")));
      const t = today();
      if (BEATS[S.n + 1]) parts.push(el("p", "sub", P(BEATS[S.n + 1][0])));
      parts.push(say(P(MOODS[t.mood][0])), el("p", "sub", L(`오늘 문제: ${P(TOPICS[t.topic][0])}. ${P(TOPICS[t.topic][1])}`, `Today: ${P(TOPICS[t.topic][0])}. ${P(TOPICS[t.topic][1])}`)));
      const keys = Object.keys(HOWS), sh = mix(d() + ":tutorshuf") % 3;
      for (let j = 0; j < 3; j++) { const k = keys[(j + sh) % 3]; const b = btn(P(HOWS[k][0]), () => {
        const r = teach(k); if (!r) return;
        const p = el("div"); p.id = "studyroom-step";
        p.append(say(P(HOWS[k][r.ok ? 1 : 2])));
        const beat = BEATS[r.n]; if (beat) p.append(say(P(beat[S.trust >= r.n ? 1 : 2])));
        if (r.fin) { p.id = "studyroom-done"; p.append(el("p", "sub", L("💌 하준이가 감사 카드를 건넸다.", "💌 Hajun hands you a thank-you card."))); if (r.trust >= 12) p.append(el("p", "sub", L("카드 뒤에 내 얼굴이 그려져 있다. 머리가 실제보다 두 배는 크다.", "My face is drawn on the back. The head is twice as big as in real life."))); }
        open(p);
      }); b.dataset.how = k; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b); }
      frame(parts);
    }
    K.studyRoom = { open, teach, today, get state() { return S; } };
  });
})();
