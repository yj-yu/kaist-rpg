/* campus-firstpedal.js: 🪽 예순여덟의 두발자전거. 가양동에 사는 정심 할머니가 어릴 때 공장에 다니느라 못 배운 자전거를 손주 여울이 타는 걸 보고 예순여덟에 배우기로 하자, 자전거 가게 태식 사장님, 아홉 살 여울(모두 지어낸 인물)과 주인공이 처음부터 차근차근 돕는 시내 이야기 다섯 장.
   - 버스로 용전, 가양(yongjeon-gayang)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 부러운 바퀴, 2장 페달 없는 자전거, 3장 넘어지는 법, 4장 첫 자전거길, 5장 나란히. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 pedal_bell(정심 할머니 자전거 벨, 버프).
   이벤트 firstPedal {step, good, done, warm}
   API: KRPG.firstPedal = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.firstpedal.v1"  끄기 ?firstpedal=0, 시험 ?firstpedalany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]firstpedal=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.firstpedal.v1", ANY = /[?&]firstpedalany=1\b/.test(location.search), PLACE = "yongjeon-gayang";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["가양동 공원 산책길, 토요일 아침. 아홉 살 여울이 자전거로 원을 그리며 \"할머니, 봐요!\" 한다. 정심 할머니가 벤치에서 손뼉을 치다가 조용히 말한다. \"나는 열네 살부터 공장 다녀서 저걸 못 배웠어. 지금 배우면 웃기겠지?\"", "A Saturday morning on a park path in Gayang-dong. Nine-year-old Yeoul circles on a bike shouting, \"Grandma, look!\" Grandma Jeongsim claps from a bench, then says quietly, \"I started factory work at fourteen, so I never learned that. Would it be silly to learn now?\""],
      [[["전혀 안 웃기다고, 다음 주에 같이 자전거 가게에 가 보자고 한다", "Say it's not silly at all and suggest visiting a bike shop together next week"], 1, ["정심 할머니가 한참 여울을 보다가 고개를 끄덕인다. \"그럼 한번 가 보기만 해.\" 여울이 자전거를 세우고 달려온다. \"할머니도 타요? 진짜요?\" 할머니 얼굴이 빨개진다.", "Grandma Jeongsim watches Yeoul for a long while, then nods. \"Just to look, then.\" Yeoul drops the bike and runs over. \"You're going to ride? Really?\" Grandma goes pink."]],
       [["여울에게 할머니 선생님이 되어 줄 수 있냐고 묻는다", "Ask Yeoul if they'd like to be Grandma's teacher"], 1, ["여울이 가슴을 편다. \"저 작년에 배웠어요. 다 기억해요.\" 공책을 꺼내 적는다. '할머니 자전거 수업. 1. 무서워하지 않기.' 정심 할머니가 그 줄을 보고 웃는다. \"선생님이 엄하네.\"", "Yeoul puffs up. \"I learned last year. I remember everything.\" They pull out a notebook and write: \"Grandma's bike lessons. 1. Don't be scared.\" Grandma Jeongsim laughs at that line. \"Strict teacher.\""]],
       [["나이 들어 넘어지면 크게 다치니 걷기 운동이 낫다고 한다", "Say a fall at that age could be serious, so walking is better exercise"], 0, ["정심 할머니가 고개를 끄덕인다. \"그렇지.\" 여울 자전거가 원을 그리는 동안 할머니는 벤치에 앉아만 있다. 돌아가는 길에 할머니가 한 번 뒤를 돌아본다.", "Grandma Jeongsim nods. \"That's true.\" While Yeoul circles, Grandma just sits on the bench. On the way home, Grandma glances back once."]]]],
    [["용전동 자전거 가게. 태식 사장님이 할머니 키를 눈으로 잰다. 가게 앞에 반짝이는 새 자전거들이 서 있다. 정심 할머니가 바구니 달린 높은 자전거 앞에서 멈춘다. \"이게 예쁘네. 장 볼 때도 좋겠고.\"", "A bike shop in Yongjeon-dong. Taesik, the owner, sizes up Grandma by eye. Shiny new bikes stand out front. Grandma Jeongsim stops at a tall one with a basket. \"This one's pretty. Good for groceries too.\""],
      [[["태식 사장님께 처음 배우는 사람에게 맞는 자전거를 여쭤본다. 앉아서 두 발이 땅에 닿는 것", "Ask Taesik what suits a first-time rider: one where both feet reach the ground while seated"], 1, ["태식 사장님이 낮은 자전거를 꺼내 안장을 끝까지 내린다. 할머니가 앉자 두 발바닥이 땅에 납작 붙는다. \"이게 시작이에요. 바구니는 타게 되면 달아 드릴게요.\" 할머니가 발을 굴러 본다. \"이건 안 무섭네.\"", "Taesik brings out a low bike and drops the saddle all the way. When Grandma sits, both soles rest flat on the ground. \"This is where you start. I'll add the basket once you're riding.\" Grandma pushes with their feet. \"This isn't scary.\""]],
       [["사장님께 페달을 떼고 발로 밀며 균형부터 익히는 방법을 쓸 수 있냐고 묻는다", "Ask whether the pedals could come off so Grandma learns balance first by pushing with their feet"], 1, ["태식 사장님이 웃으며 렌치를 든다. \"요즘 아이들 다 그렇게 배워요. 어른도 똑같아요.\" 페달 두 개가 빠진다. 여울이 신기해한다. \"그럼 킥보드 같네!\" 할머니가 가게 앞 보도에서 발로 밀며 세 걸음을 미끄러진다.", "Taesik laughs and picks up a wrench. \"That's how kids learn now. Adults are the same.\" Off come both pedals. Yeoul is amazed. \"So it's like a scooter!\" Grandma pushes off on the sidewalk outside and glides three steps."]],
       [["예쁜 바구니 자전거로 정한다", "Go with the pretty basket bike"], 0, ["안장이 높아 할머니 발끝만 땅에 닿는다. 가게 앞에서 올라타려다 자전거가 기울고, 태식 사장님이 얼른 붙잡는다. 할머니가 자전거에서 내려 한 발 물러선다. \"역시 안 되겠어.\"", "The saddle's so high only Grandma's toes reach the ground. Mounting outside the shop, the bike tips and Taesik grabs it just in time. Grandma climbs off and steps back. \"I guess not.\""]]]],
    [["가양동 공원 넓은 마당, 일요일 아침 일곱 시. 사람이 없다. 정심 할머니가 헬멧 끈을 몇 번이나 고쳐 맨다. 발로 밀며 가는 건 되는데, 발을 떼면 자꾸 한쪽으로 기운다. \"넘어질 것 같아서 발을 못 떼겠어.\"", "The wide plaza in a Gayang-dong park, seven on a Sunday morning, empty. Grandma Jeongsim refastens the helmet strap again and again. Pushing along works, but lifting their feet makes the bike lean. \"I feel like I'll fall, so I can't lift my feet.\""],
      [[["넘어질 때 핸들을 놓고 발을 딛는 법을 먼저 천천히 연습해 보자고 한다", "Suggest slowly practicing how to fall first: let go of the handlebars and plant a foot"], 1, ["서 있는 채로 자전거를 일부러 기울인다. 할머니가 발을 딛는다. 다섯 번, 열 번. \"아, 이렇게 내리면 되는구나.\" 그다음부터 발을 떼는 시간이 길어진다. 두 초, 네 초, 여섯 초. 여울이 숫자를 소리 내어 센다.", "Standing still, you deliberately tip the bike. Grandma plants a foot. Five times, ten. \"Oh, that's how you get off.\" After that, their feet stay up longer: two seconds, four, six. Yeoul counts out loud."]],
       ["friend", 1, ["친구가 학교 자전거 동아리 둘을 데려온다. 대학생들이 마당에 분필로 길게 선 두 줄을 긋는다. '이 안에서만, 멀리 보면서.' 한 사람이 할머니 옆을 같이 걷는다. \"발 말고 저기 나무를 보세요.\" 할머니가 나무를 보자 바퀴가 곧게 간다. 여울이 소리친다. \"팔 초!\"", "Your friend brings two people from the campus cycling club. They chalk two long lines across the plaza: \"Stay between them, eyes ahead.\" One walks beside Grandma. \"Don't look at your feet. Look at that tree.\" When Grandma looks at the tree, the wheel runs straight. Yeoul shouts, \"Eight seconds!\""]],
       [["뒤에서 꽉 잡아 줄 테니 페달을 다시 달고 바로 달려 보자고 한다", "Say you'll hold on tight from behind, so put the pedals back on and ride right away"], 0, ["뒤를 잡고 뛰다가 손을 놓자 할머니가 그걸 알아챈다. 핸들이 휘청하고 무릎이 땅에 닿는다. 할머니가 무릎을 털며 일어난다. \"오늘은 그만하자.\" 그 주엔 공원에 나오지 않는다.", "You run holding the back, let go, and Grandma notices. The handlebars wobble and a knee hits the ground. Grandma gets up, brushing it off. \"Let's stop for today.\" They don't come to the park that week."]]]],
    [["삼 주 뒤. 페달을 다시 달았다. 정심 할머니가 공원 마당을 다섯 바퀴 돈다. 여울이 대동천 자전거길을 가리킨다. \"할머니, 이제 저기 가요!\" 자전거길엔 빠른 자전거들이 쌩쌩 지나간다. 할머니가 멈칫한다.", "Three weeks later. The pedals are back on. Grandma Jeongsim does five laps of the plaza. Yeoul points to the Daedongcheon bike path. \"Grandma, now let's go there!\" Fast bikes whiz past on the path. Grandma hesitates."],
      [[["자전거길에 나가기 전에 오른쪽으로 다니기, 벨 울리기, 멈출 때 손 들기를 마당에서 연습한다", "Before the path, practice keeping right, ringing the bell, and raising a hand to stop, there in the plaza"], 1, ["여울이 맞은편에서 자전거를 타고 온다. 할머니가 오른쪽으로 비킨다. 벨을 띵 울린다. 멈추며 왼손을 든다. 열 번 하고 나서 자전거길에 오른다. 뒤에서 빠른 자전거가 벨을 울리자 할머니가 오른쪽으로 비켜 준다. 지나가던 사람이 엄지를 든다.", "Yeoul rides toward Grandma from the other side. Grandma moves right, rings the bell, raises a left hand to stop. After ten rounds, onto the path. A fast bike rings behind them and Grandma moves right to let it pass. The rider gives a thumbs-up."]],
       [["사람 적은 평일 아침 이른 시간에 자전거길 가장 평평한 구간만 가 보자고 한다", "Suggest trying only the flattest stretch of the path, early on a quiet weekday morning"], 1, ["화요일 아침 여섯 시 반, 자전거길엔 산책하는 사람 둘뿐이다. 다리 하나 사이 평평한 구간을 왕복한다. 정심 할머니가 처음으로 바람 소리를 듣는다. \"공장 다닐 때 버스 창밖으로 자전거 타는 애들 보면서 이 소리 궁금했어.\"", "Tuesday at 6:30 a.m., only two walkers on the path. You ride back and forth along the flat stretch between two bridges. For the first time, Grandma Jeongsim hears the wind. \"In my factory days I'd watch kids on bikes from the bus window and wonder what this sounded like.\""]],
       [["주말 오후 사람 많은 때 바로 나가 부딪혀 보며 배우자고 한다", "Say just go on a busy weekend afternoon and learn by doing"], 0, ["자전거길에 사람이 빽빽하다. 앞에서 아이가 갑자기 멈추자 할머니가 급히 브레이크를 잡고 비틀거린다. 뒤에서 누가 혀를 찬다. 할머니가 자전거를 끌고 둑 아래로 내려간다.", "The path is packed. A kid stops suddenly up ahead, Grandma brakes hard and wobbles. Someone behind clicks their tongue. Grandma walks the bike down off the embankment."]]]],
    [["봄. 태식 사장님이 약속대로 바구니를 달아 준다. 정심 할머니와 여울이 나란히 자전거를 타고 가양동 시장에 간다. 시장 입구에서 할머니 친구 셋이 입을 벌린다. \"정심이가 자전거를 타?\" 한 명이 조용히 묻는다. \"나도 배울 수 있을까?\"", "Spring. As promised, Taesik fits the basket. Grandma Jeongsim and Yeoul ride side by side to the Gayang-dong market. At the entrance, three of Grandma's friends gape. \"Jeongsim's riding a bike?\" One asks quietly, \"Could I learn too?\""],
      [[["정심 할머니가 일요일 아침 공원 마당에서 친구들 '페달 없는 교실'을 열게 하고, 여울이 조교를 맡는다", "Have Grandma Jeongsim start a Sunday-morning \"no-pedal class\" for friends in the park plaza, with Yeoul as assistant"], 1, ["다음 일요일, 페달 뗀 자전거 세 대가 마당에 선다. 정심 할머니가 말한다. \"먼저 넘어지는 법부터.\" 여울이 분필로 두 줄을 긋는다. 할머니 친구 하나가 여섯 초를 간다. 정심 할머니가 손뼉을 친다. 예전에 벤치에서 치던 것과 똑같이.", "Next Sunday, three pedal-less bikes stand in the plaza. Grandma Jeongsim says, \"First, how to fall.\" Yeoul chalks two lines. One friend glides six seconds. Grandma Jeongsim claps, just like they used to from the bench."]],
       [["태식 사장님께 어른용 페달 없는 연습 자전거 두 대를 빌려주는 칸을 가게에 만들어 달라고 부탁한다", "Ask Taesik to set aside two adult practice bikes, pedals off, to lend from the shop"], 1, ["태식 사장님이 가게 앞에 종이를 붙인다. '어른 연습 자전거 빌려 드립니다. 페달은 나중에.' 일주일 만에 대출 장부가 일곱 줄. 맨 위 줄엔 사장님이 정심 할머니 이름을 적어 두었다. \"첫 졸업생이에요.\"", "Taesik posts a sign out front: \"Adult practice bikes for loan. Pedals later.\" In a week, seven names in the loan book. At the top, Taesik has written Grandma Jeongsim's name. \"First graduate.\""]],
       [["친구분들은 나이가 더 많으니 말리는 게 낫다고 한다", "Say the friends are older, so better to talk them out of it"], 0, ["할머니 친구가 고개를 끄덕이며 물러선다. 정심 할머니가 바구니에 장을 담아 혼자 페달을 밟는다. 시장 입구에서 친구들이 그 뒷모습을 오래 본다.", "The friend nods and steps back. Grandma Jeongsim loads the basket and pedals off alone. At the market entrance, the friends watch for a long time."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.pedal_bell) K.bag.ITEMS.pedal_bell = { ic: "🪽", n: ["정심 할머니 자전거 벨", "Grandma Jeongsim's bike bell"], price: 0, buff: 10, d: ["정심 할머니가 처음 자전거길에서 울린 벨과 똑같은 것. 띵. 들고 있으면 10분 동안 XP +10%.", "A twin of the bell Grandma Jeongsim first rang on the bike path. Ding. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("fir:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("firstpedal:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🪽 가양동 공원 벤치에서 정심 할머니가 손주 여울의 자전거를 오래 바라본다.", "🪽 On a Gayang-dong park bench, Grandma Jeongsim watches grandchild Yeoul's bike for a long time."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "firstpedal"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("pedal_bell", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("예순여덟의 두발자전거", "Two Wheels at Sixty-Eight"));
      if (good) K.life?.add?.("social", 8);
      K.emit("firstPedal", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🪽", color: "#c4b5fd", t: L("예순여덟의 두발자전거", "Two Wheels at Sixty-Eight"), m: L(`${S.step + 1}/${N}장, 가양동 공원 마당`, `Chapter ${S.step + 1}/${N}, The plaza of a Gayang-dong park`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "firstpedal"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🪽 예순여덟의 두발자전거", "🪽 Two Wheels at Sixty-Eight"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("가양동 공원 마당에 분필 두 줄이 그어져 있다. 일요일 아침이면 페달 없는 자전거가 셋.", "Two chalk lines cross the Gayang-dong park plaza. On Sunday mornings, three pedal-less bikes."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 용전, 가양에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Yongjeon or Gayang and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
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
            p.id = "firstpedal-done";
            p.append(el("p", null, res.gift ? L("정심 할머니가 작은 벨을 쥐여 준다. \"태식 사장님이 하나 더 줬어. 자네도 누구 가르칠 때 써. 먼저 넘어지는 법부터야.\"", "Grandma Jeongsim presses a small bell into your hand. \"Taesik gave me a spare. Use it when you teach someone. How to fall comes first.\"") : L("여울이 분필을 흔든다. \"일요일 일곱 시예요! 선 안에서만!\"", "Yeoul waves the chalk. \"Sunday at seven! Stay between the lines!\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.firstPedal = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
