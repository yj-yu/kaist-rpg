/* campus-sortboard.js: ♻️ 골목 분리수거 그림판. 유성 봉명동 원룸 골목 전봇대 밑에 요일 안 맞춘 쓰레기 봉투가 쌓이자, 통장 옥선 할머니, 연구원 가족의 아이 마리암, 원룸 사는 대학원생 태오(모두 지어낸 인물)와 주인공이 글 대신 그림으로 된 분리수거 안내판을 만드는 시내 이야기 다섯 장.
   - 버스로 유성 도심(yuseong-center)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 전봇대 밑, 2장 무엇이 어려운가, 3장 그림판, 4장 첫 배출일 밤, 5장 옆 골목. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 sort_wheel(요일 색 바퀴, 버프).
   이벤트 sortBoard {step, good, done, warm}
   API: KRPG.sortBoard = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.sortboard.v1"  끄기 ?sortboard=0, 시험 ?sortboardany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]sortboard=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.sortboard.v1", ANY = /[?&]sortboardany=1\b/.test(location.search), PLACE = "yuseong-center";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["봉명동 원룸 골목, 전봇대 밑. 요일 안 맞춘 쓰레기 봉투가 무릎 높이로 쌓였다. 통장 옥선 할머니가 매직으로 쓴 경고문을 들고 있다. '외국인 쓰레기 무단 투기 금지.' 옆에서 아홉 살 마리암이 그 글을 소리 내어 읽다가 멈춘다. \"우리 엄마도 헷갈렸는데. 일부러 그런 거 아니에요.\"", "An alley of studio flats in Bongmyeong-dong, under a utility pole. Trash bags put out on the wrong days are piled knee-high. Okseon, the neighborhood unit leader, holds a sign written in marker: \"No illegal dumping by foreigners.\" Nine-year-old Maryam reads it aloud beside them, then stops. \"My mom got confused too. Not on purpose.\""],
      [[["경고문은 잠깐 미루고, 내일 아침 누가 언제 봉투를 내놓는지 같이 지켜보자고 한다", "Hold off on the sign and suggest watching together tomorrow morning to see who puts bags out and when"], 1, ["새벽 여섯 시부터 아홉 시까지 전봇대 맞은편 계단에 앉는다. 봉투 아홉 개 가운데 여섯 개는 밤새 실험하고 들어온 원룸 학생들 것이다. 옥선 할머니가 경고문을 둘둘 만다. \"우리 동네 애들이 더 많네.\"", "From six to nine a.m., you sit on the steps across from the pole. Of nine bags, six come from studio-flat students back from overnight lab work. Okseon rolls up the sign. \"Most of them are our own neighborhood kids.\""]],
       [["마리암에게 엄마가 무엇이 헷갈렸는지 물어본다", "Ask Maryam what exactly confused their mom"], 1, ["마리암이 손가락을 꼽는다. \"요일이요. 봉투 사는 데요. 병에 붙은 비닐이요.\" 옥선 할머니가 경고문 뒷면에 받아 적는다. 세 줄이 금세 일곱 줄이 된다. \"이거 나도 가끔 헷갈리는데.\"", "Maryam counts on their fingers. \"Which days. Where to buy the bags. The plastic wrap on bottles.\" Okseon writes it on the back of the sign. Three lines quickly become seven. \"I mix these up sometimes too.\""]],
       [["경고문을 같이 붙인다", "Help put up the sign"], 0, ["경고문이 전봇대에 붙는다. 마리암이 고개를 숙이고 지나간다. 다음 날 아침에도 봉투는 그대로 쌓여 있다. 경고문 위에 누가 '누구 거냐'라고 덧써 놓았다.", "The sign goes up on the pole. Maryam walks past with their head down. Next morning the bags are piled the same. Someone has scrawled \"whose is this?\" over the sign."]]]],
    [["통장 사무실 앞 평상. 구청 분리수거 안내문을 펼친다. 글자가 빽빽하고 표가 세 쪽이다. 마리암 엄마는 사전을 켠 휴대폰을 들고 있고, 대학원생 태오는 눈을 비빈다. \"저는 밤 열두 시에 들어와요. 오늘이 무슨 요일인지도 몰라요.\"", "A wooden platform outside the unit office. You spread out the district recycling guide: dense text, a three-page table. Maryam's mom holds a phone with a dictionary open, and grad student Taeo rubs their eyes. \"I get home at midnight. I don't even know what day it is.\""],
      [[["글 대신 그림으로, 요일마다 색을 정한 큰 판을 하나 만들자고 한다", "Suggest one big board made of pictures instead of text, with a color for each day"], 1, ["옥선 할머니가 달력을 넘긴다. \"월수금은 일반, 화목은 재활용이니까.\" 태오가 공책에 동그라미를 그려 칸을 나눈다. 일반은 회색, 재활용은 파랑, 음식물은 초록. 마리암 엄마가 처음으로 웃는다. \"이건 사전 안 켜도 돼요.\"", "Okseon flips the calendar. \"General trash Monday, Wednesday, Friday; recycling Tuesday, Thursday.\" Taeo draws a circle in a notebook and splits it into slices: gray for general, blue for recycling, green for food waste. Maryam's mom smiles for the first time. \"I don't need the dictionary for this.\""]],
       [["판 아래쪽에 마리암이 엄마 나라 말로 한 줄씩 적게 하자고 한다", "Suggest letting Maryam add a line in their mom's language under each picture"], 1, ["마리암이 연필을 쥔다. 한국어 한 줄, 엄마 말 한 줄. 옥선 할머니가 낯선 글자를 들여다본다. \"이게 '화요일'이야? 예쁘네.\" 마리암 엄마가 골목 다른 집 두 곳에도 같은 말을 쓴다고 알려 준다.", "Maryam grips a pencil: a line in Korean, a line in their mom's language. Okseon peers at the unfamiliar script. \"That says Tuesday? Pretty.\" Maryam's mom mentions two other homes in the alley speak it too."]],
       [["구청 안내문을 몇 장 더 복사해 골목마다 붙이자고 한다", "Suggest photocopying more district guides and posting one in every alley"], 0, ["복사한 안내문 열 장이 전봇대마다 붙는다. 사흘 뒤 비에 젖어 글자가 번진다. 태오가 그 앞을 지나며 휴대폰만 본다.", "Ten photocopied guides go up on every pole. Three days later rain smears the ink. Taeo walks past looking only at their phone."]]]],
    [["그림판 만드는 날. 통장 사무실 평상에 합판 한 장, 물감, 테이프. 옥선 할머니가 페트병을 그리다 붓을 놓는다. \"그림으로 그리니까 라벨 떼라는 걸 어떻게 보여 주지?\"", "Board-making day. On the platform: a sheet of plywood, paint, tape. Okseon is painting a plastic bottle and puts down the brush. \"How do you show 'peel off the label' in a picture?\""],
      [[["그림 옆에 진짜 물건을 붙이자고 한다. 라벨 뗀 병, 납작하게 접은 상자, 종량제 봉투 한 장", "Suggest attaching real objects next to the pictures: a label-free bottle, a flattened box, one official trash bag"], 1, ["태오가 라벨 뗀 병을 반으로 잘라 판에 붙인다. 옥선 할머니가 봉투 옆에 화살표를 그리고 쓴다. '편의점, 시장 입구 가게.' 마리암이 손으로 만져 본다. \"이건 엄마가 바로 알겠다.\"", "Taeo cuts a label-free bottle in half and fixes it to the board. Next to the bag, Okseon draws an arrow: \"Corner store, shop at the market entrance.\" Maryam touches it. \"Mom will get this right away.\""]],
       ["friend", 1, ["친구가 학교 디자인 동아리 둘을 데려온다. 대학생들이 그림을 손가락 크기 아이콘으로 다시 그리고, 요일 색 바퀴를 판 한가운데 돌아가게 박는다. 옥선 할머니가 바퀴를 돌려 본다. \"오늘은 파랑. 이거 재미있네.\" 마리암이 바퀴를 열 번 돌린다.", "Your friend brings two people from the campus design club. They redraw the pictures as finger-sized icons and pin a turning day-color wheel to the middle of the board. Okseon spins it. \"Today's blue. This is fun.\" Maryam spins it ten more times."]],
       [["빠짐없이 다 넣자고, 구청 표 세 쪽을 판 하나에 옮긴다", "Insist on including everything and copy all three pages of the district table onto the board"], 0, ["판이 깨알 글씨로 가득 찬다. 마리암이 판 앞에 서서 한참 보다가 말한다. \"어디부터 봐요?\" 옥선 할머니가 안경을 벗는다.", "The board fills up with tiny print. Maryam stands in front of it for a long time. \"Where do I start?\" Okseon takes off their glasses."]]]],
    [["첫 화요일 밤. 전봇대 옆에 그림판이 섰다. 밤 열한 시, 재활용 봉투가 가지런히 놓인다. 그런데 회색 일반 봉투 두 개가 또 그 옆에 있다. 옥선 할머니가 한숨을 쉰다. \"역시 안 되나.\"", "The first Tuesday night. The picture board stands by the pole. At eleven p.m., recycling bags are lined up neatly. But two gray general-trash bags sit beside them again. Okseon sighs. \"Guess it doesn't work.\""],
      [[["봉투 두 개를 판 옆으로 옮겨 두고, 그림 쪽지를 붙인다. '이 봉투는 수요일 밤에 만나요'", "Move the two bags beside the board and tape on a picture note: \"See you Wednesday night\""], 1, ["다음 날 밤, 쪽지 붙은 봉투가 없어졌다. 수요일 밤 아홉 시, 같은 봉투 둘이 제자리에 놓인다. 봉투에 작은 글씨가 남아 있다. '고마워요. 이사 온 지 사흘이에요.' 옥선 할머니가 쪽지를 판에 붙여 둔다.", "Next night the tagged bags are gone. Wednesday at nine p.m., the same two bags appear in the right spot. Small handwriting on one: \"Thanks. Moved in three days ago.\" Okseon pins the note to the board."]],
       [["태오에게 원룸 건물 단체 대화방에 전날 밤 아홉 시 알림 짝꿍을 만들자고 한다", "Suggest Taeo set up a 9 p.m. reminder buddy in the studio building's group chat the night before"], 1, ["태오가 그림판 사진을 대화방에 올린다. '내일 파랑.' 다음 주부터는 이웃이 돌아가며 올린다. 마리암 엄마도 한 번 맡는다. '내일 초록.' 사진 밑에 엄지 이모티콘이 열둘 달린다.", "Taeo posts a photo of the board in the chat: \"Tomorrow: blue.\" From the next week, neighbors take turns. Maryam's mom takes a turn too: \"Tomorrow: green.\" Twelve thumbs-up appear under it."]],
       [["봉투를 뜯어 영수증으로 주인을 찾자고 한다", "Suggest tearing open the bags to find the owner from receipts"], 0, ["옥선 할머니가 봉투 하나를 뜯는다. 골목에 냄새가 퍼진다. 창문 몇 개가 닫힌다. 다음 주엔 봉투가 아예 옆 골목에 놓인다.", "Okseon tears open a bag. The smell spreads down the alley. A few windows slam shut. The next week the bags turn up in the next alley over."]]]],
    [["한 달 뒤. 전봇대 밑은 비어 있다. 그림판 요일 바퀴는 손때가 묻어 반질반질하다. 옥선 할머니가 손짓한다. 옆 골목 통장이 줄자를 들고 판 크기를 재고 있다. \"이거 우리도 만들려고. 어떻게 시작했어요?\"", "A month later. The space under the pole is empty. The day wheel on the board is polished smooth by hands. Okseon waves you over: the unit leader from the next alley is measuring the board with a tape measure. \"We want one too. How did you start?\""],
      [[["마리암과 옥선 할머니가 '골목 분리수거 짝'이 되어 옆 골목 판 만들기를 이끌게 한다", "Have Maryam and Okseon become an \"alley sorting pair\" and lead the next alley's board"], 1, ["마리암이 다른 말 한 줄을 맡고, 옥선 할머니가 페트병을 맡는다. 옆 골목 판엔 말이 네 줄이다. 옥선 할머니가 경고문 뒷면에 적어 둔 일곱 줄을 꺼내 보여 준다. \"처음엔 이거 붙이려고 했잖아. 창피해서 원.\"", "Maryam handles the extra language line, Okseon handles the bottles. The next alley's board has four languages. Okseon pulls out the seven lines from the back of the old sign. \"I was going to post this, remember? How embarrassing.\""]],
       [["그림판 사진과 만든 방법을 정리해 주민센터에 보내 다른 골목도 쓰게 한다", "Write up the board and how it was made and send it to the community center for other alleys to use"], 1, ["주민센터 직원이 답장을 보낸다. '다음 달 통장 회의에서 보여 드려도 될까요?' 회의 날, 봉명동 통장 열두 명이 요일 바퀴를 돌려 본다. 마리암이 맨 앞에서 설명한다. \"파랑은 화요일이에요.\"", "A community center worker replies: \"May we show this at next month's unit leaders' meeting?\" At the meeting, twelve Bongmyeong-dong unit leaders take turns spinning the day wheel. Maryam explains up front: \"Blue is Tuesday.\""]],
       [["깨끗해졌으니 이제 판은 떼도 되겠다고 한다", "Say it's clean now, so the board can come down"], 0, ["판을 떼고 이 주 뒤, 전봇대 밑에 봉투가 다시 하나둘 쌓인다. 새 학기에 이사 온 학생들 것이다. 옥선 할머니가 창고에서 판을 다시 꺼낸다.", "Two weeks after the board comes down, bags start piling under the pole again: new students who moved in for the semester. Okseon drags the board back out of storage."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.sort_wheel) K.bag.ITEMS.sort_wheel = { ic: "♻️", n: ["요일 색 바퀴", "A day-color wheel"], price: 0, buff: 10, d: ["봉명동 골목 분리수거 그림판에서 떼어 온 손바닥만 한 요일 색 바퀴. 오늘은 무슨 색? 들고 있으면 10분 동안 XP +10%.", "A palm-sized day-color wheel from the Bongmyeong-dong alley sorting board. What color is today? +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("sor:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("sortboard:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("♻️ 봉명동 원룸 골목 전봇대 밑, 옥선 할머니가 매직으로 쓴 경고문을 들고 서 있다.", "♻️ Under a utility pole in a Bongmyeong-dong studio alley, Okseon stands holding a sign written in marker."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "sortboard"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("sort_wheel", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("골목 분리수거 그림판", "The Alley Sorting Board"));
      if (good) K.life?.add?.("social", 8);
      K.emit("sortBoard", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "♻️", color: "#7dd3fc", t: L("골목 분리수거 그림판", "The Alley Sorting Board"), m: L(`${S.step + 1}/${N}장, 봉명동 원룸 골목`, `Chapter ${S.step + 1}/${N}, A studio-flat alley in Bongmyeong-dong`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "sortboard"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("♻️ 골목 분리수거 그림판", "♻️ The Alley Sorting Board"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("봉명동 골목 전봇대 옆 그림판의 요일 바퀴가 손때로 반질반질하다. 오늘은 파랑.", "The day wheel on the board by the Bongmyeong-dong pole is polished smooth by hands. Today is blue."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 유성 도심에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to central Yuseong and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orso:" + S.step + a) - mix("orso:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "sortboard-done";
            p.append(el("p", null, res.gift ? L("마리암이 손바닥만 한 바퀴를 내민다. \"남는 거 하나 만들었어요. 기숙사 문에 붙여요. 오늘은 무슨 색이게요?\"", "Maryam holds out a palm-sized wheel. \"I made a spare. Stick it on your dorm door. Guess what color today is?\"") : L("옥선 할머니가 바퀴를 돌린다. \"내일은 초록이야. 잊지 말고!\"", "Okseon spins the wheel. \"Tomorrow's green. Don't forget!\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.sortBoard = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
