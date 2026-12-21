/* campus-keyreturn.js: 💳 마지막 운전, 첫 버스. 전민동에서 마흔 해 동안 연구단지로 차를 몰고 다닌 여든두 살 정호 할아버지(모두 지어낸 인물)가 주차장 기둥에 범퍼를 긁은 뒤, 열다섯 살 손주 나린과 주인공과 함께 운전면허를 내려놓고 버스와 마을버스를 처음부터 배우는 시내 이야기 다섯 장.
   - 버스로 관평 전민(gwanpyeong-jeonmin)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 긁힌 범퍼, 2장 큰 글씨 노선도, 3장 반대 방향 버스, 4장 마지막 운전, 5장 느린 버스 동무. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 slowcard(정호 할아버지의 교통 카드 지갑, 버프).
   이벤트 keyReturn {step, good, done, warm}
   API: KRPG.keyReturn = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.keyreturn.v1"  끄기 ?keyreturn=0, 시험 ?keyreturnany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]keyreturn=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.keyreturn.v1", ANY = /[?&]keyreturnany=1\b/.test(location.search), PLACE = "gwanpyeong-jeonmin";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["전민동 아파트 지하 주차장, 토요일 오전. 정호 할아버지의 오래된 회색 차 앞 범퍼가 기둥에 긁혀 있다. 할아버지는 \"기둥이 원래 저기 있었나\" 하고 웃는다. 옆에 선 열다섯 살 나린이 웃지 않는다. \"할아버지, 지난달엔 사이드미러였잖아.\"", "An underground parking garage in a Jeonmin-dong apartment complex, Saturday morning. The front bumper of Grandpa Jeongho's old gray car is scraped against a pillar. Grandpa laughs. \"Was that pillar always there?\" Fifteen-year-old Narin, standing beside, doesn't laugh. \"Grandpa, last month it was the side mirror.\""],
      [[["오늘은 차 대신 셋이 버스를 타고 할아버지 단골 약국까지 가 보자고 한다", "Suggest that today the three of you take the bus instead, just to Grandpa's usual pharmacy"], 1, ["정류장에서 할아버지가 노선 번호를 한참 올려다본다. \"마흔 해 동안 버스를 탄 게 손에 꼽아.\" 약국까지 열두 분. 할아버지가 창밖을 본다. \"이 길에 빵집이 있었네. 운전할 땐 신호등만 봤지.\"", "At the stop, Grandpa stares up at the route numbers a long while. \"In forty years I could count my bus rides on one hand.\" Twelve minutes to the pharmacy. Grandpa looks out the window. \"There's a bakery on this street. When I drove I only ever saw traffic lights.\""]],
       [["할아버지에게 운전이 어떤 의미였는지 먼저 물어본다", "First ask Grandpa what driving has meant to them"], 1, ["할아버지가 운전석 문을 쓰다듬는다. \"연구소 다닐 때 새벽 다섯 시 반에 이 차로 나갔어. 실험이 밤에 끝나면 이 차가 날 기다렸고.\" 잠시 말이 없다. \"차가 없으면 내가 어디 가고 싶은지도 모르겠어.\" 나린이 할아버지 손을 잡는다.", "Grandpa strokes the driver's door. \"When I worked at the institute I left at 5:30 every morning in this car. When experiments ran late it waited for me.\" A pause. \"Without the car I don't even know where I'd want to go.\" Narin takes Grandpa's hand."]],
       [["나린에게 할아버지 몰래 차 열쇠를 숨겨 두자고 한다", "Suggest to Narin that you hide the car key without telling Grandpa"], 0, ["다음 날 할아버지가 온 집 안을 뒤진다. 서랍, 외투 주머니, 신발장. 저녁에 나린이 열쇠를 내놓는다. 할아버지가 아무 말 없이 방문을 닫는다. 일주일 동안 나린의 전화를 받지 않는다.", "The next day Grandpa searches the whole home: drawers, coat pockets, the shoe cabinet. That evening Narin hands over the key. Grandpa closes their door without a word and doesn't answer Narin's calls for a week."]]]],
    [["면허를 내려놓기로 한 다음 주. 행정복지센터에서 받은 교통 카드가 식탁 위에 있다. 할아버지가 정류장 안내판 사진을 확대해 본다. \"숫자가 너무 많아. 어느 게 연구단지 공원 가는 거야?\" 돋보기를 써도 작은 글씨가 흐리다.", "The week after deciding to give up the license. The transit card from the community center sits on the kitchen table. Grandpa zooms in on a photo of the stop's route board. \"Too many numbers. Which one goes to the research park?\" Even with a magnifier the small print blurs."],
      [[["나린과 함께 할아버지가 자주 가는 곳만 큰 글씨로 그린 노선도를 만들어 냉장고에 붙이자고 한다", "Suggest making a big-print route map with Narin, only of the places Grandpa goes often, for the fridge"], 1, ["달력 뒷면에 매직으로 그린다. 집, 약국, 복지관 바둑방, 연구단지 공원, 노은 시장. 번호마다 색이 다르다. 할아버지가 빨간 선을 손가락으로 따라간다. \"빨강이 공원이고, 파랑이 바둑방.\" 냉장고 문에 붙인다. 할아버지가 자석 하나를 더 꺼내 단단히 누른다.", "Drawn in marker on the back of a calendar page: home, pharmacy, the senior center's baduk room, the research park, Noeun market. Each route a different color. Grandpa traces the red line with a finger. \"Red is the park, blue is baduk.\" It goes on the fridge. Grandpa finds one more magnet and presses it down firmly."]],
       [["일주일 동안 날마다 한 곳씩 셋이 같이 버스로 다녀오자고 한다", "Suggest a week of riding to one place a day, the three of you together"], 1, ["월요일 약국, 화요일 바둑방, 수요일 공원. 목요일에 할아버지가 먼저 하차 벨을 누른다. 금요일엔 기사님에게 \"수고하십니다\" 하고 내린다. 나린이 공책에 적는다. '할아버지 버스 다섯 번째. 벨 먼저 누름.'", "Monday the pharmacy, Tuesday baduk, Wednesday the park. On Thursday Grandpa presses the stop bell first. On Friday Grandpa thanks the driver getting off. Narin writes in a notebook: \"Grandpa's fifth bus. Pressed the bell first.\""]],
       [["버스는 어려우니 휴대폰에 택시 앱만 깔아 드리자고 한다", "Say buses are too hard, just install a taxi app on Grandpa's phone"], 0, ["앱이 깔린다. 할아버지는 출발지를 고치다 화면을 닫는다. 두 번째엔 결제 화면에서 멈춘다. 그 주에 할아버지는 집 밖에 나가지 않는다. 바둑방 친구가 전화한다. \"요즘 왜 안 와?\"", "The app is installed. Grandpa closes it while trying to fix the pickup spot. The second time, it stalls at payment. That week Grandpa doesn't leave home. A baduk friend calls. \"Why haven't you come lately?\""]]]],
    [["처음 혼자 타는 날. 정오가 지나 나린에게 전화가 온다. 할아버지 목소리가 작다. \"공원 간다고 탔는데 창밖에 논이 보여. 반대로 탔나 봐.\" 나린은 학교 수업 중이다. 문자만 겨우 보낸다. '할아버지 어디야?'", "Grandpa's first solo ride. Just past noon Narin gets a call. Grandpa's voice is small. \"I got on for the park, but there are rice paddies outside. I must have taken it the wrong way.\" Narin is in class and can only text: \"Grandpa, where are you?\""],
      [[["할아버지에게 다음 정류장 이름을 읽어 달라고 해서, 내릴 곳과 건너편 정류장을 차근차근 같이 찾는다", "Ask Grandpa to read the next stop's name aloud, then calmly find together where to get off and the stop across the street"], 1, ["\"다음 정류장은 탑립이래. 전민 교차로가 안 나와.\" 지도를 보고 말한다. 내려서 길 건너 같은 번호. 할아버지가 건너편에서 손을 흔드는 사진을 보낸다. 사진 밑에 한 줄. '반대로 탄 덕에 논 구경 했다.' 그날 저녁 할아버지가 냉장고 노선도에 작은 화살표를 그린다.", "\"Next stop is Tamnip. No Jeonmin intersection anywhere.\" You check the map and talk Grandpa through it: get off, cross, same number. Grandpa sends a photo waving from the other side, with one line: \"Wrong way got me a look at the rice paddies.\" That evening Grandpa draws a small arrow on the fridge map."]],
       ["friend", 1, ["친구가 할아버지 휴대폰에 '지금 어디' 단추 하나만 만들어 준다. 누르면 나린에게 위치와 가장 가까운 정류장 이름이 간다. \"길 잃은 게 아니라 위치를 알린 거예요.\" 할아버지가 단추를 눌러 본다. 나린 휴대폰이 울린다. 할아버지가 웃는다. \"이거 연구소 위치 발신기랑 똑같네.\"", "Your friend sets up a single \"Where am I\" button on Grandpa's phone. Pressing it sends Narin the location and the nearest stop name. \"You're not lost, you're reporting your position.\" Grandpa tries it. Narin's phone buzzes. Grandpa laughs. \"Just like the beacons we used at the institute.\""]],
       [["역시 무리였다며 할아버지에게 차 열쇠를 다시 돌려드리자고 한다", "Say this was too much after all and give Grandpa the car key back"], 0, ["열쇠가 돌아간다. 할아버지는 차를 몰지 않는다. 다만 버스도 다시 타지 않는다. 회색 차는 주차장에 서 있고, 할아버지는 베란다에서 그 차 지붕을 내려다본다.", "The key goes back. Grandpa doesn't drive. But doesn't ride the bus again either. The gray car sits in the garage, and Grandpa looks down at its roof from the balcony."]]]],
    [["면허를 반납하기로 한 날 아침. 할아버지가 마지막으로 운전석에 앉는다. 차는 다음 주 이웃 젊은 부부에게 넘어간다. 트렁크엔 마흔 해 동안 쌓인 것들이 있다. 낡은 실험복, 접이식 의자, 나린이 다섯 살 때 그린 그림.", "The morning of returning the license. Grandpa sits in the driver's seat one last time. Next week the car goes to a young couple next door. The trunk holds forty years of things: an old lab coat, a folding chair, a drawing Narin made at age five."],
      [[["대낮에 천천히, 나린을 조수석에 태우고 옛 연구소 정문까지 마지막으로 한 바퀴 돌자고 한다", "Suggest one last slow loop in broad daylight, with Narin in the passenger seat, to the old institute gate"], 1, ["시속 사십. 연구소 정문 앞에서 할아버지가 차를 세운다. 경비실 불이 켜져 있다. \"마흔 해 동안 여기서 왼쪽으로 꺾었어.\" 할아버지가 오른쪽 깜빡이를 켠다. 집으로 돌아와 시동을 끈다. 열쇠를 나린 손에 얹는다. \"네가 행정복지센터까지 들어 줘.\"", "Forty km per hour. At the institute gate Grandpa pulls over. The guard booth light is on. \"For forty years I turned left here.\" Grandpa flicks the right turn signal. Back home, the engine goes off. Grandpa sets the key in Narin's hand. \"You carry this to the community center.\""]],
       [["셋이 트렁크를 하나씩 꺼내 보며 남길 것과 보낼 것을 정하자고 한다", "Suggest the three of you go through the trunk item by item, deciding what stays and what goes"], 1, ["실험복은 남긴다. 접이식 의자는 공원 벤치 옆에 두기로 한다. 나린의 그림이 나온다. 크레파스로 그린 회색 차와 그 위에 크게 쓴 '할아버지 차'. 할아버지가 그림을 접지 않고 그대로 가방에 넣는다. \"이건 차보다 오래 가겠다.\"", "The lab coat stays. The folding chair will go beside a park bench. Then Narin's drawing turns up: a gray car in crayon with \"Grandpa's car\" written big across it. Grandpa slides it into a bag without folding it. \"This will outlast the car.\""]],
       [["오래 끌면 마음 바뀌니 서류만 얼른 내고 오자고 한다", "Say if you drag it out Grandpa will change their mind, so just hand in the papers quickly"], 0, ["서류는 십 분 만에 끝난다. 집에 오니 차는 이미 이웃 주차 자리에 있다. 트렁크 속 그림은 차와 함께 갔다. 할아버지가 나중에 묻는다. \"트렁크에 뭐 없었나?\" 아무도 대답하지 못한다.", "The paperwork takes ten minutes. Back home the car is already in the neighbor's spot, and the drawing in the trunk went with it. Later Grandpa asks, \"Wasn't there something in the trunk?\" Nobody can answer."]]]],
    [["한 달 뒤. 전민동 마을버스 정류장. 할아버지가 의자에 앉아 있는데, 옆 동 할머니가 안내판 앞에서 헤맨다. \"우리 애들이 면허 내놓으라는데, 버스를 어떻게 타는지 알아야지.\" 할아버지가 일어선다.", "A month later, at a Jeonmin-dong village bus stop. Grandpa sits on the bench while a grandma from the next building squints at the route board. \"My kids want me to give up my license, but I have to know how to ride the bus first.\" Grandpa stands up."],
      [[["면허를 내려놓은 어르신끼리 첫 버스를 같이 타 주는 '느린 버스 동무' 모임을 열자고 한다", "Suggest a \"slow bus buddies\" group, where people who gave up their licenses ride each newcomer's first buses with them"], 1, ["첫 모임. 경로당 탁자에 큰 글씨 노선도 네 장. 할아버지가 말한다. \"반대로 타도 괜찮아요. 논 구경 하고 건너서 다시 타면 돼요.\" 화요일마다 셋씩 짝을 지어 탄다. 나린이 공책에 이름을 적는다. 첫 장 맨 위에 '정호 할아버지, 동무 1호'.", "The first meeting: four big-print route maps on the senior center table. Grandpa says, \"Getting on the wrong way is fine. Enjoy the rice paddies, cross over, and ride back.\" Every Tuesday they ride in groups of three. Narin writes names in the notebook. Top of the first page: \"Grandpa Jeongho, buddy no. 1.\""]],
       [["나린이 큰 글씨 노선도를 정류장 옆 경로당 벽에 붙이도록 돕는다", "Help Narin put the big-print route map on the senior center wall by the stop"], 1, ["노선도가 경로당 벽에 붙는다. 일주일 뒤 누군가 빨간 선 옆에 볼펜으로 덧쓴다. '여기 내리면 국수집 맛있음.' 다음 주엔 파란 선 옆에. '이 정류장 의자 그늘 있음.' 노선도가 점점 동네 지도가 된다.", "The map goes up on the senior center wall. A week later someone adds in ballpoint beside the red line: \"Good noodle place at this stop.\" The next week, by the blue line: \"Shaded bench at this stop.\" Bit by bit the route map becomes a neighborhood map."]],
       [["할아버지는 이제 혼자 잘 다니니 다른 사람 일까지 맡을 필요는 없다고 한다", "Say Grandpa gets around fine now, no need to take on other people's troubles"], 0, ["할아버지가 다시 앉는다. 옆 동 할머니가 엉뚱한 번호에 오른다. 버스가 떠난다. 할아버지가 문이 닫히는 걸 본다. 그날 저녁 냉장고 노선도 앞에 한참 서 있다.", "Grandpa sits back down. The grandma from the next building boards the wrong number, and the bus pulls away. Grandpa watches the door close. That evening Grandpa stands in front of the fridge map for a long time."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.slowcard) K.bag.ITEMS.slowcard = { ic: "💳", n: ["정호 할아버지의 교통 카드 지갑", "Grandpa Jeongho's transit card wallet"], price: 0, buff: 10, d: ["큰 글씨 노선도를 접어 넣은 낡은 카드 지갑. 들고 있으면 10분 동안 XP +10%.", "A worn card wallet with a folded big-print route map inside. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("key:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("keyreturn:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("💳 전민동 아파트 주차장, 정호 할아버지 차 범퍼가 기둥에 긁혀 있다. 나린이 말한다. \"할아버지, 지난달엔 사이드미러였잖아.\"", "💳 In a Jeonmin-dong apartment garage, Grandpa Jeongho's bumper is scraped on a pillar. Narin says, \"Grandpa, last month it was the side mirror.\""));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "keyreturn"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("slowcard", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("마지막 운전, 첫 버스", "Last Drive, First Bus"));
      if (good) K.life?.add?.("social", 8);
      K.emit("keyReturn", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "💳", color: "#7dd3fc", t: L("마지막 운전, 첫 버스", "Last Drive, First Bus"), m: L(`${S.step + 1}/${N}장, 전민동 아파트 주차장과 마을버스 정류장`, `Chapter ${S.step + 1}/${N}, A Jeonmin-dong apartment garage and village bus stop`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "keyreturn"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("💳 마지막 운전, 첫 버스", "💳 Last Drive, First Bus"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("전민동 경로당엔 화요일마다 \"느린 버스 동무\". 벽의 큰 글씨 노선도엔 국수집과 그늘 의자가 덧쓰여 있다.", "Every Tuesday the Jeonmin-dong senior center runs \"slow bus buddies.\" The big-print route map on the wall has noodle shops and shaded benches added in pen."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 관평 전민에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Gwanpyeong-Jeonmin and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orke:" + S.step + a) - mix("orke:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "keyreturn-done";
            p.append(el("p", null, res.gift ? L("정호 할아버지가 카드 지갑 하나를 건넨다. \"노선도 한 장 넣어 뒀어. 반대로 타도 괜찮아.\"", "Grandpa Jeongho hands you a card wallet. \"There's a route map inside. Getting on the wrong way is fine.\"") : L("나린이 큰 글씨 노선도 한 장을 복사해 건넨다. \"빨강이 공원, 파랑이 바둑방이에요.\"", "Narin hands you a copy of the big-print route map. \"Red is the park, blue is the baduk room.\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.keyReturn = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
