/* campus-youngcare.js: 🧡 열아홉의 약 봉투. 탄방동 편의점에서 밤 알바를 하는 열아홉 서율이 계산대 밑에 아빠 약 시간표를 붙여 두고 졸다 깨다 하는 걸 본 주인공이, 복지관 한별 사회복지사(모두 지어낸 인물)와 함께 가족을 돌보느라 자기 하루가 없는 서율에게 하루를 돌려주는 시내 이야기 다섯 장.
   - 버스로 둔산, 탄방(dunsan-tanbang)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 계산대 밑 시간표, 2장 스물네 칸, 3장 도움 받기, 4장 아빠의 마음, 5장 서율의 오후. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 free_ticket(서율이 그린 쉬는 날 표, 버프).
   이벤트 youngCare {step, good, done, warm}
   API: KRPG.youngCare = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.youngcare.v1"  끄기 ?youngcare=0, 시험 ?youngcareany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]youngcare=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.youngcare.v1", ANY = /[?&]youngcareany=1\b/.test(location.search), PLACE = "dunsan-tanbang";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["탄방동 편의점, 새벽 한 시. 계산대 뒤에서 서율이 꾸벅 존다. 바코드를 찍다가 손이 멈춘다. 계산대 밑에 손글씨 종이. '아빠 약: 7시, 13시, 21시. 재활 화, 목 10시.' 서율이 화들짝 깨서 사과한다. \"죄송해요. 낮에 잘 시간이 없어서.\"", "A Tanbang-dong convenience store, 1 a.m. Behind the counter, Seoyul nods off. Their hand stops mid-scan. Under the counter, a handwritten sheet: \"Dad's meds: 7, 13, 21. Rehab Tue, Thu 10 a.m.\" Seoyul jolts awake and apologizes. \"Sorry. I don't get time to sleep during the day.\""],
      [[["물건 값을 치르고, 괜찮으면 무슨 일인지 조금 들려 달라고 조용히 말한다", "Pay, and quietly say that if they're okay with it, you'd like to hear a little about what's going on"], 1, ["서율이 한참 망설인다. \"아빠가 작년에 쓰러지셨어요. 엄마는 안 계시고요. 저밖에 없어요.\" 열아홉. 대학은 미뤘다. 낮엔 아빠, 밤엔 편의점. 말하고 나서 서율이 웃는다. \"이거 처음 말해 봐요.\"", "Seoyul hesitates a long time. \"Dad collapsed last year. Mom's not around. It's just me.\" Nineteen. College put off. Days with Dad, nights at the store. After saying it, Seoyul laughs. \"First time I've told anyone.\""]],
       [["서율이 십 분이라도 눈 붙일 수 있게, 손님 없는 동안 계산대 앞을 지켜 주겠다고 한다", "Offer to keep watch at the counter while it's quiet so Seoyul can shut their eyes for ten minutes"], 1, ["서율이 창고 의자에 앉자마자 잠든다. 십 분 동안 손님 둘. 주인공이 \"잠깐만요\" 하고 서율을 깨운다. 서율 눈이 조금 맑다. \"십 분이 이렇게 길었나.\" 계산대 밑 시간표를 서율이 손으로 가린다.", "Seoyul falls asleep the moment they sit in the stockroom chair. Two customers in ten minutes; you say \"one moment\" and wake Seoyul each time. Seoyul's eyes are a little clearer. \"Was ten minutes always this long?\" Seoyul covers the schedule under the counter with a hand."]],
       [["점장에게 알바가 근무 중에 존다고 알려야 한다고 한다", "Say the manager should be told the part-timer sleeps on shift"], 0, ["서율 얼굴이 하얘진다. \"이거 잘리면 안 돼요.\" 다음 날부터 서율은 에너지 음료를 세 캔씩 마신다. 계산대 밑 시간표는 사라진다.", "Seoyul goes pale. \"I can't lose this job.\" From the next day, Seoyul drinks three energy drinks a shift. The schedule under the counter disappears."]]]],
    [["며칠 뒤 편의점 앞 의자. 서율이 말한다. \"뭐가 문제인지도 모르겠어요. 그냥 하루가 없어요.\" 서율 휴대폰 알람이 열두 개다.", "A few days later, on the bench outside the store, Seoyul says, \"I don't even know what the problem is. I just don't have a day.\" Seoyul's phone has twelve alarms."],
      [[["종이에 스물네 칸을 그려, 서율의 하루를 시간마다 같이 채워 보자고 한다", "Suggest drawing twenty-four boxes on paper and filling in Seoyul's day hour by hour together"], 1, ["칸이 채워진다. 알바 여덟, 아빠 돌봄 아홉, 이동 둘, 잠 넷, 나머지 하나. 서율 자신을 위한 칸이 없다. 서율이 종이를 본다. \"잠이 네 시간이었구나.\" 처음으로 눈물이 고인다.", "The boxes fill: work eight, caring for Dad nine, travel two, sleep four, other one. No box for Seoyul. Seoyul stares at the sheet. \"So I've been sleeping four hours.\" For the first time, tears well up."]],
       [["둔산 복지관에 가족을 돌보는 청년을 위한 상담이 있는지 같이 찾아보자고 한다", "Suggest looking together for counseling at the Dunsan welfare center for young people caring for family"], 1, ["복지관 공개 안내문에 '가족 돌봄 청년 상담' 한 줄. 서율이 화면을 확대한다. \"저 같은 사람이 따로 있어요?\" 상담 예약 칸에 서율이 이름을 쓴다. 손이 조금 떨린다.", "A single line in the welfare center's public notices: \"Counseling for young family caregivers.\" Seoyul zooms in. \"There's a name for people like me?\" Seoyul types their name into the booking form, hands shaking slightly."]],
       [["공부는 나중에 해도 되니 일단 대학은 포기하는 게 낫겠다고 한다", "Say studying can wait, so better to just give up on college"], 0, ["서율이 고개를 끄덕인다. 책상 위 문제집을 상자에 넣는다. 다음 주 서율은 편의점 낮 근무까지 잡는다. 스물네 칸에 서율 칸은 영영 생기지 않는다.", "Seoyul nods and boxes up the workbooks on the desk. The next week Seoyul takes day shifts at the store too. The twenty-four boxes never get one for Seoyul."]]]],
    [["복지관 상담실. 한별 사회복지사가 서율의 스물네 칸 종이를 본다. \"주간 보호 센터에 아버님이 주 이틀 가시면, 서율 씨한테 낮 시간이 생겨요.\" 서율이 망설인다. \"남한테 맡기는 거잖아요. 나쁜 자식 같아서.\"", "The welfare center counseling room. Social worker Hanbyeol looks at Seoyul's twenty-four-box sheet. \"If your father goes to a day care center two days a week, you get daytime hours.\" Seoyul hesitates. \"That's leaving Dad with strangers. It feels like being a bad kid.\""],
      [[["한별 사회복지사와 함께, 도움을 받는 건 아빠를 더 오래 잘 돌보려는 방법이라고 서율과 이야기한다", "Talk it through with Seoyul and Hanbyeol: getting help is a way to care for Dad well for longer"], 1, ["한별이 말한다. \"서율 씨가 쓰러지면 아버님은 누가 돌봐요?\" 서율이 오래 말이 없다. 그러다 종이 화, 목 칸에 '주간 보호'를 적는다. 그 옆에 작게. '나: ?'", "Hanbyeol says, \"If you collapse, who takes care of your father?\" Seoyul is silent a long time. Then writes \"day care\" in the Tuesday and Thursday boxes. Next to it, small: \"Me: ?\""]],
       ["friend", 1, ["친구가 같은 학과 동기 하나를 데려온다. 둘은 서율과 같은 나이. 매주 목요일 오후 복지관 옆 도서관에서 같이 공부하기로 한다. 서율이 처음 펼친 문제집에 친구가 포스트잇을 붙인다. '목요일 두 시. 늦으면 커피 사기.' 서율이 웃는다.", "Your friend brings a classmate, both Seoyul's age. They agree to study together every Thursday afternoon at the library next to the welfare center. On the first workbook Seoyul opens, your friend sticks a note: \"Thursdays, 2 p.m. Late? You buy coffee.\" Seoyul laughs."]],
       [["서율 사연을 인터넷에 올려 후원을 받으면 금방 해결된다고 한다", "Say posting Seoyul's story online for donations would solve it fast"], 0, ["사연이 퍼진다. 댓글에 아빠 이름, 편의점 위치까지. 모르는 사람이 편의점에 와서 서율을 찍는다. 서율이 글을 내려 달라고 운다. 상담 예약도 취소한다.", "The story spreads. Comments reveal Dad's name, even the store's location. A stranger comes to the store and films Seoyul. Seoyul begs for it to be taken down, crying, and cancels the counseling."]]]],
    [["이번엔 아빠가 고개를 젓는다. 휠체어에 앉아 창밖만 본다. \"나 때문에 네가 이 고생인데, 남한테까지 짐이 되기 싫다.\" 주간 보호 첫날 아침, 아빠가 옷을 갈아입지 않는다. 서율이 현관에서 운다.", "This time Dad refuses, sitting in the wheelchair staring out the window. \"You're suffering because of me. I don't want to be a burden on strangers too.\" On the morning of the first day care day, Dad won't change clothes. Seoyul cries at the front door."],
      [[["첫날은 서율이 같이 가서 한 시간만 둘러보고 오자고, 아빠께 먼저 구경만 해 보시자고 한다", "Suggest that on the first day Seoyul goes along for just an hour to look around, and ask Dad to just take a look first"], 1, ["센터 안, 장기판 앞에 어르신 둘. 한 분이 아빠를 보더니 손짓한다. \"한 판 하실라우?\" 아빠가 머뭇거리다 휠체어를 민다. 한 시간이 세 시간이 된다. 돌아오는 길, 아빠가 말한다. \"목요일에도 그분 오시나?\"", "Inside the center, two elders at a board game. One waves Dad over. \"Care for a round?\" Dad hesitates, then wheels over. One hour becomes three. On the way home Dad asks, \"Will that fellow be there Thursday too?\""]],
       [["어느 요일에 갈지, 가서 무엇을 할지 아빠가 직접 고르게 하자고 한다", "Suggest letting Dad choose which days to go and what to do there"], 1, ["센터 프로그램표를 아빠 앞에 놓는다. 노래, 그림, 재활 체조, 바둑. 아빠가 손가락으로 짚는다. \"바둑. 화요일.\" 그리고 조금 뒤. \"체조는... 목요일에 해 보지.\" 서율이 아빠 손을 잡는다. 아빠가 고른 이틀이다.", "The center's program list goes in front of Dad: singing, drawing, rehab exercise, baduk. Dad points. \"Baduk. Tuesday.\" Then a moment later, \"Exercise... I'll try Thursday.\" Seoyul takes Dad's hand. Two days Dad chose."]],
       [["아빠가 싫다 하셔도 서율을 위해 그냥 모셔다 드려야 한다고 한다", "Say even if Dad refuses, Seoyul should just take Dad for their own sake"], 0, ["아빠가 센터 구석에서 하루 종일 아무 말도 하지 않는다. 저녁에 서율에게 말한다. \"버려진 기분이었다.\" 다음 화요일, 서율은 센터에 전화해 취소한다.", "Dad sits silent in a corner of the center all day. That evening Dad tells Seoyul, \"I felt abandoned.\" Next Tuesday, Seoyul calls the center to cancel."]]]],
    [["목요일 오후 두 시. 아빠는 센터에서 체조 중이다. 서율에게 처음으로 빈 오후가 생겼다. 그런데 서율이 편의점 앞 의자에서 휴대폰만 만지작거린다. \"뭘 해야 할지 모르겠어요. 쉬는 법을 까먹었나 봐요.\"", "Thursday, 2 p.m. Dad is at exercise at the center. For the first time, Seoyul has a free afternoon. But Seoyul just fidgets with a phone on the bench outside the store. \"I don't know what to do. I think I forgot how to rest.\""],
      [[["한별 사회복지사가 말한, 가족을 돌보는 청년들 모임에 한 번 가 보자고 한다", "Suggest going once to the gathering for young family caregivers that Hanbyeol mentioned"], 1, ["복지관 작은 방에 청년 여섯. 할머니를 돌보는 열일곱, 동생을 돌보는 스물둘. 서율이 스물네 칸 종이를 꺼내자 다들 고개를 끄덕인다. \"저도 이거 있어요.\" 모임이 끝나고 서율이 말한다. \"이상하게 하나도 안 피곤해요.\"", "Six young people in a small room at the welfare center: a seventeen-year-old caring for a grandma, a twenty-two-year-old caring for a younger sibling. When Seoyul pulls out the twenty-four-box sheet, everyone nods. \"I have one of these too.\" Afterward Seoyul says, \"Strangely, I'm not tired at all.\""]],
       [["서율이 예전에 좋아했지만 그만둔 걸 하나 떠올려, 오늘 오후에 그것만 해 보자고 한다", "Suggest Seoyul think of one thing they used to love but gave up, and do just that this afternoon"], 1, ["\"그림이요. 고등학교 때 그렸는데.\" 문구점에서 스케치북 한 권. 둔산 공원 벤치에서 서율이 나무를 그린다. 두 시간이 금방 간다. 스케치북 첫 장 귀퉁이에 서율이 적는다. '목요일은 내 칸.'", "\"Drawing. I drew in high school.\" One sketchbook from a stationery store. On a Dunsan park bench, Seoyul draws trees. Two hours fly by. In a corner of the first page Seoyul writes, \"Thursdays are my box.\""]],
       [["빈 시간에 알바를 하나 더 넣으면 돈이 모인다고 한다", "Say filling the free hours with another part-time job would help save money"], 0, ["서율이 목요일 오후에 배달 알바를 잡는다. 스물네 칸이 다시 꽉 찬다. 한 달 뒤 서율은 편의점 계산대에서 또 존다. 계산대 밑 시간표가 다시 붙는다.", "Seoyul picks up a delivery job on Thursday afternoons. The twenty-four boxes fill again. A month later Seoyul dozes at the counter again. The schedule under the counter goes back up."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.free_ticket) K.bag.ITEMS.free_ticket = { ic: "🧡", n: ["서율이 그린 쉬는 날 표", "Seoyul's day-off ticket"], price: 0, buff: 10, d: ["서율 스케치북에서 찢은 한 장. 나무 그림 아래 \"목요일은 내 칸\". 들고 있으면 10분 동안 XP +10%.", "A page torn from Seoyul's sketchbook: a tree drawing over \"Thursdays are my box.\" +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("you:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("youngcare:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🧡 탄방동 편의점 새벽 한 시, 계산대 뒤에서 서율이 꾸벅 존다. 계산대 밑엔 손글씨 약 시간표.", "🧡 1 a.m. at a Tanbang-dong convenience store, Seoyul nods off behind the counter. A handwritten medicine schedule is taped underneath."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "youngcare"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("free_ticket", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("열아홉의 약 봉투", "Nineteen, With a Pill Pouch"));
      if (good) K.life?.add?.("social", 8);
      K.emit("youngCare", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🧡", color: "#fdba74", t: L("열아홉의 약 봉투", "Nineteen, With a Pill Pouch"), m: L(`${S.step + 1}/${N}장, 탄방동 편의점과 둔산 복지관`, `Chapter ${S.step + 1}/${N}, A Tanbang-dong convenience store and the Dunsan welfare center`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "youngcare"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🧡 열아홉의 약 봉투", "🧡 Nineteen, With a Pill Pouch"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("둔산 복지관 게시판에 \"가족 돌봄 청년 모임, 목요일\" 안내. 탄방동 편의점 계산대 밑 시간표는 떼어졌다.", "A notice on the Dunsan welfare center board: \"Young family caregivers, Thursdays.\" The schedule under the Tanbang-dong store counter is gone."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 둔산, 탄방에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Dunsan or Tanbang and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("oryo:" + S.step + a) - mix("oryo:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "youngcare-done";
            p.append(el("p", null, res.gift ? L("서율이 스케치북 한 장을 찢어 준다. \"제가 그린 첫 그림이에요. 목요일엔 이제 저도 쉬어요.\"", "Seoyul tears out a sketchbook page for you. \"My first drawing. I rest on Thursdays now too.\"") : L("서율이 계산대 너머로 웃는다. \"오늘은 안 졸았어요. 어제 여섯 시간 잤거든요.\"", "Seoyul smiles across the counter. \"Didn't doze off today. Slept six hours last night.\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.youngCare = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
