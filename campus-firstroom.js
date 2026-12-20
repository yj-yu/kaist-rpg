/* campus-firstroom.js: 🥄 열여덟의 첫 방. 보육원을 나와 갈마 원룸에서 처음 혼자 살게 된 하늬(지어낸 인물, 열여덟)가 전구 갈기부터 첫 생일까지 한 해를 버티도록 이웃들과 곁을 내주는 시내 이야기 다섯 장.
   - 버스로 월평, 갈마(wolpyeong-galma)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 상자 세 개, 2장 서류와 장보기, 3장 명절 연휴, 4장 밀린 월급, 5장 열아홉 생일. 2장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 room_keyring(하늬가 만든 숟가락 열쇠고리, 버프).
   이벤트 firstRoom {step, good, done, warm}
   API: KRPG.firstRoom = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.firstroom.v1"  끄기 ?firstroom=0, 시험 ?firstroomany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]firstroom=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.firstroom.v1", ANY = /[?&]firstroomany=1\b/.test(location.search), PLACE = "wolpyeong-galma";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["갈마동 원룸 건물 3층 계단참. 이삿짐이라곤 상자 세 개다. 열여덟 살 하늬가 어두운 방 앞에서 휴대폰 불빛을 비추고 있다. \"전등이 나갔는데 집주인이 전화를 안 받아요. 보육원에서 나온 지 이틀째예요.\"", "A third-floor landing in a Galma-dong studio building. The whole move is three boxes. Eighteen-year-old Hanui stands outside a dark room, lighting it with a phone. \"The light's dead and the landlord won't pick up. It's my second day out of the group home.\""],
      [[["골목 철물점에서 전구를 사 와 같이 갈아 끼운다", "Buy a bulb from the hardware store down the street and change it together"], 1, ["의자를 붙잡아 주는 동안 하늬가 전구를 돌린다. 불이 들어오자 방이 생각보다 작다. 하늬가 웃는다. \"그래도 문 잠그는 방은 처음이에요.\"", "You hold the chair steady while Hanui twists the bulb in. The light comes on and the room is smaller than expected. Hanui laughs. \"Still, it's my first room with a lock.\""]],
       [["당장 뭐가 제일 필요한지 물어본다", "Ask what they need most right now"], 1, ["하늬가 잠깐 생각한다. \"숟가락이요. 냄비는 받았는데 숟가락을 깜빡했어요.\" 둘이 웃음을 터뜨린다. 생활용품 가게까지 같이 걷는다.", "Hanui thinks for a second. \"A spoon. They gave me a pot but I forgot spoons.\" You both crack up and walk to the discount store together."]],
       [["부모님께 연락해 보라고 한다", "Suggest they call their parents"], 0, ["하늬 얼굴이 잠깐 굳는다. \"그런 사람 없어요.\" 휴대폰 불빛이 꺼진다.", "Hanui's face goes still. \"There's no one like that.\" The phone light switches off."]]]],
    [["하늬가 서류 뭉치를 내민다. \"전입신고, 공과금, 통장, 자립 지원금 신청. 다 혼자 해야 한대요. 뭐부터 해야 할지 모르겠어요.\"", "Hanui holds out a stack of papers. \"Address registration, utilities, a bank account, the independence support application. I'm supposed to do it all myself. I don't know where to start.\""],
      [[["주민센터에 같이 가서 전입신고와 자립 지원 상담을 한 번에 받는다", "Go to the community center together for address registration and independence support counseling in one visit"], 1, ["창구 담당자가 서류를 넘기다 말한다. \"자립준비청년이면 월세 지원도 받을 수 있어요. 몰랐죠?\" 하늬가 수첩에 꾹꾹 적는다.", "The clerk flips through the forms. \"As a young adult leaving care, you also qualify for rent support. Did you know?\" Hanui writes it down hard in a notebook."]],
       ["friend", 1, ["친구가 장바구니를 들고 온다. \"한 달 식단 짜자. 만 원으로 사흘 버티는 법.\" 시장 한 바퀴 돌고 나니 냉장고에 처음으로 반찬이 들어찬다.", "Your friend shows up with shopping bags. \"Let's plan a month of meals. How to eat for three days on ten thousand won.\" After one lap of the market, the fridge holds side dishes for the first time."]],
       [["앱 몇 개 깔아 주고 알아서 해 보라고 한다", "Install a few apps and tell them to figure it out"], 0, ["사흘 뒤 하늬에게 문자가 온다. \"공인인증서가 뭐예요?\" 앱 화면에 빨간 오류 표시가 떠 있다.", "Three days later, a text: \"What's a digital certificate?\" A red error is stuck on the app screen."]]]],
    [["추석 연휴. 원룸 건물이 텅 비었다. 다들 고향에 갔다. 하늬 방에서만 불이 켜져 있다. \"보육원에선 명절이 제일 시끄러웠는데.\"", "Chuseok holiday. The studio building is empty; everyone's gone home. Only Hanui's light is on. \"At the group home, holidays were the loudest days.\""],
      [[["골목 반찬가게 사장님께 소개해 연휴 동안 같이 전을 부친다", "Introduce Hanui to the side-dish shop owner down the alley and fry jeon together over the holiday"], 1, ["반찬가게 사장님이 앞치마를 하나 더 꺼낸다. \"손 빠르네. 내일도 와. 남는 건 싸 가고.\" 하늬가 기름 냄새 속에서 오래 웃는다.", "The side-dish shop owner pulls out a second apron. \"Quick hands. Come back tomorrow. Take the extras home.\" Hanui laughs a long time in the smell of frying oil."]],
       [["먼저 보육원을 나온 선배들 모임을 찾아 이어 준다", "Find a meetup of older care leavers and connect Hanui with them"], 1, ["선배 다섯이 하늬 원룸에 모인다. 다들 첫 방 이야기를 하나씩 꺼낸다. 하나가 말한다. \"첫 겨울이 제일 추워. 보일러 미리 돌려.\"", "Five older care leavers gather in Hanui's room. Everyone shares their own first-room story. One says, \"The first winter's the coldest. Run the boiler early.\""]],
       [["혼자 푹 쉬는 것도 좋지 않느냐고 한다", "Suggest a quiet holiday alone might be nice too"], 0, ["\"그렇죠, 뭐.\" 하늬가 문을 닫는다. 연휴 내내 그 방 불은 꺼지지 않는다.", "\"Yeah, I guess.\" Hanui closes the door. The light stays on the whole holiday."]]]],
    [["하늬가 계단에 앉아 있다. \"편의점 알바 두 달 치 월급이 안 들어왔어요. 사장님이 다음 달에 준대요. 월세가 내일인데.\"", "Hanui is sitting on the stairs. \"Two months of convenience store pay never came. The owner says next month. Rent's due tomorrow.\""],
      [[["근로계약서와 근무표를 모아 노동청 임금체불 진정서를 같이 쓴다", "Gather the contract and shift records and help file a wage complaint with the labor office"], 1, ["근무표 캡처 예순 장, 출퇴근 문자 기록. 진정서를 내고 일주일 뒤, 통장에 두 달 치가 한꺼번에 들어온다. 하늬가 화면을 캡처해서 보낸다. \"이거 진짜 돼요.\"", "Sixty shift screenshots, clock-in texts. A week after filing, two months' pay lands at once. Hanui sends you a screenshot. \"This actually works.\""]],
       [["대전 청년센터 상담 창구에 같이 가서 긴급 생활비와 법률 상담을 받는다", "Go with Hanui to the Daejeon youth center for emergency living support and legal advice"], 1, ["상담사가 긴급 지원을 바로 연결해 준다. \"월세는 이걸로 내고, 체불은 우리 노무사가 볼게요.\" 하늬가 상담실을 나오며 숨을 길게 내쉰다.", "The counselor connects emergency support on the spot. \"Use this for rent, and our labor attorney will handle the back pay.\" Hanui walks out of the office with a long breath."]],
       [["사장님도 사정이 있을 테니 조금만 더 기다려 보라고 한다", "Suggest the owner must have reasons; wait a bit longer"], 0, ["다음 달에도 월급은 들어오지 않는다. 하늬가 편의점 유니폼을 반납하고 온다.", "Next month the pay still doesn't come. Hanui turns in the store uniform."]]]],
    [["봄. 하늬의 열아홉 번째 생일이다. 자기 방에서 맞는 첫 생일. 하늬가 쑥스럽게 말한다. \"생일에 뭘 해야 하는지 잘 몰라요. 보육원에선 그달 생일인 애들 몰아서 했거든요.\"", "Spring. Hanui's nineteenth birthday, the first one in a room of their own. Hanui says, a little embarrassed, \"I don't really know what you do on a birthday. At the home they celebrated everyone born that month at once.\""],
      [[["반찬가게 사장님, 선배들을 불러 원룸에서 미역국을 같이 끓인다", "Invite the side-dish shop owner and the older care leavers and make seaweed soup together in the studio"], 1, ["좁은 방에 여섯이 무릎을 붙이고 앉는다. 반찬가게 사장님이 국자를 하늬 손에 쥐여 준다. \"네 국은 네가 떠.\" 하늬가 첫 그릇을 뜨다가 눈가를 훔친다.", "Six people sit knee to knee in the tiny room. The shop owner puts the ladle in Hanui's hand. \"Your soup, you serve it.\" Hanui wipes their eyes while ladling the first bowl."]],
       [["보육원 동생들에게 '나가도 괜찮아' 편지를 쓰는 걸 돕는다", "Help Hanui write a letter to the younger kids at the home: 'It's okay out here'"], 1, ["하늬가 쓴다. \"전구 가는 법, 전입신고 하는 법, 월급 안 들어오면 할 일. 그리고 숟가락 꼭 챙겨.\" 편지 끝에 이웃들 연락처를 적는다.", "Hanui writes: \"How to change a bulb, how to register your address, what to do if pay doesn't come. And don't forget spoons.\" At the bottom, the neighbors' numbers."]],
       [["케이크만 문 앞에 두고 간다", "Leave a cake at the door and go"], 0, ["밤늦게 문자 하나가 온다. \"케이크 고마워요.\" 초는 꽂혀 있지 않았다.", "Late that night, one text: \"Thanks for the cake.\" No candles were in it."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.room_keyring) K.bag.ITEMS.room_keyring = { ic: "🥄", n: ["숟가락 열쇠고리", "A spoon keyring"], price: 0, buff: 10, d: ["하늬가 첫 방 열쇠에 달려고 만든 작은 숟가락 열쇠고리. 들고 있으면 10분 동안 XP +10%.", "A tiny spoon keyring Hanui made for their first room key. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("fir:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("firstroom:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🥄 갈마동 원룸 계단참, 상자 세 개 옆에서 누가 휴대폰 불빛으로 어두운 방을 비추고 있다.", "🥄 On a Galma-dong studio landing, someone with three boxes lights a dark room with a phone."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "firstroom"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("room_keyring", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("열여덟의 첫 방", "First room at eighteen"));
      if (good) K.life?.add?.("social", 8);
      K.emit("firstRoom", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🥄", color: "#67e8f9", t: L("열여덟의 첫 방", "First room at eighteen"), m: L(`${S.step + 1}/${N}장, 갈마동 원룸`, `Chapter ${S.step + 1}/${N}, Galma-dong studio`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "firstroom"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🥄 열여덟의 첫 방", "🥄 First room at eighteen"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("갈마동 원룸 3층 문에 작은 숟가락 열쇠고리가 걸려 있다. 반찬가게 진열대 옆에 하늬가 쓴 \"오늘의 전\" 손글씨가 붙었다.", "A little spoon keyring hangs on a third-floor door in the Galma-dong studio building. Next to the side-dish shop display is Hanui's handwritten \"Today's jeon.\""))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 갈마에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Galma and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orfi:" + S.step + a) - mix("orfi:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "firstroom-done";
            p.append(el("p", null, res.gift ? L("하늬가 숟가락 열쇠고리를 하나 더 만들어 내민다. \"제 방 첫 손님 거예요.\"", "Hanui hands you a second spoon keyring. \"For my room's first guest.\"") : L("하늬가 방문을 열어 둔 채 손을 흔든다. \"불 켜져 있으면 들러요.\"", "Hanui waves with the door left open. \"Stop by if the light's on.\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.firstRoom = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
