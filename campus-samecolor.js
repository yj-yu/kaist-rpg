/* campus-samecolor.js: 🟢 빨강과 초록이 같은 아이. 갈마동 토요 어린이 축구 교실에서 열한 살 겨레는 자꾸 상대 팀에게 패스한다. 빨강 조끼와 초록 조끼가 겨레 눈에는 똑같아 보이기 때문이다. 반 코치님(지어낸 인물)과 주인공이 겨레의 색약을 알아보고, 모두가 덜 헷갈리는 판을 만드는 시내 이야기 다섯 장.
   - 버스로 월평 갈마(wolpyeong-galma)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 엉뚱한 패스, 2장 이름이 생긴 색, 3장 조끼 바꾸기, 4장 보라색 나무, 5장 모두의 표시. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 stripe_bib(겨레 팀 줄무늬 조끼, 버프).
   이벤트 sameColor {step, good, done, warm}
   API: KRPG.sameColor = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.samecolor.v1"  끄기 ?samecolor=0, 시험 ?samecolorany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]samecolor=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.samecolor.v1", ANY = /[?&]samecolorany=1\b/.test(location.search), PLACE = "wolpyeong-galma";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["갈마동 공원 잔디 구장, 토요일 오전 어린이 축구 교실. 빨강 조끼 팀과 초록 조끼 팀. 빨강 조끼 겨레가 공을 잡고 힘껏 찬다. 초록 조끼에게. 세 번째다. 같은 팀 아이가 소리친다. \"겨레야! 또 쟤네 줬잖아!\" 겨레가 얼굴이 빨개져 운동장 가에 주저앉는다.", "A grass field in a Galma-dong park, Saturday morning kids' soccer. Red bibs versus green bibs. Gyeore, in red, gets the ball and kicks it hard, straight to a green bib. The third time. A teammate yells, \"Gyeore! You gave it to them again!\" Face burning, Gyeore sits down at the edge of the field."],
      [[["겨레 옆에 앉아 두 조끼를 가리키며, 둘이 어떻게 보이는지 물어본다", "Sit beside Gyeore, point at the two bib colors, and ask how they look"], 1, ["겨레가 머뭇거린다. \"둘 다... 흙색이요. 하나가 조금 밝고.\" 잠깐 생각한다. \"근데 다들 다르다고 하니까, 제가 이상한 거죠?\" 반 코치님이 옆에서 듣다가 무릎을 꿇는다. \"이상한 게 아니라, 그럴 수 있어. 확인해 보자.\"", "Gyeore hesitates. \"Both kind of mud-colored. One's a little lighter.\" A pause. \"But everyone says they're different, so I'm the weird one, right?\" Coach Ban, listening, kneels down. \"Not weird. That can happen. Let's find out.\""]],
       [["반 코치님께 다음 판은 한쪽을 파랑 조끼로 바꿔 보자고 한다", "Suggest to Coach Ban that one side switch to blue bibs for the next game"], 1, ["창고에서 파랑 조끼가 나온다. 빨강 대 파랑. 겨레가 첫 패스를 정확히 같은 팀에 넣는다. 두 번째도. 코치님이 눈을 크게 뜬다. 겨레가 말한다. \"파랑은 잘 보여요!\" 경기가 끝나고 코치님이 겨레 부모님께 전화를 건다.", "Blue bibs come out of the storage shed. Red versus blue. Gyeore's first pass goes straight to a teammate. The second too. The coach's eyes widen. Gyeore says, \"Blue is easy to see!\" After the game, the coach calls Gyeore's parents."]],
       [["경기에 좀 더 집중하면 헷갈리지 않을 거라고 말한다", "Say if they focus harder on the game, they won't mix it up"], 0, ["겨레가 고개를 끄덕인다. 다음 판, 눈을 부릅뜨고 조끼를 본다. 그래도 또 초록에게 패스한다. 다음 주 겨레는 축구 교실에 오지 않는다.", "Gyeore nods. Next game, Gyeore stares hard at every bib, and still passes to green. The following week, Gyeore doesn't come to soccer."]]]],
    [["두 주 뒤. 겨레 아빠가 안과 결과를 들고 온다. '적록 색약. 빨강과 초록 계열을 구별하기 어려움.' 겨레가 묻는다. \"그럼 저 그림 못 그려요? 미술 학원 다니는데.\" 아빠가 대답을 못 하고 주인공을 본다.", "Two weeks later Gyeore's dad brings the eye doctor's results: \"Red-green color vision deficiency. Difficulty telling reds and greens apart.\" Gyeore asks, \"So I can't draw anymore? I go to art class.\" Dad can't answer and looks at you."],
      [[["색약이어도 그림 그리는 사람은 많다고 말하고, 겨레에게 크레파스에 이름 스티커를 붙여 주자고 한다", "Say plenty of people with color deficiency draw and paint, and suggest putting name stickers on Gyeore's crayons"], 1, ["스물네 색 크레파스. 하나씩 이름을 쓴다. '빨강', '초록', '갈색', '연두'. 겨레가 '초록'과 '갈색'을 나란히 들어 본다. \"이거 둘이 다른 거였어요?\" 웃음이 터진다. 겨레가 갈색 스티커 크레파스로 나무 기둥을 칠한다. \"이제 안 틀려요.\"", "Twenty-four crayons, each labeled: \"red,\" \"green,\" \"brown,\" \"lime.\" Gyeore holds up \"green\" and \"brown\" side by side. \"These were different?\" Laughter. Gyeore colors a tree trunk with the brown-labeled crayon. \"Now I won't get it wrong.\""]],
       [["겨레가 보는 세상이 어떤지, 휴대폰 색약 보기 기능으로 아빠와 같이 보자고 한다", "Suggest Dad and Gyeore look together through a phone's color-deficiency filter to see Gyeore's world"], 1, ["아빠가 휴대폰 화면 필터를 켠다. 공원 잔디가, 빨강 조끼가, 단풍이 모두 비슷한 흙색이 된다. 아빠가 한참 화면을 본다. \"너 이렇게 보고 있었구나. 아빠가 몰랐네.\" 겨레가 아빠 화면을 들여다본다. \"응, 맞아. 이거야.\"", "Dad turns on a screen filter. The park grass, the red bibs, the maple leaves all turn the same mud tone. Dad stares a long while. \"So this is how you've been seeing. I never knew.\" Gyeore peers at the screen. \"Yeah. That's it.\""]],
       [["색은 외우면 되니 열심히 외우라고 한다", "Say colors can just be memorized, so study hard"], 0, ["겨레가 색 카드를 외운다. 시험 보듯이. 미술 학원에서 '초록 잎'을 칠하라는 말에 겨레가 손을 멈춘다. 외운 게 떠오르지 않는다. 그날 학원 가방이 현관에 그대로 있다.", "Gyeore memorizes color cards like studying for a test. At art class, told to color \"green leaves,\" Gyeore's hand freezes. What was memorized won't come back. That day the art bag stays by the front door."]]]],
    [["다음 토요일. 반 코치님이 고민한다. \"조끼를 새로 사야 하나. 근데 다른 팀이랑 할 땐 또 빨강 초록일 텐데.\" 겨레는 운동장 가에서 공만 굴린다.", "The next Saturday, Coach Ban is stuck. \"Do I buy new bibs? But when we play other teams it'll be red and green again.\" Gyeore just rolls a ball at the edge of the field."],
      [[["색 말고 무늬로 나누자고 한다. 한 팀은 줄무늬 테이프, 한 팀은 민무늬", "Suggest dividing teams by pattern, not color: striped tape on one side, plain on the other"], 1, ["빨강 조끼에 하얀 테이프로 가로줄 세 개. 초록 조끼는 그대로. 겨레가 운동장을 둘러본다. \"줄 있는 애가 우리 편!\" 그날 겨레가 골을 넣는다. 같은 팀 아이들이 달려와 안긴다. 코치님이 테이프를 한 롤 더 산다.", "Three horizontal stripes of white tape on the red bibs, the green ones plain. Gyeore scans the field. \"Stripes are my team!\" That day Gyeore scores. Teammates run over and pile on. The coach buys another roll of tape."]],
       ["friend", 1, ["친구가 학교에서 색약 친화 색 조합을 찾아 온다. \"파랑이랑 주황은 거의 모두에게 잘 구별돼요.\" 코치님이 조끼를 파랑과 주황으로 바꾼다. 경기 중에 다른 아이 하나가 말한다. \"어, 나도 이게 더 잘 보여.\" 알고 보니 그 아이도 몰랐던 색약이다.", "Your friend looks up color-blind-friendly palettes at school. \"Blue and orange are easy for almost everyone to tell apart.\" The coach switches the bibs to blue and orange. Mid-game, another kid says, \"Oh, I see these better too.\" Turns out that kid has a color deficiency nobody knew about either."]],
       [["겨레만 팔에 따로 표시 띠를 차게 하자고 한다", "Suggest Gyeore alone wear a special armband"], 0, ["겨레 팔에 노란 띠. 상대 팀 아이가 묻는다. \"너 그거 뭐야? 환자야?\" 겨레가 띠를 빼서 주머니에 넣는다. 그날 패스는 또 엉뚱한 데로 간다.", "A yellow band on Gyeore's arm. A kid on the other team asks, \"What's that? Are you sick?\" Gyeore pulls it off and stuffs it in a pocket. Passes go astray again that day."]]]],
    [["갈마 작은도서관 어린이 그림 대회. 주제는 '우리 동네 가을'. 겨레가 도화지 앞에 앉는다. 다른 아이들은 단풍을 빨강, 주황으로 칠한다. 겨레는 크레파스 이름표를 보다가 손을 멈춘다. \"저는 단풍이 이렇게 안 보여요.\"", "A kids' drawing contest at the Galma neighborhood library. Theme: \"Autumn in our neighborhood.\" Gyeore sits before the paper. Other kids color the maples red and orange. Gyeore looks at the crayon labels and stops. \"Maples don't look like that to me.\""],
      [[["겨레 눈에 보이는 대로 칠해도 된다고, 그게 겨레의 가을이라고 말한다", "Say Gyeore can color it the way they see it, that that's Gyeore's autumn"], 1, ["겨레가 보라색 크레파스를 든다. 보라와 파랑으로 단풍나무를 칠한다. 하늘은 노랑. 심사하던 사서 선생님이 묻는다. \"왜 보라색이야?\" 겨레가 답한다. \"제 눈엔 단풍이 다 비슷해서, 제일 좋아하는 색으로 했어요.\" 그림이 도서관 벽에 걸린다. '내 눈의 가을'.", "Gyeore picks up purple and colors the maple in purple and blue, the sky yellow. The librarian judging asks, \"Why purple?\" Gyeore answers, \"Maples all look the same to me, so I used my favorite color.\" The drawing goes up on the library wall: \"Autumn in My Eyes.\""]],
       [["이름표 크레파스로 단풍을 '빨강'이라고 적힌 걸 골라 칠하게 돕는다", "Help Gyeore pick the crayon labeled \"red\" for the maples"], 1, ["겨레가 '빨강' 이름표를 찾아 칠한다. 다 칠하고 이름표를 다시 본다. \"이게 다른 애들 눈의 단풍이에요?\" 고개를 끄덕이자 겨레가 그림 귀퉁이에 작게 쓴다. '이건 너희 눈. 내 눈엔 흙색.' 사서 선생님이 그 글씨를 보고 웃는다.", "Gyeore finds the \"red\" label and colors. Finished, Gyeore looks at the label again. \"So this is the maple in other kids' eyes?\" You nod. In a corner of the drawing, Gyeore writes small: \"This is your eyes. In mine it's mud-colored.\" The librarian sees it and smiles."]],
       [["그림 대회는 색이 중요하니 이번엔 빠지자고 한다", "Say color matters in a drawing contest, so skip this one"], 0, ["겨레가 도화지를 접는다. 다른 아이들 그림이 벽에 걸린다. 빨강, 주황, 초록. 겨레는 그 앞을 지나며 고개를 돌린다.", "Gyeore folds the paper. Other kids' drawings go up on the wall: red, orange, green. Gyeore walks past them looking away."]]]],
    [["한 달 뒤. 반 코치님이 말한다. \"갈마동 어린이 축구 교실 셋이 모여 연합 경기를 해. 근데 조끼가 팀마다 빨강, 초록, 연두야.\" 겨레가 공을 든 채 듣고 있다. 연합 경기에는 아이 예순 명이 온다.", "A month later, Coach Ban says, \"Three kids' soccer classes in Galma are holding a joint match. But the bibs are red, green and lime, team by team.\" Gyeore listens, ball in hand. Sixty kids will come."],
      [[["코치님들이 모여, 모든 팀 조끼에 색과 함께 무늬도 넣자고 정하게 한다", "Have the coaches agree that every team's bibs get a pattern along with the color"], 1, ["빨강엔 가로줄, 초록엔 점, 연두엔 세로줄. 연합 경기 날 겨레가 운동장을 한 번 둘러보고 웃는다. 경기 중 다른 팀에서도 둘이 말한다. \"무늬 있으니까 편하다.\" 코치님 셋이 내년 조끼 주문서에 '무늬 필수'라고 적는다.", "Horizontal stripes on red, dots on green, vertical stripes on lime. On match day, Gyeore scans the field once and grins. Mid-game, two kids from other teams say, \"The patterns make it easier.\" The three coaches write \"patterns required\" on next year's bib order."]],
       [["겨레가 연합 경기 시작 전에 아이들 앞에서 색약을 짧게 소개하게 한다", "Let Gyeore briefly explain color deficiency to the kids before the joint match"], 1, ["겨레가 앞에 선다. \"저는 빨강이랑 초록이 똑같아 보여요. 그래서 무늬 보고 패스해요. 저처럼 보이는 사람이 스무 명 중에 한 명쯤 있대요.\" 예순 명이 웅성거린다. 손 하나가 올라간다. \"나도 그런 것 같아.\" 둘이 서로 보고 웃는다.", "Gyeore stands up front. \"Red and green look the same to me. So I pass by looking at the patterns. They say about one in twenty people see like me.\" Sixty kids murmur. A hand goes up. \"I think I'm like that too.\" The two grin at each other."]],
       [["겨레가 헷갈리지 않게 연합 경기엔 빠지고 연습만 하자고 한다", "Suggest Gyeore skip the joint match and just practice so they won't get confused"], 0, ["연합 경기 날 겨레는 운동장 밖 벤치에 앉아 있다. 빨강, 초록, 연두가 뒤섞여 뛰어다닌다. 겨레 눈엔 흙색 무리 셋이다. 겨레가 공을 발끝으로 굴리기만 한다.", "On match day Gyeore sits on a bench off the field. Red, green and lime swirl around. To Gyeore, three herds of mud color. Gyeore just rolls a ball under one foot."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.stripe_bib) K.bag.ITEMS.stripe_bib = { ic: "🟢", n: ["겨레 팀 줄무늬 조끼", "Gyeore's striped team bib"], price: 0, buff: 10, d: ["하얀 테이프로 가로줄 세 개를 붙인 축구 조끼. 들고 있으면 10분 동안 XP +10%.", "A soccer bib with three horizontal stripes of white tape. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("sam:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("samecolor:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🟢 갈마동 공원 어린이 축구, 열한 살 겨레가 또 상대 팀에게 패스한다. 빨강 조끼와 초록 조끼가 겨레 눈엔 똑같다.", "🟢 At Galma-dong kids' soccer, eleven-year-old Gyeore passes to the other team again. To Gyeore, the red and green bibs look the same."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "samecolor"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("stripe_bib", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("빨강과 초록이 같은 아이", "The Kid for Whom Red and Green Match"));
      if (good) K.life?.add?.("social", 8);
      K.emit("sameColor", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🟢", color: "#86efac", t: L("빨강과 초록이 같은 아이", "The Kid for Whom Red and Green Match"), m: L(`${S.step + 1}/${N}장, 갈마동 공원 잔디 구장`, `Chapter ${S.step + 1}/${N}, A grass field in a Galma-dong park`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "samecolor"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🟢 빨강과 초록이 같은 아이", "🟢 The Kid for Whom Red and Green Match"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("갈마동 축구 교실 조끼마다 무늬가 있다. 가로줄, 점, 세로줄. 작은도서관 벽엔 보라색 단풍 그림 \"내 눈의 가을\".", "Every bib at Galma-dong kids' soccer now has a pattern: horizontal stripes, dots, vertical stripes. On the neighborhood library wall, a purple-maple drawing: \"Autumn in My Eyes.\""))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 월평 갈마에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Wolpyeong-Galma and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orsa:" + S.step + a) - mix("orsa:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "samecolor-done";
            p.append(el("p", null, res.gift ? L("겨레가 줄무늬 조끼 하나를 건넨다. \"코치님이 하나 더 주셨어요. 우리 편 표시예요.\"", "Gyeore hands you a striped bib. \"Coach gave me an extra. It means you're on our team.\"") : L("반 코치님이 하얀 테이프 한 롤을 건넨다. \"색 말고 무늬. 잊지 마.\"", "Coach Ban hands you a roll of white tape. \"Pattern, not color. Don't forget.\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.sameColor = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
