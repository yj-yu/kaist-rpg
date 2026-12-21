/* campus-lowfloor.js: 🦼 마흔 초의 버스. 용전동에 사는 서른한 살 웹 디자이너 유빈(모두 지어낸 인물)은 전동 휠체어로 둔산까지 출근한다. 장애인 콜택시를 한 시간 넘게 기다리는 대신 시내버스를 타 보려 하는데, 경사판, 고정 벨트, 정류장 턱이 하나씩 막아선다. 석 기사님, 주인공과 함께 차고지 기사님들과 연습하고 출근 버스를 되찾는 시내 이야기 다섯 장.
   - 버스로 용전 가양(yongjeon-gayang)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 가파른 경사판, 2장 차고지 연습 날, 3장 고정 벨트, 4장 사십 초, 5장 고친 첫 정류장. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 beltsticker(벨트 순서 스티커, 버프).
   이벤트 lowFloor {step, good, done, warm}
   API: KRPG.lowFloor = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.lowfloor.v1"  끄기 ?lowfloor=0, 시험 ?lowfloorany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]lowfloor=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.lowfloor.v1", ANY = /[?&]lowfloorany=1\b/.test(location.search), PLACE = "yongjeon-gayang";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["용전동 정류장, 아침 여덟 시. 저상버스가 선다. 석 기사님이 경사판을 내린다. 그런데 정류장 보도가 낮아서 경사판이 가파르다. 유빈의 전동 휠체어 앞바퀴가 들린다. 뒤에서 승객들이 기다린다. 유빈이 후진한다. \"다음 거 탈게요.\" 콜택시 앱엔 대기 아흔 분이라고 뜬다.", "A Yongjeon-dong bus stop, 8 a.m. A low-floor bus pulls up. Driver Seok lowers the ramp, but the curb is so low the ramp comes out steep. The front wheels of Yubin's power wheelchair lift. Passengers wait behind. Yubin backs off. \"I'll take the next one.\" The accessible taxi app shows a ninety-minute wait."],
      [[["석 기사님께 버스를 보도 쪽으로 조금 더 붙여 경사판 각도를 낮춰 볼 수 있는지 여쭤 본다", "Ask Driver Seok whether the bus can pull a bit closer to the curb to flatten the ramp"], 1, ["석 기사님이 버스를 한 번 빼서 다시 댄다. 이번엔 보도에 바짝. 경사판이 완만해진다. 유빈이 올라간다. 바퀴가 들리지 않는다. 석 기사님이 말한다. \"이 정류장은 바짝 대야 하는구나. 몰랐어요. 기억할게요.\" 유빈이 휴대폰 메모에 적는다. '용전 1번 정류장: 바짝.'", "Driver Seok pulls out and docks again, tight against the curb this time. The ramp flattens. Yubin rolls up. The wheels stay down. Driver Seok says, \"So this stop needs a tight dock. I didn't know. I'll remember.\" Yubin notes on the phone: \"Yongjeon stop 1: dock tight.\""]],
       [["유빈에게 출근길에서 어디가 막히는지 하나씩 말해 달라고 한다", "Ask Yubin to name, one by one, where the commute gets blocked"], 1, ["유빈이 손가락을 접는다. \"경사판 가파른 데. 정류장에 가로수 있어서 경사판 못 내리는 데. 둔산 내리는 데 보도 턱. 그리고 고정 벨트 쓸 줄 아는 기사님이 별로 없어요.\" 잠시 멈춘다. \"그런데 어디가 어떤지 적어 둔 사람은 없어요. 다들 그냥 안 타요.\"", "Yubin counts on fingers. \"Stops where the ramp is too steep. Stops with a tree right where the ramp comes down. The curb where I get off in Dunsan. And not many drivers know how to use the securing belts.\" A pause. \"But nobody has written down which stop is which. People like me just don't ride.\""]],
       [["불편하게 버스 타지 말고 콜택시를 기다리는 게 안전하다고 한다", "Say it's safer to wait for the accessible taxi than struggle with buses"], 0, ["유빈이 고개를 끄덕인다. 아흔 분. 회사에 사십 분 늦는다. 다음 날도, 그다음 날도. 유빈 팀장이 묻는다. \"재택으로 바꿀래요?\" 유빈은 사무실에 가고 싶었다.", "Yubin nods. Ninety minutes. Forty minutes late to work. The next day too, and the next. Yubin's manager asks, \"Want to switch to remote?\" Yubin wanted to go to the office."]]]],
    [["토요일 오전, 가양동 시내버스 차고지. 석 기사님이 유빈을 불렀다. \"기사들이 경사판이랑 벨트를 일 년에 한 번 영상으로만 배워요. 직접 타는 분이 한번 알려 주면 좋겠어요.\" 차고지에 기사님 열둘이 모여 있다. 유빈이 전동 휠체어 손잡이를 꽉 쥔다.", "Saturday morning at the Gayang-dong city bus depot. Driver Seok invited Yubin. \"Drivers learn ramps and belts once a year from a video. It'd help if someone who actually rides showed us.\" Twelve drivers stand around the depot. Yubin grips the power wheelchair's handle tight."],
      [[["유빈이 실제 버스에 오르내리며, 기사님들이 차례로 경사판을 내리고 벨트를 걸어 보게 하자고 한다", "Suggest Yubin board and exit a real bus while each driver takes a turn lowering the ramp and fastening belts"], 1, ["열두 번 오르고 열두 번 내린다. 첫 기사님은 벨트를 거꾸로 건다. 일곱 번째 기사님은 삼십 초 만에 끝낸다. 유빈이 웃는다. \"이제 저보다 빠르시네요.\" 연습이 끝나고 기사님 하나가 묻는다. \"정류장 중에 어디가 제일 힘들어요?\" 유빈이 노선도를 꺼낸다.", "Twelve times up, twelve times down. The first driver fastens a belt backward. The seventh finishes in thirty seconds. Yubin laughs. \"You're faster than me now.\" After practice a driver asks, \"Which stops are the hardest?\" Yubin pulls out the route map."]],
       [["기사님들이 한 사람씩 휠체어에 앉아 경사판을 올라가 보게 하자고 한다", "Suggest each driver sit in a wheelchair and roll up the ramp themselves"], 1, ["차고지 창고에서 빌린 수동 휠체어. 덩치 큰 기사님이 경사판 중간에서 뒤로 밀린다. \"어이쿠!\" 다들 웃는다. 그러다 조용해진다. 석 기사님이 말한다. \"버스를 보도에 바짝 대야 하는 이유를 이제 알겠네.\" 그날 저녁 차고지 게시판에 쪽지가 붙는다. '경사판 내릴 땐 보도에 바짝.'", "A manual wheelchair borrowed from the depot storeroom. A burly driver rolls backward halfway up the ramp. \"Whoa!\" Everyone laughs, then goes quiet. Driver Seok says, \"Now I see why we have to dock tight to the curb.\" That evening a note goes up on the depot board: \"Dock tight before lowering the ramp.\""]],
       [["바쁜 기사님들 시간 뺏지 말고 영상 링크만 돌리자고 한다", "Say don't take up busy drivers' time, just share a video link"], 0, ["석 기사님이 영상 링크를 단체방에 올린다. 읽음 열둘. 다음 주 유빈이 탄 버스의 기사님은 여전히 벨트를 찾느라 헤맨다. 유빈은 그 기사님이 영상을 봤는지 묻지 못한다.", "Driver Seok posts the video link in the group chat. Twelve read marks. The next week, the driver of Yubin's bus still fumbles for the belts. Yubin can't bring themself to ask whether they watched it."]]]],
    [["처음으로 둔산까지 가는 날. 버스에 오르니 휠체어 자리가 있다. 바닥에 고정 벨트가 있다. 그런데 오늘 기사님이 벨트를 어떻게 거는지 모른다. 버스가 출발을 못 한다. 승객 하나가 시계를 본다.", "The first full ride to Dunsan. On board there's a wheelchair space with securing belts on the floor, but today's driver doesn't know how to attach them. The bus can't leave. A passenger checks the time."],
      [[["유빈이 기사님께 벨트 거는 법을 직접 알려 드리게 한다", "Have Yubin show the driver how to attach the belts"], 1, ["\"앞 바퀴 양쪽에 하나씩, 뒤에 하나, 그리고 허리 벨트요.\" 유빈이 손으로 가리킨다. 기사님이 따라 건다. 딸깍, 딸깍, 딸깍. 일 분. 기사님이 말한다. \"교육 때 한 번 보고 처음이에요. 고마워요.\" 버스가 출발한다. 아까 시계 보던 승객이 고개를 끄덕인다.", "\"One on each side of the front wheels, one at the back, then the lap belt.\" Yubin points. The driver follows. Click, click, click. One minute. The driver says, \"I saw it once in training and never since. Thanks.\" The bus pulls off. The passenger who was checking the time nods."]],
       ["friend", 1, ["친구가 벨트 거는 순서를 그림 스티커로 만들자고 한다. 바퀴 그림 위에 숫자 1, 2, 3, 4. 석 기사님 버스 휠체어 자리 벽에 붙인다. 다음 날 다른 기사님 버스에도. 일주일 뒤 석 기사님이 사진을 보낸다. 차고지 버스 마흔 대 휠체어 자리에 같은 스티커.", "Your friend suggests a picture sticker showing the belt order: numbers 1, 2, 3, 4 over a wheelchair drawing. It goes on the wall by the wheelchair space in Driver Seok's bus, then another driver's bus the next day. A week later Driver Seok sends a photo: the same sticker in the wheelchair spaces of forty buses at the depot."]],
       [["시간이 없으니 벨트 없이 손잡이만 잡고 가자고 한다", "Say there's no time, just hold the handrail without belts"], 0, ["유빈이 손잡이를 잡는다. 첫 커브에서 휠체어가 미끄러진다. 유빈이 옆 좌석에 부딪힌다. 다친 데는 없다. 유빈이 다음 정류장에서 내린다. 그날은 콜택시를 부른다.", "Yubin grabs the rail. At the first curve the wheelchair slides and bumps the seat beside it. No injury. Yubin gets off at the next stop and calls the accessible taxi for the day."]]]],
    [["출근 시간, 둔산 가는 버스가 꽉 찼다. 유빈이 탈 때 뒤에서 누군가 말한다. \"아, 시간 걸리겠네.\" 유빈의 손이 조이스틱 위에서 멈춘다.", "Rush hour. The bus to Dunsan is packed. As Yubin boards, someone behind mutters, \"Ugh, this'll take forever.\" Yubin's hand freezes on the joystick."],
      [[["유빈 옆에서 몰래 초를 재고, 내린 뒤 유빈에게 몇 초였는지 알려 준다", "Quietly time it beside Yubin and tell Yubin the number after getting off"], 1, ["경사판, 탑승, 고정 벨트. 사십 초. 내려서 말하자 유빈이 웃는다. \"사십 초였어요? 사십 분 같았는데.\" 다음 날 유빈이 탈 때 그 승객이 또 있다. 유빈이 먼저 말한다. \"사십 초면 돼요.\" 승객이 머쓱하게 웃는다. \"그래요? 생각보다 빠르네.\"", "Ramp, boarding, belts: forty seconds. When you tell Yubin after getting off, Yubin laughs. \"Forty seconds? Felt like forty minutes.\" The next day the same passenger is there. Yubin speaks first. \"It only takes forty seconds.\" The passenger smiles sheepishly. \"Really? Faster than I thought.\""]],
       [["석 기사님께 탑승 때 짧게 안내 방송을 해 달라고 부탁한다", "Ask Driver Seok to make a short announcement during boarding"], 1, ["석 기사님이 마이크를 든다. \"휠체어 승객 타십니다. 일 분이면 됩니다. 그동안 창밖 한번 보세요.\" 승객 몇이 웃는다. 누가 휠체어 자리 옆 접이식 의자를 올려 준다. 유빈이 고개를 숙여 인사한다.", "Driver Seok picks up the mic. \"A wheelchair passenger is boarding. It'll take a minute. Enjoy the view meanwhile.\" A few passengers laugh. Someone folds up the seat next to the wheelchair space. Yubin nods thanks."]],
       [["붐비는 시간은 피해서 한 시간 늦게 출근하자고 한다", "Say avoid rush hour and commute an hour later"], 0, ["유빈이 출근 시간을 바꾼다. 버스는 한산하다. 대신 퇴근도 한 시간 늦다. 팀 회의는 늘 유빈이 오기 전에 시작한다. 유빈은 회의록으로만 회의를 본다.", "Yubin shifts the commute. The bus is quiet. But leaving is an hour later too, and team meetings always start before Yubin arrives. Yubin only sees meetings through the minutes."]]]],
    [["두 달 뒤. 구청 교통과에서 연락이 온다. 기사님들이 모은 \"힘든 정류장\" 목록이 구청에 올라간 뒤다. \"제일 힘든 세 곳부터 고치겠습니다. 첫 번째 공사가 다음 주에 끝나요.\" 유빈이 휴대폰을 들고 웃는다.", "Two months later, the district transport office calls after the drivers' list of \"hard stops\" reached the district office. \"We'll fix the three hardest stops first. The first job wraps up next week.\" Yubin grins, phone in hand."],
      [[["고친 첫 정류장에서 석 기사님 버스로 다 같이 처음 타 보자고 한다", "Suggest everyone ride Driver Seok's bus from the first fixed stop"], 1, ["배전함이 옆으로 옮겨졌다. 보도가 높아졌다. 석 기사님 버스가 선다. 경사판이 거의 평평하다. 유빈이 단번에 올라간다. 연습 날 왔던 기사님 둘이 정류장에서 손뼉을 친다. 유모차를 민 사람도 같이 탄다. 석 기사님이 경적을 짧게 한 번 울린다.", "The utility box has been moved aside and the curb raised. Driver Seok's bus pulls in. The ramp is almost flat. Yubin rolls up in one go. Two drivers from practice day applaud at the stop. Someone with a stroller boards too. Driver Seok taps the horn once."]],
       [["유빈이 다른 휠체어 사용자들과 '첫 버스 같이 타기' 모임을 열게 하자고 한다", "Suggest Yubin start a \"ride your first bus together\" group with other wheelchair users"], 1, ["첫 모임. 휠체어 넷, 유모차 하나, 지팡이 하나. 유빈이 고친 정류장 목록을 나눠 준다. \"여기서 타서 여기서 내려요. 벨트 순서는 버스 벽에 그림 있어요.\" 다 같이 둔산까지 간다. 내려서 한 사람이 말한다. \"버스 탄 거 십 년 만이에요.\"", "First meeting: four wheelchairs, a stroller and a cane. Yubin hands out the list of fixed stops. \"Board here, get off here. The belt order is pictured on the bus wall.\" They all ride to Dunsan together. Getting off, someone says, \"First bus in ten years.\""]],
       [["정류장은 고쳤으니 이제 다시 콜택시를 쓰자고 한다", "Say the stop is fixed now, so go back to the accessible taxi"], 0, ["유빈이 콜택시 앱을 다시 켠다. 대기 여든 분. 고친 정류장 사진은 구청 누리집에만 남는다. 그 정류장에서 휠체어가 버스에 오르는 걸 본 사람은 아직 없다.", "Yubin reopens the taxi app. Eighty-minute wait. The photo of the fixed stop stays only on the district website. Nobody has yet seen a wheelchair board a bus at that stop."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.beltsticker) K.bag.ITEMS.beltsticker = { ic: "🦼", n: ["벨트 순서 스티커", "Belt-order sticker"], price: 0, buff: 10, d: ["바퀴 그림 위에 1, 2, 3, 4가 적힌 휠체어 고정 벨트 순서 스티커. 들고 있으면 10분 동안 XP +10%.", "A wheelchair belt-order sticker with 1, 2, 3, 4 over a wheel drawing. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("low:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("lowfloor:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🦼 용전동 정류장, 저상버스 경사판이 너무 가파르다. 유빈의 전동 휠체어 앞바퀴가 들린다. \"다음 거 탈게요.\"", "🦼 At a Yongjeon-dong stop, the low-floor bus ramp is too steep. The front wheels of Yubin's power wheelchair lift. \"I'll take the next one.\""));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "lowfloor"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("beltsticker", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("마흔 초의 버스", "The Forty-Second Bus"));
      if (good) K.life?.add?.("social", 8);
      K.emit("lowFloor", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🦼", color: "#93c5fd", t: L("마흔 초의 버스", "The Forty-Second Bus"), m: L(`${S.step + 1}/${N}장, 용전동 버스 정류장`, `Chapter ${S.step + 1}/${N}, A Yongjeon-dong bus stop`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "lowfloor"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🦼 마흔 초의 버스", "🦼 The Forty-Second Bus"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("용전동에서 둔산 가는 버스 휠체어 자리엔 벨트 순서 그림. 고친 첫 정류장에선 경사판이 거의 평평하다.", "On buses from Yongjeon-dong to Dunsan, the wheelchair space shows the belt order in pictures. At the first fixed stop, the ramp lies almost flat."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 용전 가양에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Yongjeon-Gayang and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orlo:" + S.step + a) - mix("orlo:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "lowfloor-done";
            p.append(el("p", null, res.gift ? L("유빈이 벨트 순서 스티커 한 장을 건넨다. \"버스 휠체어 자리에 이게 없으면 붙여 주세요.\"", "Yubin hands you a belt-order sticker. \"If a bus wheelchair space is missing one, stick this up.\"") : L("석 기사님이 말한다. \"앞바퀴 둘, 뒤 하나, 허리 하나. 그리고 보도에 바짝.\"", "Driver Seok says, \"Two front wheels, one back, one lap belt. And dock tight to the curb.\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.lowFloor = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
