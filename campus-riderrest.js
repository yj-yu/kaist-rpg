/* campus-riderrest.js: 🪖 라이더 쉼터. 둔산 큰 상가 앞 편의점에 서서 다음 배달을 기다리는 라이더 하진 씨(지어낸 인물)와 동료들에게, 상가 관리소장님과 함께 몸 녹일 쉼터 한 칸을 내는 시내 이야기 다섯 장.
   - 버스로 둔산 탄방(dunsan-tanbang)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 편의점 앞 오토바이 줄, 2장 빈 칸 찾기, 3장 입주자 걱정, 4장 쉼터 꾸미기, 5장 여는 날. 2장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 hand_warmer(하진 씨가 준 손난로, 버프).
   이벤트 riderRest {step, good, done, warm}
   API: KRPG.riderRest = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.riderrest.v1"  끄기 ?riderrest=0, 시험 ?riderrestany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]riderrest=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.riderrest.v1", ANY = /[?&]riderrestany=1\b/.test(location.search), PLACE = "dunsan-tanbang";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["한겨울 밤, 둔산 큰 상가 앞 편의점. 오토바이 여섯 대가 줄지어 섰고, 헬멧을 쓴 사람들이 입김을 불며 휴대폰을 본다. 편의점 사장님이 문을 열고 말한다. \"앞에 너무 오래 서 계시면 손님들이 불편해해요.\"", "A midwinter night outside a convenience store by a big Dunsan mall. Six motorbikes in a row, helmeted riders breathing fog, staring at their phones. The store owner opens the door. \"If you stand out front too long, customers get uncomfortable.\""],
      [[["따뜻한 캔커피 두 개를 사서 한 라이더에게 건네며 이야기를 듣는다", "Buy two hot canned coffees, hand one to a rider, and listen"], 1, ["\"하진이에요.\" 장갑을 벗자 손끝이 빨갛다. \"콜 사이에 갈 데가 없어요. 집에 가기엔 멀고, 카페엔 헬멧 들고 못 들어가고.\"", "\"I'm Hajin.\" Without gloves, their fingertips are red. \"There's nowhere to go between orders. Home's too far, and you can't take a helmet into a café.\""]],
       [["다음 배달까지 보통 얼마나 기다리는지 묻는다", "Ask how long they usually wait between orders"], 1, ["\"십오 분, 길면 사십 분.\" 하진 씨가 휴대폰 기록을 보여 준다. 하루 열두 시간 중 세 시간이 길에서 기다리는 시간이다.", "\"Fifteen minutes, sometimes forty.\" Hajin shows the log on their phone. Of a twelve-hour day, three hours are spent waiting on the street."]],
       [["편의점 사장님 말이 맞다며 자리를 비켜 달라고 한다", "Agree with the store owner and ask them to move along"], 0, ["오토바이들이 하나둘 시동을 건다. 오 분 뒤 옆 건물 앞에 다시 줄이 선다.", "Engines start one by one. Five minutes later, the line forms again by the next building."]]]],
    [["하진 씨: \"구청 라이더 쉼터는 시내 반대편에 하나 있어요. 거기 가는 사이에 콜 놓쳐요. 여기 근처에 한 칸만 있어도 되는데.\"", "Hajin: \"The district's rider rest stop is clear across town. You miss orders getting there. Even one little room nearby would do.\""],
      [[["상가 관리소장님께 지하 주차장 옆 빈 창고를 쓸 수 있는지 함께 여쭌다", "Go with Hajin to ask the mall manager about the empty storeroom by the basement parking"], 1, ["관리소장님이 열쇠 꾸러미를 흔든다. \"이 년째 박스만 쌓여 있어. 치우면 쓰게 해 줄게. 대신 깨끗이.\"", "The manager jingles a key ring. \"Nothing but boxes in there for two years. Clear it and it's yours. Keep it clean.\""]],
       ["friend", 1, ["친구가 상가 뒤 주차장에 비어 있는 경비 초소 컨테이너를 찾아온다. \"전기도 들어와요.\" 하진 씨가 창문에 얼굴을 대 본다. \"여섯 명은 앉겠네.\"", "Your friend finds an unused guard-booth container in the back lot. \"It's even got power.\" Hajin presses their face to the window. \"Six of us could sit.\""]],
       [["구청에서 근처에 쉼터를 새로 지어 줄 때까지 기다려 보자고 한다", "Suggest waiting for the district to build one nearby"], 0, ["하진 씨가 웃는다. \"그 사이에 겨울이 세 번 지나가요.\"", "Hajin laughs. \"Three winters will go by first.\""]]]],
    [["입주자 회의. 한 사무실 대표가 손을 든다. \"헬멧 쓴 사람들이 밤에 지하로 드나들면 직원들이 무서워해요.\"", "Tenants' meeting. An office head raises a hand. \"People in helmets going in and out of the basement at night will scare my staff.\""],
      [[["쉼터 규칙을 함께 만들자고 한다: 들어오면 헬멧 벗기, 이름표 달기, 밤 열두 시 문 닫기", "Propose drafting rules together: helmets off inside, name tags on, closed at midnight"], 1, ["하진 씨가 먼저 헬멧을 벗고 이름표를 단다. 대표가 얼굴을 보고 웃는다. \"우리 점심 배달 오던 분이네.\"", "Hajin takes off their helmet first and clips on a name tag. The office head sees their face and laughs. \"You're the one who brings our lunch.\""]],
       [["라이더들이 쉬는 동안 입주자 택배를 대신 받아 주는 '맡김 선반'을 두자고 한다", "Suggest a 'hold shelf' where resting riders accept tenants' parcels"], 1, ["\"밤늦게 온 택배를 받아 주면 우리야 좋지.\" 대표들이 고개를 끄덕인다. 쉼터 문 옆에 선반 자리가 정해진다.", "\"Someone to take late-night parcels? That's great for us.\" The tenants nod. A shelf spot is set by the rest stop door."]],
       [["반대는 무시하고 일단 열자고 한다", "Ignore the objection and just open it"], 0, ["첫날 밤, 관리소장님에게 민원 전화가 세 통 온다. 소장님이 열쇠를 다시 챙긴다.", "The first night, the manager gets three complaint calls and takes the key back."]]]],
    [["창고를 치우니 네 평짜리 방이 나왔다. 관리소장님: \"예산은 없어. 가진 걸로 해 봐.\"", "Cleared out, the storeroom is a little room of about thirteen square meters. The manager: \"No budget. Make do with what you have.\""],
      [[["멀티 충전기와 작은 전기난로, 정수기를 동네 가게들에 기부받아 놓는다", "Collect a multi-port charger, a small heater, and a water dispenser donated by local shops"], 1, ["휴대폰 여섯 대가 나란히 충전된다. 하진 씨가 난로 앞에 장갑을 펼친다. \"휴대폰 배터리가 제일 무서웠어요.\"", "Six phones charge side by side. Hajin spreads their gloves before the heater. \"Dead batteries were the scariest part.\""]],
       [["라이더들이 아는 '빠른 길, 위험한 길'을 큰 동네 지도에 그려 벽에 붙인다", "Have the riders draw their 'fast routes, danger spots' on a big neighborhood map for the wall"], 1, ["빨간 점이 열둘. \"이 내리막 겨울에 미끄러워요.\" \"이 골목은 밤에 불이 없어요.\" 새로 온 라이더가 한참 지도 앞에 서 있다.", "Twelve red dots. \"This downhill ices over in winter.\" \"No streetlights in this alley at night.\" A new rider stands in front of the map a long time."]],
       [["큰 텔레비전과 안마 의자를 들여놓자고 한다", "Suggest bringing in a big TV and a massage chair"], 0, ["관리소장님이 전기 요금을 계산하다 고개를 젓는다. \"그건 내 월급으로 내야 해.\"", "The manager calculates the power bill and shakes their head. \"That would come out of my salary.\""]]]],
    [["쉼터 여는 날 밤. 문에 '라이더 쉼터, 헬멧은 벗고 들어와요'라고 쓴 종이가 붙었다. 난로가 돌고, 하진 씨가 첫 손님으로 의자에 앉는다. 콜이 오기까지 이십 분.", "Opening night. A sign on the door: 'Rider rest stop. Helmets off, come in.' The heater hums, and Hajin sits down as the first guest. Twenty minutes until the next order."],
      [[["편의점 사장님을 쉼터에 초대해 따뜻한 차를 같이 마신다", "Invite the convenience store owner in for a cup of hot tea"], 1, ["사장님이 쭈뼛 들어온다. \"이제 가게 앞이 넓어졌어요. 고마워요.\" 하진 씨가 컵을 건넨다. \"다음엔 저희가 컵라면 사 갈게요.\"", "The owner steps in awkwardly. \"The front of my store is clear now. Thank you.\" Hajin hands over a cup. \"We'll come buy cup noodles next time.\""]],
       [["첫 택배를 맡김 선반에 올리고 사무실에 문자를 보낸다", "Put the first parcel on the hold shelf and text the office"], 1, ["\"7층 택배 쉼터 선반에 있어요.\" 답장이 온다. \"고맙습니다! 내일 커피 놓고 갈게요.\" 하진 씨가 웃는다.", "\"Your 7th-floor parcel is on the rest stop shelf.\" A reply: \"Thank you! I'll leave coffee tomorrow.\" Hajin smiles."]],
       [["문만 열어 두고 먼저 돌아간다", "Just unlock the door and head home"], 0, ["새벽 두 시, 난로가 켜진 채 쉼터가 빈다. 다음 날 관리소장님이 규칙 종이에 한 줄을 더 적는다.", "At two a.m., the room is empty with the heater still on. Next day the manager adds another line to the rules."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.hand_warmer) K.bag.ITEMS.hand_warmer = { ic: "🪖", n: ["라이더 손난로", "A rider's hand warmer"], price: 0, buff: 10, d: ["하진 씨가 쉼터 여는 날 나눠 준 손난로. 흔들면 금방 따뜻해진다. 들고 있으면 10분 동안 XP +10%.", "A hand warmer Hajin handed out on opening night. Shake it and it warms right up. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("rid:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("riderrest:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🪖 둔산 상가 앞 편의점에 오토바이 여섯 대가 서 있다. 라이더들이 입김을 분다.", "🪖 Six motorbikes line up outside a Dunsan mall convenience store. The riders breathe fog."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "riderrest"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("hand_warmer", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("라이더 쉼터", "The rider rest stop"));
      if (good) K.life?.add?.("social", 8);
      K.emit("riderRest", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🪖", color: "#fca5a5", t: L("라이더 쉼터", "The rider rest stop"), m: L(`${S.step + 1}/${N}장, 둔산 탄방`, `Chapter ${S.step + 1}/${N}, Dunsan`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "riderrest"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🪖 라이더 쉼터", "🪖 The rider rest stop"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("둔산 상가 지하 쉼터 문에 \"헬멧은 벗고 들어와요\" 종이가 붙어 있다. 맡김 선반 위에 택배 상자 셋과 커피 한 잔.", "The Dunsan mall basement rest stop has a sign: \"Helmets off, come in.\" Three parcels and a coffee sit on the hold shelf."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 둔산 탄방에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Dunsan and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orri:" + S.step + a) - mix("orri:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "riderrest-done";
            p.append(el("p", null, res.gift ? L("헤어질 때 하진 씨가 손난로 하나를 건넨다. \"콜 기다릴 때 이거 하나면 버텨요. 너도 겨울에 써.\"", "As you part, Hajin hands you a hand warmer. \"One of these gets you through the wait. Use it this winter.\"") : L("하진 씨가 헬멧을 들어 인사하고 시동을 건다. 쉼터 난로 불빛이 문틈으로 새어 나온다.", "Hajin lifts the helmet in farewell and starts the bike. The heater's glow leaks through the door.")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.riderRest = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
