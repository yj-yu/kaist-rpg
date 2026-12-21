/* campus-failnight.js: ⚡ 망한 실험의 밤. 신성동 과학고 2학년 나래가 대회 준비 실험을 석 달 만에 망치고 동아리를 그만두려 하자, 은퇴를 앞둔 연구원 무현 박사님, 동네 북카페 보라 사장님(모두 지어낸 인물)과 주인공이 연구원과 학생이 실패한 실험만 발표하는 동네 '망한 실험의 밤'을 여는 시내 이야기 다섯 장.
   - 버스로 도룡, 신성(doryong-sinseong)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 버린 공책, 2장 박사님의 서랍, 3장 발표 규칙, 4장 첫 밤, 5장 다음 실험. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 fail_badge(망한 실험 배지, 버프).
   이벤트 failNight {step, good, done, warm}
   API: KRPG.failNight = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.failnight.v1"  끄기 ?failnight=0, 시험 ?failnightany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]failnight=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.failnight.v1", ANY = /[?&]failnightany=1\b/.test(location.search), PLACE = "doryong-sinseong";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["신성동 북카페, 저녁. 과학고 2학년 나래가 실험 공책을 쓰레기통에 넣으려다 멈춘다. 공책 마지막 쪽엔 빨간 펜으로 큰 엑스. \"석 달 동안 키운 결정이 하나도 안 자랐어요. 대회는 다음 달이고요. 동아리 그만두려고요.\" 보라 사장님이 계산대 너머로 쳐다본다.", "Evening at a book café in Sinseong-dong. Narae, a junior at a science high school, is about to toss a lab notebook in the trash and stops. The last page has a big red X. \"Three months growing crystals and not one grew. The competition's next month. I'm quitting the club.\" Café owner Bora looks over from the counter."],
      [[["공책은 버리지 말고, 무엇을 했고 어디서 틀어졌는지 같이 한 장씩 넘겨 보자고 한다", "Ask Narae not to toss it, and suggest going through page by page together: what was done, where it went wrong"], 1, ["나래가 마지못해 공책을 편다. 온도, 농도, 날짜가 빼곡하다. 그런데 이 주째부터 온도 칸이 비어 있다. \"그때 온도계가 깨져서요. 그냥 비슷하겠지 했어요.\" 나래가 그 칸을 한참 본다. \"여기서부터였나.\"", "Narae reluctantly opens the notebook: temperature, concentration, dates packed in. But from week two, the temperature column is blank. \"The thermometer broke then. I figured it'd be about the same.\" Narae stares at that column. \"Did it start here?\""]],
       [["보라 사장님께 이 카페 단골 연구원 중에 실험 망해 본 분이 있는지 여쭤본다", "Ask Bora if any of the researchers who frequent the café have had experiments fail"], 1, ["보라 사장님이 웃는다. \"망해 본 적 없는 사람이 있나? 저기 창가 무현 박사님. 삼십 년째 오시는데, 맨날 '오늘도 망했어' 하셔.\" 창가 자리의 흰머리 연구원이 고개를 든다. \"부르셨어요?\"", "Bora laughs. \"Is there anyone who hasn't? Dr. Muhyeon by the window. Thirty years a regular, and every day it's 'failed again today.'\" A gray-haired researcher at the window seat looks up. \"You called?\""]],
       [["대회가 코앞이면 다른 주제로 빨리 바꾸라고 한다", "Say with the competition so close, switch topics fast"], 0, ["나래가 공책을 쓰레기통에 넣는다. 새 주제를 잡지만 한 달은 너무 짧다. 대회 날 나래는 객석에 앉아 있다. 북카페 쓰레기통은 그날 밤 비워진다.", "Narae drops the notebook in the bin. A new topic, but a month is too short. On competition day, Narae sits in the audience. The café trash is emptied that night."]]]],
    [["무현 박사님이 나래 공책을 넘기다 웃는다. \"온도계 깨진 날, 나도 있었지.\" 박사님이 가방에서 누렇게 바랜 공책 한 묶음을 꺼낸다. \"은퇴하면서 연구실 서랍 정리하다 나온 거야. 다 망한 것들.\" 나래가 눈을 동그랗게 뜬다. \"박사님도요?\"", "Flipping Narae's notebook, Dr. Muhyeon smiles. \"I had a broken-thermometer day too.\" From a bag, the doctor pulls a bundle of yellowed notebooks. \"Found these cleaning out my lab drawer before retiring. All failures.\" Narae's eyes go wide. \"You too?\""],
      [[["박사님께 그 공책 중 하나를 골라 어떻게 망했고 그다음 무엇을 했는지 들려 달라고 부탁한다", "Ask the doctor to pick one notebook and tell how it failed and what came next"], 1, ["박사님이 가장 두꺼운 공책을 편다. \"이건 이 년 걸렸는데 결과가 반대로 나왔어. 그런데 반대로 나온 이유를 쫓다가 다른 걸 찾았지. 그게 내 제일 유명한 논문이야.\" 나래가 박사님 공책의 빨간 엑스를 손가락으로 짚는다. 자기 것보다 크다.", "The doctor opens the thickest one. \"Two years, and the result came out backwards. But chasing why it was backwards, I found something else. That became my best-known paper.\" Narae traces the red X in the doctor's notebook. It's bigger than theirs."]],
       [["나래와 박사님 공책을 나란히 펴고, 망한 이유를 칸으로 나눠 적어 보자고 한다", "Lay Narae's and the doctor's notebooks side by side and sort the reasons for failure into columns"], 1, ["칸이 셋. '측정을 안 함.' '변수를 한꺼번에 바꿈.' '운.' 박사님 공책 이유가 첫 칸에 둘, 둘째 칸에 셋. 나래 것은 첫 칸에 하나. 박사님이 말한다. \"운 칸은 생각보다 비어 있어. 대부분 이 두 칸이야.\" 나래가 고개를 끄덕인다.", "Three columns: \"Didn't measure.\" \"Changed several variables at once.\" \"Luck.\" The doctor's reasons: two in the first, three in the second. Narae's: one in the first. The doctor says, \"The luck column is emptier than you'd think. It's mostly these two.\" Narae nods."]],
       [["박사님은 박사님이고 학생은 다르다고 한다", "Say a doctor's experience is different from a student's"], 0, ["박사님이 공책 묶음을 가방에 다시 넣는다. \"그렇지, 시대가 다르니까.\" 나래는 끝까지 박사님 공책을 펴 보지 않는다. 그 공책들은 다음 주 폐지로 나간다.", "The doctor puts the bundle back in the bag. \"True, different times.\" Narae never opens the doctor's notebooks. They go out as recycling the next week."]]]],
    [["보라 사장님이 북카페 벽에 종이를 붙인다. '망한 실험의 밤. 다음 달 금요일.' 그런데 발표하겠다는 사람이 없다. 나래도 망설인다. \"망한 걸 왜 사람들 앞에서 말해요. 창피하잖아요.\"", "Bora posts a sign on the café wall: \"Night of Failed Experiments. A Friday next month.\" But nobody volunteers to present. Narae hesitates too. \"Why say your failure in front of people? It's embarrassing.\""],
      [[["발표 규칙을 정하자고 한다. 오 분, 무엇을 했나, 어디서 틀어졌나, 다음엔 뭘 바꿀까. 박수는 '망했다' 할 때", "Suggest rules: five minutes; what you did, where it went wrong, what you'd change. Applause comes at the word 'failed'"], 1, ["보라 사장님이 규칙을 칠판에 쓴다. 맨 밑에 하나 더. '고칠 점 말고 궁금한 점만 묻기.' 무현 박사님이 첫 발표자로 이름을 적는다. 나래가 한참 칠판을 보다 그 밑에 이름을 쓴다. 작게.", "Bora writes the rules on a chalkboard, and one more at the bottom: \"Ask only curious questions, not corrections.\" Dr. Muhyeon signs up as the first presenter. After staring at the board a while, Narae writes their name below. Small."]],
       ["friend", 1, ["친구가 학교 대학원생 셋을 데려온다. 셋 다 '논문 떨어진 이야기'를 하겠단다. 한 사람이 말한다. \"교수님 앞에서는 못 하는 얘기를 여기서 할 수 있다니.\" 칠판 발표자 명단이 여섯으로 늘어난다. 나래가 대학원생 이름 밑에 자기 이름을 쓴다.", "Your friend brings three campus grad students, all wanting to talk about rejected papers. One says, \"Finally a place to say what I can't in front of my advisor.\" The presenter list on the board grows to six. Narae writes their name under the grad students'."]],
       [["사람들이 많이 오게 '성공한 실험도 같이 발표'로 바꾸자고 한다", "Suggest drawing a crowd by letting people present successful experiments too"], 0, ["발표 신청이 성공 이야기로 꽉 찬다. 나래가 이름을 지운다. 무현 박사님도 망한 공책 대신 상 받은 논문을 들고 온다. 행사는 다른 학술 행사와 다를 게 없어진다.", "The sign-up fills with success stories. Narae erases their name. Even Dr. Muhyeon brings an award-winning paper instead of the failed notebooks. The event ends up like any other academic talk."]]]],
    [["망한 실험의 밤. 북카페에 의자 서른, 사람 마흔. 무현 박사님 발표가 끝나자 박수가 터진다. \"그래서 이 년이 날아갔습니다!\" 다음은 나래 차례. 나래가 공책을 쥐고 일어서다 다리가 굳는다. 맨 앞줄 중학생들이 쳐다본다.", "The Night of Failed Experiments. Thirty chairs, forty people in the book café. Dr. Muhyeon finishes to a burst of applause: \"And that's how I lost two years!\" Narae is next, stands gripping the notebook, and freezes. Middle schoolers in the front row look up."],
      [[["나래 옆에 서서 공책 빈 온도 칸 쪽을 같이 펴 들어 주고, 그 칸 이야기부터 하게 한다", "Stand beside Narae, hold up the page with the blank temperature column, and let them start from that"], 1, ["나래가 빈 칸을 가리킨다. \"여기서부터 망했어요. 온도계가 깨졌는데 비슷하겠지 했거든요.\" 객석에서 누군가 외친다. \"망했다!\" 박수. 나래가 웃음을 터뜨린다. 그다음 말은 술술 나온다. 맨 앞줄 중학생이 손을 든다. \"그럼 다음엔 뭘 해요?\"", "Narae points to the blank. \"This is where it failed. The thermometer broke and I figured it'd be about the same.\" Someone in the audience shouts, \"Failed!\" Applause. Narae bursts out laughing, and the rest flows. A middle schooler in the front raises a hand. \"So what will you do next?\""]],
       [["무현 박사님께 나래 발표 앞에 '나도 온도계 깬 적 있다'고 한마디 해 달라고 부탁한다", "Ask Dr. Muhyeon to say \"I've broken a thermometer too\" before Narae's turn"], 1, ["박사님이 마이크를 잡는다. \"다음 발표자는 저랑 똑같은 실수를 했습니다. 다만 저보다 사십 년 빨리요.\" 웃음이 터진다. 나래 어깨가 풀린다. 발표가 끝나자 박사님이 맨 먼저 박수를 친다.", "The doctor takes the mic. \"The next presenter made exactly my mistake. Just forty years sooner.\" Laughter. Narae's shoulders loosen. When the talk ends, the doctor is first to clap."]],
       [["떨리면 그냥 공책만 보여 주고 내려오라고 한다", "Say if nervous, just show the notebook and step down"], 0, ["나래가 공책을 들어 보이고 얼른 내려온다. 객석이 어색하게 박수를 친다. 맨 앞줄 중학생이 옆 친구에게 묻는다. \"뭐가 망한 거야?\" 아무도 모른다.", "Narae holds up the notebook and hurries down. Awkward applause. A middle schooler in front asks a friend, \"What failed?\" Nobody knows."]]]],
    [["한 달 뒤. 나래가 새 온도계를 사서 결정 실험을 다시 시작했다. 대회는 지나갔다. 북카페 칠판엔 '망한 실험의 밤 2회' 공지. 발표 신청자가 열둘이다. 무현 박사님이 은퇴 날짜를 앞두고 나래에게 공책 묶음을 내민다. \"이거 버리지 말고 가져가.\"", "A month later. Narae bought a new thermometer and restarted the crystal experiment. The competition has passed. The café board announces \"Night of Failed Experiments #2,\" with twelve sign-ups. Days before retiring, Dr. Muhyeon holds out the bundle of notebooks to Narae. \"Don't throw these out. Take them.\""],
      [[["나래와 박사님 공책을 북카페 책장 한 칸에 '망한 공책 서가'로 꽂아, 누구나 빌려 읽게 하자고 한다", "Suggest shelving Narae's and the doctor's notebooks on one café shelf as a \"failed notebooks library\" anyone can borrow"], 1, ["보라 사장님이 책장 한 칸을 비운다. 박사님 공책 일곱, 나래 공책 하나. 한 주 뒤 중학생 하나가 박사님 공책을 빌려 간다. 반납할 때 쪽지가 끼워져 있다. '저도 이번에 망했어요. 다음 발표 신청할게요.'", "Bora clears a shelf: seven of the doctor's notebooks, one of Narae's. A week later a middle schooler borrows one of the doctor's. A note is tucked inside on return: \"I failed this time too. I'll sign up for the next one.\""]],
       [["나래가 다음 망한 실험의 밤 사회를 보고, 맨 앞줄 중학생들을 첫 발표자로 초대하게 한다", "Have Narae host the next night and invite the front-row middle schoolers as first presenters"], 1, ["2회 밤, 나래가 마이크를 잡는다. \"첫 발표는 중학교 1학년, 화산 모형이 안 터진 이야기입니다.\" 박수. 무현 박사님은 이번엔 객석 맨 뒤에 앉아 있다. 나래가 발표 사이에 말한다. \"제 결정은 이번에 자랐어요. 아주 조금.\" 박사님이 제일 크게 외친다. \"망했다!\" 그리고 웃는다.", "Night two, Narae takes the mic. \"Our first presenter: a seventh-grader whose volcano model didn't erupt.\" Applause. Dr. Muhyeon sits in the back row this time. Between talks, Narae says, \"My crystals grew this time. A tiny bit.\" The doctor shouts loudest, \"Failed!\" and laughs."]],
       [["실험이 잘되기 시작했으니 이제 행사는 그만해도 되겠다고 한다", "Say now that the experiment's working, the event can stop"], 0, ["2회 공지가 칠판에서 지워진다. 박사님 공책 묶음은 북카페 창고 상자에 들어간다. 맨 앞줄 중학생 하나가 다음 달 칠판을 보다 그냥 돌아간다.", "The #2 notice is erased. The doctor's notebooks go into a box in the café storeroom. A middle schooler from the front row looks at the board the next month and just leaves."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.fail_badge) K.bag.ITEMS.fail_badge = { ic: "⚡", n: ["망한 실험 배지", "A failed experiment badge"], price: 0, buff: 10, d: ["신성동 북카페 망한 실험의 밤 발표자에게 주는 빨간 엑스 배지. 들고 있으면 10분 동안 XP +10%.", "The red-X badge given to presenters at the Sinseong-dong café's Night of Failed Experiments. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("fai:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("failnight:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("⚡ 신성동 북카페, 나래가 빨간 엑스 그은 실험 공책을 쓰레기통 위에 들고 멈춰 있다.", "⚡ At a Sinseong-dong book café, Narae pauses over the trash with a lab notebook marked with a red X."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "failnight"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("fail_badge", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("망한 실험의 밤", "The Night of Failed Experiments"));
      if (good) K.life?.add?.("social", 8);
      K.emit("failNight", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "⚡", color: "#fef08a", t: L("망한 실험의 밤", "The Night of Failed Experiments"), m: L(`${S.step + 1}/${N}장, 신성동 북카페`, `Chapter ${S.step + 1}/${N}, A book café in Sinseong-dong`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "failnight"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("⚡ 망한 실험의 밤", "⚡ The Night of Failed Experiments"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("신성동 북카페 책장 한 칸에 \"망한 공책 서가\". 칠판엔 다음 망한 실험의 밤 발표자 명단.", "One shelf at the Sinseong-dong book café: the \"failed notebooks library.\" On the board, the next night's presenter list."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 도룡, 신성에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Doryong or Sinseong and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orfa:" + S.step + a) - mix("orfa:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "failnight-done";
            p.append(el("p", null, res.gift ? L("나래가 빨간 엑스 배지를 달아 준다. \"다음에 망하면 이거 달고 와서 발표해요. 박수는 '망했다' 할 때예요.\"", "Narae pins a red-X badge on you. \"Next time you fail, wear this and come present. Applause comes at 'failed.'\"") : L("보라 사장님이 칠판을 가리킨다. \"다음 달 금요일! 망한 거 하나 들고 와요.\"", "Bora points at the board. \"Friday next month! Bring one failure.\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.failNight = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
