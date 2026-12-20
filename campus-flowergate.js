/* campus-flowergate.js: 🌷 빈집 앞 꽃밭. 대전역 뒤 골목 빈집 대문 앞에 쌓이는 쓰레기를, 용 통장님(지어낸 인물)과 골목 이웃들이 화분 꽃밭으로 바꾸는 시내 이야기 다섯 장.
   - 버스로 대전역 중앙시장(station-market)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 쓰레기 산, 2장 다시 안 쌓이게, 3장 집주인 허락, 4장 물 주기, 5장 가을 꽃밭. 2장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 pot_tag(통장님이 준 '내 화분' 이름표, 버프).
   이벤트 flowerGate {step, good, done, warm}
   API: KRPG.flowerGate = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.flowergate.v1"  끄기 ?flowergate=0, 시험 ?flowergateany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]flowergate=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.flowergate.v1", ANY = /[?&]flowergateany=1\b/.test(location.search), PLACE = "station-market";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["대전역 뒤 골목. 녹슨 대문 앞에 쓰레기봉투가 허리 높이로 쌓였다. 대문엔 '무단투기 금지' 경고문이 네 장 겹쳐 붙었다. 통장님이 다섯 번째 종이를 들고 한숨을 쉰다. \"십 년째 빈집이야. 그러니 다들 여기다 버려.\"", "An alley behind Daejeon Station. Trash bags are piled waist-high before a rusted gate plastered with four overlapping 'No dumping' notices. The neighborhood rep holds a fifth and sighs. \"Empty for ten years. So everyone dumps here.\""],
      [[["저녁에 골목 끝에서 언제 누가 버리는지 지켜본다", "Watch from the end of the alley in the evening to see when people dump"], 1, ["밤 열 시쯤, 지나가던 사람들이 쌓인 봉투를 보고 하나씩 얹는다. 처음 버리는 사람은 없다. 용 통장님: \"쌓여 있으니까 버리는 거네.\"", "Around ten p.m., passersby see the pile and add one each. Nobody starts it. Rep Yong: \"They dump because it's already piled up.\""]],
       [["통장님과 장갑을 끼고 쌓인 쓰레기부터 치운다", "Put on gloves with the rep and clear the pile first"], 1, ["봉투 서른두 개. 치우고 나니 대문 앞에 돌계단 두 칸이 보인다. 통장님이 웃는다. \"여기 계단이 있었구나.\"", "Thirty-two bags. Cleared, two stone steps appear in front of the gate. The rep laughs. \"There were steps here.\""]],
       [["감시 카메라를 달자고 한다", "Suggest installing a surveillance camera"], 0, ["통장님이 고개를 젓는다. \"달았었어. 카메라 밑에도 버리더라.\"", "The rep shakes their head. \"We had one. They dumped right under it.\""]]]],
    [["치운 다음 날 아침, 봉투 두 개가 또 놓였다. 통장님: \"비워 두면 또 쌓여. 뭘 채워야 해.\"", "The morning after, two bags are back. The rep: \"Leave it empty and it fills up again. We need to put something there.\""],
      [[["대문 앞 돌계단에 화분을 줄지어 놓아 작은 꽃밭을 만들자고 한다", "Suggest lining the stone steps with potted plants for a small garden"], 1, ["시장 꽃집에서 얻은 팬지 화분 열두 개가 계단에 선다. 그날 밤, 봉투를 들고 오던 사람이 화분 앞에서 멈칫하더니 돌아간다.", "Twelve pansy pots from the market florist line the steps. That night, someone carrying a bag stops at the flowers, hesitates, and turns back."]],
       ["friend", 1, ["친구가 골목 아이들과 대문에 '여기는 꽃밭이에요' 그림 팻말을 그린다. 아이들 이름이 팻말 아래에 줄줄이 적힌다.", "Your friend and the alley kids paint a sign on the gate: 'This is a garden.' The kids' names run along the bottom."]],
       [["경고문을 더 크게 빨간 글씨로 다시 붙이자고 한다", "Suggest a bigger, red warning notice"], 0, ["커다란 빨간 경고문 아래에 봉투 세 개가 놓인다.", "Three bags appear beneath the big red notice."]]]],
    [["통장님: \"대문 안 마당까지 꽃을 심으면 좋겠는데, 집주인 허락이 없어. 서울 산다는데 연락이 안 돼.\"", "The rep: \"I'd love to plant the yard inside too, but we don't have the owner's permission. Lives in Seoul, apparently. Can't reach them.\""],
      [[["구청 빈집 담당에게 꽃밭 사진을 붙여 주인 연락을 부탁한다", "Ask the district's vacant-house office to contact the owner, attaching garden photos"], 1, ["이 주 뒤 구청에서 전화가 온다. \"주인분이 사진 보고 우셨대요. 마당 써도 된답니다.\" 통장님이 수화기를 쥔 채 웃는다.", "Two weeks later the district calls. \"The owner cried at the photos. You can use the yard.\" The rep laughs, still holding the phone."]],
       [["허락 받기 전까지는 대문 밖 길가에만 화분을 두자고 한다", "Suggest keeping pots outside the gate until permission comes"], 1, ["화분이 대문 밖 담장을 따라 열둘에서 스물로 는다. 대문은 닫힌 채, 골목이 먼저 꽃밭이 된다.", "Pots along the outer wall grow from twelve to twenty. The gate stays shut, but the alley becomes a garden first."]],
       [["담을 넘어 마당까지 그냥 심자고 한다", "Suggest just climbing the wall and planting the yard"], 0, ["통장님이 팔을 잡는다. \"남의 집이야. 그건 안 돼.\"", "The rep grabs your arm. \"It's someone's house. No.\""]]]],
    [["여름. 화분 스물이 햇볕에 고개를 숙인다. 물을 주는 건 통장님 혼자다. 땀에 젖은 통장님이 물뿌리개를 내려놓는다. \"나 휴가 가면 다 죽겠네.\"", "Summer. Twenty pots droop in the sun. The rep waters them alone and sets down a dripping watering can. \"If I go on vacation, they'll all die.\""],
      [[["화분마다 골목 이웃 이름표를 달아 '내 화분'을 하나씩 맡기자고 한다", "Suggest tagging each pot with a neighbor's name so everyone adopts one"], 1, ["\"3호 화분 박 씨네.\" \"7호 화분 2층 학생.\" 다음 날 아침, 물뿌리개 여섯 개가 골목에 나와 있다.", "\"Pot 3: the Parks.\" \"Pot 7: the student upstairs.\" Next morning, six watering cans are out in the alley."]],
       [["옆집 수돗가에 긴 호스를 연결해 쓰게 부탁한다", "Ask the house next door to let you hook a long hose to their tap"], 1, ["옆집 어르신이 수도꼭지를 열어 준다. \"물값은 꽃으로 받을게.\" 호스 하나로 화분 스물이 오 분이면 젖는다.", "The elder next door opens the tap. \"Pay me in flowers.\" With one hose, twenty pots are watered in five minutes."]],
       [["통장님이 맡은 일이니 맡겨 둔다", "Leave it to the rep, since it's their job"], 0, ["통장님이 휴가 간 사흘, 화분 다섯이 말라 버린다.", "During the rep's three-day vacation, five pots dry out."]]]],
    [["가을. 빈집 대문 앞이 국화로 노랗다. 마당 안에는 코스모스가 담장 위로 고개를 내민다. 쓰레기봉투는 석 달째 하나도 없다. 통장님이 편지 봉투를 흔든다. \"집주인이 답장했어.\"", "Autumn. Chrysanthemums turn the gate yellow. Inside, cosmos peek over the wall. Not a single trash bag in three months. The rep waves an envelope. \"The owner wrote back.\""],
      [[["골목 사람들이 꽃밭 앞에서 찍은 사진을 엽서로 만들어 집주인에게 보낸다", "Turn a photo of the alley neighbors in front of the garden into a postcard for the owner"], 1, ["사진 속 스무 명이 화분을 하나씩 들고 웃는다. 엽서 뒤에 통장님이 쓴다. \"댁 앞이 우리 골목에서 제일 예쁜 데가 됐어요.\"", "Twenty people in the photo, each holding a pot, smiling. On the back the rep writes, \"Your doorstep is now the prettiest spot in our alley.\""]],
       [["꽃밭 앞에 평상을 놓아 골목 사람들이 앉아 쉬게 하자고 한다", "Suggest putting a wooden bench in front of the garden for neighbors to sit"], 1, ["평상이 놓인 첫날 저녁, 어르신 넷이 앉아 귤을 깐다. 쓰레기를 들고 지나가던 사람이 인사하고 골목 끝 수거함까지 걸어간다.", "The bench's first evening, four elders sit peeling tangerines. Someone passing with a trash bag says hello and walks on to the proper bin at the end of the alley."]],
       [["다 됐으니 화분 관리는 이제 그만두자고 한다", "Say it's done and the pots can be left alone now"], 0, ["겨울이 오고 빈 화분이 쌓인다. 그 위에 봉투 하나가 얹힌다.", "Winter comes and empty pots stack up. A trash bag lands on top."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.pot_tag) K.bag.ITEMS.pot_tag = { ic: "🌷", n: ["'내 화분' 이름표", "A \"My pot\" tag"], price: 0, buff: 10, d: ["용 통장님이 빈집 앞 꽃밭 화분에 달던 나무 이름표. 네 이름이 적혀 있다. 들고 있으면 10분 동안 XP +10%.", "A wooden tag Rep Yong hung on the pots in front of the empty house, with your name on it. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("flo:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("flowergate:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🌷 대전역 뒤 골목 빈집 대문 앞에 쓰레기봉투가 허리 높이로 쌓였다.", "🌷 Trash bags pile waist-high at the gate of an empty house behind Daejeon Station."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "flowergate"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("pot_tag", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("빈집 앞 꽃밭", "The garden at the empty house"));
      if (good) K.life?.add?.("social", 8);
      K.emit("flowerGate", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🌷", color: "#f9a8d4", t: L("빈집 앞 꽃밭", "The garden at the empty house"), m: L(`${S.step + 1}/${N}장, 대전역 중앙시장`, `Chapter ${S.step + 1}/${N}, Daejeon Station`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "flowergate"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🌷 빈집 앞 꽃밭", "🌷 The garden at the empty house"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("대전역 뒤 골목 빈집 앞 평상에 어르신들이 앉아 있다. 화분마다 이웃 이름표가 달려 흔들린다.", "Elders sit on the bench outside the empty house behind Daejeon Station. A neighbor's name tag swings on every pot."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 대전역 중앙시장에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Daejeon Station and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orfl:" + S.step + a) - mix("orfl:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "flowergate-done";
            p.append(el("p", null, res.gift ? L("헤어질 때 통장님이 나무 이름표를 건넨다. 네 이름이 적혀 있다. \"21호 화분은 네 거야. 가끔 와서 물 줘.\"", "As you part, the rep hands you a wooden tag with your name on it. \"Pot 21 is yours. Come water it sometimes.\"") : L("통장님이 물뿌리개를 들어 인사한다. 국화 냄새가 골목 끝까지 난다.", "The rep raises a watering can in farewell. The chrysanthemums scent the alley to its end.")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.flowerGate = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
