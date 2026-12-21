/* campus-quiethour.js: 🔇 화요일 조용한 한 시간. 노은 농수산물시장에서 자폐가 있는 여덟 살 기찬이 확성기와 종소리에 귀를 막고 주저앉자 사람들이 쳐다본다. 기찬 엄마, 시장 상인회장 갑순(모두 지어낸 인물)과 주인공이 시장에 소리를 줄인 한 시간을 만드는 시내 이야기 다섯 장.
   - 버스로 노은(noeun)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 종소리, 2장 기찬이 좋아하는 것, 3장 소리 지도, 4장 첫 화요일, 5장 사과 줄. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 quiet_card(기찬의 그림 순서표, 버프).
   이벤트 quietHour {step, good, done, warm}
   API: KRPG.quietHour = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.quiethour.v1"  끄기 ?quiethour=0, 시험 ?quiethourany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]quiethour=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.quiethour.v1", ANY = /[?&]quiethourany=1\b/.test(location.search), PLACE = "noeun";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["노은 농수산물시장, 오전 열 시. 확성기에서 \"사과 한 상자 만 원!\" 경매 종이 땡땡 울린다. 과일 좌판 앞에서 여덟 살 기찬이 두 귀를 막고 바닥에 주저앉아 몸을 흔든다. 사람들이 쳐다본다. 기찬 엄마가 아이를 감싸 안고 고개를 숙인다. \"죄송해요, 죄송해요.\"", "Noeun wholesale market, 10 a.m. A loudspeaker blares \"A box of apples, ten thousand won!\" The auction bell clangs. In front of a fruit stall, eight-year-old Gichan covers both ears, sinks to the ground and rocks. People stare. Gichan's mom wraps the child up and bows their head. \"Sorry, so sorry.\""],
      [[["사람들 시선을 가리듯 옆에 서서, 엄마에게 조용한 곳이 필요한지 묻는다", "Stand beside them to block the stares, and ask Mom if they need a quiet spot"], 1, ["엄마가 고개를 끄덕인다. 시장 뒤편 냉장 창고 앞 그늘. 소리가 멀어지자 기찬이 귀에서 손을 뗀다. 엄마가 말한다. \"자폐가 있어요. 큰 소리가 아프대요. 근데 과일은 정말 좋아해요. 그래서 오는 건데.\"", "Mom nods. The shade by the cold storage behind the market. As the noise fades, Gichan lowers their hands from their ears. Mom says, \"Gichan is autistic. Loud sounds hurt. But Gichan loves fruit. That's why we come.\""]],
       [["상인회 사무실에 가서 확성기 소리를 잠깐 줄여 줄 수 있는지 여쭤본다", "Go to the merchants' association office and ask if the loudspeaker can be turned down for a bit"], 1, ["갑순 회장이 눈을 크게 뜬다. \"그런 애가 있는 줄 몰랐네.\" 볼륨을 반으로 줄인다. 시장이 조금 조용해진다. 좌판 앞에서 기찬이 천천히 일어난다. 갑순 회장이 창밖을 내다본다. \"저 애가 매주 오는 그 애구나.\"", "Association head Gapsun's eyes widen. \"I didn't know there was a kid like that.\" The volume goes down by half. The market quiets a little. By the stall, Gichan slowly stands. Gapsun looks out the window. \"That's the kid who comes every week.\""]],
       [["시장은 원래 시끄러우니 덜 붐비는 마트로 가 보시라고 한다", "Say markets are just loud, so try a less crowded supermarket"], 0, ["엄마가 고개를 숙인다. \"마트도 똑같아요. 어디든.\" 엄마가 기찬 손을 잡고 시장을 나간다. 다음 주부터 그 둘은 시장에 오지 않는다.", "Mom looks down. \"Supermarkets are the same. Everywhere is.\" Mom takes Gichan's hand and leaves. From the next week, the two don't come to the market."]]]],
    [["다음 주 냉장 창고 앞 그늘. 기찬 엄마가 말한다. \"기찬이가 과일 이름을 백 개 넘게 알아요. 가격도요.\" 기찬이 사과 상자 앞에 쪼그려 앉아 사과를 크기대로 줄 세운다. 한 줄이 놀랍도록 반듯하다.", "The next week, in the shade by the cold storage. Gichan's mom says, \"Gichan knows over a hundred fruit names. Prices too.\" Gichan squats by an apple crate, lining apples up by size. The row is remarkably straight."],
      [[["기찬에게 직접, 시장에서 제일 좋아하는 곳과 제일 싫은 소리를 그림으로 그려 달라고 한다", "Ask Gichan directly to draw their favorite spot in the market and the sound they hate most"], 1, ["기찬이 크레용을 쥔다. 좋아하는 곳: 사과 좌판, 빨강 초록 노랑 줄. 싫은 소리: 확성기 그림 위에 크게 가위표, 종 그림에 가위표 두 개. 엄마가 놀란다. \"이렇게 정확하게 말해 준 건 처음이에요.\"", "Gichan grabs crayons. Favorite: the apple stall, rows of red, green, yellow. Hated sounds: a loudspeaker with a big X, a bell with two X's. Mom is amazed. \"Gichan's never told me this clearly before.\""]],
       [["사과 좌판 할머니께 기찬이 사과 줄 세우기를 거들게 해 줄 수 있는지 여쭤본다", "Ask the grandma at the apple stall if Gichan could help line up the apples"], 1, ["사과 좌판 봉례 할머니가 상자를 내준다. 기찬이 사과를 크기와 색으로 줄 세운다. 손님이 멈춰 선다. \"와, 이 집 사과는 줄도 예쁘네.\" 봉례 할머니가 웃는다. \"우리 새 직원이야.\" 기찬이 귀를 막지 않는다.", "Grandma Bongnye at the apple stall hands over a crate. Gichan lines up apples by size and color. A customer stops. \"Wow, even the lines are pretty here.\" Bongnye laughs. \"Our new staff.\" Gichan doesn't cover their ears."]],
       [["기찬이 시장에 익숙해지도록 시끄러운 시간에 자주 데려와야 한다고 한다", "Say Gichan needs to come often during noisy hours to get used to it"], 0, ["엄마가 망설이다 시끄러운 토요일 오후에 온다. 기찬이 십 분 만에 비명을 지른다. 그날 밤 엄마에게 문자. '기찬이가 시장 이름만 들어도 울어요.'", "Mom hesitates, then comes on a noisy Saturday afternoon. Within ten minutes Gichan screams. That night a text from Mom: \"Gichan cries just hearing the word 'market.'\""]]]],
    [["갑순 회장이 상인회 회의를 연다. \"화요일 아침 한 시간만 조용히 해 보자는데.\" 상인들이 웅성거린다. \"확성기 끄면 장사 안 돼.\" \"어디가 시끄러운지도 모르잖아.\"", "Gapsun calls a merchants' meeting. \"There's a suggestion to keep one Tuesday morning hour quiet.\" Murmurs. \"Turn off the speakers and we won't sell.\" \"We don't even know where it's loud.\""],
      [[["기찬이 그린 그림을 회의에 가져가 보여 주고, 화요일 열 시부터 한 시간만 시험해 보자고 한다", "Suggest bringing Gichan's drawing to the meeting and trying just one hour, Tuesdays from ten"], 1, ["그림이 회의 탁자 위에 놓인다. 확성기에 가위표. 사과 줄. 상인 하나가 말한다. \"애가 이걸 그렸어?\" 다른 상인이 고개를 끄덕인다. \"한 시간이면 해 보지.\" 갑순 회장이 칠판에 적는다. '화요일 10~11시, 조용한 시장.'", "The drawing goes on the meeting table: an X over the loudspeaker, rows of apples. A merchant says, \"A kid drew this?\" Another nods. \"One hour, we can try.\" Gapsun writes on the board: \"Tuesdays 10 to 11, quiet market.\""]],
       ["friend", 1, ["친구가 학교 기계공학과 둘을 데려온다. 둘은 소음계를 들고 시장을 돌며 소리 지도를 그린다. 경매장 종 앞 구십오, 확성기 아래 구십, 사과 좌판 육십. 지도에 빨강, 노랑, 초록. 상인들이 지도를 들여다본다. \"우리 가게가 빨강이야?\" 확성기 셋이 방향을 돌린다.", "Your friend brings two mechanical engineering students from campus. They walk the market with a sound meter and draw a noise map: 95 at the auction bell, 90 under the loudspeaker, 60 at the apple stall. Red, yellow, green. Merchants crowd around. \"My shop's red?\" Three loudspeakers get turned to face away."]],
       [["조용한 시간 없이, 기찬에게 귀마개만 꼭 끼우게 하면 된다고 한다", "Say skip the quiet hour, just make Gichan always wear earplugs"], 0, ["기찬이 귀마개를 빼서 던진다. 귀 속이 간지럽고 답답하다. 엄마가 다시 끼우려 하자 기찬이 운다. 상인회 회의는 '해결됨'으로 끝난다.", "Gichan pulls the earplugs out and throws them. They itch and feel stuffy. When Mom tries again, Gichan cries. The meeting closes the matter as \"solved.\""]]]],
    [["첫 화요일 열 시. 확성기가 꺼지고 경매 종 대신 손 깃발. 시장이 낯설게 조용하다. 기찬과 엄마가 들어온다. 그런데 바닥 짐수레 바퀴 소리가 덜덜, 냉장 창고 문이 쾅. 기찬이 멈칫한다.", "The first Tuesday, ten o'clock. The loudspeakers are off; hand flags replace the auction bell. The market is strangely quiet. Gichan and Mom walk in. But a cart rattles over the floor, a cold storage door slams. Gichan freezes."],
      [[["시장 입구에 귀마개, 헤드폰 바구니를 두고, 기찬이 원할 때 고르게 하자고 한다", "Suggest a basket of earplugs and headphones at the entrance, for Gichan to choose from whenever they want"], 1, ["바구니 안에 헤드폰 셋, 귀마개 열. 기찬이 파란 헤드폰을 고른다. 엄마가 놀란다. \"집에선 절대 안 쓰던 건데.\" 기찬이 스스로 골라서다. 바구니 옆에 다른 아이 하나가 와서 노란 헤드폰을 쓴다.", "Three headphones, ten pairs of earplugs in the basket. Gichan picks blue headphones. Mom is surprised. \"Gichan never wears these at home.\" This time Gichan chose. Another kid comes over and puts on the yellow pair."]],
       [["기찬과 시장 도는 순서를 그림 카드로 만들어, 다음에 뭐가 나올지 미리 알게 하자고 한다", "Suggest making picture cards of the route through the market, so Gichan knows what's coming next"], 1, ["카드 다섯 장. 입구, 사과 좌판, 귤 좌판, 냉장 창고 앞 그늘, 계산. 기찬이 한 장씩 넘기며 걷는다. 냉장 창고 앞에서 카드를 보고 미리 귀를 살짝 막는다. 문이 쾅. 기찬이 웃는다. 알고 있었으니까.", "Five cards: entrance, apple stall, tangerine stall, shade by the cold storage, checkout. Gichan flips one at a time while walking. At the cold storage, Gichan checks the card and covers their ears ahead of time. The door slams. Gichan smiles; they knew it was coming."]],
       [["조용한 시간이니 다른 손님들에게도 말을 하지 말라고 안내하자고 한다", "Suggest telling other customers not to talk at all during quiet hour"], 0, ["'대화 금지' 종이가 붙는다. 손님들이 눈치를 본다. 상인들도 말을 못 해 손짓만 한다. 손님이 반으로 준다. 상인 하나가 투덜댄다. \"이러려고 한 거야?\"", "A \"No talking\" sign goes up. Customers tiptoe around. Merchants can only gesture. Customers drop by half. A merchant grumbles, \"Is this what we signed up for?\""]]]],
    [["석 달 뒤 화요일 열 시. 조용한 시간에 오는 가족이 아홉이다. 감각이 예민한 아이들, 보청기 낀 어르신, 아기 업은 부모. 갑순 회장이 말한다. \"화요일 매출이 안 떨어졌어. 오히려 조금 올랐네.\" 기찬은 오늘도 사과 좌판에 있다.", "Three months later, Tuesday at ten. Nine families come in quiet hour now: kids with sensitive senses, an elder with a hearing aid, parents carrying babies. Gapsun says, \"Tuesday sales didn't drop. They're up a bit, actually.\" Gichan is at the apple stall again today."],
      [[["봉례 할머니가 기찬에게 화요일 사과 줄 세우기를 정식으로 맡기고, 좌판에 기찬 이름표를 달게 한다", "Have Grandma Bongnye officially put Gichan in charge of Tuesday apple lines, with a name tag at the stall"], 1, ["좌판 모서리에 작은 판. '사과 줄: 기찬.' 기찬이 판을 손으로 쓸어 본다. 손님이 묻는다. \"이 줄 누가 세웠어요?\" 봉례 할머니가 기찬을 가리킨다. 기찬이 고개를 숙인 채 말한다. \"부사. 큰 거. 삼천 원.\" 처음 들은 기찬의 손님맞이 말이다.", "A small sign on the stall corner: \"Apple lines: Gichan.\" Gichan runs a hand over it. A customer asks, \"Who lined these up?\" Bongnye points at Gichan. Head down, Gichan says, \"Fuji. Big one. Three thousand won.\" The first customer greeting anyone has heard from Gichan."]],
       [["기찬 엄마와 갑순 회장이 조용한 시간 하는 법을 한 장으로 적어 노은 도서관과 다른 시장에 나누게 한다", "Have Gichan's mom and Gapsun write up how to run a quiet hour on one page, for the Noeun library and other markets"], 1, ["'1. 아이에게 직접 묻기. 2. 소리 지도. 3. 한 시간만 시험. 4. 헤드폰 바구니. 5. 그림 순서 카드.' 한 달 뒤 노은 도서관이 목요일 저녁 '조용한 열람실'을 연다. 첫 손님 중에 파란 헤드폰을 쓴 기찬이 있다.", "\"1. Ask the child directly. 2. Noise map. 3. Try one hour. 4. Headphone basket. 5. Picture route cards.\" A month later the Noeun library opens a \"quiet reading room\" on Thursday evenings. Among the first visitors: Gichan, in blue headphones."]],
       [["손님이 늘었으니 조용한 시간을 없애고 원래대로 확성기를 켜자고 한다", "Say customers are up, so drop quiet hour and turn the loudspeakers back on"], 0, ["확성기가 다시 켜진다. 기찬은 입구에서 멈춘다. 엄마가 기찬 손을 잡고 돌아선다. 봉례 할머니 좌판 사과 줄이 다시 삐뚤삐뚤하다.", "The loudspeakers come back on. Gichan stops at the entrance. Mom takes Gichan's hand and turns away. The apple rows at Bongnye's stall are crooked again."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.quiet_card) K.bag.ITEMS.quiet_card = { ic: "🔇", n: ["기찬의 그림 순서표", "Gichan's picture route cards"], price: 0, buff: 10, d: ["기찬이 크레용으로 그린 시장 순서 카드 다섯 장. 입구, 사과, 귤, 그늘, 계산. 들고 있으면 10분 동안 XP +10%.", "Five market route cards Gichan drew in crayon: entrance, apples, tangerines, shade, checkout. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("qui:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("quiethour:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🔇 노은 농수산물시장, 확성기와 경매 종소리에 여덟 살 기찬이 귀를 막고 주저앉는다.", "🔇 At the Noeun wholesale market, eight-year-old Gichan covers their ears and sinks to the ground at the loudspeaker and auction bell."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "quiethour"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("quiet_card", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("화요일 조용한 한 시간", "The Quiet Hour on Tuesdays"));
      if (good) K.life?.add?.("social", 8);
      K.emit("quietHour", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🔇", color: "#c4b5fd", t: L("화요일 조용한 한 시간", "The Quiet Hour on Tuesdays"), m: L(`${S.step + 1}/${N}장, 노은 농수산물시장`, `Chapter ${S.step + 1}/${N}, The Noeun wholesale market`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "quiethour"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🔇 화요일 조용한 한 시간", "🔇 The Quiet Hour on Tuesdays"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("노은 농수산물시장 입구에 \"화요일 10~11시 조용한 시장\" 판과 헤드폰 바구니. 사과 좌판 모서리엔 \"사과 줄: 기찬\".", "A \"Tuesdays 10 to 11, quiet market\" sign and a headphone basket at the Noeun market entrance. On the apple stall corner: \"Apple lines: Gichan.\""))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 노은에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Noeun and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orqu:" + S.step + a) - mix("orqu:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "quiethour-done";
            p.append(el("p", null, res.gift ? L("기찬 엄마가 그림 카드 한 벌을 건넨다. \"기찬이가 하나 더 그렸어요. 드리고 싶대요.\"", "Gichan's mom hands you a set of picture cards. \"Gichan drew an extra set. Wanted you to have it.\"") : L("봉례 할머니가 사과 하나를 건넨다. \"기찬이가 세운 줄에서 제일 큰 거야.\"", "Grandma Bongnye hands you an apple. \"The biggest one from Gichan's line.\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.quietHour = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
