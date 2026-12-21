/* campus-threestroll.js: 🐥 아기 셋, 버스 한 대. 관저동에서 열네 달 된 세쌍둥이 봄, 솔, 담을 키우는 서른셋 해수(모두 지어낸 인물). 짝꿍 윤채는 병원 밤 근무라 낮엔 해수 혼자다. 셋을 데리고 처음으로 버스를 타고 호수공원에 가 보기로 한다. 주인공과 함께하는 시내 이야기 다섯 장.
   - 버스로 도안 관저(doan-gwanjeo)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 정류장의 쌍둥이 유모차, 2장 기저귀 교환대 하나, 3장 주민센터 서류, 4장 셋이 다 아픈 밤, 5장 세 걸음. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 ducktag(오리 셋 이름표, 버프).
   이벤트 threeStroll {step, good, done, warm}
   API: KRPG.threeStroll = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.threestroll.v1"  끄기 ?threestroll=0, 시험 ?threestrollany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]threestroll=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.threestroll.v1", ANY = /[?&]threestrollany=1\b/.test(location.search), PLACE = "doan-gwanjeo";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["관저동 버스 정류장. 두 칸짜리 쌍둥이 유모차에 아기 둘, 해수 가슴팍 아기띠에 하나. 버스가 선다. 계단이 세 칸이다. 기사님이 앞문을 연 채 해수를 본다. 뒤에 줄 선 사람들이 시계를 본다. 해수가 유모차 손잡이를 잡고 굳는다. \"이거... 어떻게 올리지.\"", "A bus stop in Gwanjeo-dong. Two babies in a double stroller, a third in a carrier on Haesu's chest. A bus pulls up. Three steps. The driver holds the front door open, watching Haesu. People in line check their watches. Haesu grips the stroller handle and freezes. \"How do I... get this up there.\""],
      [[["버스 앱을 열어 오 분 뒤에 오는 저상버스를 보여 주고, 그걸 같이 기다리자고 한다", "Open the bus app, show Haesu the low-floor bus coming in five minutes, and offer to wait for it together"], 1, ["기사님이 고개를 끄덕이고 문을 닫는다. 오 분 뒤 저상버스. 기사님이 차체를 낮추고 경사판을 내린다. 유모차가 굴러 들어간다. 해수가 휠체어 자리에 유모차를 세우고 바퀴를 잠근다. 숨을 내쉰다. \"앱에 저상버스 표시가 있었네요. 이제 맨날 이거 봐야지.\"", "The driver nods and closes the door. Five minutes later, a low-floor bus. The driver kneels the bus and lowers the ramp. The stroller rolls straight in. Haesu parks it in the wheelchair space and locks the wheels. A long exhale. \"The app marks the low-floor buses. I'm checking that every time now.\""]],
       [["해수에게 어떻게 들면 좋을지 먼저 묻고, 해수가 앞바퀴, 당신이 뒷바퀴를 맡아 같이 올린다", "Ask Haesu first how they'd like to lift it, then take the back wheels while Haesu takes the front, and lift together"], 1, ["\"하나, 둘, 셋.\" 해수가 앞을 들고 당신이 뒤를 든다. 세 칸. 유모차 안 두 아기가 깔깔 웃는다. 놀이기구인 줄 안다. 뒤에 줄 서 있던 사람이 짐을 들어 준다. 기사님이 출발 전에 말한다. \"천천히 앉으세요. 안 갑니다.\"", "\"One, two, three.\" Haesu lifts the front, you lift the back. Three steps. The two babies in the stroller shriek with laughter. They think it's a ride. Someone from the line carries the diaper bag up. Before pulling out, the driver says, \"Take your time sitting down. I'm not going anywhere.\""]],
       [["말없이 유모차를 번쩍 들어 혼자 올려 준다", "Without a word, heave the stroller up the steps yourself"], 0, ["유모차가 기운다. 한쪽 아기가 놀라 울기 시작하고, 둘째가 따라 울고, 아기띠 속 셋째도 운다. 해수가 버스 안에서 셋을 달래느라 정신이 없다. 내릴 정류장을 지나친다. 해수가 작게 말한다. \"다음엔 그냥 집에 있을게요.\"", "The stroller tilts. One baby starts crying in surprise, then the second, then the third in the carrier. Haesu spends the ride trying to calm all three and misses the stop. Haesu says quietly, \"Next time I'll just stay home.\""]]]],
    [["도안 호수공원 화장실. 기저귀 교환대는 하나. 셋이 동시에 울기 시작한다. 냄새도 셋이다. 해수가 기저귀 가방을 뒤지다 물티슈를 떨어뜨린다. 문밖에 다음 사람이 서 있다.", "The restroom at Doan Lake Park. One changing table. All three start crying at once. All three need changing, too. Haesu digs through the diaper bag and drops the wipes. Someone is waiting outside the door."],
      [[["해수가 한 명씩 갈 동안, 나머지 둘은 당신이 유모차에서 흔들어 주겠다고 한다", "Offer to rock the other two in the stroller while Haesu changes them one at a time"], 1, ["당신이 유모차를 앞뒤로 민다. 노래는 모른다. 그냥 '봄, 솔, 담' 이름을 박자 맞춰 부른다. 둘이 조용해진다. 해수가 셋째를 안고 나와 웃는다. \"이름 노래네요. 저도 그거 써야겠다.\" 다음 사람에게 고개를 숙인다. \"오래 기다리셨죠.\"", "You push the stroller back and forth. You don't know any songs, so you just chant their names in rhythm: \"Bom, Sol, Dam.\" Two go quiet. Haesu comes out holding the third and laughs. \"A name song. I'm stealing that.\" Haesu bows to the person waiting. \"Sorry for the wait.\""]],
       [["다음엔 덜 헤매게, 기저귀 가방을 아기마다 한 칸씩 나눠 같이 다시 싸자고 한다", "So next time is easier, suggest repacking the diaper bag together with one pocket per baby"], 1, ["벤치에 가방을 엎는다. 봄은 노란 지퍼백, 솔은 초록, 담은 파랑. 기저귀 둘, 물티슈 하나, 여벌 옷 한 벌씩. 해수가 가방을 다시 멘다. \"색만 보고 꺼내면 되겠네.\" 그날 오후 두 번째 기저귀는 오 분 만에 끝난다.", "You dump the bag out on a bench. Bom gets the yellow zip bag, Sol green, Dam blue. Two diapers, one pack of wipes, one change of clothes each. Haesu shoulders the bag again. \"Now I just grab by color.\" That afternoon, the second round of diapers takes five minutes."]],
       [["사람들 기다리니 그냥 벤치에서 빨리 갈아 버리자고 한다", "Say people are waiting, so just change them fast on a bench outside"], 0, ["벤치는 바람이 분다. 아기들이 더 운다. 지나가던 사람이 한마디 한다. \"여기서 이러시면 안 되죠.\" 해수 얼굴이 빨개진다. 해수가 셋을 다 갈고 나서 유모차를 돌린다. 호수는 반 바퀴도 못 돈다.", "The bench is windy. The babies cry harder. A passerby remarks, \"You really shouldn't do that here.\" Haesu turns red, finishes all three, and turns the stroller around. You don't make it even halfway around the lake."]]]],
    [["관저동 주민센터. 해수가 다둥이 지원 서류를 들고 있다. 기저귀값 지원, 돌봄 도우미, 공공요금 감면. 서류가 아홉 장이다. 창구 번호표는 34번, 지금 12번. 유모차 안에서 봄이 몸을 비튼다.", "The Gwanjeo-dong community center. Haesu holds the forms for multiple-birth family support. Diaper subsidies, a childcare helper, utility discounts. Nine pages. Haesu's ticket is number 34. They're on 12. In the stroller, Bom starts squirming."],
      [[["해수가 서류를 쓰는 동안 당신이 유모차를 끌고 주민센터 앞을 한 바퀴씩 돈다", "While Haesu fills out the forms, walk the stroller in laps in front of the community center"], 1, ["네 바퀴째, 셋이 다 잠든다. 해수가 창구에서 손을 흔든다. 담당 직원이 서류를 넘기다 말한다. \"돌봄 도우미는 이번 달부터 바로 돼요. 일주일에 세 번.\" 해수가 유모차 쪽을 본다. 셋이 자는 걸 보고 그제야 웃는다.", "By the fourth lap, all three are asleep. Haesu waves from the counter. Flipping through the forms, the clerk says, \"The childcare helper can start this month. Three times a week.\" Haesu looks over at the stroller, sees all three asleep, and finally smiles."]],
       ["friend", 1, ["친구가 아기띠를 빌려 셋째를 안는다. 당신은 유모차를 맡는다. 해수 손이 처음으로 비었다. 해수가 서류 아홉 장을 이십 분 만에 쓴다. 나오면서 친구에게 말한다. \"세 번째 손이 생기니까 사람이 되네요.\" 친구가 말한다. \"화요일마다 올게요. 수업 없는 날이에요.\"", "Your friend borrows the carrier and takes the third baby. You take the stroller. For the first time, Haesu's hands are free. Haesu fills out all nine pages in twenty minutes and, walking out, tells your friend, \"With a third pair of hands, I feel human again.\" Your friend says, \"I'll come every Tuesday. No classes that day.\""]],
       [["서류가 너무 많으니 오늘은 그냥 접고 다음에 오자고 한다", "Say it's too many forms, so give up for today and come back another time"], 0, ["해수가 서류를 가방에 도로 넣는다. 다음엔 짝꿍 쉬는 날에 오자고. 짝꿍 쉬는 날은 셋이 다 열이 났다. 그다음엔 비가 왔다. 두 달이 간다. 도우미 신청 마감이 지난다.", "Haesu stuffs the forms back in the bag. Next time, on their partner's day off. On the day off, all three ran a fever. The time after that, it rained. Two months pass. The deadline for the childcare helper passes."]]]],
    [["밤 열한 시, 해수에게서 문자가 온다. '셋 다 장염이에요. 윤채는 밤 근무고. 토하고, 울고, 또 토하고. 빨래가 산이에요. 저 이틀 못 잤어요.' 사진 한 장. 빨래 바구니 세 개가 넘쳐 있다.", "11 p.m., a text from Haesu. \"All three have stomach bugs. Yunchae's on the night shift. Vomiting, crying, vomiting again. The laundry is a mountain. I haven't slept in two days.\" One photo: three overflowing laundry baskets."],
      [[["해수에게 아파트 단지 육아 단톡방에 도움을 청해 보자고 하고, 문장을 같이 쓴다", "Suggest Haesu ask the apartment complex parenting group chat for help, and write the message together"], 1, ["'세쌍둥이 해수예요. 셋 다 장염이라 이틀째 못 잤어요. 내일 오전에 두 시간만 아기 봐 주실 분 있을까요? 빨래도요.' 십 분 만에 답이 다섯 개. 다음 날 아침 아홉 시, 이웃 셋이 문을 두드린다. 한 명은 죽을 들고. 해수가 소파에서 세 시간을 잔다.", "\"This is Haesu with the triplets. All three have stomach bugs, and I haven't slept in two days. Could anyone watch them for just two hours tomorrow morning? And maybe help with laundry?\" Five replies in ten minutes. At nine the next morning, three neighbors knock. One brings rice porridge. Haesu sleeps on the couch for three hours."]],
       [["보건소 아픈 아이 돌봄 서비스와 밤 진료 소아과 번호를 찾아 해수 휴대폰에 저장해 준다", "Find the health center's sick-child care service and a night pediatric clinic, and save the numbers in Haesu's phone"], 1, ["밤 진료 소아과가 차로 십 분. 탈수 증상 표도 같이 저장한다. 소변 횟수, 입술, 눈물. 해수가 셋의 기저귀를 세며 표를 맞춰 본다. \"셋 다 괜찮은 쪽이에요.\" 다음 날 아침 아픈 아이 돌봄 선생님이 온다. 해수가 문자를 보낸다. '저 지금 샤워해요. 사흘 만에.'", "A night pediatric clinic, ten minutes by car. You save a dehydration checklist too: how often they pee, lips, tears. Haesu counts diapers for all three and checks the list. \"All three are on the okay side.\" The next morning a sick-child caregiver arrives. Haesu texts: \"Taking a shower right now. First time in three days.\""]],
       [["다들 그렇게 키운다고, 조금만 버티면 된다고 답장한다", "Text back that everyone raises kids like that, just hang in there a little longer"], 0, ["답장에 읽음 표시만 뜬다. 다음 날 오후, 해수가 담을 안고 계단에서 휘청인다. 크게 다치진 않았다. 저녁에 윤채가 근무를 바꾸고 들어온다. 해수가 말한다. \"버티는 거, 이틀이 끝이었어.\"", "The message shows as read, nothing else. The next afternoon, Haesu stumbles on the stairs holding Dam. No serious injury. That evening, Yunchae swaps shifts and comes home. Haesu says, \"Hanging in there only lasted two days.\""]]]],
    [["봄, 도안 호수공원 잔디밭. 셋이 이제 일어선다. 해수가 말한다. \"오늘 셋이 처음으로 같이 걸어 보려고요. 근데 셋이 다른 데로 가면 어떡하죠?\" 윤채도 오늘은 쉬는 날이다. 잔디 저편에서 유모차가 텅 비어 있다.", "Spring on the lawn at Doan Lake Park. All three can stand now. Haesu says, \"Today I want to see them walk together for the first time. But what if all three go different ways?\" Yunchae has the day off too. Across the grass, the stroller sits empty."],
      [[["어른 셋이 잔디밭에 둥글게 앉아, 아기 셋이 누구에게 걸어오든 받아 주자고 한다", "Suggest the three adults sit in a circle on the grass, and catch whoever toddles toward them"], 1, ["봄이 먼저 일어선다. 세 걸음 걷고 당신 무릎에 엎어진다. 솔은 윤채 쪽으로 다섯 걸음. 담은 해수에게 가다 방향을 틀어 빈 유모차로 간다. 다들 웃는다. 해수가 휴대폰을 들 생각도 못 한다. 나중에 말한다. \"사진은 못 찍었는데 다 기억나요.\"", "Bom stands first, takes three steps and topples into your lap. Sol takes five steps toward Yunchae. Dam heads for Haesu, then veers off toward the empty stroller. Everyone laughs. Haesu doesn't even think to lift a phone. Later Haesu says, \"No photos, but I remember all of it.\""]],
       [["오리 셋 이름표를 만들어 아기 옷에 붙이고, 첫 걸음 날짜를 적어 두자고 한다", "Suggest making three duckling name tags to pin on the babies' clothes, with today's date for their first steps"], 1, ["노랑 봄, 초록 솔, 파랑 담. 기저귀 가방 색 그대로다. 이름표 뒤에 오늘 날짜. 해수가 셋의 이름표를 하나씩 쓰다듬는다. 윤채가 말한다. \"이거 걸음마 앨범 첫 장에 붙이자.\" 그날 오후 호숫가를 지나는 사람들이 오리 셋에게 손을 흔든다.", "Yellow for Bom, green for Sol, blue for Dam, the same colors as the diaper bag pockets. Today's date on the back of each tag. Haesu touches each one. Yunchae says, \"Let's put these on the first page of the walking album.\" That afternoon, people passing by the lake wave at the three ducklings."]],
       [["셋이 동시에 걷는 영상을 찍자고, 될 때까지 다시 세워 보자고 한다", "Suggest filming all three walking at the same time, and standing them up again until it works"], 0, ["여섯 번째에 담이 운다. 일곱 번째에 솔이 주저앉는다. 해수가 휴대폰을 내려놓는다. \"오늘은 셋이 다 걸었는데, 제가 화면만 봤네요.\" 영상 속에는 아무도 같이 걷지 않는다.", "On the sixth try Dam cries. On the seventh, Sol plops down. Haesu puts the phone away. \"All three walked today, and I only watched the screen.\" In the video, nobody is walking together."]]]],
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.ducktag) K.bag.ITEMS.ducktag = { ic: "🐥", n: ["오리 셋 이름표", "The three duckling tags"], price: 0, buff: 10, d: ["노랑 봄, 초록 솔, 파랑 담. 해수가 하나 더 만들어 준 이름표. 들고 있으면 10분 동안 XP +10%.", "Yellow Bom, green Sol, blue Dam. A spare tag Haesu made for you. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("thr:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("threestroll:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🐥 관저동 정류장, 쌍둥이 유모차에 아기 둘, 아기띠에 하나. 버스 계단 앞에서 해수가 굳는다. \"이거... 어떻게 올리지.\"", "🐥 At a Gwanjeo-dong bus stop: two babies in a double stroller, one in a carrier. At the foot of the bus steps, Haesu freezes. \"How do I... get this up there.\""));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "threestroll"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("ducktag", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("아기 셋, 버스 한 대", "Three Babies, One Bus"));
      if (good) K.life?.add?.("social", 8);
      K.emit("threeStroll", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🐥", color: "#fef08a", t: L("아기 셋, 버스 한 대", "Three Babies, One Bus"), m: L(`${S.step + 1}/${N}장, 관저동 정류장과 도안 호수공원`, `Chapter ${S.step + 1}/${N}, A Gwanjeo-dong bus stop and Doan Lake Park`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "threestroll"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🐥 아기 셋, 버스 한 대", "🐥 Three Babies, One Bus"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("도안 호수공원 잔디밭, 노랑 초록 파랑 이름표를 단 아기 셋이 아장아장 걷는다. 유모차는 이제 짐 싣는 데 쓴다.", "On the Doan Lake Park lawn, three toddlers in yellow, green and blue tags walk on their own. The stroller mostly carries bags now."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 도안 관저에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Doan Gwanjeo and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orth:" + S.step + a) - mix("orth:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "threestroll-done";
            p.append(el("p", null, res.gift ? L("해수가 남은 천으로 이름표를 하나 더 만들어 준다. \"학생 것도 있어야지. 우리 넷째 손.\"", "Haesu makes one more tag from leftover fabric. \"You need one too. Our fourth pair of hands.\"") : L("해수가 말한다. \"대신 다 해 주지 않아도 돼요. 한 명만 같이 봐 주면, 나머지 둘은 제가 해요.\"", "Haesu says, \"You don't have to do it all. Watch just one with me, and I've got the other two.\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.threeStroll = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
