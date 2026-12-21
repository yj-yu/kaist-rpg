/* campus-latewalk.js: 💞 둘레길 두 바퀴. 관평천 둘레길에서 아침마다 마주치던 일흔셋 영춘 할아버지와 일흔 계순 할머니(모두 지어낸 인물)는 둘 다 배우자를 먼저 보냈다. 어느 날부터 둘레길을 두 바퀴씩 같이 돈다. 경로당엔 수군거림이, 자식들에겐 걱정이 생긴다. 주인공과 함께하는 시내 이야기 다섯 장.
   - 버스로 관평 전민(gwanpyeong-jeonmin)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 첫 문자, 2장 경로당의 수군거림, 3장 자식들의 점심, 4장 병원 보호자 칸, 5장 벚꽃 둘레길 찻자리. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 walkmap(두 분의 둘레길 지도, 버프).
   이벤트 lateWalk {step, good, done, warm}
   API: KRPG.lateWalk = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.latewalk.v1"  끄기 ?latewalk=0, 시험 ?latewalkany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]latewalk=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.latewalk.v1", ANY = /[?&]latewalkany=1\b/.test(location.search), PLACE = "gwanpyeong-jeonmin";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["관평천 둘레길 벤치. 영춘 할아버지가 휴대폰을 두 손으로 들고 끙끙댄다. 당신을 보고 손짓한다. \"학생, 이거 문자 어떻게 보내? 계순 씨한테. 내일 아침에 비 오면 어쩌냐고 물어보려고.\" 할아버지 귀가 빨갛다.", "A bench on the Gwanpyeongcheon trail. Grandpa Yeongchun is wrestling with a phone held in both hands. Seeing you, Grandpa waves you over. \"Hey, student, how do I send a text? To Gyesun. I want to ask what we do if it rains tomorrow morning.\" Grandpa's ears are red."],
      [[["단추 누르는 법만 알려 주고, 할아버지가 직접 한 글자씩 쓰게 한다", "Just show which buttons to press, and let Grandpa type it one letter at a time"], 1, ["십 분 걸린다. '계순씨 내일 비오면 정자에서 만납시다 영춘' 띄어쓰기는 엉망이다. 전송. 일 분 뒤 답장. '네 우산 챙길게요.' 할아버지가 화면을 당신에게 보여 준다. 한 번 더 본다. 또 본다. \"이거 지우면 안 되지?\" \"안 지워져요.\" 할아버지가 휴대폰을 가슴 주머니에 넣는다.", "It takes ten minutes. \"Gyesun if it rains tomorrow lets meet at the pavilion Yeongchun.\" The spacing is a mess. Send. A minute later: \"Yes I'll bring an umbrella.\" Grandpa shows you the screen. Looks again. And again. \"This won't get deleted, right?\" \"It won't.\" Grandpa tucks the phone in a breast pocket."]],
       [["문자 대신 내일 아침 손으로 쓴 쪽지를 직접 건네 보자고 한다", "Suggest skipping the text and handing over a handwritten note tomorrow morning instead"], 1, ["할아버지가 볼펜을 꺼낸다. 수첩을 찢는다. 한참 쓴다. 다 쓰고 접는다. 네 번. 다음 날 아침 정자. 할아버지가 쪽지를 내민다. 계순 할머니가 펴 보고 웃는다. 쪽지를 지갑에 넣는다. 그날 두 분은 둘레길을 세 바퀴 돈다.", "Grandpa takes out a pen and tears a page from a notebook. Writes for a long while. Folds it, four times. The next morning at the pavilion Grandpa holds it out. Grandma Gyesun opens it, smiles, and puts it in a wallet. That day the two of them walk three laps."]],
       [["멋있게 써 드리겠다며 휴대폰을 받아 대신 긴 문자를 써 준다", "Take the phone and write a long, smooth message for Grandpa"], 0, ["하트 이모티콘에 꽃 그림까지. 할아버지가 읽어 보고 머쓱해한다. \"이건 내 말이 아닌데.\" 그래도 보낸다. 답장이 늦다. 다음 날 계순 할머니가 묻는다. \"그거 누가 써 줬어요?\" 할아버지가 얼굴이 붉어져 대답을 못 한다.", "Hearts, flowers, the works. Grandpa reads it, sheepish. \"That's not how I talk.\" Sends it anyway. The reply is slow. The next day Grandma Gyesun asks, \"Who wrote that for you?\" Grandpa turns red and can't answer."]]]],
    [["전민동 경로당. 화투판 옆에서 수군거림이 들린다. \"영춘 씨랑 계순 씨 봤어? 둘레길을 손잡고 돌더라.\" \"그 나이에 주책이지.\" 계순 할머니가 문 앞에서 멈칫하더니 그냥 돌아 나간다. 다음 날 아침, 둘레길에 할머니가 안 나온다.", "The Jeonmin-dong seniors' center. Whispering by the card table: \"Did you see Yeongchun and Gyesun? Walking the trail holding hands.\" \"At their age, how silly.\" Grandma Gyesun stops at the door, then turns and leaves. The next morning Grandma doesn't show up on the trail."],
      [[["할아버지에게, 내일은 경로당 앞에서 만나 같이 인사하고 출발해 보자고 한다", "Suggest to Grandpa: tomorrow, meet in front of the seniors' center, say hello to everyone together, and set off from there"], 1, ["다음 날 아침 아홉 시. 두 분이 경로당 문을 열고 들어온다. 나란히. \"좋은 아침이에요. 우리 둘레길 다녀올게요.\" 경로당이 조용해진다. 그러다 화투판의 한 할머니가 말한다. \"...비 온다더라. 우산 챙겨.\" 두 분이 나간다. 수군거림은 그날 이후 조금씩 줄어든다.", "Nine the next morning, the two of them walk into the seniors' center side by side. \"Good morning. We're off for our trail walk.\" The room goes silent. Then a grandma at the card table says, \"...They say it'll rain. Take an umbrella.\" The two head out. After that day, the whispering slowly fades."]],
       [["경로당 회장 할머니에게 사정을 이야기하고, '둘레길 아침 걷기 모임'을 경로당 행사로 만들자고 한다", "Tell the seniors' center head what's going on, and suggest making a \"morning trail walk\" an official center activity"], 1, ["회장 할머니가 손뼉을 친다. \"걷는 거 좋지. 다들 무릎 아프다고 앉아만 있는데.\" 게시판에 '아침 걷기, 월수금 9시, 관평천.' 첫날 일곱 명. 두 분이 맨 앞에서 걷는다. 뒤에서 누가 말한다. \"둘이 걸음이 딱 맞네.\" 이번엔 웃음이 따뜻하다.", "The head claps. \"Walking's good. Everyone just sits around complaining about their knees.\" On the board: \"Morning walk, Mon/Wed/Fri 9:00, Gwanpyeongcheon.\" Seven people the first day, the two of them in front. Someone behind says, \"Their steps match perfectly.\" This time the laughter is warm."]],
       [["당분간은 남들 눈에 안 띄게 다른 시간에 따로 걷자고 한다", "Suggest they walk separately at different times for a while, to stay out of sight"], 0, ["할아버지는 여섯 시에, 할머니는 여덟 시에 걷는다. 둘레길에서 마주치지 않는다. 한 달 뒤 할아버지가 말한다. \"계순 씨 무릎 괜찮은지도 모르겠네.\" 할아버지 걸음이 한 바퀴로 줄어든다.", "Grandpa walks at six, Grandma at eight. They never cross paths on the trail. A month later Grandpa says, \"I don't even know if Gyesun's knees are OK.\" Grandpa's walk shrinks to a single lap."]]]],
    [["계순 할머니 자식들이 할머니를 찾아왔다. 큰애가 말한다. \"엄마, 동네에 소문났어요. 그 할아버지 누군데요? 혹시 집이나 돈 얘기 하는 거 아니에요?\" 할머니가 찻잔을 내려놓는다. 손이 떨린다.", "Grandma Gyesun's kids have come to visit. The eldest says, \"Mom, there's talk all over the neighborhood. Who is this grandpa? Not after your house or money, I hope?\" Grandma sets down a teacup, hands shaking."],
      [[["양쪽 자식들까지 다 같이 점심을 먹는 자리를 할머니에게 제안한다", "Suggest to Grandma a lunch with both families' kids at the table"], 1, ["관평동 칼국수집, 일요일 점심. 양쪽 자식들이 마주 앉는다. 어색하다. 영춘 할아버지가 먼저 말한다. \"집이랑 돈은 각자 자식들 거요. 우리는 아침에 같이 걷기만 하면 돼.\" 계순 할머니 큰애가 숟가락을 멈춘다. 그리고 할아버지 그릇에 김치를 얹는다. \"걸으실 때 엄마 무릎 좀 봐 주세요.\"", "A Gwanpyeong-dong noodle shop, Sunday lunch. Both families' kids sit facing each other. Awkward. Grandpa Yeongchun speaks first. \"Houses and money stay with each of our kids. All we want is to walk together in the morning.\" Grandma Gyesun's eldest stops, spoon in midair, then puts kimchi on Grandpa's plate. \"When you walk, please keep an eye on Mom's knees.\""]],
       ["friend", 1, ["친구가 할머니에게 자식들에게 하고 싶은 말을 편지로 써 보자고 한다. 할머니가 밤새 쓴다. '엄마는 아빠를 잊은 게 아니다. 아침에 같이 걸을 사람이 생겼을 뿐이다. 너희 몫은 다 너희 거다.' 다음 날 자식들이 편지를 읽는다. 큰애가 전화한다. \"엄마, 그분 다음에 같이 밥 먹어요.\"", "Your friend suggests Grandma write the kids a letter. Grandma writes all night: \"Mom hasn't forgotten Dad. I've just found someone to walk with in the mornings. What's yours stays yours.\" The next day the kids read it, and the eldest calls. \"Mom, let's have a meal with that person sometime.\""]],
       [["자식들 걱정도 이해되니 할머니가 그만 만나는 게 낫겠다고 한다", "Say the kids' worries make sense, so maybe Grandma should stop seeing Grandpa"], 0, ["할머니가 고개를 끄덕인다. 다음 날 할아버지에게 문자를 보낸다. '당분간 못 나가요.' 할아버지가 그 문자를 한참 본다. 답장을 쓰다 지운다. 둘레길 정자에 할아버지 혼자 앉아 있다.", "Grandma nods, and the next day texts Grandpa: \"I can't come out for a while.\" Grandpa stares at the text a long time. Types a reply, deletes it. On the trail pavilion, Grandpa sits alone."]]]],
    [["겨울, 둘레길 빙판. 영춘 할아버지가 넘어져 고관절을 다쳤다. 대학 병원. 계순 할머니가 병동 앞에서 막힌다. 간호사가 미안한 얼굴로 말한다. \"보호자만 면회 가능해요. 가족이세요?\" 할머니가 대답을 못 한다.", "Winter, ice on the trail. Grandpa Yeongchun has fallen and hurt a hip. A university hospital. Grandma Gyesun is stopped at the ward entrance. The nurse looks apologetic. \"Only guardians can visit. Are you family?\" Grandma can't answer."],
      [[["할아버지 자식에게 전화해, 할머니를 함께 면회할 사람으로 병원에 알려 달라고 부탁하자고 한다", "Suggest calling Grandpa's kid to ask them to tell the hospital that Grandma visits with them"], 1, ["할아버지 막내가 바로 온다. 간호사에게 말한다. \"이분은 아버지랑 같이 오셔야 해요. 아버지가 제일 보고 싶어 하는 분이에요.\" 병실. 할아버지가 할머니를 보고 웃다가 아파서 찡그린다. 할머니가 귤을 깐다. 막내가 그 둘을 보다가 슬며시 병실을 나간다.", "Grandpa's youngest comes right away and tells the nurse, \"This person has to come in with Dad. Dad wants to see them most of all.\" In the room Grandpa sees Grandma, smiles, then winces in pain. Grandma peels a tangerine. The youngest watches the two of them, then quietly slips out."]],
       [["퇴원 뒤를 위해, 두 분이 서로를 '긴급 연락처'로 휴대폰과 지갑에 적어 두자고 한다", "For after discharge, suggest they each write the other down as an emergency contact, in their phone and wallet"], 1, ["퇴원 날, 할아버지 지갑 속 쪽지. '긴급 연락: 계순, 010...' 할머니 휴대폰에도 '긴급: 영춘'. 한 달 뒤 할머니가 둘레길에서 어지러워 주저앉는다. 지나가던 사람이 할머니 휴대폰을 연다. 맨 위에 영춘. 할아버지가 지팡이를 짚고 오 분 만에 온다.", "Discharge day: a note in Grandpa's wallet, \"Emergency contact: Gyesun, 010...\" Grandma's phone has \"Emergency: Yeongchun.\" A month later Grandma gets dizzy on the trail and sinks down. A passerby opens Grandma's phone: Yeongchun at the top. Grandpa arrives with a cane in five minutes."]],
       [["면회 시간 끝날 때 몰래 같이 들어가자고 한다", "Suggest sneaking in together at the end of visiting hours"], 0, ["간호사에게 들킨다. 병동 입구에서 실랑이. 할머니가 사과하며 고개를 숙인다. 그 주 내내 할머니는 병원 로비 의자에만 앉아 있다. 할아버지는 할머니가 온 줄도 모른다.", "The nurse catches you, and there's a scene at the ward entrance. Grandma bows, apologizing. All that week Grandma sits only in the hospital lobby. Grandpa never knows Grandma came."]]]],
    [["봄, 관평천 벚꽃. 할아버지가 지팡이 없이 다시 걷는다. 계순 할머니가 말한다. \"우리 따로 살아. 합칠 생각 없어. 근데 사람들한테 그냥 '같이 걷는 사이'라고 한 번은 말하고 싶어.\"", "Spring cherry blossoms along Gwanpyeongcheon. Grandpa walks again, without the cane. Grandma Gyesun says, \"We'll keep living apart. No plans to move in together. But I want to tell people, just once, that we're 'walking partners.'\""],
      [[["벚꽃 둘레길 정자에서 양쪽 가족과 경로당 사람들을 불러 작은 찻자리를 열자고 한다", "Suggest a small tea gathering at the cherry-blossom trail pavilion with both families and the seniors' center"], 1, ["보온병 다섯 개, 떡 두 상자. 양쪽 자식들, 손주들, 경로당 사람들. 할아버지가 일어선다. \"우리는 같이 걷는 사이요.\" 그게 연설의 전부다. 박수. 계순 할머니 손주가 묻는다. \"할머니, 그럼 영춘 할아버지는 내 뭐야?\" 할머니가 웃는다. \"같이 걷는 할아버지.\"", "Five thermoses, two boxes of rice cakes. Both families' kids, grandkids, the seniors' center crowd. Grandpa stands. \"We're walking partners.\" That's the whole speech. Applause. Grandma Gyesun's grandkid asks, \"Grandma, then what is Grandpa Yeongchun to me?\" Grandma laughs. \"Your walking grandpa.\""]],
       [["두 분이 같이 걸은 길을 손으로 그린 '둘레길 지도'를 만들어 경로당에 걸자고 한다", "Suggest drawing a hand-made map of the trails the two of them walked, to hang at the seniors' center"], 1, ["할아버지가 길을 그리고 할머니가 이름을 붙인다. '처음 문자 보낸 벤치.' '비 오면 만나는 정자.' '넘어진 빙판, 이제 조심.' 경로당 벽에 지도가 걸린다. 일주일 뒤, 다른 할머니 둘이 지도를 보고 둘레길로 나선다. 나란히.", "Grandpa draws the paths and Grandma names the spots. \"The bench where the first text was sent.\" \"The pavilion for rainy days.\" \"The icy patch where Grandpa fell, careful now.\" The map goes up on the seniors' center wall. A week later two other grandmas look at it and head out onto the trail, side by side."]],
       [["이왕이면 큰 결혼식을 올리자고 한다", "Suggest going all the way with a big wedding"], 0, ["두 분이 서로를 본다. 자식들 얼굴이 다시 굳는다. 상속, 호적, 집. 회의가 길어진다. 할머니가 말한다. \"우리는 그냥 걷고 싶었는데.\" 그 봄, 두 분은 벚꽃이 다 질 때까지 둘레길에 나가지 못한다.", "The two of them look at each other. The kids' faces harden again: inheritance, family registers, the houses. The meetings drag on. Grandma says, \"We only wanted to walk.\" That spring the two don't make it to the trail before the blossoms fall."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.walkmap) K.bag.ITEMS.walkmap = { ic: "💞", n: ["두 분의 둘레길 지도", "The walking partners' trail map"], price: 0, buff: 10, d: ["'처음 문자 보낸 벤치', '비 오면 만나는 정자'가 적힌 손 그림 지도. 들고 있으면 10분 동안 XP +10%.", "A hand-drawn map marked \"the bench where the first text was sent\" and \"the pavilion for rainy days.\" +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("lat:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("latewalk:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("💞 관평천 둘레길 벤치, 영춘 할아버지가 휴대폰을 두 손으로 들고 끙끙댄다. \"학생, 문자 어떻게 보내?\"", "💞 On a Gwanpyeongcheon trail bench, Grandpa Yeongchun wrestles with a phone. \"Hey, student, how do I send a text?\""));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "latewalk"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("walkmap", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("둘레길 두 바퀴", "Two Laps of the Trail"));
      if (good) K.life?.add?.("social", 8);
      K.emit("lateWalk", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "💞", color: "#fbcfe8", t: L("둘레길 두 바퀴", "Two Laps of the Trail"), m: L(`${S.step + 1}/${N}장, 관평천 둘레길과 전민동 경로당`, `Chapter ${S.step + 1}/${N}, The Gwanpyeongcheon trail and the Jeonmin-dong seniors' center`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "latewalk"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("💞 둘레길 두 바퀴", "💞 Two Laps of the Trail"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("전민동 경로당 벽엔 손으로 그린 둘레길 지도. 월수금 아침 아홉 시, 걷기 모임이 나선다.", "A hand-drawn trail map hangs in the Jeonmin-dong seniors' center. Mon, Wed and Fri at 9 a.m., the walking group heads out."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 관평 전민에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Gwanpyeong Jeonmin and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orla:" + S.step + a) - mix("orla:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "latewalk-done";
            p.append(el("p", null, res.gift ? L("계순 할머니가 지도 사본을 접어 준다. \"학생도 같이 걸을 사람 생기면 여기 걸어.\"", "Grandma Gyesun folds a copy of the map for you. \"When you find someone to walk with, walk here.\"") : L("영춘 할아버지가 말한다. \"대신 써 주지 말고, 내가 쓰는 동안 기다려 주면 돼.\"", "Grandpa Yeongchun says, \"Don't write it for me. Just wait while I do.\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.lateWalk = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
