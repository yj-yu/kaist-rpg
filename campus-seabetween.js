/* campus-seabetween.js: 🐚 이틀 사이의 바다. 탄방동 인공 신장실에서 칠 년째 주 세 번, 네 시간씩 투석을 받는 일흔 살 해심 할머니(모두 지어낸 인물)는 여수 바닷가 마을에서 자랐다. 투석 때문에 고향에 못 간 지 칠 년. 투석실 간호사, 주인공과 함께 투석과 투석 사이 이틀 동안 바다를 보러 가는 시내 이야기 다섯 장.
   - 버스로 둔산 탄방(dunsan-tanbang)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 네 시간짜리 의자, 2장 얼음 한 알, 3장 여행 투석 예약, 4장 여수 바다, 5장 투석실 벽의 지도. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 seashell(해심 할머니의 여수 조개껍데기, 버프).
   이벤트 seaBetween {step, good, done, warm}
   API: KRPG.seaBetween = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.seabetween.v1"  끄기 ?seabetween=0, 시험 ?seabetweenany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]seabetween=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.seabetween.v1", ANY = /[?&]seabetweenany=1\b/.test(location.search), PLACE = "dunsan-tanbang";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["탄방동 상가 3층 인공 신장실. 침대 스무 개, 기계 스무 대가 윙윙 돈다. 말벗 봉사 첫날. 창가 침대의 해심 할머니가 왼팔을 쭉 펴고 누워 있다. 팔에 꽂힌 관으로 피가 기계를 돌아 다시 들어간다. \"네 시간이야. 화목토. 칠 년째.\" 할머니가 창밖을 본다. 보이는 건 맞은편 건물 간판뿐이다.", "A dialysis unit on the third floor of a Tanbang-dong strip mall. Twenty beds, twenty machines humming. Your first day as a volunteer companion. At the window bed, Grandma Haesim lies with the left arm stretched out; blood runs through a tube into the machine and back. \"Four hours. Tuesday, Thursday, Saturday. Seven years.\" Grandma looks out the window at nothing but the sign on the building opposite."],
      [[["뭘 하며 네 시간을 보내고 싶은지 묻고, 할머니가 고른 걸 한다", "Ask how Grandma wants to spend the four hours, and do whatever Grandma picks"], 1, ["\"바다 소리.\" 할머니가 말한다. 당신이 휴대폰으로 파도 소리를 찾아 이어폰 한쪽을 건넨다. 할머니가 눈을 감는다. 한참 뒤. \"여수 돌산 앞바다는 이거보다 자갈 소리가 더 나. 자갈이 동글동글해서.\" 할머니가 칠 년 동안 못 간 고향 이야기를 네 시간 내내 한다.", "\"Sea sounds,\" Grandma says. You find wave sounds on your phone and hand over one earbud. Grandma closes their eyes. After a long while: \"The sea off Dolsan in Yeosu has more pebble sound than this. The pebbles are so round.\" For all four hours Grandma talks about the hometown they haven't visited in seven years."]],
       [["간호사에게 할머니와 이야기할 때 조심할 게 있는지 먼저 묻는다", "First ask the nurse if there's anything to be careful about when keeping Grandma company"], 1, ["간호사가 말한다. \"주사 바늘 꽂은 팔은 건드리지 말고요. 그리고 물. 할머니는 하루에 물을 종이컵 세 잔밖에 못 드세요. 콩팥이 물을 못 빼니까 투석으로 빼는 거예요. 달라고 하셔도 저한테 먼저요.\" 할머니가 누운 채로 웃는다. \"저 사람이 나 물 감시하는 사람이야.\"", "The nurse says, \"Don't touch the arm with the needle. And water: Grandma can only have three paper cups a day. The kidneys can't remove fluid, so dialysis does it. If Grandma asks for some, check with me first.\" Grandma laughs from the bed. \"That one's my water warden.\""]],
       [["심심하실 테니 큰 목소리로 재미있는 이야기를 계속 해 드린다", "Figuring Grandma's bored, keep telling funny stories in a loud voice"], 0, ["옆 침대 환자가 이불을 머리끝까지 끌어 올린다. 다들 자려고 했던 거다. 간호사가 손가락을 입에 댄다. 할머니가 미안한 얼굴로 눈을 감는다. 네 시간이 더 길어진다.", "The patient in the next bed pulls the blanket over their head; everyone was trying to sleep. The nurse puts a finger to their lips. Grandma closes their eyes, apologetic. The four hours grow longer."]]]],
    [["팔월. 서른다섯 도. 투석 없는 수요일, 할머니 집 앞 그늘 평상. 할머니가 부채질을 하며 목을 축이고 싶어 한다. 하루 세 컵 중 두 컵은 이미 마셨다. \"목이 타. 수박 한 쪽만.\"", "August. Thirty-five degrees. A Wednesday with no dialysis, on the shaded bench in front of Grandma's house. Fanning, Grandma longs to wet their throat. Two of today's three cups are already gone. \"My throat's on fire. Just one slice of watermelon.\""],
      [[["얼음 한 알을 입에 물고 천천히 녹여 먹자고 한다", "Suggest holding one ice cube in the mouth and letting it melt slowly"], 1, ["할머니가 얼음을 문다. 볼이 불룩하다. 십 분 동안 녹는다. \"이게 물 한 숟가락인데, 한 컵 마신 것보다 시원하네.\" 당신이 작은 얼음 틀에 얼음을 얼려 냉동실에 넣어 둔다. 하루 열 알. 할머니가 틀 뚜껑에 쓴다. '해심 바다.'", "Grandma pops the ice cube in, cheek bulging, and it melts over ten minutes. \"That's a spoonful of water, but it's cooler than a whole cup.\" You freeze a small tray of ice cubes and put it in the freezer: ten a day. On the lid Grandma writes, \"Haesim's sea.\""]],
       [["하루 마실 물을 아침에 주전자 하나에 담아 두고, 그것만 마시자고 한다", "Suggest measuring the day's water into one kettle in the morning and drinking only from it"], 1, ["아침에 주전자에 600밀리리터. 할머니가 볼 때마다 남은 양이 보인다. \"오후 몫 남겨야지.\" 스스로 아낀다. 토요일 투석 날, 간호사가 몸무게를 재고 눈을 동그랗게 뜬다. \"할머니, 이번 주 제일 잘하셨어요.\"", "600 milliliters into the kettle each morning. Every glance shows Grandma what's left. \"Got to save the afternoon's share.\" Grandma rations it on their own. On Saturday the nurse weighs Grandma and goes wide-eyed. \"Grandma, this is your best week yet.\""]],
       [["딱 한 쪽인데 괜찮겠지 싶어 수박을 잘라 드린다", "Figuring one slice can't hurt, cut Grandma some watermelon"], 0, ["한 쪽이 두 쪽이 된다. 수박은 거의 물이고, 칼륨도 많다. 토요일, 간호사가 몸무게를 보고 얼굴이 굳는다. 2킬로그램이 늘었다. 그날 투석은 다섯 시간. 할머니가 기계 옆에서 숨을 몰아쉰다.", "One slice becomes two. Watermelon is nearly all water, and high in potassium too. On Saturday the nurse's face tightens at the scale: two kilograms up. Dialysis runs five hours that day. Grandma breathes hard beside the machine."]]]],
    [["가을, 투석실. 할머니가 말한다. \"죽기 전에 돌산 바다 한 번만.\" 간호사가 서랍에서 종이를 꺼낸다. '여행 투석 의뢰서.' \"여수에도 인공 신장실이 있어요. 미리 예약하면 거기서 한 번 받으시면 돼요. 서류가 좀 많아요.\"", "Autumn at the dialysis unit. Grandma says, \"Just once before I die, the sea at Dolsan.\" The nurse pulls a form from a drawer: \"Travel dialysis referral.\" \"There are dialysis units in Yeosu too. Book ahead and you can have one session there. There's a fair bit of paperwork.\""],
      [[["서류를 같이 챙기고, 여수 투석실에 전화해 토요일 자리를 예약한다", "Gather the paperwork together and call a Yeosu unit to book a Saturday slot"], 1, ["검사 결과지, 투석 기록지, 약 목록, 감염 검사. 간호사가 하나씩 복사해 준다. 당신이 여수 신장실에 전화한다. \"토요일 오전, 한 자리 있어요.\" 할머니가 수첩에 크게 쓴다. '토. 여수.' 그 밑에 줄을 두 번 긋는다.", "Lab results, dialysis records, medication list, infection tests. The nurse photocopies each one. You call a Yeosu unit. \"Saturday morning, one opening.\" Grandma writes big in a notebook: \"Sat. Yeosu.\" Then underlines it twice."]],
       ["friend", 1, ["친구가 달력을 편다. \"목요일 투석 끝나고 금요일 아침 기차. 토요일 여수에서 투석. 일요일 바다. 월요일 돌아와서 화요일 탄방 투석.\" 이틀과 이틀 사이에 바다가 들어간다. 할머니가 달력을 한참 본다. \"이렇게 하면 되는 거였어? 칠 년 동안?\" 간호사가 웃는다. \"이제 아셨네요.\"", "Your friend opens a calendar. \"Train Friday morning after Thursday's dialysis. Saturday, dialysis in Yeosu. Sunday, the sea. Back Monday, Tuesday in Tanbang.\" The sea fits between the sessions. Grandma stares at the calendar a long time. \"It was this simple? All seven years?\" The nurse laughs. \"Now you know.\""]],
       [["서류가 복잡하니 투석을 한 번 건너뛰고 당일치기로 다녀오자고 한다", "The paperwork's a hassle, so suggest skipping one session and making it a day trip"], 0, ["간호사가 고개를 젓는다. \"한 번 건너뛰면 물이랑 칼륨이 쌓여요. 심장이 위험해요.\" 할머니가 수첩을 덮는다. \"그럼 안 가.\" 칠 년이 팔 년이 된다.", "The nurse shakes their head. \"Skip once and fluid and potassium build up. It's dangerous for the heart.\" Grandma shuts the notebook. \"Then I won't go.\" Seven years becomes eight."]]]],
    [["일요일 아침, 여수 돌산. 어제 여수 신장실에서 투석을 마친 할머니가 바닷가 자갈 위에 선다. 칠 년 만이다. 파도가 자갈을 굴린다. 차르르. 할머니가 신발을 벗는다. 근처 횟집에서 해물탕 냄새가 난다.", "Sunday morning at Dolsan in Yeosu. Dialysis done yesterday at the Yeosu unit, Grandma stands on the pebble beach for the first time in seven years. The waves roll the pebbles: shhhh. Grandma takes off their shoes. The smell of seafood stew drifts from a nearby restaurant."],
      [[["주사 놓는 팔은 물에 닿지 않게 잡아 드리고, 같이 발을 담근다", "Hold Grandma's needle arm clear of the water, and wade in together"], 1, ["찬 바다가 발목을 감싼다. 할머니가 소리를 지른다. 웃음인지 울음인지 모를 소리다. 자갈 하나를 주워 손바닥에 굴린다. \"이 소리야. 이거.\" 파도가 들어왔다 나간다. 할머니가 조개껍데기 둘을 줍는다. 하나를 당신 주머니에 넣는다.", "The cold sea wraps the ankles. Grandma lets out a sound, laugh or sob, impossible to tell. Picking up a pebble, Grandma rolls it in a palm. \"That sound. That's the one.\" Waves come in and go out. Grandma picks up two shells and slips one into your pocket."]],
       [["간호사와 미리 정해 둔 한 끼를 먹는다. 데친 생선 한 토막과 밥 반 공기", "Have the one meal planned ahead with the nurse: a piece of poached fish and half a bowl of rice"], 1, ["횟집 사장님이 사정을 듣고 생선을 소금 없이 데쳐 준다. 할머니가 한 입 먹는다. \"여수 생선은 간 안 해도 바다 맛이 나.\" 창밖으로 배가 지나간다. 할머니가 해물탕 냄비를 쳐다보지도 않는다. 바다를 보느라.", "Hearing the story, the restaurant owner poaches the fish without salt. Grandma takes a bite. \"Yeosu fish tastes of the sea without any seasoning.\" A boat passes outside the window. Grandma doesn't even glance at the stew pot, too busy looking at the sea."]],
       [["칠 년 만이니 오늘만은 해물탕을 실컷 드시라고 한다", "Say it's been seven years, so today Grandma should have all the seafood stew they want"], 0, ["짜고 국물이 많다. 할머니가 두 그릇을 비운다. 그날 밤 숙소에서 발목이 퉁퉁 붓고 숨이 찬다. 월요일 새벽, 여수 응급실. 바다 사진은 한 장도 없다.", "It's salty and soupy. Grandma empties two bowls. That night at the inn the ankles swell and breathing turns ragged. Monday before dawn: the Yeosu emergency room. Not one photo of the sea."]]]],
    [["화요일, 탄방 투석실. 할머니가 조개껍데기를 머리맡에 둔다. 옆 침대 환자들이 묻는다. \"정말 다녀왔어요? 투석 받으면서?\" 간호사가 말한다. \"여기 스무 분 중에 여행 가신 분은 해심 할머니가 처음이에요.\"", "Tuesday at the Tanbang dialysis unit. Grandma sets the shell by the pillow. Patients in the neighboring beds ask, \"You really went? While on dialysis?\" The nurse says, \"Of the twenty people here, Grandma Haesim is the first to take a trip.\""],
      [[["투석실 벽에 '여행 투석 지도'를 붙이고, 다녀온 곳마다 조개껍데기나 사진을 붙이자고 한다", "Suggest a \"travel dialysis map\" on the unit wall, with a shell or photo pinned wherever someone has been"], 1, ["벽에 큰 지도. 여수에 조개껍데기 하나. 할머니가 그 옆에 의뢰서 순서를 손글씨로 붙인다. '1. 간호사에게 말한다. 2. 서류. 3. 전화. 4. 달력.' 석 달 뒤 지도에 핀이 셋 더 꽂힌다. 강릉, 전주, 제주. 할머니가 볼 때마다 센다.", "A big map on the wall, one shell on Yeosu. Next to it Grandma pins handwritten steps for the referral: \"1. Tell the nurse. 2. Paperwork. 3. Call. 4. Calendar.\" Three months later the map has three more pins: Gangneung, Jeonju, Jeju. Grandma counts them every visit."]],
       [["투석 네 시간 동안 할머니가 다른 환자들에게 여행 이야기를 들려주는 시간을 만들자고 한다", "Suggest a time during the four-hour sessions for Grandma to tell the other patients about the trip"], 1, ["목요일마다 삼십 분. 할머니가 누운 채로 이야기한다. 얼음 한 알, 기차 시간, 소금 없이 데친 생선, 자갈 소리. 다들 천장을 보며 듣는다. 옆 침대 환자가 말한다. \"나는 고향이 안동인데.\" 간호사가 의뢰서를 한 장 더 꺼낸다.", "Thirty minutes every Thursday. Grandma talks from the bed: an ice cube, train times, unsalted poached fish, the sound of pebbles. Everyone listens, eyes on the ceiling. The patient in the next bed says, \"My hometown's Andong.\" The nurse pulls out another referral form."]],
       [["할머니는 운이 좋았던 거니 다른 분들은 무리하지 말라고 한다", "Say Grandma got lucky, and others shouldn't push it"], 0, ["옆 침대 환자들이 고개를 끄덕이고 돌아눕는다. 조개껍데기는 할머니 머리맡에만 있다. 할머니가 말한다. \"운 아니었는데. 달력이었는데.\" 아무도 듣지 않는다.", "The neighboring patients nod and roll over. The shell stays only by Grandma's pillow. Grandma says, \"It wasn't luck. It was a calendar.\" No one's listening."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.seashell) K.bag.ITEMS.seashell = { ic: "🐚", n: ["해심 할머니의 여수 조개껍데기", "Grandma Haesim's Yeosu shell"], price: 0, buff: 10, d: ["돌산 바닷가에서 주운 조개껍데기. 귀에 대면 자갈 소리가 나는 것 같다. 들고 있으면 10분 동안 XP +10%.", "A shell from the Dolsan shore. Hold it to your ear and you almost hear pebbles. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("sea:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("seabetween:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🐚 탄방동 인공 신장실, 창가 침대의 해심 할머니가 왼팔을 펴고 누워 있다. \"네 시간이야. 칠 년째.\"", "🐚 At a Tanbang-dong dialysis unit, Grandma Haesim lies at the window bed, left arm outstretched. \"Four hours. Seven years now.\""));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "seabetween"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("seashell", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("이틀 사이의 바다", "The Sea Between Sessions"));
      if (good) K.life?.add?.("social", 8);
      K.emit("seaBetween", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🐚", color: "#99f6e4", t: L("이틀 사이의 바다", "The Sea Between Sessions"), m: L(`${S.step + 1}/${N}장, 탄방동 인공 신장실과 여수 돌산 바다`, `Chapter ${S.step + 1}/${N}, A Tanbang-dong dialysis unit and the sea at Dolsan, Yeosu`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "seabetween"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🐚 이틀 사이의 바다", "🐚 The Sea Between Sessions"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("탄방 투석실 벽의 여행 투석 지도엔 핀이 늘어 간다. 여수 자리엔 조개껍데기 하나.", "Pins keep multiplying on the travel dialysis map in the Tanbang unit. On Yeosu, a single shell."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 둔산 탄방에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Dunsan Tanbang and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orse:" + S.step + a) - mix("orse:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "seabetween-done";
            p.append(el("p", null, res.gift ? L("할머니가 당신 주머니를 툭 친다. \"거기 넣은 조개, 잃어버리지 마. 내 바다 반쪽이야.\"", "Grandma taps your pocket. \"Don't lose that shell. It's half my sea.\"") : L("간호사가 말한다. \"물 한 컵, 투석 한 번이 다 계산이에요. 달력만 같이 봐 주시면 돼요.\"", "The nurse says, \"Every cup of water, every session is part of the math. Just look at the calendar together.\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.seaBetween = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
