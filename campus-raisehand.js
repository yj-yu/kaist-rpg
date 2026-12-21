/* campus-raisehand.js: 🦷 왼손을 들면 멈춰요. 중구 대사동에 사는 서른여섯 수하(지어낸 인물)는 십 년 동안 치과에 가지 않았다. 어릴 때 붙잡혀서 이를 뽑은 기억 때문에 치과 냄새만 맡아도 숨이 가빠진다. 지금은 어금니가 욱신거려 진통제로 버틴다. 주인공과 함께하는 시내 이야기 다섯 장.
   - 버스로 중구 남쪽(junggu-south)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 진통제, 2장 구경만, 3장 신호 정하기, 4장 첫 치료, 5장 다음 예약. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 handcard(왼손 카드, 버프).
   이벤트 raiseHand {step, good, done, warm}
   API: KRPG.raiseHand = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.raisehand.v1"  끄기 ?raisehand=0, 시험 ?raisehandany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]raisehand=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.raisehand.v1", ANY = /[?&]raisehandany=1\b/.test(location.search), PLACE = "junggu-south";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["대사동 약국 앞. 수하가 진통제 상자를 뜯는다. 이번 주 세 번째 상자다. 볼이 살짝 부었다. 약사가 말한다. \"이건 치과 가셔야 해요.\" 수하가 웃는다. \"알아요. 근데 치과 앞에만 가면 숨이 안 쉬어져요. 어른이 이게 뭐예요.\"", "Outside a pharmacy in Daesa-dong. Suha tears open a box of painkillers, the third this week. One cheek is slightly swollen. The pharmacist says, \"You need a dentist for this.\" Suha laughs. \"I know. But near a dental office I can't breathe. A grown adult, and look at me.\""],
      [[["어른이어도 무서울 수 있다고 하고, 무엇이 제일 무서운지만 물어본다", "Say adults can be scared too, and just ask what scares Suha most"], 1, ["수하가 한참 생각한다. \"아픈 것보다 못 멈추는 거요. 아홉 살 때 싫다고 했는데 다들 팔을 붙잡았어요.\" 처음으로 이유가 말이 된다. 수하가 진통제 상자를 내려다본다. \"멈출 수만 있으면 갈 수 있을지도 몰라요.\"", "Suha thinks a long time. \"Not the pain. Not being able to stop it. When I was nine I said no, and everyone held my arms down.\" For the first time the reason comes out in words. Suha looks down at the painkiller box. \"If I could stop it, maybe I could go.\""]],
       [["치과 공포가 흔하고, 겁나는 사람을 천천히 봐 주는 치과도 있다고 같이 찾아본다", "Look up together how common dental fear is, and whether there are dentists who take anxious patients slowly"], 1, ["검색해 보니 성인 열에 몇은 치과가 무섭다고 한다. 대사동 골목 작은 치과 후기 하나. '무섭다고 했더니 첫날은 의자에 앉아 보기만 했어요.' 수하가 그 줄을 두 번 읽는다. \"앉아 보기만 해도 된대요?\"", "The search says a fair share of adults fear the dentist. One review of a small Daesa-dong dental office: \"I told them I was scared, and the first day I just sat in the chair.\" Suha reads that line twice. \"You can just sit in it?\""]],
       [["진통제가 듣는 동안은 괜찮으니 조금 더 버텨 보자고 한다", "Say it's fine while the painkillers work, so hold out a little longer"], 0, ["수하가 안도한다. 이 주가 지난다. 어느 새벽 볼이 주먹만 하게 붓는다. 열이 난다. 수하는 결국 응급실에 간다. 붙잡히지는 않았지만 마취와 바늘과 밝은 불빛이 한꺼번에 왔다. 그날 밤 수하는 한숨도 못 잔다.", "Suha is relieved. Two weeks pass. One dawn, the cheek swells to the size of a fist. Fever. Suha ends up in the ER. Nobody holds Suha down, but the anesthetic, the needle and the bright lights all come at once. Suha doesn't sleep a wink that night."]]]],
    [["대사동 골목 작은 치과 앞. 수하가 문 손잡이를 잡았다 놓는다. 소독약 냄새가 문틈으로 나온다. 수하 손바닥이 젖었다. \"오늘은 그냥 돌아갈까요.\"", "Outside the small dental office in a Daesa-dong alley. Suha grabs the door handle and lets go. The smell of disinfectant seeps out. Suha's palms are wet. \"Maybe I'll just go home today.\""],
      [[["오늘은 치료 말고 구경만 하러 왔다고 접수대에 먼저 말하자고 한다", "Suggest telling the front desk first that today is just for looking, not treatment"], 1, ["접수 직원이 고개를 끄덕인다. \"그런 분 계세요. 원장님 점심 끝나면 의자 구경시켜 드릴게요.\" 구 원장님이 기구를 하나씩 보여 준다. \"이건 바람, 이건 물, 이건 거울.\" 수하가 의자에 앉았다 내려온다. 이 분. 밖에 나와 수하가 말한다. \"앉았어요. 아무것도 안 했는데 앉았어요.\"", "The receptionist nods. \"We get people like that. After the doctor's lunch, I'll show you the chair.\" Dr. Gu shows the tools one by one. \"This is air, this is water, this is a mirror.\" Suha sits in the chair and gets out again. Two minutes. Outside, Suha says, \"I sat in it. Nothing happened, but I sat in it.\""]],
       [["문 앞 벤치에서 숨을 네 번 들이쉬고 여섯 번 내쉬는 걸 같이 하고, 그다음에 정하자고 한다", "On the bench by the door, breathe in for four and out for six together, then decide"], 1, ["넷에 들이쉬고 여섯에 내쉬고. 다섯 번. 수하 어깨가 내려간다. \"냄새는 아직 싫어요. 근데 숨은 쉬어져요.\" 수하가 문을 연다. 대기실 의자까지만. 오 분 앉아 있다 나온다. \"다음엔 접수까지 해 볼래요.\"", "In for four, out for six. Five times. Suha's shoulders drop. \"I still hate the smell. But I can breathe.\" Suha opens the door and goes as far as a waiting-room chair. Five minutes, then out. \"Next time I'll try checking in.\""]],
       [["여기까지 왔으니 생각할 틈 없이 바로 들어가 치료까지 받자고 등을 민다", "Since you've come this far, push Suha in to get treated right away before there's time to think"], 0, ["수하가 들어간다. 의자에 눕자마자 숨이 가빠진다. 원장님이 입을 벌려 보라는 말에 수하가 벌떡 일어난다. 손이 떨린다. \"죄송해요.\" 수하가 뛰쳐나간다. 골목 끝에서 수하가 말한다. \"아홉 살 때랑 똑같았어요.\"", "Suha goes in. The moment Suha lies back, the breathing speeds up. When the dentist asks Suha to open wide, Suha bolts upright, hands shaking. \"I'm sorry.\" Suha runs out. At the end of the alley, Suha says, \"It was exactly like when I was nine.\""]]]],
    [["두 번째 방문. 구 원장님이 묻는다. \"제일 무서운 게 뭐예요?\" 수하가 대답한다. \"못 멈추는 거요.\" 원장님이 고개를 끄덕인다. \"그럼 멈추는 방법부터 정해요.\"", "The second visit. Dr. Gu asks, \"What scares you most?\" Suha answers, \"Not being able to stop.\" The dentist nods. \"Then let's set up how to stop, first.\""],
      [[["멈춤 신호를 수하가 직접 정하게 한다. 왼손을 들면 바로 멈추기", "Let Suha choose the stop signal personally: raise the left hand and everything stops at once"], 1, ["원장님이 연습시킨다. 거울만 입에 넣고, 수하가 왼손을 든다. 거울이 바로 나온다. 다시. 바로 나온다. 세 번째에 수하가 웃는다. \"진짜 멈추네요.\" 원장님이 말한다. \"열 번 들어도 열 번 멈춰요.\" 수하가 접수대에 다음 주 예약을 한다. 스케일링만.", "The dentist runs a drill: just the mirror in Suha's mouth, and Suha raises the left hand. The mirror comes right out. Again. Right out. On the third try Suha laughs. \"It really stops.\" The dentist says, \"Raise it ten times and it stops ten times.\" Suha books next week at the front desk. Just a cleaning."]],
       ["friend", 1, ["친구가 말한다. \"나도 치과 무서워. 같이 예약하자.\" 둘이 같은 날 스케일링을 잡는다. 대기실에서 친구가 먼저 들어간다. 나오면서 엄지를 든다. \"왼손 두 번 들었는데 두 번 다 멈췄어.\" 수하가 웃으며 일어선다. \"그럼 나는 세 번 들어 볼게.\"", "Your friend says, \"I'm scared of the dentist too. Let's book together.\" They schedule cleanings for the same day. In the waiting room, your friend goes first and comes out with a thumbs-up. \"Raised my left hand twice, and it stopped both times.\" Suha stands, laughing. \"Then I'll try three.\""]],
       [["무서운 건 결국 참는 거라며, 손은 가슴 위에 얹고 끝까지 참아 보자고 한다", "Say fear is something you just endure, so keep the hands on the chest and tough it out to the end"], 0, ["수하가 손을 가슴에 얹는다. 스케일링 기계 소리가 시작되자 손이 들썩인다. 참는다. 눈물이 귀로 흐른다. 끝났다. 수하가 말한다. \"끝까지 했어요.\" 그런데 다음 예약을 잡지 않는다. \"한동안은 못 오겠어요.\"", "Suha rests both hands on the chest. When the scaler starts whining, the hands twitch. Suha endures it. Tears run into Suha's ears. It's over. Suha says, \"I made it to the end.\" But doesn't book the next visit. \"I can't come back for a while.\""]]]],
    [["어금니 신경 치료 날. 세 번에 나눠 하기로 했다. 첫날. 수하가 의자에 눕는다. 원장님이 말한다. \"마취부터 할게요. 따끔해요.\" 수하가 왼손을 반쯤 든다. 내린다. 다시 든다.", "Root canal day for the molar, split over three visits. Day one. Suha lies back. The dentist says, \"Anesthetic first. A little pinch.\" Suha half raises the left hand, lowers it, raises it again."],
      [[["원장님에게 하는 일마다 미리 말해 달라고 수하가 직접 부탁하게 한다", "Have Suha personally ask the dentist to say what's coming before each step"], 1, ["\"지금 바늘. 삼 초.\" \"이제 물.\" \"이제 갈아요. 소리 커요. 오 초.\" 수하가 왼손을 한 번 든다. 기계가 멈춘다. 수하가 숨을 쉰다. 다시 시작. 사십 분 뒤 원장님이 말한다. \"오늘 거 끝.\" 수하가 손바닥을 본다. 젖었지만 덜 젖었다.", "\"Needle now. Three seconds.\" \"Now water.\" \"Now drilling. Loud. Five seconds.\" Suha raises the left hand once. The machine stops. Suha breathes. It starts again. Forty minutes later, the dentist says, \"Today's part is done.\" Suha looks at their palms. Wet, but less."]],
       [["진정 치료 같은 다른 방법도 있는지 원장님에게 수하가 물어보게 한다", "Have Suha ask the dentist whether other options exist, like sedation"], 1, ["원장님이 설명한다. 웃음 가스 같은 가벼운 진정법도 있고, 큰 병원에 의뢰할 수도 있다고. 수하가 묻는다. \"이번엔 신호만으로 해 보고, 안 되면 그때요?\" 원장님이 차트에 적는다. '본인 선택: 신호 먼저, 진정은 대기.' 수하가 고른 게 차트에 남는다.", "The dentist explains: there's light sedation like laughing gas, or a referral to a larger hospital. Suha asks, \"Could I try with just the signal this time, and use that if it doesn't work?\" The dentist writes in the chart: \"Patient's choice: signal first, sedation on standby.\" Suha's own choice goes on the record."]],
       [["세 번 나눠 오는 게 더 괴로우니 한 번에 몰아서 끝내 달라고 하자고 한다", "Say three visits is more torture, so ask to get it all done in one go"], 0, ["원장님이 망설이다 그렇게 한다. 두 시간. 한 시간 반쯤에서 수하가 왼손을 들고 또 든다. 멈춘다. 다시. 멈춘다. 끝나긴 했다. 수하 턱이 사흘 동안 얼얼하다. 수하가 말한다. \"다신 안 가요.\" 다음 정기 검진 문자는 지운다.", "The dentist hesitates, then agrees. Two hours. Around the ninety-minute mark, Suha raises the left hand again and again. Stop. Start. Stop. It does get finished. Suha's jaw aches for three days. \"I'm never going back.\" Suha deletes the next checkup reminder."]]]],
    [["신경 치료 마지막 날. 크라운까지 끼웠다. 수하가 거울 앞에서 입을 벌린다. 볼은 다시 평평하다. 원장님이 묻는다. \"여섯 달 뒤 검진, 예약하고 가실래요?\" 수하가 접수대 앞에서 멈춘다.", "The last root canal visit; the crown is on. Suha opens wide in front of the mirror. The cheek is flat again. The dentist asks, \"Want to book a checkup for six months from now before you go?\" Suha pauses at the front desk."],
      [[["수하가 오늘 자기에게 줄 작은 상을 정하고, 그다음에 예약하게 한다", "Have Suha pick a small reward for today, then book"], 1, ["수하가 정한다. 대사동 빵집 단팥빵, 그리고 십 년 만에 딱딱한 견과류. 예약 날짜는 수하가 고른다. 여섯 달 뒤 금요일 오전. \"금요일이면 끝나고 주말이니까.\" 빵집 앞에서 수하가 호두를 왼쪽 어금니로 깨문다. \"이쪽으로 씹은 거 일 년 만이에요.\"", "Suha decides: a red-bean bun from the Daesa-dong bakery, and hard nuts for the first time in years. Suha also picks the appointment: a Friday morning six months out. \"Friday, so the weekend comes right after.\" Outside the bakery, Suha cracks a walnut with the left molar. \"First time chewing on this side in a year.\""]],
       [["원장님 허락을 받아 '왼손 신호' 안내문을 대기실에 붙이자고 수하가 제안하게 한다", "Have Suha suggest, with the dentist's okay, putting up a 'left-hand signal' notice in the waiting room"], 1, ["수하가 쓴다. '무서우면 말해 주세요. 왼손을 들면 멈춥니다. 정말로요. 열 번 들면 열 번.' 원장님이 대기실 벽에 붙인다. 그 주, 대기실에서 아이 하나가 안내문을 보고 엄마에게 묻는다. \"진짜 멈춰?\" 진료실에서 원장님 목소리. \"진짜로.\"", "Suha writes: \"Tell us if you're scared. Raise your left hand and we stop. Really. Ten times, ten stops.\" The dentist tapes it to the waiting-room wall. That week, a kid sees the notice and asks Mom, \"Does it really stop?\" From the treatment room, the dentist's voice: \"Really.\""]],
       [["이제 다 고쳤으니 아플 때 다시 오면 된다고, 예약은 안 해도 된다고 한다", "Say it's all fixed now, so just come back when something hurts; no need to book"], 0, ["수하가 예약 없이 나간다. 홀가분하다. 한 해 반 뒤 반대쪽 어금니가 욱신거린다. 수하가 약국 앞에서 진통제 상자를 뜯는다. 또 '조금만 더 버티자'가 시작된다.", "Suha leaves without booking. Feels light. A year and a half later, the molar on the other side starts to throb. Suha tears open a painkiller box outside the pharmacy. The \"just hold out a little longer\" starts all over again."]]]],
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.handcard) K.bag.ITEMS.handcard = { ic: "🦷", n: ["왼손 카드", "The left-hand card"], price: 0, buff: 10, d: ["수하가 대기실에 붙인 안내문의 작은 사본. '왼손을 들면 멈춥니다.' 들고 있으면 10분 동안 XP +10%.", "A small copy of the notice Suha posted: \"Raise your left hand and we stop.\" +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("rai:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("raisehand:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🦷 대사동 약국 앞, 수하가 이번 주 세 번째 진통제 상자를 뜯는다. 볼이 살짝 부었다. \"치과 앞에만 가면 숨이 안 쉬어져요.\"", "🦷 Outside a Daesa-dong pharmacy, Suha opens the week's third box of painkillers. One cheek is a little swollen. \"Near a dental office I can't breathe.\""));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "raisehand"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("handcard", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("왼손을 들면 멈춰요", "Raise Your Left Hand to Stop"));
      if (good) K.life?.add?.("social", 8);
      K.emit("raiseHand", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🦷", color: "#e0f2fe", t: L("왼손을 들면 멈춰요", "Raise Your Left Hand to Stop"), m: L(`${S.step + 1}/${N}장, 중구 대사동 골목 작은 치과`, `Chapter ${S.step + 1}/${N}, A small dental office in a Daesa-dong alley`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "raisehand"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🦷 왼손을 들면 멈춰요", "🦷 Raise Your Left Hand to Stop"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("대사동 골목 치과 대기실 벽에 손글씨 안내문. '무서우면 말해 주세요. 왼손을 들면 멈춥니다. 정말로요.'", "A handwritten notice on the waiting-room wall of the Daesa-dong alley dental office: \"Tell us if you're scared. Raise your left hand and we stop. Really.\""))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 중구 남쪽에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to south Jung-gu and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orra:" + S.step + a) - mix("orra:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "raisehand-done";
            p.append(el("p", null, res.gift ? L("수하가 작은 카드를 건넨다. 왼손 그림 아래 '멈춰 주세요'. \"무서운 데 갈 때 써요. 치과 아니어도.\"", "Suha hands over a small card: a drawing of a left hand above the words \"Please stop.\" \"Use it anywhere scary. Not just the dentist.\"") : L("수하가 호두 한 줌을 나눠 준다. \"왼쪽으로 씹을 수 있게 된 기념이에요. 같이 가 줘서 고마워요.\"", "Suha shares a handful of walnuts. \"To celebrate chewing on the left side again. Thanks for coming with me.\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.raiseHand = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
