/* campus-soberday.js: 🥤 백스무 날째 사장님. 탄방동 골목 치킨집 창식 사장님(지어낸 인물)은 술을 끊은 지 백스무 날째다. 그런데 골목 축제에서 맥주 부스를 맡으라는 부탁을 받는다. 단주 모임 후원자 문수 씨(지어낸 인물)와 주인공이 창식 사장님의 삼백예순다섯 날째까지 곁에 있는 시내 이야기 다섯 장.
   - 버스로 둔산 탄방(dunsan-tanbang)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 맥주 부스 부탁, 2장 동창회 문자, 3장 나쁜 밤, 4장 축제 날, 5장 삼백예순다섯 날. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 sober_chip(창식 사장님의 날짜 열쇠고리, 버프).
   이벤트 soberDay {step, good, done, warm}
   API: KRPG.soberDay = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.soberday.v1"  끄기 ?soberday=0, 시험 ?soberdayany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]soberday=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.soberday.v1", ANY = /[?&]soberdayany=1\b/.test(location.search), PLACE = "dunsan-tanbang";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["탄방동 골목 치킨집, 저녁 아홉 시. 계산대 옆 고리에 플라스틱 열쇠고리가 걸려 있다. '120'. 창식 사장님이 닭을 튀기며 말한다. \"술 끊은 날수야. 근데 상인회장이 다음 달 골목 축제 맥주 부스를 나보고 맡으래. 치킨집이니까 당연하다고.\" 기름 튀는 소리가 크다.", "A Tanbang-dong alley chicken shop, 9 p.m. On a hook by the register hangs a plastic keychain: \"120.\" Frying chicken, owner Changsik says, \"Days since I quit drinking. But the merchants' head wants me running the beer booth at next month's alley festival. Says it's obvious, since I run a chicken place.\" The oil crackles loudly."],
      [[["사장님은 어떻게 하고 싶은지 먼저 묻는다", "First ask what Changsik actually wants to do"], 1, ["창식 사장님이 튀김 망을 든 채 멈춘다. \"그걸 묻는 사람이 없었네.\" 잠깐 생각한다. \"치킨은 팔고 싶어. 맥주 따르는 건 싫어. 냄새만 맡아도 백스무 날이 흔들려.\" 말해 놓고 사장님이 조금 놀란다. 소리 내어 말한 건 처음이다.", "Changsik stops, fryer basket in hand. \"Nobody's asked me that.\" A moment's thought. \"I want to sell chicken. I don't want to pour beer. Just the smell shakes all hundred and twenty days.\" Changsik seems a little surprised at having said it. First time out loud."]],
       [["상인회에 맥주 대신 수제 에이드 부스로 바꾸자고 함께 제안하러 가자고 한다", "Suggest going together to propose a homemade ade booth to the merchants' association instead of beer"], 1, ["상인회장이 고개를 갸웃한다. \"축제에 맥주가 없어?\" 창식 사장님이 말한다. \"맥주는 호프집이 하고, 우리는 아이들이랑 운전하는 사람 마실 거 하자고.\" 회장이 달력에 적는다. '치킨집: 치킨 + 레몬 에이드.' 창식 사장님이 어깨를 편다.", "The merchants' head tilts their head. \"A festival with no beer?\" Changsik says, \"The pub can do beer. We'll do drinks for kids and drivers.\" The head writes on the calendar: \"Chicken shop: chicken + lemon ade.\" Changsik's shoulders straighten."]],
       [["축제 날 한 잔 정도는 괜찮지 않냐고 한다", "Say surely one glass on festival day would be fine"], 0, ["창식 사장님이 웃는다. \"다들 그렇게 말하지.\" 튀김 망을 탁 턴다. 그날 밤 가게 불은 평소보다 한 시간 늦게 꺼진다. 다음 주, 열쇠고리 고리가 비어 있다.", "Changsik laughs. \"Everybody says that.\" Knocks the fryer basket hard. That night the shop lights go off an hour later than usual. The next week, the hook is empty."]]]],
    [["다음 주. 창식 사장님이 휴대폰을 내민다. 고등학교 동창회 단체방. '이번엔 창식이 꼭 와라. 술 안 마시면 무슨 재미냐 ㅋㅋ.' 사장님이 답장 칸에 썼다 지웠다 한다. \"뭐라고 하지. 끊었다고 하면 왜냐고 물을 거고.\"", "The next week, Changsik holds out a phone: the high school reunion group chat. \"Changsik, you're coming this time. What's the fun if you don't drink lol.\" Changsik types in the reply box, deletes, types. \"What do I say? If I say I quit, they'll ask why.\""],
      [[["설명하지 않아도 되는 짧은 답을 같이 써 보자고 한다", "Suggest writing a short reply together that doesn't owe anyone an explanation"], 1, ["둘이 고른 답: '나 술 끊었어. 치킨은 내가 쏠게.' 보낸다. 단체방이 잠깐 조용하다. 그리고 하나. '오 멋있다. 나도 줄이는 중.' 또 하나. '치킨 콜.' 창식 사장님이 휴대폰을 엎어 놓고 한숨을 길게 쉰다. 웃으면서.", "The reply you two settle on: \"I quit drinking. Chicken's on me.\" Sent. The chat goes quiet a moment. Then: \"Oh, respect. I'm cutting back too.\" Another: \"Chicken, yes.\" Changsik turns the phone face down and lets out a long breath, smiling."]],
       [["동창회 대신 제일 친했던 친구 한 명을 따로 낮에 카페에서 만나 보자고 한다", "Suggest skipping the reunion and meeting the one closest friend separately, in daylight at a café"], 1, ["토요일 오후 탄방동 카페. 고등학교 짝꿍이 온다. 창식 사장님이 먼저 말한다. \"나 술 끊었다.\" 짝꿍이 커피를 내려놓는다. \"사실 나도 걱정했었어. 말을 못 했지.\" 둘이 두 시간을 이야기한다. 술 없이.", "Saturday afternoon at a Tanbang-dong café. The old high school deskmate shows up. Changsik speaks first. \"I quit drinking.\" The friend sets down their coffee. \"Honestly, I was worried about you. Never said it.\" They talk two hours. No drinks."]],
       [["동창회에 가서 빈 잔을 들고 마시는 척만 하라고 한다", "Say go to the reunion and just hold an empty glass, pretending to drink"], 0, ["창식 사장님이 동창회에 간다. 빈 잔을 든다. 누가 잔을 채운다. \"어, 비었네.\" 사장님이 잔을 내려다본다. 십 분. 그날 밤 문수 씨 휴대폰에 부재중 전화가 세 통 남는다.", "Changsik goes to the reunion holding an empty glass. Someone fills it. \"Oh, you're empty.\" Changsik stares down at the glass. Ten minutes. That night, Munsu's phone shows three missed calls."]]]],
    [["비 오는 화요일 밤 열한 시. 손님이 하나도 없었다. 창식 사장님이 셔터를 반쯤 내린 가게 안에 앉아 있다. 냉장고에 손님이 두고 간 맥주 한 캔. \"오늘 같은 날이 제일 위험해. 아무도 안 보고, 하루가 공쳤고.\"", "A rainy Tuesday, 11 p.m. Not one customer all night. Changsik sits in the shop, shutter half down. In the fridge, a can of beer a customer left behind. \"Days like this are the most dangerous. Nobody watching, a wasted day.\""],
      [[["사장님과 함께 단주 모임 후원자 문수 씨에게 지금 전화하자고 한다", "Suggest calling Munsu, Changsik's sobriety sponsor, together right now"], 1, ["신호 두 번에 문수 씨가 받는다. \"창식이구나. 지금 어디야? 캔은 아직 냉장고에 있어? 그럼 됐어. 그거 하수구에 붓는 거 영상 통화로 보여 줘.\" 맥주가 하수구로 흘러간다. 문수 씨가 말한다. \"백스무이틀. 잘했어. 자러 가.\"", "Munsu picks up on the second ring. \"Changsik. Where are you? Is the can still in the fridge? Then you're fine. Show me on video while you pour it down the drain.\" The beer runs into the drain. Munsu says, \"Day one twenty-two. Well done. Go to bed.\""]],
       ["friend", 1, ["친구가 우산 둘을 들고 온다. \"사장님, 탄방천 한 바퀴 걸어요. 비 오는 밤에 걷는 거 좋아요.\" 셋이 말없이 걷는다. 사십 분. 가게로 돌아왔을 때 창식 사장님이 냉장고 맥주 캔을 꺼내 친구에게 건넨다. \"이거 가져가. 너 마셔도 되고 버려도 되고. 여기만 없으면 돼.\"", "Your friend shows up with two umbrellas. \"Let's walk a loop along the Tanbangcheon. Walking on rainy nights is good.\" The three of you walk without talking, forty minutes. Back at the shop, Changsik takes the can from the fridge and hands it to your friend. \"Take this. Drink it or toss it. As long as it isn't here.\""]],
       [["피곤해 보이니 오늘은 그냥 혼자 쉬시라고 하고 나온다", "Say they look tired, so just rest alone tonight, and leave"], 0, ["셔터가 끝까지 내려간다. 다음 날 아침, 계산대 옆 열쇠고리 고리가 비어 있다. 창식 사장님은 그날 가게를 열지 않는다.", "The shutter goes all the way down. The next morning, the hook by the register is empty. Changsik doesn't open the shop that day."]]]],
    [["골목 축제 날. 창식 사장님 부스엔 치킨과 레몬 에이드. 줄이 길다. 아이들, 유모차 부모, 운전해야 하는 사람들. 그때 옆 호프집 앞에서 취한 손님 하나가 소리친다. \"치킨집에 맥주가 없어? 사장님 술 못 먹나 봐!\" 몇이 웃는다.", "Festival day. Changsik's booth: chicken and lemon ade, with a long line of kids, parents with strollers, people who have to drive. Then a drunk customer outside the pub next door shouts, \"A chicken shop with no beer? Guess the owner can't handle a drink!\" A few people laugh."],
      [[["창식 사장님이 웃으며 에이드 한 잔을 그 손님에게 건네게 한다. '이게 우리 집 거예요.'", "Have Changsik smile and hand the customer an ade: \"This is what we serve here.\""], 1, ["손님이 얼떨떨하게 잔을 받는다. 한 모금. \"어, 맛있네.\" 줄 서 있던 아이가 크게 말한다. \"그거 제일 맛있어요!\" 웃음이 다른 쪽으로 번진다. 창식 사장님이 다음 손님 잔을 채운다. 손이 떨리지 않는다.", "The customer takes the cup, bewildered. A sip. \"Huh, that's good.\" A kid in line says loudly, \"That one's the best!\" The laughter turns the other way. Changsik fills the next cup. Hands steady."]],
       [["부스 앞에 작은 판을 세우자고 한다. '운전하시는 분, 아이들, 술 쉬는 분 모두 환영'", "Suggest putting up a small sign at the booth: \"Drivers, kids, and anyone taking a break from drinking, all welcome\""], 1, ["판이 서자 줄에 섞여 있던 손님 하나가 작게 묻는다. \"술 쉬는 분이요? 저도 석 달째인데.\" 창식 사장님이 에이드를 한 잔 더 얹어 준다. \"나는 백오십 날. 반갑습니다.\" 둘이 컵을 부딪친다.", "Once the sign goes up, someone in line asks quietly, \"Taking a break from drinking? I'm at three months.\" Changsik tops them up with an extra ade. \"I'm at a hundred fifty days. Good to meet you.\" They clink cups."]],
       [["손님들 기분 맞추게 오늘만 맥주도 같이 팔자고 한다", "Suggest selling beer too, just for today, to keep customers happy"], 0, ["맥주 상자가 부스에 들어온다. 창식 사장님이 병을 따다 손을 멈춘다. 냄새. 사장님이 부스를 상인회장에게 넘기고 가게 안으로 들어간다. 그날 밤 문수 씨가 가게 앞에서 두 시간을 기다린다.", "A case of beer comes into the booth. Changsik starts opening a bottle, then stops. The smell. Changsik hands the booth to the merchants' head and goes inside. That night Munsu waits outside the shop for two hours."]]]],
    [["일곱 달 뒤. 탄방동 교회 지하 단주 모임. 문수 씨가 상자에서 열쇠고리 하나를 꺼낸다. '365'. 창식 사장님이 앞으로 나간다. 뒷줄에 주인공, 고등학교 짝꿍, 상인회장이 앉아 있다.", "Seven months later, a sobriety meeting in a Tanbang-dong church basement. Munsu takes a keychain from a box: \"365.\" Changsik walks to the front. In the back row sit you, the old deskmate and the merchants' head."],
      [[["창식 사장님이 하고 싶은 말을 다 하도록, 박수는 말이 끝난 뒤에 치기로 한다", "Agree to hold applause until Changsik has said everything they want to say"], 1, ["\"비 오는 화요일이 제일 무서웠어요. 그날 전화 받아 준 사람, 같이 걸어 준 사람이 있어서 오늘 여기 있어요.\" 말이 끝난다. 일 초 조용하다가 박수. 상인회장이 제일 크게 친다. 창식 사장님이 '365'를 계산대 옆 고리에 건다. '120' 옆에.", "\"Rainy Tuesdays scared me most. Because someone answered the phone that night, someone walked with me, I'm here today.\" They finish. One second of quiet, then applause, the merchants' head loudest of all. Changsik hangs \"365\" on the hook by the register, next to \"120.\""]],
       [["창식 사장님이 가게에서 '금요일 무알코올 치킨의 밤'을 열어 보게 한다", "Have Changsik start a \"Friday no-alcohol chicken night\" at the shop"], 1, ["첫 금요일. 에이드, 식혜, 탄산수, 치킨. 손님 스물. 술 쉬는 사람, 임신한 손님, 운전 당번, 그냥 오고 싶은 사람. 고등학교 짝꿍이 치킨 다리를 들고 말한다. \"이렇게 노니까 다음 날 아침이 좋네.\" 창식 사장님이 웃는다.", "First Friday: ade, sikhye, sparkling water, chicken. Twenty customers: people taking a break, a pregnant customer, designated drivers, people who just wanted to come. The old deskmate holds up a drumstick. \"Partying like this, the next morning's great.\" Changsik laughs."]],
       [["일 년이나 참았으니 오늘 하루만 축하주 한 잔 하자고 한다", "Say after a whole year, one celebratory drink today won't hurt"], 0, ["방 안이 조용해진다. 문수 씨가 천천히 고개를 젓는다. 창식 사장님이 '365' 열쇠고리를 손에 꽉 쥔다. \"이 말이 제일 무섭다니까.\" 모임이 끝나고, 사장님은 주인공을 보지 않고 먼저 나간다.", "The room goes quiet. Munsu slowly shakes their head. Changsik grips the \"365\" keychain. \"Those are the scariest words, I told you.\" After the meeting Changsik leaves first, without looking at you."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.sober_chip) K.bag.ITEMS.sober_chip = { ic: "🥤", n: ["창식 사장님의 날짜 열쇠고리", "Changsik's day-count keychain"], price: 0, buff: 10, d: ["숫자가 새겨진 플라스틱 열쇠고리. 창식 사장님이 \"하나 더 있어\" 하며 준 것. 들고 있으면 10분 동안 XP +10%.", "A plastic keychain with a number on it. Changsik gave it to you saying, \"I have a spare.\" +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("sob:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("soberday:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🥤 탄방동 골목 치킨집 계산대 옆에 열쇠고리 하나. \"120\". 창식 사장님이 술을 끊은 날수다.", "🥤 A keychain by the register of a Tanbang-dong chicken shop: \"120.\" The number of days since Changsik quit drinking."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "soberday"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("sober_chip", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("백스무 날째 사장님", "Day One Hundred Twenty"));
      if (good) K.life?.add?.("social", 8);
      K.emit("soberDay", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🥤", color: "#fde047", t: L("백스무 날째 사장님", "Day One Hundred Twenty"), m: L(`${S.step + 1}/${N}장, 탄방동 골목 치킨집`, `Chapter ${S.step + 1}/${N}, An alley chicken shop in Tanbang-dong`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "soberday"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🥤 백스무 날째 사장님", "🥤 Day One Hundred Twenty"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("탄방동 치킨집 계산대 옆 고리에 열쇠고리 둘. \"120\"과 \"365\". 금요일엔 \"무알코올 치킨의 밤\" 판이 걸린다.", "Two keychains on the hook by the register of the Tanbang-dong chicken shop: \"120\" and \"365.\" On Fridays, a \"no-alcohol chicken night\" sign goes up."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 둔산 탄방에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Dunsan-Tanbang and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orso:" + S.step + a) - mix("orso:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "soberday-done";
            p.append(el("p", null, res.gift ? L("창식 사장님이 열쇠고리 하나를 건넨다. \"모임에서 하나 더 받았어. 비 오는 화요일에 생각나라고.\"", "Changsik hands you a keychain. \"Got an extra at the meeting. So you remember rainy Tuesdays.\"") : L("창식 사장님이 레몬 에이드 한 잔을 건넨다. \"이게 우리 집 거야.\"", "Changsik hands you a lemon ade. \"This is what we serve here.\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.soberDay = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
