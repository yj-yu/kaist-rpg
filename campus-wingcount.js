/* campus-wingcount.js: 🦋 신성동 나비 세기. 신성동 뒷산 공원에서 열 해째 혼자 나비를 세어 온 은퇴 곤충학자 봉길 박사님(일흔둘)과 초등 4학년 루아(모두 지어낸 인물)를 따라, 같은 길을 같은 시간에 걸으며 나비를 세는 시민 과학 이야기 다섯 장.
   - 버스로 도룡, 신성(doryong-sinseong)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 그물 대신 수첩, 2장 노란 나비 둘, 3장 예초기, 4장 비 오는 토요일, 5장 가을 그래프. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 wing_card(나비 날개 비교 카드, 버프).
   이벤트 wingCount {step, good, done, warm}
   API: KRPG.wingCount = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.wingcount.v1"  끄기 ?wingcount=0, 시험 ?wingcountany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]wingcount=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.wingcount.v1", ANY = /[?&]wingcountany=1\b/.test(location.search), PLACE = "doryong-sinseong";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["신성동 뒷산 공원 입구 게시판. '시민 나비 조사, 토요일 오전 열 시. 준비물: 눈, 수첩.' 그 앞에 챙 넓은 모자를 쓴 봉길 박사님이 혼자 서 있다. \"열 해째 혼자 세는 중이야.\" 곤충 채집 그물을 든 아이 하나가 다가온다. 초등 4학년 루아다. \"나비 잡으러 왔어요!\"", "The bulletin board at the entrance to the hill park behind Sinseong-dong: \"Citizen Butterfly Survey, Saturdays 10 a.m. Bring: eyes, a notebook.\" In front of it stands Dr. Bonggil in a wide-brimmed hat, alone. \"Tenth year counting by myself.\" A kid carrying a bug net walks up. It's Rua, a fourth-grader. \"I came to catch butterflies!\""],
      [[["박사님께 같은 길을 같은 걸음으로 걸으며 세는 법을 배운다", "Learn from Dr. Bonggil how to count by walking the same route at the same pace"], 1, ["박사님이 땅에 막대로 선을 긋는다. \"이 길 오백 걸음. 앞으로 오 미터, 양옆 이 미터 반. 그 상자 안에 들어온 것만 센다.\" 루아가 그물을 내려놓고 수첩을 편다. \"잡는 것보다 어렵네요.\" 첫날 수첩에 열한 마리.", "Dr. Bonggil draws a line in the dirt with a stick. \"This path, five hundred steps. Five meters ahead, two and a half on each side. Only count what enters that box.\" Rua puts down the net and opens a notebook. \"Harder than catching them.\" Eleven butterflies in the notebook on day one."]],
       [["공원 놀이터 아이들에게 '나비 세는 탐험대' 수첩을 나눠 준다", "Hand out \"butterfly expedition\" notebooks to the kids at the park playground"], 1, ["아이들 여섯이 루아 뒤로 줄을 선다. 박사님이 모자를 고쳐 쓴다. \"이렇게 많이 온 건 처음이네.\" 아이들이 나비를 볼 때마다 속삭인다. \"하나! 저기 둘!\" 열 해 만에 수첩이 일곱 권이 된다.", "Six kids line up behind Rua. Dr. Bonggil adjusts the hat. \"First time this many have come.\" Every time the kids spot one, they whisper, \"One! Two, over there!\" After ten years, there are seven notebooks."]],
       [["잡아서 표본으로 만들면 정확하지 않냐고 한다", "Ask if catching them for specimens wouldn't be more accurate"], 0, ["박사님이 고개를 젓는다. \"해마다 세는 건 살아 있는 걸 보려는 거야.\" 루아가 그물을 슬쩍 등 뒤로 숨긴다. 그날 수첩은 비어 있다.", "Dr. Bonggil shakes their head. \"We count every year to see the living ones.\" Rua quietly hides the net behind their back. The notebook stays empty that day."]]]],
    [["둘째 토요일. 루아 수첩에 '노란 나비 9'가 적혀 있다. 박사님이 들여다보더니 웃는다. \"노란 나비가 두 종이야. 노랑나비하고 남방노랑나비. 멀리서 보면 똑같지.\" 루아가 입을 삐죽 내민다.", "Second Saturday. Rua's notebook says \"yellow butterfly: 9.\" Dr. Bonggil looks and smiles. \"There are two yellow ones. The Eastern Pale Clouded Yellow and the Common Grass Yellow. From a distance they look the same.\" Rua pouts."],
      [[["휴대폰으로 날개를 찍어 두 종을 나란히 놓은 비교 카드를 만든다", "Photograph the wings and make a side-by-side comparison card of the two species"], 1, ["노랑나비는 날개 가장자리가 까맣고 앞날개에 점 하나. 남방노랑나비는 앞날개 끝만 까맣다. 루아가 카드를 목에 건다. 다음 토요일, 루아 수첩. '노랑나비 4, 남방노랑나비 5.' 박사님이 엄지를 든다.", "The Eastern Pale Clouded Yellow has dark wing edges and one dot on the forewing. The Common Grass Yellow is dark only at the forewing tips. Rua hangs the card around their neck. Next Saturday, Rua's notebook: \"Pale Clouded 4, Grass Yellow 5.\" Dr. Bonggil gives a thumbs-up."]],
       [["박사님께 날개 그림을 그려 달라고 부탁해 아이들과 따라 그린다", "Ask Dr. Bonggil to draw the wings, then sketch them along with the kids"], 1, ["박사님 연필이 종이 위를 천천히 움직인다. 아이들이 따라 그리다 하나가 소리친다. \"점 있는 게 노랑나비!\" 그림 열두 장이 게시판에 붙는다. 박사님이 중얼거린다. \"열 해 그린 그림을 처음 남한테 보여 주네.\"", "Dr. Bonggil's pencil moves slowly over the paper. The kids copy, and one shouts, \"The one with the dot is the Pale Clouded!\" Twelve drawings go up on the board. Dr. Bonggil murmurs, \"First time in ten years I've shown my drawings to anyone.\""]],
       [["'노란 나비'로 묶어 적어도 된다고 한다", "Say it's fine to lump them together as \"yellow butterflies\""], 0, ["박사님이 수첩을 덮는다. \"그럼 어느 쪽이 줄었는지 영영 몰라.\" 루아가 연필로 '노란 나비'를 지우다 만다.", "Dr. Bonggil closes the notebook. \"Then we'll never know which one is declining.\" Rua starts erasing \"yellow butterfly,\" then stops."]]]],
    [["칠월 아침, 공원에 예초기 소리. 조사 길 옆 엉겅퀴, 개망초 꽃밭이 반쯤 잘려 나갔다. 박사님이 잘린 꽃대 앞에 쪼그려 앉는다. \"나비 밥상이 여기였는데.\" 루아가 예초기 쪽을 노려본다.", "A July morning, the buzz of a weed trimmer in the park. Half the thistle and fleabane patch beside the survey path has been cut down. Dr. Bonggil crouches by the stumps. \"This was the butterflies' dinner table.\" Rua glares toward the trimmer."],
      [[["공원 관리소에 가서 조사 길 옆 한 귀퉁이는 가을까지 남겨 달라고 부탁한다", "Go to the park office and ask them to leave one corner by the survey path uncut until autumn"], 1, ["관리소 주무관이 열 해 치 수첩을 넘겨 본다. \"이걸 혼자 세셨어요?\" 조사 길 옆 열 걸음 구간에 말뚝과 줄이 쳐진다. '나비 밥상, 가을까지 베지 않아요.' 다음 토요일, 그 구간에서만 나비 열넷.", "The park office staffer flips through ten years of notebooks. \"You counted all this yourself?\" Stakes and rope go up around a ten-step stretch by the path. \"Butterfly table: no mowing until autumn.\" Next Saturday, fourteen butterflies in that stretch alone."]],
       ["friend", 1, ["친구가 학교 생물 동아리를 데려와 '나비 길' 작은 표지판 다섯 개를 만든다. 표지판마다 그 자리에서 본 나비 그림. 예초 작업자가 표지판 앞에서 예초기를 멈추고 길을 돌아간다. 루아가 표지판을 쓰다듬는다.", "Your friend brings the campus biology club, and they make five small \"Butterfly Path\" signs, each showing a butterfly seen at that spot. A trimmer operator stops at a sign and goes around. Rua pats the sign."]],
       [["공원 관리니까 어쩔 수 없다고 한다", "Say it's park maintenance, so nothing can be done"], 0, ["다음 토요일, 조사 길 옆이 말끔하다. 수첩에 나비 셋. 박사님이 모자를 벗어 부채질만 한다.", "Next Saturday, the path's edges are neatly trimmed. Three butterflies in the notebook. Dr. Bonggil takes off the hat and just fans themself."]]]],
    [["팔월 토요일, 아침부터 비. 조사는 해가 나고 바람이 약한 날만 한다. 루아가 우산을 쓰고 공원 입구에서 운다. \"이번 주 칸이 비잖아요.\" 지난주 수첩엔 나비 스물셋.", "A Saturday in August, raining since morning. Surveys only happen on sunny, calm days. Rua stands at the park entrance under an umbrella, crying. \"This week's box will be empty.\" Last week's notebook says twenty-three butterflies."],
      [[["비가 그치는 오후까지 기다렸다가 조건이 맞으면 세고, 안 되면 '비, 조사 못 함'이라고 적는다", "Wait for the rain to stop in the afternoon and count if conditions fit; if not, write \"rain, no survey\""], 1, ["세 시, 구름이 걷히고 해가 난다. 바람도 잔잔하다. 젖은 꽃잎 위에 네발나비 한 마리. 루아가 숨을 죽이고 적는다. 박사님이 말한다. \"빈칸이었어도 '비'라고 적었으면 충분했어. 거짓 숫자보다 백 배 나아.\"", "At three the clouds part and the sun comes out. The wind is calm. An Asian Comma sits on a wet petal. Rua holds their breath and writes it down. Dr. Bonggil says, \"Even if it stayed blank, writing 'rain' would've been enough. A hundred times better than a fake number.\""]],
       [["루아와 박사님 댁에 가서 열 해 수첩에 비 온 날이 몇 번이었는지 세어 본다", "Go to Dr. Bonggil's home with Rua and count how many rainy days are in the ten years of notebooks"], 1, ["열 해 수첩을 펼치니 '비'라고 적힌 칸이 마흔한 개. 루아가 놀란다. \"박사님도 많이 비었네요.\" 박사님이 웃는다. \"빈칸도 기록이야. 그해 여름이 얼마나 젖었는지 알려 주거든.\" 루아가 이번 주 칸에 또박또박 '비'라고 쓴다.", "Open ten years of notebooks and there are forty-one boxes marked \"rain.\" Rua is surprised. \"You had lots of empty ones too.\" Dr. Bonggil laughs. \"Blanks are records too. They tell you how wet that summer was.\" Rua writes \"rain\" neatly in this week's box."]],
       [["지난주 숫자를 그대로 옮겨 적자고 한다", "Suggest copying last week's number"], 0, ["박사님 얼굴이 굳는다. \"그건 나비가 아니라 우리가 만든 숫자야.\" 루아가 수첩을 꼭 쥐고 아무것도 적지 않는다.", "Dr. Bonggil's face hardens. \"That's not a butterfly, that's a number we made up.\" Rua clutches the notebook and writes nothing."]]]],
    [["시월 마지막 토요일, 올해 조사 끝. 박사님 거실 바닥에 수첩 일곱 권이 펼쳐져 있다. 호랑나비는 지난해보다 줄고, 남방노랑나비는 처음으로 노랑나비보다 많다. \"따뜻해지면 남쪽 나비가 올라와.\" 루아가 묻는다. \"이거 우리만 알아요?\"", "The last Saturday of October, the end of this year's survey. Seven notebooks lie open on Dr. Bonggil's living room floor. Swallowtails are down from last year, and for the first time the Common Grass Yellow outnumbers the Pale Clouded. \"As it warms, the southern ones move north.\" Rua asks, \"Are we the only ones who know this?\""],
      [[["아이들과 결과를 큰 종이 그래프로 그려 공원 게시판에 붙인다", "Draw the results as a big paper graph with the kids and post it on the park board"], 1, ["막대 그래프 다섯 줄. 남방노랑나비 막대에 루아가 빨간 화살표를 그린다. '처음으로 1등!' 산책하던 어르신들이 게시판 앞에 멈춘다. \"이 공원에 나비가 이렇게 많았어?\"", "Five rows of bar graph. Rua draws a red arrow on the Common Grass Yellow bar: \"First place for the first time!\" Elders out walking stop at the board. \"There were this many butterflies in this park?\""]],
       [["열 해 수첩과 올해 일곱 권을 나비 조사 모임에 정식으로 보내고, 내년 조사장은 루아가 맡자고 한다", "Send the ten years of notebooks and this year's seven to a butterfly survey network, and make Rua next year's survey leader"], 1, ["박사님이 수첩을 상자에 담으며 말한다. \"열 해 혼자 센 게 이제 남의 그래프에도 들어가는구나.\" 루아가 모자를 빌려 쓴다. 크다. \"내년엔 제가 오백 걸음 그을게요.\"", "Dr. Bonggil packs the notebooks into a box. \"Ten years of counting alone, and now it goes into someone else's graph.\" Rua borrows the hat. It's big. \"Next year I'll draw the five hundred steps.\""]],
       [["수첩을 박사님께 돌려드리고 끝낸다", "Hand the notebooks back to Dr. Bonggil and call it done"], 0, ["박사님이 수첩을 책장 맨 아래 칸에 꽂는다. 열 해 치 옆에 일곱 권. 다음 해 봄, 게시판엔 또 '준비물: 눈, 수첩'만 붙는다.", "Dr. Bonggil slots the notebooks onto the bottom shelf, next to ten years' worth. Next spring, the board again says only \"Bring: eyes, a notebook.\""]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.wing_card) K.bag.ITEMS.wing_card = { ic: "🦋", n: ["나비 날개 비교 카드", "A wing comparison card"], price: 0, buff: 10, d: ["신성동 나비 세기에서 만든 노랑나비, 남방노랑나비 날개 비교 카드. 루아가 목에 걸던 것과 같은 것. 들고 있으면 10분 동안 XP +10%.", "The Pale Clouded Yellow and Common Grass Yellow wing comparison card from the Sinseong butterfly count, like the one Rua wore. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("win:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("wingcount:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🦋 신성동 뒷산 공원 게시판에 \"시민 나비 조사\" 안내가 붙었다.", "🦋 A \"Citizen Butterfly Survey\" notice goes up at the Sinseong-dong hill park."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "wingcount"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("wing_card", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("신성동 나비 세기", "The Sinseong butterfly count"));
      if (good) K.life?.add?.("social", 8);
      K.emit("wingCount", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🦋", color: "#fef08a", t: L("신성동 나비 세기", "The Sinseong butterfly count"), m: L(`${S.step + 1}/${N}장, 신성동 뒷산 공원`, `Chapter ${S.step + 1}/${N}, Sinseong-dong hill park`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "wingcount"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🦋 신성동 나비 세기", "🦋 The Sinseong butterfly count"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("신성동 뒷산 공원 조사 길 옆 말뚝 안에 엉겅퀴가 키를 넘는다.", "Inside the stakes by the Sinseong survey path, the thistles grow taller than you."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 도룡, 신성에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Doryong or Sinseong and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orwi:" + S.step + a) - mix("orwi:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "wingcount-done";
            p.append(el("p", null, res.gift ? L("루아가 날개 비교 카드 하나를 건넨다. \"박사님이 하나 더 만들어 줬어요. 이건 도우미 거.\"", "Rua hands you a wing comparison card. \"Dr. Bonggil made an extra. This one's the helper's.\"") : L("봉길 박사님이 모자를 들어 보인다. \"내년 봄, 토요일 열 시!\"", "Dr. Bonggil tips the hat. \"Next spring, Saturday at ten!\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.wingCount = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
