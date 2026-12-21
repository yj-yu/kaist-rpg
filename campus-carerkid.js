/* campus-carerkid.js: 💊 열일곱 살의 약 시간표. 신성동 고등학교 2학년 태하(모두 지어낸 인물)는 반년 전 뇌졸중으로 오른쪽 몸과 말이 불편해진 엄마를 혼자 돌보느라 과학 동아리에서 날마다 먼저 사라진다. 동아리 담당 승아 선생님, 동네 복지관 사회복지사 려원 선생님, 주인공과 함께 태하가 엄마도 자기 자신도 놓지 않는 길을 찾는 시내 이야기 다섯 장.
   - 버스로 도룡 신성(doryong-sinseong)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 다섯 시의 가방, 2장 엉킨 약 시간표, 3장 말이 안 나오는 저녁, 4장 대회 날과 병원 날, 5장 숙제 방. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 pillbox(태하의 요일 약통, 버프).
   이벤트 carerKid {step, good, done, warm}
   API: KRPG.carerKid = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.carerkid.v1"  끄기 ?carerkid=0, 시험 ?carerkidany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]carerkid=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.carerkid.v1", ANY = /[?&]carerkidany=1\b/.test(location.search), PLACE = "doryong-sinseong";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["신성동 고등학교 과학 동아리실, 오후 다섯 시 정각. 실험이 한창인데 태하가 가방을 멘다. 승아 선생님이 한숨을 쉰다. \"태하야, 또? 대회가 한 달 남았어.\" 태하는 대답 없이 나간다. 창밖으로 태하가 정류장까지 뛰는 게 보인다.", "A Sinseong-dong high school science club room, 5:00 sharp. Mid-experiment, Taeha shoulders a bag. Teacher Seunga sighs. \"Taeha, again? The competition's a month away.\" Taeha leaves without answering. Through the window, Taeha can be seen running for the bus stop."],
      [[["정류장까지 같이 뛰어가, 버스를 기다리는 동안 무슨 일인지 묻는다", "Run to the stop alongside and ask what's going on while you wait for the bus"], 1, ["태하가 숨을 고른다. \"엄마가 반년 전에 쓰러졌어요. 뇌졸중. 오른쪽이 잘 안 움직이고, 말이 잘 안 나와요. 다섯 시 반에 저녁 약이에요. 제가 안 가면 아무도 없어요.\" 버스가 온다. 태하가 올라타며 말한다. \"선생님한텐 말하지 마세요.\"", "Taeha catches their breath. \"My mom collapsed six months ago. A stroke. The right side barely moves, and words don't come out well. Evening meds are at 5:30. If I don't go, there's no one.\" The bus arrives. Climbing on, Taeha says, \"Don't tell the teacher.\""]],
       [["승아 선생님께 바로 말하기보다, 누구에게 언제 말할지 태하가 정하게 하자고 한다", "Rather than telling Teacher Seunga right away, suggest letting Taeha decide who to tell and when"], 1, ["다음 날 태하가 동아리실에 쪽지를 놓고 간다. 승아 선생님 앞으로. '다섯 시에 엄마 약 때문에 가요. 죄송해요.' 선생님이 쪽지를 오래 본다. 그 주 금요일, 동아리 일정표의 실험 시간이 세 시 반으로 바뀌어 있다.", "The next day Taeha leaves a note in the club room, addressed to Teacher Seunga: \"I leave at five for my mom's medicine. Sorry.\" The teacher reads it a long time. That Friday, experiment time on the club schedule has moved to 3:30."]],
       [["대회가 코앞이니 동아리를 그만두고 집에 집중하라고 한다", "Say the competition is right around the corner, so quit the club and focus on home"], 0, ["태하가 고개를 끄덕인다. 다음 날 동아리 사물함이 비어 있다. 실험 공책도 없다. 승아 선생님이 단체방에 묻는다. '태하 무슨 일 있니?' 읽음 표시만 뜬다.", "Taeha nods. The next day the club locker is empty, the lab notebook gone. Teacher Seunga asks in the group chat, \"Taeha, is everything okay?\" Only a read mark appears."]]]],
    [["태하네 집 식탁. 약 봉지 열두 개가 섞여 있다. 아침, 점심, 저녁, 자기 전. 태하가 눈을 비빈다. 어젯밤 두 시까지 숙제를 했다. 엄마가 왼손으로 식탁을 두드린다. 무언가 말하려 한다. \"그... 그...\" 단어가 나오지 않는다.", "Taeha's kitchen table. Twelve medicine packets jumbled together: morning, lunch, evening, bedtime. Taeha rubs their eyes; homework ran until 2 a.m. Mom taps the table with the left hand, trying to say something. \"That... that...\" The word won't come."],
      [[["요일별 약통을 사서 한 주치를 같이 나눠 담고, 휴대폰 알람을 엄마 것과 태하 것 둘 다 맞추자고 한다", "Suggest buying a weekly pill organizer, sorting a week's worth together, and setting alarms on both Mom's phone and Taeha's"], 1, ["스물여덟 칸 약통. 월요일 아침부터 일요일 자기 전까지. 엄마가 왼손으로 칸 뚜껑을 하나 열어 본다. 된다. 엄마가 웃는다. 처음으로 태하 없이도 엄마 혼자 점심 약을 먹을 수 있다. 태하가 알람 이름을 '엄마 화이팅'으로 바꾼다.", "A 28-compartment organizer, Monday morning through Sunday bedtime. Mom opens a lid with the left hand. It works. Mom smiles. For the first time Mom can take lunch meds without Taeha. Taeha renames the alarm \"Go, Mom.\""]],
       [["복지관에 가족을 돌보는 청년을 돕는 제도가 있는지 같이 알아보자고 한다", "Suggest checking together whether the community welfare center has support for young family caregivers"], 1, ["복지관 려원 선생님이 서류를 펼친다. \"가족 돌봄 청년 지원이 있어요. 낮에 요양 보호사가 하루 세 시간 오고, 태하 씨 상담도 받을 수 있어요.\" 태하가 서류를 붙잡는다. \"저 이런 거 받아도 돼요?\" 려원 선생님이 말한다. \"태하 씨 같은 사람 받으라고 있는 거예요.\"", "At the welfare center, Ryeowon spreads out forms. \"There's support for young family caregivers. A care worker comes three hours a day, and you can get counseling too.\" Taeha grips the papers. \"Am I allowed to get this?\" Ryeowon says, \"It exists for people exactly like you.\""]],
       [["태하가 지금까지 잘해 왔으니 조금만 더 버티면 된다고 말한다", "Say Taeha has done fine so far, just hang on a bit longer"], 0, ["태하가 고개를 끄덕인다. 그 주 목요일 아침, 태하가 엄마 아침 약 대신 자기 비타민을 꺼낸다. 엄마가 왼손으로 태하 손목을 잡는다. 태하가 그 자리에 주저앉는다.", "Taeha nods. Thursday morning that week, Taeha pulls out their own vitamins instead of Mom's morning meds. Mom grabs Taeha's wrist with the left hand. Taeha sinks to the floor."]]]],
    [["저녁. 엄마가 무언가를 원한다. 손을 들었다 내린다. \"그... 거... 그거.\" 태하가 물, 리모컨, 담요를 차례로 가져온다. 다 아니다. 엄마가 왼손으로 얼굴을 가리고 운다. 태하도 지쳐 소리친다. \"그럼 뭔데!\" 둘 다 조용해진다.", "Evening. Mom wants something, raises a hand, lowers it. \"That... thing... that.\" Taeha brings water, the remote, a blanket. None of it. Mom covers their face with the left hand and cries. Exhausted, Taeha shouts, \"Then what is it!\" Both fall silent."],
      [[["엄마가 손가락으로 짚을 수 있게, 자주 쓰는 것들을 그림으로 그린 판을 같이 만들자고 한다", "Suggest making a board with pictures of everyday things Mom can point to"], 1, ["스케치북 한 장에 칸 스무 개. 물, 화장실, 창문, 추워, 더워, 아파, 태하, 텔레비전. 엄마가 한참 보다가 한 칸을 짚는다. '창문.' 태하가 창문을 연다. 저녁 바람이 들어온다. 엄마가 눈을 감는다. 그걸 하루 종일 말하고 싶었던 거다.", "Twenty boxes on a sketchbook page: water, bathroom, window, cold, hot, pain, Taeha, TV. Mom studies it a while and points to one: \"window.\" Taeha opens it. Evening air drifts in. Mom closes their eyes. That was what Mom had wanted to say all day."]],
       ["friend", 1, ["친구가 이야기 하나를 꺼낸다. \"말이 안 나오는 분도 노래는 나올 때가 있대요. 머리에서 노래 길이 따로 있어서요.\" 태하가 엄마가 좋아하던 옛 노래를 튼다. 엄마 입술이 움직인다. 가사가 나온다. 한 소절 전부. 태하가 휴대폰을 떨어뜨린다. 엄마가 노래 끝에 덧붙인다. \"태하... 밥.\" 반년 만의 두 단어다.", "Your friend shares something. \"Sometimes people who can't speak can still sing. The brain has a separate path for songs.\" Taeha plays an old song Mom loved. Mom's lips move. The lyrics come out, a whole line. Taeha drops the phone. At the end Mom adds, \"Taeha... eat.\" Two words, the first in six months."]],
       [["엄마가 힘들어하니 앞으로는 태하가 짐작해서 다 대신 말해 주라고 한다", "Say it's hard for Mom, so from now on Taeha should guess and speak for Mom about everything"], 0, ["태하가 짐작한다. 물, 약, 잠. 엄마는 점점 손을 들지 않는다. 창문은 닫힌 채다. 한 달 뒤 엄마 재활 선생님이 말한다. \"어머니가 요즘 말하려는 시도를 안 하세요.\"", "Taeha guesses: water, meds, sleep. Mom raises a hand less and less. The window stays shut. A month later Mom's rehab therapist says, \"Your mother has stopped even trying to speak.\""]]]],
    [["대회 날이 엄마 재활 병원 예약 날과 겹쳤다. 토요일 오전 열 시. 태하가 대회 신청서를 접었다 폈다 한다. \"그냥 안 나갈게요. 엄마 혼자 병원 못 가요.\" 엄마가 그림판을 끌어당긴다.", "Competition day overlaps with Mom's rehab appointment: Saturday, 10 a.m. Taeha folds and unfolds the entry form. \"I'll just skip it. Mom can't go to the hospital alone.\" Mom pulls the picture board closer."],
      [[["엄마가 그림판으로 직접 정하게 기다린다", "Wait and let Mom decide using the picture board"], 1, ["엄마 왼손이 판 위를 천천히 움직인다. '태하.' 그리고 판 구석에 태하가 장난으로 그려 둔 '학교' 칸. 엄마가 두 번 짚는다. 학교. 학교. 그리고 웃는다. 태하가 신청서를 편다. 려원 선생님이 그날 요양 보호사와 병원에 같이 가기로 한다.", "Mom's left hand moves slowly across the board. \"Taeha.\" Then the \"school\" box Taeha drew in a corner as a joke. Mom taps it twice. School. School. And smiles. Taeha unfolds the form. Ryeowon arranges to go to the hospital that day with the care worker."]],
       [["승아 선생님께 사정을 말하고, 대회 발표 순서를 오후로 바꿔 줄 수 있는지 물어보자고 한다", "Suggest telling Teacher Seunga and asking if the presentation slot can move to the afternoon"], 1, ["승아 선생님이 대회 본부에 전화한다. 오후 세 시 순서로 바뀐다. 태하는 오전에 엄마와 병원에 가고, 오후에 대회장으로 뛰어간다. 발표 마지막 장에 한 줄을 넣는다. '이 실험은 매일 오후 다섯 시까지만 했습니다.' 심사위원이 그 줄에서 고개를 든다.", "Teacher Seunga calls the competition office. The slot moves to 3 p.m. Taeha goes to the hospital with Mom in the morning, then runs to the venue. On the last slide Taeha adds a line: \"This experiment was done only until 5 p.m. each day.\" A judge looks up at that line."]],
       [["엄마가 먼저니 대회는 내년에 나가면 된다고 한다", "Say Mom comes first, the competition can wait until next year"], 0, ["태하가 신청서를 버린다. 토요일 병원 대기실. 엄마가 그림판의 '학교' 칸을 계속 짚는다. 태하가 판을 덮는다. \"괜찮아, 엄마.\" 엄마가 고개를 돌린다.", "Taeha throws away the form. Saturday, the hospital waiting room. Mom keeps tapping the \"school\" box. Taeha closes the board. \"It's okay, Mom.\" Mom turns away."]]]],
    [["한 달 뒤. 려원 선생님이 태하에게 전화한다. \"동네에 태하 씨 같은 학생이 셋 더 있어요. 할머니 돌보는 중학생, 동생들 키우는 고1, 아빠 투석 따라다니는 고3.\" 태하가 약통을 내려다본다.", "A month later Ryeowon calls Taeha. \"There are three more students like you in the neighborhood: a middle schooler caring for a grandma, a tenth grader raising younger siblings, a senior who goes with their dad to dialysis.\" Taeha looks down at the pill organizer."],
      [[["복지관 한쪽에 돌보는 학생들이 저녁 약 시간 사이 숙제하고 쉬는 '숙제 방'을 열자고 한다", "Suggest opening a \"homework room\" at the welfare center, where student caregivers can study and rest between evening med times"], 1, ["화요일과 목요일 저녁 여섯 시부터 아홉 시. 책상 넷, 낮잠 의자 하나, 컵라면 상자. 넷이 처음 모인 날 아무도 자기 사정을 길게 말하지 않는다. 그냥 숙제를 한다. 여덟 시에 알람 네 개가 동시에 울린다. 넷이 서로를 보고 웃는다.", "Tuesday and Thursday evenings, six to nine: four desks, one nap chair, a box of cup noodles. On the first night none of the four explains their situation at length. They just do homework. At eight, four alarms go off at once. They look at each other and laugh."]],
       [["태하가 만든 그림판과 약통 정리법을 다른 집에도 나눌 수 있게 한 장짜리로 만들자고 한다", "Suggest turning Taeha's picture board and pill-sorting method into a one-page guide other families can use"], 1, ["한 장짜리 안내. 앞면엔 그림판 스무 칸, 뒷면엔 약통 나누는 법과 '노래로는 말이 나올 수도 있어요.' 려원 선생님이 복지관 입구에 쌓아 둔다. 일주일 만에 다 떨어진다. 다시 찍는다. 맨 아래에 작은 글씨. '만든 사람: 태하와 엄마.'", "A one-page guide: the twenty-box picture board on the front; on the back, how to sort a pill organizer and \"Songs might come out even when words don't.\" Ryeowon stacks them at the welfare center entrance. Gone in a week. Reprinted. At the bottom, in small print: \"Made by Taeha and Mom.\""]],
       [["태하 일은 이제 해결됐으니 다른 학생들까지 신경 쓸 필요는 없다고 한다", "Say Taeha's situation is sorted now, no need to worry about other students"], 0, ["태하가 고개를 끄덕이고 전화를 끊는다. 려원 선생님 수첩에 이름 셋이 그대로 남는다. 그 주 목요일 밤 두 시, 동네 어느 집 불이 아직 켜져 있다.", "Taeha nods and hangs up. Three names stay unchanged in Ryeowon's notebook. That Thursday at 2 a.m., a light is still on in some house in the neighborhood."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.pillbox) K.bag.ITEMS.pillbox = { ic: "💊", n: ["태하의 요일 약통", "Taeha's weekly pill organizer"], price: 0, buff: 10, d: ["스물여덟 칸 약통. 알람 이름은 \"엄마 화이팅\". 들고 있으면 10분 동안 XP +10%.", "A 28-compartment pill organizer. The alarm is named \"Go, Mom.\" +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("car:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("carerkid:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("💊 신성동 고등학교 과학 동아리실, 다섯 시 정각. 태하가 또 가방을 메고 정류장으로 뛴다.", "💊 A Sinseong-dong high school science club room, 5:00 sharp. Taeha shoulders a bag again and runs for the bus stop."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "carerkid"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("pillbox", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("열일곱 살의 약 시간표", "A Seventeen-Year-Old's Med Schedule"));
      if (good) K.life?.add?.("social", 8);
      K.emit("carerKid", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "💊", color: "#f9a8d4", t: L("열일곱 살의 약 시간표", "A Seventeen-Year-Old's Med Schedule"), m: L(`${S.step + 1}/${N}장, 신성동 고등학교와 동네 복지관`, `Chapter ${S.step + 1}/${N}, A Sinseong-dong high school and the neighborhood welfare center`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "carerkid"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("💊 열일곱 살의 약 시간표", "💊 A Seventeen-Year-Old's Med Schedule"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("신성동 복지관엔 화요일, 목요일 저녁 \"숙제 방\". 여덟 시면 알람 네 개가 같이 울린다.", "The Sinseong-dong welfare center holds a \"homework room\" Tuesday and Thursday evenings. At eight, four alarms go off together."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 도룡 신성에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Doryong-Sinseong and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orca:" + S.step + a) - mix("orca:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "carerkid-done";
            p.append(el("p", null, res.gift ? L("태하가 요일 약통 하나를 건넨다. \"남는 거예요. 필요한 집 있으면 주세요. 알람 이름은 맘대로 바꿔도 돼요.\"", "Taeha hands you a weekly pill organizer. \"A spare. Give it to a family that needs it. Rename the alarm however you like.\"") : L("려원 선생님이 한 장짜리 안내를 건넨다. \"그림판 스무 칸이에요. 필요한 사람한테 나눠 줘요.\"", "Ryeowon hands you the one-page guide. \"It's the twenty-box picture board. Pass it to anyone who needs it.\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.carerKid = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
