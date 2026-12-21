/* campus-dictation.js: 🐔 니나의 받아쓰기. 도룡동 연구단지 아파트로 이사 온 외국인 연구원 가족의 아이 니나(지어낸 인물)가 첫 받아쓰기 시험과 첫 친구를 준비하는 시내 이야기 다섯 장.
   - 버스로 도룡, 신성(doryong-sinseong)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 놀이터 벤치, 2장 받침, 3장 띄어쓰기, 4장 시험 전날, 5장 받아쓰기 날. 4장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 star_sticker(니나가 붙여 준 받아쓰기 별 스티커, 버프).
   이벤트 dictation {step, good, done, warm}
   API: KRPG.dictation = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.dictation.v1"  끄기 ?dictation=0, 시험 ?dictationany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]dictation=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.dictation.v1", ANY = /[?&]dictationany=1\b/.test(location.search), PLACE = "doryong-sinseong";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["도룡동 아파트 놀이터 벤치. 아이 하나가 받아쓰기 공책에 \"달팽이\"를 쓰고 지웠다 또 쓴다. 옆에서 아빠가 영어로 \"괜찮아\"를 되풀이한다. 아빠 목에 연구소 출입증이 걸려 있다.", "A Doryong-dong apartment playground bench. A girl writes \"snail\" in Korean in a dictation notebook, erases it, writes it again. Nina's dad keeps saying \"It's okay\" in English. A research institute badge hangs from Dad's neck."],
      [[["\"한국어 받아쓰기 연습해?\" 하고 쉬운 말로 묻는다", "Ask in simple words, \"Practicing Korean dictation?\""], 1, ["아이가 고개를 끄덕인다. \"니나예요. 금요일에 시험이에요. 반에서 저만 틀려요.\" 아빠가 고맙다는 듯 고개를 숙인다.", "Nina nods. \"I'm Nina. The test is Friday. I'm the only one in class who gets them wrong.\" Nina's dad bows gratefully."]],
       [["아빠에게 영어로 도와줄 수 있다고 한다", "Tell Nina's dad in English that you can help"], 1, ["아빠 표정이 확 풀린다. \"저는 한국어가 니나보다 느려요.\" 니나가 \"아빠는 더 못 해\" 하고 웃는다.", "Dad's face relaxes. \"My Korean is slower than Nina's.\" Nina giggles. \"Dad's even worse.\""]],
       [["바빠서 지나간다", "Walk by, you're busy"], 0, ["뒤에서 지우개 소리가 또 난다.", "Behind you, the eraser squeaks again."]]]],
    [["니나 공책. \"달팽이\"는 맞았는데 \"닭\"을 \"닥\"으로 썼다. \"소리가 똑같은데 왜 달라요?\"", "Nina's notebook. \"Snail\" is right now, but Nina wrote the word for chicken with the wrong final consonant. \"It sounds the same. Why is it different?\""],
      [[["뒤에 모음이 오면 숨은 받침이 소리 난다고, \"닭이\"로 읽어 보게 한다", "Show them that a hidden final consonant appears when a vowel follows, by reading it with a particle"], 1, ["\"달기!\" 니나가 눈을 동그랗게 뜬다. \"숨어 있던 거네.\" 공책에 \"숨은 받침 찾기\"라고 적는다.", "\"Dalgi!\" Their eyes go round. \"It was hiding.\" Nina writes \"Find the hidden letter\" in their notebook."]],
       [["헷갈리는 받침 낱말을 그림 카드로 만든다", "Make picture cards for the tricky final-consonant words"], 1, ["닭, 흙, 삶, 앉다. 니나가 그림을 그리고 뒷면에 낱말을 쓴다. 닭 그림이 제일 크다.", "Chicken, soil, life, to sit. Nina draws each and writes the word on the back. The chicken is the biggest."]],
       [["\"그냥 외워\" 한다", "Say, \"Just memorize it\""], 0, ["니나가 공책을 덮는다. \"외워도 또 까먹어요.\"", "Nina shuts the notebook. \"I memorize it and forget again.\""]]]],
    [["이번엔 띄어쓰기. \"아버지가방에들어가신다\"를 니나가 읽고 깔깔 웃는다. \"아빠가 가방에 들어가요?\"", "Spacing this time. Nina reads a sentence with no spaces that can mean \"Father goes into the room\" or \"Father goes into the bag\" and bursts out laughing. \"Dad goes in a bag?\""],
      [[["그 문장으로 띄어쓰기 놀이를 같이 만든다", "Turn that sentence into a spacing game together"], 1, ["둘이 웃기는 문장을 하나씩 더 만든다. 니나 문장: \"나물좀주세요.\" 나물을 달라는 건지, 나 물 좀 달라는 건지.", "You each invent another silly sentence. Nina's can mean \"Give me some greens\" or \"Give me some water.\""]],
       [["낱말마다 손가락 하나씩 띄워 쓰는 습관을 알려 준다", "Teach them to leave one finger's width after each word"], 1, ["니나가 새끼손가락을 공책에 대고 쓴다. 글자 사이가 고르게 벌어진다. \"손가락 자!\"", "Nina presses their pinky to the page as Nina writes. The gaps come out even. \"A finger ruler!\""]],
       [["띄어쓰기는 점수에 별로 안 들어간다고 한다", "Say spacing barely counts on the test"], 0, ["니나가 반신반의한다. 선생님은 빨간 펜으로 띄어쓰기도 고친다고 한다.", "Nina isn't sure. Their teacher marks spacing in red pen too, Nina says."]]]],
    [["시험 전날. 니나가 시무룩하다. \"받아쓰기보다, 쉬는 시간에 혼자인 게 더 싫어요.\"", "The day before the test. Nina is glum. \"Worse than dictation is being alone at recess.\""],
      [[["반 친구에게 그림 카드 놀이를 같이 하자고 해 보라고 한다", "Suggest Nina invite a classmate to play their picture-card game"], 1, ["다음 날 니나가 손을 흔들며 온다. \"지우가 닭 카드 보고 엄청 웃었어요. 내일 같이 연습한대요.\"", "Next day Nina runs up waving. \"Jiwoo laughed so hard at the chicken card. We're practicing together tomorrow.\""]],
       ["friend", 1, ["친구가 놀이터에 와서 니나와 받아쓰기 맞히기 시합을 한다. 놀이터 아이들이 하나둘 끼어든다. 금세 여섯 명이 된다.", "Your friend joins at the playground for a dictation quiz with Nina. Other kids drift over one by one. Soon there are six."]],
       [["\"시험만 잘 보면 친구는 생겨\" 한다", "Say, \"Do well on the test and friends will come\""], 0, ["니나가 고개를 숙이고 그네 줄만 만지작거린다.", "Nina looks down, fiddling with the swing chain."]]]],
    [["금요일 오후. 니나가 놀이터로 뛰어온다. 받아쓰기 공책에 빨간 동그라미가 열 개 중 아홉. 하나 틀린 건 \"앉아요\". 옆에 반 친구 지우가 같이 서 있다.", "Friday afternoon. Nina runs to the playground. Nine red circles out of ten. The one miss is \"please sit.\" Their classmate Jiwoo stands beside them."],
      [[["\"앉다\"도 숨은 받침이라고, 셋이 같이 그림 카드를 하나 더 만든다", "Explain \"sit\" has a hidden final consonant too, and make one more picture card together"], 1, ["지우가 의자에 앉은 니나를 그린다. 니나가 뒷면에 \"앉아요\"를 또박또박 쓴다. 이번엔 맞았다.", "Jiwoo draws Nina sitting in a chair. Nina writes \"please sit\" carefully on the back. Correct this time."]],
       [["아홉 개 맞은 걸 크게 축하한다", "Celebrate the nine out of ten loudly"], 1, ["니나 아빠가 벤치에서 박수를 친다. 니나가 별 스티커를 꺼내 네 손등에 붙인다. 지우 손등에도.", "Nina's father applauds from the bench. Nina pulls out star stickers and puts one on the back of your hand, and one on Jiwoo's."]],
       [["\"하나 틀렸네\" 한다", "Say, \"You missed one\""], 0, ["니나 얼굴이 잠깐 흐려진다. 지우가 \"나는 세 개 틀렸는데\" 하며 니나 어깨를 툭 친다.", "Nina's face clouds for a moment. Jiwoo nudges them. \"I missed three.\""]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.star_sticker) K.bag.ITEMS.star_sticker = { ic: "🐔", n: ["받아쓰기 별 스티커", "Dictation star sticker"], price: 0, buff: 10, d: ["니나가 손등에 붙여 준 금색 별 스티커를 공책에 옮겨 붙였다. 들고 있으면 10분 동안 XP +10%.", "The gold star Nina stuck on your hand, moved to your notebook. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("dic:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("dictation:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🐔 도룡동 아파트 놀이터 벤치에서 지우개 소리가 난다.", "🐔 An eraser squeaks on a Doryong-dong playground bench."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "dictation"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("star_sticker", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("니나의 받아쓰기", "Nina's dictation test"));
      if (good) K.life?.add?.("social", 8);
      K.emit("dictation", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🐔", color: "#d97706", t: L("니나의 받아쓰기", "Nina's dictation test"), m: L(`${S.step + 1}/${N}장, 도룡`, `Chapter ${S.step + 1}/${N}, Doryong`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "dictation"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🐔 니나의 받아쓰기", "🐔 Nina's dictation test"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("도룡동 놀이터 벤치에서 니나와 지우가 그림 카드로 받아쓰기 놀이를 한다. 카드가 서른 장으로 늘었다.", "On the Doryong playground bench, Nina and Jiwoo play dictation with picture cards. There are thirty cards now."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 도룡, 신성에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Doryong and Sinseong and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("ordi:" + S.step + a) - mix("ordi:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "dictation-done";
            p.append(el("p", null, res.gift ? L("헤어질 때 니나가 남은 별 스티커 한 장을 통째로 내민다. \"선생님 거예요. 공책에 붙여요.\"", "As you part, Nina hands over a whole sheet of star stickers. \"For you, teacher. Put them in your notebook.\"") : L("니나와 지우가 손을 흔든다. 그네가 높이 올라간다.", "Nina and Jiwoo wave. The swing goes up high.")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.dictation = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
