/* campus-guiderun.js: 🌬️ 끈 하나의 달리기. 서른여덟에 시력을 거의 잃은 명재(지어낸 인물, 마흔다섯)가 송촌 체육공원 트랙을 혼자 걷기만 하다가 다시 달리고 싶다고 말하자, 동네 러닝 크루 대장 가람(지어낸 인물)과 주인공이 끈 하나로 같이 달리는 가이드 러너가 되어 십 킬로미터 대회까지 가는 시내 이야기 다섯 장.
   - 버스로 대덕, 송촌(daedeok-songchon)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 트랙 가장자리, 2장 끈 고리, 3장 말로 그리는 길, 4장 비 오는 날, 5장 십 킬로미터. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 tether_loop(가이드 러닝 끈 고리, 버프).
   이벤트 guideRun {step, good, done, warm}
   API: KRPG.guideRun = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.guiderun.v1"  끄기 ?guiderun=0, 시험 ?guiderunany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]guiderun=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.guiderun.v1", ANY = /[?&]guiderunany=1\b/.test(location.search), PLACE = "daedeok-songchon";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["새벽 여섯 시, 송촌 체육공원 트랙. 흰 지팡이를 든 명재가 바깥 줄을 따라 천천히 걷는다. 러닝 크루가 옆을 지나가자 명재가 멈춰 그 발소리를 듣는다. \"예전엔 저도 저렇게 뛰었어요. 눈이 나빠지고 나서는 걷기만 해요.\" 크루 대장 가람이 돌아본다.", "Six a.m. on the Songchon sports park track. Myeongjae, holding a white cane, walks slowly along the outer line. When a running crew passes, Myeongjae stops and listens to their footsteps. \"I used to run like that. Since my eyes went, I only walk.\" Crew leader Garam looks back."],
      [[["다시 달리고 싶은지 명재에게 직접 묻고, 원하면 가람과 같이 방법을 찾아보자고 한다", "Ask Myeongjae directly whether they want to run again, and if so, offer to figure out how with Garam"], 1, ["명재가 한참 대답이 없다. 그러다 웃는다. \"묻는 사람은 처음이네요. 다들 조심하라고만 해서.\" 가람이 다가온다. \"가이드 러너라고, 끈 하나로 같이 뛰는 방법이 있어요. 저도 해 본 적은 없지만.\" 명재가 지팡이를 접는다.", "Myeongjae is quiet for a long time, then smiles. \"You're the first to ask. Everyone just tells me to be careful.\" Garam comes over. \"There's something called guide running. You run together holding one tether. I've never done it, though.\" Myeongjae folds up the cane."]],
       [["가람에게 크루 이름으로 가이드 러닝을 배워 보자고 제안한다", "Suggest to Garam that the crew learn guide running together"], 1, ["가람이 휴대폰으로 장애인 체육회 가이드 러너 교육 일정을 찾는다. 다음 달 토요일. \"크루에서 셋은 가겠죠.\" 명재가 그 말을 듣고 묻는다. \"저 때문에 다들 배우는 거예요?\" 가람이 대답한다. \"같이 뛰고 싶어서요.\"", "Garam looks up a guide runner training session from the disability sports association: a Saturday next month. \"Three of us from the crew will go.\" Myeongjae hears and asks, \"You're all learning because of me?\" Garam answers, \"Because we want to run with you.\""]],
       [["넘어지면 큰일이니 트랙 걷기가 낫다고 한다", "Say falling would be serious, so track walking is better"], 0, ["명재가 고개를 끄덕인다. \"그렇죠, 다들 그래요.\" 지팡이를 다시 편다. 크루 발소리가 멀어진다. 명재는 트랙 바깥 줄을 따라 걷는다. 혼자.", "Myeongjae nods. \"Right. Everyone says that.\" The cane unfolds again. The crew's footsteps fade. Myeongjae walks the outer line. Alone."]]]],
    [["첫 연습 날. 가람이 짧은 끈 고리를 꺼낸다. 명재가 한쪽, 가람이 한쪽. 걸음을 떼자마자 끈이 팽팽해지고 둘이 엇박자로 비틀거린다. 가람이 끈을 당기자 명재가 휘청한다. \"끌려가는 느낌이에요.\"", "First practice. Garam takes out a short tether loop: Myeongjae on one end, Garam on the other. The moment they start, the tether goes taut and they stumble out of step. Garam pulls, and Myeongjae lurches. \"It feels like I'm being dragged.\""],
      [[["끈은 당기는 게 아니라 느슨하게 쥐고, 가람이 명재 팔 흔드는 박자에 맞추자고 한다", "Suggest holding the tether loosely rather than pulling, with Garam matching Myeongjae's arm swing"], 1, ["가람이 명재 팔 흔드는 박자를 따라 한다. 왼팔과 오른팔이 거울처럼 움직인다. 끈이 출렁이며 느슨해진다. 백 미터, 이백 미터. 명재가 웃음을 터뜨린다. \"이제 같이 뛰는 것 같아요.\"", "Garam mirrors Myeongjae's arm swing, left and right arms moving like reflections. The tether slackens and sways. A hundred meters, two hundred. Myeongjae bursts out laughing. \"Now it feels like we're running together.\""]],
       [["명재에게 끈 길이와 쥐는 방법을 직접 골라 보게 한다", "Let Myeongjae choose the tether length and grip themself"], 1, ["끈을 세 가지 길이로 묶어 본다. 명재가 가장 짧은 걸 고른다. \"가람 씨 팔꿈치가 느껴지는 게 좋아요.\" 쥐는 손도 바꾼다. 가람은 명재 오른쪽, 반걸음 뒤. 명재가 말한다. \"내가 정한 거라 덜 무서워요.\"", "You tie the tether at three lengths. Myeongjae picks the shortest. \"I like being able to feel Garam's elbow.\" They switch hands too: Garam on Myeongjae's right, half a step behind. Myeongjae says, \"Less scary because I chose it.\""]],
       [["처음이니 가람이 앞에서 확실하게 끌어 주자고 한다", "Say since it's the first time, Garam should lead firmly from the front"], 0, ["가람이 앞장서 끈을 당긴다. 명재가 발을 헛디뎌 무릎을 짚는다. 둘이 한참 트랙에 앉아 있다. 명재가 말한다. \"오늘은 여기까지 해요.\"", "Garam goes ahead pulling the tether. Myeongjae misses a step and lands on a knee. The two sit on the track for a long while. Myeongjae says, \"Let's stop here for today.\""]]]],
    [["트랙에서 공원 산책로로 나간다. 오르막, 내리막, 굽은 길, 나무뿌리. 명재가 속도를 줄인다. \"트랙은 몸이 기억하는데, 여긴 하나도 모르겠어요.\" 가람이 앞을 보며 입을 다문다. 무슨 말을 해야 할지 모르는 얼굴이다.", "Off the track onto the park trail: uphill, downhill, bends, tree roots. Myeongjae slows. \"My body remembers the track, but here I don't know anything.\" Garam looks ahead, silent, unsure what to say."],
      [[["길 바뀌기 몇 걸음 전에 짧게 알려 주는 말을 둘이 정하자고 한다. '세 걸음 뒤 오르막', '왼쪽 굽음'처럼", "Suggest agreeing on short cues a few steps before changes, like \"Uphill in three\" or \"Bending left\""], 1, ["가람이 말한다. \"세 걸음 뒤 오르막.\" 명재가 보폭을 줄인다. \"뿌리, 오른발 높게.\" 명재가 발을 든다. 한 바퀴 돌고 나서 명재가 말한다. \"이제 길이 머릿속에 그려져요. 가람 씨 목소리로.\"", "Garam says, \"Uphill in three.\" Myeongjae shortens the stride. \"Root, right foot high.\" Myeongjae lifts. After one loop, Myeongjae says, \"Now I can picture the path. In Garam's voice.\""]],
       ["friend", 1, ["친구가 학교 육상 동아리 둘을 데려온다. 한 사람이 눈을 가리고 가람과 끈을 잡아 본다. 몇 걸음 만에 멈춘다. \"이거 생각보다 훨씬 무섭네요.\" 그 뒤로 동아리 사람들이 신호를 더 짧고 빠르게 고친다. 명재가 웃는다. \"이제 내 마음 알겠죠?\"", "Your friend brings two people from the campus track club. One blindfolds and takes the tether with Garam, and stops after a few steps. \"This is way scarier than I thought.\" After that, the club members trim the cues shorter and faster. Myeongjae laughs. \"Now you know how I feel?\""]],
       [["산책로는 위험하니 트랙만 돌자고 한다", "Say the trail's dangerous, so just do laps on the track"], 0, ["트랙만 돈 지 삼 주. 명재가 말한다. \"대회는 트랙에서 안 하잖아요.\" 가람이 대답을 못 한다. 대회 신청 마감 날이 지나간다.", "Three weeks of track-only laps. Myeongjae says, \"Races don't happen on tracks.\" Garam has no answer. The registration deadline passes."]]]],
    [["대회 한 달 전, 연습 날 아침에 비가 온다. 트랙이 미끄럽다. 가람이 문자를 보낸다. '오늘 쉴까요?' 명재가 답한다. '대회 날 비 오면요?'", "A month before the race, rain on practice morning. The track is slick. Garam texts: \"Skip today?\" Myeongjae replies: \"What if it rains on race day?\""],
      [[["속도를 낮추고 신호를 더 일찍 주는 '비 오는 날 약속'을 정해 짧게라도 뛰자고 한다", "Suggest a \"rainy day agreement\": slower pace, earlier cues, and run at least a short distance"], 1, ["둘이 우비를 입고 트랙에 선다. 가람이 신호를 다섯 걸음 전에 준다. \"웅덩이, 왼쪽으로 반 걸음.\" 명재가 비켜 간다. 삼 킬로미터. 물에 젖은 끈이 무겁다. 명재가 숨을 고르며 말한다. \"이제 비 와도 괜찮겠어요.\"", "The two stand on the track in raincoats. Garam gives cues five steps early. \"Puddle, half a step left.\" Myeongjae steps around it. Three kilometers. The wet tether is heavy. Myeongjae catches their breath. \"Now rain's fine too.\""]],
       [["대회 날 가람이 못 나올 때를 대비해 크루에서 두 번째 가이드를 같이 훈련하자고 한다", "Suggest training a second guide from the crew in case Garam can't make race day"], 1, ["크루의 은호가 손을 든다. 가람이 신호 말을 적은 종이를 은호에게 건넨다. 은호 목소리는 가람보다 낮다. 명재가 몇 바퀴 만에 익숙해진다. \"목소리가 둘이면 든든하네요.\" 대회 이 주 전, 가람이 감기에 걸린다. 은호가 대신 뛴다.", "Eunho from the crew raises a hand. Garam gives Eunho a sheet of the cue words. Eunho's voice is lower than Garam's; Myeongjae adjusts in a few laps. \"Two voices feels sturdy.\" Two weeks before the race, Garam catches a cold. Eunho runs instead."]],
       [["비 오는 날은 다 쉬기로 정한다", "Decide to skip every rainy day"], 0, ["그해 가을엔 비가 잦다. 연습이 세 번 빠진다. 대회 날 아침, 하늘이 흐리다. 명재가 끈을 쥔 손에 힘을 준다.", "That fall it rains a lot. Three practices are skipped. On race morning the sky is gray. Myeongjae grips the tether tight."]]]],
    [["십 킬로미터 대회 날. 출발선에 천 명. 명재 가슴 번호 옆에 '가이드 러너 동반' 표시. 가람이 끈을 건넨다. 총소리. 사람들이 한꺼번에 밀려나간다. 명재 어깨가 굳는다. 첫 일 킬로미터에서 누군가 끈 사이로 끼어든다.", "Race day, 10 kilometers. A thousand people at the start. Next to Myeongjae's bib: \"With guide runner.\" Garam hands over the tether. The gun. Everyone surges at once. Myeongjae's shoulders tense. In the first kilometer, someone cuts between them through the tether."],
      [[["가람이 \"가이드 러너 지나갑니다\" 하고 크게 알리게 하고, 명재에게 \"잠깐 멈춤, 그대로\" 신호를 주게 한다", "Have Garam call out \"Guide runner coming through\" and give Myeongjae the \"brief stop, hold\" cue"], 1, ["끼어든 사람이 놀라 비켜선다. \"아, 죄송해요!\" 그 뒤로 주변 사람들이 둘 옆을 비워 준다. 칠 킬로미터 지점, 응원하던 크루가 명재 이름을 부른다. 명재가 손을 번쩍 든다. 결승선, 한 시간 이 분. 명재가 끈을 놓지 않은 채 주저앉아 웃는다.", "The runner who cut in jumps aside. \"Oh, sorry!\" After that, people around them leave space. At 7 km, the crew cheering by the road shouts Myeongjae's name. Myeongjae throws up a hand. The finish: one hour two minutes. Myeongjae sits down laughing, still holding the tether."]],
       [["결승선 앞에서 가람이 반 걸음 물러나 명재가 먼저 들어가게 한다", "Before the finish, have Garam drop half a step back so Myeongjae crosses first"], 1, ["\"결승선 열 걸음.\" 가람이 끈을 길게 늘인다. 명재가 혼자 앞서 결승선을 밟는다. 뒤에서 가람이 따라 들어온다. 기록 판엔 명재 이름이 먼저. 명재가 메달을 만지며 묻는다. \"가람 씨 것도 있어요?\" 가람 목에도 메달이 걸린다.", "\"Finish in ten steps.\" Garam lets the tether out long. Myeongjae crosses the line first, alone, with Garam right behind. Myeongjae's name is first on the results board. Touching the medal, Myeongjae asks, \"Do you have one too?\" A medal goes around Garam's neck as well."]],
       [["사람이 많으니 끈을 짧게 잡고 무조건 빨리 빠져나가자고 한다", "Say it's crowded, so grip the tether short and push through fast no matter what"], 0, ["가람이 사람들 사이를 비집으며 끈을 당긴다. 명재가 두 번 다른 사람과 부딪힌다. 오 킬로미터에서 명재가 멈춘다. \"오늘은 걸을게요.\" 남은 오 킬로미터를 둘이 걷는다.", "Garam squeezes through the crowd, pulling the tether. Myeongjae bumps into people twice. At 5 km, Myeongjae stops. \"I'll walk today.\" The two walk the last five kilometers."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.tether_loop) K.bag.ITEMS.tether_loop = { ic: "🌬️", n: ["가이드 러닝 끈 고리", "A guide-running tether"], price: 0, buff: 10, d: ["명재와 가람이 십 킬로미터를 같이 뛴 끈과 같은 길이로 묶은 고리. 들고 있으면 10분 동안 XP +10%.", "A loop tied to the same length as the tether Myeongjae and Garam ran 10 km with. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("gui:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("guiderun:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🌬️ 송촌 체육공원 트랙, 흰 지팡이를 든 명재가 러닝 크루 발소리에 걸음을 멈춘다.", "🌬️ On the Songchon sports park track, Myeongjae, holding a white cane, stops at the sound of a running crew."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "guiderun"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("tether_loop", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("끈 하나의 달리기", "Running on One Tether"));
      if (good) K.life?.add?.("social", 8);
      K.emit("guideRun", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🌬️", color: "#a5f3fc", t: L("끈 하나의 달리기", "Running on One Tether"), m: L(`${S.step + 1}/${N}장, 송촌 체육공원 트랙`, `Chapter ${S.step + 1}/${N}, The Songchon sports park track`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "guiderun"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🌬️ 끈 하나의 달리기", "🌬️ Running on One Tether"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("송촌 체육공원 트랙 펜스에 끈 고리 셋이 걸려 있다. 아래 종이에 \"가이드 러너 연습, 토요일 여섯 시\".", "Three tether loops hang on the Songchon track fence. A sign below: \"Guide runner practice, Saturdays at six.\""))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 대덕, 송촌에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Daedeok or Songchon and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orgu:" + S.step + a) - mix("orgu:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "guiderun-done";
            p.append(el("p", null, res.gift ? L("명재가 끈 고리 하나를 건넨다. \"가람 씨가 하나 더 묶었어요. 언젠가 누가 같이 뛰자고 하면 이거 들고 가요.\"", "Myeongjae hands over a tether loop. \"Garam tied a spare. Someday, if someone asks you to run with them, bring this.\"") : L("가람이 트랙을 가리킨다. \"토요일 여섯 시! 신호 말은 짧게!\"", "Garam points at the track. \"Saturday at six! Keep the cues short!\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.guideRun = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
