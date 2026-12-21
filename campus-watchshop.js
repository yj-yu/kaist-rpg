/* campus-watchshop.js: 🕰️ 지하상가 시계방의 제자. 대전역 앞 지하상가에서 오십 년 시계를 고친 할아버지(지어낸 인물)가 눈이 침침해져 가게를 이을 제자를 찾는 시내 이야기 다섯 장.
   - 버스로 대전역(station-market)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 작은 나사, 2장 밀린 수리표, 3장 제자 찾기(친구 부탁), 4장 첫 수리, 5장 간판 아래 이름 하나 더.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 wind_key(태엽 열쇠, 버프).
   이벤트 watchShop {step, good, done, warm}
   API: KRPG.watchShop = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.watchshop.v1"  끄기 ?watchshop=0, 시험 ?watchshopany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]watchshop=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.watchshop.v1", ANY = /[?&]watchshopany=1\b/.test(location.search), PLACE = "station-market";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["대전역 앞 지하상가 끝, 한 평짜리 시계방. 벽에 걸린 시계 서른 개가 조금씩 다른 시각을 가리킨다. 할아버지가 확대경을 쓰고 나사 하나를 한참 쫓다가 놓친다. \"요새 이게 안 보여.\"", "At the far end of the underground arcade by Daejeon Station, a one-pyeong watch shop. Thirty clocks on the wall, each a little off. Grandpa, loupe on, chases a tiny screw for ages and loses it. \"Can't see these anymore.\""],
      [[["휴대폰 불빛으로 바닥을 비춰 나사를 찾는다", "Light up the floor with your phone to find the screw"], 1, ["작업대 다리 옆에서 반짝. 할아버지가 핀셋으로 집으며 웃는다. \"젊은 눈이 좋긴 좋다.\"", "A glint by the bench leg. Grandpa picks it up with tweezers and smiles. \"Young eyes are something.\""]],
       [["벽시계들이 왜 다 다른지 묻는다", "Ask why the clocks all show different times"], 1, ["\"주인마다 맞춰 달라는 시각이 달라. 오 분 빠르게, 삼 분 늦게. 다 사정이 있지.\"", "\"Every owner wants theirs set differently. Five fast, three slow. Everyone has their reasons.\""]],
       [["\"요즘 누가 시계를 고쳐요?\"", "\"Who even fixes watches these days?\""], 0, ["할아버지가 확대경을 벗는다. \"고칠 게 있으면 고치는 거지.\" 말끝이 짧다.", "Grandpa takes off the loupe. \"If it can be fixed, you fix it.\" Short answer."]]]],
    [["다시 들르니 작업대 옆에 수리표가 수북하다. 할아버지가 한숨을 쉰다. \"한 달 밀렸어. 손님들이 기다려 주긴 하는데.\"", "Next visit, repair tickets are piled by the bench. Grandpa sighs. \"A month behind. The customers are patient, but still.\""],
      [[["수리표를 급한 순서로 같이 정리한다", "Sort the tickets by urgency together"], 1, ["'다음 주 결혼식', '아버지 유품', '그냥 건전지'. 건전지 표가 열두 장이다. 할아버지가 웃는다. \"이건 금방이지.\"", "'Wedding next week', 'Father's keepsake', 'Just a battery'. Twelve battery tickets. Grandpa laughs. \"Those are quick.\""]],
       [["건전지 교체는 내가 해 보겠다고 한다", "Offer to do the battery swaps yourself"], 1, ["할아버지가 뒷뚜껑 따개를 건넨다. 세 개째부터 손이 익는다. \"오, 손끝이 있네.\"", "Grandpa hands you a case opener. By the third one your hands get it. \"Oh, you've got fingers for this.\""]],
       [["손님들한테 그냥 기다리라고 하자고 한다", "Suggest just telling customers to wait"], 0, ["\"기다리는 것도 한계가 있어.\" 할아버지가 수리표를 다시 집어 든다.", "\"Patience has limits.\" Grandpa picks the tickets back up."]]]],
    [["할아버지가 털어놓는다. \"가게 이을 사람이 있으면 좋겠어. 기술은 가르치면 되는데, 시계 좋아하는 사람이 없어.\"", "Grandpa admits it. \"I wish someone would take over. I can teach the skills, but nobody loves watches anymore.\""],
      [[["학교 공작 동아리에 공고를 붙인다", "Post a notice in a campus maker club"], 1, ["'오십 년 시계방에서 제자 구함. 손이 작고 참을성 많은 분.' 동아리 단톡방이 잠깐 시끄러워진다.", "'Fifty-year watch shop seeks an apprentice. Small hands, lots of patience.' The club chat lights up for a while."]],
       ["friend", 1, ["친구가 아는 공업고등학교 후배 이야기를 꺼낸다. 시계를 분해했다가 혼난 적이 있다는 아이. \"걔 딱이야.\" 다음 날 그 아이가 지하상가 계단을 내려온다.", "Your friend mentions a junior from a technical high school, a kid who once got scolded for taking a watch apart. \"Perfect fit.\" The next day the kid comes down the arcade stairs."]],
       [["\"요즘 애들은 안 할 거예요\"", "\"Kids these days won't do it\""], 0, ["할아버지가 고개를 끄덕이지만 눈은 계단 쪽을 본다.", "Grandpa nods, but their eyes drift to the stairs."]]]],
    [["제자가 된 고등학생이 첫 수리를 맡았다. 결혼식 날 찰 아버지 시계. 손이 떨려 태엽이 두 번 튄다. 할아버지는 말없이 지켜본다.", "The high schooler turned apprentice takes the first real job: a father's watch for a wedding day. Hands shaking, the spring jumps out twice. Grandpa watches in silence."],
      [[["옆에서 숨 고르는 박자를 같이 세어 준다", "Count breaths with them, quietly"], 1, ["하나, 둘, 셋. 세 번째에 태엽이 제자리에 들어간다. 째깍. 할아버지가 처음으로 박수를 친다.", "One, two, three. On the third try the spring settles in. Tick. Grandpa claps for the first time."]],
       [["대신 해 주겠다고 손을 뻗는다", "Reach over to do it for them"], 0, ["할아버지가 손을 막는다. \"지금 해 줘 버리면 평생 못 해.\"", "Grandpa stops your hand. \"Do it for them now and they never will.\""]],
       [["할아버지께 첫 수리 때 이야기를 여쭌다", "Ask Grandpa about their own first repair"], 1, ["\"나는 다섯 번 튀었어.\" 제자가 웃음을 터뜨리고, 그다음엔 손이 떨리지 않는다.", "\"Mine jumped five times.\" The apprentice bursts out laughing, and after that the hands are steady."]]]],
    [["시계방 간판 아래 작은 종이가 붙었다. 할아버지 이름 옆에 제자 이름 하나. 벽시계 서른 개가 이번엔 모두 같은 시각이다.", "A small slip is taped under the shop sign: the apprentice's name beside Grandpa's. The thirty clocks on the wall all show the same time now."],
      [[["둘이 나란히 선 사진을 찍어 준다", "Take a photo of the two side by side"], 1, ["\"하나, 둘.\" 셔터 소리에 맞춰 벽시계들이 정각을 친다. 할아버지가 작은 태엽 열쇠를 건넨다. \"학생 몫.\"", "\"One, two.\" The clocks strike the hour right on the shutter. Grandpa hands you a small winding key. \"Yours.\""]],
       [["다음 손님 수리표를 제자에게 건넨다", "Hand the next repair ticket to the apprentice"], 1, ["제자가 수리표를 받아 들고 확대경을 쓴다. 할아버지가 의자를 한 칸 뒤로 뺀다.", "The apprentice takes the ticket and puts on the loupe. Grandpa scoots their chair back a notch."]],
       [["시계는 휴대폰으로 보면 된다고 농담한다", "Joke that phones tell time anyway"], 0, ["제자가 정색한다. \"그건 시계가 아니라 숫자예요.\" 할아버지가 크게 웃는다.", "The apprentice frowns. \"That's not a clock, it's just numbers.\" Grandpa roars with laughter."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.wind_key) K.bag.ITEMS.wind_key = { ic: "🗝️", n: ["태엽 열쇠", "Winding key"], price: 0, buff: 10, d: ["지하상가 시계방 할아버지가 준 작은 태엽 열쇠. 들고 있으면 10분 동안 XP +10%.", "A small winding key from the arcade watchmaker. Hold it for +10% XP for 10 minutes."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("watchshop1:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("watchshop2:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🕰️ 지하상가 끝 시계방에서 째깍 소리가 새어 나온다.", "🕰️ Ticking drifts out of a watch shop at the end of the underground arcade."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "watchshop"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("wind_key", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("지하상가 시계방의 제자", "The watchmaker's apprentice"));
      if (good) K.life?.add?.("social", 8);
      K.emit("watchshop", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🕰️", color: "#8a7a5a", t: L("지하상가 시계방의 제자", "The watchmaker's apprentice"), m: L(`${S.step + 1}/${N}장, 대전역`, `Chapter ${S.step + 1}/${N}, Daejeon Station`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "watchshop"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, "🕰️ " + L("지하상가 시계방의 제자", "The watchmaker's apprentice"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("시계방 벽시계 서른 개가 같은 시각을 가리킨다. 간판 아래 이름이 둘.", "Thirty wall clocks show the same time. Two names under the sign."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 대전역에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Daejeon Station and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("watchshop3:" + S.step + a) - mix("watchshop3:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "watchshop-done";
            p.append(el("p", null, res.gift ? L("태엽 열쇠를 가방에 넣었다. \"시계는 감아 줘야 가. 사람도 그래.\"", "You tuck the winding key into your bag. \"A watch runs when you wind it. People too.\"") : L("지하상가에 째깍 소리가 두 겹으로 울린다.", "The ticking in the arcade comes in two layers now.")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.watchShop = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
