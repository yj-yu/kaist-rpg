/* campus-knifegrind.js: 🔪 장날 칼갈이. 유성 5일장 귀퉁이에서 사십 년째 숫돌로 칼을 가는 석 씨(지어낸 인물)와, 줄이 엉키고 허리는 아프고 배울 사람은 없는 칼갈이 자리를 함께 다시 세우는 시내 이야기 다섯 장.
   - 버스로 유성 도심(yuseong-center)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 숫돌 소리, 2장 뒤섞인 칼, 3장 아픈 허리, 4장 배우고 싶은 사람, 5장 칼 가는 장날. 2장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 whetstone(석 씨가 준 작은 숫돌, 버프).
   이벤트 knifeGrind {step, good, done, warm}
   API: KRPG.knifeGrind = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.knifegrind.v1"  끄기 ?knifegrind=0, 시험 ?knifegrindany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]knifegrind=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.knifegrind.v1", ANY = /[?&]knifegrindany=1\b/.test(location.search), PLACE = "yuseong-center";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["유성 5일장 귀퉁이. 쓱, 쓱. 숫돌에 칼 가는 소리가 장터 소음 사이로 또렷하다. 낮은 의자에 앉은 어르신 앞에 신문지에 싼 칼이 스무 자루 쌓였다. \"오늘 안에 다 갈 수 있으려나.\"", "A corner of the Yuseong five-day market. Swish, swish. The sound of a blade on a whetstone cuts through the market noise. Twenty newspaper-wrapped knives are piled in front of an elder on a low stool. \"Not sure I'll finish these today.\""],
      [[["옆에 쪼그려 앉아 칼 가는 모습을 지켜본다", "Crouch beside them and watch the sharpening"], 1, ["석 씨가 칼날을 햇빛에 비춰 보인다. \"반짝이는 줄이 없어야 다 간 거야.\" 칼끝에서 빛이 사라진다.", "Seok holds the blade up to the sun. \"When the shiny line's gone, it's done.\" The glint at the edge disappears."]],
       [["\"칼이 왜 이렇게 많아요?\" 하고 묻는다", "Ask, \"Why so many knives?\""], 1, ["\"유성 식당들 칼이 다 여기로 와. 사십 년째야.\" 석 씨가 칼 하나를 집는다. \"이건 국밥집, 이건 횟집.\"", "\"Every restaurant knife in Yuseong comes here. Forty years now.\" Seok picks one up. \"This is the soup place's, this is the sashimi bar's.\""]],
       [["요즘은 칼갈이 기계가 있지 않냐고 한다", "Say there are knife sharpening machines nowadays"], 0, ["석 씨가 웃는다. \"기계는 칼을 깎아. 나는 칼을 세우고.\"", "Seok laughs. \"Machines grind the knife away. I set the edge.\""]]]],
    [["점심 무렵, 식당 사장님 둘이 동시에 칼을 찾으러 온다. 신문지 꾸러미가 다 비슷하다. 석 씨가 이마를 짚는다. \"어느 게 누구 거더라.\"", "Around lunch, two restaurant owners come for their knives at once. The newspaper bundles all look alike. Seok rubs their forehead. \"Which one was whose?\""],
      [[["빨래집게에 번호를 적어 칼마다 집고, 맡긴 사람에게 같은 번호 쪽지를 준다", "Number clothespins, clip one to each knife, and hand the owner a matching slip"], 1, ["\"7번이요.\" 7번 집게가 달린 칼이 바로 나온다. 석 씨가 집게를 만지작거린다. \"이걸 왜 사십 년 동안 몰랐지.\"", "\"Number 7.\" The knife with clip 7 comes right out. Seok fiddles with a clip. \"How did I not think of this in forty years?\""]],
       ["friend", 1, ["친구가 맡긴 시간, 이름, 칼 종류를 적는 작은 장부를 만들어 온다. 석 씨가 돋보기를 쓰고 한 줄씩 읽는다. \"글씨 크게 써 줘서 고맙네.\"", "Your friend makes a little ledger with drop-off time, name, and knife type. Seok reads it line by line through reading glasses. \"Thanks for writing big.\""]],
       [["칼끼리 그냥 비교해 보면 알 거라고 한다", "Say they can just compare the knives"], 0, ["두 사장님이 같은 칼을 서로 자기 거라고 한다. 석 씨가 한숨을 쉰다.", "Both owners claim the same knife. Seok sighs."]]]],
    [["오후가 되자 석 씨가 허리를 두드리며 일어선다. 낮은 의자에 하루 종일 구부리고 앉아 있었다. \"요즘은 반나절이면 허리가 끊어져.\"", "By afternoon Seok stands, pounding their lower back. A whole day hunched on the low stool. \"These days my back gives out by noon.\""],
      [[["숫돌 받침을 무릎 높이로 올리는 나무 받침대를 만들어 보자고 한다", "Suggest building a wooden stand to raise the whetstone to knee height"], 1, ["옆 가게 목수 사장님이 자투리 나무로 받침을 짜 준다. 석 씨가 허리를 편 채 칼을 간다. \"세상에, 이게 되네.\"", "The carpenter at the next stall knocks one together from scraps. Seok sharpens with a straight back. \"Well I'll be. It works.\""]],
       [["한 시간마다 알람을 맞추고 같이 기지개를 켜자고 한다", "Set an hourly alarm and stretch together"], 1, ["알람이 울리면 석 씨와 옆 가게 사람들이 다 같이 기지개를 켠다. 장터 한구석이 체조장이 된다.", "When it rings, Seok and the neighboring stall keepers all stretch. One corner of the market becomes a gym."]],
       [["파스를 사다 드린다", "Buy them a pain-relief patch"], 0, ["석 씨가 고맙다며 붙인다. 다음 장날에도 허리를 두드린다.", "Seok thanks you and puts it on. Next market day, the back pounding continues."]]]],
    [["칼을 찾으러 온 젊은 요리사가 머뭇거린다. \"저, 칼 가는 거 배울 수 있을까요? 학원에선 기계만 써서요.\" 석 씨가 놀란 눈으로 본다.", "A young cook picking up a knife hesitates. \"Um, could I learn to sharpen? Culinary school only uses machines.\" Seok looks up, surprised."],
      [[["장날마다 한 시간씩, 석 씨 옆에서 칼 한 자루를 처음부터 끝까지 갈아 보게 하자고 한다", "Suggest an hour each market day where the cook sharpens one knife start to finish beside Seok"], 1, ["첫날 요리사 칼에는 반짝이는 줄이 남는다. 셋째 장날, 석 씨가 칼날을 햇빛에 비춰 보고 고개를 끄덕인다.", "The first day, the cook's knife still has a shiny line. By the third market day, Seok holds it to the sun and nods."]],
       [["석 씨가 칼 가는 소리를 녹음해 각도와 속도를 같이 적어 둔다", "Record Seok's sharpening sound and note the angle and speed"], 1, ["\"쓱, 쓱, 한 번에 손가락 두 마디.\" 요리사가 녹음을 들으며 따라 한다. 소리가 점점 닮아 간다.", "\"Swish, swish, two finger joints per stroke.\" The cook plays it back and follows along. The sounds start to match."]],
       [["\"요즘 누가 손으로 갈아요\" 하고 말린다", "Talk them out of it: \"Who sharpens by hand anymore?\""], 0, ["요리사가 칼을 받아 들고 간다. 석 씨가 숫돌에 물을 붓는다.", "The cook takes the knife and leaves. Seok pours water on the stone."]]]],
    [["장날 아침, 석 씨 자리 앞에 칼을 든 사람들이 줄을 섰다. 받침대 두 개, 숫돌 두 개. 오늘은 요리사가 옆자리에 앉는다.", "Market morning. A line of people holding knives forms at Seok's spot. Two stands, two whetstones. Today the cook sits in the second seat."],
      [[["줄 선 사람들에게 번호 집게를 나눠 주고, 요리사 쪽으로도 줄을 나눈다", "Hand out numbered clips and split the line toward the cook too"], 1, ["줄이 반으로 준다. 쓱, 쓱. 두 숫돌 소리가 박자를 맞춘다. 석 씨가 요리사가 간 칼을 비춰 보고 손님에게 건넨다. \"이 칼, 내 것보다 낫네.\"", "The line halves. Swish, swish, the two stones keep time. Seok checks a knife the cook sharpened and hands it over. \"Better than mine.\""]],
       [["손님들에게 칼 갈아진 걸 종이 한 장으로 확인하는 법을 보여 준다", "Show customers how to test a sharp edge on a sheet of paper"], 1, ["종이가 소리 없이 갈라진다. 구경하던 아이들이 \"와\" 한다. 다음 손님이 자기 칼로도 해 보자고 한다.", "The paper parts without a sound. Watching kids go \"Whoa.\" The next customer wants to try with their own knife."]],
       [["사람이 많으니 대충 빨리 갈자고 한다", "Suggest a quick rough job since it's busy"], 0, ["석 씨가 손을 멈춘다. \"대충 간 칼은 손을 베.\"", "Seok stops. \"A rushed edge cuts the cook.\""]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.whetstone) K.bag.ITEMS.whetstone = { ic: "🔪", n: ["작은 숫돌", "A small whetstone"], price: 0, buff: 10, d: ["석 씨가 사십 년 쓰다 닳은 숫돌 귀퉁이를 잘라 준 것. 들고 있으면 10분 동안 XP +10%.", "A corner of the whetstone Seok wore down over forty years. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("kni:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("knifegrind:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🔪 유성 장터 귀퉁이에서 쓱, 쓱, 칼 가는 소리가 들린다.", "🔪 Swish, swish: a knife on a whetstone in a corner of the Yuseong market."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "knifegrind"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("whetstone", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("장날 칼갈이", "The market-day knife sharpener"));
      if (good) K.life?.add?.("social", 8);
      K.emit("knifeGrind", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🔪", color: "#cbd5e1", t: L("장날 칼갈이", "The market-day knife sharpener"), m: L(`${S.step + 1}/${N}장, 유성 도심`, `Chapter ${S.step + 1}/${N}, Yuseong`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "knifegrind"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🔪 장날 칼갈이", "🔪 The market-day knife sharpener"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("유성 장날이면 귀퉁이에서 숫돌 소리가 두 겹으로 들린다. 칼마다 번호 집게가 달려 있다.", "On Yuseong market days, the whetstone sound comes in two layers. Every knife wears a numbered clip."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 유성 도심에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Yuseong and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orkn:" + S.step + a) - mix("orkn:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "knifegrind-done";
            p.append(el("p", null, res.gift ? L("장이 파하고 석 씨가 손바닥만 한 숫돌 조각을 건넨다. \"사십 년 쓴 거야. 무딘 날 있으면 이걸로.\"", "After the market, Seok hands you a palm-sized piece of whetstone. \"Forty years on this. Use it on anything dull.\"") : L("석 씨가 숫돌을 닦으며 손을 흔든다. 옆자리에서 요리사가 칼을 비춰 본다.", "Seok waves while wiping the stone. In the next seat, the cook holds a blade to the light.")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.knifeGrind = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
