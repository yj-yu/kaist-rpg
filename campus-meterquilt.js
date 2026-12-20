/* campus-meterquilt.js: 🛌 선화동 계량기 이불. 한파 예보가 뜬 겨울, 선화동 비탈 골목 오래된 집 열두 채의 땅속 수도 계량기가 얼지 않게 통장 막순 어르신(여든하나)과 골목 끝 집 고3 은결(모두 지어낸 인물)이 헌 이불을 들고 나서고, 주인공이 손을 보태는 시내 이야기 다섯 장.
   - 버스로 대흥, 은행, 선화(daeheung-eunhaeng-seonhwa)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 골목 지도, 2장 모자란 이불, 3장 물 틀어 두기, 4장 언 수도, 5장 봄 수첩. 2장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 meter_map(선화동 계량기 지도, 버프).
   이벤트 meterQuilt {step, good, done, warm}
   API: KRPG.meterQuilt = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.meterquilt.v1"  끄기 ?meterquilt=0, 시험 ?meterquiltany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]meterquilt=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.meterquilt.v1", ANY = /[?&]meterquiltany=1\b/.test(location.search), PLACE = "daeheung-eunhaeng-seonhwa";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["선화동 비탈 골목, 저녁 뉴스가 '내일부터 영하 12도'라고 말한다. 통장 막순 어르신(여든하나)이 쇠꼬챙이로 대문 앞 맨홀 같은 뚜껑을 들어 올린다. 땅속에 수도 계량기가 있다. \"이 골목 집 열두 채가 다 이래. 작년엔 셋이 얼어 터졌어.\" 골목 끝 집 고3 은결이 휴대폰 손전등을 비춘다.", "A sloped alley in Seonhwa-dong. The evening news says \"minus twelve degrees from tomorrow.\" Neighborhood leader Maksun, eighty-one, pries up a manhole-like lid by a gate with an iron hook. The water meter sits underground. \"All twelve houses in this alley are like this. Three froze and burst last year.\" Eungyeol, a high school senior from the house at the end of the alley, shines a phone flashlight."],
      [[["은결과 집마다 뚜껑을 열어 보고, 비어 있거나 물이 찬 함을 골목 지도에 표시한다", "Open each lid with Eungyeol and mark the empty or flooded boxes on an alley map"], 1, ["열두 집을 돈다. 다섯 집은 함 속이 텅 비었고, 두 집은 빗물이 고여 살얼음이 끼었다. 은결이 공책에 골목을 그리고 빨간 동그라미를 친다. 막순 어르신이 지도를 들여다본다. \"그래, 이렇게 보니 어디부터 할지 알겠네.\"", "You go around all twelve houses. Five boxes are completely empty, two have rainwater pooled with a skin of ice. Eungyeol sketches the alley in a notebook and circles the bad ones in red. Maksun studies the map. \"Right. Now I can see where to start.\""]],
       [["혼자 사는 어르신 집부터 문을 두드려 사정을 여쭌다", "Start by knocking on the doors of elders who live alone"], 1, ["세 번째 대문에서 금례 어르신이 나온다. \"계량기? 그게 어디 붙어 있는지도 몰라. 먼저 간 사람이 다 했지.\" 은결이 뚜껑 위치를 대문 안쪽에 분필로 적어 둔다. 금례 어르신이 몇 번이나 고개를 끄덕인다.", "At the third gate, Geumrye comes out. \"The meter? I don't even know where it is. My late partner handled all that.\" Eungyeol chalks the lid's location inside the gate. Geumrye nods again and again."]],
       [["구청이 알아서 하지 않느냐고 한다", "Ask whether the district office handles this"], 0, ["막순 어르신이 뚜껑을 쾅 닫는다. \"구청은 문자만 보내. 땅 밑은 우리가 봐야지.\" 은결이 머쓱하게 손전등을 끈다.", "Maksun slams the lid shut. \"The district office just sends texts. What's under the ground is ours to watch.\" Eungyeol awkwardly switches off the flashlight."]]]],
    [["계량기 함마다 헌 이불이나 솜을 채워야 한다. 막순 어르신 장롱에서 나온 건 이불 두 채. 은결이 세어 본다. \"함 열두 개에 최소 여섯 채는 있어야 해요.\" 해는 지고 바람이 거세진다.", "Every meter box needs old blankets or cotton batting stuffed in. Maksun's wardrobe yields two blankets. Eungyeol counts. \"Twelve boxes. We need at least six.\" The sun goes down and the wind picks up."],
      [[["은행동 이불 가게에 가서 팔다 남은 자투리 솜을 얻어 온다", "Go to a bedding shop in Eunhaeng-dong and ask for leftover cotton scraps"], 1, ["이불 가게 사장님이 창고에서 비닐 두 자루를 꺼낸다. \"솜 틀다 남은 거야. 어차피 버리는 거.\" 은결이 자루를 끌며 웃는다. \"이거면 열두 집 다 돼요.\"", "The bedding shop owner pulls two plastic sacks from the storeroom. \"Leftovers from fluffing cotton. I'd throw them out anyway.\" Eungyeol drags the sacks, grinning. \"This covers all twelve houses.\""]],
       ["friend", 1, ["친구가 기숙사 단톡방에 글을 올린다. '졸업생이 두고 간 이불 있으면 선화동으로.' 저녁 버스에서 대학생 넷이 이불을 한 아름씩 안고 내린다. 막순 어르신이 놀란다. \"학교 애들이 다 왔네.\"", "Your friend posts in the dorm group chat: \"Got blankets graduates left behind? Bring them to Seonhwa-dong.\" Four students step off the evening bus, each hugging an armful. Maksun is amazed. \"The whole school showed up.\""]],
       [["스티로폼 상자를 부숴 함에 꽉 채우자고 한다", "Suggest breaking up foam boxes and packing them in tight"], 0, ["은결이 고개를 젓는다. \"그럼 검침원이 숫자를 못 봐요. 작년에 그래서 요금이 어림으로 나왔대요.\" 스티로폼 조각이 골목에 날린다.", "Eungyeol shakes their head. \"Then the meter reader can't see the numbers. Last year someone did that and got an estimated bill.\" Foam bits scatter down the alley."]]]],
    [["첫 한파의 밤. 은결이 골목 단체 문자를 쓰다 멈춘다. \"수도꼭지를 조금 틀어 두라고 해야 하는데, 어르신들이 물값 걱정을 하세요.\" 막순 어르신도 팔짱을 낀다. \"나도 아까워서 못 틀겠더라.\"", "The first night of the cold snap. Eungyeol stops mid-text to the alley group. \"We should tell everyone to leave the tap open a bit, but the elders worry about the water bill.\" Maksun crosses their arms. \"Even I can't bring myself to do it.\""],
      [[["물이 똑똑 떨어질 만큼만 트는 법을 보여 주고, 받은 물은 아침에 빨래나 걸레질에 쓰자고 한다", "Show how to open it just to a drip, and suggest using the collected water for laundry or mopping in the morning"], 1, ["대야 아래 물방울이 일 초에 한 번 떨어진다. 은결이 계산한다. \"밤새 받아도 한 대야. 물값으로 치면 몇십 원이에요.\" 막순 어르신이 수도꼭지를 살짝 돌린다. \"이거면 아깝지 않네.\"", "A drop falls into the basin once a second. Eungyeol works it out. \"All night is one basin. A few dozen won at most.\" Maksun gives the tap a gentle twist. \"That I can live with.\""]],
       [["문자를 못 보는 집을 위해 대문마다 손글씨 쪽지를 붙인다", "For houses that can't read texts, tape a handwritten note to every gate"], 1, ["은결이 큰 글씨로 쓴다. '오늘 밤 영하 12도. 부엌 수도 똑똑 틀어 두세요. 은결.' 열두 대문에 쪽지가 붙는다. 금례 어르신 대문 안에서 수돗물 소리가 작게 들린다.", "Eungyeol writes in big letters: \"Minus twelve tonight. Leave the kitchen tap dripping. Eungyeol.\" Notes go up on all twelve gates. From inside Geumrye's gate comes the faint sound of dripping water."]],
       [["안 틀면 다 터진다고 겁을 줘서 콸콸 틀어 두게 하자고 한다", "Say scare them into running the taps full blast, or everything bursts"], 0, ["막순 어르신이 혀를 찬다. \"그럼 다음 달 고지서 보고 다들 쓰러져.\" 은결이 쓰던 문자를 지운다.", "Maksun clicks their tongue. \"Then everyone faints when next month's bill comes.\" Eungyeol deletes the text."]]]],
    [["새벽 여섯 시, 은결 전화. \"금례 어르신 댁 물이 안 나와요.\" 쪽지를 붙인 바로 그 집이다. 수도꼭지는 틀어져 있는데 물방울이 멎었다. 계량기 함 옆 노출된 관이 하얗게 얼었다.", "Six in the morning, Eungyeol calls. \"Geumrye's water won't run.\" The very house with the note. The tap is open, but the drip has stopped. The exposed pipe by the meter box is frosted white."],
      [[["미지근한 물에 적신 수건을 관에 감고 천천히 녹인다", "Wrap the pipe in towels soaked in lukewarm water and thaw it slowly"], 1, ["은결이 보온병 물을 수건에 붓고, 당신이 관을 감싼다. 십오 분, 이십 분. 부엌에서 금례 어르신 목소리. \"나온다, 나와!\" 수도꼭지에서 물이 똑, 똑, 그러다 졸졸.", "Eungyeol pours thermos water onto towels and you wrap the pipe. Fifteen minutes, twenty. From the kitchen, Geumrye's voice: \"It's coming! It's coming!\" The tap drips, drips, then trickles."]],
       [["수도 동파 신고를 해 두고, 고칠 때까지 은결 집에서 물을 길어 나른다", "Report the frozen pipe to the water authority, and haul water from Eungyeol's house until it's fixed"], 1, ["은결과 물통 넷을 나른다. 비탈길을 오르내리며 숨이 하얗게 나온다. 점심 무렵 수도 사업소 차가 골목에 선다. 금례 어르신이 둘 손에 귤을 쥐여 준다. \"물보다 이게 더 무거웠지?\"", "You and Eungyeol haul four jugs up and down the slope, breath steaming. Around noon a water department truck pulls into the alley. Geumrye presses tangerines into both your hands. \"Heavier than the water, weren't they?\""]],
       [["부탄 토치로 관을 확 녹이자고 한다", "Suggest blasting the pipe with a butane torch"], 0, ["막순 어르신이 토치를 빼앗는다. \"작년에 저 아래 집 그러다 벽에 불났어!\" 관은 여전히 하얗고, 금례 어르신은 생수병을 뜯는다.", "Maksun snatches the torch away. \"The house down the hill did that last year and the wall caught fire!\" The pipe stays white, and Geumrye cracks open a bottle of water."]]]],
    [["삼월, 골목 계량기 함에서 이불을 걷어 낸다. 올겨울 터진 집은 하나도 없다. 막순 어르신이 은결의 공책 지도를 손에 든다. \"은결이 내년이면 서울 가지? 이 지도는 누가 보나.\"", "March. The blankets come out of the alley's meter boxes. Not a single house burst this winter. Maksun holds Eungyeol's notebook map. \"Eungyeol's off to Seoul next year, right? Who'll read this map then?\""],
      [[["지도를 통장 수첩에 옮겨 적고, 골목 집마다 한 장씩 복사해 나눈다", "Copy the map into the neighborhood leader's ledger and hand a copy to every house in the alley"], 1, ["열두 장을 복사해 대문마다 꽂는다. 금례 어르신이 자기 집 동그라미를 손가락으로 짚는다. \"여기가 우리 집 계량기.\" 막순 어르신이 수첩 맨 앞장에 지도를 붙인다. \"이제 내가 까먹어도 되겠네.\"", "You copy twelve sheets and tuck one into each gate. Geumrye taps the circle over their own house. \"That's our meter.\" Maksun pastes the map onto the first page of the ledger. \"Now I'm allowed to forget.\""]],
       [["다음 겨울 첫 한파 날 이불 넣는 날을 골목 잔치로 정하자고 한다", "Propose making next winter's first-cold-snap blanket day an alley party"], 1, ["막순 어르신이 달력 십이월에 크게 적는다. '계량기 이불 날, 어묵탕.' 은결이 웃는다. \"서울에서 버스 타고 올게요.\" 금례 어르신이 벌써 국자 걱정을 한다.", "Maksun writes big on December in the calendar: \"Meter Blanket Day, fish cake soup.\" Eungyeol laughs. \"I'll take the bus down from Seoul.\" Geumrye is already worrying about ladles."]],
       [["이불을 걷어 버리고 끝낸다", "Throw out the blankets and call it done"], 0, ["골목 끝 재활용장에 이불이 쌓인다. 은결 공책은 책상 서랍으로 들어간다. 내년 겨울 일은 내년 겨울이 알아서 할 것이다.", "The blankets pile up at the recycling spot at the end of the alley. Eungyeol's notebook goes into a desk drawer. Next winter can worry about itself."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.meter_map) K.bag.ITEMS.meter_map = { ic: "🛌", n: ["선화동 계량기 지도", "A Seonhwa meter map"], price: 0, buff: 10, d: ["선화동 비탈 골목 열두 집 계량기 자리를 은결이 공책에 그린 지도 사본. 들고 있으면 10분 동안 XP +10%.", "A copy of the notebook map Eungyeol drew of the meter boxes on twelve houses in a Seonhwa alley. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("met:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("meterquilt:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🛌 선화동 골목에 \"내일부터 영하 12도\" 쪽지가 붙었다.", "🛌 A note goes up in a Seonhwa alley: \"Minus twelve from tomorrow.\""));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "meterquilt"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("meter_map", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("선화동 계량기 이불", "The Seonhwa meter blankets"));
      if (good) K.life?.add?.("social", 8);
      K.emit("meterQuilt", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🛌", color: "#93c5fd", t: L("선화동 계량기 이불", "The Seonhwa meter blankets"), m: L(`${S.step + 1}/${N}장, 선화동 비탈 골목`, `Chapter ${S.step + 1}/${N}, A sloped alley in Seonhwa-dong`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "meterquilt"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🛌 선화동 계량기 이불", "🛌 The Seonhwa meter blankets"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("선화동 비탈 골목 대문마다 계량기 자리에 분필 동그라미가 그려져 있다.", "Every gate on the sloped Seonhwa alley has a chalk circle where the meter sits."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 대흥, 은행, 선화에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Daeheung, Eunhaeng or Seonhwa and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orme:" + S.step + a) - mix("orme:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "meterquilt-done";
            p.append(el("p", null, res.gift ? L("은결이 공책 지도 사본을 건넨다. \"통장님이 도우미님 몫도 하나 뽑으래요.\"", "Eungyeol hands you a copy of the notebook map. \"The neighborhood leader said to print one for you too.\"") : L("막순 어르신이 쇠꼬챙이를 흔든다. \"다음 한파 때 또 와!\"", "Maksun waves the iron hook. \"Come back next cold snap!\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.meterQuilt = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
