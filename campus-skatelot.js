/* campus-skatelot.js: 🛹 주말 보드장. 유성 광장에서 스케이트보드를 타다 번번이 쫓겨나는 열여섯 살 이안(지어낸 인물)과 친구들이, 상가 번영회와 손잡고 주말에 비는 상가 주차장 한쪽을 동네 보드장으로 얻는 시내 이야기 다섯 장.
   - 버스로 유성 도심(yuseong-center)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 쫓겨나는 아이들, 2장 빈 땅 찾기, 3장 번영회 회의, 4장 소음과 안전, 5장 첫 대회. 2장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 grip_tape(보드 사포 테이프 한 조각, 버프).
   이벤트 skateLot {step, good, done, warm}
   API: KRPG.skateLot = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.skatelot.v1"  끄기 ?skatelot=0, 시험 ?skatelotany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]skatelot=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.skatelot.v1", ANY = /[?&]skatelotany=1\b/.test(location.search), PLACE = "yuseong-center";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["토요일 저녁, 유성 온천역 앞 광장. 보드 바퀴 소리가 드르륵 울린다. 경비원이 호루라기를 분다. \"여기서 타면 안 돼!\" 열여섯 살 이안이 보드를 옆구리에 끼고 걸음을 옮긴다. \"공원도 안 된대요, 주차장도 안 된대요. 우리는 어디서 타요?\"", "Saturday evening, the plaza outside Yuseong Spa Station. Skateboard wheels rattle. A guard blows a whistle. \"No skating here!\" Sixteen-year-old Ian tucks the board under an arm and moves off. \"Not in the park, not in the parking lot. So where are we supposed to skate?\""],
      [[["이안이 보여 주는 기술을 구경하며 언제부터 탔는지 묻는다", "Watch Ian show a trick and ask how long they've been skating"], 1, ["보드가 허공에서 한 바퀴 돌고 이안 발 밑에 다시 붙는다. \"중학교 때 사촌 보드 몰래 탄 게 시작이에요. 학원 끝나고 이거 탈 때만 숨 쉬는 것 같아요.\" 뒤에서 친구 넷이 고개를 끄덕인다.", "The board flips once in midair and lands back under Ian's feet. \"Started in middle school, sneaking my cousin's board. After cram school, this is the only time I feel like I can breathe.\" Four friends behind them nod."]],
       [["경비원에게 왜 광장에서 막는지 같이 여쭤본다", "Go with Ian to ask the guard why skating is banned on the plaza"], 1, ["경비원이 한숨을 쉰다. \"작년에 할머니 한 분이 보드에 부딪혀 넘어지셨어. 나도 애들 막고 싶지 않아. 딴 데 타라고 하면 딴 데가 없다는데.\" 이안이 잠자코 듣는다. \"그건 몰랐어요.\"", "The guard sighs. \"Last year a grandma got knocked down by a board. I don't like chasing the kids off either. I tell them to go elsewhere, and they say there's nowhere.\" Ian listens quietly. \"I didn't know that.\""]],
       [["요즘 애들은 학원 끝나면 집에 가야 한다고 한다", "Say kids these days should just go home after cram school"], 0, ["이안이 보드를 내려놓는다. \"집에 가면 또 공부해요.\" 친구들이 하나둘 흩어진다.", "Ian sets the board down. \"Go home and it's more studying.\" The friends scatter one by one."]]]],
    [["\"평평하고, 사람 안 다니고, 밤에도 불이 켜진 데요. 그런 데가 유성에 하나도 없어요.\"", "\"Flat, no foot traffic, and lit at night. There's not one place like that in Yuseong.\""],
      [[["이안 무리와 유성을 돌며 주말에 비는 너른 바닥을 지도에 표시한다", "Walk Yuseong with Ian's crew and mark wide-open surfaces that sit empty on weekends"], 1, ["후보 다섯. 그중 시장 옆 상가 주차장 3층 한쪽은 주말에 차가 하나도 없다. 바닥도 매끈하고 조명도 있다. 이안 친구가 외친다. \"여기 미쳤다!\"", "Five candidates. One, a corner of the third floor of the shopping-arcade garage by the market, is completely empty on weekends. Smooth floor, lights. One of Ian's friends shouts, \"This place is insane!\""]],
       ["friend", 1, ["친구가 학교 보드 동아리를 데려온다. \"우리도 학교 밖에선 탈 데가 없었어요.\" 대학생 셋이 안전 장비를 한 아름 들고 와 이안 무리에게 나눠 준다. \"무릎 보호대 하면 넘어져도 덜 아파.\"", "Your friend brings the campus skate club. \"We've got nowhere off campus either.\" Three students hand out an armful of safety gear to Ian's crew. \"Knee pads make the falls hurt less.\""]],
       [["시청에 스케이트파크 지어 달라고 민원을 넣는다", "File a request with city hall for a skatepark"], 0, ["답장: \"중장기 계획에 반영하겠습니다.\" 이안이 웃는다. \"그때면 저 서른 살이에요.\"", "The reply: \"Will be reflected in long-term plans.\" Ian laughs. \"I'll be thirty by then.\""]]]],
    [["상가 번영회 회의. 회장님이 팔짱을 낀다. \"애들이 우르르 몰려오면 손님이 무서워해. 그리고 다치면 누가 책임져?\" 회의실 공기가 무겁다. 이안이 맨 뒤에 서 있다.", "The arcade merchants' association meeting. The chair folds their arms. \"A pack of kids shows up and customers get scared. And who's liable if someone gets hurt?\" The room feels heavy. Ian stands at the very back."],
      [[["이안 무리가 직접 '보드장 약속 다섯 줄'을 써서 회장님께 드리게 한다", "Have Ian's crew write and present their own 'five skate-lot promises' to the chair"], 1, ["\"하나, 헬멧 꼭. 둘, 저녁 아홉 시까지. 셋, 쓰레기는 우리가. 넷, 차 오면 바로 비킴. 다섯, 상가 앞에선 걸어 다님.\" 이안이 떨리는 목소리로 읽는다. 회장님 팔짱이 풀린다. \"다섯째가 마음에 드네.\"", "\"One, helmets always. Two, done by nine p.m. Three, we clean up our trash. Four, if a car comes, we move. Five, we walk, not skate, in front of the shops.\" Ian reads it in a shaky voice. The chair's arms uncross. \"I like number five.\""]],
       [["보드장 이용자 보험을 학교 동아리 단체 보험으로 묶자고 제안한다", "Propose covering the lot under the campus club's group insurance"], 1, ["동아리 회장이 보험 증서를 보여 준다. \"우리 활동으로 등록하면 같이 보장돼요.\" 번영회 회장님 표정이 달라진다. \"책임 소재가 있으면 이야기가 되지.\"", "The club president shows the policy. \"Register it as our club activity and it's covered.\" The chair's expression shifts. \"If liability's settled, we can talk.\""]],
       [["애들 사정을 길게 설명하며 이해해 달라고 한다", "Plead at length that people should understand the kids' situation"], 0, ["회장님이 고개를 끄덕이지만 결론은 같다. \"사정은 알겠는데, 안 돼.\"", "The chair nods but the answer doesn't change. \"I get it. Still no.\""]]]],
    [["시범 운영 첫 주말. 주차장 3층에 보드 소리가 울린다. 그런데 아래층 상가 학원에서 항의가 온다. \"바퀴 소리가 천장으로 울려요. 주말 특강 중인데.\"", "First trial weekend. Board noise echoes through the garage's third floor. But a cram school in the arcade below complains. \"The wheels rattle through our ceiling. We're running weekend classes.\""],
      [[["학원 수업 시간표를 받아 수업 중엔 소리 큰 기술을 쉬기로 한다", "Get the cram school's class schedule and agree to hold off on loud tricks during class time"], 1, ["벽에 시간표가 붙는다. \"10~12시 조용히 연습.\" 그 시간엔 이안 무리가 바닥에 앉아 보드를 고친다. 학원 원장님이 쉬는 시간에 올라와 구경하다 묻는다. \"저거 나도 할 수 있어요?\"", "A schedule goes up on the wall: \"10 to 12, quiet practice.\" During those hours, Ian's crew sits on the floor fixing boards. On a break, the cram school director comes up to watch and asks, \"Could I learn that?\""]],
       [["주차장 바닥에 중고 고무 매트를 깔아 소리를 줄인다", "Lay used rubber mats on the garage floor to dampen the noise"], 1, ["체육관에서 버리는 고무 매트 스무 장. 이안 무리가 직접 나른다. 바퀴 소리가 '드르륵'에서 '스르르'로 바뀐다. 아래층에서 더는 연락이 없다.", "Twenty rubber mats a gym was throwing out. Ian's crew hauls them in themselves. The wheels go from 'rattle' to 'whoosh.' No more calls from downstairs."]],
       [["주말이니까 학원이 참아야 한다고 한다", "Say it's the weekend, so the cram school should put up with it"], 0, ["학원이 번영회에 정식 항의를 넣는다. 시범 운영이 한 주 멈춘다.", "The cram school files a formal complaint with the association. The trial gets paused for a week."]]]],
    [["한 달 뒤, 주차장 3층에서 첫 '동네 보드 대회'가 열린다. 번영회 회장님이 심사위원석에 앉았다. 상가 손님들이 난간에 기대 구경한다. 이안 차례다.", "A month later, the first 'Neighborhood Skate Contest' on the garage's third floor. The association chair sits at the judges' table. Shoppers lean on the railing to watch. It's Ian's turn."],
      [[["이안에게 첫 기술 대신 광장에서 넘어졌던 할머니께 드리는 인사를 먼저 하게 한다", "Have Ian start not with a trick but with a bow to the grandma who fell on the plaza last year"], 1, ["경비원이 모셔 온 할머니가 맨 앞줄에 앉아 있다. 이안이 헬멧을 벗고 꾸벅 인사한다. \"그때 죄송했어요. 이제 여기서만 탈게요.\" 할머니가 손뼉을 친다. 이안이 보드를 굴린다. 한 바퀴 돌고 착지.", "The guard has brought the grandma, who sits in the front row. Ian takes off the helmet and bows. \"I'm sorry about back then. We only skate here now.\" The grandma claps. Ian kicks off, flips, lands."]],
       [["상가 가게마다 상품을 하나씩 내걸어 아이들 대회가 상가 행사가 되게 한다", "Get each arcade shop to put up a prize so the contest becomes an arcade event"], 1, ["분식집 떡볶이 쿠폰, 문구점 형광펜, 안경점 선글라스. 대회가 끝나자 아이들이 상품 들고 가게로 우르르 몰려간다. 회장님이 웃는다. \"손님이 무서워할 줄 알았는데 손님이 늘었네.\"", "Tteokbokki coupons from the snack bar, highlighters from the stationery shop, sunglasses from the optician. After the contest, kids swarm the shops, prizes in hand. The chair laughs. \"I thought they'd scare customers off. Instead we've got more.\""]],
       [["대회 시작만 보고 먼저 간다", "Watch the start of the contest and leave early"], 0, ["계단을 내려가는데 위층에서 함성이 터진다. 누가 무슨 기술을 했는지는 이안 단체방에서 본다.", "Heading down the stairs, you hear a roar from above. You find out who landed what from Ian's group chat."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.grip_tape) K.bag.ITEMS.grip_tape = { ic: "🛹", n: ["보드 사포 테이프", "A strip of grip tape"], price: 0, buff: 10, d: ["유성 주말 보드장에서 이안이 떼어 준 보드 사포 테이프 한 조각. 들고 있으면 10분 동안 XP +10%.", "A strip of grip tape Ian peeled off for you at the Yuseong weekend skate lot. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("ska:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("skatelot:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🛹 유성 온천역 광장에 보드 바퀴 소리가 울리고, 곧 호루라기 소리가 따라온다.", "🛹 Skateboard wheels rattle across the Yuseong Spa Station plaza, followed by a whistle."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "skatelot"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("grip_tape", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("주말 보드장", "The weekend skate lot"));
      if (good) K.life?.add?.("social", 8);
      K.emit("skateLot", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🛹", color: "#a7f3d0", t: L("주말 보드장", "The weekend skate lot"), m: L(`${S.step + 1}/${N}장, 유성 온천역 광장, 상가 주차장`, `Chapter ${S.step + 1}/${N}, Yuseong Spa Station plaza, arcade garage`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "skatelot"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🛹 주말 보드장", "🛹 The weekend skate lot"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("유성 상가 주차장 3층 한쪽에 고무 매트가 깔려 있다. 벽엔 \"보드장 약속 다섯 줄\"과 \"10~12시 조용히 연습\"이 붙어 있다.", "Rubber mats cover a corner of the Yuseong arcade garage's third floor. On the wall: the \"Five Skate-Lot Promises\" and \"10 to 12, quiet practice.\""))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 유성 도심에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Yuseong and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orsk:" + S.step + a) - mix("orsk:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "skatelot-done";
            p.append(el("p", null, res.gift ? L("이안이 보드에서 사포 테이프 한 조각을 떼어 준다. \"이거 붙이면 신발이 안 미끄러워요. 다음엔 같이 타요.\"", "Ian peels a strip of grip tape off a board for you. \"Stick it on and your shoes won't slip. Ride with us next time.\"") : L("이안이 헬멧을 쓴 채 손을 흔든다. \"토요일 저녁이에요!\"", "Ian waves, helmet still on. \"Saturday evening!\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.skateLot = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
