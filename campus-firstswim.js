/* campus-firstswim.js: 🛟 일흔둘의 첫 수영. 도안동 체육센터 저녁 수영반에서, 손녀와 바다에 가기 전에 물에 뜨는 법을 배우고 싶은 임 할머니(지어낸 인물)를 돕는 시내 이야기 다섯 장.
   - 버스로 도안, 관저(doan-gwanjeo)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 수영장 가장자리, 2장 숨 참기, 3장 뜨기, 4장 킥판, 5장 25미터. 2장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 flower_cap(할머니가 준 꽃무늬 수영모, 버프).
   이벤트 firstSwim {step, good, done, warm}
   API: KRPG.firstSwim = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.firstswim.v1"  끄기 ?firstswim=0, 시험 ?firstswimany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]firstswim=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.firstswim.v1", ANY = /[?&]firstswimany=1\b/.test(location.search), PLACE = "doan-gwanjeo";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["도안동 체육센터 저녁 수영장. 꽃무늬 수영모를 쓴 할머니가 사다리를 붙잡고 발끝만 물에 담근 채 십 분째 서 있다. 강사님이 다른 줄을 봐 주느라 바쁘다.", "The evening pool at the Doan-dong sports center. A grandmother in a flowered swim cap has stood at the ladder for ten minutes, only their toes in the water. The instructor is busy with another lane."],
      [[["옆 레인에서 \"물 따뜻해요\" 하고 말을 건다", "Call over from the next lane, \"The water's warm\""], 1, ["\"따뜻하면 뭐 해, 무서운데.\" 임 할머니가 웃는다. \"손녀가 여름에 바다 가재. 그 전에 물에 한 번은 떠 보고 싶어.\"", "\"Warm doesn't help when you're scared.\" Grandma Im laughs. \"My granddaughter wants to go to the sea this summer. I'd like to float just once before then.\""]],
       [["사다리 옆에 서서 같이 한 칸씩 내려가자고 한다", "Stand by the ladder and offer to go down one rung at a time together"], 1, ["한 칸, 또 한 칸. 물이 허리까지 오자 할머니가 숨을 내쉰다. \"바닥이 있네.\"", "One rung, then another. When the water reaches their waist, Grandma exhales. \"There's a floor.\""]],
       [["내 운동하러 레인 끝으로 간다", "Head to the end of the lane for your own workout"], 0, ["턴을 하고 돌아봐도 할머니는 아직 사다리에 있다.", "When you turn at the wall, Grandma's still at the ladder."]]]],
    [["얕은 쪽. 할머니가 얼굴을 물에 대자마자 들어 올린다. \"코로 물이 들어가.\"", "The shallow end. Grandma puts their face in the water and jerks it right back up. \"Water goes up my nose.\""],
      [[["물속에서 코로 \"음\" 하고 숨을 내뱉는 연습부터 같이 한다", "Practice humming out through the nose underwater together"], 1, ["\"음, 파!\" 둘이 번갈아 한다. 다섯 번째엔 할머니 머리 위로 거품이 보글보글 올라온다. \"어, 안 들어가네!\"", "\"Hmm, pah!\" You take turns. On the fifth try bubbles rise over their cap. \"Oh, nothing went in!\""]],
       ["friend", 1, ["친구가 물속에서 손가락으로 숫자를 보여 주고 할머니가 맞히는 놀이를 한다. 할머니가 눈을 뜨고 물속을 본다. \"셋!\"", "Your friend holds up fingers underwater and Grandma guesses the number. Grandma opens their eyes under the surface. \"Three!\""]],
       [["\"그냥 참으시면 돼요\" 한다", "Say, \"Just hold your breath\""], 0, ["할머니가 숨을 꾹 참다 콜록거린다. 사다리 쪽을 다시 본다.", "Grandma holds their breath, then coughs, and glances back at the ladder."]]]],
    [["다음은 뜨기. 할머니가 몸을 눕히려다 엉덩이부터 가라앉는다. \"난 무거워서 안 뜨나 봐.\"", "Next, floating. Grandma tries to lie back and sinks hips first. \"I must be too heavy to float.\""],
      [[["등 밑을 손바닥으로 받치고 귀를 물에 대라고 한다", "Support their back with your palm and tell them to put their ears in the water"], 1, ["귀가 잠기자 몸이 수평이 된다. 받친 손을 살짝 떼도 할머니가 떠 있다. 천장을 보며 \"하늘이 보이네\" 한다.", "With their ears under, their body levels out. You ease your hand away and Grandma stays up, gazing at the ceiling. \"I can see the sky.\""]],
       [["숨을 크게 들이쉬면 몸이 더 잘 뜬다고 알려 준다", "Tell them a big breath in makes you float better"], 1, ["할머니가 크게 숨을 들이쉬자 가슴이 물 위로 올라온다. \"폐가 풍선이었네.\"", "Grandma breathes in deep and their chest rises. \"My lungs were balloons all along.\""]],
       [["\"힘을 줘서 버티세요\" 한다", "Say, \"Tense up and hold it\""], 0, ["힘을 줄수록 더 가라앉는다. 할머니가 일어나 물을 털어 낸다.", "The tighter Grandma gets, the faster Grandma sinks. Grandma stands and shakes off the water."]]]],
    [["킥판을 잡고 발차기. 할머니 무릎이 자꾸 굽어 물만 튄다. 옆 레인 아이들이 쳐다본다.", "Kickboard and kicks. Their knees keep bending, just splashing. Kids in the next lane stare."],
      [[["무릎 말고 허벅지부터 차라고, 같이 벽 잡고 해 본다", "Hold the wall together and show them to kick from the thigh, not the knee"], 1, ["벽을 잡고 둘이 나란히 찬다. 물보라가 작아지고 몸이 앞으로 나간다. 할머니가 킥판을 다시 잡는다.", "Side by side at the wall, you kick together. The splash shrinks and Grandma starts to move forward. Grandma picks the kickboard back up."]],
       [["쳐다보는 아이들에게 같이 하자고 한다", "Invite the staring kids to join in"], 1, ["아이 둘이 킥판을 들고 온다. 셋이 나란히 발차기 시합을 한다. 할머니가 제일 늦지만 제일 크게 웃는다.", "Two kids grab kickboards. The three race side by side. Grandma finishes last and laughs the loudest."]],
       [["오늘은 이만하자고 한다", "Suggest calling it a day"], 0, ["할머니가 킥판을 내려놓는다. \"그래, 나이가 있지.\"", "Grandma sets the kickboard down. \"Yes, well, at my age.\""]]]],
    [["한 달 뒤 마지막 수업. 강사님이 할머니에게 말한다. \"오늘은 킥판 놓고 끝까지 가 봐요.\" 25미터. 레인 끝이 멀다.", "The last class, a month later. The instructor tells them, \"Today, leave the kickboard and go to the end.\" Twenty-five meters. The far wall looks far away."],
      [[["옆 레인에서 나란히 천천히 같이 간다", "Swim slowly alongside them in the next lane"], 1, ["중간에 할머니가 잠깐 멈추고 둥둥 떠서 숨을 고른다. 그리고 다시 간다. 벽을 짚는 순간 수영장에 박수가 터진다.", "Halfway, Grandma stops, floats, catches their breath, and goes on. When their hand touches the wall, the pool erupts in applause."]],
       [["레인 끝에서 손을 내밀고 기다린다", "Wait at the far wall with your hand out"], 1, ["할머니 손끝이 네 손바닥에 닿는다. 수영모를 벗고 \"바다 가도 되겠다\" 한다.", "Their fingertips touch your palm. Grandma pulls off their cap. \"I can go to the sea now.\""]],
       [["샤워실이 붐비기 전에 먼저 나간다", "Leave before the showers get crowded"], 0, ["탈의실 문 너머로 박수 소리가 들린다.", "Applause echoes through the locker room door."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.flower_cap) K.bag.ITEMS.flower_cap = { ic: "🛟", n: ["꽃무늬 수영모", "Flowered swim cap"], price: 0, buff: 10, d: ["임 할머니가 \"바다 갈 때는 새 걸로 쓴다\"며 준 꽃무늬 수영모. 들고 있으면 10분 동안 XP +10%.", "The flowered swim cap Grandma Im gave you, saying, \"I'll wear a new one to the sea.\" +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("fir:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("firstswim:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🛟 도안동 체육센터 앞에서 꽃무늬 수영모를 든 할머니가 손을 흔든다.", "🛟 A grandmother holding a flowered swim cap waves outside the Doan-dong sports center."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "firstswim"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("flower_cap", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("일흔둘의 첫 수영", "First swim at seventy-two"));
      if (good) K.life?.add?.("social", 8);
      K.emit("firstSwim", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🛟", color: "#22d3ee", t: L("일흔둘의 첫 수영", "First swim at seventy-two"), m: L(`${S.step + 1}/${N}장, 도안`, `Chapter ${S.step + 1}/${N}, Doan`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "firstswim"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🛟 일흔둘의 첫 수영", "🛟 First swim at seventy-two"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("도안동 체육센터 저녁 수영장. 임 할머니가 이제 킥판 없이 레인을 오간다. 사다리 앞에서 머뭇거리는 새 수강생에게 \"바닥 있어요\" 하고 말해 준다.", "The Doan-dong evening pool. Grandma Im swims lengths without a kickboard now, and tells a hesitant newcomer at the ladder, \"There's a floor.\""))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 도안, 관저에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Doan and Gwanjeo and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orfi:" + S.step + a) - mix("orfi:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "firstswim-done";
            p.append(el("p", null, res.gift ? L("탈의실 앞에서 할머니가 꽃무늬 수영모를 건넨다. \"바다 갈 때는 새 걸로 쓸 거야. 이건 학생 가져.\"", "Outside the locker room Grandma hands over the flowered cap. \"I'll wear a new one to the sea. You keep this.\"") : L("할머니가 젖은 머리로 손을 흔든다. \"바다 사진 보내 줄게.\"", "Grandma waves, hair still wet. \"I'll send you a photo from the sea.\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.firstSwim = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
