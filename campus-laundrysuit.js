/* campus-laundrysuit.js: 👔 세탁소의 찾아가지 않은 정장. 가양동 세탁소 사장님(지어낸 인물)이 삼 년째 걸어 둔 정장 한 벌의 주인을 찾아 주는 시내 이야기 다섯 장.
   - 버스로 용전 가양(yongjeon-gayang)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 '면접용, 급함' 꼬리표, 2장 주머니 속 기차표, 3장 동문 연락(친구 부탁), 4장 정장 주인, 5장 면접 정장 나눔.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 lucky_tie(행운의 넥타이, 버프).
   이벤트 laundrySuit {step, good, done, warm}
   API: KRPG.laundrySuit = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.laundrysuit.v1"  끄기 ?laundrysuit=0, 시험 ?laundrysuitany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]laundrysuit=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.laundrysuit.v1", ANY = /[?&]laundrysuitany=1\b/.test(location.search), PLACE = "yongjeon-gayang";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["가양동 골목 세탁소. 비닐 씌운 옷들 사이에 먼지 앉은 정장 한 벌이 따로 걸려 있다. 꼬리표에 '면접용, 급함'. 사장님이 한숨을 쉰다. \"삼 년째야. 급하다더니 안 찾아가.\"", "A laundry down a Gayang-dong alley. Among the plastic-wrapped clothes hangs one dusty suit on its own. The tag reads 'For interview, urgent.' The owner sighs. \"Three years now. Urgent, and never picked up.\""],
      [[["\"주인 찾는 거 도와 드릴까요?\"", "\"Want help finding the owner?\""], 1, ["사장님이 장부를 꺼낸다. \"이름은 성만 적혀 있어. 김. 대전에 김 씨가 몇인데.\" 웃으면서도 장부를 넘겨 준다.", "The owner pulls out a ledger. \"Only a surname. Kim. How many Kims in Daejeon?\" Laughing, but handing it over."]],
       [["정장을 꺼내 상태를 살펴본다", "Take the suit down and look it over"], 1, ["어깨에 작은 학교 배지 구멍이 있다. 사장님이 고개를 갸웃한다. \"그러고 보니 학생 같았어.\"", "There's a tiny pin hole on the lapel, like for a school badge. The owner tilts their head. \"Come to think of it, looked like a student.\""]],
       [["\"그냥 버리시지 그러세요.\"", "\"Why not just toss it?\""], 0, ["\"남의 옷을 어떻게 버려.\" 사장님이 정장을 다시 비닐에 싼다.", "\"How can I throw out someone's clothes?\" The owner rewraps the suit."]]]],
    [["주머니를 다시 뒤지자 구겨진 기차표가 나온다. 대전에서 서울, 삼 년 전 3월. 뒷면에 볼펜으로 '떨어져도 웃기'라고 적혀 있다.", "Searching the pockets again, you find a crumpled train ticket: Daejeon to Seoul, March three years ago. On the back, in ballpoint: 'Smile even if you fail.'"],
      [[["날짜로 그 무렵 무슨 면접이 있었을지 생각한다", "Think about what interviews happened around that date"], 1, ["봄 채용 철이다. 학교 배지, 서울행 기차, 3월. 사장님이 무릎을 친다. \"카이스트 학생이었나 보다!\"", "Spring hiring season. A school pin, a train to Seoul, March. The owner slaps their knee. \"Must've been a KAIST student!\""]],
       [["뒷면 글씨를 사진으로 찍어 둔다", "Photograph the writing on the back"], 1, ["'떨어져도 웃기.' 글씨가 꾹꾹 눌려 있다. 쓴 사람이 꽤 떨렸던 모양이다.", "'Smile even if you fail.' Pressed hard into the paper. Whoever wrote it was nervous."]],
       [["기차표를 쓰레기통에 넣으려 한다", "Go to throw the ticket away"], 0, ["사장님이 손을 막는다. \"그것도 주인 거야.\"", "The owner stops your hand. \"That's theirs too.\""]]]],
    [["학교 동문 게시판에 글을 올려 보기로 한다. '가양동 세탁소에 삼 년 전 맡긴 면접 정장을 찾습니다.' 어떻게 써야 사람들이 읽어 줄까?", "You decide to post on the alumni board: 'Looking for the owner of an interview suit left at a Gayang-dong laundry three years ago.' How do you get people to read it?"],
      [[["기차표 뒷면 글씨 사진을 함께 올린다", "Include the photo of the ticket's message"], 1, ["하루 만에 댓글이 서른 개. '떨어져도 웃기, 이거 우리 과 선배 말버릇이에요!'", "Thirty comments in a day. 'Smile even if you fail, that was my senior's catchphrase!'"]],
       ["friend", 1, ["친구가 동아리 단톡방마다 글을 퍼 나른다. 저녁에 모르는 번호로 문자가 온다. '그 정장, 제 것 같아요.'", "Your friend shares it in every club chat. That evening a text from an unknown number: 'I think that suit is mine.'"]],
       [["이름 성만 적어 짧게 올린다", "Post just the surname, short"], 0, ["'김 씨 찾습니다.' 댓글이 '저요', '저도요'로 도배된다.", "'Looking for a Kim.' The comments flood with 'Me', 'Me too.'"]]]],
    [["세탁소에 들어온 사람은 작업복 차림의 청년이다. \"그날 면접 떨어지고 창피해서 못 찾으러 왔어요. 지금은 친구들이랑 작은 회사 해요.\" 정장을 보자 웃음이 터진다.", "In walks a young person in work clothes. \"I failed that interview and was too embarrassed to come back. Now I run a small company with friends.\" Kim bursts out laughing at the suit."],
      [[["기차표를 건네며 뒷면을 보여 준다", "Hand Kim the ticket, message side up"], 1, ["\"떨어져도 웃기. 제가 썼네요.\" 청년이 한참 웃다가 눈가를 훔친다. \"그래도 웃으면서 살았어요.\"", "\"Smile even if you fail. I wrote that.\" Kim laughs a long time, then wipes their eyes. \"I did keep smiling.\""]],
       [["세탁비 삼 년 치 이야기를 꺼낸다", "Bring up three years of storage fees"], 0, ["사장님이 손사래를 친다. \"됐어, 찾아간 것만 해도.\" 청년이 머쓱해한다.", "The owner waves it off. \"Forget it, just glad you came.\" Kim looks sheepish."]],
       [["사장님이 삼 년 동안 버리지 않았다고 전한다", "Tell Kim the owner never threw it out"], 1, ["청년이 사장님에게 꾸벅 인사한다. 사장님이 괜히 다리미를 만진다.", "Kim bows deeply to the owner, who fiddles with the iron to hide their face."]]]],
    [["청년이 정장을 다시 맡긴다. \"이거 면접 보는 학생들 빌려줘요. 세탁비는 제가 낼게요.\" 사장님이 가게 창에 종이를 붙인다. '면접 정장 빌려 드립니다.'", "Kim leaves the suit again. \"Lend this to students with interviews. I'll cover the cleaning.\" The owner tapes a sign in the window: 'Interview suits to lend.'"],
      [[["첫 번째로 빌려 갈 학생을 학교에서 찾아 주겠다고 한다", "Offer to find the first student borrower at school"], 1, ["청년이 넥타이 하나를 건넨다. \"이건 행운의 넥타이. 당신 거예요.\"", "Kim hands you a tie. \"Lucky tie. It's yours.\""]],
       [["꼬리표를 새로 써 붙인다: '면접용, 천천히'", "Write a new tag: 'For interview, take your time'"], 1, ["사장님이 그 꼬리표를 보고 소리 내어 웃는다. \"이게 낫네.\"", "The owner laughs out loud at the tag. \"Much better.\""]],
       [["다음에 또 오겠다며 먼저 나온다", "Say you'll come again and leave first"], 0, ["세탁소 다리미 김이 골목까지 퍼진다.", "Steam from the iron drifts out into the alley."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.lucky_tie) K.bag.ITEMS.lucky_tie = { ic: "👔", n: ["행운의 넥타이", "Lucky tie"], price: 0, buff: 10, d: ["세탁소 정장 주인이 준 넥타이. '떨어져도 웃기.' 들고 있으면 10분 동안 XP +10%.", "A tie from the suit's owner. 'Smile even if you fail.' Hold it for +10% XP for 10 minutes."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("laundrysuit1:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("laundrysuit2:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("👔 가양동 세탁소 창에 먼지 앉은 정장이 걸려 있다.", "👔 A dusty suit hangs in a Gayang-dong laundry window."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "laundrysuit"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("lucky_tie", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("세탁소의 찾아가지 않은 정장", "The unclaimed suit at the laundry"));
      if (good) K.life?.add?.("social", 8);
      K.emit("laundrysuit", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🪡", color: "#7a8fb0", t: L("세탁소의 찾아가지 않은 정장", "The unclaimed suit at the laundry"), m: L(`${S.step + 1}/${N}장, 용전 가양`, `Chapter ${S.step + 1}/${N}, Gayang`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "laundrysuit"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, "👔 " + L("세탁소의 찾아가지 않은 정장", "The unclaimed suit at the laundry"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("세탁소 창에 '면접 정장 빌려 드립니다' 종이가 붙어 있다. 꼬리표엔 '천천히'.", "A sign in the laundry window: 'Interview suits to lend.' The tag says 'take your time.'"))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 용전 가양에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Gayang and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("laundrysuit3:" + S.step + a) - mix("laundrysuit3:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "laundrysuit-done";
            p.append(el("p", null, res.gift ? L("행운의 넥타이를 가방에 넣었다. \"면접 날 매요. 떨어져도 웃고.\"", "You tuck the lucky tie into your bag. \"Wear it on interview day. And smile, even if you fail.\"") : L("세탁소 다리미 김이 골목으로 번진다. 정장은 이제 주인이 많다.", "Iron steam drifts into the alley. The suit has many owners now.")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.laundrySuit = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
