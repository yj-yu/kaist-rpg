/* campus-firstcontract.js: 🍡 열일곱의 첫 계약서. 둔산 학원가 분식집에서 처음 알바를 하는 고등학교 1학년 시윤이 첫 월급 봉투가 생각보다 얇은 걸 알고, 바쁜 분식집 경태 사장님, 청소년 노동 상담센터 여름 상담사(모두 지어낸 인물)와 주인공이 함께 근로계약서를 쓰고 다음 알바생에게 넘기는 시내 이야기 다섯 장.
   - 버스로 둔산, 탄방(dunsan-tanbang)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 얇은 봉투, 2장 사장님께, 3장 계약서, 4장 밤 열 시, 5장 다음 알바생. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 contract_pen(첫 계약서 볼펜, 버프).
   이벤트 firstContract {step, good, done, warm}
   API: KRPG.firstContract = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.firstcontract.v1"  끄기 ?firstcontract=0, 시험 ?firstcontractany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]firstcontract=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.firstcontract.v1", ANY = /[?&]firstcontractany=1\b/.test(location.search), PLACE = "dunsan-tanbang";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["둔산 학원가 분식집 앞, 저녁 아홉 시. 고등학교 1학년 시윤이 첫 월급 봉투를 세고 또 센다. 앞치마엔 떡볶이 국물이 튀어 있다. \"한 달 다녔는데 생각보다 적어요. 제가 잘못 센 건가.\" 가게 안에서 경태 사장님이 혼자 튀김을 건지고 있다.", "Outside a snack shop in the Dunsan academy district, nine p.m. Siyun, a high school first-year, counts their first pay envelope again and again. Their apron is splattered with tteokbokki sauce. \"I worked a whole month, but it's less than I thought. Did I count wrong?\" Inside, Manager Gyeongtae is frying alone."],
      [[["시윤의 휴대폰 사진첩과 학원 시간표로, 한 달 동안 일한 날과 시간을 같이 되짚어 적는다", "Use Siyun's photo album and academy schedule to reconstruct every day and hour worked that month"], 1, ["사진 찍힌 시각, 학원 끝난 시각, 버스 탄 시각. 하나씩 맞추니 한 달 쉰여섯 시간. 시윤이 계산기를 두드리다 멈춘다. \"한 주에 열다섯 시간 넘은 주가 두 번이에요. 그럼 뭐가 더 붙는다던데.\"", "Photo timestamps, academy end times, bus tap times. Pieced together: fifty-six hours in the month. Siyun stops tapping the calculator. \"Two weeks were over fifteen hours. I heard something extra kicks in then.\""]],
       [["청소년 노동 상담센터에 같이 전화해 무엇을 확인해야 하는지 물어본다", "Call the youth labor counseling center together and ask what to check"], 1, ["여름 상담사가 차분하게 묻는다. \"계약서는 썼어요? 시급은 얼마로 들었어요? 부모님 동의서는요?\" 시윤이 하나도 대답하지 못한다. 상담사가 말한다. \"괜찮아요. 처음엔 다 몰라요. 사장님도 모르실 수 있어요.\"", "Counselor Yeoreum asks calmly, \"Did you sign a contract? What hourly rate were you told? A parental consent form?\" Siyun can't answer any of it. The counselor says, \"That's okay. Nobody knows this at first. Your manager might not either.\""]],
       [["첫 알바는 원래 그렇다며 넘어가자고 한다", "Say first jobs are always like that and let it go"], 0, ["시윤이 봉투를 가방에 넣는다. 다음 달도, 그다음 달도 봉투는 얇다. 시윤이 친구에게 말한다. \"알바는 원래 이런 거래.\"", "Siyun puts the envelope in their bag. Next month and the month after, it's just as thin. Siyun tells a friend, \"That's just how part-time jobs are.\""]]]],
    [["다음 날 오후, 손님 없는 시간. 경태 사장님이 떡볶이 판을 닦는다. 시윤이 주머니 속 메모를 만지작거린다. \"사장님한테 말하면 잘릴 것 같아요. 사장님 나쁜 사람 아닌데.\"", "The next afternoon, a quiet hour. Manager Gyeongtae is scrubbing the tteokbokki pan. Siyun fidgets with a note in their pocket. \"If I bring it up I'll get fired. They're not a bad person, though.\""],
      [[["시윤과 정리한 근무 시간표를 들고, 탓하는 대신 '같이 맞춰 보자'고 꺼내도록 옆에 서 준다", "Stand beside Siyun as they bring out the hours log and frame it as \"let's check it together,\" not blame"], 1, ["경태 사장님이 시간표를 한참 본다. \"이거 네가 다 적은 거야?\" 수첩을 꺼내 자기 기록과 맞춘다. 네 시간이 빠져 있다. \"바쁜 날 내가 안 적었네. 미안하다.\" 사장님이 봉투에 돈을 더 넣는다.", "Manager Gyeongtae studies the log for a long time. \"You wrote all this?\" They take out their own notebook and compare. Four hours are missing. \"I didn't write them down on busy days. Sorry.\" The manager adds money to the envelope."]],
       [["상담센터에서 받은 표준 근로계약서 양식을 같이 들고 가, 다음 달부터 쓰자고 제안한다", "Bring the standard contract form from the counseling center and propose using it from next month"], 1, ["경태 사장님이 양식을 넘긴다. \"이런 게 있었어? 나도 처음 장사할 때 아무도 안 알려 줬어.\" 사장님이 돋보기를 찾는다. \"오늘 마감하고 같이 보자.\"", "Manager Gyeongtae flips through the form. \"This exists? Nobody told me either when I started.\" The manager looks for reading glasses. \"Let's go over it after closing tonight.\""]],
       [["동네 커뮤니티에 분식집 후기를 써서 알리자고 한다", "Suggest posting a review about the shop on the neighborhood forum"], 0, ["후기에 댓글이 서른 개 달린다. 다음 날 경태 사장님이 시윤을 본다. \"말로 하지 그랬어.\" 시윤은 그 주에 그만둔다. 돈은 그대로다.", "The post gets thirty comments. The next day Manager Gyeongtae looks at Siyun. \"You could've just told me.\" Siyun quits that week. The money's still short."]]]],
    [["마감 뒤 분식집. 탁자에 근로계약서 양식, 볼펜 두 자루, 식은 어묵 국물. 칸이 많다. 근무 장소, 일하는 날, 쉬는 시간, 시급, 주는 날. 경태 사장님이 펜을 든 채 멈춘다. \"쉬는 시간? 장사하다 보면 쉴 틈이 없는데.\"", "After closing. On the table: a contract form, two pens, cooled fishcake broth. Lots of boxes: workplace, days, break time, hourly rate, payday. Manager Gyeongtae stops, pen in hand. \"Break time? There's no time to rest in this business.\""],
      [[["손님 적은 오후 네 시 반에서 다섯 시를 쉬는 시간으로 정하고, 그 시간엔 사장님이 혼자 보자고 한다", "Suggest 4:30 to 5:00 p.m., the slow stretch, as break time, with the manager covering alone then"], 1, ["경태 사장님이 하루 매출 공책을 넘겨 본다. \"네 시 반엔 진짜 손님이 없네.\" 칸에 쓴다. '16:30~17:00 쉬는 시간.' 시윤이 웃는다. \"그때 숙제해도 돼요?\" \"떡볶이 하나 먹으면서 해.\"", "Manager Gyeongtae flips through the daily sales notebook. \"Four-thirty really is dead.\" They write in the box: \"Break 4:30-5:00.\" Siyun grins. \"Can I do homework then?\" \"Do it over a plate of tteokbokki.\""]],
       ["friend", 1, ["친구가 학교 창업 동아리 둘을 데려온다. 대학생들이 계약서 칸마다 쉬운 말로 풀어 쓴 쪽지를 붙인다. '주휴: 한 주 열다섯 시간 넘으면 붙는 하루 치.' 경태 사장님이 쪽지를 떼어 수첩에 붙인다. \"이거 나 가져도 돼?\"", "Your friend brings two people from the campus startup club. They stick plain-language notes on each contract box: \"Weekly rest pay: an extra day's worth when you work over 15 hours a week.\" Manager Gyeongtae peels the notes off into their notebook. \"Can I keep these?\""]],
       [["빈칸은 나중에 채우기로 하고 서명부터 한다", "Sign first and fill in the blanks later"], 0, ["서명 두 개가 나란히 찍힌다. 칸 절반이 비어 있다. 한 달 뒤 시윤이 계약서를 꺼내 본다. 시급 칸이 비어 있다. 아무도 그 칸을 채우지 않았다.", "Two signatures sit side by side. Half the boxes are empty. A month later Siyun takes out the contract. The hourly rate box is blank. Nobody ever filled it in."]]]],
    [["시험 기간 금요일, 밤 열 시. 분식집에 학원 끝난 학생들이 몰려든다. 경태 사장님이 시윤에게 말한다. \"오늘만 열한 시까지 있어 줄 수 있어?\" 여름 상담사가 해 준 말이 떠오른다. 열여덟이 안 되면 밤 열 시 넘은 일은 함부로 시키면 안 된다는 것.", "A Friday during exam season, ten p.m. Students fresh out of academies flood the shop. Manager Gyeongtae asks Siyun, \"Could you stay till eleven, just tonight?\" You remember what Counselor Yeoreum said: under eighteen, work past ten p.m. isn't something an employer can just ask for."],
      [[["마감 정리 순서를 바꿔, 시윤은 아홉 시 반까지 설거지와 재료 정리를 끝내고 들어가게 하자고 한다", "Suggest reshuffling closing tasks so Siyun finishes dishes and prep by 9:30 and heads home"], 1, ["다음 날부터 시윤은 아홉 시 반에 앞치마를 벗는다. 열 시 이후엔 경태 사장님이 튀김만 한다. 재료가 미리 정리돼 있어 오히려 마감이 빨라진다. 사장님이 놀란다. \"이게 왜 더 빠르지?\"", "From the next day, Siyun takes off the apron at 9:30. After ten, the manager only does frying. With prep already done, closing actually goes faster. The manager is surprised. \"Why is this quicker?\""]],
       [["시험 기간 금요일 밤만 일할 성인 알바를 상가 게시판에 같이 구한다", "Help post on the mall board for an adult part-timer just for exam-season Friday nights"], 1, ["상가 게시판에 쪽지가 붙는다. 이틀 뒤 근처 대학원생이 연락해 온다. \"금요일 밤만요? 딱 좋아요.\" 경태 사장님이 새 계약서 양식을 꺼낸다. 이번엔 사장님이 먼저 칸을 채운다.", "A note goes up on the mall board. Two days later a nearby grad student gets in touch. \"Just Friday nights? Perfect.\" Manager Gyeongtae pulls out a fresh contract form. This time the manager fills in the boxes first."]],
       [["오늘 하루쯤은 괜찮지 않겠냐고 한다", "Say surely one night won't hurt"], 0, ["시윤이 열한 시 반에 버스를 탄다. 다음 날 아침 영어 시험 시간에 꾸벅 존다. 경태 사장님은 다음 주 금요일에도 묻는다. \"오늘만.\"", "Siyun catches the bus at 11:30. During the English exam the next morning, they nod off. The next Friday, the manager asks again: \"Just tonight.\""]]]],
    [["석 달 뒤. 시윤이 학원 시간이 바뀌어 분식집을 그만두게 됐다. 경태 사장님이 새 알바 공고를 쓴다. 문 앞에 중학교 3학년이 서 있다. \"알바 구하세요? 저 다음 달에 고등학생 되는데.\" 시윤이 그 학생을 본다.", "Three months later, Siyun's academy schedule changes and they have to leave the shop. Manager Gyeongtae writes a new job ad. A ninth-grader stands at the door. \"Are you hiring? I start high school next month.\" Siyun looks at the kid."],
      [[["시윤이 첫날 해 주고 싶은 말을 '첫 알바 체크리스트' 한 장으로 적어, 새 알바생에게 건네게 한다", "Have Siyun write what they wish they'd heard on day one as a one-page \"first job checklist\" for the new hire"], 1, ["시윤이 적는다. '계약서 먼저. 일한 시간은 매일 사진. 쉬는 시간은 네 시 반. 열 시 전에 퇴근. 모르면 상담센터.' 맨 밑에 덧붙인다. '사장님은 말하면 들어 주심.' 경태 사장님이 그 줄을 보고 코를 훌쩍인다.", "Siyun writes: \"Contract first. Photo your hours every day. Break at 4:30. Off before ten. If unsure, call the counseling center.\" At the bottom: \"The manager listens if you speak up.\" Manager Gyeongtae reads that line and sniffs."]],
       [["경태 사장님께 상가 다른 가게들에도 계약서 양식과 쉬운 말 쪽지를 나눠 드리자고 한다", "Suggest the manager share the contract form and plain-language notes with other shops in the mall"], 1, ["경태 사장님이 상가 상인 모임에 양식을 들고 간다. \"나도 몰랐는데, 이게 서로 편해.\" 그달 상가 가게 아홉 곳이 알바생과 계약서를 다시 쓴다. 여름 상담사가 상가로 설명회를 하러 온다.", "Manager Gyeongtae brings the form to the mall merchants' meeting. \"I didn't know either, but this makes it easier for everyone.\" That month nine shops redo contracts with their part-timers. Counselor Yeoreum comes to the mall to give a talk."]],
       [["이제 시윤 일은 끝났으니 새 알바생은 알아서 하게 둔다", "Siyun's done now, so let the new hire figure it out"], 0, ["새 알바생이 첫날 앞치마를 맨다. 계약서 이야기는 아무도 꺼내지 않는다. 한 달 뒤 분식집 앞에서 새 알바생이 봉투를 세고 또 센다.", "The new hire ties on the apron on day one. Nobody mentions a contract. A month later, outside the shop, the new hire counts their envelope again and again."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.contract_pen) K.bag.ITEMS.contract_pen = { ic: "🍡", n: ["첫 계약서 볼펜", "A first-contract pen"], price: 0, buff: 10, d: ["둔산 분식집에서 첫 근로계약서에 서명한 볼펜. 떡볶이 국물 자국이 살짝. 들고 있으면 10분 동안 XP +10%.", "The pen used to sign a first work contract at a Dunsan snack shop, with a faint tteokbokki stain. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("fir:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("firstcontract:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🍡 둔산 학원가 분식집 앞, 시윤이 첫 월급 봉투를 세고 또 센다.", "🍡 Outside a snack shop in the Dunsan academy district, Siyun counts their first pay envelope again and again."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "firstcontract"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("contract_pen", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("열일곱의 첫 계약서", "A First Contract at Seventeen"));
      if (good) K.life?.add?.("social", 8);
      K.emit("firstContract", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🍡", color: "#f9a8d4", t: L("열일곱의 첫 계약서", "A First Contract at Seventeen"), m: L(`${S.step + 1}/${N}장, 둔산 학원가 분식집`, `Chapter ${S.step + 1}/${N}, A snack shop in the Dunsan academy district`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "firstcontract"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🍡 열일곱의 첫 계약서", "🍡 A First Contract at Seventeen"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("둔산 분식집 계산대 옆에 시윤이 쓴 \"첫 알바 체크리스트\"가 붙어 있다. 쉬는 시간은 네 시 반.", "By the counter of the Dunsan snack shop hangs Siyun's \"first job checklist.\" Break at 4:30."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 둔산, 탄방에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Dunsan or Tanbang and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orfi:" + S.step + a) - mix("orfi:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "firstcontract-done";
            p.append(el("p", null, res.gift ? L("시윤이 볼펜 한 자루를 내민다. \"계약서 쓴 볼펜이에요. 선배도 알바할 때 이걸로 먼저 서명해요. 칸 다 채우고요!\"", "Siyun holds out a pen. \"The one we signed the contract with. Use it for your next job. Fill in every box first!\"") : L("경태 사장님이 국자를 든다. \"네 시 반에 와. 그땐 쉬는 시간이라 떡볶이 줄게.\"", "Manager Gyeongtae raises a ladle. \"Come at 4:30. It's break time. I'll give you tteokbokki.\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.firstContract = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
