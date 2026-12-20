/* campus-tugrope.js: 🥁 대보름 줄다리기. 은행동 골목 상인회가 윗골목, 아랫골목으로 갈라져 현수막 싸움을 하는 사이, 한복집 방 사장님(지어낸 인물)과 옛날 대보름 줄다리기를 되살리는 시내 이야기 다섯 장.
   - 버스로 대흥, 은행동, 선화(daeheung-eunhaeng-seonhwa)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 두 현수막, 2장 짚 꼬기, 3장 편 가르기, 4장 대보름 날, 5장 줄 조각. 2장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 rope_piece(나눠 가진 줄 조각, 버프).
   이벤트 tugRope {step, good, done, warm}
   API: KRPG.tugRope = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.tugrope.v1"  끄기 ?tugrope=0, 시험 ?tugropeany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]tugrope=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.tugrope.v1", ANY = /[?&]tugropeany=1\b/.test(location.search), PLACE = "daeheung-eunhaeng-seonhwa";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["은행동 골목 한가운데에 현수막 두 장이 마주 걸려 있다. \"윗골목 상인회는 주차장 찬성\", \"아랫골목 상인회는 차 없는 거리\". 그 사이 한복집 문간에서 방 사장님이 혀를 찬다. \"옛날엔 대보름마다 이 골목 전체가 줄 하나 잡고 당겼는데.\"", "Two banners face each other across the Eunhaeng-dong alley: \"Upper alley merchants want parking\" and \"Lower alley merchants want a car-free street.\" In the doorway of the hanbok shop between them, Bang clicks their tongue. \"On every first full moon this whole alley used to pull one rope.\""],
      [[["옛날 줄다리기가 어땠는지 여쭌다", "Ask what the old tug-of-war was like"], 1, ["방 사장님 눈이 반짝인다. \"줄이 골목 끝에서 끝까지 갔어. 이기는 쪽 동네에 그해 풍년이 든다고 했지. 근데 진 쪽이 막걸리를 샀어. 그래서 다들 좀 져 주고 싶어 했고.\"", "Bang's eyes light up. \"The rope ran from one end of the alley to the other. Whichever side won got a good year. But the losers bought the rice wine, so everyone half wanted to lose.\""]],
       [["두 현수막 사이에 앉아 양쪽 가게 이야기를 둘 다 들어 본다", "Sit between the banners and hear out both sides"], 1, ["윗골목 신발 가게는 손님이 차를 댈 데가 없다고 하고, 아랫골목 분식집은 차가 다니면 아이들이 위험하다고 한다. 둘 다 틀린 말이 아니다. 방 사장님이 고개를 끄덕인다. \"그러니까 더 골치지.\"", "The shoe shop up the alley says customers have nowhere to park. The snack bar down the alley says cars put kids in danger. Neither is wrong. Bang nods. \"That's why it's such a headache.\""]],
       [["아랫골목 편을 들어 현수막에 이름을 적는다", "Sign the lower alley's banner"], 0, ["윗골목 신발 가게 사장님이 문을 쾅 닫는다. 방 사장님이 한숨을 쉰다. \"한 사람 더 갈라졌네.\"", "The shoe shop owner up the alley slams the door. Bang sighs. \"One more person split off.\""]]]],
    [["방 사장님이 창고에서 꺼낸 옛 줄은 삭아서 손만 대도 부스러진다. \"새로 꼬아야 해. 짚으로. 근데 짚 꼴 줄 아는 사람이 다 늙었어.\"", "The old rope Bang pulls from storage has rotted and crumbles at a touch. \"We need a new one, twisted from straw. But everyone who knows how is old now.\""],
      [[["경로당 어르신들께 짚 꼬기를 배우는 저녁 자리를 연다", "Set up evening straw-twisting lessons with the seniors' center"], 1, ["어르신 여섯이 손바닥에 침을 묻혀 짚을 비빈다. 윗골목 신발 가게 사장님 어머니와 아랫골목 분식집 사장님 아버지가 나란히 앉아 있다. 둘은 육십 년 전 같은 줄을 당겼다고 한다.", "Six elders spit on their palms and roll straw. The mother of the upper-alley shoe shop owner sits next to the father of the lower-alley snack bar owner. Sixty years ago they pulled the same rope."]],
       ["friend", 1, ["친구가 학교 사람들을 데려온다. 손이 서툴러서 짚이 자꾸 풀리지만 어르신들은 그게 더 재미있다. \"그렇게 하면 줄이 아니라 빗자루야!\" 웃음 속에 줄이 열 발씩 늘어난다.", "Your friend brings people from campus. Their hands are clumsy and the straw keeps unraveling, which the elders find hilarious. \"That's a broom, not a rope!\" Amid the laughter, the rope grows ten arm spans at a time."]],
       [["인터넷으로 두꺼운 나일론 밧줄을 산다", "Order a thick nylon rope online"], 0, ["밧줄이 도착하자 방 사장님이 만져 보고 웃는다. \"이건 줄다리기 줄이 아니라 이삿짐 줄이야. 손에 불나.\"", "When the rope arrives, Bang feels it and laughs. \"That's a moving rope, not a tug-of-war rope. It'll burn your hands.\""]]]],
    [["줄은 다 꼬았는데 두 상인회 회장이 모두 손사래를 친다. 윗골목: \"우리가 지면 주차장 얘기도 진 거로 보일 거 아냐.\" 아랫골목: \"그쪽이랑 한 줄을 왜 잡아.\"", "The rope is finished, but both merchant association heads wave it off. Upper alley: \"If we lose, it'll look like we lost on parking too.\" Lower alley: \"Why would we hold a rope with them?\""],
      [[["골목으로 나누지 말고 가게 문 연 해로 편을 가르자고 한다", "Suggest splitting teams by the year each shop opened, not by alley"], 1, ["\"2000년 전에 문 연 가게\" 대 \"그 뒤에 연 가게\". 두 회장이 같은 편이 된다. 윗골목 회장이 투덜댄다. \"이러면 누구를 이겨야 하는 거야.\" 방 사장님이 웃는다. \"바로 그거야.\"", "\"Shops opened before 2000\" versus \"shops opened after.\" The two heads end up on the same team. The upper-alley head grumbles, \"So who am I supposed to beat?\" Bang laughs. \"Exactly.\""]],
       [["옛 규칙대로 진 편이 온 골목에 국밥을 사기로 한다", "Bring back the old rule: the losing side buys soup for the whole alley"], 1, ["아랫골목 회장이 계산기를 두드린다. \"지면 국밥 백 그릇?\" 윗골목 회장이 덧붙인다. \"이기면 공짜로 먹고.\" 둘이 처음으로 같은 걸 셈한다.", "The lower-alley head punches a calculator. \"Lose and we buy a hundred bowls?\" The upper-alley head adds, \"Win and we eat free.\" For once they're doing the same math."]],
       [["윗골목 대 아랫골목으로 그냥 붙여서 결판을 내자고 한다", "Just pit upper alley against lower alley and settle it"], 0, ["두 회장이 동시에 일어나 나간다. 방 사장님이 꼬아 둔 줄을 다시 창고에 넣는다.", "Both heads stand up and leave at once. Bang carries the new rope back into storage."]]]],
    [["대보름 저녁, 골목 끝에서 끝까지 짚 줄이 깔린다. 백 명 넘게 모였는데 아이들은 줄이 너무 굵어 손에 쥐지도 못하고, 어른들은 몸도 안 풀고 당길 기세다.", "First full moon evening. The straw rope stretches the length of the alley. Over a hundred people have come, but the rope is too thick for kids to grip, and the adults look ready to pull without warming up."],
      [[["줄 가운데에 아이들이 잡을 가는 곁줄을 여러 가닥 묶는다", "Tie thin side ropes onto the middle for the kids to hold"], 1, ["곁줄마다 아이들이 다닥다닥 붙는다. 분식집 막내가 소리친다. \"우리가 제일 중요한 데 잡았어!\" 정말로 줄 한가운데다.", "Kids cluster on every side rope. The snack bar owner's youngest shouts, \"We've got the most important spot!\" It really is dead center."]],
       [["풍물패 북 장단에 맞춰 다 같이 몸을 풀고, 북소리에 맞춰 당기자고 한다", "Warm up together to the drum troupe's beat, then pull on the beat"], 1, ["\"덩 기덕 쿵 더러러러.\" 북이 울릴 때마다 백 명이 한 번에 몸을 젖힌다. 넘어지는 사람이 없다. 구경꾼들이 장단에 맞춰 박수를 친다.", "Drums boom, and a hundred people lean back in one motion. Nobody falls. The crowd claps along to the rhythm."]],
       [["시간 없으니 바로 시작하자고 신호를 준다", "Signal to start right away to save time"], 0, ["첫판에 줄이 출렁하면서 앞줄 셋이 엉덩방아를 찧는다. 아이 하나가 운다. 한참 멈췄다 다시 시작한다.", "On the first pull the rope lurches and three people in front land on their backsides. A kid starts crying. Everything stops for a while."]]]],
    [["세 판 내리 비긴다. 다들 숨이 턱에 차서 줄 위에 주저앉는다. 방 사장님이 낫을 들고 나온다. \"옛날엔 끝나면 줄을 잘라 나눠 가졌어. 문간에 걸면 한 해 복이 온다고.\"", "Three rounds, three draws. Everyone collapses onto the rope, gasping. Bang comes out with a sickle. \"In the old days we cut the rope afterward and shared the pieces. Hang one by your door and the year goes well.\""],
      [[["줄을 가게 수만큼 잘라 윗골목, 아랫골목 가리지 않고 한 조각씩 나눈다", "Cut the rope into a piece for every shop, upper and lower alike"], 1, ["신발 가게와 분식집 문간에 같은 줄 조각이 걸린다. 윗골목 회장이 아랫골목 회장에게 말한다. \"주차장 얘기, 차 없는 날을 정해 놓고 다시 해 봅시다.\"", "The same piece of rope hangs over the shoe shop and the snack bar. The upper-alley head says to the lower-alley head, \"About parking. Let's set some car-free days and talk again.\""]],
       [["비겼으니 양쪽이 반씩 국밥값을 내자고 한다", "Since it was a draw, suggest both sides split the soup bill"], 1, ["국밥집 솥 앞에 줄이 길게 선다. 윗골목 사람과 아랫골목 사람이 한 상에 섞여 앉는다. 누가 어느 골목인지 이제 아무도 안 따진다.", "A long line forms at the soup pot. Upper and lower alley folks end up at the same tables. Nobody asks who's from where anymore."]],
       [["줄이 무거우니 그냥 다음 해까지 창고에 넣어 두자고 한다", "The rope's heavy; suggest storing it until next year"], 0, ["방 사장님이 잠깐 서운한 얼굴을 한다. \"그래, 다음 해에 또 꺼내지 뭐.\" 줄은 다시 창고로 간다.", "Bang looks a little let down. \"Fine, we'll bring it out again next year.\" The rope goes back into storage."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.rope_piece) K.bag.ITEMS.rope_piece = { ic: "🥁", n: ["줄다리기 줄 조각", "A piece of tug rope"], price: 0, buff: 10, d: ["대보름 줄다리기 뒤 골목 사람들이 나눠 가진 짚 줄 조각. 들고 있으면 10분 동안 XP +10%.", "A piece of the straw rope the alley shared after the full moon tug-of-war. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("tug:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("tugrope:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🥁 은행동 골목에 현수막 두 장이 마주 걸려 있다. 한복집 문간에서 누가 혀를 찬다.", "🥁 Two rival banners face off in an Eunhaeng-dong alley. Someone in a hanbok shop doorway clicks their tongue."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "tugrope"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("rope_piece", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("대보름 줄다리기", "The full moon tug-of-war"));
      if (good) K.life?.add?.("social", 8);
      K.emit("tugRope", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🥁", color: "#fcd34d", t: L("대보름 줄다리기", "The full moon tug-of-war"), m: L(`${S.step + 1}/${N}장, 은행동 골목`, `Chapter ${S.step + 1}/${N}, Eunhaeng-dong alley`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "tugrope"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🥁 대보름 줄다리기", "🥁 The full moon tug-of-war"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("은행동 신발 가게와 분식집 문간에 같은 짚 줄 조각이 걸려 있다. 골목 게시판에 \"차 없는 토요일\" 시범 공지가 붙었다.", "The same piece of straw rope hangs over the Eunhaeng-dong shoe shop and the snack bar. The alley board posts a \"car-free Saturday\" trial notice."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 은행동에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Eunhaeng-dong and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("ortu:" + S.step + a) - mix("ortu:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "tugrope-done";
            p.append(el("p", null, res.gift ? L("방 사장님이 남은 줄 조각 하나를 건넨다. \"너도 문간에 걸어. 기숙사 문이라도.\"", "Bang hands you a leftover piece. \"Hang it by your door too. Even a dorm door counts.\"") : L("방 사장님이 한복집 문을 닫으며 손을 흔든다. \"내년에도 와.\"", "Bang waves while closing up the hanbok shop. \"Come next year too.\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.tugRope = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
