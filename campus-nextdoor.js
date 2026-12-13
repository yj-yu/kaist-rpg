/* campus-nextdoor.js: 🚪 옆방 소리. 기숙사 옆방에서 밤마다 음악 소리가 새어 나온다. 기숙사 카드(22~24시)에서 이어지는 작은 이야기 다섯 장(장 사이 이틀).
   - 1장 어떻게 말할까: 쪽지, 노크, 사감실 신고, 참기. 고른 길에 따라 옆방 사람(지어낸 인물 "다온", 작곡 공모전을 준비하는 학생)과의 첫 사이가 달라진다(정 +2, +1, -1, 0).
   - 2장 다온이 사과하며 헤드폰을 산다. 3장 공모전 곡 두 마디 중 어느 쪽이 좋은지 묻는다(정 +1). 4장 마감 전날 밤 응원(야식 나누기, 조용히 해 주기, 같이 밤새기).
   - 5장 결과: 정이 3 이상이면 입선 소식과 함께 곡 제목에 내 방 호수가 들어간다. 다온이 USB(가방 daon_usb)를 준다.
   - 사감실에 신고하면 2장이 서먹하게 시작하지만 끝까지 갈 수 있다.
   이벤트 nextDoor {step, pick, warm, done}
   API: KRPG.nextDoor = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.nextdoor.v1"  끄기 ?nextdoor=0, 시험 ?nextdoorany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]nextdoor=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.nextdoor.v1", ANY = /[?&]nextdoorany=1\b/.test(location.search);
  // 장: [장면, 고르기 [글, 정, 반응]]
  const STEPS = [
    [["밤 열한 시. 벽 너머로 같은 피아노 소절이 스무 번째 반복된다. 내일 1교시인데.", "11 p.m. The same piano phrase repeats through the wall for the twentieth time. You have first period tomorrow."],
      [[["문에 쪽지를 붙인다: '음악 좋아요. 근데 11시 넘으면 조금만…'", "Leave a note on their door: 'Love the music. Just a bit quieter after 11?'"], 2, ["몇 분 뒤 소리가 뚝 끊긴다. 문틈으로 '죄송해요!!' 쪽지가 들어온다.", "Minutes later, silence. A note slides under your door: 'So sorry!!'"]],
       [["노크하고 직접 말한다", "Knock and say it in person"], 1, ["부스스한 머리의 학생이 나온다. \"앗… 들렸어요? 정말 죄송해요.\"", "A student with messy hair opens up. \"Oh… you could hear? I'm really sorry.\""]],
       [["사감실에 신고한다", "Report it to the dorm office"], -1, ["다음 날 복도에 '소음 주의' 공지가 붙었다. 옆방 문이 유난히 조용히 닫힌다.", "Next day a 'Keep it down' notice goes up. The door next door closes extra quietly."]],
       [["이어폰을 끼고 참는다", "Put in earbuds and endure"], 0, ["새벽 한 시에 소리가 멎었다. 눈이 뻑뻑하다.", "The sound stops at 1 a.m. Your eyes sting."]]]],
    [["복도에서 옆방 학생과 마주친다. 손에 새 헤드폰 상자. \"다온이에요. 작곡 공모전 준비하느라… 이제 이걸로 할게요.\"", "You run into the neighbor in the hall, holding a new headphone box. \"I'm Daon. I've been prepping for a composition contest… I'll use these now.\""],
      [[["\"무슨 곡 쓰는데요? 궁금했어요.\"", "\"What are you writing? I was curious.\""], 1, ["다온의 얼굴이 환해진다. \"기숙사의 밤이 주제예요. 웃기죠.\"", "Daon lights up. \"The theme is 'dorm nights.' Funny, right?\""]],
       [["\"네, 고마워요.\"", "\"Okay, thanks.\""], 0, ["다온이 꾸벅 인사하고 방으로 들어간다.", "Daon bows and slips back inside."]]]],
    [["노크 소리. 다온이 노트북을 들고 서 있다. \"두 마디 중에 어느 게 나아요? 귀 하나만 빌려 주세요.\"", "A knock. Daon stands there with a laptop. \"Which of these two bars is better? I just need one pair of ears.\""],
      [[["처음 들은 그 반복 소절이 들어간 쪽", "The one with that phrase you heard through the wall"], 1, ["\"역시! 벽 너머로 스무 번 들은 사람 귀가 정확하네요.\" 다온이 웃는다.", "\"I knew it! Someone who heard it twenty times through the wall knows best.\" Daon laughs."]],
       [["새로 쓴 화려한 쪽", "The new, flashy one"], 0, ["\"음… 그것도 좋죠.\" 다온이 고개를 갸웃한다.", "\"Hmm… that works too.\" Daon tilts their head."]]]],
    [["마감 전날 밤. 옆방에서 한숨 소리가 들린다. 헤드폰 너머로도 들릴 만큼.", "The night before the deadline. You can hear Daon sigh, even through the headphones."],
      [[["컵라면 두 개를 들고 노크한다", "Knock with two cup ramens"], 1, ["\"이거 먹고 마지막 여덟 마디 써요.\" 둘이 복도 끝 휴게실에서 국물을 마신다.", "\"Eat this, then write the last eight bars.\" You both sip broth in the lounge at the end of the hall."]],
       [["오늘은 내 방 음악도 끄고 조용히 해 준다", "Keep your own room extra quiet tonight"], 1, ["새벽에 문틈으로 쪽지: '조용해서 다 썼어요. 고마워요.'", "At dawn a note under the door: 'Finished thanks to the quiet. Thank you.'"]],
       [["\"밤새지 마요\" 문자만 보낸다", "Just text: \"Don't pull an all-nighter\""], 0, ["'ㅠㅠ 이미 새는 중' 답장이 온다.", "Reply: 'Too late, already am.'"]]]],
    [["복도에 다온이 서성이고 있다. 휴대폰 화면을 내민다.", "Daon is pacing the hall, holding out their phone."],
      [[["화면을 본다", "Look at the screen"], 0, null]]]
  ];
  let S = { step: 0, warm: 0, day: -9, done: 0, reported: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; return b; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12;
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.daon_usb) K.bag.ITEMS.daon_usb = { ic: "💾", n: ["다온의 USB", "Daon's USB stick"], price: 0, buff: 10, d: ["입선곡 '옆방의 밤'이 든 USB. 들고 있으면 10분 동안 XP +10%.", "USB with the award-winning piece 'The Room Next Door.' +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const night = () => ANY || h() >= 22;
    const ready = () => !S.done && S.step < STEPS.length && night() && (ANY || d() - S.day >= 2);
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st[1][i]; if (!c) return null;
      const step = S.step;
      S.warm += c[1]; if (step === 0 && i === 2) S.reported = 1;
      S.step++; S.day = d();
      let fin = null;
      if (S.step >= STEPS.length) {
        S.done = 1; const win = S.warm >= 3;
        if (win) { reg(); K.bag?.add?.("daon_usb", 1); }
        K.rpg?.addXP?.(60 + Math.max(0, S.warm) * 10, L("옆방 이야기", "The room next door"));
        fin = win;
      } else K.rpg?.addXP?.(c[1] > 0 ? 15 : 5, L("옆방", "Next door"));
      save();
      K.emit("nextDoor", { step, pick: i, warm: S.warm, done: !!S.done });
      return { react: c[2], fin };
    }
    (K.goalHooks = K.goalHooks || []).push(() => (ready() && S.step > 0 ? { ic: "🚪", color: "#7a9e7e", t: L("옆방 다온", "Daon next door"), m: L(`기숙사 카드, 밤 (${S.step + 1}/5장)`, `Dorm card, at night (${S.step + 1}/5)`), go: () => open() } : null));

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "nextdoor"; document.body.append(dialog); }
      const r = el("div", "row"); const c = el("button", null, L("닫기", "Close")); c.type = "button"; c.style.color = "#eef2ff"; c.onclick = () => dialog.close(); r.append(c); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🚪 옆방 소리", "🚪 The room next door"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("가끔 벽 너머로 낮은 피아노 소리가 들린다. 이제는 자장가 같다.", "Sometimes a soft piano drifts through the wall. It's a lullaby now."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L("밤 10시 넘어 기숙사에 있으면 옆방 소식이 들려요.", "Be in the dorm after 10 p.m. to hear from next door."))); return frame(parts); }
      const st = STEPS[S.step];
      parts.push(el("p", "sub", L(`${S.step + 1}/5장`, `Chapter ${S.step + 1}/5`)));
      if (S.step === 1 && S.reported) parts.push(el("p", null, L("복도의 '소음 주의' 공지 앞에서 마주쳤다. 둘 다 어색하게 웃는다.", "You meet in front of the 'Keep it down' notice. Both of you smile awkwardly.")));
      parts.push(el("p", "say", P(st[0])));
      const ord = st[1].map((_, i) => i).sort((a, b) => mix("nd" + S.step + a) - mix("nd" + S.step + b));
      for (const i of ord) {
        const b = btn(P(st[1][i][0]), () => {
          const r = pick(i); if (!r) return open();
          const p = el("div"); p.id = "nextdoor-last";
          if (r.react) p.append(el("p", "say", P(r.react)));
          if (r.fin != null) p.append(el("p", "say", r.fin ? L("'기숙사의 밤' 부문 입선. 곡 제목은 '옆방의 밤'. 다온: \"부제는 당신 방 호수예요. USB에 담아 왔어요.\"", "Honorable mention in the 'dorm nights' category. The title: 'The Room Next Door.' Daon: \"The subtitle is your room number. I put it on a USB for you.\"") : L("아쉽게 떨어졌다. 다온: \"그래도 다음 공모전 또 낼 거예요. 그때도 귀 빌려 줘요.\"", "Didn't place this time. Daon: \"I'm entering the next one anyway. Lend me your ears again?\"")));
          open(p);
        });
        b.dataset.pick = i; parts.push(b);
      }
      frame(parts);
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.k !== "dorm" || !ready()) return;
      const card = document.getElementById("card"), rw = card?.querySelector(".row"); if (!rw || card.hidden) return;
      card.querySelector("#nextdoor-card")?.remove();
      const box = el("div", "fact"); box.id = "nextdoor-card";
      const b = el("button", null, L("🚪 옆방에서 소리가…", "🚪 A sound from next door…")); b.type = "button"; b.onclick = () => { K.closeCard?.(); open(); }; box.append(b); rw.before(box);
    });
    K.nextDoor = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
