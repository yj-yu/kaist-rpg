/* campus-ginkgo.js: 🍂 은행나무 골목의 가을. 선화동 은행나무 길에 떨어진 열매 냄새로 민원이 쌓이자 경로당 구 회장님(지어낸 인물)과 줍기 모임을 꾸려 은행 구이 나눔까지 가는 시내 이야기 다섯 장.
   - 버스로 대흥, 은행동, 선화(daeheung-eunhaeng-seonhwa)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 밟힌 열매, 2장 줍기 모임, 3장 씻고 말리기, 4장 나누는 법, 5장 은행 굽는 날. 2장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 ginkgo_leaf(회장님이 책갈피로 눌러 준 은행잎, 버프).
   이벤트 ginkgo {step, good, done, warm}
   API: KRPG.ginkgo = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.ginkgo.v1"  끄기 ?ginkgo=0, 시험 ?ginkgoany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]ginkgo=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.ginkgo.v1", ANY = /[?&]ginkgoany=1\b/.test(location.search), PLACE = "daeheung-eunhaeng-seonhwa";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["선화동 은행나무 골목. 노란 잎 사이로 열매가 우수수 떨어져 인도가 미끌미끌하다. 지나가던 사람이 코를 막고 발밑을 본다. 경로당 앞에서 지팡이 짚은 회장님이 혀를 찬다. \"구청에 민원이 서른 건이래. 나무를 베자는 말까지 나와.\"", "A ginkgo-lined lane in Seonhwa-dong. Fruit rains down among the yellow leaves and the sidewalk is slick. A passerby pinches their nose and checks their shoes. Outside the senior center, the chair with a cane clicks their tongue. \"Thirty complaints at the district office. Some want the trees cut down.\""],
      [[["\"이 나무들 몇 년 됐어요?\" 하고 묻는다", "Ask, \"How old are these trees?\""], 1, ["\"내가 이 동네 온 해에 심었으니 쉰 해.\" 구 회장님이 나무줄기를 쓰다듬는다. \"냄새 난다고 베면 쓰나. 열매만 치우면 되는데.\"", "\"Planted the year I moved here. Fifty years.\" Chair Koo pats a trunk. \"You don't cut a tree for a smell. Just clear the fruit.\""]],
       [["떨어진 열매를 길 가장자리로 쓸어 모은다", "Sweep the fallen fruit to the edge of the path"], 1, ["회장님이 빗자루 하나를 더 들고 나온다. \"젊은 사람이 하니 금방이네.\" 인도가 조금 덜 미끄럽다.", "The chair brings out another broom. \"Goes fast with young hands.\" The sidewalk gets a little less slippery."]],
       [["코를 막고 빠르게 지나간다", "Hold your nose and hurry past"], 0, ["신발 밑창에 열매 냄새가 따라온다.", "The smell follows on the soles of your shoes."]]]],
    [["회장님: \"경로당 식구들은 허리가 안 좋아서 줍기가 힘들어. 열매는 매일 떨어지고.\"", "The chair: \"The folks at the center have bad backs, and fruit falls every day.\""],
      [[["동네 학생과 주민이 요일을 나눠 줍는 줍기 모임을 만들자고 한다", "Suggest a pickup club of students and neighbors taking turns by weekday"], 1, ["경로당 게시판에 표가 붙는다. 월요일은 근처 고등학교 봉사 동아리, 화요일은 빵집 사장님. 토요일 칸에 네 이름이 들어간다.", "A chart goes up on the center's board. Mondays, a nearby high school volunteer club. Tuesdays, the bakery owner. Your name fills Saturday."]],
       ["friend", 1, ["친구가 동아리방 단톡방에 \"은행 줍고 은행 구이 먹자\"를 올린다. 토요일 아침에 일곱 명이 집게를 들고 나타난다.", "Your friend posts \"Pick ginkgo, eat roasted ginkgo\" in the club chat. Seven people show up Saturday morning with tongs."]],
       [["구청이 치우게 두자고 한다", "Suggest leaving it to the district office"], 0, ["\"구청은 한 달에 한 번이야.\" 회장님이 빗자루를 고쳐 쥔다.", "\"The district comes once a month.\" The chair tightens their grip on the broom."]]]],
    [["열매가 한 포대 모였다. 냄새가 지독하다. 회장님: \"이걸 씻어 말려야 먹는데, 맨손으로 만지면 옻처럼 오른다.\"", "A whole sack of fruit. The smell is fierce. The chair: \"You have to wash and dry it to eat it, and bare hands get a rash, like poison ivy.\""],
      [[["고무장갑을 끼고 물에 불려 껍질을 벗겨 내자고 한다", "Suggest rubber gloves and soaking the fruit to slip the pulp off"], 1, ["하룻밤 불린 열매가 물속에서 쉽게 벗겨진다. 하얀 씨가 대야 바닥에 소복하다. 회장님: \"옛날엔 다 이렇게 했지.\"", "After a night's soak, the pulp slides off underwater. White nuts pile at the bottom of the basin. The chair: \"That's how we always did it.\""]],
       [["경로당 마당에 망을 깔아 볕에 말리자고 한다", "Suggest drying them on nets in the center's yard"], 1, ["경로당 마당이 하얀 은행으로 덮인다. 어르신들이 의자를 내놓고 앉아 비둘기를 쫓는 당번을 선다.", "The yard is covered in white nuts. The elders bring out chairs and take turns shooing pigeons."]],
       [["냄새 나는 채로 그냥 포대째 둔다", "Leave it in the sack, smell and all"], 0, ["다음 날 포대 둘레로 냄새가 두 배가 된다. 회장님이 고무장갑을 꺼낸다.", "Next day the smell around the sack has doubled. The chair pulls out rubber gloves."]]]],
    [["말린 은행이 두 바구니. 회장님: \"이걸 어떻게 나눌까. 민원 넣은 집에도 주고 싶은데.\"", "Two baskets of dried ginkgo. The chair: \"How do we share them? I'd like to give some to the people who complained too.\""],
      [[["작은 봉지에 담아 \"올해는 열매를 치웠어요, 고맙습니다\" 쪽지와 함께 골목 집집에 돌린다", "Bag them small with a note, \"We cleared the fruit this year, thank you,\" and deliver door to door"], 1, ["대문 너머로 \"냄새 때문에 미안했어요\" 하는 목소리가 들린다. 민원을 넣었던 집 아이가 다음 줍기 날 나오겠다고 한다.", "Through a gate: \"Sorry I complained about the smell.\" A kid from one of those homes promises to join the next pickup."]],
       [["골목 끝에서 은행을 구워 나누는 날을 잡자고 한다", "Suggest a roasting day at the end of the lane"], 1, ["회장님이 손뼉을 친다. \"경로당에 숯불 화로가 있어.\" 게시판에 날짜가 적힌다.", "The chair claps. \"We have a charcoal brazier at the center.\" A date goes up on the board."]],
       [["시장에 팔아 경로당 간식비로 쓰자고 한다", "Suggest selling them at market for the center's snack fund"], 0, ["\"동네 나무에서 난 걸 동네에 팔기는 좀.\" 회장님이 고개를 젓는다.", "\"Selling the neighborhood's own tree back to the neighborhood? No.\" The chair shakes their head."]]]],
    [["은행 굽는 날. 골목 끝 화로에서 은행이 톡톡 터진다. 줍기 모임 사람들, 경로당 어르신들, 민원을 넣었던 이웃들이 종이컵에 은행을 받아 간다.", "Roasting day. Ginkgo pops on the brazier at the end of the lane. The pickup club, the elders, and the neighbors who once complained all take paper cups of roasted nuts."],
      [[["화로 옆에서 은행을 굴리며 같이 굽는다", "Roll the nuts on the brazier alongside the chair"], 1, ["\"너무 많이 먹으면 탈 나. 열 알만.\" 회장님이 종이컵마다 열 알씩 센다. 은행나무 잎이 화로 위로 떨어진다.", "\"Too many and you'll get sick. Ten each.\" The chair counts ten into every cup. A ginkgo leaf drifts onto the brazier."]],
       [["구청 담당자에게 사진과 줍기 모임 표를 보낸다", "Send the district officer photos and the pickup chart"], 1, ["답장이 온다. \"내년에도 나무는 그대로 둡니다. 다른 골목에도 줍기 모임 표를 알려 주세요.\"", "A reply arrives: \"The trees stay next year. Please share your chart with other lanes.\""]],
       [["한 컵만 받아 들고 간다", "Take one cup and leave"], 0, ["뒤에서 은행 터지는 소리와 웃음소리가 이어진다.", "Behind you, nuts pop and laughter carries on."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.ginkgo_leaf) K.bag.ITEMS.ginkgo_leaf = { ic: "🍂", n: ["눌러 말린 은행잎", "A pressed ginkgo leaf"], price: 0, buff: 10, d: ["구 회장님이 두꺼운 책에 눌러 말려 책갈피로 준 은행잎. 들고 있으면 10분 동안 XP +10%.", "A ginkgo leaf Chair Koo pressed in a heavy book and gave you as a bookmark. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("gin:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("ginkgo:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🍂 선화동 은행나무 골목에 노란 잎이 수북하다.", "🍂 Yellow leaves heap up along the Seonhwa-dong ginkgo lane."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "ginkgo"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("ginkgo_leaf", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("은행나무 골목의 가을", "Autumn in the ginkgo lane"));
      if (good) K.life?.add?.("social", 8);
      K.emit("ginkgo", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🍂", color: "#ca8a04", t: L("은행나무 골목의 가을", "Autumn in the ginkgo lane"), m: L(`${S.step + 1}/${N}장, 선화`, `Chapter ${S.step + 1}/${N}, Seonhwa`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "ginkgo"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🍂 은행나무 골목의 가을", "🍂 Autumn in the ginkgo lane"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("선화동 은행나무 골목 경로당 게시판에 줍기 모임 표가 새로 붙었다. 토요일 칸에 아직 네 이름이 있다.", "A fresh pickup chart hangs on the Seonhwa senior center board. Your name is still in the Saturday box."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 대흥, 은행동, 선화에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Daeheung, Eunhaeng, and Seonhwa and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orgi:" + S.step + a) - mix("orgi:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "ginkgo-done";
            p.append(el("p", null, res.gift ? L("화로 불이 사그라들 무렵 회장님이 낡은 책 사이에서 은행잎 하나를 꺼낸다. \"쉰 해 된 나무 잎이야. 책갈피 해.\"", "As the brazier dies down, the chair takes a leaf from between the pages of an old book. \"A leaf from a fifty-year-old tree. Use it as a bookmark.\"") : L("회장님이 빗자루를 들어 흔든다. 노란 잎이 골목에 계속 떨어진다.", "The chair waves the broom. Yellow leaves keep falling in the lane.")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.ginkgo = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
