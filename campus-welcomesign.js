/* campus-welcomesign.js: 🚼 문 앞 종이. 관저동 상가 2층 작은 카페, 사장 재희(지어낸 인물)가 문에 '노키즈존' 종이를 붙였다. 지난달 아이가 뜨거운 라떼를 엎었고, 다행히 다치진 않았지만 재희 손이 아직 떨린다. 오늘 아침, 유모차를 민 라임이 종이를 보고 돌아섰다. 두 살 토리가 카페 창문의 고양이 그림을 가리키며 울었다. 주인공과 함께하는 시내 이야기 다섯 장.
   - 버스로 도안, 관저(doan-gwanjeo)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 문 앞 종이, 2장 뜨거운 잔, 3장 아이 오전, 4장 우는 소리, 5장 새 종이. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 lidcup(뚜껑 컵, 버프).
   이벤트 welcomeSign {step, good, done, warm}
   API: KRPG.welcomeSign = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.welcomesign.v1"  끄기 ?welcomesign=0, 시험 ?welcomesignany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]welcomesign=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.welcomesign.v1", ANY = /[?&]welcomesignany=1\b/.test(location.search), PLACE = "doan-gwanjeo";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["관저동 상가 2층 계단참. 라임이 유모차를 계단 밑에 세워 두고 토리를 안고 서 있다. 카페 문에 종이 한 장. '노키즈존.' 라임이 말한다. \"여기가 동네에서 유일하게 조용한 카페였어요. 애 재우고 십 분 앉아 있던 데.\" 문 안에서 재희가 컵을 닦는다. 눈이 마주친다. 둘 다 피한다.", "The stairwell landing of a Gwanjeo-dong shopping building, second floor. Raim has parked the stroller downstairs and stands holding Tori. On the cafe door, a sheet of paper: 'No Kids Zone.' Raim says, \"This was the only quiet cafe in the neighborhood. Where I'd sit ten minutes after getting the baby to sleep.\" Inside, Jaehui is wiping cups. Their eyes meet. Both look away."],
      [[["카페에 들어가 재희에게 왜 종이를 붙였는지 먼저 물어보자고 한다", "Suggest going into the cafe and asking Jaehui first why the sign went up"], 1, ["재희가 손을 내민다. 손등에 아직 붉은 자국. \"지난달에 아이가 테이블 잡고 일어서다가 라떼를 엎었어요. 제가 손으로 막았어요. 애 얼굴로 갈 뻔했어요. 그날 밤 잠을 못 잤어요. 애가 싫은 게 아니에요. 무서운 거예요.\"", "Jaehui holds out a hand. A red mark still on the back of it. \"Last month a kid pulled up on the table and knocked over a latte. I blocked it with my hand. It almost went on the kid's face. I couldn't sleep that night. It's not that I dislike kids. I'm scared.\""]],
       [["라임과 계단참에서 잠깐 이야기하자고 한다. 이 카페가 라임에게 어떤 곳이었는지", "Suggest talking with Raim on the landing for a bit: what this cafe meant to Raim"], 1, ["라임이 말한다. \"출산하고 일 년 동안 어른이랑 말한 게 여기 사장님이랑 '따뜻한 라떼요' 한 마디였어요. 그게 하루 중 제일 사람 같은 시간이었어요.\" 토리가 고양이 그림을 가리킨다. \"냥!\" 라임이 웃는다. 울 것 같은 얼굴로.", "Raim says, \"For a year after giving birth, the only adult conversation I had was 'one hot latte' with the owner here. It was the most human part of my day.\" Tori points at the cat drawing. \"Meow!\" Raim smiles, looking close to tears."]],
       [["동네 육아 단톡방에 이 카페 가지 말자고 올리자고 한다", "Suggest posting in the neighborhood parents' group chat that everyone should boycott this cafe"], 0, ["단톡방이 들끓는다. 별점 하나짜리 후기가 쌓인다. 재희가 카페 문을 일찍 닫는다. 다음 날 종이 밑에 한 줄이 더 붙는다. '후기 테러 사절.' 라임은 그 카페 앞을 지나갈 때 고개를 돌린다.", "The chat boils over. One-star reviews pile up. Jaehui closes early. The next day another line appears under the sign: 'No review bombing.' Raim turns their head away every time they walk past."]]]],
    [["재희와 라임이 처음으로 같은 테이블에 앉았다. 토리는 라임 무릎 위. 재희가 말한다. \"아이가 오면 무슨 일이 생길지 몰라서 무서운 거예요. 막을 방법이 있으면 저도 종이 떼고 싶어요.\"", "Jaehui and Raim sit at the same table for the first time. Tori is on Raim's lap. Jaehui says, \"It's not knowing what might happen when kids come in that scares me. If there were a way to prevent it, I'd take the sign down too.\""],
      [[["뜨거운 음료는 무조건 뚜껑 컵에, 아이 손 닿는 테이블 가장자리엔 잔을 두지 않기로 같이 정하자고 한다", "Suggest they agree together: hot drinks always in lidded cups, and no cups on table edges within a child's reach"], 1, ["재희가 뚜껑 컵 한 줄을 꺼낸다. 라임이 말한다. \"그리고 잔은 테이블 안쪽으로. 그건 부모가 지킬게요.\" 재희가 냅킨에 적는다. '뜨거운 건 뚜껑. 잔은 안쪽.' \"두 줄이면 되네요. 생각보다.\"", "Jaehui brings out a stack of lidded cups. Raim says, \"And cups go toward the middle of the table. Parents can handle that part.\" Jaehui writes on a napkin: 'Hot drinks lidded. Cups toward the middle.' \"Just two lines. Fewer than I thought.\""]],
       [["카페 한쪽 창가에 매트와 낮은 의자를 둔 작은 자리를 만들자고 한다. 뜨거운 잔은 그 자리에 안 가게", "Suggest a small corner by the window with a mat and low chairs, a spot hot drinks never go to"], 1, ["창가 구석에 매트 하나, 낮은 의자 둘, 고양이 그림책 셋. 재희가 작은 팻말을 단다. '꼬마 자리. 뜨거운 잔은 여기 오지 않아요.' 토리가 매트 위에서 그림책을 편다. \"냥!\" 재희가 처음으로 토리에게 웃는다.", "In the window corner: one mat, two low chairs, three cat picture books. Jaehui hangs a little sign: 'Kids' corner. Hot drinks don't come here.' Tori opens a picture book on the mat. \"Meow!\" For the first time, Jaehui smiles at Tori."]],
       [["사고 나면 부모 책임이라는 각서를 받고 아이를 받자고 한다", "Suggest letting kids in only if parents sign a waiver saying accidents are their responsibility"], 0, ["카운터에 각서 한 장. 라임이 읽다가 펜을 내려놓는다. \"이걸 쓰고 커피를 마셔야 해요?\" 각서는 일주일 동안 한 장도 채워지지 않는다. 재희 손은 여전히 떨린다. 종이도 그대로다.", "A waiver on the counter. Raim reads it and sets the pen down. \"I have to sign this to drink a coffee?\" Not one waiver gets signed in a week. Jaehui's hand still shakes. The sign stays too."]]]],
    [["시험해 보기로 한다. 일주일에 이틀, 화요일과 목요일 오전은 '아이 오전'. 첫 화요일 아침, 재희가 문 앞 종이를 반쯤 뗐다가 다시 붙인다. \"사람들이 안 오면 어떡하죠. 아니면 너무 많이 오면요.\"", "They decide to try it: two mornings a week, Tuesday and Thursday, are 'kids' mornings'. First Tuesday, Jaehui peels the sign halfway off, then sticks it back. \"What if nobody comes? Or what if too many come?\""],
      [[["라임이 아는 부모 셋만 먼저 초대해서 작게 시작하자고 한다", "Suggest Raim invite just three parents they know, and start small"], 1, ["오전 열 시. 유모차 넷이 계단 밑에 나란히. 부모 넷, 아이 넷. 뜨거운 잔은 다 뚜껑. 꼬마 자리에서 아이들이 그림책을 돌려 본다. 열한 시 반, 라임이 말한다. \"이 년 만에 커피를 식기 전에 마셨어요.\" 재희가 웃는다.", "Ten a.m. Four strollers lined up downstairs. Four parents, four kids. Every hot drink lidded. In the kids' corner, the children pass picture books around. At eleven thirty Raim says, \"First time in two years I finished a coffee before it got cold.\" Jaehui laughs."]],
       ["friend", 1, ["친구가 말한다. \"우리 학교 아동학과 동아리가 놀이 봉사 하거든. 아이 오전에 한 명씩 와서 그림책 읽어 줄 수 있대.\" 목요일, 대학생 하나가 꼬마 자리에 앉아 고양이 그림책을 읽는다. 아이 여섯이 모인다. 부모들이 커피를 마신다. 재희가 계산대에서 그 장면을 사진으로 찍는다.", "Your friend says, \"My school's child studies club does play volunteering. They could send someone to read picture books on kids' mornings.\" Thursday, a college student sits in the kids' corner reading a cat book. Six kids gather. Parents drink coffee. From the counter, Jaehui takes a photo of the scene."]],
       [["하는 김에 크게 하자고, 동네 육아 카페에 '아이 환영 카페' 홍보를 돌리자고 한다", "Say go big: advertise it as a 'kid-welcome cafe' on the neighborhood parenting forum"], 0, ["화요일 오전, 유모차 열한 대. 계단참이 막힌다. 아이들이 테이블 사이를 뛴다. 재희가 뚜껑 컵을 다 쓰고 머그잔을 꺼낸다. 열한 시, 재희가 카운터 뒤에서 손을 떤다. 목요일 아이 오전은 취소된다.", "Tuesday morning: eleven strollers. The landing is blocked. Kids run between tables. Jaehui runs out of lidded cups and brings out mugs. At eleven, Jaehui's hands are shaking behind the counter. Thursday's kids' morning is canceled."]]]],
    [["세 번째 주 목요일. 토리가 갑자기 운다. 크게. 오 분째. 창가에서 노트북을 펴고 일하던 손님이 일어난다. \"사장님, 여기 일하는 사람도 있어요.\" 라임이 토리를 안고 얼굴이 빨개진다. 재희가 주인공을 본다.", "Week three, Thursday. Tori suddenly starts crying. Loudly. For five minutes. A customer working on a laptop by the window stands up. \"Excuse me, some of us are working here.\" Raim, holding Tori, turns red. Jaehui looks at the player."],
      [[["재희가 그 손님에게 아이 오전 시간을 차분히 알려 드리고, 음료 한 잔을 내며 다른 요일을 권하자고 한다", "Suggest Jaehui calmly explain the kids' morning schedule to that customer, offer a drink on the house, and suggest the other weekdays"], 1, ["재희가 말한다. \"화요일, 목요일 오전은 아이 오전이에요. 미리 못 알려 드려 죄송해요. 이거 드시고, 월수금 오전은 조용해요.\" 손님이 잔을 받는다. \"아, 그런 거였어요?\" 다음 월요일, 그 손님이 다시 온다. 노트북과 함께.", "Jaehui says, \"Tuesday and Thursday mornings are kids' mornings. Sorry we didn't let you know. This one's on us, and Monday, Wednesday and Friday mornings are quiet.\" The customer takes the cup. \"Oh, so that's how it is?\" The next Monday, that customer comes back. With the laptop."]],
       [["라임이 토리를 데리고 잠깐 계단참에 나갔다 오게 하고, 다른 부모들이 라임 자리를 지켜 주자고 한다", "Suggest Raim step out to the landing with Tori for a minute, while the other parents hold Raim's spot"], 1, ["라임이 계단참에서 토리를 흔든다. 오 분 뒤 조용해진다. 돌아오니 라임 커피 위에 냅킨 뚜껑, 옆자리 부모가 덮어 놨다. 쪽지. '다들 한 번씩 나가요. 괜찮아요.' 라임이 웃는다. 노트북 손님도 고개를 끄덕인다.", "Raim rocks Tori out on the landing. Five minutes later it's quiet. Back inside, Raim's coffee has a napkin lid; the parent at the next table covered it. A note: 'Everyone steps out once in a while. It's okay.' Raim laughs. The laptop customer nods too."]],
       [["아이 울음은 어쩔 수 없다며 손님에게 참아 달라고 하자고 한다. 아이 오전인데 뭐 어떠냐고", "Say crying kids can't be helped, so ask the customer to put up with it. It's kids' morning, so what?"], 0, ["손님 얼굴이 굳는다. \"그럼 저는 오지 말란 거네요.\" 노트북을 덮고 나간다. 별점 하나짜리 후기가 올라온다. '아이 울음 방치.' 재희가 그 후기를 밤새 다시 읽는다.", "The customer's face hardens. \"So I'm the one who shouldn't come.\" Shuts the laptop and leaves. A one-star review goes up: 'Ignores crying children.' Jaehui rereads it all night."]]]],
    [["한 달 뒤. 재희가 문 앞 '노키즈존' 종이를 뗀다. 새 종이를 쓰려다 펜을 멈춘다. \"그냥 '아이 환영'이라고 쓰면 또 그날처럼 될까 봐요. 뭐라고 써야 할지 모르겠어요.\"", "A month later. Jaehui takes down the 'No Kids Zone' sign. About to write a new one, Jaehui pauses with the pen. \"If I just write 'Kids Welcome', I'm afraid it'll be like that day again. I don't know what to write.\""],
      [[["누구를 막는 말 대신, 모두에게 부탁하는 말로 쓰자고 한다. 뚜껑, 안쪽 잔, 조용한 요일까지", "Suggest writing not who's banned, but what's asked of everyone: lids, cups in the middle, the quiet days"], 1, ["새 종이. '모두 환영해요. 이렇게 부탁해요. 뜨거운 건 뚜껑, 잔은 안쪽. 아이 오전: 화, 목. 조용한 오전: 월, 수, 금. 울어도 괜찮아요, 계단참이 있어요.' 라임이 사진을 찍는다. 토리가 종이 속 고양이를 가리킨다. \"냥!\"", "The new sign: 'Everyone welcome. Here's what we ask: hot drinks lidded, cups toward the middle. Kids' mornings: Tue, Thu. Quiet mornings: Mon, Wed, Fri. Crying is okay, there's the landing.' Raim takes a photo. Tori points at the cat on the sign. \"Meow!\""]],
       [["새 종이를 라임, 노트북 손님, 재희 셋이 같이 쓰자고 한다. 아이 손님, 조용한 손님, 사장 몫으로 한 줄씩", "Suggest Raim, the laptop customer and Jaehui write the new sign together, one line each: for kid customers, quiet customers and the owner"], 1, ["라임: '아이와 오면 잔은 안쪽에 둘게요.' 노트북 손님: '조용한 오전엔 이어폰 없이도 일할 수 있어요.' 재희: '뜨거운 건 꼭 뚜껑 덮어 드릴게요.' 세 줄. 세 글씨. 재희가 맨 밑에 고양이를 그린다.", "Raim: 'When I bring my kid, cups stay in the middle.' The laptop customer: 'On quiet mornings I can work without earphones.' Jaehui: 'Hot drinks always come lidded.' Three lines, three handwritings. At the bottom, Jaehui draws a cat."]],
       [["복잡한 말 쓰지 말고 '아이 환영'만 크게 쓰자고 한다", "Say skip the complicated stuff and write just 'Kids Welcome' in big letters"], 0, ["'아이 환영.' 다음 날 유모차가 몰려온다. 월요일에도. 노트북 손님이 문 앞에서 돌아선다. 재희가 뚜껑 컵을 잊는다. 그날 저녁 재희가 서랍에서 옛 종이를 꺼내 본다.", "'Kids Welcome.' The next day, strollers flood in. On Monday too. The laptop customer turns back at the door. Jaehui forgets the lids. That evening Jaehui takes the old sign out of a drawer and looks at it."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.lidcup) K.bag.ITEMS.lidcup = { ic: "🚼", n: ["뚜껑 컵", "The lidded cup"], price: 0, buff: 10, d: ["관저동 카페 아이 오전에 쓰는 뚜껑 컵. 옆에 고양이 그림. 들고 있으면 10분 동안 XP +10%.", "A lidded cup from the Gwanjeo-dong cafe's kids' mornings, with a cat drawn on the side. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("wel:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("welcomesign:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🚼 관저동 상가 2층 카페 문에 '노키즈존' 종이. 계단참에서 라임이 두 살 토리를 안고 돌아선다.", "🚼 A \"No Kids Zone\" sign on a second-floor Gwanjeo-dong cafe door. On the landing, Raim turns away holding two-year-old Tori."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "welcomesign"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("lidcup", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("문 앞 종이", "The Sign on the Door"));
      if (good) K.life?.add?.("social", 8);
      K.emit("welcomeSign", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🚼", color: "#fbcfe8", t: L("문 앞 종이", "The Sign on the Door"), m: L(`${S.step + 1}/${N}장, 관저동 상가 2층 카페`, `Chapter ${S.step + 1}/${N}, A second-floor cafe in a Gwanjeo-dong shopping building`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "welcomesign"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🚼 문 앞 종이", "🚼 The Sign on the Door"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("관저동 상가 2층 카페 문에 세 글씨로 쓴 종이. '모두 환영해요. 뜨거운 건 뚜껑, 잔은 안쪽.' 맨 밑에 고양이.", "On the second-floor Gwanjeo-dong cafe door, a sign in three handwritings: \"Everyone welcome. Hot drinks lidded, cups in the middle.\" A cat at the bottom."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 도안, 관저에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Doan or Gwanjeo and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orwe:" + S.step + a) - mix("orwe:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "welcomesign-done";
            p.append(el("p", null, res.gift ? L("재희가 뚜껑 컵 하나를 건넨다. \"꼬마 자리 고양이 그려 넣었어요. 이건 당신 거예요.\"", "Jaehui hands over a lidded cup. \"I drew the kids' corner cat on it. This one's yours.\"") : L("라임이 따뜻한 라떼를 들어 보인다. \"식기 전에 다 마셨어요. 오늘도요.\"", "Raim lifts a warm latte. \"Finished it before it got cold. Again today.\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.welcomeSign = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
