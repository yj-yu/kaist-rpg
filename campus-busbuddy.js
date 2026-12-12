/* campus-busbuddy.js: 🚌 같은 버스 그 사람. 시내버스, 지하철에서 자꾸 마주치는 사람(지어낸 인물 "윤서", 회사 다니며 자격증 시험을 준비)과의 짧은 이야기 여섯 장.
   - 버스나 지하철에서 내릴 때 셋에 하나꼴(하루 한 번, 장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄로 알리고, 누르면 장면 창.
   - 장마다 고르기 둘~셋. 다정한 고르기는 정(warm) +1. 마지막 장에서 시험 결과(늘 붙는다)와 함께, 정이 4 이상이면 윤서가 자기 동네 단골 카페로 초대하고 책갈피를 준다.
   이벤트 busBuddy {step, good, done, warm}
   API: KRPG.busBuddy = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.busbuddy.v1"  끄기 ?busbuddy=0, 시험 ?buddyany=1(확률, 날짜 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]busbuddy=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.busbuddy.v1", ANY = /[?&]buddyany=1\b/.test(location.search);
  // 장: [장면, 고르기 [글, 다정한가, 반응]]
  const STEPS = [
    [["맨 뒷자리에 두꺼운 문제집을 펼친 사람이 있다. 지난번에도 본 얼굴이다. 버스가 덜컹하자 형광펜이 굴러온다.", "Someone in the back row has a thick workbook open. You've seen that face before. The bus lurches and a highlighter rolls your way."],
      [[["형광펜을 주워 건넨다", "Pick it up and hand it back"], 1, ["\"아, 고마워요.\" 작게 웃는다. 문제집 표지에 '자격증'이라고 쓰여 있다.", "\"Oh, thanks.\" A small smile. The cover says 'Certification exam.'"]], [["못 본 척한다", "Pretend you didn't see"], 0, ["형광펜은 의자 밑으로 사라졌다. 그 사람이 한참 허리를 숙이고 찾는다.", "The highlighter vanishes under a seat. They spend a while bent over looking for it."]]]],
    [["또 그 사람이다. 이번엔 꾸벅꾸벅 졸다가 내릴 정류장을 놓칠 것 같다.", "That person again. This time they're nodding off and about to miss their stop."],
      [[["어깨를 톡 치고 \"여기 내리시죠?\" 한다", "Tap their shoulder: \"Isn't this your stop?\""], 1, ["화들짝 깨더니 \"헉, 감사합니다!\" 하고 뛰어 내린다. 창밖에서 손을 흔든다.", "They jolt awake, gasp \"Thank you!\" and dash off. They wave from outside the window."]], [["깨우기 애매해서 그냥 둔다", "It feels awkward, so you let them be"], 0, ["두 정거장 뒤에 깨서 한숨을 쉰다.", "They wake two stops later and sigh."]]]],
    [["\"저기, 혹시 KAIST 학생이에요?\" 그 사람이 먼저 말을 건다. 이름은 윤서, 회사 다니면서 퇴근길에 공부한다고 한다.", "\"Excuse me, are you a KAIST student?\" They speak first. Their name is Yunseo. They study on the commute after work."],
      [[["\"대단하세요. 무슨 시험이에요?\"", "\"That's impressive. What exam is it?\""], 1, ["\"전기 기사요. 수학이 너무 오랜만이라.\" 쑥스럽게 웃는다.", "\"Electrical engineer certification. It's been forever since I did math.\" An embarrassed laugh."]], [["\"네. 그럼 이만.\"", "\"Yep. Well, see you.\""], 0, ["윤서가 머쓱하게 고개를 끄덕인다.", "Yunseo nods, a little awkward."]], [["\"저도 시험 기간이라 죽겠어요.\"", "\"I'm dying with exams too.\""], 1, ["\"우리 둘 다 힘내요.\" 같이 웃었다.", "\"Hang in there, both of us.\" You laugh together."]]]],
    [["윤서가 문제집을 내민다. \"이 미분 문제, 설명 좀 해 줄 수 있어요? 다섯 정거장 남았어요.\"", "Yunseo holds out the workbook. \"Could you explain this derivative? We've got five stops.\""],
      [[["그림을 그려 가며 천천히 설명한다", "Explain it slowly, sketching as you go"], 1, ["네 번째 정거장에서 윤서가 \"아!\" 하고 무릎을 친다.", "At the fourth stop Yunseo slaps their knee: \"Oh!\""]], [["답만 빨리 알려 준다", "Just give the answer quickly"], 0, ["\"아, 네...\" 윤서가 답을 받아 적지만 표정은 여전히 물음표다.", "\"Oh, okay...\" Yunseo copies it down, still looking lost."]], [["\"저도 잘 몰라서요\" 하고 넘긴다", "Say \"I'm not sure either\" and pass"], 0, ["윤서는 괜찮다고 하지만 문제집을 조용히 덮는다.", "Yunseo says it's fine, but quietly closes the book."]]]],
    [["비가 쏟아진다. 정류장에 윤서가 우산 없이 서 있다. \"내일이 시험인데 감기 걸리면 큰일인데...\"", "It's pouring. Yunseo is at the stop without an umbrella. \"My exam's tomorrow. I can't catch a cold now...\""],
      [[["우산을 씌워 주고 버스까지 같이 간다", "Share your umbrella and walk them to the bus"], 1, ["\"내일 붙으면 꼭 밥 살게요.\" 윤서의 어깨가 하나도 안 젖었다.", "\"If I pass tomorrow, dinner's on me.\" Yunseo's shoulders stay completely dry."]], [["편의점 우산 사는 곳을 알려 준다", "Point out where the convenience store sells umbrellas"], 1, ["\"아, 거기 있었구나!\" 윤서가 뛰어간다.", "\"Oh, right there!\" Yunseo runs off."]], [["\"곧 그치겠죠\" 한다", "\"It'll probably stop soon\""], 0, ["비는 그치지 않았다.", "It doesn't stop."]]]],
    [["휴대폰이 울린다. 윤서다. \"합격했어요!!! 버스에서 제일 먼저 알려 주고 싶었어요.\"", "Your phone buzzes. It's Yunseo. \"I PASSED!!! I wanted you to be the first one I told on the bus.\""],
      [[["\"축하해요! 진짜 고생했어요.\"", "\"Congratulations! You worked so hard.\""], 1, null], [["\"오, 잘됐네요.\"", "\"Oh, nice.\""], 0, null]]]
  ];
  let S = { step: 0, warm: 0, day: -1, ready: false, done: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const mix = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); return (h ^ (h >>> 15)) >>> 0; };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0;
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.bus_bookmark) K.bag.ITEMS.bus_bookmark = { ic: "🔖", n: ["윤서의 책갈피", "Yunseo's bookmark"], price: 0, buff: 10, d: ["\"버스에서 만난 선생님께\"라고 적힌 책갈피. 보면 10분 동안 XP +10%", "A bookmark that reads \"To my bus tutor.\" +10% XP for 10 min"] }; };
    setTimeout(reg, 0);
    K.on("busRide", e => {
      if (S.done || S.ready || (e?.mode !== "bus" && e?.mode !== "subway")) return;
      if (!ANY && (d() <= S.day || mix("bb:" + d() + ":" + (e.to || "")) % 3 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🚌 같은 버스의 그 사람이 또 보인다.", "🚌 That person from the bus is here again."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step >= STEPS.length;
      if (done) { S.done = 1; if (S.warm >= 4) { reg(); K.bag?.add?.("bus_bookmark", 1); } K.rpg?.addXP?.(80 + S.warm * 10, L("같은 버스 그 사람", "The person on the bus")); }
      else K.rpg?.addXP?.(good ? 15 : 5, L("버스에서", "On the bus"));
      if (good) K.life?.add?.("social", 8);
      save();
      K.emit("busBuddy", { step, good, done, warm: S.warm });
      return { good, done, warm: S.warm, react: c[2] };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🚌", color: "#4f9d69", t: L("같은 버스의 그 사람", "That person on the bus"), m: L(`${S.step + 1}/${STEPS.length}장`, `Chapter ${S.step + 1}/${STEPS.length}`), go: () => open() } : null);
    // 화면
    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "busbuddy"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🚌 같은 버스 그 사람", "🚌 That person on the bus"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("가끔 버스에서 윤서를 만나면 서로 손을 흔든다.", "When you see Yunseo on the bus now, you both wave."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`시내버스나 지하철을 타다 보면 또 마주칠 거예요. (${S.step}/${STEPS.length}장)`, `Keep riding buses and the subway and you'll run into them again. (${S.step}/${STEPS.length})`))); return frame(parts); }
      const st = STEPS[S.step];
      parts.push(el("p", "sub", L(`${S.step + 1}/${STEPS.length}장`, `Chapter ${S.step + 1}/${STEPS.length}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i), r = mix("bbo:" + S.step);
      for (let i = ord.length - 1; i > 0; i--) { const j = (r >>> (i * 3)) % (i + 1); [ord[i], ord[j]] = [ord[j], ord[i]]; }
      for (const i of ord) {
        const b = btn(P(st[1][i][0]), () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) p.append(el("p", "say", res.warm >= 4 ? L("윤서: \"다음 주에 우리 동네 단골 카페 와요. 커피는 제가 평생 살게요.\" 손때 묻은 책갈피를 하나 건넨다.", "Yunseo: \"Come to my regular café next week. Coffee's on me for life.\" They hand you a well-worn bookmark.") : L("윤서: \"버스에서 만난 인연도 인연이죠. 고마웠어요.\"", "Yunseo: \"A bus friendship still counts. Thank you.\""))), p.id = "buddy-done";
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.busBuddy = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
