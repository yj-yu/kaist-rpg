/* campus-toollib.js: 🔧 경비실 옆 공구 도서관. 관저동 아파트 단지 경비실 옆 빈 창고에 이웃들이 안 쓰는 공구를 모아 빌려주는 공구 도서관을, 전기 기사로 일하다 물러난 판석 할아버지, 경비원 영배 반장님, 중학생 보미(모두 지어낸 인물)와 주인공이 꾸리는 시내 이야기 다섯 장.
   - 버스로 도안, 관저(doan-gwanjeo)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 드릴 세 개, 2장 빌려 간 드릴, 3장 고쳐 쓰는 날, 4장 위험한 공구, 5장 다음 사서. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 tool_tag(공구 도서관 대출 카드, 버프).
   이벤트 toolLib {step, good, done, warm}
   API: KRPG.toolLib = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.toollib.v1"  끄기 ?toollib=0, 시험 ?toollibany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]toollib=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.toollib.v1", ANY = /[?&]toollibany=1\b/.test(location.search), PLACE = "doan-gwanjeo";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["관저동 아파트 단지 경비실. 영배 반장님이 한숨을 쉰다. \"오늘만 드릴 빌려 달라는 집이 셋이야. 액자 하나 거는데 드릴 사기는 아깝다고.\" 옆에서 판석 할아버지가 경비실 뒤 빈 창고를 가리킨다. \"우리 집 베란다에 드릴이 두 개야. 일 년에 한 번 써.\"", "The guard post of an apartment complex in Gwanjeo-dong. Chief Yeongbae, the guard, sighs. \"Three households asked to borrow a drill today. Nobody wants to buy one just to hang a picture.\" Beside them, Grandpa Panseok points to the empty storeroom behind the post. \"I have two drills on my balcony. I use them once a year.\""],
      [[["단지 게시판에 '안 쓰는 공구를 모아 빌려 쓰자'는 쪽지를 붙이고, 일주일 동안 무엇이 모이는지 본다", "Post a note on the complex board, \"Let's pool unused tools and lend them,\" and see what comes in over a week"], 1, ["일주일 뒤 창고 앞에 상자가 쌓인다. 드릴 일곱, 사다리 둘, 망치 아홉, 아무도 이름을 모르는 공구 넷. 판석 할아버지가 하나씩 들어 본다. \"이건 타일 자르는 거야. 이건 내 거보다 좋네.\"", "A week later, boxes pile up outside the storeroom: seven drills, two ladders, nine hammers, and four tools nobody can name. Grandpa Panseok picks each one up. \"This one cuts tile. This one's better than mine.\""]],
       [["창고 문에 맞는 선반 크기부터 재고, 공구마다 자리를 그려 놓자고 한다", "Measure the storeroom for shelves first and suggest outlining a spot for each tool"], 1, ["줄자로 잰 창고는 가로 이 미터. 판석 할아버지가 합판에 공구 모양을 매직으로 따라 그린다. \"빈 자리가 보이면 뭐가 없는지 바로 알지.\" 영배 반장님이 고개를 끄덕인다. \"경비실 열쇠함이 그렇게 돼 있어.\"", "The storeroom measures two meters wide. Grandpa Panseok traces tool outlines onto plywood in marker. \"When a spot's empty, you know right away what's missing.\" Chief Yeongbae nods. \"That's how the key box in the guard post works.\""]],
       [["드릴은 그냥 하나씩 사는 게 속 편하다고 한다", "Say it's simpler if everyone just buys their own drill"], 0, ["영배 반장님이 어깨를 으쓱한다. 다음 날도 경비실 전화가 울린다. \"드릴 있는 집 아세요?\" 판석 할아버지 베란다의 드릴 두 개는 그대로다.", "Chief Yeongbae shrugs. The next day the guard post phone rings again. \"Know anyone with a drill?\" Grandpa Panseok's two drills stay on the balcony."]]]],
    [["공구 도서관을 연 지 삼 주. 판석 할아버지가 빈 자리를 가리킨다. 매직으로 그린 드릴 모양만 남았다. \"이 주째 안 돌아왔어. 누가 가져갔는지도 몰라.\" 중학생 보미가 경비실 창문으로 고개를 내민다. \"저희 반 애네 집일걸요? 걔네 이사 가요.\"", "Three weeks into the tool library. Grandpa Panseok points at an empty spot: just a drill outline in marker. \"Not back in two weeks. Don't even know who took it.\" Middle schooler Bomi pokes their head in the guard post window. \"Probably a kid in my class's family. They're moving.\""],
      [[["보미와 함께 그 집에 찾아가 탓하지 않고 이사 짐 싸느라 바쁘시냐고 묻는다", "Go with Bomi to that home and, without blaming anyone, ask if they're busy packing for the move"], 1, ["현관문이 열리자 상자 더미 뒤에서 드릴이 보인다. \"어머, 그거 돌려줘야 하는 거였어요? 누가 준 줄 알았어요.\" 드릴과 함께 쓰던 나사 한 통도 돌아온다. \"이건 덤이에요. 고마웠어요.\"", "When the door opens, the drill is visible behind a stack of boxes. \"Oh! Was that supposed to come back? I thought someone gave it to us.\" The drill comes back with a box of screws. \"Those are extra. Thank you for it.\""]],
       [["대출 카드를 만들자고 한다. 이름, 동 호수, 빌린 날, 돌려줄 날을 적는 종이 한 장", "Suggest a loan card: one slip with name, unit, date borrowed, and date due"], 1, ["보미가 학교 도서관 대출 카드를 흉내 내 칸을 그린다. 영배 반장님이 경비실 벽에 집게를 단다. 카드가 걸려 있으면 빌려 간 것, 없으면 돌아온 것. \"이거 경비실에서 한눈에 보이네.\"", "Bomi copies the layout of a school library card. Chief Yeongbae hangs clips on the guard post wall: card on the clip means it's out, no card means it's back. \"I can see it all from the post at a glance.\""]],
       [["단지 방송으로 '드릴 가져간 분 돌려주세요'라고 알린다", "Announce over the complex PA: \"Whoever took the drill, please return it\""], 0, ["방송이 단지 전체에 울린다. 그날 저녁 게시판 쪽지에 누가 덧쓴다. '도둑 취급하네.' 기증 상자가 그 주엔 하나도 안 들어온다.", "The announcement echoes across the whole complex. That evening someone scribbles on the board note: \"Treating us like thieves.\" Not a single donation box comes in that week."]]]],
    [["토요일 오전, 창고 앞 평상. 판석 할아버지가 고장 난 공구를 늘어놓는다. 줄이 끊긴 전기톱, 배터리 죽은 드릴, 다리가 흔들리는 사다리. \"버리긴 아깝고 고치는 법은 아무도 몰라.\" 보미가 다리 흔들리는 사다리를 붙잡고 있다.", "Saturday morning, a wooden platform outside the storeroom. Grandpa Panseok lays out broken tools: an electric saw with a cut cord, a drill with a dead battery, a ladder with a wobbly leg. \"Too good to toss, and nobody knows how to fix them.\" Bomi is holding the wobbly ladder steady."],
      [[["판석 할아버지께 '고쳐 쓰는 날'을 열어 이웃들에게 고치는 법을 보여 달라고 부탁한다", "Ask Grandpa Panseok to hold a \"fix-it day\" and show the neighbors how to repair things"], 1, ["열한 시, 이웃 열넷이 평상에 둘러앉는다. 판석 할아버지가 전기톱 코드를 끊은 데서 잘라 새 플러그를 단다. \"전원부터 뽑고. 이게 제일 중요해.\" 보미가 사다리 다리 나사를 돌린다. 다 조이자 사다리가 딱 선다. 보미가 그 위에 올라가 본다.", "At eleven, fourteen neighbors sit around the platform. Grandpa Panseok cuts the saw's cord at the break and fits a new plug. \"Unplug it first. That's the most important part.\" Bomi turns the screws on the ladder leg. Once they're tight, the ladder stands firm. Bomi climbs up to test it."]],
       ["friend", 1, ["친구가 학교 기계과 동아리 둘을 데려온다. 대학생들이 배터리 죽은 드릴을 열어 셀 하나만 바꾸고, 공구마다 '고친 날' 꼬리표를 단다. 판석 할아버지가 대학생 손놀림을 본다. \"나보다 빠르네.\" 보미가 대학생 옆에 붙어 앉는다.", "Your friend brings two people from the campus mechanical engineering club. They open the dead drill and swap a single cell, and hang a \"fixed on\" tag on each tool. Grandpa Panseok watches their hands. \"Faster than me.\" Bomi sits right beside them."]],
       [["고장 난 건 다 버리고 새로 사자고 모금한다", "Collect money to throw out everything broken and buy new"], 0, ["모금함에 만 이천 원이 모인다. 새 드릴 하나 값도 안 된다. 판석 할아버지가 고장 난 공구를 다시 상자에 넣는다. \"이것들 다 고칠 수 있는 건데.\"", "The donation box collects twelve thousand won. Not even enough for one new drill. Grandpa Panseok puts the broken tools back in the box. \"Every one of these could be fixed.\""]]]],
    [["대출 카드에 낯선 이름 하나. 열여섯 살이 원형 톱을 빌리러 왔다. \"학교 과제로 의자 만들어요.\" 영배 반장님이 판석 할아버지를 쳐다본다. 할아버지가 원형 톱 날을 손가락으로 툭 친다. \"이건 손가락 자르는 공구야.\"", "An unfamiliar name on a loan card: a sixteen-year-old here to borrow the circular saw. \"I'm making a chair for a school project.\" Chief Yeongbae looks to Grandpa Panseok, who taps the blade with a finger. \"This is a finger-cutting tool.\""],
      [[["위험한 공구는 판석 할아버지가 옆에 있을 때만 창고 앞에서 쓰게 하는 규칙을 만들자고 한다", "Suggest a rule: dangerous tools can only be used outside the storeroom with Grandpa Panseok present"], 1, ["대출 카드에 빨간 칸이 생긴다. '빨간 공구는 토요일 오전 창고 앞에서.' 토요일, 열여섯 살이 보안경을 쓰고 판석 할아버지 옆에서 판자를 자른다. 의자 다리 넷이 나란히 놓인다. 손가락 열 개도 그대로다.", "The loan card gets a red box: \"Red tools: Saturday mornings, outside the storeroom.\" On Saturday, the sixteen-year-old wears safety glasses and cuts boards beside Grandpa Panseok. Four chair legs line up. All ten fingers stay put."]],
       [["보미와 함께 공구마다 안전 그림 카드를 만들어 손잡이에 단다", "Make picture safety cards with Bomi and tie one to each tool's handle"], 1, ["보미가 그린다. 장갑, 보안경, 뽑힌 플러그. 원형 톱 카드엔 손가락 그림에 엑스 표. 판석 할아버지가 한 장 한 장 검사한다. \"이건 맞다. 이건 글씨를 크게.\" 다음 주, 빌려 간 사람들 사진이 게시판에 붙는다. 다들 보안경을 쓰고 있다.", "Bomi draws them: gloves, goggles, an unplugged cord. The circular saw card has a finger with an X. Grandpa Panseok checks each one. \"That's right. Make this text bigger.\" The next week, photos of borrowers go up on the board. Everyone is wearing goggles."]],
       [["학생이 과제라니 그냥 빌려준다", "It's for school, so just lend it"], 0, ["사흘 뒤 원형 톱이 돌아온다. 날 하나가 이가 빠져 있다. 열여섯 살 손등에 반창고가 크게 붙어 있다. \"조금 튀었어요.\" 판석 할아버지가 원형 톱을 선반 맨 위로 올린다.", "Three days later the saw comes back with a chipped tooth. The sixteen-year-old has a big bandage on the back of their hand. \"It kicked a little.\" Grandpa Panseok puts the saw on the very top shelf."]]]],
    [["봄. 판석 할아버지가 경비실에 들른다. \"나 다음 달부터 세종 손주네 가서 반년 살아.\" 영배 반장님이 대출 카드 집게를 본다. 카드가 열둘 걸려 있다. 보미가 창고 열쇠를 만지작거린다.", "Spring. Grandpa Panseok stops by the guard post. \"Starting next month I'm living with my grandkids in Sejong for half a year.\" Chief Yeongbae looks at the loan-card clips: twelve cards hanging. Bomi fiddles with the storeroom key."],
      [[["보미와 고쳐 쓰는 날에 왔던 이웃 둘을 '공구 사서'로 세우고, 판석 할아버지가 떠나기 전 한 달 같이 지키게 한다", "Make Bomi and two neighbors from fix-it day the \"tool librarians,\" and have them run it with Grandpa Panseok for the month before they leave"], 1, ["한 달 동안 판석 할아버지가 옆에서 보기만 한다. 보미가 대출 카드를 넘기고, 이웃 둘이 빨간 공구를 맡는다. 떠나는 날, 할아버지가 자기 드릴 두 개를 마지막으로 선반에 건다. \"이제 내 것도 아니야.\"", "For a month Grandpa Panseok only watches. Bomi handles the loan cards, the two neighbors take the red tools. On the day they leave, Grandpa hangs their own two drills on the shelf for the last time. \"Not mine anymore.\""]],
       [["옆 단지 관리사무소에 대출 카드 틀과 안전 카드 그림을 보내 따라 할 수 있게 한다", "Send the loan-card template and safety pictures to the next complex's management office so they can copy it"], 1, ["옆 단지 관리사무소 직원이 창고를 보러 온다. 공구 모양 그림과 빨간 칸을 사진으로 찍는다. 한 달 뒤, 옆 단지 게시판에도 쪽지가 붙는다. '안 쓰는 공구 모아요.' 보미가 그 쪽지를 사진 찍어 판석 할아버지에게 보낸다.", "Someone from the next complex's office comes to see the storeroom, photographing the tool outlines and the red box. A month later their board gets a note too: \"Pooling unused tools.\" Bomi snaps a photo of it and sends it to Grandpa Panseok."]],
       [["할아버지가 안 계시면 위험하니 공구 도서관을 닫자고 한다", "Say it's unsafe without Grandpa, so close the tool library"], 0, ["창고 문에 자물쇠가 걸린다. 한 달 뒤 경비실 전화가 다시 울린다. \"드릴 있는 집 아세요?\" 영배 반장님이 창고 쪽을 바라본다.", "A padlock goes on the storeroom. A month later the guard post phone rings again. \"Know anyone with a drill?\" Chief Yeongbae looks over at the storeroom."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.tool_tag) K.bag.ITEMS.tool_tag = { ic: "🔧", n: ["공구 도서관 대출 카드", "A tool library loan card"], price: 0, buff: 10, d: ["관저동 경비실 옆 공구 도서관 대출 카드. 빨간 칸은 토요일 오전에만. 들고 있으면 10분 동안 XP +10%.", "A loan card from the tool library beside the Gwanjeo-dong guard post. Red box: Saturday mornings only. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("too:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("toollib:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🔧 관저동 아파트 경비실, 영배 반장님이 \"오늘만 드릴 빌려 달라는 집이 셋\"이라며 한숨을 쉰다.", "🔧 At a Gwanjeo-dong apartment guard post, Chief Yeongbae sighs: \"Three households asked for a drill today.\""));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "toollib"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("tool_tag", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("경비실 옆 공구 도서관", "The Tool Library by the Guard Post"));
      if (good) K.life?.add?.("social", 8);
      K.emit("toolLib", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🔧", color: "#93c5fd", t: L("경비실 옆 공구 도서관", "The Tool Library by the Guard Post"), m: L(`${S.step + 1}/${N}장, 관저동 아파트 단지 경비실 옆 창고`, `Chapter ${S.step + 1}/${N}, The storeroom beside a Gwanjeo-dong apartment guard post`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "toollib"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🔧 경비실 옆 공구 도서관", "🔧 The Tool Library by the Guard Post"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("관저동 경비실 벽 집게에 대출 카드가 일곱 장 걸려 있다. 창고 선반엔 매직으로 그린 공구 모양.", "Seven loan cards hang on the clips on the Gwanjeo-dong guard post wall. Tool outlines in marker line the storeroom shelves."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 도안, 관저에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Doan or Gwanjeo and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orto:" + S.step + a) - mix("orto:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "toollib-done";
            p.append(el("p", null, res.gift ? L("보미가 대출 카드 한 장을 내민다. \"명예 회원 카드예요. 빨간 칸도 찍어 놨어요. 그래도 토요일 오전에만이에요.\"", "Bomi hands you a loan card. \"Honorary member card. I stamped the red box too. Still Saturday mornings only, though.\"") : L("영배 반장님이 집게를 가리킨다. \"카드 없으면 돌아온 거야. 다음에 또 와!\"", "Chief Yeongbae points at the clips. \"No card means it's back. Come again!\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.toolLib = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
