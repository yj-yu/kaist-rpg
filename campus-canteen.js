/* campus-canteen.js: 🍛 공단 식당의 모두의 반찬. 관평 산업단지 공단 식당 사장님(지어낸 인물)이 멀리서 온 새 직원(지어낸 인물)이 밥만 먹는 걸 보고, 모두가 먹을 수 있는 반찬을 만드는 시내 이야기 다섯 장.
   - 버스로 관평(gwanpyeong-jeonmin)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 점심 줄, 2장 맨밥, 3장 레시피 찾기(친구 부탁), 4장 오래된 직원들의 시식, 5장 차림표 한 줄.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 canteen_box(공단 식당 도시락, 버프).
   이벤트 canteen {step, good, done, warm}
   API: KRPG.canteen = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.canteen.v1"  끄기 ?canteen=0, 시험 ?canteenany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]canteen=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.canteen.v1", ANY = /[?&]canteenany=1\b/.test(location.search), PLACE = "gwanpyeong-jeonmin";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["관평 산업단지 공단 식당, 점심 열두 시. 작업복 줄이 문밖까지 늘어섰다. 사장님이 국자를 휘두르며 외친다. \"학생! 서 있지 말고 수저 좀 놔 줘!\"", "Noon at the Gwanpyeong industrial park canteen. A line of work uniforms stretches out the door. The owner waves a ladle. \"Hey, student! Don't just stand there, set out the spoons!\""],
      [[["수저통을 들고 식탁마다 채운다", "Grab the spoon bin and fill every table"], 1, ["\"오, 손 빠르네.\" 사장님이 제육 한 국자를 덤으로 얹어 준다.", "\"Oh, quick hands.\" The owner adds an extra ladle of spicy pork to your tray."]],
       [["줄 끝에 서서 메뉴판을 읽는다", "Get in line and read the menu board"], 1, ["제육, 돼지김치찌개, 동그랑땡. 오늘은 고기가 많은 날이다.", "Spicy pork, pork kimchi stew, meat patties. A heavy-meat day."]],
       [["사람 많다며 그냥 나간다", "Say it's too crowded and leave"], 0, ["문을 나서는데 사장님 목소리가 따라온다. \"다음엔 일찍 와!\"", "As you leave, the owner's voice follows you. \"Come earlier next time!\""]]]],
    [["다시 들른 날, 구석 자리에 새 직원 한 명이 앉아 있다. 식판엔 밥과 김치뿐. 사장님이 작게 말한다. \"멀리서 온 친구야. 돼지고기를 못 먹는 사정이 있대. 맨날 저래.\"", "Next time, a new worker sits in the corner. Just rice and kimchi on the tray. The owner says quietly, \"Came from far away. Can't eat pork, for their own reasons. Every day it's like that.\""],
      [[["옆자리에 앉아 뭘 좋아하는지 묻는다", "Sit beside them and ask what they like"], 1, ["번역 앱을 주고받는다. '콩, 달걀, 닭, 매운 거 좋아해요.' 마지막 말에 둘 다 웃는다.", "You pass a translation app back and forth. 'I like beans, eggs, chicken, spicy food.' You both laugh at the last one."]],
       [["사장님께 반찬 하나만 바꿔 보자고 한다", "Suggest the owner change just one side dish"], 1, ["사장님이 팔짱을 낀다. \"하나쯤이야. 근데 뭘로?\"", "The owner crosses their arms. \"One's doable. But what?\""]],
       [["\"적응하면 먹겠죠\"", "\"They'll get used to it\""], 0, ["사장님이 고개를 젓는다. \"입맛 말고 사정이라니까.\"", "The owner shakes their head. \"It's not taste, it's their reasons.\""]]]],
    [["사장님이 새 반찬을 정하자고 한다. 값은 싸야 하고, 한 번에 백 인분, 매운 걸 좋아하는 사람도 좋아해야 한다.", "The owner wants a new side dish: cheap, a hundred servings at once, and spicy enough for the spice lovers."],
      [[["두부 강정에 고추장 양념을 제안한다", "Suggest crispy tofu with gochujang glaze"], 1, ["\"두부면 싸고 백 인분도 되지.\" 사장님이 수첩에 적는다.", "\"Tofu's cheap and does a hundred servings.\" The owner writes it down."]],
       ["friend", 1, ["친구가 국제 교류 동아리 단톡방에 물어본다. 십 분 만에 레시피 셋이 온다. 그중 하나, 매콤한 병아리콩 볶음에 사장님 눈이 반짝인다.", "Your friend asks the international club chat. Three recipes arrive in ten minutes. One, a spicy chickpea stir-fry, makes the owner's eyes light up."]],
       [["새 직원만 따로 도시락을 싸 주자고 한다", "Suggest a separate lunchbox just for them"], 0, ["새 직원이 손사래를 친다. '혼자 따로 먹는 거 싫어요.'", "The new worker waves it off. 'I don't want to eat apart.'"]]]],
    [["시식 날. 삼십 년 공단 밥 먹은 반장님들이 새 반찬을 의심스럽게 쳐다본다. \"고기 없는 반찬이 무슨 반찬이야.\"", "Tasting day. Foremen with thirty years of canteen lunches eye the new dish suspiciously. \"A side with no meat? What's the point?\""],
      [[["반장님께 눈 감고 한 입 드셔 보시라고 한다", "Ask the foreman to try one bite with eyes closed"], 1, ["반장님이 우물우물하다 눈을 뜬다. \"...밥 한 공기 더.\" 식당이 웃음바다가 된다.", "The foreman chews, then opens their eyes. \"...Another bowl of rice.\" The whole canteen laughs."]],
       [["새 직원이 직접 반찬을 덜어 드리게 한다", "Let the new worker serve the foremen themselves"], 1, ["반장님이 새 직원 이름을 처음으로 부른다. 발음이 틀렸는데, 새 직원이 고쳐 주자 다 같이 따라 한다.", "The foreman says the new worker's name for the first time. Wrong pronunciation; they correct the foreman, and everyone repeats it."]],
       [["반응이 별로면 그만두자고 한다", "Say we drop it if they don't like it"], 0, ["사장님이 국자를 탁 내려놓는다. \"한 번 해 보고 그만두는 게 어딨어.\"", "The owner sets down the ladle with a clack. \"Nobody quits after one try.\""]]]],
    [["공단 식당 차림표 맨 아래에 새 줄이 생겼다. '모두의 반찬: 매일.' 새 직원이 줄 맨 앞에서 식판을 들고 손을 흔든다.", "A new line appears at the bottom of the canteen menu: 'Everyone's side dish: daily.' The new worker waves from the front of the line with a tray."],
      [[["차림표 사진을 찍어 사장님께 보내 드린다", "Photograph the menu board and send it to the owner"], 1, ["답장이 온다. '내일 와. 도시락 싸 놨어.' 다음 날 보자기에 싼 도시락이 기다린다.", "A reply: 'Come tomorrow. Packed you a lunch.' The next day a cloth-wrapped lunchbox is waiting."]],
       [["새 직원과 반장님 사이에 앉는다", "Sit between the new worker and the foreman"], 1, ["반장님이 새 직원 식판에 두부 강정을 하나 더 얹어 준다. \"많이 먹어. 일 힘들어.\"", "The foreman drops an extra piece of tofu on the new worker's tray. \"Eat up. The work's hard.\""]],
       [["오늘은 바빠서 그냥 지나친다", "Too busy today, walk past"], 0, ["창문 너머로 식당 안 웃음소리가 들린다.", "Through the window you hear laughter inside."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.canteen_box) K.bag.ITEMS.canteen_box = { ic: "🍱", n: ["공단 식당 도시락", "Canteen lunchbox"], price: 0, buff: 10, d: ["공단 식당 사장님이 싸 준 도시락. 모두의 반찬이 들어 있다. 들고 있으면 10분 동안 XP +10%.", "A lunchbox from the canteen owner, with everyone's side dish inside. Hold it for +10% XP for 10 minutes."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("canteen1:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("canteen2:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🍛 관평 공단 식당 앞에 작업복 줄이 길다.", "🍛 A long line of work uniforms outside the Gwanpyeong canteen."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "canteen"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("canteen_box", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("공단 식당의 모두의 반찬", "Everyone's side dish at the canteen"));
      if (good) K.life?.add?.("social", 8);
      K.emit("canteen", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🍛", color: "#d98a3e", t: L("공단 식당의 모두의 반찬", "Everyone's side dish at the canteen"), m: L(`${S.step + 1}/${N}장, 관평`, `Chapter ${S.step + 1}/${N}, Gwanpyeong`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "canteen"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, "🍛 " + L("공단 식당의 모두의 반찬", "Everyone's side dish at the canteen"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("공단 식당 차림표 맨 아래에 '모두의 반찬: 매일'.", "At the bottom of the canteen menu: 'Everyone's side dish: daily.'"))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 관평에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Gwanpyeong and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("canteen3:" + S.step + a) - mix("canteen3:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "canteen-done";
            p.append(el("p", null, res.gift ? L("보자기 도시락을 가방에 넣었다. \"반찬 남기면 안 돼.\"", "You tuck the cloth-wrapped lunchbox into your bag. \"Don't leave any side dishes.\"") : L("공단 식당에서 국자 부딪히는 소리가 들린다.", "Ladles clatter inside the canteen.")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.canteen = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
