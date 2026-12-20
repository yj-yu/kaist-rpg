/* campus-jurybox.js: 🧑‍⚖️ 둔산 배심원 통지서. 둔산동 법원에서 국민참여재판 배심원으로 뽑힌 주인공이, 은퇴 택시 기사 명선 어르신(일흔)과 야간 근무를 마친 간호사 은채(서른, 모두 지어낸 인물) 사이에서 새벽 자전거 사건 하나를 따져 보는 시내 이야기 다섯 장. 사건과 사람은 모두 지어낸 것.
   - 버스로 둔산, 탄방(dunsan-tanbang)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 통지서, 2장 흐린 화면, 3장 자물쇠 번호, 4장 여섯 대 셋, 5장 법원 앞 국수. 1장은 친구에게 부탁하기도 좋음(수업 노트).
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 jury_badge(배심원 출입증 사본, 버프).
   이벤트 juryBox {step, good, done, warm}
   API: KRPG.juryBox = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.jurybox.v1"  끄기 ?jurybox=0, 시험 ?juryboxany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]jurybox=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.jurybox.v1", ANY = /[?&]juryboxany=1\b/.test(location.search), PLACE = "dunsan-tanbang";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["기숙사 우편함에 누런 봉투 하나. '국민참여재판 배심원 후보 선정 기일 안내, 둔산동 법원.' 날짜는 다음 주 화요일, 전공 수업이 두 개 있는 날이다. 봉투 뒤에 작은 글씨. '정당한 이유 없이 나오지 않으면 과태료가 있을 수 있습니다.'", "An envelope in the dorm mailbox: \"Notice of Jury Selection, Citizen Participation Trial, Dunsan-dong Court.\" The date is next Tuesday, a day with two major classes. Small print on the back: \"Failure to appear without good reason may result in a fine.\""],
      [[["교수님께 통지서를 보여 드리고 출석 인정을 여쭌 뒤 법원에 간다", "Show the notice to your professor, ask about an attendance excuse, then go to court"], 1, ["교수님이 통지서를 보더니 웃는다. \"배심원이라니, 그건 빠져도 돼. 다녀와서 얘기해 줘.\" 화요일 아침, 둔산동 법원 대기실에 후보 마흔 명. 옆자리 명선 어르신이 말을 건다. \"택시 사십 년에 이런 건 처음이야.\"", "The professor reads the notice and smiles. \"Jury duty? That's a fine reason to miss class. Tell me about it after.\" Tuesday morning, forty candidates in the Dunsan-dong courthouse waiting room. Myeongseon, in the next seat, strikes up a conversation. \"Forty years driving a taxi and this is a first.\""]],
       ["friend", 1, ["친구가 말한다. \"수업 노트는 내가 해 줄게. 가서 잘 봐.\" 화요일, 둔산동 법원. 후보 마흔 명 가운데 아홉에 이름이 불린다. 옆에 앉은 야간 근무복 차림 간호사 은채가 하품을 참는다. \"퇴근하고 바로 왔어요.\"", "Your friend says, \"I'll take notes for you. Go see how it works.\" Tuesday, the Dunsan-dong court. Of forty candidates, nine names get called, yours included. Eunchae, a nurse still in night-shift scrubs, stifles a yawn in the next seat. \"Came straight from work.\""]],
       [["바쁘니까 안 가고 버틴다", "Ignore it because you're busy"], 0, ["두 달 뒤 기숙사 우편함에 또 봉투가 온다. 이번엔 과태료 안내다. 그날 법원에서 무슨 일이 있었는지는 끝내 모른다.", "Two months later, another envelope arrives. This time it's a fine notice. You never find out what happened at the court that day."]]]],
    [["재판 첫날. 사건은 새벽 세 시, 둔산동 편의점 앞에 묶여 있던 자전거를 대학원생 승우(스물여섯)가 풀어 타고 간 일이다. 승우는 \"제 자전거인 줄 알았어요\"라고 한다. 검사가 편의점 CCTV를 튼다. 화면이 뿌옇다. 쉬는 시간에 명선 어르신이 팔짱을 낀다. \"척 보면 알아. 새벽 세 시에 남의 자전거 푸는 사람이 어딨어.\"", "Day one of the trial. At three in the morning, Seungu, a twenty-six-year-old grad student, unlocked a bike parked outside a Dunsan-dong convenience store and rode off. Seungu says, \"I thought it was mine.\" The prosecutor plays the store's CCTV. The image is blurry. At the break, Myeongseon crosses their arms. \"You can tell at a glance. Who unlocks someone else's bike at 3 a.m.?\""],
      [[["판단은 증거를 다 보고 하자며, 같이 쪽지에 본 것만 적어 보자고 한다", "Suggest waiting until all the evidence is in, and noting down only what you actually saw"], 1, ["명선 어르신이 마지못해 볼펜을 든다. '자전거 검은색. 바구니 있음. 자물쇠 푸는 데 십 초.' 은채가 덧붙인다. '헤매지 않고 바로 풀었음.' 어르신이 쪽지를 내려다본다. \"십 초면, 번호를 알았단 거네.\"", "Myeongseon reluctantly picks up a pen. \"Black bike. Has a basket. Ten seconds to unlock.\" Eunchae adds: \"Didn't fumble, opened it right away.\" Myeongseon looks down at the note. \"Ten seconds means they knew the code.\""]],
       [["판사님이 처음에 한 말, '확신이 들 때만 유죄'를 다시 떠올려 보자고 한다", "Suggest recalling what the judge said at the start: guilty only when you're sure"], 1, ["은채가 고개를 끄덕인다. \"합리적인 의심이 남으면 안 된다고 했어요.\" 명선 어르신이 입을 다물었다가 말한다. \"택시 할 때 손님 겉만 보고 판단했다가 틀린 적 많지.\"", "Eunchae nods. \"They said no reasonable doubt can remain.\" Myeongseon goes quiet, then says, \"Back in the taxi, I judged plenty of passengers by looks and got it wrong.\""]],
       [["어르신 말에 맞장구친다", "Agree with Myeongseon"], 0, ["명선 어르신이 만족한 듯 고개를 끄덕인다. 은채는 아무 말 없이 커피를 마신다. 쉬는 시간이 끝나고, 당신 쪽지는 비어 있다.", "Myeongseon nods, satisfied. Eunchae drinks coffee without a word. The break ends, and your notepad is blank."]]]],
    [["둘째 날. 변호인이 증거 사진을 띄운다. 승우 자전거와 편의점 앞 자전거. 같은 회사, 같은 검은색, 같은 바구니. 자물쇠도 같은 네 자리 번호식이다. 은채가 눈을 비빈다. \"둘이 쌍둥이네.\" 그런데 번호는 누구 것이었을까.", "Day two. The defense puts up photos: Seungu's bike and the one outside the store. Same model, same black, same basket. Both locks are the same four-digit combination type. Eunchae rubs their eyes. \"They're twins.\" But whose code was it?"],
      [[["두 자물쇠의 공장 기본 번호가 같은지 판사님께 질문지를 올린다", "Send the judge a written question: do the two locks share the same factory default code?"], 1, ["판사가 질문지를 읽고 증인에게 묻는다. 자전거 주인이 머뭇거린다. \"번호를 안 바꿨어요. 공장 번호 그대로.\" 승우 자물쇠도 공장 번호 그대로였다. 명선 어르신이 쪽지에 크게 적는다. '같은 번호.'", "The judge reads the question and asks the witness. The bike's owner hesitates. \"I never changed the code. Still the factory one.\" Seungu's lock was on the factory code too. Myeongseon writes big on the note: \"Same code.\""]],
       [["승우 자전거가 그날 밤 어디 있었는지 기록을 다시 보자고 한다", "Suggest re-checking where Seungu's own bike was that night"], 1, ["기록 한 장. 승우 자전거는 그날 저녁 편의점 옆 골목에 묶여 있다가 이튿날 아침 그대로 발견됐다. 은채가 말한다. \"자기 자전거를 찾다가 바로 옆 거를 푼 거네요.\" 명선 어르신이 턱을 괸다.", "One record: Seungu's bike had been locked in the alley next to the store that evening and was found there untouched the next morning. Eunchae says, \"They were looking for their own and unlocked the one right beside it.\" Myeongseon rests their chin on a hand."]],
       [["사진은 다 비슷하니 넘기자고 한다", "Say the photos all look the same, so skip them"], 0, ["명선 어르신이 다시 팔짱을 낀다. \"거봐, 다 똑같잖아.\" 쪽지엔 아무것도 더해지지 않는다.", "Myeongseon crosses their arms again. \"See? All the same.\" Nothing more goes on the note."]]]],
    [["평의실. 배심원 아홉 명이 첫 손을 든다. 유죄 여섯, 무죄 셋. 무죄 쪽은 당신, 은채, 그리고 놀랍게도 명선 어르신. 유죄 쪽 한 사람이 시계를 본다. \"벌써 다섯 시예요. 다수결로 끝냅시다.\"", "The deliberation room. Nine jurors raise hands for the first time. Six guilty, three not guilty: you, Eunchae, and, surprisingly, Myeongseon. Someone on the guilty side checks the clock. \"It's already five. Let's go by majority and finish.\""],
      [[["유죄 쪽 여섯 명의 이유를 한 사람씩 끝까지 듣고, 쪽지의 '같은 번호'를 같이 본다", "Hear out each of the six on the guilty side, then look at the \"same code\" note together"], 1, ["여섯 이유를 듣는 데 사십 분. 대부분 '새벽 세 시'와 '대학원생이 왜'였다. 명선 어르신이 쪽지를 탁자 가운데 놓는다. \"나도 처음엔 그랬어. 근데 번호가 같아.\" 두 번째 손. 유죄 둘, 무죄 일곱.", "Hearing all six reasons takes forty minutes. Most come down to \"3 a.m.\" and \"why would a grad student.\" Myeongseon puts the note in the middle of the table. \"I thought so too at first. But the code's the same.\" Second vote: two guilty, seven not guilty."]],
       [["판사님께 '합리적 의심'을 다시 설명해 달라고 요청한다", "Ask the judge to explain \"reasonable doubt\" again"], 1, ["판사가 평의실에 와서 천천히 말한다. \"의심이 남는다면, 무죄 쪽으로 기울어야 합니다.\" 판사가 나가자 한 사람이 손을 내린다. \"번호가 같은 건 의심이 남긴 하네요.\" 두 번째 손. 유죄 셋, 무죄 여섯.", "The judge comes in and speaks slowly. \"If doubt remains, you should lean toward not guilty.\" After the judge leaves, one person lowers their hand. \"The same code does leave doubt.\" Second vote: three guilty, six not guilty."]],
       [["다들 피곤하니 다수결로 끝내자고 한다", "Say everyone's tired, so finish by majority"], 0, ["은채가 고개를 숙인다. 명선 어르신이 쪽지를 접어 주머니에 넣는다. 평결서에 '유죄 6, 무죄 3'이 적힌다.", "Eunchae lowers their head. Myeongseon folds the note into a pocket. The verdict form reads \"Guilty 6, Not Guilty 3.\""]]]],
    [["재판이 끝나고 해 질 녘. 판사가 배심원 의견을 참고해 판결을 내렸다. 법원 앞 계단에서 명선 어르신이 넥타이를 푼다. 은채는 야간 근무 가방을 다시 멘다. 승우가 멀리서 깊이 고개를 숙이고 버스 정류장으로 걸어간다.", "Dusk after the trial. The judge has ruled, taking the jury's view into account. On the courthouse steps, Myeongseon loosens a tie. Eunchae shoulders the night-shift bag again. In the distance, Seungu bows deeply and walks toward the bus stop."],
      [[["셋이 법원 앞 국숫집에서 저녁을 같이 먹자고 한다", "Suggest the three of you have dinner at the noodle shop across from the court"], 1, ["잔치국수 세 그릇. 명선 어르신이 젓가락을 들다 말한다. \"택시 사십 년에 척 보면 안다는 말, 이제 안 할라고.\" 은채가 웃는다. \"저도 응급실에서 그 말 많이 해요. 줄여야겠어요.\" 국수 김이 셋 사이로 오른다.", "Three bowls of banquet noodles. Myeongseon pauses, chopsticks raised. \"Forty years of 'you can tell at a glance.' I think I'll stop saying that.\" Eunchae laughs. \"I say that a lot in the ER too. Should cut back.\" Steam from the noodles rises between the three of you."]],
       [["평의 내용은 빼고, 배운 것만 셋이 한 줄씩 적어 교수님과 친구들에게 들려준다", "Leaving the deliberations out, have the three of you each write one line about what you learned, to share with your professor and friends"], 1, ["명선 어르신: '쪽지에는 본 것만.' 은채: '피곤할수록 천천히.' 당신: '확신이 들 때만.' 다음 주 수업에서 교수님이 일기를 칠판에 옮겨 적는다. \"이게 오늘 수업보다 낫네.\"", "Myeongseon: \"Only write what you saw.\" Eunchae: \"The more tired you are, the slower you go.\" You: \"Only when you're sure.\" Next week in class, the professor copies the diary onto the board. \"This beats today's lecture.\""]],
       [["바로 버스를 타고 기숙사로 간다", "Take the bus straight back to the dorm"], 0, ["버스 창밖으로 법원이 멀어진다. 그날 무슨 일이 있었는지 말할 사람이 없다. 배심원은 평의 내용을 밖에서 말하지 않으니까, 그건 원래 그렇다.", "The courthouse shrinks in the bus window. There's no one to tell about the day. Jurors don't discuss deliberations outside anyway, so that's how it goes."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.jury_badge) K.bag.ITEMS.jury_badge = { ic: "🧑‍⚖️", n: ["배심원 출입증 사본", "A juror pass copy"], price: 0, buff: 10, d: ["둔산동 법원 국민참여재판 배심원 출입증 기념 사본. 뒷면에 \"확신이 들 때만\"이라고 적혀 있다. 들고 있으면 10분 동안 XP +10%.", "A souvenir copy of a juror pass from the Dunsan-dong citizen participation trial, with \"Only when you're sure\" written on the back. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("jur:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("jurybox:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🧑‍⚖️ 기숙사 우편함에 둔산동 법원에서 온 누런 봉투가 들어 있다.", "🧑‍⚖️ A manila envelope from the Dunsan-dong court sits in your dorm mailbox."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "jurybox"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("jury_badge", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("둔산 배심원 통지서", "The Dunsan jury notice"));
      if (good) K.life?.add?.("social", 8);
      K.emit("juryBox", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🧑‍⚖️", color: "#c4b5fd", t: L("둔산 배심원 통지서", "The Dunsan jury notice"), m: L(`${S.step + 1}/${N}장, 둔산동 법원`, `Chapter ${S.step + 1}/${N}, Dunsan-dong court`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "jurybox"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🧑‍⚖️ 둔산 배심원 통지서", "🧑‍⚖️ The Dunsan jury notice"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("둔산동 법원 앞 국숫집 창가에 명선 어르신이 앉아 지나가는 버스를 본다.", "Myeongseon sits by the window of the noodle shop across from the Dunsan-dong court, watching the buses go by."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 둔산, 탄방에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Dunsan or Tanbang and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orju:" + S.step + a) - mix("orju:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "jurybox-done";
            p.append(el("p", null, res.gift ? L("법원 직원이 출입증 기념 사본을 건넨다. \"배심원님들 다 하나씩 드려요. 수고하셨습니다.\"", "A court clerk hands you a souvenir copy of the juror pass. \"Every juror gets one. Thank you for your service.\"") : L("명선 어르신이 손을 든다. \"택시 타면 연락해. 공짜는 아니고!\"", "Myeongseon raises a hand. \"Call me if you need a cab. Not free, mind you!\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.juryBox = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
