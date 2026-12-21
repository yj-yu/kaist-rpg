/* campus-recital.js: 🎹 서준이의 발표회. 갈마동 상가 피아노 학원에서 무대가 무서운 아이 서준과 원장 선생님(둘 다 지어낸 인물)을 도와 발표회까지 가는 시내 이야기 다섯 장.
   - 버스로 월평 갈마(wolpyeong-galma)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 계단, 2장 연습 방법, 3장 곡 고르기, 4장 전날 문자, 5장 발표회.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 recital_card(서준이 그린 감사 카드, 버프).
   이벤트 recital {step, good, done, warm}
   API: KRPG.recital = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.recital.v1"  끄기 ?recital=0, 시험 ?recitalany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]recital=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.recital.v1", ANY = /[?&]recitalany=1\b/.test(location.search), PLACE = "wolpyeong-galma";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["갈마동 상가 2층 피아노 학원 앞 계단. 아이 하나가 악보 가방을 끌어안고 앉아 있다. 원장 선생님이 내려와 한숨을 쉰다. \"서준아, 발표회 연습 딱 한 번만 하자.\"", "The stairs outside a second-floor piano academy in Galma-dong. A kid sits hugging a music bag. The director comes down and sighs. \"Seojun, just one practice run for the recital.\""],
      [[["아이 옆에 앉아 \"나도 무대 무서워\" 한다", "Sit by the kid: \"Stages scare me too\""], 1, ["서준이 고개를 든다. \"쌤도요?\" 원장 선생님이 고맙다는 눈짓을 보낸다. 발표회가 두 주 남았다고 한다.", "Seojun looks up. \"You too?\" The director gives you a grateful look. The recital is in two weeks."]],
       [["\"한 번만 해 봐, 금방이야!\"", "\"Just try once, it's quick!\""], 0, ["서준이 가방을 더 꽉 끌어안는다.", "Seojun hugs the bag tighter."]],
       [["원장 선생님께 사정을 묻는다", "Ask the director what's going on"], 1, ["\"집에선 잘 치는데 누가 보면 손이 굳어요.\" 선생님이 학원 문을 열어 준다.", "\"Seojun plays fine at home, but freezes when someone's watching.\" The director holds the door open for you."]]]],
    [["학원 연습실. 서준이 건반 앞에 앉았지만 손이 무릎 위에 있다. 원장 선생님이 묻는다. \"어떻게 하면 좋을까요?\"", "A practice room. Seojun sits at the keys, hands on their knees. The director asks, \"What should we do?\""],
      [[["인형들을 관객으로 앉혀 놓고 연습한다", "Seat stuffed animals as the audience"], 1, ["곰 인형, 토끼 인형, 공룡 인형. 서준이 피식 웃더니 첫 마디를 친다.", "A bear, a rabbit, a dinosaur. Seojun snorts a laugh and plays the first bar."]],
       [["모두 나가고 문틈으로 듣는다", "Everyone leaves and listens through the door"], 1, ["문 너머로 끝까지 쳐 낸다. 나와서 묻는다. \"들었어요?\" \"아니?\" 둘 다 웃는다.", "Seojun plays it through behind the door. Coming out: \"Did you hear?\" \"Nope.\" You both grin."]],
       [["\"틀려도 되니까 크게 쳐!\"", "\"Mistakes are fine, just play loud!\""], 0, ["건반이 쾅 울리고 서준이 놀라 손을 뗀다.", "A keyboard crash; Seojun jerks their hands away."]]]],
    [["발표회 곡을 바꿀지 고민이다. 원장 선생님이 악보 둘을 내민다. 하나는 어려운 행진곡, 하나는 서준이 집에서 매일 치는 짧은 자장가.", "Whether to switch pieces. The director holds out two scores: a hard march, and a short lullaby Seojun plays at home every day."],
      [[["매일 치는 자장가", "The lullaby Seojun plays daily"], 1, ["\"이건 눈 감고도 쳐요.\" 서준이 진짜로 눈을 감고 친다.", "\"I can play this with my eyes closed.\" Seojun actually does."]],
       [["멋진 행진곡", "The impressive march"], 0, ["세 번째 줄에서 손이 꼬인다. 서준 입이 삐죽 나온다.", "Their hands tangle on the third line. Seojun pouts."]],
       [["서준에게 고르게 한다", "Let Seojun choose"], 1, ["서준이 자장가를 고른다. \"동생 재울 때 치는 거예요.\"", "Seojun picks the lullaby. \"I play it to put my little sister to sleep.\""]]]],
    [["발표회 전날. 서준이 문자를 보냈다(원장 선생님 휴대폰으로). \"대학생 쌤 내일 와요? 맨 앞에 앉으면 안 돼요. 떨려요.\"", "The day before. Seojun texts from the director's phone: \"Are you coming tomorrow? Don't sit in front. I'll get nervous.\""],
      [[["\"맨 뒤에서 손 흔들게. 나만 봐.\"", "\"I'll wave from the very back. Just look at me.\""], 1, ["\"약속!\" 이모티콘 세 개가 온다.", "\"Promise!\" Three emoji follow."]],
       [["\"안 가는 게 나을까?\"", "\"Should I not come?\""], 0, ["한참 뒤 답장. \"…와요.\"", "A long pause, then: \"…Come.\""]],
       [["떨릴 때 쓰는 비밀 신호를 정한다", "Agree on a secret signal for nerves"], 1, ["귀를 두 번 만지면 \"괜찮아\"라는 뜻. 서준이 연습 사진을 보낸다. 귀 만지는 사진.", "Touching your ear twice means \"you're okay.\" Seojun sends a practice photo: them touching their ear."]]]],
    [["발표회 날, 동네 작은 공연장. 서준 차례. 무대에 선 서준이 객석을 두리번거린다.", "Recital day, a small local hall. Seojun's turn. On stage, Seojun scans the audience."],
      [[["약속대로 맨 뒤에서 손을 흔든다", "Wave from the back as promised"], 1, ["서준이 나를 찾고 고개를 끄덕인다. 자장가가 처음부터 끝까지 흐른다. 맨 앞줄 꼬마 동생이 꾸벅꾸벅 존다.", "Seojun finds you and nods. The lullaby flows start to finish. Seojun's little sibling in the front row nods off."]],
       [["귀를 두 번 만진다", "Touch your ear twice"], 1, ["서준이 따라 귀를 만지고 앉는다. 중간에 한 번 틀리지만 멈추지 않는다. 박수가 쏟아진다.", "Seojun touches their ear back and sits. One slip midway, but Seojun doesn't stop. Applause pours in."]],
       [["휴대폰으로 영상 찍느라 바쁘다", "Get busy filming on your phone"], 0, ["화면 너머로 서준이 두리번거리다 어렵게 시작한다. 끝까지 치긴 했다.", "Through the screen you see them searching before Seojun finally starts. Seojun makes it through."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.recital_card) K.bag.ITEMS.recital_card = { ic: "🎹", n: ["서준이의 감사 카드", "Seojun's thank-you card"], price: 0, buff: 10, d: ["크레파스로 피아노와 귀 만지는 사람을 그린 카드. 들고 있으면 10분 동안 XP +10%.", "A crayon card of a piano and someone touching their ear. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("tw:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("recital:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🎹 갈마동 상가 2층에서 더듬더듬 피아노 소리가 난다.", "🎹 Halting piano notes drift down from a second floor in Galma-dong."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "recital"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("recital_card", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("서준이의 발표회", "Seojun's recital"));
      if (good) K.life?.add?.("social", 8);
      K.emit("recital", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🎹", color: "#7a86c9", t: L("서준이의 발표회", "Seojun's recital"), m: L(`${S.step + 1}/${N}장, 월평 갈마`, `Chapter ${S.step + 1}/${N}, Galma`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "recital"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🎹 서준이의 발표회", "🎹 Seojun's recital"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("갈마동 상가를 지날 때면 2층에서 자장가가 들린다. 이제 꽤 매끄럽다.", "Passing the Galma-dong arcade, a lullaby drifts from the second floor. Pretty smooth these days."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 월평 갈마에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Galma and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("rcO:" + S.step + a) - mix("rcO:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "recital-done";
            p.append(el("p", null, res.gift ? L("끝나고 서준이 달려와 카드를 내민다. 크레파스로 그린 피아노 옆에 귀를 만지는 사람이 있다. \"이거 대학생 쌤이에요.\"", "Afterward Seojun runs over with a card: a crayon piano, and next to it someone touching their ear. \"That's you.\"") : L("원장 선생님이 고개 숙여 인사한다. 서준은 동생 손을 잡고 꽃다발을 들고 있다.", "The director bows to you. Seojun holds a little sibling's hand and a bouquet.")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.recital = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
