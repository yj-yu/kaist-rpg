/* campus-fivethirty.js: 🥱 다섯 시 반 기차. 대전역 플랫폼, 서른여섯 서라(지어낸 인물)는 이 년째 새벽 다섯 시 반 고속열차로 서울에 출근한다. 집에 오면 밤 열 시. 여섯 살 리안은 자고 있다. 지난주 리안이 그린 가족 그림엔 서라가 기차로 그려져 있었다. 주인공과 함께하는 시내 이야기 다섯 장.
   - 버스로 대전역 쪽(station-market)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 새벽 플랫폼, 2장 기차 그림, 3장 기차 안 두 시간, 4장 가족 회의, 5장 마지막 다섯 시 반. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 trainticket(마지막 승차권, 버프).
   이벤트 fiveThirty {step, good, done, warm}
   API: KRPG.fiveThirty = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.fivethirty.v1"  끄기 ?fivethirty=0, 시험 ?fivethirtyany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]fivethirty=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.fivethirty.v1", ANY = /[?&]fivethirtyany=1\b/.test(location.search), PLACE = "station-market";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["새벽 다섯 시 이십 분, 대전역 플랫폼. 서라가 커피를 들고 기둥에 기대 눈을 감고 있다. 기차가 들어온다는 방송. 서라가 눈을 뜬다. \"이 년째예요. 하루 다섯 시간을 길에서 써요. 계산해 보니까 일 년이면 한 달 반이더라고요. 근데 이 회사 그만두면 이 경력이 없잖아요.\"", "Five twenty a.m., a Daejeon Station platform. Seora leans against a pillar with coffee, eyes closed. The announcement says the train is arriving. Seora opens their eyes. \"Two years now. Five hours a day on the road. I did the math: that's a month and a half a year. But if I quit this company, I lose this career.\""],
      [[["회사에 유연 근무나 재택 제도가 있는지부터 알아보자고 한다. 그만두기 전에 물어볼 것부터", "Suggest finding out first whether the company has flexible hours or remote work. Ask before quitting"], 1, ["서라가 기차에서 인사 규정을 찾는다. '주 1회 재택 가능, 팀장 승인.' \"이게 있었어요? 아무도 안 써서 없는 줄 알았어요.\" 서라가 팀장에게 메시지를 쓰다 멈춘다. 그리고 보낸다.", "On the train, Seora looks up the HR policy. 'Remote work once a week, with team lead approval.' \"This existed? Nobody uses it, so I assumed there wasn't one.\" Seora starts a message to the team lead, stops, then sends it."]],
       [["한 달 반을 어디에 쓰고 있는지 같이 적어 보자고 한다. 자는 시간, 일하는 시간, 그냥 버티는 시간", "Suggest writing down together where that month and a half goes: sleeping, working, just enduring"], 1, ["서라가 적는다. '기차 안: 자기 40분, 메일 50분, 멍 30분. 지하철: 버티기 40분.' 서라가 웃는다. \"버티기가 제일 길어요. 리안이한테 쓸 수 있는 시간이 하나도 없네요.\"", "Seora writes: 'On the train: sleep 40 min, email 50, zoning out 30. Subway: enduring 40.' Seora laughs. \"Enduring is the longest. None of it is time I could spend with Rian.\""]],
       [["에너지 음료 두 캔이면 충분하다고, 다들 그렇게 산다고 한다", "Say two energy drinks are plenty. Everyone lives like that"], 0, ["서라가 캔 두 개를 산다. 오전엔 버틴다. 오후 회의에서 손이 떨린다. 밤 열 시 기차에서 잠이 안 온다. 다음 날 새벽 다섯 시 이십 분, 서라가 캔을 세 개 산다.", "Seora buys two cans. Gets through the morning. Hands shake in the afternoon meeting. Can't sleep on the ten p.m. train home. Next morning at five twenty, Seora buys three."]]]],
    [["저녁 열 시 반, 서라네 거실. 냉장고에 리안의 그림이 붙어 있다. 엄마, 아빠 자리 대신 기차 한 대가 그려져 있다. 옆에 삐뚤삐뚤한 글씨. '기차 엄마.' 배우자가 말한다. \"유치원에서 가족 그리기 했대. 리안이가 그게 엄마래.\"", "Ten thirty p.m., Seora's living room. Rian's drawing is on the fridge. Where a parent should be, there's a train. Beside it, wobbly letters: 'Train Mom.' Seora's partner says, \"They drew families at daycare. Rian says that's you.\""],
      [[["재택 하는 날 하루를 리안과의 날로 정하자고 한다. 아침밥, 등원, 저녁까지", "Suggest making the remote work day Rian's day: breakfast, daycare drop-off, dinner and all"], 1, ["수요일. 서라가 리안 손을 잡고 유치원에 간다. 리안이 친구들에게 소리친다. \"우리 엄마야! 기차 안 탔어!\" 저녁엔 셋이 떡볶이를 먹는다. 리안이 새 그림을 그린다. 기차 옆에 사람 하나가 서 있다.", "Wednesday. Seora walks Rian to daycare, hand in hand. Rian shouts to friends, \"That's my mom! No train today!\" The three of them eat tteokbokki for dinner. Rian draws a new picture: a person standing next to the train."]],
       [["매일 돌아오는 기차에서 리안이 자기 전에 짧은 영상 통화를 하자고 한다. 창밖 풍경 보여 주며", "Suggest a short video call with Rian every day from the train home, before Rian's bedtime, showing the view out the window"], 1, ["밤 여덟 시 반, 돌아오는 기차 창밖. \"리안아, 이게 오송 불빛이야. 저기 다리에 불 켜졌다.\" 리안이 잠옷 차림으로 화면에 붙는다. \"불 몇 개야?\" 일주일 뒤, 리안이 '기차 엄마' 그림에 창문을 그려 넣는다. 창문 안에 손 흔드는 사람.", "Eight thirty p.m., the window of the train home. \"Rian, these are the lights of Osong. Look, the bridge is lit up.\" Rian, already in pajamas, presses close to the screen. \"How many lights?\" A week later, Rian adds a window to the 'Train Mom' drawing. Inside the window, someone waving."]],
       [["주말에 큰 장난감 선물로 미안함을 갚자고 한다", "Say make up for it with a big toy on the weekend"], 0, ["리안이 커다란 기차 장난감을 받는다. 좋아한다. 한 시간 동안. 월요일 새벽, 서라가 나가려는데 리안이 깨서 운다. \"장난감 말고 엄마.\" 서라가 다섯 시 반 기차를 놓친다.", "Rian gets a huge toy train. Loves it. For an hour. Monday at dawn, as Seora is leaving, Rian wakes up crying. \"Not the toy. You.\" Seora misses the five thirty."]]]],
    [["기차 안, 천안아산을 지난다. 서라가 허리를 짚는다. \"요즘 허리가 안 펴져요. 잠도 기차에서 자는 게 다예요. 병원 갈 시간이 없어요. 병원도 길에서 가야 하니까.\"", "On the train, past Cheonan-Asan. Seora presses a hand to their lower back. \"Lately I can't straighten my back. The only sleep I get is on the train. No time for a doctor. Even the doctor would have to happen on the road.\""],
      [[["기차 안 두 시간을 쪼개 쓰자고 한다. 처음 사십 분은 알람 맞추고 진짜 자고, 내리기 전 십 분은 통로에서 스트레칭", "Suggest splitting the two hours on the train: the first forty minutes, set an alarm and really sleep; the last ten before arriving, stretch in the aisle"], 1, ["알람 사십 분. 서라가 목베개를 하고 잔다. 진짜로. 서울 도착 십 분 전, 통로 끝 연결 칸에서 허리를 편다. 일주일 뒤 서라가 말한다. \"허리가 반은 펴졌어요. 나머지 반은 회사 의자 탓이에요.\"", "Alarm set for forty minutes. Seora sleeps with a neck pillow. Actually sleeps. Ten minutes before Seoul, Seora stretches in the gangway between cars. A week later Seora says, \"My back's halfway straight. The other half is the office chair's fault.\""]],
       ["friend", 1, ["친구가 말한다. \"우리 학교 체육관에 밤 아홉 시 반까지 여는 재활 운동 교실 있어. 대전역에서 버스 한 번이야.\" 재택 하는 수요일 저녁, 서라가 매트 위에 눕는다. 강사가 허리를 눌러 본다. \"기차 많이 타시죠?\" 서라가 웃는다. \"티 나요?\"", "Your friend says, \"Our school gym has a rehab exercise class that runs until nine thirty at night. One bus from Daejeon Station.\" On remote Wednesday evening, Seora lies down on a mat. The instructor presses on their back. \"You ride trains a lot, don't you?\" Seora laughs. \"It shows?\""]],
       [["허리는 주말에 몰아서 쉬면 된다고, 평일은 버티자고 한다", "Say rest the back all at once on weekends. Just push through weekdays"], 0, ["주말 이틀 동안 서라는 누워만 있다. 리안이 공원에 가자고 조른다. \"엄마 허리 아파.\" 월요일 새벽 다섯 시 이십 분, 서라가 플랫폼 계단에서 멈춘다. 한 칸 오르는 데 숨을 고른다.", "Seora spends both weekend days lying down. Rian begs to go to the park. \"Mom's back hurts.\" Monday at five twenty, Seora stops on the platform stairs, catching their breath at every step."]]]],
    [["서라에게 대덕 연구 단지 쪽 회사에서 연락이 왔다. 연봉은 지금보다 조금 적다. 출근은 버스로 이십 분. 서라가 식탁에 서류를 놓는다. 배우자와 리안이 앉아 있다. 서라가 주인공에게 문자를 보낸다. '어떻게 정해야 할지 모르겠어요.'", "Seora gets an offer from a company near the Daedeok research complex. A bit less pay than now. Twenty minutes to work by bus. Seora lays the papers on the table. Seora's partner and Rian are sitting there. Seora texts the player: 'I don't know how to decide.'"],
      [[["숫자로 가족 회의를 하자고 한다. 연봉 차이, 기차 값, 길에서 쓰는 시간, 같이 먹는 저녁 수까지 다 적어서", "Suggest a family meeting with numbers: the pay difference, train fares, hours on the road, and how many dinners together, all written down"], 1, ["종이 한 장. '연봉 차이: 한 달 이십만 원. 기차 값: 한 달 이십오만 원. 길에서: 한 달 백 시간 → 열네 시간. 같이 먹는 저녁: 한 달 넷 → 스물.' 배우자가 웃는다. \"오히려 오만 원 남네.\" 리안이 '스물'에 동그라미를 친다.", "One sheet of paper. 'Pay difference: 200,000 won a month. Train fare: 250,000 a month. On the road: 100 hours a month → 14. Dinners together: 4 a month → 20.' The partner laughs. \"We actually come out 50,000 ahead.\" Rian circles the '20'."]],
       [["리안에게도 물어보자고 한다. 여섯 살 말로, 엄마가 저녁에 집에 있으면 뭘 하고 싶은지", "Suggest asking Rian too, in six-year-old words: what would Rian want to do if Mom were home in the evenings?"], 1, ["리안이 손가락을 접는다. \"떡볶이 먹기. 같이 목욕하기. 그림 그리기. 기차 구경 가기.\" 배우자가 묻는다. \"기차는 왜?\" \"엄마랑 같이 타고 싶어서. 엄마 혼자 말고.\" 서라가 리안을 안는다.", "Rian counts on their fingers. \"Eat tteokbokki. Take a bath together. Draw pictures. Go look at trains.\" The partner asks, \"Why trains?\" \"I want to ride one with Mom. Not Mom all alone.\" Seora hugs Rian."]],
       [["경력 생각하면 서울에 남는 게 맞다고, 서라 혼자 정하자고 한다. 가족은 결국 이해할 거라고", "Say staying in Seoul is right for the career, and Seora should decide alone. The family will understand eventually"], 0, ["서라가 서류를 서랍에 넣는다. 배우자는 아무 말도 하지 않는다. 그 주 금요일, 서라가 밤 열한 시에 들어온다. 냉장고에 새 그림이 붙어 있다. 이번엔 기차만 있다. 사람 없이.", "Seora puts the papers in a drawer. The partner says nothing. That Friday, Seora gets home at eleven. A new drawing on the fridge. This time just a train. No person."]]]],
    [["서라의 마지막 다섯 시 반 기차. 대전역 플랫폼. 같은 기둥 옆에 이 년 동안 눈인사만 한 통근자 셋이 서 있다. 서라가 커피 넉 잔을 들고 있다. \"오늘이 마지막이에요. 이 사람들한테 뭐라고 해야 할지.\"", "Seora's last five thirty train. The Daejeon Station platform. By the same pillar stand three commuters Seora has only nodded to for two years. Seora is holding four coffees. \"Today's the last one. I don't know what to say to them.\""],
      [[["커피를 건네며 이름을 묻고, 재택 제도 얘기를 나눠 주자고 한다. 아무도 안 써서 없는 줄 알았던 그거", "Suggest handing over the coffees, asking their names, and sharing about the remote work policy. The one Seora thought didn't exist because nobody used it"], 1, ["이 년 만에 이름을 안다. 하나는 은행, 하나는 병원, 하나는 학교. 서라가 말한다. \"회사 규정 한번 찾아보세요. 저는 이 년 동안 몰랐어요.\" 기차가 들어온다. 셋이 손을 흔든다. 한 사람이 휴대폰으로 규정을 찾기 시작한다.", "Names, after two years. One works at a bank, one at a hospital, one at a school. Seora says, \"Look up your company's policies. I didn't know for two whole years.\" The train pulls in. All three wave. One of them starts searching the policy on their phone."]],
       [["마지막 승차권을 리안 그림책 사이에 끼워 두자고 한다. 다음엔 같이 타는 기차표를 붙이게", "Suggest tucking the last ticket into Rian's picture book, with room to add a ticket for a ride together next time"], 1, ["승차권 한 장, 그림책 마지막 장. 주말, 서라와 리안이 대전역에서 기차를 탄다. 오송까지, 이십 분. 리안이 창밖 논을 가리킨다. \"새 세 마리!\" 리안이 두 번째 표를 첫 표 옆에 붙인다. \"이번엔 같이.\"", "One ticket, the last page of a picture book. On the weekend, Seora and Rian board a train at Daejeon Station. To Osong, twenty minutes. Rian points at a rice field. \"Three birds!\" Rian pastes the second ticket next to the first. \"This time, together.\""]],
       [["마지막 날이니 아무한테도 말하지 말고 조용히 떠나자고 한다. 어차피 모르는 사람들이라고", "Say it's the last day, so just leave quietly without telling anyone. They're strangers anyway"], 0, ["서라가 커피 넉 잔을 혼자 들고 탄다. 셋 다 식는다. 다음 주 월요일, 기둥 옆 세 사람이 서라 자리를 쳐다본다. 아무도 이유를 모른다.", "Seora boards with all four coffees. All of them go cold. The next Monday, the three by the pillar glance at Seora's usual spot. Nobody knows why it's empty."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.trainticket) K.bag.ITEMS.trainticket = { ic: "🥱", n: ["마지막 승차권", "The last ticket"], price: 0, buff: 10, d: ["서라가 이 년 동안 탄 다섯 시 반 기차의 마지막 승차권 사본. 들고 있으면 10분 동안 XP +10%.", "A copy of the last ticket from two years of Seora's five thirty train. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("fiv:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("fivethirty:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🥱 새벽 다섯 시 이십 분, 대전역 플랫폼. 서라가 커피를 든 채 기둥에 기대 눈을 감고 있다.", "🥱 Five twenty a.m. on a Daejeon Station platform. Seora leans against a pillar, coffee in hand, eyes closed."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "fivethirty"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("trainticket", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("다섯 시 반 기차", "The Five Thirty Train"));
      if (good) K.life?.add?.("social", 8);
      K.emit("fiveThirty", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🥱", color: "#e9d5ff", t: L("다섯 시 반 기차", "The Five Thirty Train"), m: L(`${S.step + 1}/${N}장, 대전역 새벽 플랫폼`, `Chapter ${S.step + 1}/${N}, A Daejeon Station platform at dawn`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "fivethirty"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🥱 다섯 시 반 기차", "🥱 The Five Thirty Train"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("대전역 플랫폼 기둥에 작은 쪽지가 붙어 있다. '회사 규정 한번 찾아보세요. 재택, 생각보다 있어요.'", "A small note is stuck to a pillar on the Daejeon Station platform: \"Look up your company's policies. Remote work exists more than you'd think.\""))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 대전역에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Daejeon Station and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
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
            p.id = "fivethirty-done";
            p.append(el("p", null, res.gift ? L("서라가 승차권 사본을 건넨다. \"진짜는 리안이 그림책에 붙어 있어요. 이건 당신 거. 새벽에 같이 서 있어 줬잖아요.\"", "Seora hands over a copy of the ticket. \"The real one's glued in Rian's picture book. This one's yours. You stood there with me at dawn.\"") : L("서라가 리안의 새 그림을 보여 준다. 기차 옆에 사람 둘. \"이번엔 나도 있어요.\"", "Seora shows Rian's new drawing: two people beside a train. \"This time I'm in it.\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.fiveThirty = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
