/* campus-oldradio.js: 📻 박사님의 라디오. 전민동 아파트 놀이터 벤치에서 낡은 라디오를 고치는 은퇴 연구원 정 박사님과 손주 하은(둘 다 지어낸 인물)과의 시내 이야기 다섯 장.
   - 버스로 관평 전민(gwanpyeong-jeonmin)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 벤치, 2장 부품 구하기, 3장 납땜, 4장 주파수 잡기, 5장 저녁 노래. 4장 갑천 둔치 고르기면 친구 없이도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 radio_tube(박사님이 준 진공관 하나, 버프).
   이벤트 oldRadio {step, good, done, warm}
   API: KRPG.oldRadio = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.oldradio.v1"  끄기 ?oldradio=0, 시험 ?oldradioany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]oldradio=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.oldradio.v1", ANY = /[?&]oldradioany=1\b/.test(location.search), PLACE = "gwanpyeong-jeonmin";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["전민동 아파트 단지 놀이터 옆 벤치. 흰머리 할아버지가 뚜껑 열린 낡은 라디오를 무릎에 올려놓고 드라이버를 돌린다. 옆에서 손주가 지루한 얼굴로 그네를 민다.", "A bench by an apartment playground in Jeonmin-dong. A white-haired grandpa has an old radio open on their knees, turning a screwdriver. A grandkid pushes a swing, bored."],
      [[["\"뭐 고치세요?\"", "\"What are you fixing?\""], 1, ["\"사십 년 전에 연구소에서 처음 월급 받고 산 라디오예요.\" 정 박사님이 웃는다. 연구원으로 일하다 은퇴했다고 한다.", "\"The radio I bought with my first paycheck at the institute, forty years ago.\" Dr. Jeong smiles. Dr. Jeong retired from a research institute."]],
       [["손주에게 그네를 밀어 준다", "Give the grandkid a push on the swing"], 1, ["\"더 높이!\" 손주 하은이 깔깔 웃는다. 박사님이 고개를 들어 고맙다고 손을 흔든다.", "\"Higher!\" Haeun giggles. Dr. Jeong looks up and waves thanks."]],
       [["그냥 지나간다", "Walk on by"], 0, ["뒤에서 지직거리는 잡음 소리가 난다.", "Static crackles behind you."]]]],
    [["박사님이 부품 상자를 뒤진다. \"콘덴서 하나가 터졌어. 요즘은 이런 걸 어디서 파나.\" 하은이 휴대폰을 내민다. \"할아버지, 인터넷!\"", "Dr. Jeong digs through a parts box. \"A capacitor blew. Where do they even sell these now?\" Haeun holds out a phone. \"Grandpa, the internet!\""],
      [[["\"학교 전자 공작 동아리에 남는 부품이 있을 거예요.\"", "\"The electronics club at school probably has spares.\""], 1, ["\"카이스트 학생이었구먼.\" 박사님 눈이 반짝인다. \"우리 땐 부품 하나 구하러 용산까지 갔는데.\"", "\"A KAIST student, eh?\" Their eyes light up. \"Back in my day we went all the way to Seoul for one part.\""]],
       [["\"새 라디오 사시는 게 싸지 않아요?\"", "\"Wouldn't a new radio be cheaper?\""], 0, ["\"싸지. 근데 이건 새 걸로 안 돼.\" 박사님이 라디오를 쓰다듬는다.", "\"Sure. But a new one won't do.\" Dr. Jeong pats the radio."]],
       [["하은과 같이 인터넷으로 찾아본다", "Search online with Haeun"], 1, ["둘이 머리를 맞대고 찾는다. 하은이 \"이거 맞아요?\" 하며 부품 사진을 할아버지께 내민다.", "You and Haeun search together. \"Is it this one?\" Haeun shows Grandpa a photo."]]]],
    [["부품을 들고 가니 박사님이 인두를 데우고 있다. \"손이 떨려서 말이야. 납땜 한번 해 볼래요?\"", "You bring the part. Dr. Jeong is heating a soldering iron. \"My hands shake these days. Want to try soldering?\""],
      [[["천천히, 박사님이 시키는 대로 한다", "Go slowly, exactly as Dr. Jeong says"], 1, ["\"인두는 2초, 납은 조금. 그렇지!\" 반짝이는 납땜 자리가 생긴다.", "\"Iron for two seconds, a little solder. That's it!\" A shiny joint forms."]],
       [["빨리 끝내려고 납을 듬뿍 바른다", "Slather on solder to finish fast"], 0, ["납이 옆 다리까지 번졌다. 박사님이 흡입기로 조용히 빨아낸다. \"괜찮아, 나도 처음엔 그랬어.\"", "Solder bridges the next pin. Dr. Jeong quietly sucks it up. \"It's fine, I did that too at first.\""]],
       [["하은에게 해 보라고 넘긴다", "Hand it to Haeun to try"], 1, ["박사님이 하은 손을 잡고 같이 한다. \"우리 하은이 첫 납땜이다.\" 하은이 코를 찡긋한다. \"냄새 이상해!\"", "Dr. Jeong guides Haeun's hand. \"Haeun's first solder joint.\" Haeun wrinkles their nose. \"Smells weird!\""]]]],
    [["라디오에서 지직 소리만 난다. 박사님이 안테나를 이리저리 돌린다. \"주파수가 안 잡혀. 아파트가 높아져서 그런가.\"", "The radio only hisses. Dr. Jeong swivels the antenna. \"Can't catch the station. The apartments got taller, maybe.\""],
      [[["안테나 선을 길게 늘여 창가 쪽으로 뺀다", "Extend the antenna wire toward the window"], 1, ["지직, 지지직, 그리고 사람 목소리. 하은이 소리를 지른다. \"나온다!\"", "Crackle, crackle, then a voice. Haeun shrieks. \"It works!\""]],
       [["라디오를 세게 두드린다", "Give the radio a good whack"], 0, ["박사님이 얼른 라디오를 끌어안는다. \"그건 텔레비전 시절 방법이야.\"", "Dr. Jeong grabs the radio protectively. \"That trick was for old TVs.\""]],
       [["갑천 쪽 열린 공원으로 들고 나가자고 한다", "Suggest taking it out to the open riverside park"], 1, ["갑천 둔치에 나가자 목소리가 또렷해진다. 박사님이 눈을 감고 듣는다.", "By the Gapcheon, the voice comes in clear. Dr. Jeong listens with their eyes closed."]]]],
    [["저녁 무렵 벤치. 라디오에서 옛날 노래가 흘러나온다. 박사님이 하은에게 말한다. \"할머니가 이 노래 좋아했다.\" 하은이 할아버지 무릎에 기대 듣는다.", "Evening, the same bench. An old song plays on the radio. Dr. Jeong tells Haeun, \"Your grandma loved this song.\" Haeun leans on Grandpa's knee, listening."],
      [[["조용히 옆에 앉아 끝까지 듣는다", "Sit quietly and listen to the end"], 1, ["노래가 끝나자 박사님이 \"고마워요\" 하고 짧게 말한다. 그거면 충분하다.", "When it ends, Dr. Jeong says a short \"Thank you.\" That's enough."]],
       [["사진을 찍어 드린다", "Take a photo of the two of them"], 1, ["라디오를 사이에 두고 둘이 웃는다. 하은이 사진을 할머니 액자 옆에 두겠다고 한다.", "The two of them grin with the radio between them. Haeun says they'll put it next to grandma's frame."]],
       [["일정이 있어 먼저 일어난다", "Leave early for another plan"], 0, ["뒤에서 노래가 멀어진다. 하은이 손을 흔든다.", "The song fades behind you. Haeun waves."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.radio_tube) K.bag.ITEMS.radio_tube = { ic: "📻", n: ["박사님의 진공관", "Dr. Jeong's vacuum tube"], price: 0, buff: 10, d: ["옛 라디오에서 나온 진공관. 박사님이 \"공부할 때 책상에 두라\"며 줬다. 들고 있으면 10분 동안 XP +10%.", "A tube from the old radio. Dr. Jeong said, \"Keep it on your desk when you study.\" +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("tw:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("radio:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("📻 전민동 놀이터 쪽에서 라디오 잡음 소리가 들린다.", "📻 Radio static drifts over from a Jeonmin-dong playground."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "oldradio"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("radio_tube", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("박사님의 라디오", "Dr. Jeong's radio"));
      if (good) K.life?.add?.("social", 8);
      K.emit("oldRadio", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "📻", color: "#a3845b", t: L("박사님의 라디오", "Dr. Jeong's radio"), m: L(`${S.step + 1}/${N}장, 관평 전민`, `Chapter ${S.step + 1}/${N}, Gwanpyeong`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "oldradio"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("📻 박사님의 라디오", "📻 Dr. Jeong's radio"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("전민동을 지날 때면 놀이터 벤치에서 옛 노래가 들린다. 하은이 라디오 주파수를 맞추고 있다.", "Passing Jeonmin-dong, an old song plays from the playground bench. Haeun is tuning the dial."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 관평 전민에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Gwanpyeong and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orO:" + S.step + a) - mix("orO:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "oldradio-done";
            p.append(el("p", null, res.gift ? L("헤어질 때 박사님이 손수건에 싼 진공관 하나를 건넨다. \"이 라디오 심장이었지. 공부할 때 책상에 둬요.\"", "As you leave, Dr. Jeong hands you a vacuum tube wrapped in a handkerchief. \"This was the radio's heart. Keep it on your desk.\"") : L("박사님이 손을 흔든다. 라디오 소리가 놀이터에 오래 남는다.", "Dr. Jeong waves. The radio's sound lingers over the playground.")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.oldRadio = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
