/* campus-onelegbreak.js: 🦿 한 다리의 프리즈. 은행동 으능정이 거리에서 춤추던 스물여섯 살 비보이 세찬(모두 지어낸 인물)은 공사장 사고로 왼쪽 무릎 아래를 잃은 지 한 해, 의족에 익숙해졌지만 크루 연습실엔 발길을 끊었다. 크루 리더 라엘, 의지 보조기 기사 선생님, 주인공과 함께 다시 거리 배틀 무대에 서는 시내 이야기 다섯 장.
   - 버스로 대흥 은행 선화(daeheung-eunhaeng-seonhwa)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 지하 연습실 계단, 2장 의족 끝의 고무, 3장 새 기술 이름, 4장 거리 배틀, 5장 토요일 열린 연습실. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 crewpatch(세찬 크루의 어깨 패치, 버프).
   이벤트 oneLegBreak {step, good, done, warm}
   API: KRPG.oneLegBreak = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.onelegbreak.v1"  끄기 ?onelegbreak=0, 시험 ?onelegbreakany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]onelegbreak=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.onelegbreak.v1", ANY = /[?&]onelegbreakany=1\b/.test(location.search), PLACE = "daeheung-eunhaeng-seonhwa";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["은행동 골목, 지하 연습실 계단 위. 쿵쿵 울리는 음악이 올라온다. 세찬이 계단 첫 칸에 서서 내려가지 않는다. 바지 아래로 의족 끝이 보인다. \"한 해 만이야. 다들 내가 예전처럼 못 하는 걸 볼 거야.\" 아래에서 라엘이 손을 흔든다.", "An Eunhaeng-dong alley, at the top of the stairs to a basement practice room. Thumping music drifts up. Sechan stands on the first step and won't go down. Below the pant leg, the end of a prosthetic shows. \"First time in a year. Everyone will see I can't do it like before.\" From below, Rael waves."],
      [[["오늘은 춤추지 말고 계단 맨 아래 칸에 앉아 구경만 하자고 한다", "Suggest not dancing today, just sitting on the bottom step and watching"], 1, ["세찬이 맨 아래 칸에 앉는다. 막내들이 파워 무브를 하다 넘어진다. 세찬이 저도 모르게 소리친다. \"손목 먼저 짚지 마! 어깨로 받아!\" 막내가 다시 해 본다. 된다. 막내가 세찬을 본다. \"혹시 세찬 선배 맞죠? 영상으로 봤어요.\"", "Sechan sits on the bottom step. The youngest dancers fall out of power moves. Before thinking, Sechan shouts, \"Don't catch yourself on your wrist! Take it on the shoulder!\" One tries again. It works and turns to Sechan. \"You're Sechan, right? I've seen your videos.\""]],
       [["라엘에게 세찬이 무엇을 걱정하는지 먼저 귀띔해 두자고 한다", "Suggest giving Rael a heads-up first about what Sechan is worried about"], 1, ["라엘이 계단을 올라온다. 아무것도 묻지 않고 세찬 옆에 앉는다. \"우리 크루 이름 기억나? '한 박자 늦게'. 네가 지었잖아. 늦게 와도 된다는 뜻이라며.\" 세찬이 웃는다. 둘이 같이 한 칸씩 내려간다.", "Rael climbs up and, without asking anything, sits beside Sechan. \"Remember our crew name? 'One Beat Late.' You picked it. You said it meant it's fine to arrive late.\" Sechan laughs. Together they go down one step at a time."]],
       [["무리하지 말고 그냥 집에 가서 쉬자고 한다", "Say don't push it, just go home and rest"], 0, ["세찬이 계단에서 돌아선다. 음악 소리가 등 뒤에서 작아진다. 그 뒤로 크루 단체방에 세찬 이름은 '읽음' 표시로만 남는다.", "Sechan turns away from the stairs. The music fades behind. After that, Sechan shows up in the crew group chat only as a \"read\" mark."]]]],
    [["두 주 뒤. 세찬이 연습실 바닥에서 프리즈를 해 보는데, 의족 끝이 미끄러진다. 바닥이 매끈한 리놀륨이다. 세찬이 의족을 벗어 끝을 본다. 고무가 닳아 반들반들하다. \"걷는 의족이지 춤추는 의족이 아니야.\"", "Two weeks later. Sechan tries a freeze on the practice floor, and the prosthetic's tip slides. The floor is slick linoleum. Sechan takes the prosthetic off and looks at the tip, its rubber worn glassy. \"It's a walking leg, not a dancing leg.\""],
      [[["의지 보조기 기사 선생님을 찾아가 춤출 때만 끼우는 끝 고무를 같이 상의하자고 한다", "Suggest visiting the prosthetist together to discuss a rubber tip just for dancing"], 1, ["기사 선생님이 반긴다. \"춤추는 분은 처음이네요.\" 선생님이 자전거 타이어 고무를 오려 끝에 덧대 본다. 세찬이 진료실 바닥에서 한쪽으로 몸을 기울인다. 미끄러지지 않는다. 선생님이 수첩에 적는다. '세찬 씨 춤 고무, 2호.'", "The prosthetist is delighted. \"You're my first dancer.\" They cut a bike-tire rubber and fit it over the tip. Sechan leans to one side on the clinic floor. No slip. The prosthetist jots in a notebook: \"Sechan's dance rubber, version 2.\""]],
       [["의족을 벗고, 한 다리와 두 팔로 하는 동작부터 다시 짜 보자고 한다", "Suggest taking the prosthetic off and rebuilding moves from one leg and two arms"], 1, ["세찬이 의족을 옆에 둔다. 두 팔과 오른쪽 다리, 남은 왼쪽 무릎. 바닥에 닿는 점이 넷이다. 세찬이 몸을 띄운다. 균형이 예전과 다른 데에 있다. \"이거... 예전엔 못 하던 각도야.\" 라엘이 휴대폰을 든다. \"찍어. 이건 찍어야 해.\"", "Sechan sets the prosthetic aside. Two arms, the right leg, what's left of the left knee: four points on the floor. Sechan lifts off. The balance sits somewhere new. \"This is an angle I could never hit before.\" Rael raises a phone. \"Film it. This needs filming.\""]],
       [["바닥이 위험하니 프리즈는 빼고 서서 하는 동작만 하자고 한다", "Say the floor is dangerous, so drop freezes and stick to standing moves"], 0, ["세찬이 서서 춤춘다. 탑록만 한 시간. 세찬은 비보이다. 바닥이 없는 춤은 반쪽이다. 그날 세찬은 일찍 연습실을 나간다.", "Sechan dances standing. An hour of toprock only. But Sechan is a b-boy, and a dance with no floor is half a dance. Sechan leaves practice early."]]]],
    [["거리 배틀 한 주 전. 세찬이 새 동작을 완성했다. 왼쪽 무릎을 바닥에 대고 몸을 비틀어 띄우는 프리즈. 두 다리로는 나올 수 없는 모양이다. 라엘이 묻는다. \"이름 뭘로 할 거야?\" 세찬이 머뭇거린다.", "A week before the street battle. Sechan has finished a new move: a freeze that plants the left knee and twists the body into the air, a shape two legs could never make. Rael asks, \"What are you calling it?\" Sechan hesitates."],
      [[["세찬이 직접 이름을 짓게 하고, 크루가 다 같이 배워 보자고 한다", "Let Sechan name it and have the whole crew learn it"], 1, ["\"한 박자 프리즈.\" 크루 이름에서 따왔다. 막내들이 따라 해 본다. 두 다리가 있으면 오히려 어렵다. 모두 한쪽 무릎을 접고 다시 해 본다. 라엘이 바닥에 나뒹굴며 웃는다. \"이거 우리 크루만 하는 기술 되겠다.\"", "\"One Beat Freeze,\" after the crew name. The younger dancers try it. With two legs it's actually harder. Everyone folds one knee and tries again. Rael rolls on the floor laughing. \"This is going to be our crew's signature.\""]],
       ["friend", 1, ["친구가 다른 도시의 의족 댄서 영상을 찾아 보여 준다. 셋, 넷, 다섯 명. \"혼자가 아니에요.\" 세찬이 화면을 넘기다 한 사람에게 메시지를 보낸다. 다음 날 답이 온다. '고무 어디서 구했어요? 우리 그거 바꿔 써 봐요.' 세찬의 첫 외부 연락이다.", "Your friend pulls up videos of prosthetic-leg dancers in other cities: three, four, five of them. \"You're not alone.\" Sechan scrolls and messages one. A reply comes next day: \"Where'd you get that rubber? Let's swap and try each other's.\" Sechan's first contact outside the crew."]],
       [["사람들이 불쌍하게 볼 수 있으니 의족이 안 보이게 긴 바지를 입자고 한다", "Say people might look with pity, so wear long pants to hide the prosthetic"], 0, ["세찬이 긴 바지를 입고 연습한다. 바지 끝이 의족에 걸려 프리즈가 자꾸 무너진다. 세찬이 바지를 걷어붙이다 멈춘다. \"숨기려고 하니까 춤이 안 돼.\" 그날 새 동작은 한 번도 서지 않는다.", "Sechan practices in long pants. The hem catches on the prosthetic and the freeze keeps collapsing. Sechan starts rolling the leg up, then stops. \"Trying to hide it, I can't dance.\" The new move doesn't land once that day."]]]],
    [["토요일 저녁, 으능정이 거리 빛 지붕 아래 배틀. 사회자가 세찬 이름을 부른다. 관객 몇이 의족을 보고 수군거린다. 상대 크루가 먼저 화려하게 끝낸다. 세찬이 원 안으로 들어선다. 음악이 한 박자 늦게 들어온다.", "Saturday evening, a battle under the light canopy of Eunhaengjeongi street. The MC calls Sechan's name. A few in the crowd whisper at the prosthetic. The rival crew finishes first, flashy. Sechan steps into the circle. The music comes in one beat late."],
      [[["의족을 낀 채 시작해 중간에 벗고 한 박자 프리즈로 끝내자고 한다", "Suggest starting with the prosthetic on, taking it off midway and finishing with the One Beat Freeze"], 1, ["세찬이 탑록으로 시작한다. 바닥으로 내려가 의족을 빼서 원 밖 라엘에게 던진다. 라엘이 받는다. 관객이 숨을 멈춘다. 한쪽 무릎, 두 팔, 비튼 몸. 프리즈. 음악이 끝난다. 거리가 터진다. 상대 크루 리더가 먼저 박수를 친다.", "Sechan opens with toprock, drops to the floor, pulls off the prosthetic and tosses it outside the circle to Rael, who catches it. The crowd holds its breath. One knee, two arms, a twisted body. Freeze. The music ends. The street erupts. The rival crew's leader claps first."]],
       [["세찬 혼자 말고 크루 전체가 한쪽 무릎을 접고 한 박자 프리즈를 같이 하자고 한다", "Suggest the whole crew, not just Sechan, fold one knee and do the One Beat Freeze together"], 1, ["마지막 여덟 박자. 크루 일곱이 원 안으로 들어와 한쪽 무릎을 접는다. 일곱 개의 같은 프리즈. 가운데 세찬. 사진 찍는 소리가 쏟아진다. 사회자가 마이크에 대고 말한다. \"이건 처음 보는 기술이에요. 이름이 뭐죠?\" 세찬이 답한다. \"한 박자.\"", "The last eight counts. All seven crew members step into the circle and fold one knee. Seven identical freezes, Sechan in the middle. Camera shutters pour down. The MC says into the mic, \"I've never seen this move. What's it called?\" Sechan answers, \"One Beat.\""]],
       [["수군거림이 신경 쓰이니 오늘은 쉬운 동작만 하고 나오자고 한다", "Say the whispering is distracting, so just do easy moves today and get out"], 0, ["세찬이 서서 몇 동작만 하고 원을 나온다. 박수가 짧다. 상대 크루가 이긴다. 집에 가는 버스에서 세찬이 한 박자 프리즈 영상을 지운다.", "Sechan does a few standing moves and leaves the circle. Brief applause. The rival crew wins. On the bus home, Sechan deletes the One Beat Freeze video."]]]],
    [["배틀 다음 주. 연습실 문 앞에 낯선 사람 셋이 서 있다. 휠체어를 탄 열여섯 살, 한쪽 팔이 짧은 대학생, 의족을 낀 마흔 살. \"영상 봤어요. 우리도 바닥에서 춰도 돼요?\" 라엘이 세찬을 본다.", "The week after the battle, three strangers stand at the practice room door: a sixteen-year-old in a wheelchair, a college student with one shorter arm, a forty-year-old with a prosthetic leg. \"We saw the video. Can we dance on the floor too?\" Rael looks at Sechan."],
      [[["토요일 오후를 '누구나 바닥 연습'으로 열고, 세찬이 첫 선생을 맡게 하자고 한다", "Suggest opening Saturday afternoons as \"floor practice for anybody,\" with Sechan as the first teacher"], 1, ["첫 토요일. 열한 명. 세찬이 말한다. \"정답 동작은 없어요. 바닥에 닿는 점을 세요. 그게 여러분 춤이에요.\" 휠체어를 탄 아이가 바퀴 하나로 도는 기술을 만든다. 세찬이 이름을 붙이게 한다. 연습실 벽에 새 기술 이름이 하나씩 붙는다.", "First Saturday: eleven people. Sechan says, \"There's no right move. Count the points touching the floor. That's your dance.\" The kid in the wheelchair invents a spin on one wheel. Sechan has them name it. One by one, new move names go up on the practice room wall."]],
       [["기사 선생님과 함께 '춤 고무' 만드는 법을 다른 의족 사용자들과 나누자고 한다", "Suggest sharing how to make the \"dance rubber\" with other prosthetic users, together with the prosthetist"], 1, ["진료실 한쪽에 자전거 타이어 고무 상자가 놓인다. 선생님이 그린 설명서가 붙는다. '춤 고무 만들기. 세찬 씨 2호 기준.' 한 달 뒤 다른 도시에서 사진이 온다. 고무를 덧댄 의족으로 프리즈를 한 사람. 사진 밑에 '3호.'", "A box of bike-tire rubber goes in a corner of the clinic, with a guide the prosthetist drew: \"Making dance rubber, based on Sechan's version 2.\" A month later a photo arrives from another city: someone freezing on a rubber-tipped prosthetic. Underneath: \"Version 3.\""]],
       [["연습실은 크루 실력 올리는 곳이니 외부 사람은 받지 말자고 한다", "Say the practice room is for leveling up the crew, so don't take outsiders"], 0, ["라엘이 고개를 끄덕인다. 셋이 돌아간다. 휠체어 바퀴 소리가 계단 위에서 멈췄다가 멀어진다. 세찬이 그날 연습을 일찍 끝낸다. 계단 첫 칸에 서 있던 자기 모습이 떠오른다.", "Rael nods. The three leave. The sound of wheelchair wheels pauses at the top of the stairs, then fades. Sechan ends practice early that day, remembering standing on that first step."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.crewpatch) K.bag.ITEMS.crewpatch = { ic: "🦿", n: ["세찬 크루의 어깨 패치", "Sechan's crew patch"], price: 0, buff: 10, d: ["\"한 박자 늦게\"라고 수놓은 크루 패치. 늦게 와도 된다는 뜻. 들고 있으면 10분 동안 XP +10%.", "A crew patch embroidered \"One Beat Late,\" meaning it's fine to arrive late. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("one:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("onelegbreak:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🦿 은행동 골목, 지하 연습실 계단 위. 세찬이 첫 칸에 서서 내려가지 않는다. \"한 해 만이야.\"", "🦿 An Eunhaeng-dong alley, top of the stairs to a basement practice room. Sechan stands on the first step and won't go down. \"First time in a year.\""));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "onelegbreak"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("crewpatch", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("한 다리의 프리즈", "The One-Leg Freeze"));
      if (good) K.life?.add?.("social", 8);
      K.emit("oneLegBreak", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🦿", color: "#c4b5fd", t: L("한 다리의 프리즈", "The One-Leg Freeze"), m: L(`${S.step + 1}/${N}장, 은행동 골목 지하 연습실`, `Chapter ${S.step + 1}/${N}, A basement practice room in an Eunhaeng-dong alley`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "onelegbreak"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🦿 한 다리의 프리즈", "🦿 The One-Leg Freeze"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("은행동 지하 연습실 토요일 오후엔 \"누구나 바닥 연습\". 벽에 새 기술 이름들이 붙어 있다.", "Saturday afternoons the Eunhaeng-dong basement practice room holds \"floor practice for anybody.\" New move names line the wall."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 대흥 은행 선화에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Daeheung-Eunhaeng-Seonhwa and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("oron:" + S.step + a) - mix("oron:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "onelegbreak-done";
            p.append(el("p", null, res.gift ? L("세찬이 크루 패치 하나를 건넨다. \"한 박자 늦게. 늦게 와도 된다는 뜻이야.\"", "Sechan hands you a crew patch. \"One Beat Late. It means it's fine to arrive late.\"") : L("라엘이 자전거 타이어 고무 한 조각을 건넨다. \"세찬 춤 고무 2호 남은 거. 기념으로.\"", "Rael hands you a scrap of bike-tire rubber. \"Leftover from Sechan's dance rubber version 2. A souvenir.\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.oneLegBreak = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
