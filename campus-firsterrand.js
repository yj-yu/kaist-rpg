/* campus-firsterrand.js: 🛍️ 일곱 살의 첫 심부름. 가양동에서 밤 근무를 마친 엄마 생일에 두부 된장찌개를 끓여 주고 싶은 일곱 살 다원이 혼자 시장 두부 가게까지 가 보겠다고 하자, 두부 가게 상철 사장(모두 지어낸 인물)과 시장 사람들, 주인공이 몰래 길을 지켜보는 시내 이야기 다섯 장.
   - 버스로 용전, 가양(yongjeon-gayang)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 장바구니, 2장 시장 사람들, 3장 횡단보도, 4장 첫날, 5장 다음 아이. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 errand_list(다원의 심부름 쪽지, 버프).
   이벤트 firstErrand {step, good, done, warm}
   API: KRPG.firstErrand = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.firsterrand.v1"  끄기 ?firsterrand=0, 시험 ?firsterrandany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]firsterrand=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.firsterrand.v1", ANY = /[?&]firsterrandany=1\b/.test(location.search), PLACE = "yongjeon-gayang";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["가양동 아침 정류장. 물류센터 밤 근무를 마친 다원 엄마가 버스에서 내린다. 일곱 살 다원이 작은 장바구니를 흔든다. \"엄마 생일이니까 내가 두부 사 올 거야. 혼자서!\" 엄마가 웃다가 멈칫한다. 시장까지 오백 미터, 큰길 하나.", "A morning bus stop in Gayang-dong. Dawon's mom gets off the bus after a night shift at the logistics center. Seven-year-old Dawon swings a small shopping basket. \"It's your birthday, so I'll buy the tofu. By myself!\" Mom laughs, then hesitates. The market is 500 meters away, across one big road."],
      [[["다원 몰래 시장 사람들과 길 위에서 지켜보자는 계획을 엄마께 제안한다", "Suggest to Mom a plan to have market people quietly watch the route without Dawon knowing"], 1, ["엄마가 숨을 내쉰다. \"그럼... 해 볼까.\" 엄마 휴대폰에 시장 두부 가게 상철 사장 번호가 있다. 다원은 신이 나서 장바구니에 손수건을 깐다. \"두부 다치면 안 되니까.\"", "Mom exhales. \"Then... let's try.\" Mom's phone has the number of Sangcheol, who runs the market tofu shop. Dawon excitedly lines the basket with a handkerchief. \"So the tofu doesn't get hurt.\""]],
       [["주말에 다원과 시장 가는 길을 미리 걸으며 그림 지도를 같이 그려 보자고 한다", "Suggest walking the route to the market with Dawon on the weekend and drawing a picture map together"], 1, ["다원이 크레용으로 그린다. 빨간 우체통, 강아지 있는 세탁소, 큰길 신호등, 두부 가게 하얀 솥. \"여기서 왼쪽!\" 다원이 그림 지도를 장바구니에 넣는다. 엄마가 그 지도를 사진으로 찍어 둔다.", "Dawon draws in crayon: a red mailbox, the laundromat with the dog, the big road's traffic light, the tofu shop's white pot. \"Left here!\" Dawon puts the picture map in the basket. Mom takes a photo of it."]],
       [["위험하니 그냥 대신 사다 주겠다고 한다", "Say it's dangerous, so you'll just buy it for them"], 0, ["다원이 장바구니를 내려놓는다. 두부는 생긴다. 생일상 앞에서 다원은 말이 없다. 엄마가 묻는다. \"다원아, 왜?\" \"내가 하려고 했는데.\"", "Dawon puts the basket down. The tofu shows up anyway. At the birthday table Dawon is quiet. Mom asks, \"Dawon, what's wrong?\" \"I wanted to do it.\""]]]],
    [["가양시장 입구. 상철 사장이 앞치마에 손을 닦는다. \"다원이가 혼자 온다고요? 그럼 시장 사람들한테도 말해 둬야지.\" 그런데 어떻게 말해 둘까. 반찬 가게, 과일 좌판, 생선 가게, 떡집.", "The Gayang market entrance. Sangcheol wipes their hands on an apron. \"Dawon's coming alone? Then the market folks should know.\" But how to tell them? Side dish shop, fruit stall, fish shop, rice cake shop."],
      [[["가게마다 다원이 길 물어도 되는 가게라는 작은 노란 스티커를 붙이자고 한다", "Suggest putting a small yellow sticker on each shop that Dawon can ask for directions"], 1, ["노란 스티커 여섯 장. 다원에겐 이렇게 말해 둔다. \"헷갈리면 노란 별 있는 가게에 물어봐.\" 다원이 그림 지도에 노란 별 여섯 개를 그려 넣는다. 떡집 사장이 웃는다. \"우리 가게도 별 가게네.\"", "Six yellow stickers. Dawon is told, \"If you get confused, ask at a shop with a yellow star.\" Dawon adds six yellow stars to the picture map. The rice cake shop owner laughs. \"Our shop's a star shop too.\""]],
       [["다원이 먼저 묻기 전엔 도와주지 말고, 눈으로만 지켜봐 달라고 부탁한다", "Ask everyone not to help unless Dawon asks first, and just watch"], 1, ["생선 가게 할머니가 고개를 끄덕인다. \"우리 손주 첫 심부름 때도 그랬어. 도와주면 다음에 안 와.\" 시장 사람들이 상철 사장 가게 앞에 모여 약속한다. 손 내밀지 않기, 눈 떼지 않기.", "The grandma at the fish shop nods. \"Same with my grandkid's first errand. If you help, they won't come again.\" The market folks gather in front of Sangcheol's shop and promise: no reaching out, no looking away."]],
       [["다원이 오면 다들 반갑게 하나씩 쥐여 주자고 한다", "Suggest everyone greet Dawon warmly and hand over a little something"], 0, ["첫 연습 날, 다원 장바구니가 사탕, 귤, 떡으로 찬다. 두부 자리가 없다. 다원이 두부 가게 앞에서 머뭇거리다 그냥 돌아간다. 엄마 생일상엔 사탕이 올라간다.", "On the practice day, Dawon's basket fills with candy, tangerines and rice cakes. No room for tofu. Dawon hesitates at the tofu shop and goes home. Candy ends up on Mom's birthday table."]]]],
    [["길에서 하나 걸리는 곳. 가양동 큰길 횡단보도. 초록불이 짧고, 오른쪽에서 차가 돌아 들어온다. 엄마가 말한다. \"여기만 넘으면 되는데.\"", "One tricky spot on the route: the big crosswalk in Gayang-dong. The green light is short, and cars turn in from the right. Mom says, \"If Dawon can just get across here.\""],
      [[["다원과 '멈추고, 보고, 손 들고' 세 마디를 횡단보도에서 열 번 연습한다", "Practice \"Stop, look, raise your hand\" ten times with Dawon at the crosswalk"], 1, ["다원이 열 번째엔 세 마디를 노래처럼 한다. 초록불이 켜져도 바로 뛰지 않고 오른쪽을 본다. 돌아 들어오던 차가 멈춘다. 운전자가 손을 흔든다. 다원이 손을 높이 들고 건넌다.", "By the tenth time Dawon sings the three words. Even when the light turns green, Dawon doesn't dash, but looks right. A turning car stops. The driver waves. Dawon crosses with a hand held high."]],
       ["friend", 1, ["친구가 학교 그림 동아리 하나를 데려온다. 그 친구가 다원 크레용 그림체를 따라 '횡단보도 카드'를 만든다. 신호등 그림 옆에 다원이 직접 쓴 글씨. '멈춰 봐 손 들어.' 카드는 장바구니 손잡이에 달린다. 다원이 카드를 볼 때마다 소리 내 읽는다.", "Your friend brings someone from the campus drawing club, who makes a \"crosswalk card\" in Dawon's crayon style. Next to the traffic light drawing, Dawon's own handwriting: \"Stop look hand up.\" The card hangs on the basket handle. Dawon reads it aloud every time."]],
       [["큰길 대신 뒷골목 지름길로 가게 하자고 한다", "Suggest Dawon take the back alley shortcut instead of the big road"], 0, ["뒷골목엔 신호등은 없지만 후진하는 트럭이 있다. 연습 날, 다원이 트럭 뒤에서 멈칫한다. 엄마가 달려간다. 다원이 운다. \"나 이제 안 갈래.\"", "The back alley has no lights, but trucks back up there. On the practice day Dawon freezes behind a truck. Mom runs over. Dawon cries. \"I don't want to go anymore.\""]]]],
    [["엄마 생일 아침. 다원이 장바구니를 들고 나선다. 우체통, 세탁소 강아지, 횡단보도. 다 잘했다. 그런데 시장 입구에서 다원이 주머니를 뒤진다. 천 원짜리 두 장 중 하나가 없다. 다원 얼굴이 빨개진다. 몇 걸음 뒤 기둥 뒤에서 주인공과 엄마가 숨을 죽인다.", "Mom's birthday morning. Dawon sets out with the basket. Mailbox, laundromat dog, crosswalk, all fine. But at the market entrance, Dawon digs through a pocket. One of the two thousand-won bills is gone. Dawon's face turns red. A few steps back, behind a pillar, you and Mom hold your breath."],
      [[["뛰어나가지 말고, 상철 사장이 '외상 장부'에 다원 이름을 적게 하는 걸 지켜본다", "Don't run out; watch as Sangcheol lets Dawon sign their name in the credit ledger"], 1, ["상철 사장이 공책을 꺼낸다. \"모자라면 여기 이름 쓰고 다음에 갖다 줘. 어른들도 다 그래.\" 다원이 삐뚤빼뚤 이름을 쓴다. 두부 한 모가 손수건 위에 놓인다. 다원이 허리를 숙인다. \"다음에 꼭 갖다 줄게요.\"", "Sangcheol pulls out a notebook. \"If you're short, write your name here and bring it next time. Grown-ups do it too.\" Dawon writes their name, wobbly. A block of tofu goes on the handkerchief. Dawon bows. \"I'll definitely bring it next time.\""]],
       [["다원이 노란 별 가게에 가서 엄마한테 전화하게 해 달라고 하는지 지켜본다", "Watch to see whether Dawon goes to a yellow-star shop and asks to call Mom"], 1, ["다원이 떡집 노란 별을 본다. 문을 연다. \"엄마한테 전화해도 돼요?\" 엄마 휴대폰이 울린다. 기둥 뒤에서 엄마가 목소리를 가다듬는다. \"응, 다원아.\" \"천 원 잃어버렸어. 두부 반 모만 사도 돼?\" 엄마가 울음을 참는다. \"응, 반 모면 돼.\"", "Dawon spots the rice cake shop's yellow star and opens the door. \"Can I call my mom?\" Mom's phone rings. Behind the pillar, Mom steadies their voice. \"Yes, Dawon.\" \"I lost a thousand won. Can I buy half a block?\" Mom holds back tears. \"Yes, half is fine.\""]],
       [["다원이 울 것 같으니 엄마가 바로 뛰어나가게 한다", "Dawon looks about to cry, so have Mom rush out right away"], 0, ["엄마가 기둥 뒤에서 뛰어나온다. 다원이 엄마를 보고 놀란다. \"엄마가 따라왔어?\" 다원이 장바구니를 엄마에게 넘긴다. 두부는 엄마가 산다. 돌아오는 길, 다원이 말이 없다.", "Mom runs out from behind the pillar. Dawon is startled. \"You followed me?\" Dawon hands Mom the basket. Mom buys the tofu. On the way home, Dawon says nothing."]]]],
    [["다음 주. 다원이 천 원을 들고 두부 가게에 다시 왔다. 외상 장부에 줄이 그어진다. 그런데 다원 뒤에 옆 동 여섯 살 아이가 서 있다. \"나도 혼자 심부름할래.\" 아이 아빠가 멀리서 난처한 얼굴이다.", "The next week Dawon comes back to the tofu shop with a thousand won. A line goes through the credit ledger. But behind Dawon stands a six-year-old from the next building. \"I want to do an errand alone too.\" The kid's dad looks troubled from a distance."],
      [[["시장 노란 별 가게를 '첫 심부름 가게'로 이름 붙이고, 아이마다 같은 방식으로 지켜보자고 한다", "Suggest naming the yellow-star shops \"first errand shops\" and watching every kid the same way"], 1, ["시장 입구에 작은 판. '첫 심부름 가게: 노란 별. 물어보면 알려 줘요. 먼저 도와주진 않아요.' 상철 사장 외상 장부에 칸이 생긴다. '첫 심부름.' 첫 줄 다원, 둘째 줄 옆 동 아이.", "A small sign at the market entrance: \"First errand shops: yellow stars. Ask and we'll tell you. We won't help first.\" A new column in Sangcheol's ledger: \"First errand.\" Line one, Dawon. Line two, the kid from next door."]],
       [["다원이 그림 지도와 횡단보도 세 마디를 옆 동 아이에게 가르쳐 주게 한다", "Have Dawon teach the next-door kid the picture map and the three crosswalk words"], 1, ["다원이 그림 지도를 새로 그린다. 노란 별이 일곱 개. \"여기 강아지는 안 물어. 신호등에선 멈춰 봐 손 들어.\" 옆 동 아이가 따라 한다. 아이 아빠가 다원 엄마에게 말한다. \"다원이가 선생님이네요.\"", "Dawon draws a new picture map with seven yellow stars. \"The dog here doesn't bite. At the light: stop, look, hand up.\" The next-door kid repeats it. The kid's dad says to Dawon's mom, \"Dawon's a teacher now.\""]],
       [["한 번 해 봤으니 이제 위험하게 혼자 보내지 말자고 한다", "Say one try was enough, no more sending kids alone into danger"], 0, ["다원 장바구니가 현관에 걸린다. 옆 동 아이는 울며 돌아간다. 시장 노란 별 스티커가 하나둘 떨어진다.", "Dawon's basket hangs by the door. The next-door kid goes home crying. The yellow star stickers fall off the shops one by one."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.errand_list) K.bag.ITEMS.errand_list = { ic: "🛍️", n: ["다원의 심부름 쪽지", "Dawon's errand note"], price: 0, buff: 10, d: ["크레용 그림 지도에 노란 별 일곱 개, 아래에 \"멈춰 봐 손 들어\". 들고 있으면 10분 동안 XP +10%.", "A crayon picture map with seven yellow stars, and \"Stop look hand up\" underneath. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("fir:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("firsterrand:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🛍️ 가양동 아침 정류장, 일곱 살 다원이 작은 장바구니를 흔들며 혼자 두부를 사 오겠다고 한다.", "🛍️ At a Gayang-dong bus stop in the morning, seven-year-old Dawon swings a small basket, announcing they will buy tofu alone."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "firsterrand"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("errand_list", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("일곱 살의 첫 심부름", "A Seven-Year-Old's First Errand"));
      if (good) K.life?.add?.("social", 8);
      K.emit("firstErrand", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🛍️", color: "#fef08a", t: L("일곱 살의 첫 심부름", "A Seven-Year-Old's First Errand"), m: L(`${S.step + 1}/${N}장, 가양시장 두부 가게`, `Chapter ${S.step + 1}/${N}, The tofu shop at Gayang market`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "firsterrand"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🛍️ 일곱 살의 첫 심부름", "🛍️ A Seven-Year-Old's First Errand"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("가양시장 입구에 \"첫 심부름 가게: 노란 별\" 판. 두부 가게 외상 장부엔 \"첫 심부름\" 칸.", "A \"First errand shops: yellow stars\" sign at the Gayang market entrance. The tofu shop's credit ledger has a \"First errand\" column."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 용전, 가양에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Yongjeon or Gayang and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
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
            p.id = "firsterrand-done";
            p.append(el("p", null, res.gift ? L("다원이 그림 지도 한 장을 더 그려 준다. \"이건 선생님 거! 저 도와줬으니까. 노란 별 따라가.\"", "Dawon draws you another picture map. \"This one's yours, for helping me. Follow the yellow stars.\"") : L("상철 사장이 두부 한 모를 썰며 웃는다. \"다원이 오늘도 왔다 갔어요. 혼자서.\"", "Sangcheol laughs, slicing a block of tofu. \"Dawon came by again today. Alone.\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.firstErrand = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
