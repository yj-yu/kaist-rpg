/* campus-nightguard.js: 📷 경비원님의 밤 사진. 탄방동 사무실 빌딩 경비원 문 선생님(지어낸 인물)이 십 년 동안 옥상에서 찍은 밤 도시 사진으로 구청 공모전에 나가는 시내 이야기 다섯 장.
   - 버스로 둔산 탄방(dunsan-tanbang)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 경비실 창가, 2장 공모전 전단, 3장 옥상 촬영, 4장 사진 고르기, 5장 구청 전시.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 night_print(옥상 사진 인화본, 버프).
   이벤트 nightGuard {step, good, done, warm}
   API: KRPG.nightGuard = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.nightguard.v1"  끄기 ?nightguard=0, 시험 ?nightguardany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]nightguard=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.nightguard.v1", ANY = /[?&]nightguardany=1\b/.test(location.search), PLACE = "dunsan-tanbang";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["탄방동 사무실 빌딩 앞. 경비원님이 경비실 창가에서 오래된 카메라 렌즈를 닦고 있다. 창가엔 밤 도시 사진이 빼곡히 붙어 있다.", "Outside an office building in Tanbang-dong. The night guard is wiping an old camera lens in their booth. The window is covered in photos of the city at night."],
      [[["\"이 사진들 직접 찍으신 거예요?\"", "\"Did you take all these?\""], 1, ["\"순찰 돌다 옥상에서요. 십 년 치.\" 경비원 문 선생님이 쑥스럽게 웃는다.", "\"From the roof, on my rounds. Ten years' worth.\" Teacher Moon, the guard, smiles shyly."]],
       [["가장 좋아하는 사진을 묻는다", "Ask which one is their favorite"], 1, ["선생님이 눈 오는 밤 신호등 사진을 가리킨다. \"빨간불이 눈에 번져서 좋아요.\"", "Teacher Moon points to a snowy night with a traffic light. \"I like how the red bleeds into the snow.\""]],
       [["고개만 까딱하고 지나간다", "Nod and walk past"], 0, ["경비실 라디오 소리가 작게 들린다.", "A radio murmurs in the booth."]]]],
    [["\"구청 사진 공모전이 있는데, 경비가 무슨 공모전이냐 싶어서요.\" 선생님이 공모전 전단을 만지작거린다.", "\"There's a district photo contest, but who ever heard of a night guard entering a contest?\" Teacher Moon fiddles with the flyer."],
      [[["\"십 년을 찍으셨으면 자격 충분해요.\"", "\"Ten years of shooting is qualification enough.\""], 1, ["선생님이 전단을 반듯하게 편다. \"그럼… 같이 골라 줄래요?\"", "Teacher Moon smooths the flyer flat. \"Then… will you help me pick?\""]],
       [["\"상금이 얼마예요?\"", "\"How much is the prize?\""], 0, ["\"상금 보고 하는 건 아니고…\" 선생님 말꼬리가 흐려진다.", "\"It's not about the prize…\" Teacher Moon trails off."]],
       [["\"제 친구 사진 동아리에 물어볼게요.\"", "\"I'll ask my friend's photo club.\""], 1, ["\"카이스트 사진 동아리요?\" 선생님이 웃는다. \"평가받으려니 떨리네.\"", "\"A KAIST photo club?\" Teacher Moon laughs. \"Being judged makes me nervous.\""]]]],
    [["밤 열한 시, 옥상. 선생님이 순찰 중에 잠깐 데려왔다. 둔산 불빛이 발밑에 깔려 있다. \"오늘 하나 더 찍어 볼까요?\"", "11 p.m., the roof. Teacher Moon brought you up during their rounds. Dunsan's lights spread at your feet. \"Shall we take one more tonight?\""],
      [[["시청 쪽 긴 노출로 자동차 불빛 줄을 찍자고 한다", "Suggest a long exposure of car light trails by City Hall"], 1, ["삼십 초. 셔터가 닫히자 화면에 빨갛고 하얀 강이 흐른다. 선생님이 \"오\" 한다.", "Thirty seconds. When the shutter closes, a red and white river runs across the screen. \"Oh,\" Teacher Moon says."]],
       [["플래시를 터뜨린다", "Fire the flash"], 0, ["난간만 하얗게 나온다. 선생님이 웃으며 플래시를 끈다.", "Only the railing shows up, blown white. Teacher Moon laughs and switches it off."]],
       [["사진 대신 선생님을 찍는다", "Photograph them instead"], 1, ["카메라를 든 경비원 뒤로 도시가 반짝인다. 선생님이 사진을 한참 본다. \"나를 찍은 건 처음이네.\"", "The city sparkles behind a guard holding a camera. Teacher Moon stares at it a long time. \"First time anyone's photographed me.\""]]]],
    [["공모전에 낼 사진 세 장을 골라야 한다. 경비실 책상에 사진이 펼쳐져 있다.", "Three photos for the contest. They're spread across the booth desk."],
      [[["눈 오는 밤 신호등, 자동차 불빛 강, 옥상의 경비원", "Snowy traffic light, the river of car lights, the guard on the roof"], 1, ["\"내가 좋아하는 거, 우리가 같이 찍은 거, 그리고 나.\" 선생님이 셋을 나란히 놓는다.", "\"The one I love, the one we took together, and me.\" Teacher Moon lines them up."]],
       [["제일 화려한 불꽃놀이 사진 셋", "The three flashiest fireworks shots"], 0, ["\"다른 사람들도 다 불꽃 낼 텐데.\" 선생님이 고개를 갸웃한다.", "\"Everyone else will submit fireworks too.\" Teacher Moon tilts their head."]],
       [["선생님이 고르게 하고 제목만 같이 짓는다", "Let them choose, and just help with titles"], 1, ["제목은 \"순찰 중 1\", \"순찰 중 2\", \"순찰 중 3\". 선생님이 만족스럽게 웃는다.", "Titles: \"On Rounds 1,\" \"On Rounds 2,\" \"On Rounds 3.\" Teacher Moon grins, satisfied."]]]],
    [["구청 로비 전시. 선생님 사진 하나에 \"장려상\" 리본이 붙어 있다. 선생님은 경비 제복 그대로 와서 사진 앞에 서 있다.", "The district office lobby exhibition. One of their photos has an \"Honorable Mention\" ribbon. Teacher Moon came in their guard uniform and stands before it."],
      [[["\"축하드려요, 작가님!\"", "\"Congratulations, photographer!\""], 1, ["\"작가님은 무슨.\" 선생님 귀가 빨개진다. 그래도 그 말을 두 번 따라 해 본다.", "\"Photographer, please.\" Their ears turn red. Still, Teacher Moon repeats the word twice to themselves."]],
       [["사진 앞에서 둘이 기념사진을 찍는다", "Take a picture of the two of you in front of it"], 1, ["선생님이 휴대폰을 받아 들고 웃는다. \"이건 경비실 창문에 붙여야겠다.\"", "Teacher Moon takes the phone and smiles. \"This goes on the booth window.\""]],
       [["상 받은 게 하나뿐이라 아쉽다고 한다", "Say it's a shame only one won"], 0, ["\"하나면 충분해요.\" 선생님이 리본을 손끝으로 만진다.", "\"One is plenty.\" Teacher Moon touches the ribbon with a fingertip."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.night_print) K.bag.ITEMS.night_print = { ic: "🌃", n: ["옥상 밤 사진 인화본", "Rooftop night print"], price: 0, buff: 10, d: ["문 선생님과 같이 찍은 자동차 불빛 강 사진. 들고 있으면 10분 동안 XP +10%.", "The river of car lights you shot with Teacher Moon. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("tw:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("guard:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("📷 탄방동 빌딩 경비실 창가에 밤 사진이 빼곡하다.", "📷 A Tanbang-dong guard booth window is covered in night photos."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "nightguard"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("night_print", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("경비원님의 밤 사진", "The night guard's photos"));
      if (good) K.life?.add?.("social", 8);
      K.emit("nightGuard", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "📷", color: "#5a6fa8", t: L("경비원님의 밤 사진", "The night guard's photos"), m: L(`${S.step + 1}/${N}장, 둔산 탄방`, `Chapter ${S.step + 1}/${N}, Tanbang`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "nightguard"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("📷 경비원님의 밤 사진", "📷 The night guard's photos"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("탄방동 경비실 창가에 장려상 리본과 둘이 찍은 사진이 붙어 있다.", "On the Tanbang-dong booth window: the ribbon, and a photo of the two of you."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 둔산 탄방에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Tanbang and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("ngO:" + S.step + a) - mix("ngO:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "nightguard-done";
            p.append(el("p", null, res.gift ? L("선생님이 봉투 하나를 건넨다. 옥상에서 같이 찍은 불빛 강 사진 인화본. 뒷면에 \"공동 작가에게\".", "Teacher Moon hands you an envelope: a print of the light river you shot together. On the back: \"To my co-photographer.\"") : L("선생님이 제복 모자를 고쳐 쓰고 다시 순찰을 나간다.", "Teacher Moon straightens their cap and heads back out on their rounds.")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.nightGuard = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
