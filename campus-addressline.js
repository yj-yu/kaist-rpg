/* campus-addressline.js: 📭 주소 한 줄. 대전역 서광장 벤치, 밤 열 시. 삼 년째 역에서 잠드는 쉰여덟 정균(지어낸 인물)이 반송 도장 찍힌 봉투를 들고 있다. 동생이 보낸 편지다. 답장을 쓰고 싶은데, 적을 주소가 없다. 주인공과 함께하는 시내 이야기 다섯 장.
   - 버스로 대전역 시장(station-market)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 반송된 봉투, 2장 주민 센터 문, 3장 새 증명사진, 4장 첫 편지, 5장 빈 우편함.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 returnletter(반송 봉투, 버프).
   이벤트 addressLine {step, good, done, warm}
   API: KRPG.addressLine = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.addressline.v1"  끄기 ?addressline=0, 시험 ?addresslineany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]addressline=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.addressline.v1", ANY = /[?&]addresslineany=1\b/.test(location.search), PLACE = "station-market";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["밤 열 시, 대전역 서광장 벤치. 정균이 종이 상자를 깔고 앉아 봉투 하나를 들여다본다. 빨간 반송 도장. \"동생이 보낸 거예요. 옛날 주소로 갔다가 돌아온 걸, 역 앞 지원 센터가 받아 놨대요. 삼 년 만이에요.\" 정균이 봉투를 접는다. \"답장 쓰고 싶은데. 보낼 데도, 받을 데도 없네요.\"", "Ten p.m., a bench on the west plaza of Daejeon Station. Jeonggyun sits on a flattened cardboard box, studying an envelope stamped in red: RETURN TO SENDER. \"My younger sibling sent it. It went to my old address and bounced back, and the support center by the station held onto it. First word in three years.\" Jeonggyun folds the envelope. \"I want to write back. But I've got nowhere to send from, and nowhere to get an answer.\""],
      [[["편지에 뭐라고 쓰여 있었는지, 답장에 뭐라고 쓰고 싶은지 먼저 들어 보자고 한다", "Ask first what the letter said, and what Jeonggyun would want to say back"], 1, ["정균이 편지를 소리 내 읽는다. '엄마 기일에 식구들 다 모였는데 자리 하나가 비었어.' 한참 조용하다. \"쓰고 싶은 말은 하나예요. 나 살아 있다.\" 정균이 웃는다. \"그 한 줄 쓰려면 주소부터 있어야 되네.\"", "Jeonggyun reads the letter aloud. 'We all gathered for the anniversary of Mom's passing, and one seat was empty.' A long silence. \"There's only one thing I want to say. I'm alive.\" Jeonggyun laughs. \"To write that one line, I need an address first.\""]],
       [["내일 아침 그 지원 센터에 같이 가 보자고 한다. 주소 문제부터 물어보게", "Suggest going to that support center together tomorrow morning, to ask about the address problem first"], 1, ["아침 아홉 시, 역 앞 지원 센터. 상담사 계영이 커피 두 잔을 내온다. \"편지 받으러 오신 분이 다시 오는 경우는 드물어요. 오셨으니까, 하나씩 해 봐요.\" 계영이 종이에 순서를 적는다. 맨 위 줄. '주민 등록 살리기.'", "Nine a.m., the support center by the station. A counselor, Gyeyeong, brings out two cups of coffee. \"It's rare for someone who picks up a letter to come back. But you did, so let's take it one step at a time.\" Gyeyeong writes the steps on paper. Top line: 'Restore resident registration.'"]],
       [["찜질방에서라도 따뜻하게 자라고 만 원을 쥐여 주고 간다", "Press ten thousand won into Jeonggyun's hand for a night at a sauna somewhere warm, and leave"], 0, ["정균이 돈을 받는다. \"고맙습니다.\" 목소리가 평평하다. 다음 날 밤에도 정균은 같은 벤치에 있다. 봉투는 상자 밑에 깔려 있다. 만 원으로는 주소가 생기지 않는다.", "Jeonggyun takes the money. \"Thank you.\" The voice is flat. The next night, Jeonggyun is on the same bench. The envelope is tucked under the cardboard. Ten thousand won doesn't buy an address."]]]],
    [["주민 센터 앞. 계영 말로는 주소가 없어도 다시 등록하는 길이 있다. 그런데 정균이 유리문 앞에서 멈춘다. 소매를 내려다본다. \"이 꼴로 들어가면 다들 쳐다봐요. 삼 년 전에 여기서 쫓겨났어요. 술 냄새 난다고.\"", "In front of the community service center. According to Gyeyeong, there's a way to register again even without an address. But Jeonggyun stops at the glass door and looks down at a sleeve. \"Walk in looking like this and everyone stares. Three years ago I got thrown out of here. They said I smelled like booze.\""],
      [[["계영한테 평일 아침 같이 가 달라고 하고, 센터에서 씻고 깨끗한 옷을 빌려 입고 가자고 한다", "Suggest asking Gyeyeong to come along on a weekday morning, and washing up and borrowing clean clothes at the center first"], 1, ["화요일 아침. 정균이 센터 샤워실에서 나온다. 빌린 남색 점퍼. 계영과 주인공이 양옆에 선다. 창구 직원이 서류를 받는다. \"센터 주소로 하시면 돼요. 이 칸에 서명만.\" 정균이 펜을 쥔다. 손이 떨린다. 이름을 쓴다. 삼 년 만에.", "Tuesday morning. Jeonggyun comes out of the center's shower room in a borrowed navy jacket. Gyeyeong and the player stand on either side. The clerk takes the forms. \"You can use the center's address. Just sign in this box.\" Jeonggyun grips the pen. The hand shakes. Signs a name. For the first time in three years."]],
       [["창구에서 할 말을 미리 같이 연습해 보자고 한다. 첫마디만이라도", "Suggest practicing together what to say at the counter, even just the first sentence"], 1, ["벤치에서 연습한다. \"주민 등록을 다시 하고 싶어서 왔습니다.\" 세 번째에 목소리가 안 떨린다. 다음 날 창구. 정균이 그 한 문장을 말한다. 직원이 고개를 든다. \"네, 앉으세요.\" 정균이 나중에 말한다. \"앉으라고 하더라고요.\"", "Practice on the bench. \"I've come to register as a resident again.\" By the third try the voice stops shaking. Next day at the counter, Jeonggyun says that one sentence. The clerk looks up. \"Of course, have a seat.\" Later, Jeonggyun says, \"They told me to sit down.\""]],
       [["어른이니까 혼자 들어가는 게 낫다고, 밖에서 기다리겠다고 한다", "Say a grown adult should go in alone, and wait outside"], 0, ["정균이 문을 연다. 번호표를 뽑는다. 대기 의자에 앉은 사람이 슬쩍 자리를 옮긴다. 정균이 번호표를 쥔 채 다시 나온다. \"다음에 할게요.\" 번호표가 쓰레기통에 들어간다.", "Jeonggyun opens the door and takes a number. A person in the waiting chairs quietly shifts seats. Jeonggyun walks back out still holding the ticket. \"I'll do it another time.\" The ticket goes in the trash."]]]],
    [["등록은 됐다. 이제 신분증을 다시 만들어야 한다. 증명사진이 필요하다. 정균이 지갑에서 낡은 사진을 꺼낸다. 용접 공장 다니던 때 사진이다. 머리가 까맣다. \"이걸로 안 될까요. 지금 얼굴은 찍기 싫어요.\"", "The registration went through. Now a new ID card is needed, and that means a photo. Jeonggyun pulls an old picture from a wallet: from the welding plant days, hair still black. \"Can't I use this one? I don't want a picture of the face I have now.\""],
      [[["중앙시장 사진관에 가서 찍자고 한다. 이발부터 하고, 지금 얼굴 그대로", "Suggest going to a photo studio in the central market, after a haircut, and taking the face as it is now"], 1, ["시장 이발소에서 머리를 자른다. 사진관 사장님이 조명을 맞춘다. \"턱 조금만 드세요. 좋네.\" 화면에 흰머리 정균이 뜬다. 정균이 오래 본다. \"늙었네.\" 그러다 말한다. \"그래도 이게 나지.\" 사장님이 값을 안 받는다. \"센터 손님은 원래 공짜예요.\"", "A haircut at the market barbershop. The studio owner adjusts the lights. \"Chin up a little. Good.\" Gray-haired Jeonggyun appears on the screen. Jeonggyun looks for a long time. \"Got old.\" Then: \"Still, this is me.\" The owner won't take payment. \"Center folks are always free.\""]],
       ["friend", 1, ["친구가 말한다. \"사진 동아리 조명이랑 배경 천 들고 갈게. 센터에서 증명사진 날 하자.\" 토요일, 센터 강당에 하얀 천이 걸린다. 정균 다음에 아홉 사람이 줄을 선다. 친구가 한 장씩 뽑아 준다. 정균이 자기 사진을 들고 말한다. \"줄 서서 찍은 거 처음이에요. 다들 나처럼 사진이 없었네.\"", "Your friend says, \"I'll bring the photo club's lights and backdrop. Let's do an ID photo day at the center.\" Saturday, a white cloth hangs in the center's hall. Nine more people line up behind Jeonggyun. Your friend prints each one. Holding the photo, Jeonggyun says, \"First time I've lined up for a picture. Turns out everyone was missing one, like me.\""]],
       [["옛날 사진도 본인이니까 그걸로 내 보자고 한다", "Say the old photo is still Jeonggyun, so submit that one"], 0, ["창구 직원이 사진을 돌려준다. \"육 개월 안에 찍은 사진이어야 해요.\" 정균이 까만 머리 사진을 지갑에 다시 넣는다. \"그럼 다음에.\" 그 다음은 몇 주째 오지 않는다.", "The clerk hands the photo back. \"It has to be taken within the last six months.\" Jeonggyun slips the black-haired photo back into the wallet. \"Next time, then.\" Next time doesn't come for weeks."]]]],
    [["한 달 뒤. 계영이 도운 임시 주거 지원으로 정균이 역 뒤 골목 작은 방에 들어갔다. 문에 우편함이 달려 있다. 정균이 편지지를 펴 놓고 한 시간째 빈칸을 본다. \"쓸 말이 너무 많은데 하나도 못 쓰겠어요. 보증금 얘기를 해야 하나. 미안하다고 해야 하나.\"", "A month later. With housing support Gyeyeong helped arrange, Jeonggyun has moved into a small room in an alley behind the station. A mailbox hangs on the door. Jeonggyun has had a sheet of letter paper spread out for an hour, staring at the blank. \"There's too much to say and I can't write any of it. Should I bring up the deposit? Should I say sorry?\""],
      [[["지금 이야기만 짧게 쓰자고 한다. 살아 있다, 방이 생겼다, 주소는 이거다. 부탁은 하나도 없이", "Suggest writing only about now, briefly: alive, got a room, here's the address. Not a single request"], 1, ["정균이 쓴다. '나 살아 있다. 역 뒤에 방 하나 생겼다. 주소 적는다. 답 안 해도 된다.' 네 줄. 봉투에 새 주소를 적는다. 보내는 사람 칸. 정균이 그 칸을 손가락으로 한 번 쓴다. \"이 칸 채우는 데 삼 년 걸렸네.\"", "Jeonggyun writes: 'I'm alive. Got a room behind the station. Writing down the address. You don't have to answer.' Four lines. On the envelope, the new address in the sender's box. Jeonggyun runs a finger over that box once. \"Took three years to fill this in.\""]],
       [["새 증명사진 한 장을 같이 넣자고 한다. 말보다 얼굴이 먼저 가게", "Suggest tucking one of the new ID photos inside, so a face arrives before the words"], 1, ["정균이 사진 뒤에 쓴다. '지금 얼굴.' 편지는 세 줄이다. 우체국 창구에서 정균이 우표를 붙인다. \"등기로 할까요?\" \"아뇨. 그냥요. 받든 말든.\" 그런데 우체국을 나서며 정균이 두 번 돌아본다.", "Jeonggyun writes on the back of the photo: 'My face now.' The letter is three lines long. At the post office counter, Jeonggyun affixes the stamp. \"Registered mail?\" \"No. Just regular. Whether it gets read or not.\" But walking out, Jeonggyun looks back twice."]],
       [["보증금 얘기를 솔직히 쓰자고 한다. 형편을 알아야 도와줄 거라고", "Say be upfront and mention the deposit. Family can only help if they know the situation"], 0, ["정균이 쓴다. 지워진 줄이 많다. 마지막에 '돈 얘기 해서 미안하다'를 붙인다. 편지를 부친 날 밤, 정균이 잠을 못 잔다. \"삼 년 만에 연락해서 처음 한 말이 돈이네.\"", "Jeonggyun writes. Lots of crossed-out lines. At the end, 'Sorry for bringing up money.' The night the letter goes out, Jeonggyun can't sleep. \"First thing I say in three years, and it's about money.\""]]]],
    [["삼 주째 우편함이 비어 있다. 정균이 하루에 열 번 연다. 방은 조용하다. 너무 조용하다. \"역에선 옆에 누가 있었어요. 여긴 벽만 있어요.\" 정균이 신발을 신는다. \"오늘은 광장 가서 잘까 봐요. 하룻밤만.\"", "Three weeks, and the mailbox is still empty. Jeonggyun opens it ten times a day. The room is quiet. Too quiet. \"At the station there was always someone beside me. Here there are only walls.\" Jeonggyun puts on shoes. \"Maybe I'll sleep at the plaza tonight. Just one night.\""],
      [[["자러 가는 대신 김밥 몇 줄 사서 광장 사람들한테 놀러 가자고 한다. 그리고 방으로 돌아오자고", "Suggest going to visit the plaza folks with a few rolls of gimbap instead of sleeping there, and then coming home to the room"], 1, ["서광장 벤치. 김밥이 돈다. 옛 이웃이 묻는다. \"방은 어때.\" \"조용해.\" \"좋겠다.\" 정균이 계영 명함을 건넨다. \"나도 여기서부터 했어.\" 밤 열한 시, 정균이 방으로 돌아온다. 우편함을 연다. 하얀 봉투. 보내는 사람 칸에 동생 이름.", "The west plaza bench. Gimbap goes around. An old neighbor asks, \"How's the room?\" \"Quiet.\" \"Must be nice.\" Jeonggyun hands over Gyeyeong's card. \"I started right here too.\" Eleven p.m., Jeonggyun returns to the room and opens the mailbox. A white envelope. In the sender's box, a sibling's name."]],
       [["센터 무료 급식 날 일손을 도와 달라는 계영의 말을 전한다. 낮에 갈 데가 생기게", "Pass along Gyeyeong's request for help on the center's free meal days, so there's somewhere to be during the day"], 1, ["화요일, 목요일 점심. 정균이 앞치마를 두르고 국을 뜬다. 줄 선 사람 중 절반이 아는 얼굴이다. \"정균이 국 퍼네.\" 웃음이 난다. 목요일 저녁, 우편함에 봉투가 하나 있다. 정균이 앞치마도 안 벗고 계단에 앉아 뜯는다.", "Tuesday and Thursday lunch. Jeonggyun ties on an apron and ladles soup. Half the people in line are familiar faces. \"Jeonggyun's serving soup now.\" Laughter. Thursday evening there's an envelope in the mailbox. Without even taking off the apron, Jeonggyun sits on the stairs and tears it open."]],
       [["하룻밤쯤은 괜찮다고, 광장에서 자고 오라고 한다", "Say one night won't hurt, go ahead and sleep at the plaza"], 0, ["하룻밤이 사흘이 된다. 정균의 방 우편함에 봉투가 하나 꽂힌다. 아무도 열지 않는다. 일주일 뒤 비에 젖은 봉투가 반쯤 흘러내려 있다. 보내는 사람 칸이 번져 있다.", "One night becomes three. An envelope gets slipped into the mailbox at Jeonggyun's room. Nobody opens it. A week later, the rain-soaked envelope is half sliding out. The sender's name has bled."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.returnletter) K.bag.ITEMS.returnletter = { ic: "📭", n: ["반송 봉투", "The returned envelope"], price: 0, buff: 10, d: ["빨간 반송 도장이 찍힌 정균의 봉투. 정균이 새 주소를 얻은 뒤 주인공에게 맡겼다. 들고 있으면 10분 동안 XP +10%.", "Jeonggyun's envelope with the red RETURN TO SENDER stamp, left with you once Jeonggyun had a new address. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("add:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("addressline:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("📭 대전역 서광장 벤치, 밤 열 시. 정균이 반송 도장 찍힌 봉투를 들여다보고 있다.", "📭 On a bench on the west plaza of Daejeon Station at ten p.m., Jeonggyun studies an envelope stamped RETURN TO SENDER."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "addressline"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("returnletter", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("주소 한 줄", "One Line of Address"));
      if (good) K.life?.add?.("social", 8);
      K.emit("addressLine", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "📭", color: "#c7d2fe", t: L("주소 한 줄", "One Line of Address"), m: L(`${S.step + 1}/${N}장, 대전역 서광장 벤치`, `Chapter ${S.step + 1}/${N}, A bench on the west plaza of Daejeon Station`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "addressline"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("📭 주소 한 줄", "📭 One Line of Address"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("대전역 뒤 골목, 작은 방 문에 달린 우편함에 이름표가 붙어 있다. 정균. 그 아래 작은 글씨. '편지 환영.'", "In the alley behind Daejeon Station, a mailbox on a small room's door has a name label: Jeonggyun. Below it, small letters: \"Letters welcome.\""))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 대전역에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Daejeon Station and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orad:" + S.step + a) - mix("orad:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "addressline-done";
            p.append(el("p", null, res.gift ? L("정균이 반송 봉투를 건넨다. \"이건 이제 필요 없어요. 새 봉투가 왔으니까. 근데 버리긴 아까워서. 맡아 줘요.\"", "Jeonggyun hands over the returned envelope. \"I don't need this one anymore. A new one came. But it feels wrong to throw it away. Hold onto it for me.\"") : L("정균이 우편함을 열어 보여 준다. 비어 있다. \"오늘은 없네요. 그래도 열 데가 있다는 게 좋아요.\"", "Jeonggyun opens the mailbox to show you. Empty. \"Nothing today. Still, it's nice to have something to open.\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.addressLine = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
