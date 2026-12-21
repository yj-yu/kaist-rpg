/* campus-onestop.js: 🫁 한 정거장씩. 관저동에 사는 스물아홉 살 소은(모두 지어낸 인물)은 출근 버스에서 공황 발작을 겪은 뒤 석 달째 버스를 타지 못하고 한 시간을 걸어 다닌다. 관저 노선 곽 기사님, 소은의 친구 초롱과 주인공이 한 정거장씩 늘려 가며 다시 둔산까지 버스를 타는 시내 이야기 다섯 장.
   - 버스로 도안 관저(doan-gwanjeo)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 정류장 의자, 2장 한 정거장, 3장 주머니 속 쪽지, 4장 터널 앞, 5장 버스 맨 뒷자리 모임. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 calmnote(소은의 숨 쪽지, 버프).
   이벤트 oneStop {step, good, done, warm}
   API: KRPG.oneStop = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.onestop.v1"  끄기 ?onestop=0, 시험 ?onestopany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]onestop=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.onestop.v1", ANY = /[?&]onestopany=1\b/.test(location.search), PLACE = "doan-gwanjeo";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["관저동 정류장, 아침 일곱 시 사십 분. 버스가 서고 문이 열린다. 정류장 의자에 앉은 소은이 일어나지 않는다. 손이 무릎 위에서 떨린다. 버스가 떠난다. 소은이 말한다. \"석 달 전에 저 버스 안에서 숨이 안 쉬어졌어요. 죽는 줄 알았어요. 그 뒤로 못 타요.\"", "A Gwanjeo-dong bus stop, 7:40 a.m. A bus pulls in and the doors open. Soeun, on the bench, doesn't get up. Hands tremble on knees. The bus leaves. Soeun says, \"Three months ago I couldn't breathe on that bus. I thought I was dying. I haven't been able to ride since.\""],
      [[["오늘은 버스를 타지 말고, 소은 옆에 앉아 버스 세 대가 오고 가는 걸 같이 보기만 하자고 한다", "Suggest not boarding today, just sitting beside Soeun and watching three buses come and go together"], 1, ["첫 버스. 소은의 숨이 빨라진다. 둘째 버스. 조금 덜하다. 셋째 버스가 설 때 소은이 문 안을 들여다본다. \"저 안, 생각보다 좁지 않네요.\" 소은이 휴대폰 메모를 연다. '오늘: 버스 세 대 봤음.'", "First bus: Soeun's breathing quickens. Second bus: a little less. When the third stops, Soeun peers through the door. \"It's not as cramped in there as I thought.\" Soeun opens a phone note: \"Today: watched three buses.\""]],
       [["소은에게 병원이나 상담을 받아 봤는지 조심스럽게 묻는다", "Gently ask Soeun whether they've seen a doctor or counselor about it"], 1, ["\"한 번 갔어요. 공황장애래요. 약도 받았는데, 버스를 다시 타는 건 연습이 필요하대요. 혼자는 무서워서 미뤘어요.\" 소은이 가방에서 상담 선생님이 준 종이를 꺼낸다. '조금씩, 도망칠 수 있는 길을 열어 두고.' \"같이 해 줄 사람이 있으면 해 볼게요.\"", "\"Once. They said panic disorder. I got medication, but riding again takes practice, they said. I put it off because I was scared to do it alone.\" Soeun pulls out a sheet from the counselor: \"Little by little, always leave yourself a way out.\" \"If someone does it with me, I'll try.\""]],
       [["한 번만 눈 딱 감고 타면 금방 괜찮아진다고 소은을 버스에 태운다", "Tell Soeun to just shut their eyes and get on once, it'll be fine fast, and push them onto the bus"], 0, ["문이 닫힌다. 두 정거장 만에 소은이 하차 벨을 연달아 누른다. 내려서 정류장 기둥을 붙잡고 숨을 몰아쉰다. 그날 소은은 출근하지 못한다. 다음 날부터는 다른 길로 걸어 다닌다.", "The doors close. Two stops in, Soeun hits the stop bell again and again, gets off and clings to the stop's post, gasping. Soeun doesn't make it to work that day, and from the next day on walks a different way."]]]],
    [["한 주 뒤. 소은이 버스를 타기로 했다. 딱 한 정거장. 관저 노선 곽 기사님이 문을 연다. 소은이 첫 계단에서 멈춘다. 뒤에 선 사람들이 헛기침을 한다.", "A week later, Soeun has decided to ride. Just one stop. Driver Gwak on the Gwanjeo route opens the door. Soeun freezes on the first step. People behind clear their throats."],
      [[["곽 기사님께 짧게 사정을 말하고, 문 바로 옆자리에 앉게 해 달라고 부탁한다", "Briefly explain to Driver Gwak and ask that Soeun sit right by the door"], 1, ["곽 기사님이 고개를 끄덕인다. \"문 옆 앉으세요. 힘들면 손만 드세요. 다음 정류장 아니어도 세워 드릴게요.\" 소은이 문 옆에 앉는다. 한 정거장. 문이 열린다. 소은이 내린다. 숨이 고르다. 버스 안에서 곽 기사님이 엄지를 든다.", "Driver Gwak nods. \"Sit by the door. If it gets hard, just raise your hand. I'll stop even if it's not a stop.\" Soeun sits by the door. One stop. Doors open. Soeun gets off, breathing evenly. Inside, Driver Gwak gives a thumbs-up."]],
       [["사람 적은 시간으로 바꿔, 오전 열 시 버스로 다시 해 보자고 한다", "Suggest switching to a quieter time, trying again on the 10 a.m. bus"], 1, ["열 시 버스는 텅 비어 있다. 소은이 창가에 앉아 창밖을 본다. 한 정거장, 두 정거장. 세 정거장째에 소은이 웃는다. \"한 정거장만 하기로 했는데요.\" 메모에 적는다. '버스 세 정거장. 창밖에 은행나무.'", "The 10 a.m. bus is empty. Soeun sits at a window, watching outside. One stop, two. At the third, Soeun smiles. \"We only agreed on one.\" In the note: \"Bus, three stops. Ginkgo trees outside.\""]],
       [["사람들이 기다리니 빨리 올라타라고 등을 민다", "Say people are waiting and nudge Soeun up the steps"], 0, ["소은이 떠밀리듯 올라탄다. 손잡이를 잡은 손이 하얗다. 문이 닫히는 순간 소은이 뛰어내린다. 곽 기사님이 문을 다시 연다. 소은은 이미 골목으로 사라졌다.", "Soeun stumbles aboard as if shoved, knuckles white on the strap. As the doors close, Soeun leaps off. Driver Gwak reopens the door, but Soeun has already vanished down an alley."]]]],
    [["삼 주째. 소은이 일곱 정거장까지 간다. 그런데 오늘은 버스가 꽉 찼다. 사람들 사이에 끼어 소은의 숨이 짧아진다. 손이 휴대폰을 찾는데 떨려서 화면이 안 열린다. 초롱에게 전화를 걸려던 참이다.", "Week three. Soeun can manage seven stops. But today the bus is packed. Squeezed between people, Soeun's breaths shorten. A hand reaches for the phone but shakes too much to unlock it. Soeun was about to call friend Chorong."],
      [[["상담 선생님이 알려 준 대로, 소은과 함께 넷 세고 들이쉬고 여섯 세고 내쉬기를 천천히 한다", "As the counselor taught, slowly breathe with Soeun: in for four, out for six"], 1, ["\"하나, 둘, 셋, 넷.\" \"하나, 둘, 셋, 넷, 다섯, 여섯.\" 다섯 번. 소은의 어깨가 내려간다. 옆 사람이 조용히 자리를 비켜 준다. 소은이 앉는다. 내릴 정류장까지 간다. 내려서 말한다. \"처음으로 중간에 안 내렸어요.\"", "\"One, two, three, four.\" \"One, two, three, four, five, six.\" Five rounds. Soeun's shoulders drop. Someone nearby quietly gives up a seat. Soeun sits and rides to the planned stop. Getting off: \"First time I didn't bail midway.\""]],
       ["friend", 1, ["친구가 소은과 초롱에게 작은 쪽지를 만들어 주자고 한다. 앞면엔 숨 세는 법, 뒷면엔 '공황이 와서 잠깐 앉아야 해요. 괜찮아질 거예요.' \"말이 안 나올 때 보여 주기만 하면 돼요.\" 소은이 쪽지를 지갑 맨 앞에 넣는다. 다음 날 꽉 찬 버스에서 쪽지를 꺼낸다. 앞에 앉은 학생이 바로 일어선다.", "Your friend suggests making Soeun a small card with Chorong. Front: how to count breaths. Back: \"I'm having a panic attack and need to sit for a moment. I'll be okay.\" \"When words won't come, just show it.\" Soeun puts it at the front of the wallet. Next day on a packed bus Soeun shows the card, and the student seated in front stands right up."]],
       [["사람 많은 버스는 아직 무리니 이제 버스는 그만두자고 한다", "Say crowded buses are too much still, so give up on buses for now"], 0, ["소은이 다음 정류장에서 내린다. 그날 이후 다시 걷는다. 한 시간. 비 오는 날엔 회사에 늦는다. 메모장의 마지막 줄은 '일곱 정거장'에서 멈춘다.", "Soeun gets off at the next stop and goes back to walking. An hour each way, late to work on rainy days. The last line in the note stops at \"seven stops.\""]]]],
    [["다섯 주째. 이제 남은 건 둔산까지 가는 길의 터널 하나. 석 달 전 발작이 온 곳이다. 버스가 터널 앞 신호에 선다. 소은이 창밖의 터널 입구를 본다. 입술이 마른다.", "Week five. All that's left is the one tunnel on the way to Dunsan, where the attack happened three months ago. The bus stops at the light before the tunnel. Soeun stares at its mouth. Lips go dry."],
      [[["터널 길이가 이백 미터, 버스로 이십 초라는 걸 미리 알려 주고 함께 숫자를 센다", "Tell Soeun beforehand the tunnel is 200 meters, about twenty seconds by bus, and count together"], 1, ["\"이십 초예요.\" 신호가 바뀐다. 터널 안이 주황 불빛이다. 소은이 소리 내어 센다. \"... 열여덟, 열아홉, 스물.\" 빛이 쏟아진다. 둔산 빌딩들이 보인다. 소은이 숨을 길게 내쉰다. 곽 기사님이 거울로 소은을 본다. 짧게 경적을 한 번 울린다.", "\"Twenty seconds.\" The light changes. Inside, orange tunnel lamps. Soeun counts aloud, \"...eighteen, nineteen, twenty.\" Light pours in. The Dunsan towers appear. Soeun lets out a long breath. Driver Gwak catches Soeun's eye in the mirror and taps the horn once."]],
       [["오늘은 터널 앞 정류장에서 내려 걸어서 넘고, 돌아올 때 버스로 터널을 지나 보자고 한다", "Suggest getting off before the tunnel today and walking over, then riding through on the way back"], 1, ["걸어서 터널 위 고갯길을 넘는다. 둔산 쪽에서 돌아오는 버스를 탄다. 이번엔 소은이 고른 길이다. 터널 이십 초. 소은이 창에 이마를 댄다. \"갈 때는 걸어서, 올 때는 버스로. 이거 제 방식으로 할래요.\"", "You walk over the hill road above the tunnel and catch the return bus from the Dunsan side. This time Soeun chose the route. Twenty seconds of tunnel. Soeun rests their forehead on the window. \"Walk there, ride back. I'll do it my way.\""]],
       [["터널은 금방이니 그냥 눈 감고 있으라고 한다", "Say the tunnel's short, just close your eyes"], 0, ["소은이 눈을 감는다. 어둠 속에서 발작의 기억이 더 크게 돌아온다. 터널 중간에 소은이 손을 번쩍 든다. 곽 기사님이 터널을 나와 바로 세운다. 소은이 길가에 쪼그려 앉는다.", "Soeun closes their eyes. In the dark the memory of the attack comes back bigger. Mid-tunnel Soeun's hand shoots up. Driver Gwak stops the moment they exit. Soeun crouches on the roadside."]]]],
    [["두 달 뒤. 소은이 둔산까지 버스로 출근한다. 어느 아침, 정류장 의자에 앉아 버스를 그냥 보내는 사람이 있다. 손이 무릎 위에서 떨린다. 소은이 그 사람을 본다. 석 달 전의 자기 모습이다.", "Two months later, Soeun commutes to Dunsan by bus. One morning someone sits on the stop bench, letting the bus go by, hands trembling on knees. Soeun looks at them. It's Soeun three months ago."],
      [[["소은이 그 사람 옆에 앉아 버스 세 대를 같이 보내 주고, 숨 쪽지 한 장을 건네게 한다", "Have Soeun sit beside them, let three buses pass together, and hand over a breathing card"], 1, ["첫 버스, 둘째 버스, 셋째 버스. 소은이 쪽지를 건넨다. 뒷면에 소은 글씨. '처음엔 한 정거장만.' 그 사람이 쪽지를 오래 본다. 다음 주 같은 시간, 둘이 문 옆자리에 나란히 앉아 있다. 곽 기사님이 거울로 보고 웃는다.", "First bus, second, third. Soeun hands over a card. On the back, in Soeun's writing: \"At first, just one stop.\" The person stares at it a long time. Same time next week, the two sit side by side by the door. Driver Gwak smiles in the mirror."]],
       [["곽 기사님과 함께 관저 노선 버스 문 옆에 '힘들면 손을 드세요' 작은 안내를 붙이자고 한다", "Suggest putting up a small \"Raise your hand if it's hard\" sign by the doors on Gwanjeo route buses, with Driver Gwak"], 1, ["곽 기사님이 회사에 건의한다. 한 달 뒤 관저 노선 버스 열두 대 문 옆에 작은 안내가 붙는다. '숨이 힘들면 손을 드세요. 다음 정류장 아니어도 세워 드립니다.' 그 밑에 숨 세는 그림. 소은이 그 그림을 그렸다.", "Driver Gwak brings it to the company. A month later, small signs go up by the doors of twelve Gwanjeo route buses: \"If breathing gets hard, raise your hand. We'll stop even between stops.\" Below, a breath-counting drawing. Soeun drew it."]],
       [["모르는 사람 일이니 소은은 자기 버스나 타면 된다고 한다", "Say it's a stranger's business, Soeun should just catch their own bus"], 0, ["소은이 버스에 오른다. 창밖으로 그 사람이 의자에 그대로 앉아 있는 게 보인다. 문이 닫힌다. 소은은 터널을 지나는 이십 초 내내 그 사람을 생각한다.", "Soeun boards. Through the window, the person still sits on the bench. The doors close. All twenty seconds through the tunnel, Soeun thinks about them."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.calmnote) K.bag.ITEMS.calmnote = { ic: "🫁", n: ["소은의 숨 쪽지", "Soeun's breathing card"], price: 0, buff: 10, d: ["앞면엔 넷 세고 들이쉬고 여섯 세고 내쉬기, 뒷면엔 \"처음엔 한 정거장만\". 들고 있으면 10분 동안 XP +10%.", "Front: in for four, out for six. Back: \"At first, just one stop.\" +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("one:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("onestop:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🫁 관저동 정류장, 버스 문이 열리는데 의자에 앉은 소은이 일어나지 않는다. \"석 달 전에 저 안에서 숨이 안 쉬어졌어요.\"", "🫁 At a Gwanjeo-dong stop, the bus doors open but Soeun stays on the bench. \"Three months ago I couldn't breathe in there.\""));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "onestop"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("calmnote", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("한 정거장씩", "One Stop at a Time"));
      if (good) K.life?.add?.("social", 8);
      K.emit("oneStop", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🫁", color: "#6ee7b7", t: L("한 정거장씩", "One Stop at a Time"), m: L(`${S.step + 1}/${N}장, 관저동 버스 정류장`, `Chapter ${S.step + 1}/${N}, A Gwanjeo-dong bus stop`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "onestop"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🫁 한 정거장씩", "🫁 One Stop at a Time"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("관저 노선 버스 문 옆엔 \"숨이 힘들면 손을 드세요\" 안내. 그 밑의 숨 세는 그림은 소은이 그렸다.", "By the doors of Gwanjeo route buses: \"If breathing gets hard, raise your hand.\" Soeun drew the breath-counting picture below it."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 도안 관저에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Doan-Gwanjeo and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("oron:" + S.step + a) - mix("oron:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "onestop-done";
            p.append(el("p", null, res.gift ? L("소은이 숨 쪽지 한 장을 건넨다. \"제가 쓰던 거랑 똑같이 만들었어요. 필요한 사람 있으면 주세요.\"", "Soeun hands you a breathing card. \"Same as the one I used. Give it to anyone who needs it.\"") : L("곽 기사님이 문 옆자리를 가리킨다. \"힘들면 손만 들어요. 어디서든 세워 줄게.\"", "Driver Gwak points to the seat by the door. \"If it gets hard, just raise your hand. I'll stop anywhere.\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.oneStop = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
