/* campus-touchbook.js: 🐰 손으로 읽는 그림책. 중구 남쪽 작은 도서관 여 사서님(지어낸 인물)과 앞을 보지 못하는 아이 소리가 반 친구들과 같은 그림책을 읽도록 점자와 만지는 그림을 붙여 주는 시내 이야기 다섯 장.
   - 버스로 중구 남쪽(junggu-south)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 같은 책, 2장 점자 붙이기, 3장 만지는 그림, 4장 소리의 검사, 5장 반 낭독회. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 felt_star(소리가 준 펠트 별, 버프).
   이벤트 touchBook {step, good, done, warm}
   API: KRPG.touchBook = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.touchbook.v1"  끄기 ?touchbook=0, 시험 ?touchbookany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]touchbook=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.touchbook.v1", ANY = /[?&]touchbookany=1\b/.test(location.search), PLACE = "junggu-south";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["보문산 아래 작은 도서관. 아이 하나가 흰 지팡이를 무릎에 눕히고 그림책을 손바닥으로 쓸어 본다. \"반에서 다 이 책 읽는대요. 저만 못 읽어요.\" 사서님이 난처한 얼굴로 책장을 본다. 점자 그림책은 몇 권 없다.", "A small library at the foot of Bomunsan. A kid with a white cane across their lap runs a palm over a picture book. \"Everyone in my class is reading this one. I'm the only one who can't.\" The librarian glances at the shelves. There are only a few braille picture books."],
      [[["\"이 책에 점자를 붙여 볼 수 있을까요?\" 하고 묻는다", "Ask, \"Could we add braille to this book?\""], 1, ["여 사서님 눈이 커진다. \"점자 라벨기가 창고에 있긴 한데, 쓸 줄 아는 사람이 없어서요.\" 아이 소리가 고개를 든다.", "Librarian Yeo's eyes widen. \"There's a braille label maker in storage, but no one knows how to use it.\" Sori, the kid, lifts their head."]],
       [["소리에게 책을 소리 내어 읽어 준다", "Read the book aloud to Sori"], 1, ["소리가 끝까지 듣고 말한다. \"근데 저도 혼자 읽고 싶어요. 친구들처럼.\" 사서님이 고개를 끄덕인다.", "Sori listens to the end, then says, \"But I want to read it myself. Like my friends.\" The librarian nods."]],
       [["\"오디오북 찾아보면 되겠네\" 하고 간다", "Say, \"An audiobook would do,\" and leave"], 0, ["소리가 책을 덮는다. 손바닥이 표지 위에 오래 머문다.", "Sori closes the book. Their palm rests on the cover a long while."]]]],
    [["창고에서 꺼낸 점자 라벨기. 투명 테이프에 점을 찍어 글줄 밑에 붙이면 된다. 사서님: \"그런데 점자 규칙을 몰라서.\"", "The braille label maker from storage punches dots into clear tape you can stick under each line. The librarian: \"But I don't know the braille rules.\""],
      [[["공개된 점자 규정 안내서를 찾아 한 글자씩 맞춰 본다", "Find the public braille guide and check each character"], 1, ["받침과 약자 규칙이 생각보다 깐깐하다. 한 쪽을 붙이고 소리에게 손끝으로 확인받는다. \"이건 '토끼'! 맞아요!\"", "Final consonants and contractions are trickier than expected. You finish one page and Sori checks it by fingertip. \"That says 'rabbit'! It's right!\""]],
       [["소리에게 점자 읽는 법을 거꾸로 배운다", "Have Sori teach you how braille reads"], 1, ["소리가 네 손가락을 잡아 점 위에 얹는다. \"여섯 점이 한 칸이에요.\" 선생님이 된 소리 목소리가 커진다.", "Sori takes your finger and sets it on the dots. \"Six dots make one cell.\" Being the teacher, Sori's voice gets louder."]],
       [["대충 소리 나는 대로 찍는다", "Punch it out roughly by sound"], 0, ["소리가 손끝으로 읽다 멈춘다. \"이거 무슨 말이에요?\" 테이프를 다시 떼어 낸다.", "Sori stops partway. \"What does this say?\" You peel the tape off again."]]]],
    [["글은 읽을 수 있게 됐다. 그런데 그림이 문제다. 소리: \"친구들이 토끼 귀가 웃기대요. 어떻게 생겼는지 몰라요.\"", "The text is readable now. The pictures are the problem. Sori: \"My friends say the rabbit's ears are funny. I don't know what they look like.\""],
      [[["그림 윤곽을 따라 털실과 펠트를 붙여 만질 수 있게 한다", "Glue yarn and felt along the outlines so they can be touched"], 1, ["보들보들한 토끼 귀를 만지던 소리가 깔깔 웃는다. \"진짜 길다! 이래서 웃기구나.\"", "Stroking the soft felt ears, Sori bursts out laughing. \"They're so long! That's why it's funny.\""]],
       ["friend", 1, ["친구가 학교 공방 3D 프린터로 토끼와 달 모양을 얇게 뽑아 온다. 소리가 달의 울퉁불퉁한 면을 한참 만진다.", "Your friend prints thin rabbit and moon shapes on the campus workshop 3D printer. Sori spends a long time feeling the bumpy moon."]],
       [["그림은 빼고 글만 둔다", "Skip the pictures and leave only text"], 0, ["소리가 빈 쪽을 손바닥으로 쓸어 본다. \"여기엔 아무것도 없어요?\"", "Sori sweeps a palm over a blank spot. \"Is there nothing here?\""]]]],
    [["다 만든 책을 소리가 처음부터 끝까지 읽는다. 세 번째 쪽에서 멈칫한다. \"이 별은 왜 납작해요? 앞 쪽 별은 뾰족했는데.\"", "Sori reads the finished book cover to cover, then pauses on page three. \"Why is this star flat? The one on the last page was pointy.\""],
      [[["소리 말대로 별을 뾰족하게 다시 만든다", "Remake the star pointy, as Sori says"], 1, ["\"이제 같은 별이에요.\" 소리가 별 두 개를 번갈아 만진다. 사서님이 메모한다. \"검사는 소리가 제일 잘하네.\"", "\"Now it's the same star.\" Sori touches both in turn. The librarian makes a note. \"Sori's the best checker.\""]],
       [["다음 책부터는 소리를 검사 담당으로 정하자고 한다", "Suggest Sori be the official checker for the next books"], 1, ["소리가 의자에서 일어난다. \"제가요?\" 사서님이 \"검사원 소리\"라고 적은 이름표를 만들어 준다.", "Sori stands up. \"Me?\" The librarian makes a name tag: \"Checker: Sori.\""]],
       [["\"그 정도는 괜찮아\" 하고 넘긴다", "Say, \"That's close enough\""], 0, ["소리가 고개를 갸웃하고 책장을 넘긴다.", "Sori tilts their head and turns the page."]]]],
    [["소리네 반 낭독회. 아이들이 돌아가며 한 쪽씩 읽는다. 소리 차례. 손끝이 점자 위를 지나가고, 반 친구들이 숨을 죽인다.", "Sori's class reading day. The kids take turns reading a page each. Sori's turn comes. Fingertips cross the braille while the class holds its breath."],
      [[["교실 뒤에서 조용히 듣는다", "Listen quietly from the back"], 1, ["소리가 마지막 줄을 읽고 토끼 귀를 들어 보인다. 반 아이들이 앞다퉈 만져 보겠다고 줄을 선다.", "Sori reads the last line and holds up the rabbit ears. The class lines up to touch them."]],
       [["친구들도 눈을 감고 그림을 만져 보게 하자고 사서님에게 말한다", "Suggest to the librarian that the kids close their eyes and feel the pictures too"], 1, ["눈을 감은 아이들이 펠트 달을 더듬는다. \"소리야, 이거 어떻게 읽어?\" 소리가 손을 잡아 준다.", "Eyes closed, the kids feel the felt moon. \"Sori, how do you read this?\" Sori guides their hands."]],
       [["사진만 찍고 먼저 나온다", "Take a photo and slip out"], 0, ["복도까지 박수 소리가 들린다.", "Applause carries into the hallway."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.felt_star) K.bag.ITEMS.felt_star = { ic: "🐰", n: ["소리의 펠트 별", "Sori's felt star"], price: 0, buff: 10, d: ["소리가 \"검사 합격\"이라며 준 뾰족한 펠트 별. 손끝으로 만지면 다섯 꼭짓점이 느껴진다. 들고 있으면 10분 동안 XP +10%.", "A pointy felt star Sori gave you, \"passed inspection.\" You can feel all five points. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("tou:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("touchbook:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🐰 보문산 아래 작은 도서관 창가에서 사서님이 손을 흔든다.", "🐰 The librarian waves from the window of the small library below Bomunsan."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "touchbook"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("felt_star", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("손으로 읽는 그림책", "The picture book you read by touch"));
      if (good) K.life?.add?.("social", 8);
      K.emit("touchBook", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🐰", color: "#7e22ce", t: L("손으로 읽는 그림책", "The picture book you read by touch"), m: L(`${S.step + 1}/${N}장, 중구 남쪽`, `Chapter ${S.step + 1}/${N}, South Jung-gu`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "touchbook"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🐰 손으로 읽는 그림책", "🐰 The picture book you read by touch"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("중구 남쪽 작은 도서관 책장에 손으로 읽는 그림책 칸이 생겼다. 책등마다 \"검사원 소리\" 스티커가 붙어 있다.", "The little library in south Jung-gu now has a shelf of touch books. Each spine has a \"Checked by Sori\" sticker."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 중구 남쪽에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to south Jung-gu and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orto:" + S.step + a) - mix("orto:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "touchbook-done";
            p.append(el("p", null, res.gift ? L("낭독회가 끝나고 소리가 주머니에서 펠트 별 하나를 꺼낸다. \"남은 거예요. 검사 합격.\"", "After the reading, Sori pulls a felt star from a pocket. \"A spare one. Passed inspection.\"") : L("소리가 지팡이를 짚고 손을 흔든다. 사서님이 다음 책을 고르고 있다.", "Sori waves, cane in hand. The librarian is already picking the next book.")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.touchBook = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
