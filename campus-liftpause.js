/* campus-liftpause.js: 🔼 엘리베이터 없는 삼 주. 관저동 스무 층 아파트 한 라인의 승강기 교체 공사 삼 주 동안, 관리사무소 정현 과장, 18층에 혼자 사는 춘식 할아버지(여든), 15층 갓난아기 해담이네(모두 지어낸 인물)와 주인공이 계단으로 한 라인을 버티는 시내 이야기 다섯 장.
   - 버스로 도안, 관저(doan-gwanjeo)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 공고, 2장 생수 묶음, 3장 병원 가는 날, 4장 안 내려오는 할아버지, 5장 첫 운행. 2장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 stair_map(계단 정거장 지도, 버프).
   이벤트 liftPause {step, good, done, warm}
   API: KRPG.liftPause = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.liftpause.v1"  끄기 ?liftpause=0, 시험 ?liftpauseany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]liftpause=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.liftpause.v1", ANY = /[?&]liftpauseany=1\b/.test(location.search), PLACE = "doan-gwanjeo";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["관저동 아파트 107동 2라인 1층. 승강기 문에 공고. '승강기 교체 공사: 삼 주간 운행 중지.' 관리사무소 정현 과장이 공고를 붙이다 한숨을 쉰다. \"스무 층에 마흔 집. 18층 춘식 할아버지는 무릎이 안 좋으시고, 15층엔 지난달 아기가 태어났어요.\"", "The ground floor of Building 107, Line 2, in a Gwanjeo-dong apartment complex. A notice on the elevator door: \"Elevator replacement: out of service for three weeks.\" Manager Jeonghyeon from the management office sighs while taping it up. \"Twenty floors, forty homes. Grandpa Chunsik on 18 has bad knees, and a baby was born on 15 last month.\""],
      [[["라인 마흔 집에 '삼 주 동안 도움이 필요한 일' 조사표를 돌린다", "Hand out a \"what will you need help with for three weeks\" survey to all forty homes"], 1, ["이틀 뒤 조사표 서른한 장이 돌아온다. '생수, 쌀.' '아기 병원 화요일.' '무릎. 쓰레기 버리기.' '도울 수 있음: 저녁 일곱 시 이후, 12층.' 정현 과장이 표를 벽에 붙인다. \"돕겠다는 집이 열둘이나 되네요.\"", "Two days later, thirty-one surveys come back. \"Water, rice.\" \"Baby's clinic, Tuesday.\" \"Knees. Taking out trash.\" \"Can help: after 7 p.m., floor 12.\" Jeonghyeon tapes them to the wall. \"Twelve homes offering to help.\""]],
       [["정현 과장과 1층 공용 창고를 공사 동안 '짐 맡김방'으로 쓰자고 한다", "Suggest to Jeonghyeon using the ground-floor storage room as a parcel drop room during construction"], 1, ["정현 과장이 창고 열쇠를 꺼낸다. 택배 기사들이 택배를 1층 창고에 층별로 놓고 간다. 선반마다 '15층', '18층' 이름표. \"계단 위로 무거운 건 한 번에 몰아서 올리면 되겠네요.\"", "Jeonghyeon pulls out the storage room key. Couriers leave parcels in the ground-floor room, sorted by floor. Every shelf gets a label: \"Floor 15,\" \"Floor 18.\" \"We can bundle the heavy stuff and take it up in one go.\""]],
       [["삼 주쯤이야 다들 견딜 거라고 한다", "Say everyone can tough out three weeks"], 0, ["정현 과장이 공고를 다시 본다. \"그렇겠죠.\" 그날 밤 18층 복도 불이 일찍 꺼진다.", "Jeonghyeon looks at the notice again. \"I suppose.\" That night, the 18th-floor hallway light goes out early."]]]],
    [["첫 주말. 1층 짐 맡김방에 생수 묶음 열여덟 개, 쌀 다섯 포대. 12층 청년이 생수 묶음 하나를 들고 계단을 오르다 8층에서 주저앉는다. \"이거 18층까지는 무리예요.\"", "The first weekend. In the ground-floor drop room: eighteen packs of bottled water, five sacks of rice. The young resident from 12 grabs a water pack and climbs, then collapses on the 8th floor. \"Eighteen floors with this is impossible.\""],
      [[["다섯 층마다 계단참에 의자와 물을 두는 '계단 정거장'을 만들고, 짐은 층마다 이어 나르자고 한다", "Set up a \"stair station\" with a chair and water every five floors, and relay loads floor by floor"], 1, ["5층, 10층, 15층 계단참에 접이식 의자가 놓인다. 짐은 1층에서 5층, 5층에서 10층으로 넘어간다. 각자 다섯 층씩만. 18층 쌀 포대가 사십 분 만에 도착한다. 정현 과장이 계단참 벽에 지도를 붙인다. '계단 정거장.'", "Folding chairs go on the 5th, 10th, and 15th floor landings. Loads pass from 1 to 5, 5 to 10. Five floors each, no more. The rice sack reaches 18 in forty minutes. Jeonghyeon tapes a map on the landing wall: \"Stair Stations.\""]],
       ["friend", 1, ["친구가 학교 운동부를 데려온다. 대학생 여덟이 계단에 한 줄로 서서 생수 묶음을 손에서 손으로 넘긴다. 18층까지 십오 분. 춘식 할아버지가 문을 열고 생수를 받으며 웃는다. \"군대에서 이렇게 모래 나른 적 있지.\"", "Your friend brings the campus sports club. Eight students line up on the stairs and pass water packs hand to hand. Fifteen minutes to 18. Grandpa Chunsik opens the door, takes the water, and laughs. \"Hauled sand like this in the army once.\""]],
       [["택배 기사님께 18층까지 다 올려 달라고 하자고 한다", "Say ask the couriers to carry everything up to 18"], 0, ["택배 기사가 땀을 닦으며 고개를 젓는다. \"하루 이백 집이에요. 계단 18층은 못 해요.\" 짐 맡김방 선반이 무너질 듯 쌓인다.", "The courier wipes sweat and shakes their head. \"Two hundred homes a day. I can't do eighteen floors of stairs.\" The drop room shelves pile up to the point of collapse."]]]],
    [["화요일 아침. 15층 해담이네 부모가 유모차를 접어 든 채 계단참에서 멈춰 있다. 해담이 예방 접종 날. \"아기 안고 유모차까지 들고 열다섯 층은 못 내려가겠어요.\" 아기가 울기 시작한다.", "Tuesday morning. Haedam's parents from 15 have stopped on a landing, folded stroller in hand. It's Haedam's vaccination day. \"We can't go down fifteen floors carrying the baby and the stroller.\" The baby starts to cry."],
      [[["유모차는 미리 1층 짐 맡김방에 두고, 계단은 아기띠로 내려가게 앞뒤로 한 사람씩 같이 걷는다", "Keep the stroller in the ground-floor drop room, and walk them down with the baby in a carrier, one person in front and one behind"], 1, ["당신이 앞에서, 12층 청년이 뒤에서 걷는다. 계단 정거장마다 쉰다. 1층에 닿자 해담이가 잠들어 있다. 해담이 부모가 숨을 고르며 웃는다. \"계단 정거장 의자, 처음엔 웃겼는데 고맙네요.\"", "You walk in front, the young resident from 12 behind. You rest at each stair station. By the ground floor, Haedam is asleep. Haedam's parents catch their breath and laugh. \"Those stair station chairs seemed silly at first. Now we're grateful.\""]],
       [["정현 과장에게 공사 동안 아기 있는 집 병원 날은 단지 셔틀을 부를 수 있는지 묻는다", "Ask Jeonghyeon whether the complex shuttle could be called for families with babies on clinic days"], 1, ["정현 과장이 단지 순환 셔틀 기사에게 전화한다. \"107동 앞에 십 분만 서 주세요.\" 해담이네가 1층에 내려오자 셔틀이 기다리고 있다. 다른 동 아기 엄마 둘도 함께 탄다.", "Jeonghyeon calls the complex shuttle driver. \"Just wait ten minutes outside 107.\" When Haedam's family reaches the ground floor, the shuttle is there. Two moms with babies from other buildings ride along."]],
       [["공사 끝날 때까지 접종을 미루면 된다고 한다", "Say just postpone the vaccination until construction ends"], 0, ["해담이 부모가 서로를 본다. \"접종은 날짜가 있어서요.\" 결국 둘이 번갈아 아기와 유모차를 나르다 한 시간 늦게 병원에 닿는다.", "Haedam's parents look at each other. \"Vaccines have set dates.\" In the end they take turns carrying the baby and stroller and arrive an hour late."]]]],
    [["둘째 주 수요일. 18층 춘식 할아버지가 닷새째 1층에 내려오지 않았다. 정현 과장이 걱정한다. \"쓰레기도 문 앞에 쌓였어요. 전화하면 괜찮다고만 하시고.\" 18층 복도는 조용하다.", "Wednesday of week two. Grandpa Chunsik on 18 hasn't come down in five days. Jeonghyeon is worried. \"Trash is piling up by the door. When I call, Grandpa just says everything's fine.\" The 18th-floor hallway is silent."],
      [[["18층 복도에 장기판을 펴고, 저녁마다 이웃 몇이 올라와 한 판씩 두는 자리를 만든다", "Set up a janggi board in the 18th-floor hallway, and have a few neighbors come up each evening for a game"], 1, ["첫날 저녁, 17층 할머니와 19층 중학생이 올라온다. 춘식 할아버지가 문을 빼꼼 연다. \"복도에서 무슨 장기야.\" 십 분 뒤 할아버지가 의자를 들고 나온다. \"그 수는 아니지.\" 복도에 웃음이 울린다.", "The first evening, a grandma from 17 and a middle schooler from 19 come up. Grandpa Chunsik cracks the door open. \"Janggi in the hallway, of all things?\" Ten minutes later, Grandpa comes out carrying a chair. \"That's not the move.\" Laughter echoes in the hallway."]],
       [["하루 두 번 문 두드리는 당번을 짜고, 쓰레기는 당번이 내려간다", "Set up a twice-a-day door-knock rota, and the rota takes the trash down"], 1, ["아침엔 19층 중학생, 저녁엔 16층 부부. 문을 두드릴 때마다 할아버지가 한마디씩 한다. \"오늘은 안 추워?\" 사흘째, 할아버지가 문 앞에 쪽지를 붙인다. '귤 있음. 하나씩 가져가.'", "Mornings, the middle schooler from 19; evenings, the couple from 16. Every knock, Grandpa says a little something. \"Cold out today?\" On day three, Grandpa tapes a note to the door: \"Tangerines here. Take one each.\""]],
       [["알아서 하시겠지 하고 둔다", "Assume Grandpa Chunsik can manage"], 0, ["복도 쓰레기봉투가 셋으로 는다. 정현 과장이 전화를 걸지만 신호만 간다. 18층 불은 저녁 여덟 시면 꺼진다.", "The trash bags in the hallway grow to three. Jeonghyeon calls, but it only rings. The 18th-floor light goes out by eight every evening."]]]],
    [["셋째 주 금요일. 새 승강기 첫 운행. 1층 문이 스르륵 열린다. 라인 사람들이 1층 로비에 모였다. 정현 과장이 묻는다. \"첫 운행, 누가 타실래요?\"", "Friday of week three. The new elevator's first run. The ground-floor doors glide open. The whole line has gathered in the lobby. Jeonghyeon asks, \"Who wants the first ride?\""],
      [[["춘식 할아버지를 첫 손님으로 18층에서 1층까지 모셔 오자고 한다", "Suggest bringing Grandpa Chunsik down from 18 as the very first passenger"], 1, ["18층에서 문이 닫히고, 숫자가 내려온다. 15, 10, 5. 1층 문이 열리자 춘식 할아버지가 지팡이를 들고 서 있다. 로비가 박수로 찬다. 할아버지가 웃는다. \"삼 주 만에 땅 밟네. 근데 복도 장기는 계속하자.\"", "The doors close on 18 and the numbers count down: 15, 10, 5. When the ground-floor doors open, Grandpa Chunsik stands there with a cane. The lobby fills with applause. Grandpa laughs. \"First time touching ground in three weeks. But let's keep the hallway janggi going.\""]],
       [["계단 정거장 의자는 공사가 끝나도 그대로 두자고 한다", "Suggest keeping the stair station chairs even after construction"], 1, ["정현 과장이 계단 정거장 지도 옆에 한 줄을 더 쓴다. '승강기가 있어도 쉬어 가는 자리.' 해담이 부모가 아기를 안고 5층 의자에 앉아 본다. \"여기서 처음으로 이웃이랑 얘기했어요.\"", "Jeonghyeon adds a line beside the stair station map: \"A place to rest, elevator or not.\" Haedam's parents sit in the 5th-floor chair with the baby. \"This is where we first talked to the neighbors.\""]],
       [["각자 짐을 챙겨 집으로 올라간다", "Everyone grabs their things and heads home"], 0, ["승강기가 층마다 멈췄다 간다. 문이 닫힐 때마다 로비가 조금씩 빈다. 18층 복도엔 장기판이 접힌 채 기대어 있다.", "The elevator stops at floor after floor. With each closing door, the lobby empties a little. On 18, the janggi board leans folded against the wall."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.stair_map) K.bag.ITEMS.stair_map = { ic: "🔼", n: ["계단 정거장 지도", "The stair station map"], price: 0, buff: 10, d: ["관저동 107동 2라인 계단참에 붙어 있던 계단 정거장 지도 사본. 5층, 10층, 15층에 의자 그림. 들고 있으면 10분 동안 XP +10%.", "A copy of the stair station map from the landings of Building 107, Line 2 in Gwanjeo-dong, chairs drawn on floors 5, 10, and 15. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("lif:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("liftpause:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🔼 관저동 아파트 승강기 문에 \"삼 주간 운행 중지\" 공고가 붙었다.", "🔼 A \"Out of service for three weeks\" notice goes up on an elevator in a Gwanjeo-dong apartment."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "liftpause"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("stair_map", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("엘리베이터 없는 삼 주", "Three weeks without an elevator"));
      if (good) K.life?.add?.("social", 8);
      K.emit("liftPause", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🔼", color: "#99f6e4", t: L("엘리베이터 없는 삼 주", "Three weeks without an elevator"), m: L(`${S.step + 1}/${N}장, 관저동 아파트 107동`, `Chapter ${S.step + 1}/${N}, Gwanjeo-dong apartment, Building 107`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "liftpause"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🔼 엘리베이터 없는 삼 주", "🔼 Three weeks without an elevator"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("관저동 107동 2라인 5층 계단참 의자에 누군가 쉬어 간 귤껍질이 놓여 있다.", "On the 5th-floor landing chair of Building 107, Line 2, someone has left a tangerine peel after a rest."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 도안, 관저에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Doan or Gwanjeo and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orli:" + S.step + a) - mix("orli:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "liftpause-done";
            p.append(el("p", null, res.gift ? L("정현 과장이 계단 정거장 지도 사본을 건넨다. \"도우미님 몫이에요. 라인 사람들이 다 서명했어요.\"", "Jeonghyeon hands you a copy of the stair station map. \"This one's yours. Everyone in the line signed it.\"") : L("춘식 할아버지가 장기 알 하나를 들어 보인다. \"복도 장기, 금요일 저녁이야!\"", "Grandpa Chunsik holds up a janggi piece. \"Hallway janggi, Friday evenings!\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.liftPause = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
