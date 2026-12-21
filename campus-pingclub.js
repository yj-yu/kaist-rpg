/* campus-pingclub.js: 🏓 송촌 탁구 할머니. 송촌동 주민센터 지하 어르신 탁구 동호회 회장 옥순 할머니(지어낸 인물)와 구 대회 복식에 나가는 시내 이야기 다섯 장.
   - 버스로 대덕 송촌(daedeok-songchon)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 한 판, 2장 백핸드, 3장 대회 짝, 4장 작전, 5장 대회 마지막 세트.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 club_ball(동호회 사인 공, 버프).
   이벤트 pingClub {step, good, done, warm}
   API: KRPG.pingClub = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.pingclub.v1"  끄기 ?pingclub=0, 시험 ?pingclubany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]pingclub=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.pingclub.v1", ANY = /[?&]pingclubany=1\b/.test(location.search), PLACE = "daedeok-songchon";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["송촌동 주민센터 지하에서 똑딱똑딱 소리가 난다. 내려가 보니 어르신 탁구 동호회. 한 자리가 비어 짝이 안 맞는다. 단발머리 할머니가 라켓을 내민다. \"학생, 한 판만 받아 줄래?\"", "Tok-tok sounds from the basement of the Songchon community center. A seniors' table tennis club, one player short. A grandma with a bob holds out a paddle. \"Young one, play a game with me?\""],
      [[["\"살살 해 주세요.\"", "\"Go easy on me.\""], 1, ["\"살살은 없어.\" 첫 서브가 번개처럼 꽂힌다. 동호회 회장 옥순 할머니, 이 동네 탁구 삼십 년째라고 한다.", "\"No such thing.\" Their first serve is lightning. Oksun, the club president, thirty years of table tennis in this neighborhood."]],
       [["\"저 탁구 좀 쳐요.\"", "\"I play a bit.\""], 1, ["삼 분 뒤, 0 대 5. 옥순 할머니가 웃는다. \"좀 치는구먼, 좀.\"", "Three minutes later, 0 to 5. Oksun grins. \"A bit, indeed.\""]],
       [["\"바빠서요.\" 하고 올라간다", "\"Busy, sorry,\" and go back up"], 0, ["뒤에서 똑딱 소리가 다시 이어진다.", "The tok-tok resumes behind you."]]]],
    [["옥순 할머니가 내 라켓 쥔 손을 본다. \"손목에 힘이 너무 들어갔어. 백핸드 하나만 제대로 배워 가.\"", "Oksun looks at your grip. \"Too much wrist. Learn one proper backhand before you go.\""],
      [[["시키는 대로 백 번 따라 친다", "Repeat it a hundred times as told"], 1, ["\"아흔일곱, 아흔여덟…\" 할머니가 세어 준다. 마지막 공이 반듯하게 넘어간다.", "\"Ninety-seven, ninety-eight…\" Oksun counts. The last ball goes over clean."]],
       [["유튜브에서 본 화려한 기술을 해 본다", "Try a flashy move from a video"], 0, ["공이 천장을 맞고 할아버지 한 분 뒤통수에 떨어진다. 다들 웃는다. 할머니가 고개를 젓는다.", "The ball hits the ceiling and bonks a grandpa's head. Everyone laughs. Oksun shakes their head."]],
       [["\"할머니는 어떻게 배우셨어요?\"", "\"How did you learn?\""], 1, ["\"애들 다 키우고 쉰 살에. 늦은 게 어딨어.\" 할머니가 공을 하나 더 던져 준다.", "\"At fifty, after the kids were grown. There's no such thing as late.\" Oksun tosses you another ball."]]]],
    [["동호회 단톡방에 공지가 떴다. 다음 달 구 대회 복식. 그런데 옥순 할머니 짝꿍 할아버지가 무릎이 아파 못 나온다. 다들 나를 본다.", "A notice in the club chat: district doubles tournament next month. But Oksun's partner hurt a knee. Everyone looks at you."],
      [[["\"제가 짝 할게요!\"", "\"I'll be your partner!\""], 1, ["\"학생 나이 제한 없지?\" 회장님이 대회 요강을 뒤적인다. \"없네! 등록한다.\"", "\"No age limit for students?\" Oksun flips through the rules. \"None! Signing you up.\""]],
       [["\"할아버지 무릎 낫길 기다려 봐요.\"", "\"Maybe wait for that knee to heal?\""], 0, ["\"대회는 안 기다려 줘.\" 할머니가 잠깐 아쉬운 얼굴을 한다.", "\"The tournament won't wait.\" Oksun looks briefly disappointed."]],
       [["할아버지 병문안을 먼저 간다", "Visit the grandpa first"], 1, ["할아버지가 귤을 쥐여 준다. \"옥순이 백핸드 쪽이 약해. 그쪽은 네가 막아.\" 비밀 작전을 받았다.", "The grandpa presses a tangerine into your hand. \"Oksun's weak on the backhand side. You cover that.\" Secret orders received."]]]],
    [["대회 전 마지막 연습. 할머니가 묻는다. \"작전 짜자. 우리 어떻게 칠까?\"", "Last practice before the tournament. \"Let's plan,\" Oksun says. \"How do we play?\""],
      [[["할머니가 공격, 나는 받아 넘기기", "You attack, I keep it in play"], 1, ["\"그래, 젊은 사람이 버텨 주면 내가 끝낸다.\" 손바닥을 마주친다.", "\"Right. You hold, I finish.\" A high five."]],
       [["둘 다 무조건 세게", "Both of us hit hard, always"], 0, ["연습 경기에서 공이 자꾸 탁구대를 넘어 날아간다. \"힘으로 하는 거 아니라니까.\"", "In practice, balls keep flying off the table. \"It's not about power, I told you.\""]],
       [["백핸드 쪽은 내가 막겠다고 한다", "Say you'll cover their backhand side"], 1, ["할머니가 눈을 가늘게 뜬다. \"짝꿍이 그랬지?\" 그러고는 웃는다. \"좋아.\"", "Oksun narrows their eyes. \"Did my partner tell you that?\" Then laughs. \"Fine.\""]]]],
    [["구 대회 날, 체육관. 마지막 세트 10 대 10. 할머니가 서브를 넣기 전에 나를 돌아본다.", "Tournament day, the gym. Final set, 10 to 10. Before serving, Oksun looks back at you."],
      [[["고개를 끄덕이고 자세를 낮춘다", "Nod and get low"], 1, ["랠리 열두 번. 할머니의 스매시가 꽂힌다. 동호회 응원석이 일어난다.", "Twelve-shot rally. Oksun's smash lands. The club's cheering section jumps up."]],
       [["\"할머니 마음대로 하세요!\"", "\"Do whatever you like!\""], 1, ["할머니가 짧게 웃고 서브를 넣는다. 공이 네트를 스치고 넘어간다. 행운의 득점.", "Oksun laughs and serves. The ball clips the net and drops over. A lucky point."]],
       [["떨려서 라켓을 바꿔 달라고 한다", "Nervously ask to switch paddles"], 0, ["시간이 흘러 흐름이 끊긴다. 결국 한 점 차로 진다. 할머니가 어깨를 두드린다. \"내년에 또 하자.\"", "The delay breaks the rhythm. You lose by a point. Oksun pats your shoulder. \"Next year, again.\""]]]]
  ];
  const N = STEPS.length;
  let S = { step: 0, warm: 0, day: -1, ready: false, done: 0, friend: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0;
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.club_ball) K.bag.ITEMS.club_ball = { ic: "🏓", n: ["동호회 사인 공", "Club-signed ball"], price: 0, buff: 10, d: ["송촌 어르신 탁구 동호회 회원들이 이름을 써 준 탁구공. 들고 있으면 10분 동안 XP +10%.", "A ping-pong ball signed by the Songchon seniors' club. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("tw:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("ping:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🏓 송촌동 주민센터 지하에서 똑딱똑딱 탁구 소리가 난다.", "🏓 Tok-tok, table tennis echoes from the Songchon community center basement."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "pingclub"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("club_ball", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("송촌 탁구 할머니", "The Songchon table tennis grandma"));
      if (good) K.life?.add?.("social", 8);
      K.emit("pingClub", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🏓", color: "#d0704f", t: L("송촌 탁구 할머니", "The Songchon table tennis grandma"), m: L(`${S.step + 1}/${N}장, 대덕 송촌`, `Chapter ${S.step + 1}/${N}, Songchon`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "pingclub"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🏓 송촌 탁구 할머니", "🏓 The Songchon table tennis grandma"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("송촌동을 지날 때면 주민센터 지하에서 똑딱 소리와 옥순 할머니 웃음소리가 들린다.", "Passing Songchon, you hear tok-tok and Oksun's laugh from the community center basement."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 대덕 송촌에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Songchon and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("pcO:" + S.step + a) - mix("pcO:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "pingclub-done";
            p.append(el("p", null, res.gift ? L("동호회 회원들이 탁구공 하나에 돌아가며 이름을 써서 건넨다. 옥순 할머니가 맨 마지막에 크게 쓴다. \"짝꿍\".", "The club members pass a ball around, each signing it. Oksun writes last, in big letters: \"Partner.\"") : L("할머니가 라켓을 흔든다. \"수요일 저녁마다 여기 있어.\"", "Oksun waves their paddle. \"I'm here every Wednesday evening.\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.pingClub = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
