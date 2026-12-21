/* campus-sharecab.js: 🚖 넷이 타는 택시. 관저동 끝 산자락 마을엔 버스가 하루 세 번뿐이라, 화요일 아침마다 어르신 넷이 같은 병원에 택시 넉 대를 따로 부른다. 택시 기사 명구, 마을 이장 순애, 무릎이 아픈 덕님 할머니(모두 지어낸 인물)와 주인공이 시간과 자리, 요금을 맞춰 함께 타는 택시를 꾸리는 시내 이야기 다섯 장(대중교통).
   - 버스로 도안, 관저(doan-gwanjeo)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 택시 넉 대, 2장 조 짜기, 3장 요금 장부, 4장 늦어지는 진료, 5장 옆 마을. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 cab_ledger(합승 장부 한 장, 버프).
   이벤트 shareCab {step, good, done, warm}
   API: KRPG.shareCab = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.sharecab.v1"  끄기 ?sharecab=0, 시험 ?sharecabany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]sharecab=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.sharecab.v1", ANY = /[?&]sharecabany=1\b/.test(location.search), PLACE = "doan-gwanjeo";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["관저동 끝, 산자락 마을 회관 앞. 화요일 아침 여덟 시. 택시가 한 대, 또 한 대, 넉 대가 차례로 와서 어르신 한 분씩 태우고 간다. 다 같은 시내 병원 쪽이다. 마지막 택시 기사 명구가 창문을 내리고 웃는다. \"화요일마다 이래요. 넉 대가 줄줄이.\"", "In front of the village hall at the edge of Gwanjeo-dong, on the hillside. 8 a.m. Tuesday. One taxi, then another, then four in a row, each picking up one elder. All heading to the same downtown hospital. Myeonggu, the driver of the last taxi, rolls down the window and smiles. \"Every Tuesday. Four in a row.\""],
      [[["마을 회관에서 어르신들께 화요일에 어디, 몇 시 진료인지 하나씩 여쭤 적어 보자고 한다", "Suggest asking the elders at the village hall where and what time their Tuesday appointments are, and writing them down"], 1, ["순애 이장이 회관 칠판을 내준다. 덕님 할머니 정형외과 아홉 시, 박 할아버지 내과 아홉 시 반, 쌍둥이 할머니 둘 안과 열 시. 같은 병원, 같은 층도 있다. 순애 이장이 칠판을 본다. \"이걸 왜 여태 몰랐지.\"", "Village head Suae offers the hall blackboard. Grandma Deongnim, orthopedics at nine. Grandpa Park, internal medicine at 9:30. The twin grandmas, ophthalmology at ten. Same hospital, some even the same floor. Suae stares at the board. \"How did we never notice this?\""]],
       [["명구 기사님께 어르신들이 한 번에 요금을 얼마씩 내시는지 여쭤본다", "Ask driver Myeonggu how much each elder pays per ride"], 1, ["\"편도 만사천 원쯤. 왕복이면 이만팔천.\" 명구가 계기판을 두드린다. \"덕님 할머니는 한 달 약값보다 택시비가 더 나와요. 그래서 가끔 병원을 거르시고.\" 주인공이 계산해 본다. 넷이 같이 타면 한 사람 삼천오백 원.", "\"About 14,000 won one way. 28,000 round trip.\" Myeonggu taps the meter. \"For Grandma Deongnim, the taxi costs more than a month of medicine. So sometimes they skip the hospital.\" You do the math: shared four ways, 3,500 each."]],
       [["하루 세 번 다니는 버스 시간에 맞춰 다니시면 된다고 한다", "Say they could just plan around the three daily buses"], 0, ["첫차는 일곱 시, 다음은 열한 시. 덕님 할머니는 무릎 때문에 정류장까지 이십 분이 걸린다. 일곱 시 버스를 놓친 날, 할머니는 병원에 가지 않는다. 약이 떨어진다.", "First bus at seven, next at eleven. With those knees, Grandma Deongnim needs twenty minutes to reach the stop. The day Grandma misses the seven o'clock, they skip the hospital. The medicine runs out."]]]],
    [["같이 타기로 했다. 그런데 진료 시간이 제각각이다. 아홉 시, 아홉 시 반, 열 시 둘. 덕님 할머니는 보행기를 트렁크에 실어야 하고, 쌍둥이 할머니들은 꼭 붙어 앉아야 한다.", "They've agreed to ride together. But appointment times vary: nine, 9:30, and two at ten. Grandma Deongnim's walker has to go in the trunk, and the twin grandmas insist on sitting together."],
      [[["병원에 전화해 넷의 화요일 진료를 아홉 시에서 열 시 사이로 모을 수 있는지 여쭤보자고 한다", "Suggest calling the hospital to ask if all four Tuesday appointments could be grouped between nine and ten"], 1, ["병원 접수처가 알아봐 준다. 박 할아버지 내과를 아홉 시 십 분으로 당기고, 안과는 아홉 시 사십 분. 덕님 할머니는 아홉 시 그대로. 명구가 말한다. \"여덟 시 반에 회관 앞이면 다 돼요.\"", "The hospital reception checks. Grandpa Park's appointment moves up to 9:10, ophthalmology to 9:40, Grandma Deongnim stays at nine. Myeonggu says, \"If everyone's at the hall by 8:30, that works.\""]],
       [["먼저 내리는 사람이 문 쪽에, 보행기는 트렁크에, 쌍둥이 할머니는 뒷자리 나란히로 자리를 정하자고 한다", "Suggest seating: whoever gets off first by the door, walker in the trunk, twins side by side in back"], 1, ["회관 칠판에 택시 그림. 앞자리 박 할아버지, 뒤 문 쪽 덕님 할머니, 그 옆에 쌍둥이 둘. 첫 화요일, 타는 데 이 분, 내리는 데 일 분. 명구가 엄지를 든다. \"택시 이십 년에 이렇게 빨리 탄 단체는 처음이에요.\"", "A taxi diagram on the hall blackboard: Grandpa Park in front, Grandma Deongnim by the back door, the twins beside. First Tuesday: two minutes to board, one to get off. Myeonggu gives a thumbs up. \"Twenty years driving and never a group this quick.\""]],
       [["시간 맞추기 귀찮으니 다들 일곱 시 반에 같이 출발해 병원에서 기다리시라고 한다", "Say coordinating is a hassle, so all leave at 7:30 together and wait at the hospital"], 0, ["일곱 시 반 출발, 병원 도착 여덟 시. 쌍둥이 할머니들은 열 시까지 대기실 의자에 앉아 있다. 다음 주 둘은 다시 따로 택시를 부른다.", "Leave at 7:30, arrive at eight. The twin grandmas sit in the waiting room until ten. The next week, the two call their own taxi again."]]]],
    [["이제 요금이다. 미터기에 만사천 원. 넷이 어떻게 나눌까. 박 할아버지는 앞에서 먼저 내리고, 덕님 할머니는 보행기 때문에 짐칸을 쓴다. 쌍둥이 할머니 하나가 말한다. \"우린 둘이니까 반만 낼까?\" 순애 이장이 머리를 짚는다.", "Now the fare. 14,000 won on the meter. How do four split it? Grandpa Park gets off first in front, Grandma Deongnim uses the trunk for the walker. One twin says, \"We're two, so should we pay half?\" Suae rubs their forehead."],
      [[["순애 이장이 회관에 공동 장부를 두고, 탄 사람 수대로 똑같이 나눠 적게 하자고 한다", "Suggest Suae keep a shared ledger at the hall, splitting equally by number of riders"], 1, ["장부 첫 줄. '화요일, 넷, 만사천 원, 한 사람 삼천오백.' 쌍둥이 할머니도 각자 삼천오백. \"공평하네.\" 박 할아버지가 오백 원을 더 얹는다. \"앞자리 값.\" 다들 웃는다. 순애 이장이 장부에 '앞자리 팁 오백'이라고 적는다.", "First ledger line: \"Tuesday, four riders, 14,000 won, 3,500 each.\" The twins pay 3,500 each too. \"Fair enough.\" Grandpa Park adds 500 won. \"Front seat fee.\" Everyone laughs. Suae writes \"front seat tip, 500\" in the ledger."]],
       ["friend", 1, ["친구가 학교 산업공학과 둘을 데려온다. 둘은 갈 때와 올 때 타는 사람이 다를 때 나누는 표를 만든다. 칸에 동그라미만 치면 한 사람 몫이 나온다. 순애 이장이 표를 회관 벽에 붙인다. \"이건 나도 하겠네.\" 덕님 할머니가 표 맨 밑에 큰 글씨를 부탁한다.", "Your friend brings two industrial engineering students from campus. They make a chart for when different people ride there and back: circle the boxes and each share appears. Suae pins it on the hall wall. \"Even I can do this.\" Grandma Deongnim asks for bigger print at the bottom."]],
       [["형편 넉넉한 박 할아버지가 다 내시게 하자고 한다", "Suggest Grandpa Park, who's better off, just pay for everyone"], 0, ["박 할아버지가 몇 주 다 낸다. 다른 어르신들 얼굴이 불편하다. 쌍둥이 할머니들이 다시 따로 택시를 부른다. 박 할아버지도 그만 같이 타자고 한다.", "Grandpa Park pays for a few weeks. The others look uncomfortable. The twins go back to their own taxi. Grandpa Park also says let's stop riding together."]]]],
    [["화요일 오전 열한 시. 박 할아버지, 쌍둥이 할머니들은 진료가 끝났다. 그런데 덕님 할머니가 엑스레이를 다시 찍는다고 한 시간 더. 명구 택시는 병원 앞에 서 있고, 미터기는 꺼져 있지만 명구에겐 다음 손님이 있다.", "11 a.m. Tuesday. Grandpa Park and the twins are done. But Grandma Deongnim needs another X-ray, one more hour. Myeonggu's taxi waits in front of the hospital, meter off, but Myeonggu has other customers."],
      [[["돌아오는 길은 두 번으로 나누자고, 먼저 끝난 셋 먼저 모시고 덕님 할머니는 한 시간 뒤 다시 오게 하자고 한다", "Suggest splitting the return into two trips: take the three who are done first, then come back for Grandma Deongnim an hour later"], 1, ["명구가 셋을 먼저 마을에 내려 주고, 다른 손님 하나를 태우고, 열두 시 십 분에 병원 앞으로 돌아온다. 덕님 할머니가 보행기를 끌고 나온다. \"날 잊은 줄 알았지.\" 명구가 트렁크를 연다. \"화요일 손님을 왜 잊어요.\"", "Myeonggu drops the three at the village, takes another fare, and is back at the hospital at 12:10. Grandma Deongnim comes out pushing the walker. \"I thought you'd forgotten me.\" Myeonggu opens the trunk. \"How could I forget a Tuesday regular?\""]],
       [["병원 로비 한 자리를 화요일 모이는 곳으로 정하고, 늦어지면 거기 이름 쪽지를 붙여 알리자고 한다", "Suggest a fixed spot in the hospital lobby as the Tuesday meeting point, with a name note posted if someone runs late"], 1, ["로비 기둥 옆 의자. 덕님 할머니가 간호사에게 부탁해 쪽지를 붙인다. '덕님, 엑스레이, 열두 시.' 박 할아버지가 쪽지를 보고 순애 이장에게 전화한다. 이장이 명구에게 전화한다. 아무도 헤매지 않는다.", "A chair by a lobby pillar. Grandma Deongnim asks a nurse to post a note: \"Deongnim, X-ray, noon.\" Grandpa Park sees it and calls Suae, who calls Myeonggu. Nobody gets lost."]],
       [["셋이 먼저 가고 덕님 할머니는 버스로 오시라고 한다", "Say the three should go ahead, and Grandma Deongnim can take the bus back"], 0, ["열한 시 버스는 이미 갔다. 다음 버스는 네 시. 덕님 할머니가 병원 로비에서 다섯 시간을 기다린다. 다음 화요일, 할머니는 병원에 가지 않겠다고 한다.", "The eleven o'clock bus has left. The next is at four. Grandma Deongnim waits five hours in the hospital lobby. The next Tuesday, Grandma says they won't go to the hospital."]]]],
    [["석 달 뒤. 옆 산자락 마을 이장이 순애 이장을 찾아온다. \"우리 마을도 목요일마다 택시 셋이 같은 데 가요. 어떻게 한 거요?\" 명구는 고개를 젓는다. \"저 혼자 화요일, 목요일 다는 못 해요.\"", "Three months later, the head of the next hillside village visits Suae. \"Our village sends three taxis to the same place every Thursday. How did you do it?\" Myeonggu shakes their head. \"I can't do Tuesdays and Thursdays alone.\""],
      [[["순애 이장이 칠판, 자리 그림, 장부 쓰는 법을 '합승 노트' 한 권으로 묶어 옆 마을에 건네게 한다", "Have Suae bind the blackboard method, seating diagram and ledger into one 'ride-share notebook' for the next village"], 1, ["노트 첫 장. '1. 칠판에 시간 적기. 2. 병원에 묶어 달라 부탁. 3. 먼저 내리는 사람 문 쪽. 4. 똑같이 나누기. 5. 늦으면 로비 쪽지.' 옆 마을 이장이 노트를 품에 안는다. 그 마을 목요일 택시는 명구 동료 기사가 맡는다.", "Page one: \"1. Times on the blackboard. 2. Ask the hospital to group them. 3. First off sits by the door. 4. Split equally. 5. Running late? Lobby note.\" The other village head hugs the notebook. A colleague of Myeonggu's takes their Thursdays."]],
       [["마을 청년 하나가 화요일 시간표와 전화 돌리는 일을 이장에게 배워 함께 맡게 하자고 한다", "Suggest a young person from the village learn the Tuesday schedule and phone calls from Suae and share the job"], 1, ["회관 옆 집 스물다섯 청년이 손을 든다. 월요일 저녁마다 어르신들께 전화를 돌린다. \"내일 여덟 시 반이에요. 보행기 챙기세요.\" 덕님 할머니가 순애 이장에게 말한다. \"전화 목소리가 젊어지니 내가 다 젊어지는 거 같아.\"", "The 25-year-old next to the hall volunteers. Every Monday evening they call the elders. \"Tomorrow, 8:30. Don't forget the walker.\" Grandma Deongnim tells Suae, \"With a young voice on the phone, I feel younger too.\""]],
       [["아예 영업용으로 등록해 요금을 올려 받게 하자고 한다", "Suggest registering it as a business and charging more"], 0, ["서류와 요금표가 생긴다. 한 사람 오천 원. 덕님 할머니가 장부를 보다 말한다. \"그럼 난 다시 격주로 갈래.\" 화요일 택시에 빈자리가 생긴다.", "Paperwork and a fare table appear: 5,000 won each. Grandma Deongnim looks at the ledger. \"Then I'll go back to every other week.\" Empty seats appear in the Tuesday taxi."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.cab_ledger) K.bag.ITEMS.cab_ledger = { ic: "🚖", n: ["합승 장부 한 장", "A page from the ride-share ledger"], price: 0, buff: 10, d: ["관저 산자락 마을 회관 합승 장부 한 장. \"화요일, 넷, 한 사람 삼천오백, 앞자리 팁 오백.\" 들고 있으면 10분 동안 XP +10%.", "A page from the ride-share ledger at a Gwanjeo hillside village hall: \"Tuesday, four riders, 3,500 each, front seat tip 500.\" +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("sha:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("sharecab:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🚖 관저동 끝 산자락 마을 회관 앞, 화요일 아침 택시 넉 대가 줄줄이 와서 어르신 한 분씩 태우고 간다.", "🚖 At a hillside village hall at the edge of Gwanjeo-dong, four taxis arrive one after another on Tuesday morning, each taking a single elder."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "sharecab"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("cab_ledger", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("넷이 타는 택시", "A Taxi for Four"));
      if (good) K.life?.add?.("social", 8);
      K.emit("shareCab", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🚖", color: "#fde047", t: L("넷이 타는 택시", "A Taxi for Four"), m: L(`${S.step + 1}/${N}장, 관저동 끝 산자락 마을 회관`, `Chapter ${S.step + 1}/${N}, A hillside village hall at the edge of Gwanjeo-dong`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "sharecab"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🚖 넷이 타는 택시", "🚖 A Taxi for Four"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("관저 산자락 마을 회관 칠판에 화요일 택시 그림과 시간표. 벽엔 요금 나누는 표, 옆 마을엔 합승 노트.", "A Tuesday taxi diagram and schedule on the Gwanjeo hillside village hall blackboard. A fare-split chart on the wall, and a ride-share notebook in the next village."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 도안, 관저에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Doan or Gwanjeo and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orsh:" + S.step + a) - mix("orsh:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "sharecab-done";
            p.append(el("p", null, res.gift ? L("순애 이장이 장부 한 장을 찢어 건넨다. \"첫 화요일 거야. 이건 기념으로.\"", "Village head Suae tears out a ledger page for you. \"From the first Tuesday. A keepsake.\"") : L("명구가 창문을 내린다. \"화요일 여덟 시 반, 회관 앞. 자리 하나 남으면 타요.\"", "Myeonggu rolls down the window. \"Tuesday, 8:30, at the hall. Hop in if there's a seat left.\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.shareCab = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
