/* campus-puppywalk.js: 🐕‍🦺 예비 안내견 자두의 한 해. 은행동 골목 카페 사장 윤겸(서른넷)이 안내견 학교에서 맡은 생후 일곱 달 예비 안내견 자두를 한 해 동안 키우는 퍼피워커가 되고, 주인공이 원도심 사람 많은 길에서 자두의 사회화를 돕다가, 졸업식에서 시각장애인 파트너 하경(모두 지어낸 인물)을 만나는 시내 이야기 다섯 장.
   - 버스로 대흥, 은행, 선화(daeheung-eunhaeng-seonhwa)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 주황 조끼, 2장 식당 문 앞, 3장 만지고 싶은 손, 4장 돌려보내는 날, 5장 졸업식. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 puppy_tag(자두 이름표, 버프).
   이벤트 puppyWalk {step, good, done, warm}
   API: KRPG.puppyWalk = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.puppywalk.v1"  끄기 ?puppywalk=0, 시험 ?puppywalkany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]puppywalk=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.puppywalk.v1", ANY = /[?&]puppywalkany=1\b/.test(location.search), PLACE = "daeheung-eunhaeng-seonhwa";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["은행동 골목 카페. 문 옆 방석에 주황 조끼를 입은 누런 강아지가 엎드려 있다. 조끼에 '안내견 공부 중입니다. 만지지 마세요.' 사장 윤겸이 웃는다. \"자두예요. 안내견 학교에서 한 해 맡았어요. 사람 많은 데, 시끄러운 데 다 데리고 다니래요. 근데 저 혼자 카페 보면서는 힘드네요.\"", "A café in an Eunhaeng-dong alley. By the door, a tawny puppy in an orange vest lies on a cushion. The vest reads: \"Guide dog in training. Please don't pet.\" Owner Yungyeom smiles. \"This is Jadu. I'm raising them for a year for the guide dog school. They told me to take Jadu everywhere busy and noisy. Hard to do while running a café alone, though.\""],
      [[["윤겸에게 퍼피워커 규칙을 배우고, 가게 쉬는 시간에 자두와 원도심 산책을 맡는다", "Learn the puppy-raiser rules from Yungyeom, and take Jadu on downtown walks during the café's break"], 1, ["규칙 셋. 줄은 왼쪽, 조끼 입으면 일하는 중, 칭찬은 목소리로. 은행동 지하상가 입구, 계단, 에스컬레이터. 자두가 에스컬레이터 앞에서 멈칫하다 한 발 올린다. 윤겸이 사진을 받고 답한다. '첫 에스컬레이터! 학교에 보고할게요.'", "Three rules: leash on the left, vest on means working, praise with your voice. The Eunhaeng underground mall entrance, stairs, an escalator. Jadu hesitates at the escalator, then puts one paw on. Yungyeom replies to your photo: \"First escalator! I'll report it to the school.\""]],
       [["자두가 겪어야 할 소리와 장소 목록을 같이 만들어 하나씩 지운다", "Make a checklist of sounds and places Jadu needs to experience, and tick them off one by one"], 1, ["목록 스무 줄. 버스 문 소리, 지하철 안내 방송, 시장 비닐 소리, 우산 펴는 소리, 오토바이. 일주일 만에 일곱 줄에 줄이 그어진다. 자두가 우산 펴는 소리에 귀만 쫑긋하고 그대로 앉아 있다. 윤겸이 손뼉을 친다.", "Twenty lines on the list: bus door hiss, subway announcements, rustling market bags, umbrellas opening, motorbikes. In a week, seven lines are crossed out. When an umbrella pops open, Jadu just perks an ear and stays sitting. Yungyeom claps."]],
       [["귀여우니까 한 번만 쓰다듬어 보자고 한다", "Say Jadu's so cute, just one pat"], 0, ["윤겸이 난처하게 웃는다. \"조끼 입었을 땐 안 돼요. 일하다 사람한테 달려가면 나중에 파트너가 위험해요.\" 자두가 당신 손을 보고 꼬리를 흔들며 일어선다. 그날 연습은 처음부터 다시다.", "Yungyeom smiles awkwardly. \"Not while the vest is on. If they learn to run to people on the job, their future partner could get hurt.\" Jadu sees your hand, wags, and stands up. That day's practice starts over from scratch."]]]],
    [["대흥동 칼국숫집 앞. 사장님이 문을 막는다. \"개는 안 돼요. 다른 손님들 싫어해.\" 윤겸이 조끼의 글씨를 가리키지만 사장님은 고개를 젓는다. 자두가 문 앞에 얌전히 앉아 있다.", "Outside a kalguksu place in Daeheung-dong. The owner blocks the door. \"No dogs. Other customers won't like it.\" Yungyeom points to the vest, but the owner shakes their head. Jadu sits quietly at the door."],
      [[["훈련 중인 안내견도 출입을 거부할 수 없다는 안내문을 정중히 보여 드리고, 자두가 어떻게 앉아 있는지 보시게 한다", "Politely show the notice that guide dogs in training can't be refused entry, and let the owner see how Jadu behaves"], 1, ["사장님이 안내문을 읽고 자두를 내려다본다. 자두는 테이블 밑에 들어가 턱을 바닥에 댄다. 칼국수가 다 나올 때까지 꼼짝도 안 한다. 사장님이 계산대에서 말한다. \"우리 손님들보다 얌전하네. 또 와요.\"", "The owner reads the notice and looks down at Jadu. Jadu slides under the table and rests their chin on the floor. Not a twitch until the kalguksu is finished. At the register the owner says, \"Better behaved than my customers. Come again.\""]],
       [["주변 가게들에 '안내견 환영' 스티커를 나눠 드리며 사정을 설명한다", "Explain the situation to nearby shops and hand out \"Guide Dogs Welcome\" stickers"], 1, ["윤겸 카페에서 스티커 서른 장을 만든다. 은행동 골목 가게 열넷이 문에 붙인다. 칼국숫집 사장님은 망설이다 계산대 옆에 붙인다. \"뭐, 얌전하면.\" 다음 주, 자두가 그 집 테이블 밑에 앉는다.", "Yungyeom's café makes thirty stickers. Fourteen shops in the Eunhaeng alleys put them on their doors. The kalguksu owner hesitates, then sticks one beside the register. \"Well, if they're well-behaved.\" Next week, Jadu sits under that table."]],
       [["다른 데 가자고 한다", "Suggest just going somewhere else"], 0, ["자두가 일어나 따라온다. 윤겸이 한숨을 쉰다. \"나중에 자두 파트너가 혼자 오면, 또 여기서 돌아서야 하겠네요.\"", "Jadu gets up and follows. Yungyeom sighs. \"Someday Jadu's partner will come here alone and get turned away too.\""]]]],
    [["토요일 은행동 LED 거리, 사람으로 꽉 찼다. 지나가는 사람마다 \"어머, 귀여워!\" 하며 손을 뻗는다. 아이 하나가 자두 귀를 잡는다. 자두가 꼬리를 흔들며 일어서려 한다. 윤겸이 줄을 짧게 잡는다.", "Saturday on the Eunhaeng LED street, packed with people. Everyone passing reaches out: \"Oh, so cute!\" A kid grabs Jadu's ear. Jadu wags and tries to stand. Yungyeom shortens the leash."],
      [[["아이 눈높이에 앉아 '조끼 입은 강아지는 일하는 중'이라고 설명하고, 대신 손 흔들어 인사하는 법을 알려 준다", "Crouch to the kid's eye level, explain that a dog in a vest is working, and teach them to wave hello instead"], 1, ["아이가 손을 거두고 고개를 끄덕인다. \"그럼 안녕만 할게.\" 아이가 손을 흔든다. 자두는 앉은 채 꼬리만 바닥을 쓴다. 옆에서 보던 어른 셋도 손을 흔들고 지나간다.", "The kid pulls back and nods. \"Then I'll just say hi.\" The kid waves. Jadu stays seated, tail sweeping the ground. Three adults who were watching wave as they pass, too."]],
       ["friend", 1, ["친구가 학교 디자인 동아리와 '조끼 입은 개를 만나면' 작은 그림 카드를 만든다. 눈 맞추지 않기, 부르지 않기, 만지지 않기, 손 흔들기. 은행동 가게 계산대마다 카드가 놓인다. 다음 토요일, 자두에게 뻗는 손이 절반으로 준다.", "Your friend and the campus design club make small illustrated cards: \"When you meet a dog in a vest.\" Don't make eye contact, don't call them, don't touch, just wave. Cards go on every register in the Eunhaeng shops. Next Saturday, half as many hands reach for Jadu."]],
       [["괜찮다며 아이가 만지게 둔다", "Say it's fine and let the kid pet Jadu"], 0, ["자두가 아이 얼굴을 핥고 줄을 끌며 다음 사람에게 간다. 윤겸이 겨우 붙잡는다. 그날 밤 윤겸의 훈련 일지 한 줄. '사람 보면 달려감. 다시.'", "Jadu licks the kid's face and tugs toward the next person. Yungyeom barely holds on. One line in Yungyeom's training log that night: \"Runs to people. Again.\""]]]],
    [["일 년이 지났다. 안내견 학교에서 문자가 온다. '다음 주 월요일, 자두를 학교로 데려와 주세요. 본훈련을 시작합니다.' 윤겸이 카페 문 옆 방석을 본다. 자두가 그 위에서 자고 있다. \"맡을 때부터 알았는데요.\"", "A year has passed. A text from the guide dog school: \"Please bring Jadu to the school next Monday. Formal training begins.\" Yungyeom looks at the cushion by the café door. Jadu is asleep on it. \"I knew from the start, but still.\""],
      [[["자두가 자주 간 원도심 길을 마지막으로 같이 걷고, 길마다 사진 한 장씩 남긴다", "Walk Jadu's favorite downtown routes one last time, taking one photo on each"], 1, ["에스컬레이터, 칼국숫집 테이블 밑, LED 거리, 지하상가 계단. 사진 열두 장. 윤겸이 사진을 앨범으로 묶어 학교에 보낼 상자에 넣는다. '자두가 걸은 길.' 월요일 아침, 자두가 차에 타며 한 번 돌아본다.", "The escalator, under the kalguksu table, the LED street, the underground mall stairs. Twelve photos. Yungyeom binds them into an album and puts it in the box for the school: \"The Streets Jadu Walked.\" Monday morning, Jadu looks back once while getting into the car."]],
       [["윤겸 카페 손님들에게 자두 송별 쪽지를 받아 학교에 같이 보낸다", "Collect goodbye notes for Jadu from café regulars and send them to the school"], 1, ["쪽지 마흔 장. '조끼 입은 너한테 손만 흔들었어.' '칼국숫집 테이블 밑 자리는 네 자리야.' 칼국숫집 사장님 쪽지도 있다. '얌전한 손님, 또 와.' 윤겸이 상자를 닫으며 웃다가 운다.", "Forty notes. \"I only ever waved at you in your vest.\" \"The spot under the kalguksu table is yours.\" There's one from the kalguksu owner too: \"Well-behaved customer, come again.\" Yungyeom laughs, then cries, closing the box."]],
       [["보내기 싫다며 학교에 그냥 키우겠다고 하자고 한다", "Suggest telling the school Yungyeom wants to keep Jadu"], 0, ["윤겸이 고개를 젓는다. \"자두를 기다리는 사람이 있어요.\" 월요일, 윤겸 혼자 자두를 데려다준다. 당신은 그날 카페에 들르지 않는다.", "Yungyeom shakes their head. \"Someone's waiting for Jadu.\" On Monday, Yungyeom takes Jadu alone. You don't stop by the café that day."]]]],
    [["여덟 달 뒤, 안내견 학교 졸업식. 하네스를 찬 자두가 무대 위에 있다. 옆에 새 파트너 하경(스물일곱)이 서 있다. 하경은 대전 원도심에서 일한다. 사회자가 퍼피워커를 부른다. 자두가 윤겸 쪽으로 고개를 돌리지만, 하경 옆을 떠나지 않는다.", "Eight months later, the guide dog school graduation. Jadu stands on stage in a harness. Beside them is their new partner, Hagyeong, twenty-seven, who works in downtown Daejeon. The emcee calls up the puppy raisers. Jadu turns toward Yungyeom but doesn't leave Hagyeong's side."],
      [[["하경에게 자두가 걸은 원도심 길 앨범을 건네고, 은행동 길을 같이 걸어 보자고 한다", "Give Hagyeong the album of Jadu's downtown routes, and offer to walk the Eunhaeng streets together"], 1, ["하경이 앨범을 손으로 쓸어 본다. \"제 출근길이 은행동이에요.\" 다음 주 월요일, 자두가 하경을 이끌고 지하상가 계단을 내려가 칼국숫집 앞에서 멈춘다. 사장님이 문을 활짝 연다. \"얌전한 손님 왔네!\"", "Hagyeong runs a hand over the album. \"My commute goes through Eunhaeng-dong.\" Next Monday, Jadu leads Hagyeong down the underground mall stairs and stops at the kalguksu place. The owner throws the door open. \"The well-behaved customer is back!\""]],
       [["윤겸 카페 방석을 '자두 자리'로 남겨 하경이 언제든 쉬어 가게 하자고 한다", "Suggest keeping the cushion at Yungyeom's café as \"Jadu's spot\" so Hagyeong can rest there anytime"], 1, ["윤겸이 방석 옆에 작은 팻말을 놓는다. '자두와 하경 님 자리.' 한 달 뒤 하경이 자두와 들른다. 자두가 하네스를 찬 채 방석에 엎드린다. 하경이 웃는다. \"얘가 제일 편해하는 데가 여기네요.\"", "Yungyeom puts a small sign by the cushion: \"Reserved for Jadu and Hagyeong.\" A month later, Hagyeong stops by with Jadu. Still in harness, Jadu lies down on the cushion. Hagyeong laughs. \"This is where Jadu's most at ease.\""]],
       [["무대에 뛰어올라 자두를 부른다", "Jump on stage and call Jadu's name"], 0, ["자두가 귀를 쫑긋하고 하경 옆에서 몸을 튼다. 하경이 줄을 고쳐 잡는다. 사회자가 정중히 말한다. \"졸업한 안내견은 부르지 말아 주세요.\"", "Jadu's ears perk and they twist away from Hagyeong. Hagyeong adjusts the harness. The emcee says politely, \"Please don't call graduated guide dogs.\""]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.puppy_tag) K.bag.ITEMS.puppy_tag = { ic: "🐕‍🦺", n: ["자두 이름표", "Jadu's name tag"], price: 0, buff: 10, d: ["예비 안내견 자두가 퍼피워커 시절 주황 조끼에 달고 다니던 이름표 사본. 들고 있으면 10분 동안 XP +10%.", "A copy of the name tag Jadu wore on the orange vest as a guide dog in training. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("pup:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("puppywalk:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🐕‍🦺 은행동 골목 카페 문 옆에 주황 조끼를 입은 강아지가 엎드려 있다.", "🐕‍🦺 A puppy in an orange vest lies by the door of a café in an Eunhaeng-dong alley."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "puppywalk"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("puppy_tag", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("예비 안내견 자두의 한 해", "A year with Jadu, guide dog in training"));
      if (good) K.life?.add?.("social", 8);
      K.emit("puppyWalk", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🐕‍🦺", color: "#fed7aa", t: L("예비 안내견 자두의 한 해", "A year with Jadu, guide dog in training"), m: L(`${S.step + 1}/${N}장, 은행동 골목 카페`, `Chapter ${S.step + 1}/${N}, Eunhaeng-dong alley café`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "puppywalk"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🐕‍🦺 예비 안내견 자두의 한 해", "🐕‍🦺 A year with Jadu, guide dog in training"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("은행동 골목 카페 문 옆 방석에 \"자두와 하경 님 자리\" 팻말이 놓여 있다.", "A \"Reserved for Jadu and Hagyeong\" sign sits by the cushion at the Eunhaeng alley café door."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 대흥, 은행, 선화에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Daeheung, Eunhaeng, or Seonhwa and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orpu:" + S.step + a) - mix("orpu:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "puppywalk-done";
            p.append(el("p", null, res.gift ? L("윤겸이 자두 이름표 사본을 건넨다. \"학교에서 퍼피워커 도우미님 몫도 보내 줬어요.\"", "Yungyeom hands you a copy of Jadu's name tag. \"The school sent one for the puppy raiser's helper too.\"") : L("윤겸이 방석을 톡톡 두드린다. \"다음 예비 안내견도 맡을까 봐요. 또 와요.\"", "Yungyeom pats the cushion. \"I might raise the next one too. Come back.\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.puppyWalk = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
