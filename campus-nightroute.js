/* campus-nightroute.js: 🚏 밤 열 시 반 정류장. 관평 공단 야간 조가 끝나는 밤 열 시 반, 노선 개편으로 그 시간 버스가 없어진다는 공고를 본 마흔일곱 태수와 공장 동료들, 편의점 알바 고등학생 보민(모두 지어낸 인물)이 승객 수를 세고 '부르면 오는 버스'를 얻어 내는 시내 이야기 다섯 장.
   - 버스로 관평, 전민(gwanpyeong-jeonmin)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 공고문, 2장 승객 세기, 3장 시청 담당자, 4장 예약 앱, 5장 정식 운행. 2장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 bus_tally(승객 세기 쪽지, 버프).
   이벤트 nightRoute {step, good, done, warm}
   API: KRPG.nightRoute = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.nightroute.v1"  끄기 ?nightroute=0, 시험 ?nightrouteany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]nightroute=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.nightroute.v1", ANY = /[?&]nightrouteany=1\b/.test(location.search), PLACE = "gwanpyeong-jeonmin";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["밤 열 시 반, 관평 공단 정류장. 작업복 차림 스무 명이 버스를 기다린다. 정류장 기둥에 새 공고문: '다음 달부터 이 노선 막차 밤 9시.' 마흔일곱 태수가 공고문을 두 번 읽는다. \"야간 조는 열 시에 끝나는데. 우리 보고 걸어가라는 거야?\"", "Ten-thirty p.m., a bus stop in the Gwanpyeong industrial park. Twenty people in work clothes wait for the bus. A new notice on the pole: 'Starting next month, last bus on this route: 9 p.m.' Forty-seven-year-old Taesu reads it twice. \"The night shift ends at ten. Are we supposed to walk?\""],
      [[["태수 옆에 서서 집이 어디고 걸으면 얼마나 걸리는지 묻는다", "Stand beside Taesu and ask where they live and how long the walk would be"], 1, ["\"송강동. 걸으면 한 시간 반. 택시는 만 이천 원. 하루 일당이 얼만데.\" 태수가 정류장 사람들을 둘러본다. \"여기 다 비슷해. 저기 저 학생도.\" 편의점 조끼를 입은 고등학생 보민이 꾸벅 인사한다.", "\"Songgang-dong. An hour and a half on foot. A taxi's twelve thousand won, and you know what a day's wage is.\" Taesu looks around the stop. \"Everyone here's about the same. That student, too.\" Bomin, a high schooler in a convenience-store vest, gives a small bow."]],
       [["버스가 올 때까지 정류장 사람 수를 세어 본다", "Count the people at the stop until the bus comes"], 1, ["스물셋. 버스가 오자 다 탄다. 좌석이 모자라 몇은 선다. 보민이 휴대폰 메모장에 적는다. \"10시 38분, 23명.\" 고개를 든다. \"이렇게 많은데 왜 없애요?\"", "Twenty-three. When the bus arrives, they all get on. Not enough seats, so some stand. Bomin types into a phone note: \"10:38, 23 people.\" They look up. \"With this many, why cut it?\""]],
       [["택시를 같이 타면 되지 않냐고 한다", "Suggest they could just share taxis"], 0, ["태수가 쓴웃음을 짓는다. \"넷이 나눠도 한 달이면 일당 사흘 치야.\" 버스가 오고, 다들 말없이 탄다.", "Taesu gives a bitter smile. \"Split four ways, that's still three days' pay a month.\" The bus arrives, and everyone boards in silence."]]]],
    [["태수가 버스 회사에 전화를 건다. 돌아온 말: \"밤 시간 승객이 적어서 효율이 안 나옵니다.\" 태수가 전화를 끊는다. \"적긴 뭐가 적어. 매일 스물이 넘는데.\"", "Taesu calls the bus company. The answer: \"Ridership at night is too low to justify it.\" Taesu hangs up. \"Low? There's over twenty every night.\""],
      [[["보민과 두 주 동안 밤마다 정류장 승객 수를 세어 표로 만든다", "Count riders at the stop every night for two weeks with Bomin and make a chart"], 1, ["보민이 알바 끝나고 정류장에 들른다. 태수가 공장에서 나오며 이어 센다. 열나흘, 하루도 빠짐없이. 평균 스물하나, 가장 적은 날 열일곱. 보민이 표 맨 아래에 쓴다. '밤 9시 막차 승객 평균: 여섯.'", "Bomin stops by after their shift. Taesu picks up the count on the way out of the factory. Fourteen nights, not one missed. Average twenty-one, lowest night seventeen. At the bottom of the chart, Bomin writes: 'Average riders on the 9 p.m. bus: six.'"]],
       ["friend", 1, ["친구가 학교 교통 동아리를 데려온다. 대학생들이 시에 공개된 교통카드 승하차 자료를 내려받아 정리한다. \"이 정류장, 밤 10시대 승차가 9시대의 세 배예요. 시간표가 거꾸로 짜였어요.\" 태수가 그래프를 보고 손뼉을 친다.", "Your friend brings the campus transportation club. The students download the city's public transit-card boarding data and crunch it. \"Boardings at this stop in the 10 p.m. hour are triple the 9 p.m. hour. The schedule's backwards.\" Taesu looks at the graph and claps."]],
       [["버스 회사 앞에서 피켓 시위를 하자고 한다", "Suggest picketing outside the bus company"], 0, ["공장 동료들이 고개를 젓는다. \"밤에 일하고 낮에 시위할 시간이 어딨어.\" 아무도 나오지 않는다.", "The coworkers shake their heads. \"Work nights and protest days? When?\" Nobody shows up."]]]],
    [["시청 교통과 담당자가 표를 받아 본다. 고개를 끄덕이면서도 난처해한다. \"숫자는 맞아요. 근데 정규 노선 하나를 밤에 더 돌리려면 기사님이 한 명 더 필요해요. 예산이 안 돼요.\"", "The city transportation officer looks over the chart, nodding but uneasy. \"The numbers are right. But running a regular route later means one more driver. There's no budget.\""],
      [[["정해진 노선 대신 예약한 곳에 서는 '부르면 오는 버스'를 시범으로 해 보자고 한다", "Propose a pilot 'on-call bus' that stops wherever riders book, instead of a fixed route"], 1, ["담당자 눈이 커진다. \"소형 승합차면 기사님 한 분으로 공단 정류장 여러 곳을 돌 수 있겠네요. 다른 동네 시범 사업 예산이 남아 있어요.\" 서류에 '관평 공단 야간 시범'이 적힌다.", "The officer's eyes widen. \"With a small van, one driver could cover several industrial-park stops. There's leftover pilot budget from another district.\" 'Gwanpyeong industrial park night pilot' goes on the form."]],
       [["공단 공장들이 야간 조 퇴근 시간을 열 시 정각으로 맞추게 설득해 한 번만 돌게 한다", "Persuade the industrial-park factories to align night-shift end times to exactly ten so the bus only needs one run"], 1, ["공장 다섯 곳에 편지를 돌린다. 세 곳이 퇴근 시간을 9시 55분으로 맞춘다. 담당자가 다시 계산한다. \"한 번만 돌면 기사님 추가 없이 막차를 한 시간 늦출 수 있어요.\"", "Letters go out to five factories. Three align their shift end to 9:55. The officer runs the numbers again. \"With just one run, we can push the last bus back an hour without an extra driver.\""]],
       [["시장 앞으로 민원을 수백 통 보내자고 한다", "Suggest flooding the mayor's office with hundreds of complaints"], 0, ["민원은 교통과로 되돌아온다. 담당자가 한숨을 쉰다. \"이러면 저도 윗선에 할 말이 없어져요.\"", "The complaints get bounced back to the transportation department. The officer sighs. \"This just leaves me nothing to say to my bosses.\""]]]],
    [["시범 운행 첫 주. 승합차가 공단을 돈다. 그런데 예약을 휴대폰 앱으로만 받는다. 태수 동료 몇은 앱 설치부터 막힌다. 쉰여덟 동료가 휴대폰을 들고 한숨을 쉰다. \"비밀번호가 뭐 이렇게 많아.\"", "First week of the pilot. A van loops through the industrial park. But bookings are app-only. Several of Taesu's coworkers get stuck just installing it. A fifty-eight-year-old coworker sighs at their phone. \"Why so many passwords?\""],
      [[["시청에 정류장 예약 버튼과 전화 예약을 함께 넣어 달라고 한다", "Ask the city to add a booking button at the stop and phone booking too"], 1, ["열흘 뒤, 정류장 기둥에 노란 버튼 하나. 누르면 '예약됐습니다' 하고 불이 켜진다. 쉰여덟 동료가 버튼을 꾹 누른다. 불이 들어온다. \"이거면 되지.\"", "Ten days later, a yellow button appears on the stop pole. Press it and a light comes on: 'Booked.' The fifty-eight-year-old coworker presses it hard. The light comes on. \"Now this, I can do.\""]],
       [["보민이 공장 휴게실에서 앱 설치를 도와주는 '앱 교실'을 열게 한다", "Have Bomin run an 'app class' in the factory break room to help people install it"], 1, ["점심시간, 보민이 공장 휴게실에 앉는다. 휴대폰이 줄을 선다. 하나씩 설치, 로그인, 예약 연습. 쉰여덟 동료가 첫 예약을 하고 보민 등을 두드린다. \"우리 손주보다 낫네.\"", "At lunchtime, Bomin sits in the factory break room. Phones line up. One by one: install, log in, practice booking. The fifty-eight-year-old coworker makes their first booking and pats Bomin on the back. \"Better than my own grandkid.\""]],
       [["앱 못 쓰는 사람은 어쩔 수 없다고 한다", "Say there's nothing to be done for people who can't use the app"], 0, ["첫 주 예약자가 열 명에 그친다. 시청에서 이용률이 낮다는 보고서가 올라간다.", "Only ten people book in the first week. A low-usage report goes up the chain at city hall."]]]],
    [["시범 한 달째 마지막 밤. 시청 담당자가 정류장에 직접 나왔다. 밤 열 시 반, 승합차 두 대가 줄줄이 선다. 태수, 동료들, 보민이 탄다. 담당자가 휴대폰을 보며 고개를 끄덕인다. \"한 달 평균 스물넷. 정식 운행으로 올리겠습니다.\"", "The last night of the one-month pilot. The city officer has come to the stop in person. At ten-thirty, two vans pull up one after the other. Taesu, the coworkers, and Bomin climb in. The officer checks their phone and nods. \"Monthly average, twenty-four. We're making it permanent.\""],
      [[["태수와 동료들이 승합차 기사님께 감사 쪽지를 모아 드리자고 한다", "Suggest Taesu and the coworkers collect thank-you notes for the van driver"], 1, ["쪽지 스물넷이 기사님 손에 쥐어진다. '덕분에 아이 재우기 전에 들어가요.' '택시비로 운동화 샀어요.' 기사님이 쪽지를 계기판 위에 꽂는다. \"내일도 열 시 반이요.\"", "Twenty-four notes land in the driver's hands. 'Thanks to you, I get home before my kid's bedtime.' 'Bought sneakers with the taxi money.' The driver tucks them above the dashboard. \"See you at ten-thirty tomorrow.\""]],
       [["보민에게 승객 세기 표를 액자로 만들어 정류장 옆 공장 게시판에 걸자고 한다", "Suggest framing Bomin's rider-count chart and hanging it on the factory board by the stop"], 1, ["열나흘 치 숫자가 액자에 담긴다. 맨 아래 보민 글씨. '세어 보면 보여요.' 다음 날 다른 공단 정류장 사람들이 사진을 찍어 간다. \"우리도 세 봐야겠다.\"", "Fourteen nights of numbers go into a frame, Bomin's handwriting at the bottom: 'Count, and it shows.' The next day, people from another industrial-park stop come to photograph it. \"We should start counting too.\""]],
       [["정식 운행이 정해졌으니 먼저 간다", "Head off now that it's been made permanent"], 0, ["정류장을 떠나는데 뒤에서 승합차 문 닫히는 소리와 웃음이 들린다. 그날 밤 무슨 이야기를 나눴는지는 모른다.", "As you leave the stop, you hear the van door slide shut and laughter. You never find out what they talked about that night."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.bus_tally) K.bag.ITEMS.bus_tally = { ic: "🚏", n: ["승객 세기 쪽지", "A rider-count slip"], price: 0, buff: 10, d: ["관평 공단 정류장에서 보민이 열나흘 동안 적은 승객 세기 쪽지 사본. 들고 있으면 10분 동안 XP +10%.", "A copy of Bomin's fourteen-night rider count from the Gwanpyeong industrial park stop. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("nig:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("nightroute:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🚏 밤 관평 공단 정류장, 작업복 차림 사람들이 새 공고문 앞에 모여 있다.", "🚏 At a Gwanpyeong industrial park bus stop at night, people in work clothes gather around a new notice."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "nightroute"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("bus_tally", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("밤 열 시 반 정류장", "The 10:30 p.m. bus stop"));
      if (good) K.life?.add?.("social", 8);
      K.emit("nightRoute", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🚏", color: "#fdba74", t: L("밤 열 시 반 정류장", "The 10:30 p.m. bus stop"), m: L(`${S.step + 1}/${N}장, 관평 공단 정류장`, `Chapter ${S.step + 1}/${N}, Gwanpyeong industrial park bus stop`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "nightroute"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🚏 밤 열 시 반 정류장", "🚏 The 10:30 p.m. bus stop"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("관평 공단 정류장 기둥에 노란 예약 버튼이 달려 있다. 옆 공장 게시판엔 열나흘 치 승객 수 액자. \"세어 보면 보여요.\"", "A yellow booking button is mounted on the Gwanpyeong industrial park stop pole. On the factory board next to it hangs a framed fourteen-night rider count: \"Count, and it shows.\""))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 관평, 전민에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Gwanpyeong or Jeonmin and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orni:" + S.step + a) - mix("orni:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "nightroute-done";
            p.append(el("p", null, res.gift ? L("보민이 메모장 한 장을 뜯어 준다. \"처음 센 날 거예요. 23명.\"", "Bomin tears out a page from their notepad for you. \"From the first night we counted. Twenty-three.\"") : L("태수가 승합차 창문으로 손을 흔든다. \"열 시 반에 또 봐!\"", "Taesu waves from the van window. \"See you at ten-thirty!\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.nightRoute = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
