/* campus-blinklight.js: 🪔 건너편 베란다의 불빛 신호. 갈마동 아파트 아이(지어낸 인물)와 맞은편 동에 사는 할머니가 밤마다 손전등으로 인사를 주고받는 시내 이야기 다섯 장.
   - 버스로 월평 갈마(wolpyeong-galma)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 깜빡이는 불빛, 2장 신호 정하기, 3장 할머니 눈(친구 부탁), 4장 정전 밤, 5장 단지 다리 위에서 만남.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 signal_light(신호 손전등, 버프). 아이는 플레이어를 "대학생 쌤"이라 부른다.
   이벤트 blinkLight {step, good, done, warm}
   API: KRPG.blinkLight = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.blinklight.v1"  끄기 ?blinklight=0, 시험 ?blinklightany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]blinklight=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.blinklight.v1", ANY = /[?&]blinklightany=1\b/.test(location.search), PLACE = "wolpyeong-galma";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["갈마동 아파트 놀이터 저녁. 7층 베란다에서 손전등이 깜빡, 깜빡, 깜빡. 맞은편 동 9층에서도 깜빡, 깜빡. 그네 타던 아이가 손을 흔든다. \"저거 우리 할머니랑 저예요!\"", "Evening at a Galma-dong apartment playground. A flashlight blinks from a 7th-floor balcony: blink, blink, blink. Across the way, the 9th floor answers: blink, blink. A kid on the swing waves. \"That's me and my grandma!\""],
      [[["무슨 뜻인지 물어본다", "Ask what the blinks mean"], 1, ["\"세 번은 '잘 자요', 두 번은 '너도'. 근데 그거밖에 없어요. 더 많이 말하고 싶은데.\" 아이가 입을 삐죽인다.", "\"Three means 'good night', two means 'you too'. But that's all we have. I want to say more.\" The kid pouts."]],
       [["같이 손전등을 흔들어 준다", "Wave your phone light along with them"], 1, ["9층 불빛이 잠깐 멈추더니 네 번 깜빡인다. 아이가 깔깔 웃는다. \"할머니가 '누구야?' 래요. 대학생 쌤이라고 해야겠다.\"", "The 9th-floor light pauses, then blinks four times. The kid giggles. \"Grandma's asking 'who's that?' I'll tell Grandma it's the college teacher.\""]],
       [["전화하면 되지 않냐고 묻는다", "Ask why they don't just call"], 0, ["\"전화는 낮에도 하잖아요. 이건 밤에만 하는 거예요.\" 아이가 손전등을 꼭 쥔다.", "\"We call in the daytime. This is just for nighttime.\" The kid grips the flashlight."]]]],
    [["아이가 공책을 내민다. \"대학생 쌤, 신호 더 만들어 주세요. '밥 먹었어?', '숙제 다 했어', '내일 놀러 와'.\"", "The kid holds out a notebook. \"College teacher, make us more signals. 'Did you eat?', 'Homework's done', 'Come over tomorrow'.\""],
      [[["짧게 길게를 섞는 신호표를 같이 만든다", "Make a signal chart mixing short and long blinks"], 1, ["짧게 길게 섞으니 신호가 열두 개가 된다. 아이가 표를 두 장 베껴 하나는 할머니 우편함에 넣는다.", "Mixing short and long gives twelve signals. The kid copies the chart twice and drops one in Grandma's mailbox."]],
       [["모스 부호를 통째로 가르쳐 준다", "Teach the whole Morse code"], 0, ["알파벳 스물여섯 개에 아이 눈이 빙글빙글 돈다. \"할머니는 영어 몰라요.\"", "Twenty-six letters make the kid's eyes spin. \"Grandma doesn't know English.\""]],
       [["아이가 직접 신호를 정하게 한다", "Let the kid invent the signals"], 1, ["'동그라미 그리기'는 사랑해, '위아래'는 배고파. 규칙은 엉터리인데 할머니는 다 알아듣는다.", "'Draw a circle' means love you, 'up and down' means hungry. Nonsense rules, but Grandma gets every one."]]]],
    [["아이가 시무룩하다. \"할머니가 요즘 신호를 잘 못 봐요. 눈이 침침하시대요.\"", "The kid looks glum. \"Grandma can't see the signals well lately. Grandma says everything looks blurry.\""],
      [[["더 밝고 큰 불빛을 만들어 본다", "Try making a brighter, bigger light"], 1, ["손전등 앞에 하얀 우유 통을 씌우니 불빛이 동그랗게 퍼진다. 9층에서 곧바로 동그라미가 돌아온다.", "A white milk jug over the flashlight spreads the light into a soft globe. A circle comes back from the 9th floor right away."]],
       ["friend", 1, ["친구가 자전거 전조등에 색 셀로판을 붙여 온다. 빨강 노랑 파랑. 색으로 말하니 할머니가 바로 알아본다. 아이가 친구를 '대학생 쌤 2호'라 부른다.", "Your friend brings a bike headlight with colored cellophane: red, yellow, blue. Speaking in colors, Grandma reads it instantly. The kid dubs your friend 'College Teacher No. 2'."]],
       [["그냥 전화로 바꾸자고 한다", "Suggest switching to phone calls"], 0, ["아이가 대답 없이 베란다로 간다. 그날 밤 불빛은 한 번도 안 깜빡인다.", "The kid goes to the balcony without answering. That night the light never blinks."]]]],
    [["단지 전체가 정전이다. 엘리베이터가 멈췄다. 9층 할머니 쪽 창이 캄캄하다. 아이가 울먹인다. \"할머니 괜찮은지 몰라요.\"", "The whole complex loses power. The elevators stop. Grandma's 9th-floor window is pitch dark. The kid is close to tears. \"I don't know if Grandma's okay.\""],
      [[["휴대폰 불빛으로 '괜찮아?' 신호를 보낸다", "Send the 'are you okay?' signal with your phone light"], 1, ["한참 뒤 9층에서 촛불 하나가 동그라미를 그린다. 아이가 소리친다. \"괜찮대요! 사랑한대요!\"", "After a long pause, a single candle draws a circle on the 9th floor. The kid shouts, \"Grandma's okay! Grandma says love you!\""]],
       [["계단으로 9층까지 올라가 본다", "Climb the stairs to the 9th floor"], 1, ["숨을 헐떡이며 문을 두드린다. 할머니가 촛불을 들고 나온다. \"우리 손주 선생님이구나. 들어와, 귤 있어.\"", "Panting, you knock. Grandma opens with a candle. \"You must be my grandkid's teacher. Come in, I have tangerines.\""]],
       [["관리사무소에 맡기고 간다", "Leave it to the management office"], 0, ["관리사무소 전화는 계속 통화 중이다. 아이가 혼자 베란다에서 손전등을 흔든다.", "The office line stays busy. The kid stands alone on the balcony, waving the flashlight."]]]],
    [["단지 축제 날 저녁. 두 동 사이 구름다리에 등이 걸린다. 아이와 할머니가 다리 양 끝에 손전등을 들고 선다.", "Evening of the complex festival. Lanterns hang on the sky bridge between the two buildings. The kid and Grandma stand at each end, flashlights in hand."],
      [[["다리 가운데서 둘이 만나도록 신호를 세어 준다", "Count down the signals so they meet in the middle"], 1, ["\"셋, 둘, 하나!\" 둘이 동시에 동그라미를 그리며 걸어와 다리 가운데서 끌어안는다. 아이가 손전등 하나를 내민다. \"대학생 쌤 거. 우리 신호 알잖아요.\"", "\"Three, two, one!\" Drawing circles, they walk and hug in the middle. The kid hands you a flashlight. \"Yours, college teacher. You know our signals.\""]],
       [["단지 사람들에게도 신호표를 나눠 준다", "Hand out the signal chart to the whole complex"], 1, ["그날 밤 단지 곳곳 베란다에서 동그라미가 그려진다. 할머니가 웃는다. \"이제 동네가 다 수다쟁이네.\"", "That night circles appear on balconies all over the complex. Grandma laughs. \"Now the whole neighborhood's a chatterbox.\""]],
       [["사진만 찍고 돌아간다", "Take a photo and head back"], 0, ["사진 속 다리 위엔 불빛 두 개가 겹쳐 하나로 보인다.", "In the photo, the two lights on the bridge overlap into one."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.signal_light) K.bag.ITEMS.signal_light = { ic: "🔦", n: ["신호 손전등", "Signal flashlight"], price: 0, buff: 10, d: ["갈마동 아이가 준 손전등. 들고 있으면 10분 동안 XP +10%.", "A flashlight from the Galma-dong kid. Hold it for +10% XP for 10 minutes."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("blinklight1:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("blinklight2:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🪔 갈마동 아파트 베란다에서 불빛이 깜빡인다.", "🪔 A light blinks from a Galma-dong apartment balcony."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "blinklight"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("signal_light", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("건너편 베란다의 불빛 신호", "Signals across the balconies"));
      if (good) K.life?.add?.("social", 8);
      K.emit("blinklight", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🪔", color: "#f2c14e", t: L("건너편 베란다의 불빛 신호", "Signals across the balconies"), m: L(`${S.step + 1}/${N}장, 월평 갈마`, `Chapter ${S.step + 1}/${N}, Wolpyeong-Galma`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "blinklight"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, "🪔 " + L("건너편 베란다의 불빛 신호", "Signals across the balconies"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("갈마동 아파트 베란다마다 밤이면 동그라미 불빛이 그려진다.", "At night, light circles appear on balconies across the Galma-dong complex."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 월평 갈마에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Wolpyeong-Galma and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("blinklight3:" + S.step + a) - mix("blinklight3:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "blinklight-done";
            p.append(el("p", null, res.gift ? L("신호 손전등을 가방에 넣었다. 동그라미 하나 그려 본다.", "You tuck the signal flashlight into your bag and draw one circle with it.") : L("9층 베란다에서 동그라미 하나가 그려진다.", "A circle of light appears on the 9th-floor balcony.")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.blinkLight = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
