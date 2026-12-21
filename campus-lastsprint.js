/* campus-lastsprint.js: 🔚 마지막 스프린트. 관평 테크노밸리 작은 사무실, 서른다섯 연재(지어낸 인물)가 세운 농업 센서 스타트업이 넉 달 치 돈만 남았다. 투자는 세 번 떨어졌다. 직원은 다섯. 막내 개발자 윤솔은 지난달 전세를 옮겼다. 연재는 아무에게도 말하지 않고 '다음 달엔 투자 된다'고만 한다. 주인공과 함께하는 시내 이야기 다섯 장.
   - 버스로 관평, 전민(gwanpyeong-jeonmin)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 숫자, 2장 직원들에게, 3장 다음 자리, 4장 마지막 월급, 5장 닫는 날. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 sensorchip(센서 칩, 버프).
   이벤트 lastSprint {step, good, done, warm}
   API: KRPG.lastSprint = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.lastsprint.v1"  끄기 ?lastsprint=0, 시험 ?lastsprintany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]lastsprint=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.lastsprint.v1", ANY = /[?&]lastsprintany=1\b/.test(location.search), PLACE = "gwanpyeong-jeonmin";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["밤 열한 시, 관평 테크노밸리 사무실. 다 퇴근했다. 연재가 화이트보드에 숫자를 쓴다. 통장 잔고, 한 달 월급, 사무실 월세. 그리고 나누기. '4.1.' 연재가 지우개로 지운다. 다시 쓴다. 또 4.1. 연재가 말한다. \"다음 달 데모데이만 되면 돼요. 직원들한텐 아직 말 안 했어요. 괜히 불안하게.\"", "11 p.m., an office in the Gwanpyeong techno valley. Everyone's gone home. Yeonjae writes figures on the whiteboard: bank balance, monthly payroll, office rent. Then divides. \"4.1.\" Yeonjae erases it, writes it again. 4.1 again. \"If next month's demo day works out, we're fine. I haven't told the team. Why worry them?\""],
      [[["투자가 안 될 경우도 같이 칸을 나눠 적어 보자고 한다. 될 때, 안 될 때, 언제 결정할지", "Suggest splitting the board into what happens if funding doesn't come too: if it does, if it doesn't, and when to decide"], 1, ["연재가 칸 셋을 그린다. 된다: 계속. 안 된다: 닫는다. 그리고 셋째 칸. '결정일: 잔고 두 달 남는 날.' 연재가 그 날짜를 달력에서 찾는다. 다음 달 십오 일. 연재가 펜을 내려놓는다. \"날짜가 생기니까 덜 막막해요. 이상하게.\"", "Yeonjae draws three columns. Funded: keep going. Not funded: close. And a third: \"Decision day: the day two months of runway remain.\" Yeonjae finds it on the calendar: the fifteenth of next month. Yeonjae sets down the pen. \"Having a date makes it less suffocating. Strange.\""]],
       [["직원들 월급과 퇴직금을 먼저 지킬 수 있는 날짜부터 계산해 보자고 한다", "Suggest first calculating the date by which staff pay and severance can still be protected"], 1, ["연재가 다시 쓴다. 다섯 명 월급, 퇴직금, 남은 연차. 다 더하니 두 달 반 치. \"넉 달이 아니라 한 달 반이 남은 거네요.\" 연재가 한참 앉아 있다. \"이거 모르고 데모데이까지 갔으면 큰일 날 뻔했어요.\" 숫자가 무섭게 작아졌지만 연재 얼굴은 오히려 풀린다.", "Yeonjae rewrites: five salaries, severance, unused leave. The total is two and a half months. \"So it's not four months left. It's one and a half.\" Yeonjae sits a long while. \"If I'd gone to demo day not knowing this, it would've been a disaster.\" The number got scarily small, but Yeonjae's face relaxes."]],
       [["데모데이 발표 자료를 밤새 같이 다듬어 주겠다고 한다. 될 거라고", "Offer to stay up all night polishing the demo day deck together, because it'll work"], 0, ["새벽 네 시까지 슬라이드를 고친다. 연재가 웃는다. \"이번엔 될 것 같아요.\" 데모데이. 심사위원 질문 첫 마디. \"월 매출이 얼마죠?\" 슬라이드엔 없다. 떨어진다. 잔고는 석 달. 직원들은 여전히 모른다.", "You fix slides until 4 a.m. Yeonjae smiles. \"This time it'll work.\" Demo day. The judges' first question: \"What's your monthly revenue?\" It's not on the slides. Rejected. Three months of runway left. The team still doesn't know."]]]],
    [["다음 날 아침 회의. 직원 다섯이 커피를 들고 앉는다. 막내 윤솔이 신난 얼굴로 새 센서 시제품을 들고 있다. 연재가 노트북을 연다. 화면엔 어젯밤 화이트보드 사진. 연재 손이 떨린다.", "The next morning's meeting. Five staff sit with coffee. The youngest, Yunsol, excitedly holds a new sensor prototype. Yeonjae opens a laptop to a photo of last night's whiteboard. Yeonjae's hands shake."],
      [[["숫자 그대로 보여 주고, 결정일과 각자 준비할 시간이 있다는 걸 같이 말하게 한다", "Have Yeonjae show the numbers as they are, along with the decision day and the time everyone has to prepare"], 1, ["연재가 말한다. \"돈이 한 달 반 남았어요. 십오 일까지 투자 안 되면 닫아요. 월급과 퇴직금은 다 드릴 수 있어요. 그래서 지금 말해요.\" 조용하다. 윤솔이 시제품을 내려놓는다. 그리고 묻는다. \"그럼 십오 일까지 뭘 하면 돼요?\" 아무도 화내지 않는다.", "Yeonjae says, \"We have a month and a half of money. If we're not funded by the fifteenth, we close. Everyone's pay and severance are covered. That's why I'm telling you now.\" Silence. Yunsol sets down the prototype, then asks, \"So what should we do until the fifteenth?\" Nobody gets angry."]],
       [["직원들이 묻고 싶은 걸 다 묻게 하고, 연재는 모르는 건 모른다고 답하게 한다", "Let the team ask everything they want, and have Yeonjae say 'I don't know' when that's the honest answer"], 1, ["질문이 쏟아진다. 퇴직금은? 실업 급여 받을 수 있나? 특허는 어떻게 돼? 시제품은? 연재가 셋은 답하고 둘은 \"모르겠어요, 알아보고 금요일에 말할게요\"라고 한다. 회의가 끝나고 제일 오래 다닌 직원이 말한다. \"처음으로 진짜 회의 같았어요.\"", "Questions pour in. Severance? Can we get unemployment benefits? What happens to the patent? The prototype? Yeonjae answers three and says of the other two, \"I don't know. I'll find out and tell you Friday.\" After the meeting, the longest-serving employee says, \"First time this felt like a real meeting.\""]],
       [["사기가 떨어지면 안 되니 오늘은 시제품 칭찬만 하고, 돈 얘기는 십오 일 지나서 하자고 한다", "Say morale mustn't drop, so just praise the prototype today and save the money talk for after the fifteenth"], 0, ["연재가 시제품을 칭찬한다. 윤솔이 웃는다. 이 주 뒤, 윤솔이 회사 통장 이체 내역을 우연히 본다. 사무실이 술렁인다. 다음 날 직원 둘이 동시에 사직서를 낸다. \"왜 우리만 몰랐어요?\"", "Yeonjae praises the prototype. Yunsol beams. Two weeks later, Yunsol happens to see the company account transfers. The office buzzes. The next day, two staff hand in resignations at the same time. \"Why were we the only ones who didn't know?\""]]]],
    [["결정일이 다가온다. 투자 소식은 없다. 연재가 말한다. \"닫는 건 받아들였어요. 근데 다섯 명 다음 자리가 걱정이에요. 윤솔은 첫 직장이에요.\"", "Decision day approaches. No word on funding. Yeonjae says, \"I've accepted closing. But I'm worried about where the five of them land next. This is Yunsol's first job.\""],
      [[["연재가 직원마다 추천서를 쓰고, 아는 회사에 직접 소개하게 한다", "Have Yeonjae write each employee a recommendation and introduce them personally to companies Yeonjae knows"], 1, ["연재가 다섯 장을 쓴다. 윤솔 추천서 첫 줄. '이 사람은 센서가 망가지면 밤새 고치고, 아침에 고친 방법을 문서로 남깁니다.' 관평 로봇 회사 대표가 읽고 바로 전화한다. \"이런 사람 어디 있었어요?\" 윤솔이 면접 날짜를 받는다.", "Yeonjae writes five letters. The first line of Yunsol's: \"When a sensor breaks, this person fixes it overnight and documents how by morning.\" A Gwanpyeong robotics CEO reads it and calls immediately. \"Where have you been hiding this person?\" Yunsol gets an interview date."]],
       ["friend", 1, ["친구가 말한다. \"우리 학교 취업 박람회 다음 주야. 테크노밸리 회사들 많이 와.\" 셋이 직원 다섯의 포트폴리오를 한 장씩 정리한다. 박람회 날, 연재가 직원들과 같이 간다. 회사 부스마다 연재가 먼저 말한다. \"제가 같이 일했던 사람들이에요.\" 친구가 속삭인다. \"대표가 직원 소개하러 다니는 건 처음 본다.\"", "Your friend says, \"Our school's job fair is next week. Lots of techno valley companies come.\" The three of you put together a one-page portfolio for each of the five. On fair day, Yeonjae goes along with them. At every booth Yeonjae speaks first: \"These are people I've worked with.\" Your friend whispers, \"First time I've seen a CEO going around introducing their staff.\""]],
       [["직원들 다음 자리는 각자 알아서 하는 거라며, 연재는 다음 창업 아이템을 구상하자고 한다", "Say the staff will find their own next jobs, and suggest Yeonjae start planning the next startup idea"], 0, ["연재가 새 아이템 노트를 편다. 직원들은 각자 구직 사이트를 본다. 사무실이 조용하다. 아무도 연재에게 묻지 않는다. 윤솔이 탕비실에서 혼자 이력서를 쓴다. 첫 직장 경력 칸에 무엇을 써야 할지 모른다.", "Yeonjae opens a notebook of new ideas. The staff each scroll job sites. The office is silent; nobody asks Yeonjae anything. Alone in the break room, Yunsol drafts a résumé and doesn't know what to write under first job."]]]],
    [["십오 일. 투자는 안 됐다. 이제 문을 닫는 일. 잔고, 마지막 월급, 퇴직금, 폐업 신고, 장비 처분. 연재가 말한다. \"마지막 월급날까지 통장이 버틸지 계산이 안 맞아요. 몇십만 원 모자라요.\"", "The fifteenth. No funding. Now comes closing: the balance, final pay, severance, the business closure filing, selling equipment. Yeonjae says, \"The math on whether the account holds until the last payday doesn't add up. A few hundred thousand won short.\""],
      [[["사무실 장비와 남은 부품을 팔아 모자란 돈을 메우고, 월급이 먼저 나가게 순서를 정한다", "Sell office equipment and leftover parts to cover the gap, and set the order so payroll goes out first"], 1, ["모니터 여덟 대, 3D 프린터, 센서 부품 상자. 관평 메이커 스페이스가 부품을 사 간다. 모자란 돈이 채워진다. 월급날 오전 아홉 시, 다섯 명 통장에 같은 시각 돈이 들어간다. 단체방에 윤솔이 쓴다. '들어왔어요. 마지막까지 고마워요.'", "Eight monitors, a 3D printer, a box of sensor parts. The Gwanpyeong maker space buys the parts. The gap is covered. On payday at 9 a.m., money lands in all five accounts at once. Yunsol writes in the group chat, \"It came in. Thank you, right to the end.\""]],
       [["폐업 절차와 직원 실업 급여 신청을 연재가 노동청과 세무서에 직접 물어 정리하게 한다", "Have Yeonjae ask the labor office and tax office directly how closure and staff unemployment claims work, and sort it out"], 1, ["연재가 이틀 동안 창구 둘을 돈다. 이직 확인서, 퇴직 사유 '회사 사정'. 직원들이 실업 급여를 바로 신청할 수 있게 서류를 먼저 낸다. 연재가 단체방에 체크리스트를 올린다. 다섯 칸. 직원들이 하나씩 체크한다. 마지막 칸은 연재 몫. '폐업 신고.'", "Yeonjae spends two days at two counters. Separation certificates, reason for leaving: \"company circumstances.\" Yeonjae files the paperwork first so the team can claim unemployment benefits right away, then posts a checklist in the group chat. Five boxes. The staff check them off one by one. The last box is Yeonjae's: \"File closure.\""]],
       [["모자란 돈은 대표 개인 카드 현금 서비스로 급한 대로 막자고 한다", "Suggest plugging the gap with a cash advance on Yeonjae's personal card for now"], 0, ["연재가 현금 서비스를 받는다. 월급은 나간다. 그런데 다음 달 카드값이 연재 생활비를 덮친다. 폐업 신고 서류가 책상에 쌓인 채 한 달이 간다. 연재가 말한다. \"회사는 닫았는데 빚은 저한테 남았네요.\"", "Yeonjae takes the cash advance. Payroll goes out. But next month's card bill swallows Yeonjae's living money. The closure paperwork sits piled on the desk for a month. \"The company's closed, but the debt stayed with me.\""]]]],
    [["사무실 마지막 날. 빈 책상 다섯. 화이트보드엔 아직 '4.1'이 희미하게 남아 있다. 연재가 열쇠를 들고 있다. \"망한 거 맞는데, 이상하게 부끄럽지가 않아요.\"", "The office's last day. Five empty desks. A faint \"4.1\" still lingers on the whiteboard. Yeonjae holds the keys. \"It failed, no question. But strangely, I'm not ashamed.\""],
      [[["다섯 명을 불러 마지막 회고를 연다. 잘한 것, 아쉬운 것, 다음에 가져갈 것", "Gather the five for a final retrospective: what went well, what didn't, what to carry forward"], 1, ["화이트보드에 세 칸. 잘한 것: '센서 오차 1퍼센트.' '마지막 두 달 솔직했음.' 아쉬운 것: '매출 없이 기술만.' 가져갈 것: 윤솔이 쓴다. '고장 나면 밤새 고치고 아침에 적기.' 연재가 사진을 찍는다. 다섯 명이 화이트보드 앞에 선다. 윤솔이 말한다. \"단체 사진은 처음이네요.\"", "Three columns on the whiteboard. Went well: \"Sensor error under 1 percent.\" \"Honest for the last two months.\" Didn't: \"All tech, no revenue.\" Carry forward: Yunsol writes, \"When it breaks, fix it overnight and write it down by morning.\" Yeonjae takes a picture. The five stand in front of the whiteboard. Yunsol says, \"Our first group photo.\""]],
       [["연재가 실패 이야기를 관평 창업 모임에서 나누도록 권한다. 무엇이 틀렸는지 숫자로", "Encourage Yeonjae to share the failure at a Gwanpyeong founders' meetup, with numbers on what went wrong"], 1, ["연재가 발표한다. 제목은 '4.1'. 투자 세 번 탈락, 매출 0원, 그리고 마지막 두 달. 질문이 쏟아진다. 한 창업자가 손을 든다. \"우리 회사 지금 넉 달 남았어요. 결정일, 어떻게 정했어요?\" 연재가 화이트보드 사진을 보여 준다.", "Yeonjae presents. Title: \"4.1.\" Three funding rejections, zero revenue and the last two months. Questions flood in. One founder raises a hand. \"My company has four months left right now. How did you set your decision day?\" Yeonjae shows the whiteboard photo."]],
       [["실패는 빨리 잊는 게 좋다며, 화이트보드를 지우고 조용히 문을 닫자고 한다", "Say failure is best forgotten fast, so wipe the whiteboard and quietly lock up"], 0, ["연재가 화이트보드를 지운다. 4.1이 사라진다. 문을 잠근다. 반년 뒤 연재가 새 회사를 차린다. 첫 투자 미팅에서 심사역이 묻는다. \"지난 회사는 왜 닫았죠?\" 연재가 대답을 고른다. 정리해 둔 게 없다.", "Yeonjae wipes the board, and 4.1 disappears. Locks the door. Six months later Yeonjae starts a new company. At the first investor meeting, the associate asks, \"Why did your last company close?\" Yeonjae fumbles for an answer. Nothing was ever written down."]]]],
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.sensorchip) K.bag.ITEMS.sensorchip = { ic: "🔚", n: ["센서 칩", "The sensor chip"], price: 0, buff: 10, d: ["연재 팀이 처음 만든 농업 센서 시제품의 칩. 들고 있으면 10분 동안 XP +10%.", "The chip from the first farm sensor prototype Yeonjae's team built. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("las:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("lastsprint:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🔚 관평 테크노밸리 작은 사무실 불이 밤늦게까지 켜져 있다. 연재가 화이트보드 앞에서 같은 숫자를 세 번째 쓰고 있다.", "🔚 A small office in the Gwanpyeong techno valley has its lights on late. Yeonjae is writing the same number on the whiteboard for the third time."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "lastsprint"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("sensorchip", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("마지막 스프린트", "The Last Sprint"));
      if (good) K.life?.add?.("social", 8);
      K.emit("lastSprint", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🔚", color: "#c7d2fe", t: L("마지막 스프린트", "The Last Sprint"), m: L(`${S.step + 1}/${N}장, 관평 테크노밸리 작은 사무실`, `Chapter ${S.step + 1}/${N}, A small office in the Gwanpyeong techno valley`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "lastsprint"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🔚 마지막 스프린트", "🔚 The Last Sprint"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("관평 테크노밸리 빈 사무실 유리문에 쪽지 한 장. '넉 달 동안 고마웠습니다. 센서는 다음에 또.'", "A note on the glass door of an empty Gwanpyeong office: \"Thank you for four months. The sensors will be back another time.\""))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 관평, 전민에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Gwanpyeong or Jeonmin and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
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
            p.id = "lastsprint-done";
            p.append(el("p", null, res.gift ? L("연재가 작은 칩 하나를 건넨다. \"첫 시제품에서 뺀 거예요. 망했어도 이건 진짜 돌아갔거든요.\"", "Yeonjae hands over a small chip. \"Pulled it from our first prototype. We failed, but this thing really worked.\"") : L("연재가 열쇠를 반납하며 웃는다. \"끝까지 숫자 같이 봐 준 사람, 처음이었어요.\"", "Yeonjae smiles while handing back the keys. \"You looked at the numbers with me to the end. Nobody else did.\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.lastSprint = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
