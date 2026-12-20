/* campus-streetmag.js: 📕 동광장 빨간 조끼. 대전역 동광장에서 빨간 조끼를 입고 거리 잡지를 파는 판매원 문석 어르신(예순둘)과 판매원을 돕는 단체 활동가 가윤(스물아홉, 모두 지어낸 인물, 잡지도 지어낸 것)을 만나, 임대주택 보증금 백만 원을 모으는 한 겨울을 함께하는 시내 이야기 다섯 장.
   - 버스로 대전역, 중앙시장(station-market)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 첫 한 권, 2장 쉰 목, 3장 한파, 4장 사라진 묶음, 5장 열쇠. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 street_mag(동광장 거리 잡지, 버프).
   이벤트 streetMag {step, good, done, warm}
   API: KRPG.streetMag = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.streetmag.v1"  끄기 ?streetmag=0, 시험 ?streetmagany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]streetmag=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.streetmag.v1", ANY = /[?&]streetmagany=1\b/.test(location.search), PLACE = "station-market";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["대전역 동광장, 출근길 인파. 빨간 조끼를 입은 문석 어르신이 잡지 한 권을 가슴 앞에 든다. '이번 호, 오천 원.' 사람들이 한 걸음씩 비켜 간다. 조끼 등에 번호와 '판매원'이라는 글씨. 어르신이 당신과 눈이 마주치자 고개를 살짝 숙인다.", "Daejeon Station's east plaza, the morning commute. Munseok, wearing a red vest, holds a magazine to their chest: \"This issue, 5,000 won.\" People step around. On the back of the vest, a number and the word \"VENDOR.\" When your eyes meet, Munseok gives a small nod."],
      [[["한 권을 사고, 이번 호에 뭐가 실렸는지 여쭌다", "Buy a copy and ask what's in this issue"], 1, ["어르신 얼굴이 밝아진다. \"표지는 대전 시내버스 기사 인터뷰. 십이 쪽에 판매원 수기도 있어. 그거 내가 썼어.\" 오천 원 가운데 절반이 어르신 몫이라고 한다. \"구걸이 아니라 장사야. 그게 좋아.\"", "Munseok's face lights up. \"Cover story's an interview with a Daejeon city bus driver. Page twelve has a vendor's essay. I wrote it.\" Half of the 5,000 won goes to the vendor, Munseok explains. \"It's a business, not begging. That's what I like.\""]],
       [["옆에 있던 활동가 가윤에게 판매원 일이 어떻게 돌아가는지 묻는다", "Ask Gayun, the outreach worker nearby, how vendor work operates"], 1, ["가윤이 설명한다. \"판매원은 잡지를 반값에 사서 정가에 팔아요. 조끼 입고 정해진 자리에서만. 모은 돈으로 임대주택 보증금을 마련하는 게 목표예요.\" 문석 어르신이 수첩을 보여 준다. '보증금 백만 원 중 사십만 원.'", "Gayun explains. \"Vendors buy the magazine at half price and sell it at full. Vest on, at their assigned spot only. The goal is saving up for a rental housing deposit.\" Munseok shows a notebook: \"Deposit: 400,000 of 1,000,000 won.\""]],
       [["잡지는 됐다며 천 원만 건넨다", "Say you don't need the magazine and hand over a thousand won"], 0, ["어르신이 손을 내젓는다. \"그건 못 받아. 잡지를 가져가.\" 당신이 머뭇대는 사이 사람들 물결에 밀려 광장을 지나친다.", "Munseok waves it off. \"Can't take that. Take a magazine.\" While you hesitate, the crowd sweeps you across the plaza."]]]],
    [["두 주 뒤, 문석 어르신 목소리가 쉬었다. 아침마다 '이번 호 나왔습니다' 외치느라. 하루 판매 넷. 어르신이 목캔디를 깨문다. \"소리 질러 봐야 다들 이어폰 끼고 있어.\"", "Two weeks later, Munseok's voice is hoarse from calling out \"New issue's out!\" every morning. Four sales a day. Munseok crunches a throat lozenge. \"No point shouting. Everyone's got earbuds in.\""],
      [[["이번 호 표지 인물과 기사 제목을 큰 글씨 판으로 만들어 세워 둔다", "Make a big-letter board with this issue's cover story and headlines and stand it up"], 1, ["골판지에 굵은 펜으로 쓴다. '이번 호: 501번 버스 기사님의 새벽 다섯 시.' '판매원 수기: 문석, 역 광장의 세 번째 겨울.' 지나가던 직장인이 판 앞에 멈춘다. \"501번이면 내가 타는 버스인데.\" 그날 판매 열하나.", "Thick marker on cardboard: \"This issue: 5 a.m. with the driver of bus 501.\" \"Vendor essay: Munseok's third winter on the station plaza.\" An office worker stops at the board. \"501? That's my bus.\" Eleven sales that day."]],
       [["날마다 같은 시간, 같은 자리에 서서 출근길 얼굴을 익히자고 한다", "Suggest standing at the same spot at the same time every day to learn the commuters' faces"], 1, ["어르신이 수첩에 출근객을 적는다. '파란 목도리, 7시 40분.' '자전거 헬멧, 8시 5분.' 일주일 뒤 파란 목도리가 먼저 다가온다. \"이번 호 나왔어요?\" 어르신이 쉰 목으로 웃는다. \"단골이 생겼네.\"", "Munseok jots commuters in the notebook. \"Blue scarf, 7:40.\" \"Bike helmet, 8:05.\" A week later, Blue Scarf walks up first. \"Is the new issue out?\" Munseok laughs, voice still rough. \"Got myself a regular.\""]],
       [["지나가는 사람 팔을 붙잡고 권해 보라고 한다", "Tell Munseok to grab passersby by the arm and pitch them"], 0, ["가윤이 급히 막는다. \"그건 판매원 규칙 위반이에요. 자리 잃어요.\" 어르신이 내밀던 손을 거둔다.", "Gayun quickly stops it. \"That breaks the vendor rules. Munseok could lose the spot.\" Munseok pulls back the outstretched hand."]]]],
    [["일월, 영하 십 도. 광장 바람이 칼 같다. 오전 내내 판매 0. 문석 어르신이 잡지 묶음을 비닐로 싸며 말한다. \"이런 날은 아무도 안 멈춰. 오늘은 공쳤어.\" 수첩의 보증금 줄은 칠십만 원에서 멈춰 있다.", "January, minus ten. The plaza wind cuts like a knife. Zero sales all morning. Munseok wraps the magazine bundle in plastic. \"Nobody stops on days like this. Today's a bust.\" The deposit line in the notebook has stalled at 700,000 won."],
      [[["역 고객센터에 가서 한파 날만 대합실 출구 안쪽에 설 수 있는지 함께 묻는다", "Go with Munseok to the station's customer center and ask about standing just inside the concourse exit on cold-wave days"], 1, ["역 직원이 판매원 증을 확인하고 고개를 끄덕인다. \"한파 특보 날은 출구 안쪽 기둥 옆까지 괜찮아요.\" 바람이 끊긴 자리에서 어르신 손이 풀린다. 오후에 판매 여덟.", "A station staffer checks the vendor ID and nods. \"On cold-wave alert days, you can stand up to the pillar just inside the exit.\" Out of the wind, Munseok's hands loosen up. Eight sales in the afternoon."]],
       ["friend", 1, ["친구가 학교 학생회에 '이번 호 단체 구독'을 올린다. 동아리 방 열두 곳이 한 권씩. 친구가 동광장까지 버스를 타고 와서 열두 권을 산다. 어르신이 영수증 대신 잡지마다 '고맙습니다, 문석' 도장을 찍는다.", "Your friend posts a \"group subscription to this issue\" in the student council board. Twelve club rooms each take a copy. Your friend rides the bus to the east plaza and buys twelve. Instead of a receipt, Munseok stamps each one \"Thank you, Munseok.\""]],
       [["이 일로는 안 되겠다고, 그만두시라고 한다", "Say this work isn't going to cut it and Munseok should quit"], 0, ["어르신이 조끼 지퍼를 끝까지 올린다. \"그럼 내가 뭘 해.\" 바람 속에서 잡지를 다시 가슴 앞에 든다. 대화는 거기서 끝난다.", "Munseok zips the vest all the way up. \"Then what would I do?\" Back in the wind, the magazine goes up to their chest again. The conversation ends there."]]]],
    [["이월 아침, 가윤 전화. \"어르신 잡지 묶음 서른 권이 밤사이 사라졌어요. 판매원 보관함 자물쇠가 부서졌대요.\" 서른 권이면 칠만 오천 원. 문석 어르신이 광장 벤치에 빈손으로 앉아 있다. \"보증금 날짜가 다음 달인데.\"", "A February morning, Gayun calls. \"Thirty of Munseok's magazines disappeared overnight. The vendor locker was broken.\" Thirty copies is 75,000 won. Munseok sits empty-handed on a plaza bench. \"The deposit's due next month.\""],
      [[["가윤과 분실 신고를 하고, 다른 판매원들에게 오늘 몫을 몇 권씩 나눠 줄 수 있는지 묻는다", "File a report with Gayun, and ask the other vendors if they can each spare a few copies for today"], 1, ["둔산 판매원이 다섯 권, 유성 판매원이 넷, 서대전 판매원이 여섯. 오후에 빨간 조끼 셋이 동광장에 모인다. \"우리도 다 한 번씩 당했어.\" 문석 어르신이 잡지 열다섯 권을 품에 안는다.", "The Dunsan vendor sends five, the Yuseong vendor four, the Seodaejeon vendor six. In the afternoon, three red vests gather on the east plaza. \"It's happened to all of us at least once.\" Munseok hugs the fifteen magazines."]],
       [["중앙시장 단골 상인들에게 사정을 말하고 가게 안 보관 자리를 부탁한다", "Tell the regular vendors at Jungang Market what happened and ask to store the bundle inside a shop"], 1, ["떡집 사장님이 카운터 아래 칸을 비운다. \"우리 가게 문은 새벽 다섯 시에 열어. 아침마다 가져가.\" 반찬가게 사장님은 그 자리에서 잡지 세 권을 산다. \"이번 호 버스 기사 얘기, 우리 애 아빠 노선이야.\"", "The rice cake shop owner clears a shelf under the counter. \"We open at 5 a.m. Pick it up every morning.\" The side-dish shop owner buys three copies on the spot. \"That bus driver story this issue? That's my kid's dad's route.\""]],
       [["운이 없었다고, 어쩔 수 없다고 한다", "Say it's bad luck and nothing can be done"], 0, ["어르신이 고개를 끄덕이고 일어선다. 그날 광장엔 빨간 조끼가 보이지 않는다. 수첩의 보증금 줄이 한 칸 뒤로 밀린다.", "Munseok nods and stands up. No red vest on the plaza that day. The deposit line in the notebook slips back one box."]]]],
    [["삼월 첫 주. 문석 어르신 수첩 맨 아래 줄. '보증금 백만 원, 다 모음.' 가윤이 열쇠 하나를 건넨다. 대전역에서 버스로 열다섯 정거장, 작은 임대주택. 어르신이 열쇠를 한참 쥐고 있다. \"광장 세 번째 겨울에 이걸 받네.\"", "First week of March. The last line in Munseok's notebook: \"Deposit 1,000,000 won, done.\" Gayun hands over a key. Fifteen bus stops from Daejeon Station, a small rental unit. Munseok holds the key a long time. \"Got this on my third winter on the plaza.\""],
      [[["단골들과 판매원 동료들을 새집 집들이에 초대하자고 한다", "Suggest inviting the regulars and fellow vendors to a housewarming at the new place"], 1, ["좁은 방에 열넷. 파란 목도리, 자전거 헬멧, 떡집 사장님, 빨간 조끼 셋. 어르신이 컵라면 대신 처음으로 냄비에 라면을 끓인다. \"내 부엌에서 끓이는 거 몇 년 만이야.\" 벽에 이번 호 표지가 붙어 있다.", "Fourteen people in a small room: Blue Scarf, Bike Helmet, the rice cake shop owner, three red vests. Instead of cup noodles, Munseok cooks ramyeon in a pot for the first time in years. \"Been ages since I cooked in my own kitchen.\" This issue's cover is taped to the wall."]],
       [["어르신이 동광장 자리를 새 판매원에게 넘겨줄 때 첫날 옆에 서서 가르쳐 주자고 한다", "Suggest that when Munseok hands the east plaza spot to a new vendor, Munseok stands beside them on day one to teach"], 1, ["새 판매원이 빨간 조끼를 처음 입고 굳어 있다. 문석 어르신이 옆에 서서 귀띔한다. \"파란 목도리는 7시 40분. 큰 글씨 판은 이렇게 세워.\" 첫 손님이 잡지를 산다. 어르신이 새 판매원 어깨를 두드린다. \"봐, 장사야.\"", "The new vendor stands stiff in the red vest for the first time. Munseok stands beside them, whispering tips. \"Blue Scarf comes at 7:40. Set the big-letter board up like this.\" The first customer buys a copy. Munseok pats the new vendor's shoulder. \"See? It's business.\""]],
       [["축하 문자만 보낸다", "Just send a congratulations text"], 0, ["답장이 온다. '고마워.' 다음 날 동광장엔 낯선 빨간 조끼 하나가 서 있다. 사람들이 또 한 걸음씩 비켜 간다.", "A reply comes: \"Thanks.\" The next day, an unfamiliar red vest stands on the east plaza. People step around again."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.street_mag) K.bag.ITEMS.street_mag = { ic: "📕", n: ["동광장 거리 잡지", "An east plaza street magazine"], price: 0, buff: 10, d: ["대전역 동광장에서 문석 어르신에게 산 거리 잡지. 판매원 수기 쪽 모서리가 접혀 있다. 들고 있으면 10분 동안 XP +10%.", "A street magazine bought from Munseok on Daejeon Station's east plaza, the vendor essay page dog-eared. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("str:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("streetmag:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("📕 대전역 동광장에 빨간 조끼를 입은 판매원이 잡지를 들고 서 있다.", "📕 A vendor in a red vest stands holding a magazine on Daejeon Station's east plaza."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "streetmag"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("street_mag", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("동광장 빨간 조끼", "The red vest on the east plaza"));
      if (good) K.life?.add?.("social", 8);
      K.emit("streetMag", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "📕", color: "#fca5a5", t: L("동광장 빨간 조끼", "The red vest on the east plaza"), m: L(`${S.step + 1}/${N}장, 대전역 동광장`, `Chapter ${S.step + 1}/${N}, Daejeon Station east plaza`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "streetmag"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("📕 동광장 빨간 조끼", "📕 The red vest on the east plaza"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("대전역 동광장 큰 글씨 판 옆에서 새 빨간 조끼가 이번 호를 든다.", "Beside the big-letter board on the east plaza, a new red vest holds up this issue."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 대전역, 중앙시장에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Daejeon Station or Jungang Market and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orst:" + S.step + a) - mix("orst:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "streetmag-done";
            p.append(el("p", null, res.gift ? L("문석 어르신이 잡지 한 권에 도장을 찍어 건넨다. \"이건 공짜야. 장사는 장사고, 이건 고마운 거.\"", "Munseok stamps a copy and hands it over. \"This one's free. Business is business, but this is thanks.\"") : L("문석 어르신이 열쇠를 흔든다. \"놀러 와. 라면은 냄비로 끓여 줄게.\"", "Munseok jingles the key. \"Come visit. I'll make ramyeon in a real pot.\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.streetMag = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
