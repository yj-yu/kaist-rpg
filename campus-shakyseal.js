/* campus-shakyseal.js: ⭕ 떨리는 손의 첫 도장. 봉명동 골목에서 쉰 해 동안 돌 도장을 새긴 일흔여덟 살 경순 할머니(모두 지어낸 인물)는 파킨슨병으로 손이 떨려 칼을 놓으려 한다. 대학에 붙은 열아홉 살 다슬이 첫 도장을 부탁하러 오고, 주인공과 셋이 떨리는 손으로도 도장을 새기는 법을 찾는 시내 이야기 다섯 장.
   - 버스로 유성 중심(yuseong-center)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 반쯤 내린 셔터, 2장 테이프 감은 칼자루, 3장 거꾸로 쓴 이름, 4장 물결 진 첫 획, 5장 토요일 손 운동 도장 교실. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 firstseal(다슬의 첫 도장, 버프).
   이벤트 shakySeal {step, good, done, warm}
   API: KRPG.shakySeal = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.shakyseal.v1"  끄기 ?shakyseal=0, 시험 ?shakysealany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]shakyseal=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.shakyseal.v1", ANY = /[?&]shakysealany=1\b/.test(location.search), PLACE = "yuseong-center";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["봉명동 골목 도장 가게. 셔터가 반쯤 내려와 있다. 안에서 경순 할머니가 작은 돌을 쥐고 있는데, 칼끝이 자꾸 미끄러진다. 문간에 선 다슬이 합격 통지서를 든 채 머뭇거린다. \"첫 도장은 여기서 파야 한다고 엄마가 그랬어요.\" 할머니가 칼을 내려놓는다. \"이제 손이 말을 안 들어. 기계로 하는 데 가.\"", "A seal shop in a Bongmyeong-dong alley, its shutter half down. Inside, Grandma Gyeongsun grips a small stone, and the knife tip keeps slipping. At the door, Daseul hesitates with an acceptance letter in hand. \"Mom said my first seal has to be carved here.\" Grandma sets the knife down. \"My hands won't listen anymore. Go to a machine place.\""],
      [[["주문 이야기는 잠시 미루고, 할머니에게 손이 언제부터 떨렸는지 천천히 들어 본다", "Set the order aside for a moment and slowly hear Grandma out about when the tremor began"], 1, ["\"재작년 봄부터. 병원에서 파킨슨이래.\" 할머니가 진열장을 가리킨다. 쉰 해 동안 새긴 도장 찍은 종이가 벽 한 면이다. \"동네 사람 반은 내 글씨로 계약했어.\" 다슬이 벽을 올려다본다. \"그럼 저도 그 벽에 들어가고 싶어요.\"", "\"Since spring two years ago. The hospital says Parkinson's.\" Grandma points at the display. A whole wall of paper stamped with seals carved over fifty years. \"Half the neighborhood signed their contracts in my lettering.\" Daseul looks up at the wall. \"Then I want to be on that wall too.\""]],
       [["손이 가장 덜 떨리는 시간이 언제인지 물어본다", "Ask what time of day the hands shake least"], 1, ["할머니가 잠시 생각한다. \"아침 약 먹고 한 시간쯤. 그때는 젓가락으로 콩도 집어.\" 다슬이 휴대폰 달력을 연다. \"그럼 아침 아홉 시에 올게요. 매일.\" 할머니가 웃는다. \"매일 올 필요는 없어. 돌은 도망 안 가.\"", "Grandma thinks a moment. \"About an hour after my morning pills. Then I can pick up a bean with chopsticks.\" Daseul opens a phone calendar. \"Then I'll come at nine. Every day.\" Grandma laughs. \"No need for every day. The stone won't run away.\""]],
       [["다슬에게 기계 도장 집이 빠르고 싸니 거기로 가자고 한다", "Tell Daseul a machine shop is quicker and cheaper, so go there instead"], 0, ["다슬이 고개를 끄덕이고 나간다. 할머니가 셔터를 끝까지 내린다. 다음 주 가게 유리문에 종이가 붙는다. '당분간 쉽니다.' 다슬의 새 도장은 이틀 만에 택배로 온다. 다슬은 서랍에 넣고 꺼내지 않는다.", "Daseul nods and leaves. Grandma pulls the shutter all the way down. The next week a sign goes up on the glass door: \"Closed for now.\" Daseul's new seal arrives by courier in two days. Daseul puts it in a drawer and never takes it out."]]]],
    [["다음 날 아침 아홉 시. 할머니가 돌을 쥔다. 처음 세 획은 괜찮다. 네 번째 획에서 손이 흔들려 칼이 돌 옆으로 빠진다. 할머니가 손을 무릎 위에 올려놓는다. \"칼자루가 가늘어서 손이 놀아.\"", "Nine the next morning. Grandma grips the stone. The first three strokes are fine. On the fourth the hand shakes and the knife skids off the side. Grandma rests the hand on a knee. \"The handle's too thin. My hand wobbles on it.\""],
      [[["칼자루에 운동용 손잡이 테이프를 두껍게 감고, 팔꿈치를 받칠 두꺼운 책을 쌓자고 한다", "Suggest wrapping the knife handle thick with sports grip tape and stacking heavy books to brace the elbow"], 1, ["테이프를 다섯 겹 감는다. 칼자루가 엄지손가락만큼 굵어진다. 팔꿈치 밑엔 낡은 전화번호부 두 권. 할머니가 다시 긋는다. 획이 곧다. \"손이 붙을 데가 생기니 덜 떠네.\" 할머니가 테이프 감은 칼을 불빛에 비춰 본다. \"쉰 해 쓴 칼이 이렇게 뚱뚱해졌어.\"", "Five layers of tape. The handle grows thick as a thumb. Under the elbow, two old phone books. Grandma tries again. The stroke runs straight. \"With something to hold onto, it shakes less.\" Grandma holds the taped knife up to the light. \"Fifty years with this knife, and look how chubby it got.\""]],
       [["다슬과 함께 돌을 꽉 물어 줄 나무 고정틀을 만들자고 한다", "Suggest building a wooden clamp with Daseul to hold the stone tight"], 1, ["다슬이 철물점에서 나무토막과 나사를 사 온다. 둘이 돌 크기에 맞춰 홈을 판다. 돌이 꼼짝 않는다. 할머니가 이제 한 손을 칼에, 다른 손을 칼등에 얹는다. 두 손으로 긋는 획. \"돌이 가만있으니 내 손만 신경 쓰면 되네.\"", "Daseul buys wood blocks and screws at the hardware store. The two of you cut a groove to fit the stone. The stone won't budge. Now Grandma puts one hand on the knife and the other on its spine. A two-handed stroke. \"With the stone still, I only have to mind my own hand.\""]],
       [["약 기운이 있을 때 빨리 끝내야 하니 서두르자고 재촉한다", "Urge Grandma to hurry and finish while the medicine is working"], 0, ["할머니가 서두른다. 손이 더 떤다. 칼이 미끄러져 엄지 옆을 긋는다. 피가 돌 위에 한 방울 떨어진다. 할머니가 반창고를 붙이며 말한다. \"오늘은 그만하자.\"", "Grandma hurries. The hand shakes harder. The knife slips and nicks the side of the thumb. A drop of blood falls on the stone. Putting on a bandage, Grandma says, \"That's enough for today.\""]]]],
    [["사흘째. 도구는 됐는데 할머니 눈이 흐려 거꾸로 된 글자를 돌에 옮겨 그리기가 어렵다. 도장은 글자를 뒤집어 새겨야 한다. 할머니가 돋보기를 벗는다. \"예전엔 머릿속에서 그냥 뒤집혔는데.\"", "Day three. The tools work now, but Grandma's eyes blur when transferring the mirrored letters onto the stone. A seal has to be carved in reverse. Grandma takes off the magnifier. \"I used to just flip it in my head.\""],
      [[["할머니가 쓰고 다슬이 새기게 하자고 한다. 할머니가 종이에 이름을 크게 쓰면, 다슬이 뒤집어 돌에 옮기고 할머니 지도로 칼을 잡는다", "Suggest Grandma write and Daseul carve: Grandma writes the name big on paper, Daseul transfers it in reverse and takes the knife under Grandma's guidance"], 1, ["할머니가 붓으로 '다슬'을 쓴다. 손이 떨려도 붓은 너그럽다. 다슬이 기름종이로 뒤집어 돌에 옮긴다. 칼은 다슬이 잡고, 할머니 손이 다슬 손등에 얹힌다. \"힘 빼. 돌이 길을 알려 줘.\" 떨리는 손과 서툰 손이 한 획을 같이 긋는다.", "Grandma writes \"Daseul\" with a brush. Even shaking, a brush is forgiving. Daseul traces it in reverse onto the stone with oiled paper. Daseul holds the knife, and Grandma's hand rests on the back of Daseul's. \"Relax. The stone will show you the way.\" A shaking hand and a clumsy one cut a single stroke together."]],
       ["friend", 1, ["친구가 할머니 글씨를 휴대폰으로 찍어 화면에서 좌우를 뒤집고 크게 띄워 준다. 돌 옆에 세워 둔다. \"이제 머릿속에서 안 뒤집어도 돼요.\" 할머니가 화면을 보며 획을 긋는다. 다슬이 감탄한다. \"할머니 글씨 그대로네.\" 할머니가 말한다. \"반은 이 기계 덕이고, 반은 내 손 덕이야.\"", "Your friend photographs Grandma's lettering, flips it left to right on the phone and blows it up. The phone stands beside the stone. \"Now you don't have to flip it in your head.\" Grandma carves looking at the screen. Daseul is amazed. \"It's exactly your handwriting.\" Grandma says, \"Half thanks to this gadget, half thanks to my hand.\""]],
       [["어차피 할머니 가게 도장이니 다슬이 혼자 대충 새기고 할머니 이름만 걸자고 한다", "Say it's from Grandma's shop anyway, so let Daseul carve it roughly alone and just put Grandma's name on it"], 0, ["다슬이 혼자 새긴다. 글자가 기울어 있다. 할머니가 도장을 찍어 본다. 한참 보다가 종이를 접는다. \"이건 내 벽에 못 붙여.\" 다슬도 할머니도 아무 말이 없다.", "Daseul carves it alone. The letters lean. Grandma stamps it and looks a long while, then folds the paper. \"This can't go on my wall.\" Neither Daseul nor Grandma says anything."]]]],
    [["완성한 날. 인주를 묻혀 종이에 찍는다. '다슬'. 그런데 첫 획 끝이 살짝 물결처럼 흔들려 있다. 할머니가 돋보기로 들여다본다. \"여기서 손이 떨렸어.\" 다슬이 종이를 든다.", "Finished. Dipped in red ink and pressed to paper: \"Daseul.\" But the end of the first stroke wavers slightly, like a ripple. Grandma looks through the magnifier. \"My hand shook right there.\" Daseul lifts the paper."],
      [[["그 물결을 고칠지 둘지 다슬이 정하게 한다", "Let Daseul decide whether to fix the ripple or keep it"], 1, ["다슬이 물결을 손가락으로 짚는다. \"이건 남겨 주세요. 할머니 손이 같이 있었다는 표시잖아요.\" 할머니가 칼을 내려놓는다. 다슬이 입학 서류 맨 끝에 첫 도장을 찍는다. 붉은 물결 하나.", "Daseul touches the ripple. \"Please keep it. It shows your hand was there with mine.\" Grandma puts the knife down. Daseul presses the first seal at the bottom of the enrollment papers. One red ripple."]],
       [["다슬이 남은 돌 조각으로 할머니 이름 도장을 새겨 드리자고 한다", "Suggest Daseul carve Grandma's name seal from the leftover stone"], 1, ["다슬이 '경순'을 새긴다. 할머니가 쉰 해 동안 남의 이름만 새겼다는 걸 그날 처음 안다. \"내 이름 도장은 결혼할 때 우리 엄마가 사 준 것뿐이야.\" 할머니가 새 도장을 벽 맨 아래에 찍는다. 쉰 해 이름들 밑에 할머니 이름 하나.", "Daseul carves \"Gyeongsun.\" That day Daseul learns that Grandma spent fifty years carving only other people's names. \"My only name seal is the one my mother bought me when I married.\" Grandma stamps the new seal at the very bottom of the wall. Under fifty years of names, Grandma's own."]],
       [["물결이 있으면 서류에서 안 받아 줄 수도 있으니 다시 새기자고 한다", "Say offices might reject it with that ripple, so carve it again"], 0, ["다시 새기려고 돌을 갈아 낸다. 할머니 손이 그날따라 더 떤다. 돌 모서리가 깨진다. 다슬의 첫 도장은 결국 기계 도장 집에서 나온다. 매끈하다. 다슬은 그 도장을 볼 때마다 깨진 돌이 생각난다.", "The stone is ground down to start over. Grandma's hand shakes worse that day. A corner of the stone cracks. Daseul's first seal ends up coming from a machine shop. Smooth. Every time Daseul looks at it, the cracked stone comes to mind."]]]],
    [["한 달 뒤. 할머니가 다니는 병원 재활실 선생님이 가게에 온다. \"할머니, 도장 새기는 게 손 운동으로 그만이래요. 같은 병 앓는 분들이 배우고 싶대요.\" 다슬이 방학이라 매일 가게에 나온다. 할머니가 테이프 감은 칼을 본다.", "A month later, the therapist from Grandma's rehab clinic visits the shop. \"Grandma, carving seals turns out to be great hand exercise. Others with the same illness want to learn.\" Daseul is on break and comes to the shop every day. Grandma looks at the taped knife."],
      [[["토요일 아침 '떨리는 손 도장 교실'을 열고, 굵은 칼자루와 나무 고정틀을 몇 벌 더 만들자고 한다", "Suggest a Saturday-morning \"shaky hands seal class\" and making more thick-handled knives and wooden clamps"], 1, ["첫 교실. 칼자루 다섯 개에 테이프가 감기고, 다슬이 고정틀 다섯 벌을 만든다. 파킨슨을 앓는 넷과 손을 다친 하나가 앉는다. 할머니가 말한다. \"떨려도 돼요. 떨린 자리가 그 사람 획이에요.\" 다슬이 벽 한쪽을 비운다. 새 이름들이 찍힐 자리다.", "First class. Tape goes around five knife handles, and Daseul builds five clamps. Four people with Parkinson's and one with an injured hand sit down. Grandma says, \"Shaking is fine. Where it shook is your own stroke.\" Daseul clears a section of the wall for new names."]],
       [["다슬이 동네 대학 신입생들의 첫 도장 주문을 할머니 가게로 모아 오게 하자고 한다", "Suggest Daseul gather first-seal orders from new university students in the neighborhood for Grandma's shop"], 1, ["다슬이 신입생 단체방에 한 줄 올린다. '봉명동에 손으로 새기는 도장 가게가 있어요. 조금 물결져요.' 주문이 열네 개 들어온다. 할머니가 쓰고, 다슬이 새기고, 할머니가 손등에 손을 얹는다. 물결 열네 개가 벽에 찍힌다.", "Daseul posts one line in the freshman group chat: \"There's a hand-carved seal shop in Bongmyeong-dong. They ripple a little.\" Fourteen orders come in. Grandma writes, Daseul carves, Grandma's hand rests on Daseul's. Fourteen ripples go up on the wall."]],
       [["손이 이러시니 이제 가게는 정리하시는 게 낫겠다고 한다", "Say with hands like this, it'd be better to close the shop now"], 0, ["할머니가 고개를 끄덕인다. 벽의 종이들을 떼어 상자에 담는다. 쉰 해 이름들이 상자 셋에 들어간다. 테이프 감은 칼은 맨 위에 놓인다. 재활실 선생님이 다시 왔을 때 셔터는 내려가 있다.", "Grandma nods and takes the papers off the wall, boxing them. Fifty years of names fill three boxes. The taped knife goes on top. When the therapist comes back, the shutter is down."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.firstseal) K.bag.ITEMS.firstseal = { ic: "⭕", n: ["다슬의 첫 도장", "Daseul's first seal"], price: 0, buff: 10, d: ["첫 획 끝이 물결진 돌 도장. 할머니 손과 다슬 손이 같이 새긴 것. 들고 있으면 10분 동안 XP +10%.", "A stone seal whose first stroke ends in a ripple, carved by Grandma's hand and Daseul's together. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("sha:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("shakyseal:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("⭕ 봉명동 골목 도장 가게, 셔터가 반쯤 내려와 있다. 경순 할머니 칼끝이 자꾸 미끄러진다. \"이제 손이 말을 안 들어.\"", "⭕ A seal shop in a Bongmyeong-dong alley, shutter half down. Grandma Gyeongsun's knife keeps slipping. \"My hands won't listen anymore.\""));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "shakyseal"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("firstseal", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("떨리는 손의 첫 도장", "The First Seal from Shaking Hands"));
      if (good) K.life?.add?.("social", 8);
      K.emit("shakySeal", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "⭕", color: "#fca5a5", t: L("떨리는 손의 첫 도장", "The First Seal from Shaking Hands"), m: L(`${S.step + 1}/${N}장, 봉명동 골목 도장 가게`, `Chapter ${S.step + 1}/${N}, A seal shop in a Bongmyeong-dong alley`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "shakyseal"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("⭕ 떨리는 손의 첫 도장", "⭕ The First Seal from Shaking Hands"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("봉명동 도장 가게 토요일 아침엔 \"떨리는 손 도장 교실\". 벽 한쪽에 물결진 새 이름들이 찍힌다.", "Saturday mornings the Bongmyeong-dong seal shop runs a \"shaky hands seal class.\" New names with little ripples fill a section of the wall."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 유성 중심에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Yuseong Center and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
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
            p.id = "shakyseal-done";
            p.append(el("p", null, res.gift ? L("다슬이 작은 돌 도장 하나를 건넨다. \"할머니가 쓰고 제가 새겼어요. 조금 물결져요.\"", "Daseul hands you a small stone seal. \"Grandma wrote it and I carved it. It ripples a little.\"") : L("경순 할머니가 테이프 감은 칼자루를 보여 준다. \"굵게 감으면 손이 덜 떨어. 기억해 둬.\"", "Grandma Gyeongsun shows you the tape-wrapped knife handle. \"Wrap it thick and the hand shakes less. Remember that.\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.shakySeal = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
