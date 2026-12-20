/* campus-alleyfire.js: 🧯 골목 소화기 지도. 은행동 노포 골목 칼국수집에서 작은 불이 난 밤, 열여섯 해 지난 소화기를 본 사장 금순과 골목 공방 청년 재윤(모두 지어낸 인물)이 서른두 가게와 함께 소화기와 소방차 길을 챙기는 시내 이야기 다섯 장.
   - 버스로 대흥, 은행, 선화(daeheung-eunhaeng-seonhwa)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 작은 불, 2장 소화기 날짜, 3장 바꿀 돈, 4장 소방차 길, 5장 골목 안전의 날. 2장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 safety_pin(소화기 안전핀 열쇠고리, 버프).
   이벤트 alleyFire {step, good, done, warm}
   API: KRPG.alleyFire = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.alleyfire.v1"  끄기 ?alleyfire=0, 시험 ?alleyfireany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]alleyfire=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.alleyfire.v1", ANY = /[?&]alleyfireany=1\b/.test(location.search), PLACE = "daeheung-eunhaeng-seonhwa";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["밤 아홉 시, 은행동 노포 골목. 칼국수집 주방에서 연기가 훅 올라온다. 사장 금순이 젖은 행주를 기름 냄비에 덮는다. 불은 금세 꺼졌다. 금순이 벽에 걸린 소화기를 집어 든다. 바닥에 찍힌 날짜: 2010년. \"이거 열여섯 해 됐네.\" 맞은편 공방 청년 재윤이 뛰어왔다가 그 숫자를 보고 굳는다.", "Nine p.m. in an alley of old shops in Eunhaeng-dong. Smoke billows from a noodle shop kitchen. Owner Geumsun throws a wet towel over a pan of oil, and the flames die fast. Geumsun lifts the extinguisher off the wall. The date stamped on the bottom: 2010. \"This thing's sixteen years old.\" Jaeyun, who runs the workshop across the alley, runs over, sees the number, and freezes."],
      [[["금순이 다친 데 없는지 먼저 살피고, 어떻게 불을 끌 생각을 했는지 묻는다", "First check that Geumsun isn't hurt, then ask how they knew to smother it"], 1, ["금순이 손등을 털어 보인다. \"멀쩡해. 기름불엔 물 붓지 말라고 서른 해 전에 엄마한테 배웠지.\" 웃다가 소화기를 내려다본다. \"근데 저거 쓸 생각은 못 했어. 써 본 적이 없거든.\"", "Geumsun shows the back of their hand. \"I'm fine. My mom taught me thirty years ago never to throw water on an oil fire.\" They laugh, then glance down at the extinguisher. \"But I never even thought to grab that. I've never used one.\""]],
       [["재윤과 골목 가게 소화기 날짜를 몇 곳만 같이 확인해 본다", "Check the extinguisher dates in a few alley shops with Jaeyun"], 1, ["수선집 2008년. 국밥집 2012년. 재윤네 공방은 아예 없다. 재윤이 얼굴을 붉힌다. \"나무 깎는 공방인데, 저 소화기 한 번도 안 샀어요.\" 골목에 가게가 서른둘이다.", "The tailor: 2008. The gukbap place: 2012. Jaeyun's own workshop has none at all. Jaeyun flushes. \"A woodworking shop, and I never once bought an extinguisher.\" There are thirty-two shops in the alley."]],
       [["불도 꺼졌으니 됐다고 한다", "Say the fire's out, so all's well"], 0, ["금순이 소화기를 제자리에 걸어 둔다. 날짜가 보이지 않게 돌려서.", "Geumsun hangs the extinguisher back up, turned so the date doesn't show."]]]],
    [["재윤이 결심한다. \"골목 서른두 가게 소화기를 다 확인해 볼게요.\" 하지만 가게마다 바쁘고, 어디에 소화기가 있는지조차 모르는 사장님이 많다.", "Jaeyun makes up their mind. \"I'll check every extinguisher in all thirty-two shops.\" But every shop is busy, and many owners don't even know where theirs is."],
      [[["재윤과 가게 문 닫는 시각에 한 집씩 들러 '소화기 날짜 지도'를 그린다", "Go shop to shop with Jaeyun at closing time and draw a 'Fire Extinguisher Date Map'"], 1, ["골목 지도에 가게마다 동그라미. 초록은 괜찮음, 빨강은 바꿀 것, 검정은 없음. 일주일 만에 다 채운다. 빨강 열넷, 검정 다섯. 국밥집 사장님이 지도를 보고 혀를 찬다. \"우리 골목이 이렇게 빨갰어?\"", "A circle for every shop on the alley map. Green for fine, red for replace, black for none. Filled in a week: fourteen red, five black. The gukbap owner stares at the map and clicks their tongue. \"Our alley's this red?\""]],
       ["friend", 1, ["친구가 학교 안전 동아리를 데려온다. 대학생들이 가게마다 압력계 바늘을 보고, 소화기를 흔들어 굳었는지 살핀다. \"바늘이 초록이 아니면 바꾸셔야 해요.\" 사장님들이 처음으로 소화기 바늘을 들여다본다.", "Your friend brings the campus safety club. The students check each pressure gauge and shake the extinguishers to see if the powder has caked. \"If the needle isn't in the green, it needs replacing.\" For the first time, the owners look closely at their gauges."]],
       [["가게마다 '소화기 바꾸세요' 전단을 꽂아 두자고 한다", "Suggest slipping a 'Replace your extinguisher' flyer into every shop"], 0, ["전단은 영수증 더미 사이로 사라진다. 일주일 뒤 바꾼 가게는 하나도 없다.", "The flyers vanish among stacks of receipts. A week later, not a single shop has replaced theirs."]]]],
    [["빨강 열넷, 검정 다섯. 소화기 열아홉 대. 금순이 셈을 한다. \"한 대에 삼만 원쯤이면 우리야 괜찮은데, 수선집 할머니는 요즘 손님이 하루 셋이야.\"", "Fourteen red, five black. Nineteen extinguishers. Geumsun does the math. \"About thirty thousand won apiece. We can manage, but the tailor's down to three customers a day.\""],
      [[["상인회 이름으로 열아홉 대를 함께 사서 값을 낮춘다", "Buy all nineteen together under the merchants' association name to bring the price down"], 1, ["소방 용품 가게 사장님이 계산기를 두드린다. \"열아홉 대면 한 대에 이만 원에 드리죠. 다 쓴 건 제가 가져가고요.\" 금순이 수선집 몫까지 낸다. \"칼국수 국물 한 솥 값이야.\"", "The fire-supply store owner taps a calculator. \"Nineteen? Twenty thousand apiece. And I'll haul off the old ones.\" Geumsun covers the tailor's share too. \"That's one pot of noodle broth.\""]],
       [["구청에 골목 상권 안전 지원 사업이 있는지 같이 알아본다", "Look into whether the district has a safety support program for old shopping alleys"], 1, ["구청 담당자가 서류를 넘긴다. \"원도심 노후 상가 화재 안전 지원이 있어요. 상인회로 신청하시면 반은 지원돼요.\" 재윤이 신청서를 쓰고, 금순이 상인회 도장을 찍는다.", "The district officer flips through papers. \"There's fire safety support for aging downtown shops. Apply through the merchants' association and half is covered.\" Jaeyun fills out the form, and Geumsun stamps it with the association seal."]],
       [["각자 형편대로 알아서 바꾸시라고 한다", "Say each shop should replace theirs however they can"], 0, ["한 달 뒤, 지도에 빨강이 열하나 남았다. 수선집 동그라미는 여전히 검정이다.", "A month later, eleven red circles remain on the map. The tailor's is still black."]]]],
    [["소방서에서 골목 점검을 나왔다. 소방관이 골목 입구에서 멈춘다. \"화분, 좌판, 오토바이. 이 골목엔 소방차가 못 들어와요. 불나면 호스를 백 미터 끌고 와야 합니다.\"", "The fire station comes to inspect the alley. A firefighter stops at the entrance. \"Flowerpots, stalls, motorbikes. A fire truck can't get in here. If there's a fire, we'd have to drag the hose a hundred meters.\""],
      [[["상인들과 바닥에 노란 선을 긋고, 선 안쪽에는 아무것도 두지 않기로 약속한다", "Paint a yellow line on the ground with the merchants and agree to keep everything behind it"], 1, ["재윤이 페인트 통을 든다. 노란 선이 골목 끝까지 이어진다. 화분이 선 뒤로 물러나고, 오토바이는 공영 주차장으로 간다. 소방관이 줄자를 잰다. \"삼 미터. 이제 들어옵니다.\"", "Jaeyun picks up the paint can. The yellow line runs to the end of the alley. Flowerpots step back behind it, and the motorbikes move to the public lot. The firefighter runs a tape measure. \"Three meters. Now we can get in.\""]],
       [["소방서에 골목 진입 훈련을 한번 와 달라고 부탁한다", "Ask the fire station to come run a truck-entry drill in the alley"], 1, ["토요일 아침, 소방차가 골목 입구에 선다. 사이렌은 끄고 천천히 들어온다. 좌판 사장님들이 하나둘 물건을 들어 옮긴다. 소방차가 끝까지 들어갔다 나온다. 수선집 할머니가 박수를 친다. \"우리 골목에 소방차 들어온 거 처음 봐.\"", "Saturday morning, a fire truck pulls up at the alley entrance and eases in with the siren off. Stall owners pick up their goods one by one and move them aside. The truck makes it all the way in and back out. The tailor claps. \"First time I've ever seen a fire truck in our alley.\""]],
       [["장사하는 골목인데 어쩔 수 없다고 한다", "Say it's a business street, so it can't be helped"], 0, ["소방관이 점검표에 '진입 불가'라고 적는다. 상인회 회의에서 아무도 그 종이를 읽지 않는다.", "The firefighter writes 'No access' on the inspection sheet. At the merchants' meeting, nobody reads it."]]]],
    [["한 달 뒤 토요일, '골목 안전의 날.' 노란 선 안에 연습용 불판이 놓였다. 새 소화기 열아홉 대가 줄지어 섰다. 금순이 맨 앞에 선다. \"열여섯 해 동안 한 번도 안 써 봤어. 오늘은 써 볼 거야.\"", "A Saturday a month later: 'Alley Safety Day.' A practice fire tray sits inside the yellow line. Nineteen new extinguishers stand in a row. Geumsun steps to the front. \"Sixteen years and never used one. Today I'm going to.\""],
      [[["금순부터 시작해 골목 사장님들이 한 명씩 소화기를 직접 쏘아 보게 한다", "Have every shop owner, starting with Geumsun, actually fire an extinguisher one at a time"], 1, ["\"핀 뽑고, 불 쪽으로 향하고, 손잡이 꽉 쥐고, 빗자루 쓸듯이.\" 금순이 연습 불을 한 번에 끈다. 다음은 수선집 할머니, 그다음 국밥집 사장님. 서른두 명이 다 해 본다. 재윤이 마지막이다. 손이 떨린다.", "\"Pull the pin, aim at the base, squeeze the handle, sweep like a broom.\" Geumsun puts out the practice fire in one go. Then the tailor, then the gukbap owner. All thirty-two get a turn. Jaeyun goes last. Their hands shake."]],
       [["재윤이 소화기 날짜 지도를 골목 입구에 크게 걸게 한다", "Have Jaeyun hang the extinguisher date map, big, at the alley entrance"], 1, ["지도가 전부 초록이다. 재윤이 아래에 한 줄 쓴다. '다음 점검: 내년 이맘때.' 지나가던 다른 골목 상인이 사진을 찍는다. \"우리 골목도 이거 해야겠네.\"", "The map is all green. Jaeyun writes one line at the bottom: 'Next check: this time next year.' A merchant from another alley stops to take a photo. \"Our alley should do this too.\""]],
       [["새 소화기만 확인하고 먼저 간다", "Check the new extinguishers and leave"], 0, ["골목을 나서는데 뒤에서 하얀 분말 구름과 함께 웃음이 터진다. 누가 첫 번째로 쐈는지는 나중에 듣는다.", "As you leave the alley, a cloud of white powder and a burst of laughter rise behind you. You hear later who fired first."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.safety_pin) K.bag.ITEMS.safety_pin = { ic: "🧯", n: ["소화기 안전핀 열쇠고리", "A fire extinguisher pin keychain"], price: 0, buff: 10, d: ["은행동 골목 안전의 날에 재윤이 만든 소화기 안전핀 열쇠고리. 들고 있으면 10분 동안 XP +10%.", "An extinguisher safety-pin keychain Jaeyun made for Eunhaeng Alley Safety Day. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("all:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("alleyfire:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🧯 은행동 노포 골목, 칼국수집 주방에서 연기가 훅 올라온다.", "🧯 Smoke billows from a noodle shop kitchen in an Eunhaeng-dong alley of old shops."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "alleyfire"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("safety_pin", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("골목 소화기 지도", "The alley extinguisher map"));
      if (good) K.life?.add?.("social", 8);
      K.emit("alleyFire", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🧯", color: "#fecaca", t: L("골목 소화기 지도", "The alley extinguisher map"), m: L(`${S.step + 1}/${N}장, 은행동 노포 골목`, `Chapter ${S.step + 1}/${N}, Old-shop alley, Eunhaeng-dong`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "alleyfire"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🧯 골목 소화기 지도", "🧯 The alley extinguisher map"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("은행동 노포 골목 입구에 온통 초록 동그라미뿐인 소화기 날짜 지도가 걸려 있다. 바닥엔 노란 선이 골목 끝까지 이어진다.", "At the entrance of the Eunhaeng old-shop alley hangs an extinguisher date map, every circle green. A yellow line runs along the ground to the end of the alley."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 대흥, 은행에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Daeheung or Eunhaeng and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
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
            p.id = "alleyfire-done";
            p.append(el("p", null, res.gift ? L("재윤이 나무로 깎은 열쇠고리를 건넨다. 진짜 소화기 안전핀이 달려 있다. \"다 쓴 소화기에서 뽑은 거예요. 잊지 말라고.\"", "Jaeyun hands you a carved wooden keychain with a real extinguisher safety pin on it. \"Pulled from one of the old ones. So you don't forget.\"") : L("금순이 칼국수집 문 앞에서 손을 흔든다. \"다음에 국수 먹으러 와!\"", "Geumsun waves from the noodle shop door. \"Come back for noodles!\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.alleyFire = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
