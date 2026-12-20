/* campus-stairpulley.js: 🧗 백열두 계단 도르래. 중구 남쪽 비탈 동네 계단 백열두 개 꼭대기에 사는 필순 할머니(여든둘)가 장바구니 때문에 장 보기를 포기하자, 계단 중간 철물점 두만 사장님(모두 지어낸 인물)과 주인공이 계단 옆에 줄과 도르래로 바구니를 올리는 길을 만드는 시내 이야기 다섯 장.
   - 버스로 중구 남쪽(junggu-south)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 백열두 계단, 2장 도르래 몇 개, 3장 남의 집 담 위, 4장 언 줄, 5장 구청 수첩. 2장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 pulley_wheel(철물점 작은 도르래, 버프).
   이벤트 stairPulley {step, good, done, warm}
   API: KRPG.stairPulley = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.stairpulley.v1"  끄기 ?stairpulley=0, 시험 ?stairpulleyany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]stairpulley=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.stairpulley.v1", ANY = /[?&]stairpulleyany=1\b/.test(location.search), PLACE = "junggu-south";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["중구 남쪽 비탈 동네. 버스 정류장에서 꼭대기 집까지 계단 백열두 개. 중간쯤 철물점 앞에서 필순 할머니가 장바구니를 내려놓고 숨을 고른다. 무 하나, 쌀 오 킬로. \"이제 장 보러 안 내려올란다. 올라가다 죽겄어.\" 철물점 두만 사장님이 셔터 아래서 혀를 찬다.", "A hillside neighborhood in the south of Jung-gu. A hundred and twelve steps from the bus stop to the house at the top. Halfway up, outside a hardware store, Grandma Pilsun sets down a shopping bag to catch their breath. One radish, five kilos of rice. \"I'm done coming down for groceries. These stairs'll be the death of me.\" Duman, the hardware store owner, clicks their tongue under the shutter."],
      [[["할머니 장바구니를 들어 드리며 계단을 오르는 동안 이 동네에 짐 못 올리는 집이 몇인지 여쭌다", "Carry Grandma Pilsun's bag up and ask on the way how many homes on the stairs can't get their things up"], 1, ["계단 옆 대문을 셀 때마다 할머니가 이름을 댄다. \"여기 허리 수술, 여기 혼자 사는 양 씨, 여기 휠체어 손주.\" 꼭대기까지 아홉 집. 할머니가 대문 앞에서 말한다. \"줄로 끌어 올리면 좋겄는디.\"", "With every gate you pass, Grandma names who lives there. \"Back surgery here, Yang lives alone here, grandkid in a wheelchair here.\" Nine homes to the top. At the gate, Grandma Pilsun says, \"Wish we could just haul it up on a rope.\""]],
       [["두만 사장님 철물점에 들러 줄과 도르래로 바구니를 올릴 수 있는지 묻는다", "Stop at Duman's hardware store and ask if a basket could be raised with rope and pulleys"], 1, ["두만 사장님이 선반에서 도르래 하나를 꺼내 돌려 본다. \"공사장에선 다 이걸로 올리지. 계단 옆 전봇대 셋 있으니 걸 데는 있어.\" 연필로 종이에 계단을 그린다. \"근데 쌀 오 킬로면 줄이 꽤 무거울 거야.\"", "Duman takes a pulley off the shelf and spins it. \"Construction sites haul everything up with these. There are three utility poles beside the stairs, so there's somewhere to hang them.\" They sketch the stairs on paper in pencil. \"Five kilos of rice makes for a heavy pull, though.\""]],
       [["배달 앱으로 시키시면 된다고 한다", "Say Grandma Pilsun can just order delivery on an app"], 0, ["할머니가 웃는다. \"배달도 계단 앞에 두고 가. 기사님들도 무릎이 있지.\" 장바구니를 다시 든다. 그날 할머니는 쌀을 두 번 나눠 올린다.", "Grandma laughs. \"Delivery folks leave it at the bottom too. They've got knees same as me.\" The bag goes back up on their arm. That day, Grandma carries the rice up in two trips."]]]],
    [["철물점 작업대. 두만 사장님이 도르래 세 개를 늘어놓는다. \"하나 걸면 쌀 오 킬로를 그대로 당겨야 해. 할머니 손으로는 무리지.\" 줄을 잡아당겨 보던 필순 할머니가 고개를 젓는다. \"이거 내 팔로는 안 돼.\"", "The hardware store workbench. Duman lays out three pulleys. \"With one, you're pulling the full five kilos. Too much for Grandma's hands.\" Grandma Pilsun tries the rope and shakes their head. \"My arms can't do this.\""],
      [[["움직도르래를 하나 더 달아 당기는 힘을 반으로 줄이자고 한다", "Suggest adding a movable pulley to halve the pulling force"], 1, ["두만 사장님 눈이 커진다. \"줄은 두 배로 당겨야 하지만 힘은 반이지.\" 바구니에 도르래를 하나 더 건다. 할머니가 다시 당겨 본다. 쌀 포대가 스르륵 올라간다. \"어이구, 이건 되네!\"", "Duman's eyes widen. \"Twice the rope, half the force.\" They hang a second pulley on the basket. Grandma pulls again. The rice bag glides up. \"Well, would you look at that!\""]],
       ["friend", 1, ["친구가 학교 기계 동아리를 데려온다. 대학생들이 저울로 힘을 재며 도르래 셋을 바꿔 건다. \"이렇게 하면 할머니는 이 킬로 힘만 쓰시면 돼요.\" 필순 할머니가 줄을 당기며 감탄한다. \"대학 다니는 보람이 있구먼.\"", "Your friend brings the campus mechanical engineering club. The students measure force with a scale and rearrange three pulleys. \"This way, Grandma only needs about two kilos of pull.\" Grandma Pilsun tugs the rope, amazed. \"So that's what college is good for.\""]],
       [["줄을 더 굵은 걸로 바꾸면 된다고 한다", "Say a thicker rope will solve it"], 0, ["두만 사장님이 웃는다. \"굵으면 더 무거워. 힘은 그대로고.\" 할머니가 굵은 줄을 쥐어 보고 손을 놓는다.", "Duman laughs. \"Thicker just means heavier. The force stays the same.\" Grandma grips the thick rope and lets go."]]]],
    [["줄을 꼭대기까지 이으려면 계단 옆 담장 셋을 지나야 한다. 그중 한 집 반 씨 어르신이 대문을 열고 나온다. \"우리 집 마당 위로 줄이 지나가? 빨래 널 데도 없는데. 줄 떨어지면 누가 책임져?\"", "To run the rope to the top, it has to pass over three walls beside the stairs. Elder Ban from one of those homes comes out the gate. \"A rope over my yard? I've got nowhere to hang laundry as it is. Who's responsible if it falls?\""],
      [[["반 씨 어르신 마당을 비껴 전봇대 쪽으로 줄길을 옮기고, 그 집 짐도 같이 올려 드리겠다고 한다", "Reroute the line along the utility pole away from Ban's yard, and offer to haul Ban's things up too"], 1, ["두만 사장님이 전봇대 사이로 줄길을 다시 그린다. 반 씨 어르신 마당 위로는 한 뼘도 지나지 않는다. 어르신이 팔짱을 풀며 묻는다. \"그럼 우리 집 연탄도 올라가나?\" 계단 아홉 집이 열 집이 된다.", "Duman redraws the route between the poles. Not a hand's width crosses Ban's yard. Elder Ban uncrosses their arms and asks, \"So could my briquettes go up too?\" Nine homes on the stairs become ten."]],
       [["두만 사장님과 줄이 견디는 무게를 시험해 보여 드리고, 바구니마다 무게 한도를 써 붙인다", "Load-test the rope with Duman to show Ban, and label every basket with its weight limit"], 1, ["철물점 앞에서 모래주머니를 하나씩 올린다. 이십 킬로에서도 줄이 멀쩡하다. 두만 사장님이 바구니에 빨간 글씨로 쓴다. '십 킬로까지.' 반 씨 어르신이 끄덕인다. \"이렇게 써 놓으면 됐어.\"", "Outside the hardware store, sandbags go on one by one. At twenty kilos, the rope holds fine. Duman writes on the basket in red: \"Up to 10 kg.\" Elder Ban nods. \"With that written on it, fine.\""]],
       [["허락 없이 밤에 몰래 걸어 버리자고 한다", "Suggest just hanging it secretly at night without asking"], 0, ["두만 사장님이 연필을 내려놓는다. \"동네에서 그러면 끝이야. 다음 일은 아무도 안 도와줘.\" 줄 뭉치가 철물점 구석으로 돌아간다.", "Duman puts down the pencil. \"Do that in a neighborhood and you're finished. Nobody helps with the next thing.\" The coil of rope goes back to the store's corner."]]]],
    [["십이월 새벽, 기온 영하 칠 도. 필순 할머니 전화. \"줄이 꿈쩍을 안 해. 우유가 중간에 매달려 있어.\" 밤새 내린 진눈깨비에 도르래가 얼어붙었다. 두만 사장님이 장갑을 끼며 계단을 오른다.", "A December dawn, minus seven. Grandma Pilsun calls. \"The rope won't budge. The milk's stuck halfway.\" Overnight sleet has frozen the pulleys. Duman pulls on gloves and starts up the stairs."],
      [[["도르래마다 덮개를 씌우고, 겨울엔 축에 얼지 않는 기름을 바르는 당번을 정한다", "Put covers over each pulley, and set up a rota to grease the axles with antifreeze lube in winter"], 1, ["두만 사장님이 페트병을 잘라 도르래 덮개를 만든다. 당번표엔 철물점, 반 씨 어르신, 당신. 사흘 뒤 또 눈. 줄이 부드럽게 돈다. 할머니 문자. '우유 받았다. 차갑고 좋다.'", "Duman cuts plastic bottles into pulley covers. The rota: the hardware store, Elder Ban, and you. Three days later, more snow. The rope runs smooth. A text from Grandma: \"Got the milk. Cold and nice.\""]],
       [["미지근한 물로 도르래를 녹이고, 겨울에만 쓰는 계단 중간 보관함을 하나 둔다", "Thaw the pulleys with lukewarm water, and put a winter-only storage box halfway up the stairs"], 1, ["보온병 물에 도르래가 풀린다. 두만 사장님이 철물점 옆에 뚜껑 달린 상자를 놓는다. '눈 오는 날은 여기까지만.' 할머니가 상자까지 사십 계단만 내려와 우유를 꺼낸다. \"백열둘보다 사십이 낫지.\"", "Thermos water frees the pulleys. Duman sets a lidded box beside the store: \"Snow days: up to here only.\" Grandma comes down just forty steps to fetch the milk from the box. \"Forty beats a hundred and twelve.\""]],
       [["겨울엔 쓰지 말자고 한다", "Say don't use it in winter"], 0, ["줄이 겨우내 묶여 있다. 할머니는 다시 장 보기를 그만둔다. 겨울이 제일 짐이 많은 철인데.", "The rope stays tied up all winter. Grandma gives up on groceries again, in the very season with the most to carry."]]]],
    [["봄. 도르래 줄로 올라간 짐이 철물점 수첩에 적혀 있다. 넉 달 동안 이백열 번, 쌀 육십 킬로, 연탄 백 장. 두만 사장님이 수첩을 덮는다. \"이거 우리끼리만 할 일이 아닌데.\" 필순 할머니가 계단 꼭대기에서 손을 흔든다.", "Spring. The hardware store notebook logs everything the pulley hauled: two hundred and ten loads in four months, sixty kilos of rice, a hundred briquettes. Duman closes the notebook. \"This shouldn't be just us.\" Grandma Pilsun waves from the top of the stairs."],
      [[["수첩 기록을 들고 구청에 가서 계단 옆 짐 승강기 설치를 요청한다", "Take the logbook to the district office and request a cargo lift beside the stairs"], 1, ["구청 주무관이 수첩을 넘기다 멈춘다. \"이백열 번을 줄로요?\" 내년 예산 목록에 '비탈 계단 짐 승강기 시범 사업' 한 줄이 들어간다. 두만 사장님이 웃는다. \"도르래가 시범 사업이 됐네.\"", "The district official flips through the notebook and stops. \"Two hundred and ten loads, by rope?\" One line goes into next year's budget list: \"Pilot project: cargo lift for hillside stairs.\" Duman laughs. \"The pulley became a pilot project.\""]],
       [["옆 비탈 동네 철물점들에 도르래 거는 법을 그림으로 그려 나눠 준다", "Draw up how to rig the pulleys and share it with hardware stores in the neighboring hillside areas"], 1, ["두만 사장님이 그림 설명서 스무 장을 복사한다. '움직도르래 하나, 무게 한도 표시, 겨울 덮개.' 이웃 동네 철물점 사장님 둘이 찾아와 묻는다. \"우리 계단엔 전봇대가 둘뿐인데 되나?\" 필순 할머니가 대신 대답한다. \"되지. 내가 해 봤어.\"", "Duman copies twenty illustrated guides: \"One movable pulley, weight limit labeled, winter covers.\" Two hardware store owners from nearby neighborhoods come by. \"Our stairs only have two poles. Will it work?\" Grandma Pilsun answers for Duman. \"Sure. I've done it.\""]],
       [["잘 돌아가니 이대로 두자고 한다", "It works fine, so leave it as is"], 0, ["줄은 계속 돈다. 하지만 두만 사장님이 무릎 수술로 한 달 가게를 닫자, 당번이 비고 바구니가 계단 중간에 멈춘다.", "The rope keeps turning. But when Duman closes the store for a month after knee surgery, the rota falls apart and the basket stops halfway up."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.pulley_wheel) K.bag.ITEMS.pulley_wheel = { ic: "🧗", n: ["철물점 작은 도르래", "A small hardware-store pulley"], price: 0, buff: 10, d: ["중구 남쪽 백열두 계단 도르래 줄에 쓰고 남은 작은 도르래. 두만 사장님이 기념으로 줬다. 들고 있으면 10분 동안 XP +10%.", "A small spare pulley from the 112-step rope line in south Jung-gu, a keepsake from Duman. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("sta:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("stairpulley:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🧗 중구 남쪽 비탈 계단 중간에서 장바구니를 내려놓은 할머니가 숨을 고른다.", "🧗 Halfway up a hillside stairway in south Jung-gu, a grandma sets down a shopping bag to catch their breath."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "stairpulley"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("pulley_wheel", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("백열두 계단 도르래", "The 112-step pulley"));
      if (good) K.life?.add?.("social", 8);
      K.emit("stairPulley", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🧗", color: "#a5f3fc", t: L("백열두 계단 도르래", "The 112-step pulley"), m: L(`${S.step + 1}/${N}장, 중구 남쪽 비탈 계단`, `Chapter ${S.step + 1}/${N}, South Jung-gu hillside stairs`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "stairpulley"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🧗 백열두 계단 도르래", "🧗 The 112-step pulley"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("중구 남쪽 비탈 계단 옆 줄 위로 바구니 하나가 스르륵 올라간다.", "A basket glides up the rope beside the south Jung-gu hillside stairs."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 중구 남쪽에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to south Jung-gu and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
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
            p.id = "stairpulley-done";
            p.append(el("p", null, res.gift ? L("두만 사장님이 작은 도르래 하나를 던져 준다. \"남은 거야. 책상에 두고 힘 반으로 줄이는 법 잊지 마.\"", "Duman tosses you a small pulley. \"A spare. Keep it on your desk and don't forget how to halve the force.\"") : L("필순 할머니가 계단 꼭대기에서 바구니를 흔든다. \"또 와! 이번엔 빈손으로 올라와도 돼!\"", "Grandma Pilsun waves the basket from the top of the stairs. \"Come again! You can climb up empty-handed this time!\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.stairPulley = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
