/* campus-pricetag.js: 🍐 칠판 가격표. 대전역 중앙시장 과일 가게 명 사장님(지어낸 인물)과, 값을 묻기 쑥스러워 그냥 지나가는 젊은 손님들을 위해 가게에 칠판 가격표를 다는 시내 이야기 다섯 장.
   - 버스로 대전역 중앙시장(station-market)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 가격표 없는 가게, 2장 날마다 바뀌는 시세, 3장 계좌이체 돼요, 4장 한 알만 살 수 있나요, 5장 시장 장날. 2장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 chalk_stub(사장님이 준 분필 토막, 버프).
   이벤트 priceTag {step, good, done, warm}
   API: KRPG.priceTag = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.pricetag.v1"  끄기 ?pricetag=0, 시험 ?pricetagany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]pricetag=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.pricetag.v1", ANY = /[?&]pricetagany=1\b/.test(location.search), PLACE = "station-market";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["중앙시장 과일 가게. 사과, 귤, 배가 산처럼 쌓였는데 가격표가 하나도 없다. 대학생 둘이 귤 앞에서 머뭇거리다 그냥 지나간다. 사장님이 혀를 찬다. \"물어보면 되는데, 요즘 애들은 안 물어.\"", "A fruit stall in Jungang Market. Apples, tangerines, and pears are piled high, without a single price tag. Two college students hesitate at the tangerines, then walk on. The owner clicks their tongue. \"They could just ask. Kids these days never ask.\""],
      [[["왜 가격표를 안 다는지 사장님께 묻는다", "Ask the owner why there are no price tags"], 1, ["\"날마다 시세가 달라. 써 붙이면 내일은 거짓말이 돼.\" 명 사장님이 귤 하나를 닦으며 말한다.", "\"Prices change every day. Write one down and tomorrow it's a lie.\" Owner Myeong polishes a tangerine as they talk."]],
       [["손님처럼 귤 한 봉지 값을 물어본다", "Ask the price of a bag of tangerines like a customer"], 1, ["\"오천 원. 두 개 더 넣어 줄게.\" 사장님이 웃는다. 물어보니 이렇게 친절한데, 물어보기까지가 멀다.", "\"Five thousand won. I'll throw in two more.\" The owner smiles. So friendly once you ask, but asking is the hard part."]],
       [["\"요즘 누가 시장에서 사요\" 하고 웃는다", "Laugh, \"Who even shops at markets these days?\""], 0, ["사장님 손이 멈춘다. 귤 한 알이 상자 밖으로 굴러간다.", "The owner's hands stop. A tangerine rolls off the pile."]]]],
    [["명 사장님: \"그래도 매일 써 붙일 순 없잖아. 글씨도 엉망이고.\"", "Owner Myeong: \"But I can't write new tags every day. And my handwriting's a mess.\""],
      [[["과일 상자마다 작은 칠판을 꽂고, 아침마다 분필로 고쳐 쓰자고 한다", "Suggest a small chalkboard on each crate, rewritten in chalk every morning"], 1, ["\"사과 3알 오천 원.\" 쓱 지우고 다시 쓴다. 사장님이 칠판을 보며 고개를 끄덕인다. \"이건 내일도 거짓말이 안 되겠네.\"", "\"3 apples, 5,000 won.\" Wipe and rewrite. The owner nods at the board. \"This won't be a lie tomorrow.\""]],
       ["friend", 1, ["친구가 과일 상자 판자를 잘라 큰 숫자를 끼우는 집게 가격표를 만들어 온다. 숫자만 바꿔 끼우면 된다. 사장님: \"이거 장난감 같네. 좋다.\"", "Your friend cuts crate slats into clip-on price boards with swap-in big numbers. The owner: \"Looks like a toy. I like it.\""]],
       [["간판집에서 가격 간판을 인쇄해 오자고 한다", "Suggest getting printed price signs from a sign shop"], 0, ["사장님이 웃는다. \"배추값 오르면 간판 또 찍어?\"", "The owner laughs. \"And when cabbage prices go up, print another?\""]]]],
    [["칠판을 단 첫 주. 젊은 손님이 귤 한 봉지를 들고 묻는다. \"계좌이체 돼요? 현금이 없어서요.\" 사장님이 휴대폰을 꺼냈다가 다시 넣는다. \"그건 내가 잘 몰라서.\"", "First week with the chalkboards. A young customer holds up a bag of tangerines. \"Can I pay by bank transfer? I don't have cash.\" The owner takes out a phone, then puts it back. \"I don't really know how.\""],
      [[["사장님 휴대폰에 입금 알림 소리를 켜고, 들어온 돈 확인하는 법을 같이 연습한다", "Turn on deposit alerts on the owner's phone and practice checking payments together"], 1, ["띵. \"오천 원 입금.\" 사장님이 화면을 손님에게 보여 준다. \"들어왔네!\" 두 번째부터는 혼자 한다.", "Ding. \"5,000 won received.\" The owner shows the screen to the customer. \"It came in!\" From the second time on, they manage alone."]],
       [["계좌번호를 칠판 아래 크게 적어 둔다", "Write the account number in big letters under the board"], 1, ["손님들이 칠판을 보고 바로 보낸다. 사장님은 저녁에 통장을 보고 놀란다. \"오늘 이렇게 팔았어?\"", "Customers read the board and send it straight away. In the evening, the owner checks the account, amazed. \"I sold this much today?\""]],
       [["현금만 받아도 괜찮다고 한다", "Say cash only is fine"], 0, ["그날 오후, 손님 셋이 귤을 내려놓고 간다.", "That afternoon, three customers put the tangerines back and leave."]]]],
    [["혼자 사는 손님이 사과 앞에서 망설인다. \"한 알만은 안 돼요? 세 알이면 다 못 먹어서.\" 사장님이 곤란한 얼굴이다. \"원래 세 알씩인데.\"", "A customer who lives alone hesitates at the apples. \"Could I buy just one? I can't finish three.\" The owner looks stuck. \"They always go in threes.\""],
      [[["칠판 한쪽에 '한 알도 팝니다' 칸을 만들자고 한다", "Suggest a corner of the board that says 'Sold by the piece too'"], 1, ["\"사과 1알 이천 원.\" 다음 날 자취생들이 한 알씩 사 간다. 저녁에 사장님이 칠판을 보며 웃는다. \"한 알이 모이니까 한 상자네.\"", "\"1 apple, 2,000 won.\" Next day students living alone buy one apiece. By evening the owner laughs at the board. \"One at a time adds up to a crate.\""]],
       [["여러 과일을 한 알씩 섞은 '한 주 꾸러미'를 만들자고 한다", "Suggest a 'week bundle' with one of each fruit"], 1, ["사과 하나, 배 하나, 귤 셋. 봉지에 \"월화수목금\"이라고 쓴다. 손님이 \"이거 좋다\" 하며 두 봉지를 산다.", "One apple, one pear, three tangerines. The bag says \"Mon to Fri.\" A customer says, \"Love this,\" and buys two."]],
       [["세 알씩 파는 게 원칙이라고 한다", "Say threes is the rule"], 0, ["손님이 사과를 내려놓는다. 옆 편의점에 낱개 사과가 있다.", "The customer puts the apple down. The convenience store next door sells singles."]]]],
    [["장날. 시장 입구부터 사람이 붐빈다. 명 사장님 가게 칠판 앞에 젊은 손님들이 줄을 섰다. 옆 가게 사장님들이 기웃거린다. \"그 칠판 어디서 샀어?\"", "Market day. Crowds from the entrance on. Young customers line up at Owner Myeong's chalkboards. Neighboring owners peek over. \"Where'd you get those boards?\""],
      [[["남은 칠판을 옆 가게들에 나눠 주고 쓰는 법을 같이 알려 준다", "Hand the spare boards to neighboring stalls and show them how"], 1, ["채소 가게, 떡집, 생선 가게에 칠판이 걸린다. 골목 끝까지 분필 글씨가 이어진다.", "The vegetable stand, the rice cake shop, and the fish stall put up boards. Chalk lettering runs to the end of the alley."]],
       [["사장님이 칠판 한쪽에 오늘 맛있는 과일을 한 줄 적게 한다", "Have the owner add one line about today's tastiest fruit"], 1, ["\"오늘은 배가 달아요. 사장 보증.\" 배 상자가 먼저 빈다. 사장님이 분필을 귀에 꽂는다.", "\"The pears are sweet today. Owner's guarantee.\" The pear crate empties first. The owner tucks the chalk behind an ear."]],
       [["손님이 많으니 값을 조금 올리자고 한다", "Suggest raising prices a little since it's busy"], 0, ["사장님이 칠판을 본다. \"써 놓은 값을 내가 어겨?\"", "The owner looks at the board. \"Go back on the price I wrote?\""]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.chalk_stub) K.bag.ITEMS.chalk_stub = { ic: "🍐", n: ["분필 토막", "A stub of chalk"], price: 0, buff: 10, d: ["명 사장님이 귀에 꽂고 다니던 분필 토막. 들고 있으면 10분 동안 XP +10%.", "The chalk stub Owner Myeong kept tucked behind an ear. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("pri:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("pricetag:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🍐 중앙시장 과일 가게 앞에서 손님들이 값을 못 묻고 지나간다.", "🍐 At a Jungang Market fruit stall, customers walk past without asking prices."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "pricetag"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("chalk_stub", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("칠판 가격표", "The chalkboard price tags"));
      if (good) K.life?.add?.("social", 8);
      K.emit("priceTag", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🍐", color: "#fde047", t: L("칠판 가격표", "The chalkboard price tags"), m: L(`${S.step + 1}/${N}장, 대전역 중앙시장`, `Chapter ${S.step + 1}/${N}, Jungang Market`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "pricetag"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🍐 칠판 가격표", "🍐 The chalkboard price tags"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("중앙시장 골목 끝까지 분필 가격표가 걸려 있다. 명 사장님 칠판 맨 위에 \"오늘은 귤이 달아요\".", "Chalk price boards hang to the end of the Jungang Market alley. At the top of Owner Myeong's board: \"Tangerines are sweet today.\""))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 대전역 중앙시장에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Jungang Market and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orpr:" + S.step + a) - mix("orpr:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "pricetag-done";
            p.append(el("p", null, res.gift ? L("장이 끝나고 사장님이 귀에 꽂았던 분필을 건넨다. \"다 닳았지만 하나 더 쓸 만큼은 남았어.\"", "After the market, the owner hands you the chalk from behind their ear. \"Worn down, but there's one more board left in it.\"") : L("사장님이 칠판을 지우며 손을 흔든다. 내일 시세를 쓸 자리가 비었다.", "The owner waves while wiping the board, clearing space for tomorrow's prices.")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.priceTag = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
