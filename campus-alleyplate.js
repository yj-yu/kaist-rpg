/* campus-alleyplate.js: 🟥 번지가 뛰는 골목. 중구 문화동 비탈 골목은 번지가 제멋대로라 택배 기사 무진이 복례 할머니 약 상자를 사흘째 엉뚱한 집에 두고 가자, 골목 아이 솔비(모두 지어낸 인물)와 주인공이 주민들과 갈림길 화살표와 손그림 골목 지도를 만드는 시내 이야기 다섯 장.
   - 버스로 중구 남쪽(junggu-south)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 길 잃은 상자, 2장 번지가 뛰는 골목, 3장 화살표, 4장 골목 모임, 5장 대신 온 기사. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 alley_map(골목 손그림 지도, 버프).
   이벤트 alleyPlate {step, good, done, warm}
   API: KRPG.alleyPlate = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.alleyplate.v1"  끄기 ?alleyplate=0, 시험 ?alleyplateany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]alleyplate=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.alleyplate.v1", ANY = /[?&]alleyplateany=1\b/.test(location.search), PLACE = "junggu-south";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["문화동 비탈 골목 입구. 택배 기사 무진이 상자 하나를 들고 계단 밑에 앉아 있다. 송장엔 '산 12-3 복례'. \"사흘째예요. 12-1 옆이 47이고, 47 뒤가 12-5예요. 어제는 다른 집 문 앞에 두고 갔는데, 약이래요.\"", "The entrance to a hillside alley in Munhwa-dong. Delivery driver Mujin sits at the foot of a stairway holding a box. The label: \"San 12-3, Boknye.\" \"Third day. Next to 12-1 is 47, and behind 47 is 12-5. Yesterday I left it at the wrong door, and it's medicine.\""],
      [[["무진과 같이 골목을 올라가며 문 앞에 나와 있는 주민들께 복례 할머니 집을 여쭤보자고 한다", "Suggest climbing the alley with Mujin and asking residents at their doors where Grandma Boknye lives"], 1, ["세 번째 집에서 빨래 널던 할아버지가 손을 든다. \"복례 씨? 저 파란 물통 있는 집 뒤, 계단 세 개 더.\" 문을 두드리자 복례 할머니가 나온다. \"아이고, 혈압약! 사흘 동안 반 알씩 쪼개 먹었어.\" 무진이 머리를 숙인다.", "At the third house, a grandpa hanging laundry raises a hand. \"Boknye? Behind the house with the blue water tank, three more steps.\" Grandma Boknye answers the knock. \"Oh, my blood pressure pills! I've been splitting them in half for three days.\" Mujin bows their head."]],
       [["골목 벽과 대문에 남은 옛 번지 판을 하나씩 찾아 휴대폰으로 찍어 두자고 한다", "Suggest finding the old number plates left on walls and gates and photographing each one"], 1, ["녹슨 판, 페인트로 쓴 숫자, 떨어지고 못 자국만 남은 자리. 사진이 스무 장 모인다. 순서대로 놓으니 길이 보인다. 12-3은 47과 12-5 사이 좁은 틈 안쪽이다. 무진이 사진을 넘기며 웃는다. \"이게 지도네요.\"", "Rusty plates, numbers in paint, spots with only nail holes left. Twenty photos. Put in order, a path appears: 12-3 is inside the narrow gap between 47 and 12-5. Mujin flips through and laughs. \"This is a map.\""]],
       [["찾기 어려우면 경로당에 맡기고 가면 된다고 한다", "Say if it's hard to find, just leave it at the seniors' center"], 0, ["상자는 경로당 신발장 위에 놓인다. 복례 할머니는 그날 경로당에 오지 않는다. 이틀 뒤 누가 상자를 발견한다. 할머니는 그동안 약을 반 알씩 쪼개 먹었다.", "The box sits on the seniors' center shoe rack. Grandma Boknye doesn't come that day. Two days later someone finds it. Meanwhile, Grandma split each pill in half."]]]],
    [["복례 할머니 집 마루. 할머니가 귤을 내온다. 골목 아이 솔비가 문턱에 걸터앉는다. \"택배 기사님들 맨날 길 잃어요. 저는 다 아는데.\" 무진이 고개를 끄덕인다. \"이 골목만 오면 이십 분씩 써요.\"", "Grandma Boknye's porch. Grandma brings out tangerines. Solbi, a kid from the alley, sits on the threshold. \"Delivery drivers get lost every day. I know everything here.\" Mujin nods. \"This alley alone costs me twenty minutes.\""],
      [[["솔비와 집집마다 다니며 골목 손그림 지도를 같이 그리자고 한다", "Suggest drawing a hand map of the alley with Solbi, going house by house"], 1, ["솔비가 큰 종이에 계단을 그린다. \"여기 고양이 밥그릇 있는 데가 갈림길이에요.\" 집마다 번지를 적고, 갈림길엔 동그라미. 끝까지 그리니 갈림길이 일곱 개. 복례 할머니가 지도를 보며 말한다. \"내 집이 여기 붙어 있었구나.\"", "Solbi draws stairs on a big sheet. \"The fork is where the cat food bowl is.\" Numbers house by house, circles at forks. Finished, there are seven forks. Grandma Boknye studies it. \"So this is where my house sits.\""]],
       [["주민센터에 공개된 동네 지번 지도를 받아 손그림과 맞춰 보자고 한다", "Suggest getting the public lot map from the community center and comparing it with a hand drawing"], 1, ["주민센터 직원이 공개 지도를 출력해 준다. 땅 모양은 맞는데 계단과 샛길은 없다. 솔비가 빨간 펜으로 계단을 그려 넣는다. 두 지도를 겹치니 왜 번지가 뛰는지 보인다. 땅을 나눈 순서대로 번호가 붙었다.", "A clerk prints the public map. The lot shapes match, but no stairs or shortcuts. Solbi adds stairs in red pen. Overlaid, the jumping numbers make sense: lots were numbered in the order they were split."]],
       [["휴대폰 지도 길 찾기면 충분하다고 한다", "Say phone map directions are enough"], 0, ["휴대폰 지도는 계단을 길로 모른다. 무진이 안내대로 돌아가니 막다른 담이다. 수레를 끌고 되돌아오는 데 십오 분. 솔비가 어깨를 으쓱한다. \"거기 맨날 다 막혀요.\"", "The phone map doesn't know stairs are a path. Following it, Mujin hits a dead-end wall. Fifteen minutes to haul the cart back. Solbi shrugs. \"Everyone gets stuck there.\""]]]],
    [["지도는 생겼지만 기사님이 지도를 들고 다닐 수는 없다. 솔비가 말한다. \"갈림길마다 화살표 그리면 되잖아요.\" 일곱 갈림길. 벽은 다 남의 집 담이다.", "There's a map now, but drivers can't carry it around. Solbi says, \"Just paint arrows at every fork.\" Seven forks. Every wall belongs to someone's house."],
      [[["담 주인께 하나씩 허락을 받고, 갈림길마다 주민들이 색을 정하게 하자고 한다", "Suggest asking each wall's owner for permission and letting residents pick a color for each fork"], 1, ["일곱 집 가운데 여섯이 좋다고 한다. 하나는 화분 걸이에 붙이기로. 위쪽 길은 빨강, 아래쪽 길은 파랑. 복례 할머니 갈림길엔 할머니가 고른 귤색. 주민센터가 페인트 두 통을 빌려준다.", "Six of seven households say yes. For the seventh, the arrow goes on a plant hanger. Uphill paths red, downhill blue. At Grandma Boknye's fork, the tangerine color Grandma picked. The community center lends two cans of paint."]],
       ["friend", 1, ["친구가 학교 디자인 동아리 둘을 데려온다. 두꺼운 판에 화살표와 번지 글씨 틀을 오려 와서, 솔비가 그 위로 붓을 굴리기만 하면 되게 만든다. 글씨 크기는 어르신 눈높이에 맞춰 손바닥만 하게. 한나절에 일곱 갈림길이 끝난다.", "Your friend brings two people from the campus design club. They cut arrow and number stencils from thick board, so Solbi only has to roll a brush over them. Letters palm-sized, at elders' eye level. All seven forks are done in half a day."]],
       [["밤에 몰래 그려 놓으면 아침엔 다들 좋아할 거라고 한다", "Say paint them secretly at night, and everyone will like them by morning"], 0, ["아침, 한 집 주인이 담 앞에 서서 화를 낸다. \"누가 내 담에 낙서를!\" 이틀 뒤 화살표 넷이 회색 페인트로 덮인다. 솔비가 시무룩하다.", "In the morning, a homeowner stands at the wall, angry. \"Who scribbled on my wall!\" Two days later four arrows are covered in gray paint. Solbi sulks."]]]],
    [["경로당에서 골목 모임. 지도를 입구에 크게 붙이자는 말이 나온다. 그런데 한 어르신이 손을 든다. \"내 집 번지랑 이름이 큰길에서 다 보이는 건 싫어. 혼자 사는 거 다 알잖아.\"", "An alley meeting at the seniors' center. Someone suggests putting the map up big at the entrance. But one elder raises a hand. \"I don't want my number and name visible from the main road. Everyone would know I live alone.\""],
      [[["이름은 빼고 번지와 갈림길만 넣고, 번지도 원하는 집만 적자고 한다", "Suggest leaving names out, showing only numbers and forks, and listing a number only if the household wants"], 1, ["지도에서 이름이 사라진다. 번지는 서른하나 가운데 스물여섯. 나머지 다섯 집은 갈림길 화살표만. 손을 들었던 어르신이 고개를 끄덕인다. \"이럼 됐어. 우리 집 가는 화살표는 있으니까.\"", "Names disappear from the map. Twenty-six of thirty-one households list numbers; the other five, only arrows. The elder who raised a hand nods. \"That's fine. There's still an arrow to my house.\""]],
       [["입구 지도는 큰 글씨로, 같은 지도를 작게 접어 기사님들께만 나눠 드리자고 한다", "Suggest a big-print map at the entrance, plus small folded copies just for delivery drivers"], 1, ["입구 지도는 화살표 색과 갈림길 번호만. 집 번지가 다 적힌 작은 지도는 무진이 기사들 쉼터에 돌린다. 일주일 뒤 다른 기사가 무진에게 문자를 보낸다. '문화동 골목 처음으로 한 번에 끝냄.'", "The entrance map shows only arrow colors and fork numbers. Mujin passes the small map with every house number around the drivers' rest stop. A week later another driver texts Mujin: \"First time I finished the Munhwa-dong alley in one go.\""]],
       [["다 같은 동네 사람이니 이름까지 크게 적는 게 정답다고 한다", "Say everyone's a neighbor, so writing names big is friendlier"], 0, ["지도가 붙은 날, 모르는 사람이 지도를 사진 찍어 간다. 혼자 사는 어르신 둘이 지도에서 이름을 손으로 긁어 지운다. 모임에 다시 아무도 안 나온다.", "The day the map goes up, a stranger photographs it. Two elders who live alone scratch their names off by hand. Nobody comes to the next meeting."]]]],
    [["장마가 지나간 칠월. 무진이 휴가라 대신 온 기사가 처음으로 문화동 골목에 들어선다. 복례 할머니 약 상자. 입구 지도를 보고, 빨간 화살표, 귤색 화살표. 육 분 만에 할머니 문 앞. 그런데 다섯째 갈림길 화살표가 비에 반쯤 씻겨 나갔다.", "July, after the monsoon. Mujin is on vacation, and a substitute driver enters the Munhwa-dong alley for the first time with Grandma Boknye's medicine. Entrance map, red arrow, tangerine arrow. Six minutes to Grandma's door. But the arrow at the fifth fork has half washed away in the rain."],
      [[["솔비네 반 아이들이 한 달에 한 번 화살표를 둘러보는 골목 지킴이를 맡게 한다", "Have Solbi's class take turns as alley keepers, checking the arrows once a month"], 1, ["솔비가 반 친구 넷을 데려온다. 첫 순찰에서 다섯째 갈림길을 다시 칠한다. 공책엔 '7월: 5번 다시 칠함.' 복례 할머니가 순찰 끝난 아이들에게 귤을 하나씩 쥐여 준다.", "Solbi brings four classmates. On their first round they repaint the fifth fork. The notebook reads: \"July: repainted no. 5.\" Grandma Boknye hands each kid a tangerine when they finish."]],
       [["입구 지도 옆에 기사님들이 헷갈린 곳을 적는 작은 칸을 만든다", "Add a small box by the entrance map where drivers can note confusing spots"], 1, ["첫 주에 쪽지 둘. '3번 갈림길 밤엔 안 보임.' '12-5 대문 두 개.' 주민센터가 3번 갈림길에 작은 태양광 등을 달아 준다. 12-5엔 집주인이 직접 '택배는 왼쪽 문' 판을 단다.", "Two notes the first week: \"Fork 3 invisible at night.\" \"12-5 has two gates.\" The community center adds a small solar light at fork 3. At 12-5, the owner hangs a sign: \"Parcels at the left gate.\""]],
       [["이제 다 끝났으니 화살표는 그냥 두면 된다고 한다", "Say it's all done now, the arrows can be left alone"], 0, ["가을비에 다섯째 화살표가 다 지워진다. 대신 온 기사가 또 막다른 담 앞에 선다. 복례 할머니 약 상자가 다시 엉뚱한 집 문 앞에 놓인다.", "Autumn rain erases the fifth arrow completely. Another substitute driver stands at the dead-end wall. Grandma Boknye's medicine ends up at the wrong door again."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.alley_map) K.bag.ITEMS.alley_map = { ic: "🟥", n: ["골목 손그림 지도", "A hand-drawn alley map"], price: 0, buff: 10, d: ["문화동 비탈 골목 손그림 지도. 갈림길 일곱 개와 화살표 색, 귤색 동그라미 하나. 들고 있으면 10분 동안 XP +10%.", "A hand-drawn map of the Munhwa-dong hillside alley: seven forks, arrow colors and one tangerine circle. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("all:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("alleyplate:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🟥 문화동 비탈 골목 입구, 택배 기사 무진이 상자 하나를 들고 계단 밑에 앉아 송장만 보고 있다.", "🟥 At a Munhwa-dong hillside alley, delivery driver Mujin sits at the foot of the stairs, staring at the label on a box."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "alleyplate"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("alley_map", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("번지가 뛰는 골목", "The Alley Where Numbers Jump"));
      if (good) K.life?.add?.("social", 8);
      K.emit("alleyPlate", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🟥", color: "#fca5a5", t: L("번지가 뛰는 골목", "The Alley Where Numbers Jump"), m: L(`${S.step + 1}/${N}장, 중구 문화동 비탈 골목`, `Chapter ${S.step + 1}/${N}, A hillside alley in Munhwa-dong, Jung-gu`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "alleyplate"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🟥 번지가 뛰는 골목", "🟥 The Alley Where Numbers Jump"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("문화동 골목 입구에 큰 글씨 지도. 갈림길마다 빨강, 파랑, 귤색 화살표, 3번 갈림길엔 작은 태양광 등.", "A big-print map at the Munhwa-dong alley entrance. Red, blue and tangerine arrows at every fork, and a small solar light at fork 3."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 중구 남쪽에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to southern Jung-gu and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("oral:" + S.step + a) - mix("oral:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "alleyplate-done";
            p.append(el("p", null, res.gift ? L("솔비가 손그림 지도를 접어 건넨다. \"이거 원본 복사한 거예요. 길 잃으면 귤색 화살표 따라와요.\"", "Solbi folds the hand-drawn map and hands it over. \"It's a copy of the original. If you get lost, follow the tangerine arrow.\"") : L("복례 할머니가 귤을 하나 쥐여 준다. \"또 와. 이제 길 안 잃지?\"", "Grandma Boknye presses a tangerine into your hand. \"Come again. You won't get lost now, right?\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.alleyPlate = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
