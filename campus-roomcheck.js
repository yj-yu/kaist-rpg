/* campus-roomcheck.js: 🍀 운 말고 확인. 유성 궁동 원룸촌에서 새내기 도연이 시세보다 한참 싼 전세 원룸을 오늘 안에 계약하라는 말에 흔들리자, 궁동에서 사십 년 중개를 한 복희 할머니, 구청 주거 상담 창구 정후 상담사(모두 지어낸 인물)와 주인공이 계약 전에 무엇을 확인해야 하는지 하나씩 짚는 시내 이야기 다섯 장.
   - 버스로 유성 도심(yuseong-center)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 너무 싼 방, 2장 등기부, 3장 계약서 빈칸, 4장 이삿날, 5장 다음 새내기. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 lease_list(방 계약 확인 카드, 버프).
   이벤트 roomCheck {step, good, done, warm}
   API: KRPG.roomCheck = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.roomcheck.v1"  끄기 ?roomcheck=0, 시험 ?roomcheckany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]roomcheck=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.roomcheck.v1", ANY = /[?&]roomcheckany=1\b/.test(location.search), PLACE = "yuseong-center";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["이월, 유성 궁동 원룸촌 골목. 새내기 도연이 휴대폰 화면을 내민다. 전세 원룸, 근처 시세보다 한참 싸다. \"집주인이 해외에 있어서 급하게 내놓는 거래요. 오늘 안에 가계약금 보내면 잡아 준대요.\" 도연 손가락이 송금 버튼 위에 멈춰 있다.", "February, an alley of studio flats in Gungdong, Yuseong. Freshman Doyeon holds out a phone: a jeonse studio, far below the going rate nearby. \"The owner's overseas so they're letting it go fast. If I send a holding deposit today, they'll save it for me.\" Doyeon's finger hovers over the transfer button."],
      [[["송금은 하루 미루고, 근처 오래된 부동산에 들러 이 동네 시세부터 물어보자고 한다", "Suggest holding off on the transfer a day and asking an old local agency about prices first"], 1, ["궁동 골목 끝, 간판이 바랜 부동산. 복희 할머니가 돋보기를 쓰고 화면을 본다. \"이 건물 이 크기면 이 값 못 나와. 싸면 이유가 있어.\" 도연이 휴대폰을 주머니에 넣는다. \"그럼 뭘 봐야 해요?\" 할머니가 종이 한 장을 꺼낸다.", "At the end of the Gungdong alley, an agency with a faded sign. Grandma Bokhui puts on reading glasses and looks at the screen. \"A unit this size in this building doesn't go for this. Cheap means there's a reason.\" Doyeon pockets the phone. \"Then what should I check?\" Grandma pulls out a sheet of paper."]],
       [["구청 주거 상담 창구에 전화해 계약 전에 확인할 것을 물어보자고 한다", "Suggest calling the district housing counseling desk to ask what to check before signing"], 1, ["정후 상담사가 차분히 말한다. \"송금 전에 세 가지만요. 등기부등본, 집주인 신분, 그리고 '오늘 안에'라는 말.\" 잠깐 쉬고 덧붙인다. \"급하게 하라는 말이 제일 위험해요.\" 도연이 메모장에 받아 적는다.", "Counselor Jeonghu says calmly, \"Three things before you send money: the property register, the owner's identity, and the phrase 'today only.'\" A pause. \"Being told to hurry is the most dangerous part.\" Doyeon writes it in a notes app."]],
       [["이런 방은 금방 나가니 일단 잡고 보자고 한다", "Say rooms like this go fast, so lock it in first"], 0, ["도연이 가계약금을 보낸다. 다음 날, 보여 준다던 사람이 연락이 안 된다. 같은 사진의 방이 다른 값으로 또 올라와 있다. 도연이 골목에 서서 화면만 본다.", "Doyeon sends the holding deposit. The next day, the person who was going to show the room stops answering. The same photos appear in a new listing at a different price. Doyeon stands in the alley staring at the screen."]]]],
    [["복희 할머니 부동산 안쪽 탁자. 할머니가 컴퓨터로 등기부등본을 떼어 출력한다. 글자가 빽빽하다. 갑구, 을구. 도연이 눈을 깜박인다. \"이게 뭐예요? 하나도 모르겠어요.\"", "The back table at Grandma Bokhui's agency. Grandma prints out the property register. Dense text, two sections. Doyeon blinks. \"What is this? I don't understand any of it.\""],
      [[["할머니께 갑구에서 진짜 주인 이름을, 을구에서 빚이 얼마나 걸려 있는지를 보는 법을 배워 같이 짚는다", "Learn from Grandma how to find the real owner's name in the first section and how much debt is secured in the second, and go through it together"], 1, ["할머니 손가락이 갑구를 짚는다. 소유자 이름이 광고 속 '집주인'과 다르다. 을구엔 근저당이 크게 잡혀 있다. 할머니가 계산기를 두드린다. \"빚하고 네 전세금 합치면 집값을 넘어. 이 집 넘어가면 네 돈은 뒤로 밀려.\" 도연이 의자에 등을 기댄다.", "Grandma's finger lands on the first section: the owner's name doesn't match the 'owner' in the listing. The second section shows a large mortgage. Grandma taps a calculator. \"The debt plus your deposit is more than the place is worth. If this goes to auction, your money's at the back of the line.\" Doyeon sinks back in the chair."]],
       [["정후 상담사에게 등기부 사진을 보내 상담 창구에서 같이 봐 달라고 한다", "Send a photo of the register to Counselor Jeonghu and ask them to review it too"], 1, ["정후 상담사가 답장한다. '광고에 나온 사람이 소유자가 아니면 위임장과 소유자 연락이 꼭 있어야 해요. 근저당도 너무 커요. 이 방은 권하지 않아요.' 도연이 할머니에게 답장을 보여 준다. 할머니가 고개를 끄덕인다. \"상담사 말이 맞아.\"", "Counselor Jeonghu replies: \"If the person in the ad isn't the registered owner, you need a power of attorney and direct contact with the owner. And the mortgage is too large. I wouldn't recommend this one.\" Doyeon shows Grandma the reply. Grandma nods. \"They're right.\""]],
       [["등기부는 원래 다 복잡하니 넘어가자고 한다", "Say registers are always complicated, so skip it"], 0, ["할머니가 종이를 접는다. \"그럼 나는 이 계약 못 도와줘.\" 도연이 문을 나선다. 휴대폰엔 '오늘 저녁까지만 기다려요' 문자가 와 있다.", "Grandma folds the paper. \"Then I can't help with this contract.\" Doyeon heads out. A text waits on the phone: \"I'll only wait until tonight.\""]]]],
    [["삼 주 뒤. 복희 할머니가 찾아 준 방. 값은 시세대로, 등기부도 깨끗하고, 집주인이 직접 나왔다. 계약서를 펼친다. 맨 아래 '특약' 칸이 비어 있다. 집주인이 말한다. \"거긴 그냥 비워 둬요. 다들 그래.\"", "Three weeks later, a room Grandma Bokhui found: market rate, a clean register, and the owner came in person. The contract is spread out. The \"special terms\" box at the bottom is empty. The owner says, \"Just leave that blank. Everyone does.\""],
      [[["특약 칸에 '잔금 날까지 새 근저당을 잡지 않는다'와 '보증금은 집주인 명의 계좌로만'을 넣자고 차분히 부탁한다", "Calmly ask to add \"No new mortgage until the final payment date\" and \"Deposit only to an account in the owner's name\" to the special terms"], 1, ["집주인이 잠깐 머뭇거리다 펜을 든다. \"요즘 학생들 꼼꼼하네.\" 복희 할머니가 옆에서 한 줄을 더 불러 준다. '수리 필요한 곳 사진은 계약서에 붙임.' 도연이 휴대폰으로 찍어 둔 곰팡이 자리 사진을 출력해 붙인다.", "The owner hesitates, then picks up the pen. \"Students are thorough these days.\" Grandma Bokhui dictates one more line: \"Photos of areas needing repair are attached to this contract.\" Doyeon prints the photos of mold spots they took and attaches them."]],
       ["friend", 1, ["친구가 지난해 궁동에서 방을 구한 선배를 데려온다. 선배가 계약서를 한 줄씩 읽으며 자기가 놓쳤던 것을 말한다. \"나는 관리비에 뭐가 들어가는지 안 적어서 겨울에 놀랐어.\" 특약 칸에 '관리비 포함 항목: 수도, 인터넷'이 들어간다. 도연이 선배에게 고개를 꾸벅한다.", "Your friend brings a senior who rented in Gungdong last year. The senior reads the contract line by line, pointing out what they'd missed. \"I didn't write down what the maintenance fee covers and got a shock in winter.\" The special terms gain: \"Maintenance fee includes: water, internet.\" Doyeon bows to the senior."]],
       [["집주인이 좋은 분 같으니 특약은 비워 두자고 한다", "Say the owner seems nice, so leave the special terms empty"], 0, ["계약서가 빈칸 그대로 도장을 받는다. 두 달 뒤 겨울, 관리비 고지서에 난방비가 따로 붙어 나온다. 도연이 계약서를 다시 펼친다. 아무것도 적혀 있지 않다.", "The contract gets stamped with the blank as is. Two months later, in winter, the maintenance bill adds a separate heating charge. Doyeon opens the contract again. Nothing's written there."]]]],
    [["이삿날 아침. 작은 트럭 한 대, 상자 열하나. 도연이 짐을 나르다 땀을 닦는다. \"이제 끝난 거죠?\" 복희 할머니가 전화를 걸어온다. \"아직이야. 오늘 해야 할 게 남았어.\"", "Moving day morning: one small truck, eleven boxes. Doyeon wipes sweat while hauling. \"That's it now, right?\" Grandma Bokhui calls. \"Not yet. There's something you have to do today.\""],
      [[["짐 정리는 미루고, 오늘 안에 주민센터에 가서 전입신고와 확정일자를 같이 받자고 한다", "Put off unpacking and go to the community center today for the move-in registration and the fixed date stamp"], 1, ["유성 주민센터 창구. 도연이 계약서 원본을 내민다. 전입신고서에 새 주소를 쓰고, 계약서에 확정일자 도장이 찍힌다. 창구 직원이 말한다. \"이 두 개가 오늘 날짜로 있어야 보증금이 지켜져요.\" 도연이 도장 찍힌 날짜를 사진으로 찍는다.", "The Yuseong community center counter. Doyeon hands over the original contract, writes the new address on the move-in form, and the contract gets its fixed-date stamp. The clerk says, \"Having both dated today is what protects your deposit.\" Doyeon photographs the stamped date."]],
       [["정후 상담사에게 이삿날 할 일 목록을 받아 하나씩 지운다", "Get a moving-day checklist from Counselor Jeonghu and tick items off one by one"], 1, ["목록이 온다. '잔금 전에 등기부 한 번 더. 전입신고, 확정일자. 계량기 숫자 사진.' 도연이 잔금 보내기 전 휴대폰으로 등기부를 다시 뗀다. 새로 바뀐 건 없다. 계량기 사진 셋을 찍고, 주민센터로 간다. 줄이 하나씩 지워진다.", "The list arrives: \"Check the register once more before the final payment. Move-in registration, fixed date. Photos of the meter readings.\" Before sending the balance, Doyeon pulls the register again on the phone. Nothing new. Three meter photos, then off to the community center. The lines get crossed off one by one."]],
       [["피곤하니 주민센터는 다음 주에 가자고 한다", "Say you're tired, so go to the community center next week"], 0, ["도연이 상자 위에서 잠든다. 다음 주, 주민센터에 가는 길에 문자가 온다. 같은 건물 다른 호실에 문제가 생겨 집주인과 연락이 안 된다는 이웃의 글이다. 도연이 걸음을 재촉한다.", "Doyeon falls asleep on the boxes. The next week, on the way to the community center, a text arrives: a neighbor in another unit says there's trouble and the owner isn't answering. Doyeon walks faster."]]]],
    [["다음 해 이월. 궁동 골목에 새내기들이 휴대폰을 들고 서성인다. 복희 할머니가 부동산 앞에서 도연을 부른다. \"너 작년 그 종이 아직 있지? 쟤들 좀 봐.\" 한 새내기의 화면에 시세보다 한참 싼 방이 떠 있다.", "The next February. Freshmen wander the Gungdong alleys clutching phones. Grandma Bokhui calls Doyeon over from the agency door. \"You still have that sheet from last year? Look at them.\" One freshman's screen shows a room far below the going rate."],
      [[["도연이 작년 확인 목록을 한 장으로 다시 써서 새내기에게 직접 건네게 한다", "Have Doyeon rewrite last year's checklist on one page and hand it to the freshman directly"], 1, ["도연이 쓴다. '1. 싸면 이유 있음. 2. 오늘 안에는 위험. 3. 등기부 주인 이름. 4. 특약 칸 채우기. 5. 이삿날 전입신고와 확정일자.' 새내기가 종이를 받아 들고 송금 버튼에서 손을 뗀다. \"선배, 이거 사진 찍어도 돼요?\"", "Doyeon writes: \"1. Cheap means a reason. 2. 'Today only' is a red flag. 3. Owner's name on the register. 4. Fill in the special terms. 5. Move-in registration and fixed date on moving day.\" The freshman takes the sheet and lifts their finger off the transfer button. \"Can I take a photo of this?\""]],
       [["정후 상담사와 학교 새내기 모임에 '방 계약 확인 시간'을 열자고 제안한다", "Propose holding a \"lease check hour\" at the campus freshman gathering with Counselor Jeonghu"], 1, ["학생회관 작은 방에 새내기 스무 명이 모인다. 정후 상담사가 진짜 등기부를 띄우고, 도연이 작년 이야기를 한다. 복희 할머니는 맨 뒤에서 팔짱을 끼고 듣다가 마지막에 한마디 한다. \"싸면 할머니한테 먼저 물어봐.\" 다들 웃는다.", "Twenty freshmen gather in a small room in the student center. Counselor Jeonghu puts up a real register, and Doyeon tells last year's story. Grandma Bokhui listens from the back with arms crossed, then adds at the end, \"If it's cheap, ask Grandma first.\" Everyone laughs."]],
       [["각자 알아서 하는 거라며 지나간다", "Say everyone's on their own and walk past"], 0, ["새내기가 송금 버튼을 누른다. 도연이 골목을 지나치다 뒤를 돌아본다. 작년 자기 모습이 거기 서 있다.", "The freshman taps transfer. Passing through the alley, Doyeon looks back and sees last year's self standing there."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.lease_list) K.bag.ITEMS.lease_list = { ic: "🍀", n: ["방 계약 확인 카드", "A lease checklist card"], price: 0, buff: 10, d: ["도연이 궁동 새내기에게 건넨 방 계약 확인 다섯 줄을 옮긴 카드. 1번은 \"싸면 이유 있음\". 들고 있으면 10분 동안 XP +10%.", "A card with the five lease checks Doyeon handed Gungdong freshmen. Number one: \"Cheap means a reason.\" +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("roo:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("roomcheck:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🍀 유성 궁동 원룸 골목, 도연의 손가락이 송금 버튼 위에 멈춰 있다.", "🍀 In a Gungdong studio alley in Yuseong, Doyeon's finger hovers over a transfer button."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "roomcheck"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("lease_list", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("운 말고 확인", "Check, Don't Trust Luck"));
      if (good) K.life?.add?.("social", 8);
      K.emit("roomCheck", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🍀", color: "#bbf7d0", t: L("운 말고 확인", "Check, Don't Trust Luck"), m: L(`${S.step + 1}/${N}장, 유성 궁동 원룸촌 골목 부동산`, `Chapter ${S.step + 1}/${N}, An agency in the Gungdong studio alleys, Yuseong`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "roomcheck"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🍀 운 말고 확인", "🍀 Check, Don't Trust Luck"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("궁동 복희 할머니 부동산 유리문에 확인 다섯 줄이 붙어 있다. 맨 위 \"싸면 이유 있음\".", "Five checks hang on the glass door of Grandma Bokhui's agency in Gungdong. At the top: \"Cheap means a reason.\""))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 유성 도심에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to central Yuseong and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orro:" + S.step + a) - mix("orro:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "roomcheck-done";
            p.append(el("p", null, res.gift ? L("도연이 작은 카드를 내민다. \"확인 다섯 줄이요. 친구가 방 구한다고 하면 이거부터 보여 줘요.\"", "Doyeon holds out a small card. \"The five checks. If a friend is looking for a room, show them this first.\"") : L("복희 할머니가 돋보기를 올린다. \"싸면 나한테 먼저 와!\"", "Grandma Bokhui pushes up the reading glasses. \"If it's cheap, come to me first!\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.roomCheck = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
