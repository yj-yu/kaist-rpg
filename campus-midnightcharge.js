/* campus-midnightcharge.js: 🔌 배터리 3퍼센트. 밤 열한 시 대전역 대합실, 막차를 놓친 열여섯 새결이 배터리 3퍼센트 휴대폰을 쥐고 앉아 있다. 집에 들어가지 않은 지 사흘째다. 청소년 이동 상담 버스의 길 선생님(모두 지어낸 인물)과 주인공이 새결이 스스로 다음 걸음을 고르기까지 곁에 있는 시내 이야기 다섯 장.
   - 버스로 대전역(station-market)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 충전기 한 줄, 2장 동광장 상담 버스, 3장 쉼터의 첫 밤, 4장 다시 학교, 5장 대합실의 충전기. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 spare_cable(새결의 충전기 줄, 버프).
   이벤트 midnightCharge {step, good, done, warm}
   API: KRPG.midnightCharge = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.midnightcharge.v1"  끄기 ?midnightcharge=0, 시험 ?midnightchargeany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]midnightcharge=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.midnightcharge.v1", ANY = /[?&]midnightchargeany=1\b/.test(location.search), PLACE = "station-market";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["밤 열한 시, 대전역 대합실. 막차 안내가 꺼졌다. 구석 의자에 교복 위에 점퍼를 걸친 아이가 휴대폰을 쥐고 있다. 화면 위 숫자 3%. 충전기 꽂는 곳을 찾아 두리번거리다 포기한다. 가방은 사흘 치 짐처럼 불룩하다.", "11 p.m., the Daejeon Station waiting hall. The last-train notice has gone dark. In a corner seat, a kid in a school uniform with a jacket over it grips a phone. The screen says 3%. They look around for an outlet, then give up. The backpack bulges like three days of stuff."],
      [[["말없이 보조 배터리와 줄을 옆자리에 놓고, 두 칸 떨어져 앉는다", "Silently set a power bank and cable on the next seat, then sit two seats away"], 1, ["아이가 배터리를 본다. 주인공을 본다. 한참 뒤 줄을 꽂는다. 화면이 밝아진다. 십 분 뒤 아이가 작게 말한다. \"고맙습니다.\" 잠깐 쉬고. \"새결이에요. 집에 안 간 지 사흘째예요.\" 왜인지는 말하지 않는다. 주인공도 묻지 않는다.", "The kid looks at the battery, then at you. A long while later, they plug in. The screen brightens. Ten minutes later, quietly: \"Thank you.\" A pause. \"I'm Saegyeol. Haven't been home in three days.\" No reason given. You don't ask."]],
       [["편의점에서 따뜻한 두유 두 개를 사 와 하나를 건네고, 필요한 게 있는지만 묻는다", "Buy two warm soy milks at the convenience store, hand one over, and only ask if they need anything"], 1, ["새결이 두유를 두 손으로 감싼다. \"필요한 거... 잘 데요.\" 그리고 덧붙인다. \"경찰은 싫어요. 집에 전화하는 것도요.\" 주인공이 고개를 끄덕인다. 새결이 두유를 다 마신다. 사흘 만에 처음 먹은 따뜻한 거라고 한다.", "Saegyeol wraps both hands around the drink. \"What I need is somewhere to sleep.\" Then adds, \"Not the police. And don't call home.\" You nod. Saegyeol finishes the whole carton. The first warm thing in three days, they say."]],
       [["부모님 전화번호를 달라고, 지금 데리러 오시게 하자고 한다", "Ask for their parents' number so someone can come pick them up now"], 0, ["새결이 일어난다. 가방을 멘다. \"됐어요.\" 대합실 문을 나간다. 동광장 어둠 속으로. 배터리는 여전히 3%였다.", "Saegyeol stands, shoulders the backpack. \"Forget it.\" Out the waiting hall doors, into the dark of the east plaza. The battery was still at 3%."]]]],
    [["자정 무렵. 대전역 동광장에 노란 승합차 한 대가 선다. '청소년 이동 상담 버스. 밤 10시~새벽 2시.' 문 앞에서 길 선생님이 핫팩을 나눠 준다. 새결이 차를 멀리서 본다. \"저거 끌고 가는 거 아니에요?\"", "Around midnight, a yellow van pulls up on the east plaza: \"Youth outreach counseling bus. 10 p.m. to 2 a.m.\" At the door, a counselor named Gil hands out hand warmers. Saegyeol eyes the van from a distance. \"Isn't that the kind that drags you off?\""],
      [[["길 선생님께 먼저 가서 어떤 곳인지 물어보고, 들은 그대로 새결에게 전한다", "Go ask Counselor Gil what it is first, and relay exactly what you hear to Saegyeol"], 1, ["길 선생님이 말한다. \"아무도 안 끌고 가요. 라면 있고, 충전기 있고, 쉼터 빈자리 알려 줘요. 이름 안 말해도 돼요.\" 주인공이 그대로 전한다. 새결이 한참 차를 본다. \"라면은... 먹고 싶어요.\"", "Gil says, \"Nobody gets dragged anywhere. We have ramen, chargers, and we can tell you where shelter beds are open. You don't even have to give your name.\" You pass it on word for word. Saegyeol looks at the van a long time. \"Ramen. I'd like ramen.\""]],
       [["새결이 갈지 말지 정할 때까지 차 앞 벤치에 같이 앉아 기다리겠다고 한다", "Say you'll sit with Saegyeol on the bench by the van until they decide whether to go in"], 1, ["벤치에서 이십 분. 차 안에서 다른 아이 둘이 라면을 먹으며 웃는다. 길 선생님은 부르지 않는다. 손만 한 번 흔든다. 새결이 일어난다. \"한 번만 들어가 볼게요. 싫으면 나와도 되죠?\" \"그럼요.\"", "Twenty minutes on the bench. Inside the van, two other kids laugh over ramen. Gil doesn't call out, just waves once. Saegyeol stands up. \"I'll try going in once. I can leave if I hate it, right?\" \"Of course.\""]],
       [["안전이 먼저니 지금 바로 경찰서에 데려다주겠다고 한다", "Say safety comes first, so you'll take them to the police station right now"], 0, ["새결이 뒷걸음질 친다. \"아까 싫다고 했잖아요.\" 그리고 뛴다. 길 선생님이 차에서 내려 주변을 둘러본다. 새결은 보이지 않는다. 핫팩 하나가 바닥에 떨어져 있다.", "Saegyeol backs away. \"I said I didn't want that.\" Then runs. Gil steps out of the van and looks around. Saegyeol is gone. A hand warmer lies on the ground."]]]],
    [["길 선생님이 단기 쉼터에 빈자리를 찾아 준다. 새결은 처음 가는 곳이 무섭다. \"누가 저를 알아보면 어떡해요. 거기 어떤 애들 있어요?\" 쉼터는 역에서 버스로 이십 분이다.", "Gil finds an open bed at a short-term shelter. Saegyeol is scared of new places. \"What if someone recognizes me? What kind of kids are there?\" The shelter is twenty minutes from the station by bus."],
      [[["새결 휴대폰에 길 선생님 번호를 저장하고, 쉼터 앞까지만 같이 가 주겠다고 한다", "Save Gil's number in Saegyeol's phone and offer to go only as far as the shelter door"], 1, ["버스 안에서 새결이 창밖만 본다. 쉼터 문 앞. 불빛이 따뜻하다. 새결이 문고리를 잡았다가 돌아본다. \"내일도 대합실 와요?\" \"화요일엔.\" 새결이 고개를 끄덕이고 들어간다. 문이 닫히기 전에 손을 한 번 든다.", "On the bus Saegyeol just looks out the window. At the shelter door, the light is warm. Saegyeol grips the handle, turns back. \"Will you be at the waiting hall tomorrow?\" \"On Tuesdays.\" Saegyeol nods and goes in, raising a hand once before the door shuts."]],
       ["friend", 1, ["친구가 문자로 사진 한 장을 보내온다. 자기가 고등학생 때 한 달 지냈던 쉼터 방. '나도 그때 무서웠어. 근데 거기서 처음으로 아무도 소리 안 지르는 밤을 잤어.' 주인공이 새결에게 보여 준다. 새결이 그 문자를 오래 본다. \"이 사람도 갔었어요?\" \"응. 지금 대학생이야.\"", "Your friend texts a photo: the shelter room they stayed in for a month in high school. \"I was scared then too. But that's where I slept my first night with nobody yelling.\" You show Saegyeol. Saegyeol stares at it a long time. \"This person went too?\" \"Yeah. They're in college now.\""]],
       [["쉼터는 규칙이 많아 답답할 테니 찜질방에서 며칠 지내는 게 낫겠다고 한다", "Say shelters have lots of rules, so a few days at a bathhouse sauna might be easier"], 0, ["새결이 찜질방으로 간다. 이틀 뒤 돈이 떨어진다. 길 선생님 전화에 새결은 받지 않는다. 화요일 대합실에도 오지 않는다.", "Saegyeol goes to a sauna. Two days later the money runs out. Saegyeol doesn't answer Gil's calls. Doesn't come to the waiting hall on Tuesday either."]]]],
    [["세 주 뒤 화요일. 대합실에서 새결이 기다리고 있다. 표정이 달라졌다. \"쉼터에서 상담 받았어요. 집은 아직 못 가요. 근데 학교는 가고 싶어요. 결석이 너무 많아서 이제 못 갈 것 같아요.\"", "Three weeks later, a Tuesday. Saegyeol is waiting in the hall, face changed. \"I've been getting counseling at the shelter. I can't go home yet. But I want to go to school. I've missed so much, I don't think I can go back now.\""],
      [[["길 선생님과 함께 학교 담임 선생님께 연락해, 쉼터에서 다닐 수 있는 길을 묻자고 한다", "Suggest contacting the homeroom teacher with Gil to ask how Saegyeol can attend from the shelter"], 1, ["담임 선생님이 다음 날 쉼터로 온다. \"결석 처리는 같이 방법을 찾자. 네 자리 그대로 있어.\" 새결이 운다. 처음으로 크게. 담임 선생님이 휴지를 건넨다. \"월요일에 와. 앞문으로.\"", "The homeroom teacher comes to the shelter the next day. \"We'll figure out the absences together. Your desk is still there.\" Saegyeol cries, loudly, for the first time. The teacher hands over tissues. \"Come Monday. Use the front door.\""]],
       [["새결이 학교 가는 첫날, 쉼터에서 학교까지 버스 길을 미리 한 번 같이 타 보자고 한다", "Suggest riding the bus route from the shelter to school together once before Saegyeol's first day back"], 1, ["일요일 오후, 둘이 버스를 탄다. 정류장 다섯 개. 학교 앞에서 새결이 교문을 본다. \"생각보다 가깝네요.\" 돌아오는 버스에서 새결이 교통 카드를 충전한다. \"월요일엔 혼자 탈 수 있을 것 같아요.\"", "Sunday afternoon, the two of you ride the bus. Five stops. At the school, Saegyeol looks at the gate. \"Closer than I thought.\" On the ride back, Saegyeol tops up their transit card. \"I think I can ride alone on Monday.\""]],
       [["지금은 학교보다 쉬는 게 먼저니 한 학기쯤 쉬라고 한다", "Say rest comes before school now, so take a semester off"], 0, ["새결이 고개를 끄덕인다. 쉼터 방에서 하루 종일 휴대폰만 본다. 두 주 뒤 길 선생님이 말한다. \"새결이가 요즘 말을 안 해요. 갈 데가 없으니까.\"", "Saegyeol nods, and spends whole days in the shelter room on their phone. Two weeks later Gil says, \"Saegyeol barely talks these days. There's nowhere to go.\""]]]],
    [["석 달 뒤 화요일 밤 열한 시. 대전역 대합실 구석 의자에 다른 아이가 앉아 있다. 휴대폰 화면 2%. 새결이 주인공 옆에 서 있다. 교복 차림. 쉼터에서 학교를 다닌 지 두 달째다. 새결이 주머니에서 무언가를 꺼낸다.", "Three months later, Tuesday, 11 p.m. A different kid sits in the corner of the Daejeon Station waiting hall, phone at 2%. Saegyeol stands beside you in a school uniform, two months into attending school from the shelter. Saegyeol pulls something from a pocket."],
      [[["새결이 직접 그 아이 옆자리에 충전기 줄을 놓고 두 칸 떨어져 앉게 한다", "Let Saegyeol set a charging cable on the seat beside the kid and sit two seats away"], 1, ["새결이 줄을 놓는다. 두 칸 떨어져 앉는다. 아무 말도 안 한다. 십 분 뒤 그 아이가 줄을 꽂는다. 새결이 작게 말한다. \"저기 동광장에 노란 차 와. 라면 있어. 아무도 안 끌고 가.\" 아이가 새결을 본다. 새결이 고개를 끄덕인다.", "Saegyeol sets the cable down and sits two seats away, saying nothing. Ten minutes later, the kid plugs in. Saegyeol says quietly, \"A yellow van comes to the east plaza. There's ramen. Nobody drags you anywhere.\" The kid looks at Saegyeol. Saegyeol nods."]],
       [["길 선생님께 새결이 화요일 밤 상담 버스 '선배 동행'으로 함께해도 되는지 여쭙게 한다", "Have Saegyeol ask Gil whether they could join the Tuesday night bus as a \"peer companion\""], 1, ["길 선생님이 웃는다. \"딱 우리가 찾던 거야. 대신 열 시까지만, 숙제 먼저.\" 새결이 노란 조끼를 입는다. 첫날 밤, 새결이 차 앞 벤치에 앉아 망설이는 아이 옆에서 이십 분을 기다린다. 아이가 일어선다. \"한 번만 들어가 볼게요.\"", "Gil laughs. \"Exactly what we've been looking for. But only until ten, and homework first.\" Saegyeol puts on a yellow vest. The first night, Saegyeol sits on the bench by the van for twenty minutes beside a hesitating kid. The kid stands up. \"I'll try going in once.\""]],
       [["새결은 이제 괜찮으니 다시는 대합실에 오지 말고 잊으라고 한다", "Say Saegyeol is fine now, so never come back to the waiting hall and forget it all"], 0, ["새결이 줄을 주머니에 다시 넣는다. \"그렇죠.\" 대합실을 나간다. 구석 의자의 아이 휴대폰은 2%에서 꺼진다. 아무도 줄을 놓지 않는다.", "Saegyeol puts the cable back in their pocket. \"Right.\" Leaves the hall. The phone of the kid in the corner dies at 2%. Nobody sets down a cable."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.spare_cable) K.bag.ITEMS.spare_cable = { ic: "🔌", n: ["새결의 충전기 줄", "Saegyeol's charging cable"], price: 0, buff: 10, d: ["새결이 \"하나 더 있어요\" 하며 준 충전기 줄. 대합실 구석 의자에 놓아 둘 것. 들고 있으면 10분 동안 XP +10%.", "A charging cable Saegyeol gave you, saying \"I have a spare.\" Meant for a corner seat in the waiting hall. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("mid:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("midnightcharge:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🔌 밤 열한 시 대전역 대합실, 구석 의자의 아이 휴대폰 화면에 3%. 집에 안 간 지 사흘째다.", "🔌 11 p.m. in the Daejeon Station waiting hall, a kid's phone in the corner seat reads 3%. Three days without going home."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "midnightcharge"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("spare_cable", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("배터리 3퍼센트", "Battery at 3 Percent"));
      if (good) K.life?.add?.("social", 8);
      K.emit("midnightCharge", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🔌", color: "#a5f3fc", t: L("배터리 3퍼센트", "Battery at 3 Percent"), m: L(`${S.step + 1}/${N}장, 대전역 대합실과 동광장`, `Chapter ${S.step + 1}/${N}, The Daejeon Station waiting hall and east plaza`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "midnightcharge"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🔌 배터리 3퍼센트", "🔌 Battery at 3 Percent"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("화요일 밤 대전역 동광장 노란 상담 버스 앞 벤치에 노란 조끼를 입은 새결. 대합실 구석 의자엔 충전기 줄 하나.", "Tuesday nights on Daejeon Station's east plaza, Saegyeol in a yellow vest on the bench by the outreach van. On a corner seat in the waiting hall, a charging cable."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 대전역에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Daejeon Station and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("ormi:" + S.step + a) - mix("ormi:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "midnightcharge-done";
            p.append(el("p", null, res.gift ? L("새결이 충전기 줄 하나를 건넨다. \"하나 더 있어요. 대합실 지나갈 때 구석 의자에 두고 가 주세요.\"", "Saegyeol hands you a charging cable. \"I have a spare. When you pass through the waiting hall, leave it on a corner seat.\"") : L("길 선생님이 핫팩 하나를 건넨다. \"화요일 밤에 또 봐요.\"", "Counselor Gil hands you a hand warmer. \"See you Tuesday night.\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.midnightCharge = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
