/* campus-seedlib.js: 🧄 노은 씨앗 도서관. 노은 작은도서관 사서 은재(서른하나)가 씨앗을 빌려 주고 다음 해에 받아 오는 '씨앗 서랍'을 열고, 쉰 해 토종 육쪽마늘을 받아 온 갑수 할아버지(여든, 모두 지어낸 인물)의 마늘 쪽이 아파트 베란다로 퍼지는 시내 이야기 다섯 장.
   - 버스로 노은(noeun)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 빈 서랍, 2장 갑수 할아버지 마늘, 3장 베란다 화분, 4장 말리기, 5장 돌려받는 날. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 garlic_card(갑수 마늘 씨앗 카드, 버프).
   이벤트 seedLib {step, good, done, warm}
   API: KRPG.seedLib = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.seedlib.v1"  끄기 ?seedlib=0, 시험 ?seedlibany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]seedlib=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.seedlib.v1", ANY = /[?&]seedlibany=1\b/.test(location.search), PLACE = "noeun";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["노은 작은도서관 입구에 옛 카드 목록함이 새로 칠해져 있다. 서랍마다 '씨앗 서랍: 빌려 가서 심고, 내년에 거둔 씨앗으로 돌려주세요.' 사서 은재가 서랍을 연다. 들어 있는 건 가게에서 산 상추 씨 봉지 셋. \"이러면 그냥 가게죠. 이 동네에서 오래 심어 온 씨앗이 있어야 하는데.\"", "The old card catalog at the entrance of the Noeun small library has been freshly painted. Each drawer reads: \"Seed Drawer: borrow, plant, and return seeds from your harvest next year.\" Librarian Eunjae opens one. Inside: three store-bought packets of lettuce seed. \"This is just a shop, then. We need seeds people here have been planting for years.\""],
      [[["도서관 옆 경로당에 가서 집에서 씨를 받아 쓰는 어르신이 있는지 여쭌다", "Go to the seniors' center next door and ask if anyone saves their own seed"], 1, ["화투를 치던 어르신들이 한목소리로 말한다. \"그건 갑수지. 노은이 논이던 때부터 마늘을 자기 씨로만 심었어.\" 은재가 수첩에 이름을 적는다. 갑수 할아버지는 지금 아파트 십이 층에 산다.", "The seniors playing cards answer in one voice. \"That's Gapsu. Back when Noeun was rice paddies, they only ever planted garlic from their own seed.\" Eunjae writes the name down. Gapsu now lives on the twelfth floor of an apartment block."]],
       [["씨앗 봉투 접기 모임을 열어 서랍 얘기를 동네에 퍼뜨린다", "Host a seed-envelope folding session to spread word about the drawers"], 1, ["열람실에 헌 잡지가 쌓이고, 아이들과 어르신 열 명이 봉투를 접는다. 한 어르신이 봉투를 보다 말한다. \"마늘은 봉투 말고 망에 넣어야지. 갑수한테 물어봐.\" 은재 눈이 반짝인다.", "Old magazines pile up in the reading room as ten kids and elders fold envelopes. One elder studies an envelope. \"Garlic goes in a net, not an envelope. Ask Gapsu.\" Eunjae's eyes light up."]],
       [["인터넷으로 씨앗 세트를 사서 서랍을 채우자고 한다", "Suggest ordering a seed set online to fill the drawers"], 0, ["은재가 고개를 젓는다. \"그럼 내년에 돌려받을 게 없어요. 거둔 씨가 다시 나는 품종이어야 하거든요.\" 서랍은 그대로 비어 있다.", "Eunjae shakes their head. \"Then there's nothing to get back next year. It has to be a variety that grows true from its own seed.\" The drawers stay empty."]]]],
    [["시월, 아파트 십이 층. 갑수 할아버지 베란다에 마늘 망 다섯 개가 걸려 있다. \"쉰 해 내 손으로 받은 육쪽마늘이야. 장사꾼한테도 안 팔았어.\" 할아버지가 망을 쓰다듬는다. \"남한테 주면 막 심고 막 버리지.\"", "October, twelfth floor. Five nets of garlic hang on Gapsu's balcony. \"Fifty years of six-clove garlic, all from my own hands. Never sold any, not even to traders.\" The old farmer strokes a net. \"Give it away and people plant it any old way and throw it out.\""],
      [[["씨앗 카드에 '갑수 마늘'이라는 이름과 쉰 해 이야기를 적어 함께 빌려 주자고 한다", "Propose lending it with a seed card that names it \"Gapsu Garlic\" and tells its fifty-year story"], 1, ["할아버지가 한참 생각한다. \"내 이름을 붙인다고?\" 은재가 카드 앞면에 쓴다. '갑수 마늘: 1976년 노은 논둑부터.' 할아버지가 망 하나를 내려 준다. \"이름 붙은 건 막 못 버리지.\"", "The old farmer thinks for a long while. \"You'd put my name on it?\" Eunjae writes on the front of a card: \"Gapsu Garlic: from the Noeun paddy banks, since 1976.\" Gapsu takes down one net. \"Nobody throws away something with a name on it.\""]],
       [["빌려 간 쪽마다 가을에 두 배로 돌려주겠다는 약속 장부를 만든다", "Make a pledge ledger: every clove borrowed comes back doubled next season"], 1, ["은재가 장부 첫 장을 펼친다. '빌린 쪽, 돌려줄 쪽, 이름, 층.' 할아버지가 안경을 쓰고 들여다본다. \"두 배면 남는 장사네.\" 망 하나가 도서관으로 내려온다.", "Eunjae opens the first page of a ledger: \"cloves borrowed, cloves to return, name, floor.\" Gapsu puts on glasses and peers in. \"Double back? That's a good deal.\" One net comes down to the library."]],
       [["한 망쯤 없어져도 모르실 거라고 한다", "Say they'd never notice if one net went missing"], 0, ["할아버지가 베란다 문을 닫는다. \"쉰 해 동안 몇 개 달렸는지 다 알아.\" 은재가 고개를 숙이고 엘리베이터를 누른다.", "Gapsu shuts the balcony door. \"I know how many I've hung for fifty years.\" Eunjae bows and presses the elevator button."]]]],
    [["갑수 마늘 쉰 쪽이 서른 집으로 나갔다. 십일월, 은재 전화에 문자가 쌓인다. '싹이 안 나요.' '우리 집은 북향인데요.' '화분 흙이 뭐예요?' 갑수 할아버지가 혀를 찬다. \"논에다 심던 걸 베란다에 심으니.\"", "Fifty cloves of Gapsu Garlic went out to thirty homes. In November, texts pile up on Eunjae's phone. \"No sprouts.\" \"Our place faces north.\" \"What kind of soil for a pot?\" Gapsu clicks their tongue. \"Planting paddy garlic on a balcony, of all things.\""],
      [[["갑수 할아버지와 집 몇 군데를 돌며 베란다 방향별로 화분 놓을 자리를 알려 준다", "Visit a few homes with Gapsu and show where pots should sit depending on which way the balcony faces"], 1, ["할아버지가 북향 베란다에서 화분을 창 쪽 끝으로 민다. \"마늘은 추위는 괜찮아. 해가 모자라지.\" 남향 집에선 물을 줄이라고 한다. 사흘 뒤 문자. '싹 났어요! 할아버지께 꼭 전해 주세요.'", "On a north-facing balcony, Gapsu pushes the pot right up to the window. \"Garlic doesn't mind the cold. It's the sun that's short.\" At a south-facing home, they say to water less. Three days later, a text: \"Sprouts! Please tell Grandpa!\""]],
       ["friend", 1, ["친구가 학교 원예 동아리를 데려와 도서관 열람실에서 화분 교실을 연다. 대학생들이 휴대폰 조도계로 집집 베란다 사진의 밝기를 읽어 준다. 갑수 할아버지가 맨 뒤에서 팔짱을 끼고 듣다가 한마디 보탠다. \"흙은 손가락 한 마디 덮어.\"", "Your friend brings the campus gardening club for a potting class in the reading room. The students use a phone light meter to read the brightness in photos of people's balconies. Gapsu listens from the back, arms folded, then adds one line: \"Cover it with one knuckle of soil.\""]],
       [["원래 마늘은 베란다에서 안 되는 거라고 한다", "Say garlic just doesn't grow on balconies"], 0, ["서른 집 중 열 집이 화분을 비운다. 갑수 할아버지가 장부를 보며 말이 없다.", "Ten of the thirty homes empty their pots. Gapsu studies the ledger in silence."]]]],
    [["유월, 베란다 마늘을 캤다. 그런데 도서관에 돌아온 마늘 몇 망에서 퀴퀴한 냄새가 난다. 비닐봉지에 담아 둔 집이 많다. 은재가 마늘 하나를 쪼개 본다. 안쪽에 푸른 곰팡이. \"내년 씨가 이렇게 되면 안 되는데.\"", "June. The balcony garlic is harvested. But a few nets returned to the library smell musty. Many people stored theirs in plastic bags. Eunjae splits a bulb. Blue mold inside. \"We can't let next year's seed end up like this.\""],
      [[["도서관 옥상 그늘에 줄을 매고 마늘 말리기 교실을 연다", "String lines in the shade on the library roof and hold a garlic-drying class"], 1, ["갑수 할아버지가 마늘 대를 묶는 법을 보여 준다. \"열 개씩, 대가리를 아래로. 바람이 지나가게.\" 옥상에 마늘 줄이 열두 개 걸린다. 아이 하나가 냄새에 코를 막고 웃는다.", "Gapsu shows how to tie the stalks. \"Ten at a time, heads down. Let the wind pass through.\" Twelve strings of garlic hang across the roof. A kid pinches their nose at the smell and laughs."]],
       [["곰팡이 난 망은 골라내고, 성한 쪽만 씨앗 서랍에 돌려받는 기준을 카드에 적는다", "Sort out the moldy nets, and write the rule on the card: only sound cloves go back in the drawer"], 1, ["은재가 카드 뒷면에 적는다. '단단하고, 껍질이 마르고, 냄새가 맑을 것.' 갑수 할아버지가 덧붙인다. '비닐 금지.' 서른 집 중 스물두 집 마늘이 기준을 넘는다.", "Eunjae writes on the back of the card: \"Firm, dry skin, clean smell.\" Gapsu adds: \"No plastic.\" Garlic from twenty-two of thirty homes passes."]],
       [["곰팡이 난 것도 그냥 섞어서 서랍에 넣자고 한다", "Say just mix the moldy ones into the drawer too"], 0, ["한 달 뒤 서랍을 여니 성했던 마늘까지 물러 있다. 은재가 장갑을 끼고 서랍을 비운다.", "A month later the drawer is opened, and even the sound garlic has gone soft. Eunjae puts on gloves and empties it."]]]],
    [["시월, 씨앗을 돌려받는 날. 도서관 열람실 책상에 마늘 망이 줄을 선다. 빌려 간 쉰 쪽이 이백 쪽 넘게 돌아왔다. 갑수 할아버지가 망 하나하나를 손으로 쥐어 본다. \"내 마늘이 서른 집에서 자랐네.\" 은재가 묻는다. \"이제 이 마늘, 어떻게 이어 갈까요?\"", "October, return day. Garlic nets line up on the reading room tables. Fifty borrowed cloves came back as more than two hundred. Gapsu squeezes each net in turn. \"My garlic grew in thirty homes.\" Eunjae asks, \"How should we carry this garlic forward?\""],
      [[["씨앗 카드 뒷면에 '이 마늘을 키운 집' 줄을 만들어 해마다 이어 쓴다", "Add a \"homes that grew this garlic\" list on the back of the card, to be continued every year"], 1, ["카드 뒷면에 서른 줄이 채워진다. '1204호, 북향, 두 배.' '803호, 아이가 물 줌.' 맨 위 줄은 할아버지가 직접 쓴다. '갑수, 쉰 번째 해.' 은재가 카드를 코팅해 서랍 맨 앞에 꽂는다.", "Thirty lines fill the back of the card. \"Unit 1204, north-facing, doubled.\" \"Unit 803, kid did the watering.\" Gapsu writes the top line personally: \"Gapsu, fiftieth year.\" Eunjae laminates the card and slots it at the front of the drawer."]],
       [["돌아온 마늘 일부로 도서관 마당에서 마늘 장아찌 담그기 잔치를 연다", "Use some of the returned garlic for a pickled-garlic party in the library yard"], 1, ["항아리 셋에 간장과 식초를 붓는다. 서른 집 사람들이 처음으로 한자리에 모인다. 803호 아이가 갑수 할아버지 옆에 붙어 앉는다. \"할아버지, 내년엔 제가 두 망 돌려드릴게요.\"", "Soy sauce and vinegar go into three crocks. People from all thirty homes gather in one place for the first time. The kid from 803 plants themselves next to Gapsu. \"Grandpa, next year I'll bring back two nets.\""]],
       [["다 돌려받았으니 끝났다고 한다", "Say everything's been returned, so it's done"], 0, ["마늘 망이 서랍으로 들어가고 열람실이 조용해진다. 갑수 할아버지가 지팡이를 짚고 먼저 일어선다.", "The nets go into the drawer and the reading room falls quiet. Gapsu leans on a cane and is the first to stand."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.garlic_card) K.bag.ITEMS.garlic_card = { ic: "🧄", n: ["갑수 마늘 씨앗 카드", "A Gapsu Garlic seed card"], price: 0, buff: 10, d: ["노은 작은도서관 씨앗 서랍 맨 앞에 꽂힌 갑수 마늘 카드 사본. 뒷면에 마늘을 키운 집이 줄줄이 적혀 있다. 들고 있으면 10분 동안 XP +10%.", "A copy of the Gapsu Garlic card at the front of the Noeun library seed drawer, its back lined with the homes that grew it. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("see:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("seedlib:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🧄 노은 작은도서관 입구에 \"씨앗 서랍\" 안내가 붙었다.", "🧄 A \"Seed Drawer\" sign goes up at the Noeun small library entrance."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "seedlib"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("garlic_card", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("노은 씨앗 도서관", "The Noeun seed library"));
      if (good) K.life?.add?.("social", 8);
      K.emit("seedLib", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🧄", color: "#e9d5ff", t: L("노은 씨앗 도서관", "The Noeun seed library"), m: L(`${S.step + 1}/${N}장, 노은 작은도서관`, `Chapter ${S.step + 1}/${N}, Noeun small library`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "seedlib"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🧄 노은 씨앗 도서관", "🧄 The Noeun seed library"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("노은 작은도서관 씨앗 서랍 맨 앞에 코팅한 갑수 마늘 카드가 꽂혀 있다.", "A laminated Gapsu Garlic card sits at the front of the Noeun library seed drawer."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 노은에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Noeun and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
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
            p.id = "seedlib-done";
            p.append(el("p", null, res.gift ? L("은재가 씨앗 카드 사본을 건넨다. \"갑수 할아버지가 도우미님 이름도 한 줄 넣으래요.\"", "Eunjae hands you a copy of the seed card. \"Gapsu said to add a line with your name too.\"") : L("갑수 할아버지가 마늘 망을 들어 보인다. \"내년에 또 와. 두 배로 돌려받으러.\"", "Gapsu holds up a garlic net. \"Come back next year. To collect double.\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.seedLib = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
