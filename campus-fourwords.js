/* campus-fourwords.js: ✋ 네 낱말. 관평 공단 금속 가공 공장, 네팔에서 온 스물여섯 수닐(지어낸 인물)은 이 년째 프레스 옆에서 일한다. 어제 길 반장이 "멈춰!"라고 소리쳤을 때, 수닐은 그 말을 몰라서 손을 한 번 더 넣었다. 다치지는 않았다. 오늘 수닐은 장갑 낀 손을 계속 쥐었다 편다. 주인공과 함께하는 시내 이야기 다섯 장.
   - 버스로 관평, 전민(gwanpyeong-jeonmin)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 프레스 옆, 2장 표지판, 3장 일요일 교실, 4장 반장의 손, 5장 다사인. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 signcard(손 신호 카드, 버프).
   이벤트 fourWords {step, good, done, warm}
   API: KRPG.fourWords = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.fourwords.v1"  끄기 ?fourwords=0, 시험 ?fourwordsany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]fourwords=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.fourwords.v1", ANY = /[?&]fourwordsany=1\b/.test(location.search), PLACE = "gwanpyeong-jeonmin";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["점심시간, 관평 공단 공장 뒤 그늘. 수닐이 도시락을 열지 않고 있다. 장갑 낀 손을 쥐었다 편다. 프레스 소리가 멀리서 쿵, 쿵. 수닐이 말한다. \"반장님이 뭐라고 했어요. 큰 소리. 나는 '빨리'인 줄 알았어요. 그래서 더 빨리 했어요.\"", "Lunch break, in the shade behind a factory in the Gwanpyeong industrial park. Sunil hasn't opened the lunchbox. Gloved hands clench and open. The press thuds in the distance. Sunil says, \"The lead shouted something. Loud. I thought it meant 'faster'. So I went faster.\""],
      [[["어제 일을 길 반장에게 사실대로 같이 말하러 가자고 한다. 수닐이 잘못한 게 아니라 말이 안 통한 거라고", "Suggest going together to tell Lead Gil exactly what happened yesterday. It wasn't Sunil's fault; the words just didn't get through"], 1, ["길 반장이 담배를 끈다. 수닐 말을 끝까지 듣는다. 한참 말이 없다. \"나는 소리만 크게 지르면 되는 줄 알았네. 이 년 동안.\" 반장이 수닐 장갑을 본다. \"손, 괜찮아?\" \"괜찮아요.\" \"다행이다. 진짜.\"", "Lead Gil puts out a cigarette and hears Sunil out to the end. Silent for a long time. \"I thought shouting louder was enough. For two years.\" The lead looks at Sunil's gloves. \"Your hand, okay?\" \"Okay.\" \"Thank goodness. Really.\""]],
       [["공장에서 꼭 알아야 할 말이 몇 개인지 같이 세어 보자고 한다. 수닐이 모르는 말부터", "Suggest counting together how many words are essential on the factory floor, starting with ones Sunil doesn't know"], 1, ["수닐이 종이에 적는다. 아는 말: 빨리, 밥, 퇴근. 모르는 말: 멈춰, 손 빼, 위험, 괜찮아? 수닐이 웃는다. \"빨리는 알고 멈춰는 몰라요. 이상하죠. 다들 빨리만 말했어요.\"", "Sunil writes on paper. Words known: faster, food, clock out. Words unknown: stop, hands out, danger, you okay? Sunil laughs. \"I know 'faster' but not 'stop'. Strange, right? Everyone only ever said faster.\""]],
       [["한국에 왔으면 한국어를 빨리 배워야 한다고, 오늘부터 혼자 공부하라고 한다", "Say anyone who comes to Korea needs to learn Korean fast, so start studying alone today"], 0, ["수닐이 고개를 끄덕인다. 밤에 기숙사에서 단어장을 편다. 교재 첫 장은 '안녕하세요', '감사합니다'. '멈춰'는 백이십 쪽에 있다. 다음 날 프레스 옆에서 수닐은 또 반장 입만 본다.", "Sunil nods. At night in the dorm, opens a vocabulary book. Page one: 'hello', 'thank you'. 'Stop' is on page one twenty. The next day by the press, Sunil watches the lead's mouth again."]]]],
    [["공장 벽 안전 표지판. '협착 주의. 운전 중 손 넣지 마시오.' 한국어뿐이다. 공장엔 네팔, 베트남, 우즈베키스탄에서 온 사람이 열하나. 길 반장이 표지판 앞에 선다. \"이거 바꾸려면 어떻게 해야 하나.\"", "The safety sign on the factory wall: 'Crush hazard. Do not insert hands while running.' Korean only. Eleven workers here came from Nepal, Vietnam and Uzbekistan. Lead Gil stands in front of the sign. \"How do we even change this?\""],
      [[["말보다 그림을 크게 넣고, 수닐과 동료들이 자기 말로 직접 번역해 밑에 적게 하자고 한다", "Suggest making the picture big, and having Sunil and coworkers translate it in their own words underneath"], 1, ["표지판 가운데 커다란 손바닥 그림, 빨간 줄. 그 밑에 네 줄. 네팔어는 수닐이, 베트남어는 투가, 우즈베크어는 아지즈가 쓴다. 아지즈가 웃는다. \"번역기는 '협착'을 '김치'라고 했어요.\"", "A huge palm with a red slash in the middle of the sign. Four lines below. Sunil writes the Nepali, Thu the Vietnamese, Aziz the Uzbek. Aziz laughs. \"The translation app turned 'crush hazard' into 'kimchi'.\""]],
       [["외국인 노동자 지원 센터에 연락해 안전 표지 번역과 통역을 도와줄 수 있는지 묻자고 한다", "Suggest contacting the migrant worker support center to ask about help with translating safety signs and interpretation"], 1, ["센터 상담사가 말한다. \"안전 표지 그림 자료가 있어요. 언어별로요. 처음 일주일은 통역 전화도 연결해 드릴게요.\" 길 반장이 자료를 출력한다. 열한 장. \"이게 다 있었네.\"", "The center counselor says, \"We have pictogram safety signs, by language. For the first week we can also connect an interpreter line.\" Lead Gil prints the materials. Eleven pages. \"All this existed the whole time.\""]],
       [["번역기 앱으로 돌려서 오늘 바로 붙이자고 한다. 빠른 게 최고라고", "Say run it through a translation app and post it today. Fast is best"], 0, ["표지판 밑에 네 줄이 붙는다. 수닐이 읽고 고개를 갸웃한다. \"이건 '손을 사랑하지 마세요'예요.\" 아무도 고치지 않는다. 표지판은 그대로 웃음거리가 된다.", "Four lines go up under the sign. Sunil reads them and tilts their head. \"This says 'Do not love your hands'.\" Nobody fixes it. The sign just becomes a joke."]]]],
    [["일요일, 수닐이 기숙사 침대에 누워 있다. 일주일 중 유일하게 쉬는 날. \"한국어 교실 가라는데요. 일요일밖에 없어요. 근데 일요일엔 자고 싶어요. 엄마한테 영상 통화도 해야 하고.\"", "Sunday. Sunil lies on a dorm bed. The only day off all week. \"They say go to Korean class. It's only on Sundays. But on Sundays I want to sleep. And video call my mom.\""],
      [[["교재 대신 공장에서 쓰는 말만 모은 단어장을 같이 만들자고 한다. 하루 두 개씩, 점심시간에", "Suggest making a vocabulary list together of only factory words instead of a textbook. Two a day, at lunch"], 1, ["단어장 첫 장. '멈춰 = 로크. 손 빼 = 핫 니칼. 위험 = 카트라. 괜찮아? = 틱 차?' 점심마다 두 개씩. 셋째 주, 수닐이 길 반장에게 먼저 말한다. \"반장님, 저 기계 소리 이상해요. 멈춰요?\" 반장이 기계를 끈다. 벨트가 닳아 있다.", "Page one of the list: 'Stop = rok. Hands out = haat nikaal. Danger = khatara. You okay? = thik chha?' Two words every lunch. By week three, Sunil speaks to Lead Gil first. \"Lead, that machine sounds weird. Stop?\" The lead shuts it off. The belt is worn through."]],
       ["friend", 1, ["친구가 말한다. \"우리 학교 동아리에서 일요일 오후에 관평으로 출장 한국어 교실 해. 기숙사 휴게실에서. 한 시간만.\" 오후 네 시, 휴게실. 수닐과 동료 일곱이 슬리퍼 차림으로 앉는다. 친구가 묻는다. \"오늘 배우고 싶은 말?\" 수닐이 손을 든다. \"엄마한테 '밥 잘 먹어요'요.\"", "Your friend says, \"My school club runs a pop-up Korean class in Gwanpyeong on Sunday afternoons. In the dorm lounge. Just one hour.\" Four p.m., the lounge. Sunil and seven coworkers sit in slippers. Your friend asks, \"What do you want to learn today?\" Sunil raises a hand. \"How to tell my mom 'I'm eating well'.\""]],
       [["일요일 쉬는 건 사치라고, 교실 여섯 시간 다 들으라고 한다", "Say resting on Sunday is a luxury, so attend the full six hours of class"], 0, ["수닐이 교실에 앉는다. 오후 세 시, 졸기 시작한다. 엄마 영상 통화를 놓친다. 월요일 아침, 프레스 앞에서 하품을 한다. 길 반장이 말한다. \"수닐, 졸면 위험해.\" 수닐은 '위험'만 알아듣는다.", "Sunil sits in class. By three p.m., nodding off. Misses the video call with Mom. Monday morning at the press, yawning. Lead Gil says, \"Sunil, dozing off is dangerous.\" Sunil catches only 'dangerous'."]]]],
    [["공장 소음 속. 길 반장이 소리를 질러도 귀마개 때문에 잘 안 들린다. 한국인 직원도 마찬가지다. 길 반장이 귀마개를 빼며 말한다. \"말을 배우는 것도 좋은데, 이 소리 속에선 한국 사람끼리도 안 들려.\"", "Factory noise. Even when Lead Gil shouts, earplugs muffle it. Same for the Korean workers. Lead Gil takes out earplugs and says, \"Learning words is good, but in this noise even Koreans can't hear each other.\""],
      [[["소리 대신 손 신호를 정하자고 한다. 모두가 같이, 네 가지만. 멈춰, 손 빼, 위험, 괜찮아", "Suggest agreeing on hand signals instead of sound. Everyone together, just four: stop, hands out, danger, okay"], 1, ["휴게실 벽에 그림 네 장. 주먹을 들면 멈춰. 손바닥을 몸 쪽으로 당기면 손 빼. 팔로 엑스면 위험. 엄지면 괜찮아. 다음 날 프레스 옆, 길 반장이 주먹을 든다. 수닐, 아지즈, 한국인 직원 셋이 동시에 멈춘다.", "Four drawings on the lounge wall. Fist up: stop. Palm pulled toward the body: hands out. Arms crossed in an X: danger. Thumbs up: okay. The next day by the press, Lead Gil raises a fist. Sunil, Aziz and three Korean workers all stop at once."]],
       [["길 반장도 네팔어, 베트남어 한 마디씩 배우자고 한다. 수닐이 선생님으로", "Suggest Lead Gil learn one word each of Nepali and Vietnamese too, with Sunil as teacher"], 1, ["점심시간, 수닐이 반장에게 가르친다. \"로크. 멈춰.\" 반장이 따라 한다. \"로크!\" 너무 크다. 다들 웃는다. 그날 오후 반장이 기계 앞에서 외친다. \"멈춰! 로크!\" 수닐이 그 자리에서 손을 뗀다. 반장이 엄지를 든다.", "At lunch, Sunil teaches the lead. \"Rok. Stop.\" The lead repeats, \"Rok!\" Way too loud. Everyone laughs. That afternoon the lead shouts at the machine, \"Stop! Rok!\" Sunil pulls back on the spot. The lead gives a thumbs up."]],
       [["알아듣고 못 알아듣고는 듣는 쪽 책임이라고, 반장은 하던 대로 하자고 한다", "Say understanding is the listener's responsibility, so the lead should carry on as before"], 0, ["길 반장이 하던 대로 소리를 지른다. 귀마개 너머로 아무도 듣지 못한다. 일주일 뒤, 한국인 직원 하나가 손가락을 살짝 다친다. 반장이 말한다. \"한국 사람도 못 들었구나.\"", "Lead Gil keeps shouting as before. Nobody hears through the earplugs. A week later, a Korean worker gets a finger slightly hurt. The lead says, \"Even a Korean couldn't hear it.\""]]]],
    [["가을, 네팔의 가장 큰 명절 다사인. 수닐은 집에 못 간다. 기숙사에서 엄마와 영상 통화를 하고 나서 조용하다. 길 반장이 주인공에게 묻는다. \"우리가 뭐 해 줄 수 있는 거 없나. 이 년 동안 같이 일했는데 명절도 몰랐네.\"", "Autumn: Dashain, Nepal's biggest festival. Sunil can't go home. After a video call with Mom in the dorm, Sunil goes quiet. Lead Gil asks the player, \"Isn't there something we can do? Two years working together and I didn't even know about the holiday.\""],
      [[["공장 식당에서 다사인 저녁을 같이 하자고 한다. 수닐이 음식을, 다른 사람들은 자기 명절 음식 하나씩", "Suggest a Dashain dinner together in the factory cafeteria. Sunil makes the food, and everyone else brings one dish from their own holidays"], 1, ["식탁 위에 네팔 염소 카레, 베트남 월병, 우즈베크 쁠롭, 그리고 길 반장의 송편. 수닐이 반장 이마에 붉은 쌀 티카를 찍어 준다. \"축복이에요.\" 반장이 웃는다. 공장 식당 벽에 손 신호 그림 네 장이 걸려 있다.", "On the table: Nepali goat curry, Vietnamese mooncakes, Uzbek plov and Lead Gil's songpyeon. Sunil presses a red rice tika on the lead's forehead. \"It's a blessing.\" The lead laughs. On the cafeteria wall hang the four hand signal drawings."]],
       [["안전 표지판 옆에 공장 사람들 모두의 명절 달력을 붙이자고 한다. 내년엔 미리 알게", "Suggest posting a calendar of everyone's holidays next to the safety signs, so next year nobody misses them"], 1, ["달력에 빨간 동그라미가 늘어난다. 다사인, 뗏, 나브루즈, 추석, 설. 수닐이 다사인 칸에 적는다. '수닐 휴가 하루 신청.' 길 반장이 결재 칸에 도장을 찍는다. 처음으로 쉬는 명절.", "Red circles multiply on the calendar: Dashain, Tet, Navruz, Chuseok, Seollal. In the Dashain box Sunil writes: 'Sunil requests one day off.' Lead Gil stamps the approval box. Sunil's first holiday off."]],
       [["명절은 각자 알아서 보내는 거라고, 공장은 공장 일만 하자고 한다", "Say holidays are everyone's own business, and the factory should stick to factory work"], 0, ["다사인 날, 수닐은 프레스 앞에 선다. 장갑 낀 손이 평소보다 느리다. 손 신호 그림은 휴게실 벽에서 조금씩 벗겨진다. 아무도 새로 붙이지 않는다.", "On Dashain, Sunil stands at the press. Gloved hands move slower than usual. The hand signal drawings slowly peel off the lounge wall. Nobody puts up new ones."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.signcard) K.bag.ITEMS.signcard = { ic: "✋", n: ["손 신호 카드", "The hand signal card"], price: 0, buff: 10, d: ["주먹, 당기는 손바닥, 엑스, 엄지. 관평 공장 휴게실 벽 그림 네 장을 줄인 카드. 들고 있으면 10분 동안 XP +10%.", "Fist, palm pulled in, an X, a thumbs up: a pocket card of the four drawings on the Gwanpyeong factory lounge wall. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("fou:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("fourwords:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("✋ 관평 공단 공장 뒤 그늘, 네팔에서 온 수닐이 도시락을 열지 않고 장갑 낀 손만 쥐었다 폈다 한다.", "✋ In the shade behind a Gwanpyeong factory, Sunil from Nepal hasn't opened the lunchbox, just keeps clenching and opening gloved hands."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "fourwords"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("signcard", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("네 낱말", "Four Words"));
      if (good) K.life?.add?.("social", 8);
      K.emit("fourWords", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "✋", color: "#fca5a5", t: L("네 낱말", "Four Words"), m: L(`${S.step + 1}/${N}장, 관평 공단 금속 가공 공장`, `Chapter ${S.step + 1}/${N}, A metalworking factory in the Gwanpyeong industrial park`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "fourwords"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("✋ 네 낱말", "✋ Four Words"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("관평 공단 공장 벽 안전 표지판에 큰 손바닥 그림과 네 언어 글씨. 그 옆에 빨간 동그라미가 가득한 명절 달력.", "On the Gwanpyeong factory wall: a safety sign with a big palm drawing and four languages. Beside it, a holiday calendar full of red circles."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 관평, 전민에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Gwanpyeong or Jeonmin and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orfo:" + S.step + a) - mix("orfo:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "fourwords-done";
            p.append(el("p", null, res.gift ? L("수닐이 작은 카드를 건넨다. \"손 신호 네 개요. 반장님이 코팅했어요. 하나는 당신 거래요.\"", "Sunil hands over a small card. \"The four hand signals. The lead laminated them. One's for you, apparently.\"") : L("수닐이 엄지를 든다. \"틱 차? 괜찮아요? 이제 이 말 알아요.\"", "Sunil gives a thumbs up. \"Thik chha? You okay? I know that one now.\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.fourWords = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
