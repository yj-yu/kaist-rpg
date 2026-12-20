/* campus-lastclass.js: 🧑‍🏫 마지막 운동회. 가양동 언덕의 초등학교가 개교 61년 만에 문을 닫는 해, 표 교장 선생님(지어낸 인물)과 61년치 졸업생을 찾아 마지막 날 한 운동장에 모으는 시내 이야기 다섯 장.
   - 버스로 용전, 가양(yongjeon-gayang)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 전교생 열한 명, 2장 흩어진 졸업생, 3장 동창회 망설임, 4장 학교 다음 쓰임, 5장 마지막 종. 2장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 class_photo(마지막 단체 사진, 버프).
   이벤트 lastClass {step, good, done, warm}
   API: KRPG.lastClass = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.lastclass.v1"  끄기 ?lastclass=0, 시험 ?lastclassany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]lastclass=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.lastclass.v1", ANY = /[?&]lastclassany=1\b/.test(location.search), PLACE = "yongjeon-gayang";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["가양동 언덕 위 초등학교 정문에 현수막이 걸렸다. \"개교 61년, 올해로 문을 닫습니다.\" 운동장엔 아이들 열한 명이 전부다. 현관에서 표 교장 선생님이 졸업 사진 액자를 하나씩 닦고 있다. 액자는 예순 개다.", "A banner hangs on the gate of the elementary school on the hill in Gayang-dong: \"Founded 61 years ago. Closing this year.\" Eleven kids are the whole playground. In the entrance hall, Principal Pyo is wiping graduation photo frames one by one. There are sixty of them."],
      [[["학교가 왜 문을 닫는지, 액자 속 사람들은 누구인지 여쭌다", "Ask why the school is closing and who's in the photos"], 1, ["\"아파트가 다 신도시 쪽으로 갔어. 남은 동네엔 아이가 없고.\" 교장 선생님이 첫 액자를 가리킨다. \"1기는 서른두 명. 교실이 모자라서 오전반, 오후반을 했대.\" 마지막 빈 자리를 쓰다듬는다. \"61기는 열한 명.\"", "\"The apartments all moved to the new town. There are no kids left in this neighborhood.\" The principal points to the first frame. \"Class one had thirty-two. Not enough classrooms, so they split into morning and afternoon.\" They touch the last empty hook. \"Class sixty-one has eleven.\""]],
       [["운동장으로 나가 아이들 열한 명과 피구 한 판을 한다", "Head out to the playground and play dodgeball with the eleven kids"], 1, ["열한 명에 한 명 더하니 딱 여섯 대 여섯. 6학년 반장이 소리친다. \"우리 학교에서 피구 짝 맞은 거 처음이에요!\" 교장 선생님이 현관에서 웃는다.", "Eleven plus you makes six on six. The sixth-grade class president yells, \"First time our school's had even dodgeball teams!\" The principal laughs from the doorway."]],
       [["요즘 다 그렇다며 고개를 끄덕이고 지나간다", "Nod that it's the same everywhere these days and move on"], 0, ["교장 선생님이 액자를 내려놓는다. \"그렇지. 다 그렇지.\" 걸레질이 조금 느려진다.", "The principal sets the frame down. \"That's right. Same everywhere.\" The wiping slows a little."]]]],
    [["교장 선생님: \"마지막 날에 졸업생을 다 부르고 싶은데, 주소가 없어. 육십 년이야. 다들 어디 사는지 몰라.\"", "Principal Pyo: \"I want to invite every graduate on the last day, but there are no addresses. Sixty years. Nobody knows where they all live.\""],
      [[["졸업 연도별 포스터를 만들어 동네 가게, 경로당, 정류장에 붙인다", "Make posters by graduation year and put them up in shops, the seniors' center, and bus stops"], 1, ["\"1970년대 졸업생 찾습니다\" 포스터 앞에서 장 보던 할머니가 걸음을 멈춘다. \"나 3기야.\" 그날 저녁 교장 선생님 전화가 쉬지 않고 울린다. 한 사람이 다섯 사람을 데려온다.", "A grandma out shopping stops in front of a \"Calling 1970s graduates\" poster. \"I'm class three.\" That evening the principal's phone doesn't stop ringing. Each caller brings five more."]],
       ["friend", 1, ["친구가 졸업 연도마다 동창 단체방을 하나씩 만들어 이어 준다. 사흘 만에 단체방이 마흔 개. \"우리 반 담임 선생님 아직 살아 계세요!\"", "Your friend sets up a group chat for each graduating year and links them up. Forty chats in three days. \"Our homeroom teacher is still alive!\""]],
       [["교육청에 졸업생 명부를 달라고 요청한다", "Ask the education office for the graduate register"], 0, ["\"개인정보라 드릴 수 없습니다.\" 답장은 한 줄이다. 교장 선생님이 수화기를 내려놓는다.", "\"We can't share personal information.\" One line. The principal hangs up."]]]],
    [["연락은 오는데 망설이는 사람이 많다. \"교실도 없어지는데 가서 뭐 해.\" \"아는 얼굴이 있으려나.\" 교장 선생님이 명단을 보며 한숨을 쉰다.", "People are getting in touch, but many hesitate. \"The classrooms are going away. What's the point?\" \"Will I even know anyone?\" The principal sighs over the list."],
      [[["기수마다 자기들이 쓰던 교실을 하루 동안 맡아 꾸미자고 한다", "Suggest each class take over the room they once used and decorate it for the day"], 1, ["\"3학년 2반이요? 그 교실 우리 거였어요!\" 기수마다 교실 하나씩 신청이 들어온다. 1기 졸업생 할머니는 오후반 교실을 고른다. \"나는 오후반이었어.\"", "\"Grade three, room two? That was ours!\" Each class claims a room. A grandma from class one picks the afternoon-shift classroom. \"I was in the afternoon group.\""]],
       [["옛 운동회 종목, 박 터뜨리기와 이어달리기를 다시 하자고 한다", "Suggest reviving the old sports-day events: the basket-bursting toss and the relay"], 1, ["\"박 터뜨리기?\" 오십 대 졸업생이 웃음을 터뜨린다. \"그거 우리 때 박이 안 터져서 교장 선생님이 막대로 쳤잖아.\" 망설이던 사람들이 하나둘 참가 신청을 한다.", "\"Basket-bursting?\" A graduate in their fifties bursts out laughing. \"In our year it wouldn't open and the principal had to whack it with a stick.\" One by one, the hesitant ones sign up."]],
       [["축사와 기념 공연으로 꽉 찬 식순을 짠다", "Draw up a formal program packed with speeches and performances"], 0, ["식순표를 본 졸업생 하나가 말한다. \"두 시간 앉아만 있다 가는 거네요.\" 신청 명단에서 이름 몇 개가 지워진다.", "A graduate reads the program and says, \"So we just sit for two hours.\" A few names come off the list."]]]],
    [["동네에 다른 걱정이 돈다. \"학교 문 닫으면 저 건물은 어떻게 돼? 흉물로 남는 거 아냐?\" 교육청은 아직 정한 게 없다고 한다.", "A different worry spreads through the neighborhood. \"What happens to the building when the school closes? Will it just rot?\" The education office says nothing's been decided."],
      [[["마지막 날 운동장에 '학교 다음 쓰임' 투표함을 놓자고 한다", "Suggest a ballot box on the playground on the last day: 'What should the school become?'"], 1, ["교장 선생님이 칠판에 적는다. \"마을 도서관, 어르신 쉼터, 아이 돌봄, 동네 체육관.\" \"주민 의견을 모아서 교육청에 그대로 보낼게.\"", "The principal writes on a blackboard: \"Village library, seniors' lounge, after-school care, community gym.\" \"I'll send whatever the neighborhood picks straight to the education office.\""]],
       [["열한 명과 졸업생이 함께 묻을 타임캡슐을 준비한다", "Prepare a time capsule for the eleven kids and the graduates to bury together"], 1, ["6학년 반장이 묻는다. \"언제 열어요?\" 교장 선생님이 답한다. \"개교 100년 되는 해.\" 반장이 손가락을 접어 본다. \"그럼 저 쉰 살이에요.\"", "The class president asks, \"When do we open it?\" The principal answers, \"The school's hundredth year.\" The kid counts on their fingers. \"I'll be fifty.\""]],
       [["정문 앞에 큰 기념비를 세우자고 한다", "Suggest putting up a big memorial stone by the gate"], 0, ["견적이 나오자 교장 선생님이 웃는다. \"이 돈이면 아이들 졸업 여행을 세 번 보내.\"", "When the quote comes in, the principal laughs. \"With that money we could send the kids on a graduation trip three times.\""]]]],
    [["마지막 날. 운동장에 삼백 명이 넘게 모였다. 61기 열한 명이 졸업장을 받는다. 맨 앞줄엔 1기 졸업생 할머니가 앉아 있다. 일흔여덟. 현관 위 낡은 종이 아직 걸려 있다.", "The last day. Over three hundred people fill the playground. Class sixty-one's eleven receive their diplomas. In the front row sits the grandma from class one. Seventy-eight. The old bell still hangs above the entrance."],
      [[["1기 할머니와 61기 반장이 같이 마지막 종을 치게 한다", "Have the grandma from class one and the class sixty-one president ring the last bell together"], 1, ["두 손이 한 줄을 잡는다. 땡, 땡, 땡. 운동장이 조용해진다. 할머니가 반장 손을 꼭 쥔다. \"육십 년 전에 나도 이 종 소리 듣고 학교 왔어.\"", "Two hands on one rope. Clang, clang, clang. The playground goes quiet. The grandma squeezes the kid's hand. \"Sixty years ago, that bell was what called me to school too.\""]],
       [["삼백 명이 운동장에 모여 61기가 가운데 서는 단체 사진을 찍자고 한다", "Gather all three hundred for one group photo, with class sixty-one in the middle"], 1, ["\"하나, 둘, 셋!\" 사진 한 장에 61년이 들어간다. 교장 선생님이 그 사진을 현관 마지막 빈 자리에 건다. 예순한 번째 액자다.", "\"One, two, three!\" Sixty-one years fit in one picture. The principal hangs it on the last empty hook in the hall. The sixty-first frame."]],
       [["졸업장 수여만 보고 먼저 나온다", "Watch the diplomas handed out and leave early"], 0, ["언덕을 내려오는 길에 종소리가 들린다. 돌아보니 운동장 위로 박이 터진다. 거기 없었다.", "Walking down the hill you hear the bell. You turn and see a basket burst over the playground. You weren't there."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.class_photo) K.bag.ITEMS.class_photo = { ic: "🧑‍🏫", n: ["마지막 단체 사진", "The last class photo"], price: 0, buff: 10, d: ["가양동 언덕 학교 마지막 날 삼백 명이 함께 찍은 단체 사진. 들고 있으면 10분 동안 XP +10%.", "The group photo of three hundred people on the last day of the hilltop school in Gayang-dong. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("las:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("lastclass:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🧑‍🏫 가양동 언덕 위 학교 정문에 \"올해로 문을 닫습니다\" 현수막이 걸렸다.", "🧑‍🏫 A banner on the hilltop school gate in Gayang-dong: \"Closing this year.\""));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "lastclass"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("class_photo", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("마지막 운동회", "The last sports day"));
      if (good) K.life?.add?.("social", 8);
      K.emit("lastClass", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🧑‍🏫", color: "#fda4af", t: L("마지막 운동회", "The last sports day"), m: L(`${S.step + 1}/${N}장, 가양동 언덕 학교`, `Chapter ${S.step + 1}/${N}, Hilltop school, Gayang-dong`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "lastclass"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🧑‍🏫 마지막 운동회", "🧑‍🏫 The last sports day"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("가양동 언덕 학교 현관에 예순한 번째 액자가 걸려 있다. 정문 옆 게시판엔 \"마을 도서관으로 다시 엽니다\" 공고가 붙었다.", "The sixty-first frame hangs in the hall of the hilltop school in Gayang-dong. A notice by the gate reads \"Reopening as a village library.\""))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 가양에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Gayang and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orla:" + S.step + a) - mix("orla:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "lastclass-done";
            p.append(el("p", null, res.gift ? L("표 교장 선생님이 단체 사진 한 장을 더 뽑아 건넨다. \"너도 이 운동장에 있었잖아.\"", "Principal Pyo hands you an extra print of the group photo. \"You were on this playground too.\"") : L("표 교장 선생님이 현관 열쇠를 돌리며 손을 흔든다. 종 줄이 바람에 흔들린다.", "Principal Pyo turns the key in the front door and waves. The bell rope sways in the wind.")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.lastClass = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
