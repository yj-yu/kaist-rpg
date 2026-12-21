/* campus-bojagi.js: 🪡 장날 보자기. 유성 장터 옆 골목 수선집 곽 할머니(지어낸 인물)가 헌 천으로 보자기를 지어 장날 비닐봉지를 줄이는 일을 돕는 시내 이야기 다섯 장.
   - 버스로 유성 도심(yuseong-center)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 날리는 비닐봉지, 2장 천 모으기, 3장 바늘귀, 4장 나눠 주는 방법, 5장 다음 장날. 2장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 bojagi_cloth(할머니가 지어 준 조각 보자기, 버프).
   이벤트 bojagi {step, good, done, warm}
   API: KRPG.bojagi = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.bojagi.v1"  끄기 ?bojagi=0, 시험 ?bojagiany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]bojagi=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.bojagi.v1", ANY = /[?&]bojagiany=1\b/.test(location.search), PLACE = "yuseong-center";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["유성 장날 오후. 바람이 불자 검은 비닐봉지가 골목을 굴러간다. 수선집 유리문 안에서 흰머리 할머니가 재봉틀을 돌리다 혀를 찬다. 작업대에 알록달록한 천 조각이 쌓여 있다.", "Yuseong market day, afternoon. A gust sends black plastic bags tumbling down the alley. Inside a tailor's glass door, a white-haired grandma at a sewing machine clicks their tongue. Colorful fabric scraps are piled on the table."],
      [[["굴러가는 비닐봉지를 주워 들고 들어간다", "Pick up the blowing bags and step inside"], 1, ["\"학생이 줍네.\" 곽 할머니가 천 조각을 들어 보인다. \"이걸로 보자기 지어서 장날 나눠 주려고. 비닐 덜 쓰게.\"", "\"A student picking them up.\" Grandma Kwak holds up a scrap. \"I'm sewing wrapping cloths from these to give out on market days. Fewer plastic bags.\""]],
       [["천 조각으로 뭘 만드시는지 묻는다", "Ask what Grandma's making from the scraps"], 1, ["\"보자기. 옛날엔 장 보러 갈 때 다 이거 들고 갔어.\" 할머니가 네 귀퉁이를 묶어 순식간에 가방을 만든다.", "\"Bojagi. In the old days everyone took one to market.\" Grandma ties the four corners into a bag in a flash."]],
       [["시끄러운 재봉틀 소리를 피해 지나간다", "Walk past the noisy sewing machine"], 0, ["뒤에서 재봉틀 소리가 다다닥 이어진다.", "The machine rattles on behind you."]]]],
    [["할머니: \"천이 모자라. 집에 헌 옷이 많은 데가 어디 없나.\"", "Grandma: \"I'm short on fabric. Is there anywhere with lots of old clothes?\""],
      [[["학기 말 기숙사에 버려지는 옷을 모아 오겠다고 한다", "Offer to collect clothes left behind in the dorms at semester's end"], 1, ["큰 봉투 셋에 티셔츠와 커튼이 가득 찬다. 할머니가 커튼 천을 펼쳐 보더니 \"이건 열 장은 나오겠다\" 한다.", "Three big bags fill with T-shirts and curtains. Grandma spreads a curtain out. \"This alone makes ten.\""]],
       ["friend", 1, ["친구가 동아리방에 \"헌 천 모아요\" 상자를 놓는다. 일주일 만에 상자가 넘친다. 할머니가 친구 손에 사탕을 쥐여 준다.", "Your friend puts a \"Collecting old fabric\" box in the club room. In a week it overflows. Grandma presses candy into your friend's hand."]],
       [["\"새 천을 사시는 게 빠르지 않아요?\" 한다", "Say, \"Wouldn't new fabric be quicker?\""], 0, ["\"새로 사면 그게 무슨 아끼는 거야.\" 할머니가 웃는다.", "\"Buying new isn't saving anything.\" Grandma laughs."]]]],
    [["천은 모였는데 할머니가 바늘귀 앞에서 한참 실을 비빈다. \"눈이 침침해서 실이 안 들어가.\"", "There's fabric now, but Grandma keeps twisting the thread end in front of the needle's eye. \"My eyes are foggy. The thread won't go in.\""],
      [[["실을 대신 꿰어 드리고, 다음엔 쉽게 바늘 몇 개에 미리 꿰어 둔다", "Thread it for them, and prethread a few spare needles"], 1, ["실 꿴 바늘 다섯 개가 바늘꽂이에 나란히 꽂힌다. 할머니가 \"이제 하루는 안 멈추겠다\" 한다.", "Five threaded needles line up in the pincushion. \"Now I won't stop all day,\" Grandma says."]],
       [["철사를 구부려 실 꿰는 도구를 만들어 드린다", "Bend a wire into a needle threader for them"], 1, ["얇은 철사 고리가 바늘귀를 지나 실을 끌고 나온다. 할머니가 혼자 해 보고 손뼉을 친다.", "The thin wire loop pulls the thread through. Grandma tries it alone and claps."]],
       [["\"그냥 다 사서 쓰세요\" 한다", "Say, \"Just buy the bags\""], 0, ["할머니가 대답 없이 다시 실을 비빈다.", "Grandma says nothing and twists the thread again."]]]],
    [["보자기 서른 장이 쌓였다. 할머니: \"그냥 나눠 주면 서랍에 들어가고 끝이야. 어떻게 해야 장날에 들고 올까.\"", "Thirty cloths are stacked. Grandma: \"If I just hand them out, they'll end up in a drawer. How do I get people to bring them on market day?\""],
      [[["상인들과 \"보자기 들고 오면 덤 하나\" 약속을 맺자고 한다", "Suggest a deal with vendors: bring a bojagi, get a little extra"], 1, ["채소 가게, 떡집, 생선 가게가 차례로 고개를 끄덕인다. 가게마다 보자기 그림 스티커가 붙는다.", "The greengrocer, the rice cake shop, and the fishmonger nod one by one. Each stall gets a bojagi sticker."]],
       [["보자기 네 귀 묶는 법을 그림으로 그려 한 장씩 끼워 준다", "Draw how to tie the four corners and tuck a card into each"], 1, ["할머니가 그림을 보고 \"나보다 잘 가르치네\" 한다. 카드 서른 장이 보자기마다 들어간다.", "Grandma looks at the drawing. \"You teach it better than I do.\" Thirty cards go into thirty cloths."]],
       [["장터 입구에서 아무에게나 나눠 준다", "Hand them out to anyone at the market entrance"], 0, ["반은 금방 동나고, 반은 길에 떨어져 있다. 할머니가 하나를 주워 털어 낸다.", "Half are gone in minutes; the other half end up on the ground. Grandma picks one up and shakes it off."]]]],
    [["다음 장날. 장바구니 대신 알록달록한 보자기가 골목에 오간다. 떡집 앞에서 어르신이 보자기를 보여 주고 덤 떡을 받는다. 할머니가 수선집 문 앞 의자에 앉아 있다.", "The next market day. Colorful bojagi move through the alley instead of plastic. At the rice cake stall, an older customer shows a cloth and gets an extra piece. Grandma sits on a chair by the tailor's door."],
      [[["할머니 옆에 앉아 보자기 든 사람을 같이 센다", "Sit with them and count the people carrying bojagi"], 1, ["\"스물하나, 스물둘.\" 할머니가 손가락을 꼽다 웃는다. \"내 평생 장날 중에 오늘이 제일 곱다.\"", "\"Twenty-one, twenty-two.\" Grandma counts on their fingers and laughs. \"Of all my market days, today's the prettiest.\""]],
       [["보자기 행렬을 사진으로 찍어 수선집 유리문에 붙인다", "Photograph the bojagi parade and tape it to the shop's glass door"], 1, ["사진을 본 손님이 들어와 \"저도 하나 지어 주세요\" 한다. 할머니가 재봉틀 앞에 다시 앉는다.", "A passerby sees the photo, comes in, and asks, \"Could you make me one too?\" Grandma sits back down at the machine."]],
       [["장만 보고 바로 버스를 탄다", "Do your shopping and catch the bus"], 0, ["버스 창밖으로 보자기 몇 개가 지나간다.", "A few bojagi pass by the bus window."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.bojagi_cloth) K.bag.ITEMS.bojagi_cloth = { ic: "🪡", n: ["조각 보자기", "Patchwork bojagi"], price: 0, buff: 10, d: ["곽 할머니가 기숙사 커튼 천으로 지어 준 조각 보자기. 네 귀를 묶으면 가방이 된다. 들고 있으면 10분 동안 XP +10%.", "A patchwork wrapping cloth Grandma Kwak sewed from a dorm curtain. Tie the corners and it's a bag. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("boj:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("bojagi:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🪡 유성 장터 옆 골목에서 재봉틀 소리가 들린다.", "🪡 A sewing machine rattles in an alley by the Yuseong market."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "bojagi"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("bojagi_cloth", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("장날 보자기", "Market-day bojagi"));
      if (good) K.life?.add?.("social", 8);
      K.emit("bojagi", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🪡", color: "#f472b6", t: L("장날 보자기", "Market-day bojagi"), m: L(`${S.step + 1}/${N}장, 유성`, `Chapter ${S.step + 1}/${N}, Yuseong`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "bojagi"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🪡 장날 보자기", "🪡 Market-day bojagi"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("유성 장날이면 골목에 알록달록한 보자기가 오간다. 수선집 유리문에 붙은 사진 옆에 새 사진이 늘었다.", "On Yuseong market days, colorful bojagi move through the alley. New photos have joined yours on the tailor's door."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 유성 도심에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to central Yuseong and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orbo:" + S.step + a) - mix("orbo:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "bojagi-done";
            p.append(el("p", null, res.gift ? L("할머니가 작업대 밑에서 보자기 하나를 꺼낸다. 기숙사 커튼 천이다. \"학생 몫은 따로 지어 놨지.\"", "Grandma pulls a cloth from under the table. It's the dorm curtain fabric. \"I made yours separately.\"") : L("할머니가 손을 흔든다. 재봉틀 소리가 골목에 오래 남는다.", "Grandma waves. The sewing machine's rattle lingers in the alley.")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.bojagi = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
