/* campus-railhouse.js: 🚂 관사촌 마지막 신호등. 대전역 뒤 소제동 철도 관사촌에서 골목마다 카페가 들어선 뒤에도 옛 집에 혼자 사는 전 철도 신호원 만철 할아버지와, 옆집 카페 예나 사장(모두 지어낸 인물)과 주인공이 구경꾼 사이에서 할아버지의 신호등과 근무 일지를 지키는 시내 이야기 다섯 장(철도).
   - 버스로 대전역, 시장(station-market)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 울타리 너머 카메라, 2장 신호등 상자, 3장 대문 안내판, 4장 토요일 마루, 5장 저녁 여섯 시. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 signal_log(근무 일지 한 장, 버프).
   이벤트 railHouse {step, good, done, warm}
   API: KRPG.railHouse = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.railhouse.v1"  끄기 ?railhouse=0, 시험 ?railhouseany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]railhouse=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.railhouse.v1", ANY = /[?&]railhouseany=1\b/.test(location.search), PLACE = "station-market";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["대전역 뒤 소제동 관사촌. 골목마다 카페, 낮은 기와집. 한 집만 간판이 없다. 낮은 담 너머로 구경꾼 셋이 휴대폰을 들이민다. 마당 빨랫줄에 속옷이 걸려 있다. 만철 할아버지가 문을 열고 소리친다. \"여기 사람 사는 집이야!\" 구경꾼들이 웃으며 간다.", "Sojae-dong railway housing behind Daejeon Station. Cafes in every alley, low tiled houses. One house has no sign. Three sightseers hold phones over the low wall. Underwear hangs on the yard's clothesline. Grandpa Mancheol opens the door and shouts, \"People live here!\" The sightseers laugh and leave."],
      [[["할아버지께 사과드리고, 빨래를 걷는 걸 거들며 무슨 일이 잦은지 여쭤본다", "Apologize to Grandpa, help take in the laundry and ask how often this happens"], 1, ["\"하루에 열 번.\" 할아버지가 빨래집게를 모은다. \"카페 생기고 나서. 여기 사십 년 살았어. 신호원으로 들어와서.\" 마루 끝에 낡은 철도 모자가 걸려 있다. 할아버지가 처음으로 의자를 내준다.", "\"Ten times a day.\" Grandpa gathers clothespins. \"Since the cafes came. Forty years I've lived here. Came as a signal worker.\" An old railway cap hangs at the end of the porch. For the first time, Grandpa offers a chair."]],
       [["옆집 카페 예나 사장님께 구경꾼들이 왜 이 집으로 오는지 여쭤본다", "Ask Yena, who runs the cafe next door, why sightseers come to this house"], 1, ["예나가 휴대폰을 보여 준다. \"누가 '진짜 옛 관사 그대로인 집'이라고 올렸어요. 지도에 핀까지.\" 예나가 한숨 쉰다. \"할아버지한테 미안해서 저도 말을 못 걸었어요.\" 예나가 핀 신고 버튼을 누른다.", "Yena shows a phone. \"Someone posted it as 'a real old railway house, untouched.' Even pinned it on a map.\" Yena sighs. \"I felt so bad for Grandpa I never said anything.\" Yena hits the report button on the pin."]],
       [["관광지니까 할아버지가 익숙해지셔야 한다고 한다", "Say it's a tourist area, so Grandpa will have to get used to it"], 0, ["할아버지가 문을 쾅 닫는다. 다음 날 담 위에 '팝니다' 종이가 붙는다. 구경꾼들은 그 종이도 찍어 간다.", "Grandpa slams the door. The next day a \"For sale\" sheet is on the wall. Sightseers photograph that too."]]]],
    [["할아버지 마당 창고. 먼지 덮인 나무 상자 안에 쇠로 된 신호등 하나와 누런 공책 열두 권. '근무 일지.' 할아버지가 공책 하나를 편다. \"1983년 2월, 눈. 화물 4호 3분 늦음.\" 그리고 말한다. \"집 팔면 이것도 다 버려야지.\"", "Grandpa's yard shed. In a dusty wooden box, an iron signal lamp and twelve yellowed notebooks: \"Duty log.\" Grandpa opens one. \"February 1983, snow. Freight No. 4, three minutes late.\" Then says, \"If I sell the house, all this goes in the trash.\""],
      [[["신호등을 같이 닦으며 일지에 적힌 날들 이야기를 들려 달라고 한다", "Offer to polish the lamp together and ask to hear about the days in the log"], 1, ["걸레가 지나간 자리에 빨간 유리, 초록 유리가 드러난다. \"눈 오는 밤엔 이걸 들고 선로 끝까지 걸었어. 손이 얼어서 일지 글씨가 이래.\" 삐뚤빼뚤한 글씨. 할아버지가 웃는다. 처음 본 웃음이다.", "Under the rag, red glass and green glass appear. \"On snowy nights I walked to the end of the track holding this. My hands froze, so the log writing looks like this.\" Shaky letters. Grandpa laughs. The first laugh you've seen."]],
       [["버리시기 전에 할아버지가 원하시면 동네에서 일지를 같이 읽을 방법을 찾아보자고 한다", "Suggest, if Grandpa wants, finding a way for the neighborhood to read the logs together before anything gets thrown out"], 1, ["할아버지가 오래 생각한다. \"남이 내 일지를 왜 읽어.\" 예나가 문간에서 말한다. \"저는 읽고 싶어요. 제 카페가 그 화물차 다니던 동네잖아요.\" 할아버지가 공책 하나를 예나에게 내민다. \"찢지 마.\"", "Grandpa thinks a long time. \"Why would anyone read my log?\" From the doorway Yena says, \"I'd like to. My cafe's in the neighborhood those freight trains ran through.\" Grandpa hands Yena one notebook. \"Don't tear it.\""]],
       [["옛 철도 물건은 골동품 가게에서 값을 쳐준다고 한다", "Say antique shops pay good money for old railway things"], 0, ["할아버지 얼굴이 굳는다. \"값.\" 상자 뚜껑이 닫힌다. 창고 문에 자물쇠가 걸린다. 그 뒤로 할아버지는 창고 얘기를 다시 꺼내지 않는다.", "Grandpa's face hardens. \"Money.\" The box lid closes. A lock goes on the shed door. Grandpa never mentions the shed again."]]]],
    [["구경꾼은 여전히 온다. 할아버지가 말한다. \"아예 담을 높일까.\" 예나가 고개를 젓는다. \"그럼 골목이 감옥 같아져요.\" 대문 앞에 붙일 안내판을 만들기로 한다. 무슨 말을 쓸까.", "Sightseers still come. Grandpa says, \"Should I just build the wall higher?\" Yena shakes their head. \"Then the alley feels like a prison.\" They decide to make a sign for the gate. What should it say?"],
      [[["할아버지가 하신 말 그대로, 하지 말 것과 해도 되는 것을 함께 적자고 한다", "Suggest writing, in Grandpa's own words, both what not to do and what's welcome"], 1, ["'여기 사람 사는 집입니다. 빨래와 창문은 찍지 마세요. 대문 위 신호등은 찍어도 됩니다. 옛날 철도 이야기가 궁금하면 토요일 오후 옆 카페로.' 영어 줄도 예나가 단다. 다음 날, 구경꾼 하나가 신호등만 찍고 고개 숙여 인사한다.", "\"People live here. Please don't photograph the laundry or windows. You may photograph the signal lamp above the gate. Curious about old railway stories? Saturday afternoons at the cafe next door.\" Yena adds an English line. The next day a sightseer photographs only the lamp and bows."]],
       ["friend", 1, ["친구가 학교 산업디자인과 둘을 데려온다. 둘은 버려진 철판을 신호등 모양으로 잘라 안내판을 만든다. 빨간 칸엔 '찍지 마세요', 초록 칸엔 '찍어도 돼요'. 할아버지가 손뼉을 친다. \"이건 철도 사람이면 다 알아보겠다.\"", "Your friend brings two industrial design students from campus. They cut scrap steel into a signal-lamp-shaped sign. Red panel: \"Please don't photograph.\" Green panel: \"Photos welcome.\" Grandpa claps. \"Any railway person would get this at a glance.\""]],
       [["'출입 금지, 촬영 금지'라고 큰 빨간 글씨로만 쓰자고 한다", "Say just write \"No entry, no photos\" in big red letters"], 0, ["빨간 글씨 안내판이 붙는다. 구경꾼들이 그 안내판을 '무서운 집'이라며 찍어 올린다. 더 많은 사람이 온다. 예나 카페 손님이 묻는다. \"옆집 무슨 일 있어요?\"", "The red sign goes up. Sightseers post it as \"the scary house.\" More people come. A customer at Yena's cafe asks, \"What's going on next door?\""]]]],
    [["첫 토요일. 예나 카페 마당에 의자 열 개. 할아버지가 일지 한 권을 들고 앉는다. 그런데 사람이 서른 명이 왔다. 마당이 꽉 차 골목까지 줄이 섰고, 누가 할아버지 얼굴 앞에 휴대폰을 바짝 대고 생방송을 켠다.", "The first Saturday. Ten chairs in Yena's cafe yard. Grandpa sits with one log. But thirty people showed up. The yard is packed, a line reaches the alley, and someone holds a phone right in Grandpa's face and starts a livestream."],
      [[["생방송은 정중히 멈춰 달라고 하고, 다음부터는 카페 칠판에 이름 적는 열두 자리로 정하자고 한다", "Politely ask for the livestream to stop, and from next time set twelve seats via names on the cafe chalkboard"], 1, ["방송하던 사람이 휴대폰을 내린다. \"죄송해요.\" 다음 주부터 칠판에 열두 줄. 마당이 조용해지자 할아버지 목소리가 들린다. \"그날 눈이 이만큼 왔어.\" 할아버지가 손을 무릎까지 든다. 다들 숨을 죽인다.", "The streamer lowers the phone. \"Sorry.\" From next week, twelve lines on the chalkboard. With the yard quiet, Grandpa's voice carries. \"The snow was this deep that day.\" Grandpa raises a hand to knee height. Everyone holds their breath."]],
       [["이야기 끝에 아이들이 신호등을 들고 빨강, 초록 신호를 직접 해 보게 하자고 한다", "Suggest that at the end, kids hold the lamp and try giving red and green signals themselves"], 1, ["할아버지가 신호등 손잡이를 아이 손에 쥐여 준다. \"빨강은 멈춰, 초록은 가. 흔들면 천천히.\" 아이가 신호등을 흔들고, 다른 아이가 기차 흉내를 내며 마당을 돈다. 할아버지가 일지에 새로 적는다. '토요일, 맑음. 견습생 넷.'", "Grandpa puts the lamp handle in a kid's hand. \"Red means stop, green means go. Swing it for slow.\" The kid swings the lamp; another kid chugs around the yard like a train. Grandpa writes a new log line: \"Saturday, clear. Four trainees.\""]],
       [["사람이 많으니 다음부터 입장료를 받아 큰 행사로 키우자고 한다", "Say with this many people, start charging admission and make it a big event"], 0, ["둘째 토요일, 입장권 줄과 현수막. 할아버지가 마당을 둘러보다 일지를 덮는다. \"이건 내 얘기가 아니라 장사네.\" 할아버지가 집으로 들어간다.", "Second Saturday: a ticket line and a banner. Grandpa looks around the yard, then closes the log. \"This isn't my story anymore, it's business.\" Grandpa goes back inside."]]]],
    [["가을 저녁 여섯 시. 대전역 쪽에서 화물차 기적이 울린다. 할아버지가 마당에서 신호등을 켜 든다. 사십 년 버릇이다. 그런데 무릎이 시원찮다. \"이제 이것도 얼마 못 해. 집도 언젠가는 내놔야 하고.\"", "Six on an autumn evening. A freight whistle sounds from the station. Grandpa lights the lamp in the yard and holds it up, a forty-year habit. But those knees are failing. \"I can't keep this up much longer. And someday the house has to go.\""],
      [[["예나와 동네 아이들이 할아버지께 신호등 켜는 법을 배워 저녁 여섯 시를 이어 가게 한다", "Have Yena and the neighborhood kids learn from Grandpa how to light the lamp and keep up the six o'clock signal"], 1, ["예나가 심지를 다듬고, 아이가 성냥을 긋는다. 할아버지가 의자에 앉아 고친다. \"높이 들어. 기관사 눈높이로.\" 기적이 울리고 초록 불이 오른다. 할아버지가 일지에 적는다. '오늘부터 예나 근무.'", "Yena trims the wick, a kid strikes the match. From a chair, Grandpa corrects them. \"Hold it high. At the engineer's eye level.\" The whistle sounds and the green light rises. Grandpa logs: \"Yena on duty from today.\""]],
       [["일지는 동네 작은 책장에 복사본을 두고, 신호등은 대문 위에 이름판과 함께 남기자고 한다", "Suggest putting copies of the logs on a small neighborhood shelf and keeping the lamp above the gate with a name plate"], 1, ["예나 카페 창가에 '관사촌 근무 일지' 복사본 열두 권. 대문 위 신호등 아래 작은 판. '1979~2019 신호원 만철, 이 집에서.' 구경꾼들이 판을 읽고 조용히 지나간다. 할아버지가 말한다. \"이 집은 안 판다.\"", "Twelve copies of \"Railway Housing Duty Logs\" on Yena's cafe windowsill. Above the gate, under the lamp, a small plate: \"Signal worker Mancheol, 1979 to 2019, from this house.\" Sightseers read it and pass quietly. Grandpa says, \"I'm not selling this house.\""]],
       [["신호등을 예나 카페 안 장식으로 옮기면 더 많은 사람이 볼 거라고 한다", "Say moving the lamp into Yena's cafe as decor would let more people see it"], 0, ["신호등이 카페 선반 위에 놓인다. 여섯 시 기적이 울려도 아무도 켜지 않는다. 할아버지는 마당에 나오지 않는다. 담 위에 '팝니다' 종이가 다시 붙는다.", "The lamp sits on a cafe shelf. When the six o'clock whistle sounds, no one lights it. Grandpa stops coming out to the yard. The \"For sale\" sheet goes back up on the wall."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.signal_log) K.bag.ITEMS.signal_log = { ic: "🚂", n: ["근무 일지 한 장", "A page from the duty log"], price: 0, buff: 10, d: ["만철 할아버지가 찢지 말라며 복사해 준 신호원 근무 일지 한 장. \"토요일, 맑음. 견습생 넷.\" 들고 있으면 10분 동안 XP +10%.", "A copied page from Grandpa Mancheol's signal duty log, given with \"don't tear it.\" \"Saturday, clear. Four trainees.\" +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("rai:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("railhouse:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🚂 소제동 관사촌, 낮은 담 너머로 구경꾼들이 휴대폰을 들이밀자 만철 할아버지가 문을 열고 소리친다.", "🚂 In the Sojae-dong railway housing, sightseers hold phones over a low wall, and Grandpa Mancheol opens the door shouting."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "railhouse"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("signal_log", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("관사촌 마지막 신호등", "The Last Signal Lamp of the Railway Houses"));
      if (good) K.life?.add?.("social", 8);
      K.emit("railHouse", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🚂", color: "#86efac", t: L("관사촌 마지막 신호등", "The Last Signal Lamp of the Railway Houses"), m: L(`${S.step + 1}/${N}장, 대전역 뒤 소제동 관사촌`, `Chapter ${S.step + 1}/${N}, Sojae-dong railway housing behind Daejeon Station`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "railhouse"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🚂 관사촌 마지막 신호등", "🚂 The Last Signal Lamp of the Railway Houses"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("소제동 관사촌 대문 위 신호등 아래 \"신호원 만철, 이 집에서\" 판. 저녁 여섯 시면 초록 불이 오른다.", "Above a Sojae-dong gate, under a signal lamp, a plate: \"Signal worker Mancheol, from this house.\" At six in the evening, the green light rises."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 대전역에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Daejeon Station and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orra:" + S.step + a) - mix("orra:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "railhouse-done";
            p.append(el("p", null, res.gift ? L("만철 할아버지가 일지 한 장을 복사해 건넨다. \"찢지 마. 견습생 이름에 너도 적었다.\"", "Grandpa Mancheol hands you a copied log page. \"Don't tear it. I wrote you down as a trainee too.\"") : L("예나가 칠판을 가리킨다. \"토요일 열두 자리, 이름 적고 가요.\"", "Yena points at the chalkboard. \"Twelve seats on Saturday. Write your name.\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.railHouse = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
