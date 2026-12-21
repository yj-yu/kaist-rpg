/* campus-swingdad.js: 🍼 그네 옆의 아빠. 신성동 연구단지 아파트 놀이터에서 육아휴직 석 달째인 연구원 아빠 동백은 하루에 어른과 나누는 말이 "안녕하세요" 하나뿐이다. 돌 지난 이슬, 벤치의 윤지 엄마(모두 지어낸 인물)와 주인공이 놀이터에 어른 이웃을 만드는 시내 이야기 다섯 장.
   - 버스로 도룡 신성(doryong-sinseong)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 오전 열 시 그네, 2장 단체방 이름, 3장 잠 못 자는 아빠, 4장 이슬의 첫걸음, 5장 평일 산책. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 puree_card(동백의 이유식 쪽지, 버프).
   이벤트 swingDad {step, good, done, warm}
   API: KRPG.swingDad = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.swingdad.v1"  끄기 ?swingdad=0, 시험 ?swingdadany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]swingdad=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.swingdad.v1", ANY = /[?&]swingdadany=1\b/.test(location.search), PLACE = "doryong-sinseong";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["신성동 연구단지 아파트 놀이터, 평일 오전 열 시. 그네 옆에서 동백이 돌 지난 이슬의 그네를 민다. 벤치에는 부모 넷이 모여 이야기 중이다. 동백이 주인공을 알아본다. 학교 실험실 출신 선배다. \"육아휴직 석 달째야. 하루에 어른이랑 하는 말이 '안녕하세요' 하나야. 이슬이는 '어부바'랑 '물'까지 하는데.\"", "A research-complex apartment playground in Sinseong-dong, 10 a.m. on a weekday. By the swings, Dongbaek pushes one-year-old Iseul. On the bench, four parents chat in a cluster. Dongbaek recognizes you: an alum of your lab. \"Three months into parental leave. The only thing I say to an adult all day is 'hello.' Iseul can say 'piggyback' and 'water,' at least.\""],
      [[["그네 옆에 서서 동백의 하루를 처음부터 끝까지 들어 준다", "Stand by the swings and hear Dongbaek's day from start to finish"], 1, ["여섯 시 기상, 이유식, 낮잠 두 번, 놀이터, 빨래, 다시 이유식. 동백이 말하다 웃는다. \"실험 일지보다 길다.\" 이슬이 그네에서 \"물!\" 한다. 동백이 물병을 내밀며 말한다. \"말 들어 줘서 고마워. 목이 좀 풀린다.\"", "Up at six, baby food, two naps, playground, laundry, baby food again. Dongbaek laughs partway through. \"Longer than a lab notebook.\" Iseul shouts \"Water!\" from the swing. Handing over the bottle, Dongbaek says, \"Thanks for listening. My throat feels like it's working again.\""]],
       [["벤치에 같이 가서 이유식 묻는 걸로 말을 걸어 보자고 한다", "Suggest going to the bench together and starting with a question about baby food"], 1, ["동백이 머뭇거리다 묻는다. \"혹시 당근 이유식 몇 분 찌세요?\" 벤치의 윤지 엄마가 눈을 동그랗게 뜬다. \"십오 분이요. 근데 우리 애는 당근 안 먹어요.\" \"이슬이도요!\" 다섯이 같이 웃는다. 윤지 엄마가 자리를 좁혀 준다.", "Dongbaek hesitates, then asks, \"How long do you steam carrots for baby food?\" Yunji's mom on the bench blinks. \"Fifteen minutes. But my kid won't eat carrots.\" \"Neither will Iseul!\" All five laugh. Yunji's mom scoots over to make room."]],
       [["아빠가 육아휴직이면 쉬엄쉬엄 하니 편하겠다고 농담한다", "Joke that being a dad on parental leave must be pretty relaxing"], 0, ["동백이 웃는다. 입만. \"그렇지, 뭐.\" 그네를 밀다가 이슬을 안고 일어선다. \"낮잠 시간이라.\" 벤치 쪽은 끝내 보지 않는다.", "Dongbaek laughs, with the mouth only. \"Sure, I guess.\" Stops the swing, picks up Iseul and stands. \"Nap time.\" Never once glances toward the bench."]]]],
    [["다음 주. 윤지 엄마가 동백에게 휴대폰을 내민다. \"단체방 들어오실래요? 장난감 나눔이랑 소아과 정보 올라와요.\" 화면에 단체방 이름. '신성 놀이터 엄마들'. 동백이 손가락을 멈춘다. 윤지 엄마도 그제야 이름을 본다. \"아.\"", "The next week, Yunji's mom holds out a phone to Dongbaek. \"Want to join our group chat? Toy swaps, pediatric clinic info.\" The chat's name on screen: \"Sinseong Playground Moms.\" Dongbaek's finger stops. Only then does Yunji's mom notice the name too. \"Oh.\""],
      [[["윤지 엄마에게 단체방 이름을 '신성 놀이터 부모 모임'으로 바꾸면 어떨지 넌지시 묻는다", "Gently ask Yunji's mom whether the chat could be renamed \"Sinseong Playground Parents\""], 1, ["윤지 엄마가 바로 바꾼다. \"만들 때 아무 생각 없었어요.\" 단체방에 공지가 뜬다. '이름 바꿨어요. 할머니, 할아버지, 아빠 모두 환영.' 그 주에만 셋이 더 들어온다. 손주 보는 할아버지 하나, 다른 동 아빠 둘.", "Yunji's mom changes it on the spot. \"I didn't think about it when I made it.\" A notice goes up: \"Renamed. Grandmas, grandpas, dads all welcome.\" Three more join that week: a grandpa minding a grandkid and two dads from other buildings."]],
       [["동백이 자기 이유식 쪽지를 단체방에 올려 보게 한다", "Have Dongbaek post their baby food recipe notes in the chat"], 1, ["동백의 쪽지는 실험 일지처럼 생겼다. '당근 15분: 거부. 당근 + 사과 1:1, 12분: 성공.' 단체방에 웃음 이모티콘이 쏟아진다. \"이거 표로 만들어 주세요!\" 동백이 그날 밤 표를 만든다. 백 명 넘게 저장한다.", "Dongbaek's notes look like a lab notebook. \"Carrot 15 min: rejected. Carrot + apple 1:1, 12 min: success.\" Laughing emojis flood the chat. \"Make this a table!\" That night Dongbaek does. Over a hundred people save it."]],
       [["그냥 아빠들끼리 따로 단체방을 만드는 게 편하겠다고 한다", "Say it'd be easier to just make a separate dads-only chat"], 0, ["'신성 놀이터 아빠들' 단체방. 동백 혼자다. 일주일 뒤에도 혼자. 동백이 단체방을 나간다. 놀이터 벤치와 그네 사이 거리는 그대로다.", "A \"Sinseong Playground Dads\" chat. Just Dongbaek. A week later, still just Dongbaek. Dongbaek leaves it. The distance between the bench and the swings stays the same."]]]],
    [["한 달 뒤. 동백의 눈 밑이 검다. 이슬이 밤마다 깬다. \"요즘 잠을 세 시간 자. 근데 이상해. 이슬이가 웃어도 나는 안 웃겨. 휴직 끝나면 다 괜찮겠지.\" 동백이 그네를 밀다 멍하니 선다.", "A month later, Dongbaek has dark circles. Iseul wakes every night. \"Sleeping three hours lately. But it's strange. Iseul laughs and I don't feel it. It'll be fine once leave is over.\" Pushing the swing, Dongbaek stands staring blankly."],
      [[["윤지 엄마와 함께, 동네 공동육아 나눔터에 이슬을 두 시간 맡기고 동백이 혼자 잘 수 있게 하자고 한다", "With Yunji's mom, suggest leaving Iseul at the neighborhood co-parenting center for two hours so Dongbaek can sleep alone"], 1, ["나눔터 선생님이 이슬을 안아 든다. 동백이 집에 가서 두 시간 잔다. 데리러 온 동백 얼굴이 조금 달라 보인다. 이슬이 \"아빠!\" 하고 달려든다. 동백이 웃는다. 이번엔 눈까지. \"잠이 모자랐던 거구나.\"", "The center's caregiver picks up Iseul. Dongbaek goes home and sleeps two hours. Coming back, Dongbaek's face looks a little different. Iseul runs at them shouting \"Daddy!\" Dongbaek smiles, eyes too this time. \"I just needed sleep.\""]],
       ["friend", 1, ["친구가 조심스럽게 말한다. \"우리 학교 상담 센터 선생님이 그러는데, 아빠도 출산 뒤 우울이 올 수 있대요. 구에 아빠 모임이랑 상담이 있어요.\" 동백이 오래 말이 없다. \"그런 게 아빠한테도 있구나.\" 그 주 토요일, 동백이 구청 아빠 모임에 간다. 돌아와서 말한다. \"다 나 같더라.\"", "Your friend says carefully, \"The counselor at our school center said dads can get postpartum depression too. The district runs a dads' group and counseling.\" Dongbaek is silent a long while. \"So that's a thing for dads too.\" That Saturday Dongbaek goes to the district dads' group. Coming back: \"They were all like me.\""]],
       [["힘내라고, 조금만 버티면 금방 끝난다고 격려한다", "Encourage them to hang in there, it'll be over soon"], 0, ["동백이 고개를 끄덕인다. \"응, 버텨야지.\" 다음 주부터 동백은 놀이터에 나오지 않는다. 단체방에 윤지 엄마가 묻는다. '이슬이 아빠 요즘 안 보이시네요?' 답이 없다.", "Dongbaek nods. \"Yeah, gotta hang in.\" From the next week Dongbaek stops coming to the playground. Yunji's mom asks in the chat, \"Haven't seen Iseul's dad lately?\" No reply."]]]],
    [["토요일 오후 놀이터. 이슬이 미끄럼틀 아래에서 손을 놓는다. 한 걸음, 두 걸음. 동백이 숨을 멈춘다. 벤치의 부모들이 일어선다. 세 걸음째에 이슬이 비틀거린다.", "Saturday afternoon at the playground. At the bottom of the slide, Iseul lets go. One step, two. Dongbaek holds their breath. The parents on the bench stand up. On the third step Iseul wobbles."],
      [[["모두 손뼉만 치고, 아무도 잡아 주지 않고 이슬이 스스로 서게 기다린다", "Everyone just claps, no one catches Iseul, and you all wait for Iseul to steady"], 1, ["이슬이 휘청이다 선다. 네 걸음. 다섯 걸음. 동백 품에 안긴다. 놀이터에 박수가 터진다. 윤지가 따라 박수를 친다. 동백이 이슬을 번쩍 든다. 처음 보는 웃음이다.", "Iseul sways, steadies. Four steps. Five. Into Dongbaek's arms. Applause bursts across the playground. Yunji claps along. Dongbaek lifts Iseul high. A smile you've never seen before."]],
       [["동백에게 휴대폰을 건네받아, 동백은 이슬만 보고 첫걸음은 주인공이 찍어 주겠다고 한다", "Take Dongbaek's phone so Dongbaek can just watch Iseul while you film the first steps"], 1, ["동백이 휴대폰 화면이 아니라 이슬 얼굴을 본다. 다섯 걸음. 품에 안긴다. 영상은 조금 흔들렸다. 동백이 영상을 연구소 동료 단체방에 올린다. 답장 하나. '저도 다음 달부터 휴직해요. 놀이터 어디예요?'", "Dongbaek watches Iseul's face, not a screen. Five steps, into their arms. The video's a little shaky. Dongbaek posts it to the lab colleagues' chat. One reply: \"I start leave next month too. Which playground?\""]],
       [["넘어지기 전에 얼른 달려가 이슬을 잡아 준다", "Rush over and catch Iseul before they fall"], 0, ["이슬이 주인공 팔에 매달린 채 운다. 다시 걸으려 하지 않는다. 동백이 이슬을 받아 안는다. \"괜찮아, 다음에 하자.\" 그날 첫걸음은 세 걸음에서 멈춘다.", "Iseul hangs on your arm, crying, and won't try again. Dongbaek takes Iseul. \"It's okay, next time.\" That day the first steps stop at three."]]]],
    [["두 달 뒤, 동백의 복직이 한 달 남았다. 평일 오전 놀이터에 아빠가 셋이다. 연구소 동료가 휴직하고 왔다. 할아버지 하나는 손주 유모차를 민다. 동백이 말한다. \"내가 떠나면 이 놀이터가 다시 조용해질까 봐.\"", "Two months later, one month left before Dongbaek returns to work. On weekday mornings there are now three dads at the playground, one a lab colleague on leave. A grandpa pushes a grandkid's stroller. Dongbaek says, \"I'm afraid when I leave, this playground'll go quiet again.\""],
      [[["동백이 단체방에 '평일 열 시 유모차 산책'을 열어, 누구든 끼어들 수 있게 하자고 한다", "Suggest Dongbaek start a \"weekday 10 a.m. stroller walk\" in the chat that anyone can join"], 1, ["첫 산책. 유모차 일곱 대. 엄마, 아빠, 할아버지 하나. 신성동 뒷산 둘레길을 한 바퀴 돈다. 윤지 엄마가 말한다. \"동백 씨 복직해도 이건 계속해요. 이름은 '동백 산책'으로 해요.\" 동백이 손사래를 친다. 그래도 웃는다.", "First walk: seven strollers, moms, dads, one grandpa, a loop on the trail behind Sinseong-dong. Yunji's mom says, \"Even after you go back, we'll keep doing this. Let's call it 'Dongbaek's Walk.'\" Dongbaek waves it off, but smiles."]],
       [["동백이 이유식 표와 놀이터 하루 일지를 새로 휴직한 동료에게 물려주게 한다", "Have Dongbaek hand down the baby food table and playground day log to the colleague just starting leave"], 1, ["동백이 공책 한 권을 건넨다. 표지에 '놀이터 실험 일지'. 첫 장: '벤치에 이유식 질문하기. 성공률 높음.' 동료가 웃다가 진지해진다. \"이거 연구소 육아휴직 안내서에 넣자.\" 한 달 뒤 정말 들어간다.", "Dongbaek hands over a notebook titled \"Playground Lab Notebook.\" Page one: \"Ask the bench about baby food. High success rate.\" The colleague laughs, then gets serious. \"Let's put this in the institute's parental leave guide.\" A month later it really is in there."]],
       [["복직하면 바쁠 테니 놀이터 일은 이제 신경 끄라고 한다", "Say once they're back at work they'll be busy, so stop worrying about the playground"], 0, ["동백이 복직한다. 평일 오전 놀이터엔 다시 벤치와 그네 사이 거리가 생긴다. 새로 휴직한 동료가 그네 옆에 혼자 서 있다. 하루에 하는 말은 '안녕하세요' 하나.", "Dongbaek goes back to work. On weekday mornings the gap between the bench and the swings returns. The newly-on-leave colleague stands alone by the swings. The only words of the day: \"hello.\""]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.puree_card) K.bag.ITEMS.puree_card = { ic: "🍼", n: ["동백의 이유식 쪽지", "Dongbaek's baby food notes"], price: 0, buff: 10, d: ["실험 일지처럼 쓴 이유식 쪽지. \"당근 + 사과 1:1, 12분: 성공.\" 들고 있으면 10분 동안 XP +10%.", "Baby food notes written like a lab notebook: \"Carrot + apple 1:1, 12 min: success.\" +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("swi:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("swingdad:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🍼 신성동 아파트 놀이터 오전 열 시, 육아휴직 석 달째인 동백이 혼자 그네를 민다. 벤치는 저만치 떨어져 있다.", "🍼 10 a.m. at a Sinseong-dong apartment playground, Dongbaek, three months into parental leave, pushes a swing alone. The bench is a ways off."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "swingdad"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("puree_card", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("그네 옆의 아빠", "The Dad by the Swings"));
      if (good) K.life?.add?.("social", 8);
      K.emit("swingDad", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🍼", color: "#bae6fd", t: L("그네 옆의 아빠", "The Dad by the Swings"), m: L(`${S.step + 1}/${N}장, 신성동 아파트 놀이터`, `Chapter ${S.step + 1}/${N}, A Sinseong-dong apartment playground`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "swingdad"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🍼 그네 옆의 아빠", "🍼 The Dad by the Swings"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("신성동 놀이터 단체방 이름은 \"신성 놀이터 부모 모임\". 평일 열 시엔 유모차 일곱 대가 \"동백 산책\"을 나선다.", "The Sinseong playground chat is now \"Sinseong Playground Parents.\" At 10 on weekdays, seven strollers head out on \"Dongbaek's Walk.\""))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 도룡 신성에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Doryong-Sinseong and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orsw:" + S.step + a) - mix("orsw:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "swingdad-done";
            p.append(el("p", null, res.gift ? L("동백이 이유식 표 한 장을 건넨다. \"나중에 쓸 일 있으면. 아니면 실험 일지 쓰는 법 참고로.\"", "Dongbaek hands you a copy of the baby food table. \"For someday. Or as a model for writing lab notebooks.\"") : L("윤지 엄마가 떡뻥 한 봉지를 건넨다. \"이슬이랑 윤지가 반씩 남긴 거예요.\"", "Yunji's mom hands you a bag of rice puffs. \"What Iseul and Yunji each left half of.\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.swingDad = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
