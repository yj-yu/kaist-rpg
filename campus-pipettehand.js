/* campus-pipettehand.js: 🩹 피펫 잡는 손. 신성동 연구단지 화학 연구원 스물일곱 살 류하(모두 지어낸 인물)는 여덟 달 전 실험실 화재로 얼굴 한쪽과 두 손에 화상을 입었다. 압박복과 장갑, 마스크로 가리고 집 밖에 거의 나가지 않는다. 화상 재활 선생님, 랩 동료 예준, 주인공과 함께 실험대로 돌아가는 시내 이야기 다섯 장.
   - 버스로 도룡 신성(doryong-sinseong)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 한여름 정류장의 장갑, 2장 구슬 옮기기, 3장 음악분수 앞 아이, 4장 다시 켜는 후드, 5장 연구단지 안전 교육. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 marbletray(류하의 구슬 연습판, 버프).
   이벤트 pipetteHand {step, good, done, warm}
   API: KRPG.pipetteHand = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.pipettehand.v1"  끄기 ?pipettehand=0, 시험 ?pipettehandany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]pipettehand=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.pipettehand.v1", ANY = /[?&]pipettehandany=1\b/.test(location.search), PLACE = "doryong-sinseong";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["한여름, 신성동 버스 정류장. 삼십삼 도. 벤치 끝에 앉은 사람이 긴소매에 살색 장갑, 마스크까지 했다. 류하다. 맞은편 아이가 엄마 손을 잡고 류하를 빤히 본다. 류하가 고개를 숙인다. 버스 도착 안내판이 '곧 도착'에서 멈춰 있다.", "Midsummer at a Sinseong-dong bus stop. Thirty-three degrees. At the end of the bench sits someone in long sleeves, skin-toned gloves and a mask: Ryuha. A kid across the way, holding a parent's hand, stares. Ryuha looks down. The arrival board is stuck on \"arriving soon.\""],
      [[["시선 대신 안내판 이야기를 꺼낸다. \"저거 십 분째 곧 도착이네요.\"", "Instead of looking, talk about the board: \"That's said 'arriving soon' for ten minutes.\""], 1, ["류하가 마스크 너머로 웃는다. \"이 노선은 원래 그래요. 연구소 출근할 때 맨날 탔어요.\" 버스가 온다. 같이 탄다. 류하가 창밖을 보며 말한다. \"여덟 달 만에 처음 타요. 집 밖에 나온 것도 거의 처음이고요.\" 정류장 셋을 지나 류하가 내린다. 화상 재활 병원 앞이다.", "Ryuha smiles behind the mask. \"This route's always like that. I rode it to the institute every day.\" The bus comes and you board together. Looking out the window, Ryuha says, \"First ride in eight months. First time out of the house, nearly.\" Three stops later Ryuha gets off in front of a burn rehabilitation hospital."]],
       [["덥지 않냐고 묻지 않고, 정류장 그늘 쪽 자리를 비켜 준다", "Don't ask if they're hot. Just move over and give them the shaded seat"], 1, ["류하가 그늘 쪽으로 옮겨 앉는다. 한참 뒤 작게 말한다. \"압박복이에요. 흉터가 부풀지 않게 하루 스물세 시간 입어야 해요. 일 년.\" 장갑 낀 손을 펴 본다. 손가락이 다 펴지지 않는다. \"화학 연구원이었어요. 아니, 이에요. 아직 휴직이라.\"", "Ryuha moves into the shade. After a while, quietly: \"It's a compression garment. Twenty-three hours a day so the scars don't swell. For a year.\" Ryuha tries to open a gloved hand; the fingers won't fully straighten. \"I was a chemist. Am, I mean. Still on leave.\""]],
       [["조심스럽게 어쩌다 다쳤는지 묻는다", "Gently ask how it happened"], 0, ["류하가 장갑 낀 손을 무릎 사이에 넣는다. \"...실험하다가요.\" 그게 다다. 버스가 오자 류하는 타지 않는다. 다음 버스를 기다린다. 당신이 탄 버스가 떠날 때 류하는 여전히 고개를 숙이고 있다.", "Ryuha tucks the gloved hands between their knees. \"...An experiment.\" That's all. When the bus comes Ryuha doesn't board, waiting for the next one instead. As your bus pulls away, Ryuha's head is still bowed."]]]],
    [["화상 재활 치료실. 작업 치료 선생님이 류하 손가락에 크림을 바르고 천천히 편다. 류하가 이를 악문다. \"목표가 뭐예요?\" 선생님이 묻는다. 류하가 한참 뒤 답한다. \"피펫이요. 마이크로 피펫을 다시 잡고 싶어요. 엄지로 눌러야 하는데, 엄지가 안 굽어요.\"", "The burn rehab therapy room. The occupational therapist rubs cream into Ryuha's fingers and slowly stretches them. Ryuha grits their teeth. \"What's your goal?\" the therapist asks. After a long pause: \"A pipette. I want to hold a micropipette again. You press with the thumb, and my thumb won't bend.\""],
      [[["피펫 동작을 닮은 연습을 같이 만들자고 한다. 엄지로 눌러 구슬 옮기기", "Suggest designing a practice that mimics pipetting together: moving marbles with a thumb-pressed dropper"], 1, ["선생님이 눈을 반짝인다. 스포이트, 물감 물, 칸 나뉜 얼음 틀. 엄지로 누르고, 빨고, 옮기고, 누른다. 첫날 열 칸. 일주일 뒤 마흔 칸. 류하가 얼음 틀 사진을 찍는다. \"실험 노트 같네요.\" 칸마다 날짜를 적기 시작한다.", "The therapist's eyes light up. A dropper, colored water, a divided ice tray. Press with the thumb, draw up, move, press. Ten cells the first day; forty a week later. Ryuha photographs the ice tray. \"It's like a lab notebook.\" Ryuha starts writing a date in each cell."]],
       [["랩 동료 예준에게 연락해, 연구실 피펫 하나를 빌려 와 집에서 물로 연습하자고 한다", "Suggest asking labmate Yejun to lend a lab pipette so Ryuha can practice with water at home"], 1, ["예준이 다음 날 피펫과 팁 한 상자를 들고 온다. 피펫 손잡이에 고무 밴드를 감아 두껍게 만들어 왔다. \"잡기 편하게.\" 류하가 물 100마이크로리터를 옮긴다. 흔들린다. 다시. 예준이 저울에 올린다. 98. \"합격.\" 둘이 웃는다. 여덟 달 만에 랩 이야기를 한다.", "Yejun shows up the next day with a pipette and a box of tips, the handle wrapped in rubber bands to make it thicker. \"Easier to grip.\" Ryuha moves 100 microliters of water. It wobbles. Again. Yejun puts it on a scale: 98. \"Pass.\" They both laugh, and for the first time in eight months they talk about the lab."]],
       [["아프면 무리하지 말고 손이 저절로 풀릴 때까지 쉬자고 한다", "Say don't push it if it hurts; rest until the hand loosens up on its own"], 0, ["류하가 연습을 쉰다. 그런데 화상 흉터는 쉬면 당기며 굳는다. 한 달 뒤 엄지가 더 안 굽는다. 선생님이 한숨을 쉰다. \"흉터는 기다려 주지 않아요.\" 처음부터 다시다.", "Ryuha takes a break from practice. But burn scars tighten and harden at rest. A month later the thumb bends even less. The therapist sighs. \"Scars don't wait for you.\" Back to square one."]]]],
    [["가을 저녁, 엑스포 다리 음악분수. 류하가 처음으로 사람 많은 곳에 나왔다. 마스크는 썼다. 분수 앞에서 꼬마 하나가 류하의 목덜미 흉터를 보고 크게 묻는다. \"저 사람 얼굴 왜 그래?\" 사람들이 돌아본다. 류하 어깨가 굳는다.", "An autumn evening at the Expo Bridge musical fountain. Ryuha has come somewhere crowded for the first time, mask on. By the fountain a little kid sees the scars on Ryuha's neck and asks loudly, \"What happened to that person's face?\" People turn. Ryuha's shoulders lock."],
      [[["류하에게 대답할지 고르게 하고, 하겠다면 옆에 쪼그려 앉아 같이 아이 눈높이를 맞춘다", "Let Ryuha decide whether to answer, and if so, crouch beside them at the kid's eye level"], 1, ["류하가 숨을 고르고 쪼그려 앉는다. \"불에 데었어. 지금은 안 아파. 만져 볼래?\" 아이가 장갑 낀 손을 조심스럽게 만진다. \"말랑해.\" \"응, 약 발라서.\" 아이가 손을 흔들고 간다. 류하가 일어나며 말한다. \"생각보다 별거 아니네요.\" 목소리가 떨린다. 그래도 분수 끝까지 본다.", "Ryuha takes a breath and crouches. \"I got burned. It doesn't hurt now. Want to touch?\" The kid carefully touches the gloved hand. \"It's squishy.\" \"Yeah, from the cream.\" The kid waves and goes. Standing up, Ryuha says, \"That was less of a big deal than I thought.\" Their voice shakes. Still, Ryuha stays for the whole fountain show."]],
       ["friend", 1, ["친구가 아이 옆에 쪼그려 앉아 자기 무릎 흉터를 보여 준다. \"나는 자전거 타다 넘어졌어. 이 사람은 불 때문이고. 흉터는 다 이야기가 있어.\" 아이가 자기 팔꿈치 딱지를 내민다. \"나도!\" 셋이 흉터 자랑을 한다. 류하가 마스크 안에서 웃음이 터진다. 그날 류하는 분수 사진을 찍어 예준에게 보낸다.", "Your friend crouches next to the kid and shows a knee scar. \"I fell off a bike. This person, it was fire. Every scar has a story.\" The kid holds out an elbow scab. \"Me too!\" The three of them show off scars. Ryuha bursts out laughing behind the mask, and that night sends Yejun a photo of the fountain."]],
       [["아이 엄마에게 아이 교육 좀 시키라고 한마디 한다", "Tell the kid's parent they should teach their kid better"], 0, ["아이 엄마가 얼굴을 붉히며 아이를 끌고 간다. 아이가 울기 시작한다. 사람들이 이번엔 당신과 류하를 본다. 류하가 마스크를 고쳐 쓰고 분수가 끝나기 전에 자리를 뜬다.", "Flushing, the kid's mom drags the kid away. The kid starts crying. Now people look at you and Ryuha. Ryuha adjusts the mask and leaves before the fountain show ends."]]]],
    [["겨울, 복직 첫 주. 연구소 3층 실험실. 류하가 문 앞에 선다. 그날 불이 났던 흄 후드는 새것으로 바뀌었다. 그래도 같은 자리다. 류하가 후드 스위치에 손을 뻗다 멈춘다. 숨이 가빠진다. 예준이 뒤에서 기다린다.", "Winter, the first week back. The third-floor lab at the institute. Ryuha stands at the door. The fume hood that caught fire that day has been replaced, but it's in the same spot. Ryuha reaches for the hood switch and stops, breathing fast. Yejun waits behind."],
      [[["후드 앞 안전 점검표를 류하가 직접 하나씩 소리 내어 읽으며 확인하게 하자고 한다", "Suggest Ryuha read the fume hood safety checklist aloud and check each item personally"], 1, ["\"소화기, 있음. 비상 샤워, 물 나옴. 새시 높이, 표시선 아래.\" 한 줄씩. 류하 목소리가 점점 또렷해진다. 마지막 줄. \"후드 풍속, 정상.\" 스위치를 켠다. 윙. 바람 소리. 류하가 장갑 낀 손을 후드 안에 넣고 피펫을 잡는다. 100마이크로리터. 흔들리지 않는다.", "\"Extinguisher: present. Emergency shower: running. Sash height: below the line.\" Line by line, Ryuha's voice grows clearer. The last line: \"Hood airflow: normal.\" The switch goes on. Whoosh. Ryuha puts a gloved hand into the hood and picks up the pipette. 100 microliters. Steady."]],
       [["첫날은 예준과 둘이 같이 후드를 켜고, 류하는 옆에서 기록만 하자고 한다", "Suggest that on day one Yejun turns on the hood with Ryuha, and Ryuha just takes notes alongside"], 1, ["예준이 스위치를 켠다. 류하는 실험 노트를 편다. 날짜, 온도, 풍속. 한 시간 뒤 류하가 노트를 덮는다. \"내일은 내가 켤게.\" 다음 날, 류하가 켠다. 예준은 옆에서 기록한다. 노트에 류하 글씨와 예준 글씨가 번갈아 적힌다.", "Yejun flips the switch. Ryuha opens the lab notebook: date, temperature, airflow. An hour later Ryuha closes it. \"I'll turn it on tomorrow.\" The next day Ryuha does, and Yejun takes the notes. In the notebook, Ryuha's handwriting and Yejun's alternate."]],
       [["무서우면 후드 없는 다른 실험실로 옮겨 달라고 하자고 한다", "Suggest asking to transfer to a lab with no fume hoods if it's scary"], 0, ["류하가 계산 쪽 연구실로 옮긴다. 컴퓨터 앞에 앉는다. 피펫은 서랍에 들어간다. 석 달 뒤 류하가 예준에게 말한다. \"나 원래 손으로 하는 거 좋아했는데.\" 구슬 연습판은 먼지가 쌓인다.", "Ryuha transfers to a computational lab and sits at a computer. The pipette goes in a drawer. Three months later Ryuha tells Yejun, \"I used to love working with my hands.\" Dust gathers on the marble practice tray."]]]],
    [["봄. 압박복을 벗는 날이 다가온다. 연구단지 안전 담당자가 류하에게 연락한다. \"올해 신입 연구원 안전 교육, 이야기 좀 해 주실 수 있어요? 거절하셔도 괜찮아요.\" 류하가 거울 앞에 선다. 마스크를 벗은 얼굴.", "Spring. The day the compression garment comes off is near. The research complex safety officer contacts Ryuha. \"Would you speak at this year's new-researcher safety training? It's fine to say no.\" Ryuha stands in front of the mirror, mask off."],
      [[["마스크 없이 강단에 서서, 그날 놓친 점검 한 줄 이야기를 하자고 한다", "Suggest standing at the podium without the mask and telling them about the one checklist line missed that day"], 1, ["강당에 신입 연구원 이백 명. 류하가 마스크 없이 선다. \"그날 저는 새시를 표시선 위로 올려 둔 채 자리를 비웠어요. 삼 분이었어요.\" 조용하다. 류하가 장갑을 벗고 손을 보여 준다. \"이 손으로 다시 피펫을 잡기까지 열 달 걸렸어요. 점검표 한 줄은 십 초예요.\" 그날 연구단지 점검표에 '새시 높이' 칸이 맨 위로 올라간다.", "Two hundred new researchers fill the auditorium. Ryuha stands there without a mask. \"That day I left the sash above the line and stepped away. Three minutes.\" Silence. Ryuha takes off the gloves and shows their hands. \"It took ten months for these hands to hold a pipette again. A checklist line takes ten seconds.\" That day \"sash height\" moves to the top of the complex's checklist."]],
       [["화상 재활 병원 대기실에 구슬 연습판과 류하 이야기 쪽지를 두자고 한다", "Suggest leaving the marble practice tray and a note with Ryuha's story in the burn rehab waiting room"], 1, ["얼음 틀 연습판에 류하 글씨 쪽지가 붙는다. '첫날 열 칸, 일주일 뒤 마흔 칸. 흉터는 기다려 주지 않지만, 손은 따라와요.' 한 달 뒤 선생님이 사진을 보낸다. 손에 붕대를 감은 소방관이 연습판 앞에 앉아 있다. 칸마다 날짜가 적혀 있다.", "A note in Ryuha's handwriting goes on the ice-tray practice board: \"Ten cells on day one, forty a week later. Scars don't wait, but hands catch up.\" A month later the therapist sends a photo: a firefighter with bandaged hands sitting at the board. Every cell has a date."]],
       [["흉터 레이저 시술을 다 받고 나서 사람들 앞에 서자고 한다", "Suggest finishing laser scar treatment before facing people"], 0, ["류하가 교육을 거절한다. 시술 예약은 일 년 뒤다. 그동안 류하는 다시 마스크를 쓴다. 교육 자료엔 류하 이야기 대신 '실험실 화재 사례 1'이라는 한 줄만 들어간다.", "Ryuha turns down the talk. The treatment appointment is a year away, and meanwhile Ryuha goes back to the mask. The training materials get a single line, \"Lab fire case 1,\" instead of Ryuha's story."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.marbletray) K.bag.ITEMS.marbletray = { ic: "🩹", n: ["류하의 구슬 연습판", "Ryuha's marble practice tray"], price: 0, buff: 10, d: ["칸마다 날짜가 적힌 얼음 틀. 첫날 열 칸, 일주일 뒤 마흔 칸. 들고 있으면 10분 동안 XP +10%.", "An ice tray with a date in every cell. Ten cells on day one, forty a week later. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("pip:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("pipettehand:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🩹 한여름 신성동 정류장, 긴소매에 장갑과 마스크를 한 류하가 고개를 숙인다.", "🩹 At a midsummer Sinseong-dong bus stop, Ryuha sits head down in long sleeves, gloves and a mask."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "pipettehand"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("marbletray", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("피펫 잡는 손", "Hands on the Pipette"));
      if (good) K.life?.add?.("social", 8);
      K.emit("pipetteHand", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🩹", color: "#fda4af", t: L("피펫 잡는 손", "Hands on the Pipette"), m: L(`${S.step + 1}/${N}장, 신성동 정류장, 화상 재활 병원, 연구소 실험실`, `Chapter ${S.step + 1}/${N}, A Sinseong-dong bus stop, a burn rehab hospital and an institute lab`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "pipettehand"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🩹 피펫 잡는 손", "🩹 Hands on the Pipette"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("연구단지 실험실 점검표 맨 윗줄은 이제 '새시 높이'. 류하 글씨다.", "The top line of the research complex lab checklist now reads \"sash height,\" in Ryuha's handwriting."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 도룡 신성에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Doryong Sinseong and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orpi:" + S.step + a) - mix("orpi:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "pipettehand-done";
            p.append(el("p", null, res.gift ? L("류하가 얼음 틀 연습판을 건넨다. \"이제 나는 진짜 피펫 써요. 이건 당신 거.\"", "Ryuha hands you the ice-tray practice board. \"I use a real pipette now. This one's yours.\"") : L("예준이 말한다. \"대신 다 해 주지 말고, 류하가 스위치 켤 때까지 옆에 있어 주면 돼요.\"", "Yejun says, \"Don't do it for Ryuha. Just stay nearby until Ryuha flips the switch.\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.pipetteHand = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
