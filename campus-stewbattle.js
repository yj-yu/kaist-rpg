/* campus-stewbattle.js: 🥘 가양동 찌개 대결. 가양동 주민센터 가을 잔치에서 경로당 팀(대장 일흔다섯 정임)과 원룸 청년 팀(대장 스물여섯 배달 기사 도훈, 모두 지어낸 인물)이 김치찌개로 맞붙고, 도우미가 된 주인공이 두 팀 사이를 오가는 시내 이야기 다섯 장.
   - 버스로 용전, 가양(yongjeon-gayang)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 대진표, 2장 재료값, 3장 엿보기 소동, 4장 꺼진 버너, 5장 심사. 2장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 recipe_card(가양 찌개 비법 카드, 버프).
   이벤트 stewBattle {step, good, done, warm}
   API: KRPG.stewBattle = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.stewbattle.v1"  끄기 ?stewbattle=0, 시험 ?stewbattleany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]stewbattle=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.stewbattle.v1", ANY = /[?&]stewbattleany=1\b/.test(location.search), PLACE = "yongjeon-gayang";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["가양동 주민센터 게시판. '가을 잔치 찌개 대결: 경로당 팀 대 원룸 청년 팀.' 경로당 대장 일흔다섯 정임이 팔짱을 끼고 웃는다. \"쉰 해 끓인 손맛이야.\" 옆에서 원룸 청년 팀 대장 도훈이 헬멧을 벗으며 머리를 긁는다. \"저희는 라면밖에 안 끓여 봤는데요.\" 주민센터 직원이 당신에게 '도우미' 명찰을 건넨다.", "The Gayang community center board: 'Autumn Festival Stew Battle: Seniors' Center vs. Studio Apartment Youth.' Seniors' captain Jeongim, seventy-five, folds their arms and grins. \"Fifty years of cooking.\" Beside them, youth captain Dohun, a twenty-six-year-old delivery rider, takes off a helmet and scratches their head. \"We've only ever made ramyeon.\" A community center staffer hands you a 'Helper' name tag."],
      [[["도훈네 원룸에 가서 청년 팀 연습을 같이 해 본다", "Go to Dohun's studio and help the youth team practice"], 1, ["원룸 부엌에 다섯이 끼어 선다. 첫 찌개는 짜고, 두 번째는 싱겁다. 도훈이 국자를 내려놓는다. \"엄마한테 전화해 볼까.\" 세 번째 냄비에서 처음으로 다 같이 고개를 끄덕인다. \"오, 이거 먹을 만한데?\"", "Five people squeeze into the studio kitchen. The first stew is too salty, the second too bland. Dohun puts down the ladle. \"Should I call my mom?\" With the third pot, for the first time, everyone nods together. \"Oh, this is actually edible.\""]],
       [["경로당에 들러 정임 팀이 어떻게 준비하는지 구경한다", "Drop by the seniors' center to see how Jeongim's team is preparing"], 1, ["경로당 부엌에 묵은지 항아리가 셋. 정임이 국자로 맛을 보고 눈을 감는다. \"김치가 반이야. 이건 삼 년 묵은 거.\" 다른 어르신이 귀띔한다. \"대장이 저래 봬도 어젯밤 잠 못 잤어. 젊은 사람들한테 지면 창피하다고.\"", "Three crocks of aged kimchi in the seniors' center kitchen. Jeongim tastes from the ladle and closes their eyes. \"The kimchi is half of it. This one's three years old.\" Another senior whispers, \"Don't let the captain fool you. Didn't sleep last night. Says losing to the young ones would be embarrassing.\""]],
       [["승부는 뻔하다고 한다", "Say the outcome is obvious"], 0, ["도훈 팀 막내가 앞치마를 벗는다. \"그럼 나갈 필요도 없네요.\" 청년 팀이 넷으로 준다.", "The youngest on Dohun's team takes off their apron. \"Then why even bother?\" The youth team drops to four."]]]],
    [["청년 팀이 영수증을 펼친다. 돼지고기, 두부, 파, 고춧가루. \"재료값만 오만 원이에요. 다섯이 나눠도 이번 달 배달 이틀 치.\" 도훈이 한숨을 쉰다. 경로당 팀은 노인회 예산이 있다.", "The youth team spreads out the receipt. Pork, tofu, green onions, chili flakes. \"Fifty thousand won just for ingredients. Even split five ways, that's two days of delivery runs.\" Dohun sighs. The seniors have association funds."],
      [[["가양 시장 상인들에게 재료를 협찬받고, 대회 현수막에 시장 이름을 넣어 주자고 한다", "Get ingredient sponsorship from Gayang market vendors, in exchange for putting the market's name on the banner"], 1, ["정육점 사장님이 앞다리살을 썰어 준다. \"청년 팀이라고? 우리 애들 같네.\" 두부 가게, 채소 가게가 줄줄이 손을 든다. 현수막 아래에 '가양 시장 응원.' 도훈이 영수증을 접는다. \"이거 지면 시장에 얼굴 못 들겠다.\"", "The butcher slices pork shoulder. \"Youth team? Like my own kids.\" The tofu shop and the vegetable stall follow suit. Under the banner: 'Cheered on by Gayang Market.' Dohun folds the receipt. \"If we lose now, we can't show our faces at the market.\""]],
       ["friend", 1, ["친구가 학교 요리 동아리를 데려온다. 대학생들이 청년 팀 원룸에 냄비와 재료를 한 아름 들고 온다. \"육수부터 다시 해요. 라면 스프 버리고.\" 도훈 팀이 처음으로 멸치 머리를 딴다.", "Your friend brings the campus cooking club. The students show up at the youth team's studio with armfuls of pots and ingredients. \"Start over from the broth. Ditch the ramyeon seasoning.\" For the first time, Dohun's team pinches the heads off anchovies."]],
       [["편의점 즉석 찌개로 하자고 한다", "Suggest using convenience-store instant stew"], 0, ["주민센터 직원이 규칙을 보여 준다. '직접 끓일 것.' 도훈 팀이 다시 영수증을 들여다본다.", "The staffer points to the rules: 'Must be made from scratch.' Dohun's team stares at the receipt again."]]]],
    [["대회 사흘 전, 경로당에서 소란이 난다. 청년 팀 막내가 경로당 부엌 창문으로 냄비를 엿보다 들켰다. 정임이 국자를 든 채 나온다. \"어디서 비법을 훔쳐!\" 막내가 얼굴이 새빨개진다.", "Three days before the battle, a commotion at the seniors' center. The youngest on the youth team got caught peeking at the pots through the kitchen window. Jeongim comes out, ladle in hand. \"Stealing our secret?\" The kid turns bright red."],
      [[["막내와 함께 경로당에 가서 정식으로 사과한다", "Go with the youngest to the seniors' center to apologize properly"], 1, ["막내가 고개를 숙인다. \"죄송합니다. 너무 궁금해서.\" 정임이 한참 보다가 국자를 내린다. \"궁금하면 물어보지. 멸치 육수는 한 시간. 그거 하나만 알려 준다.\" 막내 눈이 동그래진다. 정임이 덧붙인다. \"나머진 대회 날 맛으로 봐.\"", "The kid bows. \"I'm sorry. I was just so curious.\" Jeongim looks for a long moment, then lowers the ladle. \"If you're curious, ask. Anchovy broth for one hour. That's all I'll tell you.\" The kid's eyes go wide. Jeongim adds, \"The rest, taste on the day.\""]],
       [["사과하면서 청년 팀이 어르신들께 휴대폰으로 요리 사진 찍는 법을 알려 드리겠다고 한다", "Apologize, and offer to teach the seniors how to take food photos on their phones"], 1, ["정임이 눈을 가늘게 뜬다. \"우리 손주가 맨날 찍던 그거?\" 막내가 경로당 부엌에 앉아 각도와 빛을 알려 준다. 어르신 휴대폰에 묵은지 항아리 사진이 쌓인다. 정임이 사진을 넘기며 혼잣말을 한다. \"이게 이렇게 예쁜 거였나.\"", "Jeongim narrows their eyes. \"That thing my grandkid always does?\" The kid sits in the seniors' kitchen showing angles and lighting. Photos of kimchi crocks pile up on the seniors' phones. Jeongim scrolls through them, muttering. \"Were these always this pretty?\""]],
       [["애들이 그럴 수도 있지 넘어가자고 한다", "Say kids do things like that, so let it slide"], 0, ["정임 팀이 대회 때까지 부엌 창문에 신문지를 붙인다. 두 팀 사이가 서먹해진다.", "Jeongim's team tapes newspaper over the kitchen window until the battle. Things between the teams turn frosty."]]]],
    [["대회 날, 주민센터 앞마당. 두 팀 냄비가 나란히 끓는다. 그런데 십 분 만에 경로당 팀 휴대용 버너가 픽 꺼진다. 부탄가스가 샜다. 정임 얼굴이 하얘진다. 심사까지 사십 분.", "Battle day, the community center front yard. Both teams' pots bubble side by side. Ten minutes in, the seniors' portable burner sputters out. The gas canister leaked. Jeongim goes pale. Forty minutes until judging."],
      [[["도훈에게 청년 팀 버너를 나눠 쓰자고 제안한다", "Suggest Dohun share the youth team's burner"], 1, ["도훈이 망설임 없이 자기 냄비를 옆으로 민다. \"번갈아 써요. 십 분씩.\" 두 냄비가 한 불 위를 오간다. 정임이 도훈 어깨를 두드린다. \"이러면 나 이겨도 못 웃는다.\"", "Dohun doesn't hesitate, sliding their pot aside. \"Take turns. Ten minutes each.\" Two pots trade places over one flame. Jeongim pats Dohun's shoulder. \"If I win like this, I can't even gloat.\""]],
       [["시장 상인회 사무실에 남는 버너가 있는지 뛰어가 본다", "Run to the market merchants' office to see if they have a spare burner"], 1, ["정육점 사장님이 사무실 창고에서 버너 둘을 들고 뛰어온다. \"우리 시장 이름 걸었는데 이런 걸로 지면 안 되지!\" 경로당 냄비가 다시 끓는다. 구경꾼들이 박수를 친다.", "The butcher runs out of the merchants' storeroom with two burners. \"Our market's name is on the banner. Can't lose over this!\" The seniors' pot bubbles again. The crowd claps."]],
       [["경로당 팀 기권으로 청년 팀이 이기는 거라고 한다", "Say the seniors forfeit, so the youth team wins"], 0, ["도훈이 고개를 젓는다. \"그렇게 이기면 뭐 해요.\" 그래도 경로당 냄비는 미지근하게 식어 간다.", "Dohun shakes their head. \"What's the point of winning like that?\" Still, the seniors' pot slowly goes lukewarm."]]]],
    [["심사 시간. 동네 사람 백 명이 숟가락을 들고 두 냄비 사이에 줄을 선다. 종이 투표함 둘. 개표가 끝났다. 주민센터 직원이 마이크를 든다. \"쉰둘 대 마흔여덟.\" 누가 이겼든, 두 팀 대장이 서로를 본다.", "Judging time. A hundred neighbors line up with spoons between the two pots. Two paper ballot boxes. The count is done. The staffer takes the mic. \"Fifty-two to forty-eight.\" Whoever won, the two captains look at each other."],
      [[["두 냄비를 큰 솥 하나에 합쳐 '가양 찌개'로 다 같이 나눠 먹자고 한다", "Suggest combining both pots into one big pot of 'Gayang Stew' for everyone to share"], 1, ["정임이 묵은지 냄비를, 도훈이 멸치 육수 냄비를 큰 솥에 붓는다. 정임이 한 숟갈 뜬다. \"어, 이게 더 맛있네.\" 도훈이 웃는다. \"할머니 김치에 저희 육수잖아요.\" 백 명이 한 솥을 비운다.", "Jeongim pours in the aged-kimchi pot, Dohun the anchovy-broth pot, into one big cauldron. Jeongim tastes a spoonful. \"Huh, this is better.\" Dohun laughs. \"Your kimchi, our broth.\" A hundred people empty the cauldron."]],
       [["두 대장이 서로 비법 카드를 한 장씩 써서 바꾸게 한다", "Have the two captains each write a recipe card and swap them"], 1, ["정임 카드: '김치는 삼 년, 고기는 김치보다 먼저 볶을 것.' 도훈 카드: '멸치 육수 한 시간(정임 대장님한테 배움), 라면 스프 금지.' 둘이 카드를 바꿔 들고 크게 웃는다. 주민센터 직원이 카드를 복사해 게시판에 붙인다.", "Jeongim's card: 'Three-year kimchi, fry the pork before the kimchi.' Dohun's card: 'One-hour anchovy broth (learned from Captain Jeongim), no ramyeon seasoning.' They swap cards and laugh out loud. The staffer photocopies them and pins them to the board."]],
       [["결과만 듣고 먼저 간다", "Hear the result and leave"], 0, ["주민센터를 나서는데 뒤에서 큰 웃음이 터진다. 어느 팀이 이겼는지는 기억나는데, 뭐가 그렇게 웃겼는지는 모른다.", "As you leave the community center, big laughter erupts behind you. You remember which team won, but not what was so funny."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.recipe_card) K.bag.ITEMS.recipe_card = { ic: "🥘", n: ["가양 찌개 비법 카드", "A Gayang stew recipe card"], price: 0, buff: 10, d: ["가양동 찌개 대결 뒤 두 대장이 바꿔 쓴 비법 카드 사본. 들고 있으면 10분 동안 XP +10%.", "A copy of the recipe cards the two captains swapped after the Gayang stew battle. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("ste:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("stewbattle:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🥘 가양동 주민센터 게시판에 \"가을 잔치 찌개 대결\" 공고가 붙었다.", "🥘 A \"Autumn Festival Stew Battle\" notice goes up on the Gayang community center board."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "stewbattle"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("recipe_card", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("가양동 찌개 대결", "The Gayang stew battle"));
      if (good) K.life?.add?.("social", 8);
      K.emit("stewBattle", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🥘", color: "#fca5a5", t: L("가양동 찌개 대결", "The Gayang stew battle"), m: L(`${S.step + 1}/${N}장, 가양동 주민센터 앞마당`, `Chapter ${S.step + 1}/${N}, Gayang community center front yard`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "stewbattle"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🥘 가양동 찌개 대결", "🥘 The Gayang stew battle"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("가양동 주민센터 게시판에 비법 카드 두 장이 나란히 붙어 있다. \"김치는 삼 년\", \"멸치 육수 한 시간\".", "Two recipe cards hang side by side on the Gayang community center board: \"Three-year kimchi\" and \"One-hour anchovy broth.\""))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 용전, 가양에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Yongjeon or Gayang and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orst:" + S.step + a) - mix("orst:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "stewbattle-done";
            p.append(el("p", null, res.gift ? L("도훈이 비법 카드 사본을 건넨다. \"도우미님 몫이에요. 정임 대장님이 꼭 챙기래요.\"", "Dohun hands you a copy of the recipe cards. \"This one's yours, helper. Captain Jeongim insisted.\"") : L("정임이 국자를 흔든다. \"내년엔 설욕전이야!\"", "Jeongim waves a ladle. \"Next year's the rematch!\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.stewBattle = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
