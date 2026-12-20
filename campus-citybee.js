/* campus-citybee.js: 🪺 공단 옥상 꿀벌. 관평 테크노밸리 공장 옥상에서 벌통 두 개를 키우는 품질팀 문 반장님(지어낸 인물)과, 꽃 없는 공단에 꿀벌 길을 내는 시내 이야기 다섯 장.
   - 버스로 관평 전민(gwanpyeong-jeonmin)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 힘없는 벌, 2장 꽃길 만들기, 3장 옆 공장 걱정, 4장 뜨거운 옥상, 5장 첫 꿀 나눔. 2장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 wax_candle(반장님이 준 밀랍 초, 버프).
   이벤트 cityBee {step, good, done, warm}
   API: KRPG.cityBee = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.citybee.v1"  끄기 ?citybee=0, 시험 ?citybeeany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]citybee=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.citybee.v1", ANY = /[?&]citybeeany=1\b/.test(location.search), PLACE = "gwanpyeong-jeonmin";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["관평 테크노밸리, 3층짜리 공장 옥상. 하얀 벌통 두 개 앞에 작업복 차림 반장님이 쪼그려 앉아 있다. \"벌들이 영 기운이 없어. 나갔다가 빈손으로 와.\"", "A three-story factory rooftop in the Gwanpyeong tech valley. A supervisor in work clothes crouches in front of two white hives. \"The bees have no energy. They go out and come back empty.\""],
      [[["벌이 어느 쪽으로 날아가는지 한참 지켜본다", "Watch for a while to see which way the bees fly"], 1, ["벌들이 공단 너머 하천 둑 쪽으로만 간다. 멀다. 문 반장님: \"저기까지 가야 꽃이 있구나. 공단엔 잔디뿐이니.\"", "The bees all head past the industrial park toward the stream bank. Far. Supervisor Moon: \"That's where the flowers are. The park is all lawn.\""]],
       [["반장님과 공단 둘레를 걸으며 꽃 핀 곳을 찾아본다", "Walk the park's edge with the supervisor, looking for flowers"], 1, ["화단은 다 회양목, 잔디는 매주 깎는다. 꽃은 담장 밑 민들레 몇 송이뿐. 반장님이 수첩에 적는다. \"꽃이 없는 거였네.\"", "Every planter is boxwood, the lawn is mowed weekly. The only flowers are a few dandelions under a wall. The supervisor jots it down. \"So there just aren't any flowers.\""]],
       [["설탕물을 넉넉히 부어 주자고 한다", "Suggest pouring in plenty of sugar water"], 0, ["반장님이 고개를 젓는다. \"그건 급할 때나 하는 거야. 꿀이 아니라 설탕이 차.\"", "The supervisor shakes their head. \"That's for emergencies. You'd fill the combs with sugar, not honey.\""]]]],
    [["문 반장님: \"꽃을 심어야 하는데, 공장마다 화단 주인이 달라. 내 말은 안 들어.\"", "Supervisor Moon: \"We need flowers, but every factory owns its own planter. Nobody listens to me.\""],
      [[["봄 유채, 여름 해바라기, 가을 메밀로 이어지는 꽃 달력을 그려 공장마다 화단 한 칸씩만 부탁한다", "Draw a flower calendar, spring canola to summer sunflowers to autumn buckwheat, and ask each factory for just one planter square"], 1, ["한 칸이면 해 볼 만하다며 일곱 곳이 손을 든다. 점심 산책하던 직원들이 \"꽃 달력 우리 거 언제 펴요?\" 하고 묻는다.", "Seven factories agree, since it's only one square. Employees on lunch walks start asking, \"When does our square bloom?\""]],
       ["friend", 1, ["친구가 원예 동아리에서 남은 꿀풀 씨앗을 한 봉지 가득 들고 온다. \"이거 벌이 제일 좋아하는 거래.\" 반장님이 봉지를 두 손으로 받는다.", "Your friend brings a full bag of leftover bee-friendly seeds from a gardening club. \"These are bees' favorite.\" The supervisor takes the bag in both hands."]],
       [["꽃 화분을 사서 옥상에 잔뜩 놓자고 한다", "Suggest buying lots of potted flowers for the roof"], 0, ["화분 열 개로는 벌 몇 마리 점심밖에 안 된다. 반장님: \"옥상이 꽃밭이 될 순 없지.\"", "Ten pots feed only a few bees lunch. The supervisor: \"The roof can't become a meadow.\""]]]],
    [["옆 공장 직원이 옥상 난간 너머로 부른다. \"우리 직원들 벌 무서워해요. 쏘이면 어떡해요?\"", "A worker from the next factory calls over the rooftop railing. \"Our staff are scared of the bees. What if someone gets stung?\""],
      [[["벌통 입구를 옆 공장 반대쪽으로 돌리고, 물그릇을 옥상 안쪽에 둔다", "Turn the hive entrances away from the next factory and put the water dish on the inside of the roof"], 1, ["벌들이 난간을 넘지 않고 안쪽으로만 오간다. 이튿날 옆 공장 직원이 \"정말 안 오네요\" 하며 손을 흔든다.", "The bees stop crossing the railing and stay on the inside. Next day the worker waves. \"They really don't come over.\""]],
       [["옆 공장 사람들을 벌 보는 날에 초대해 망사 모자를 씌워 준다", "Invite the next factory over for a bee-watching day with mesh hats"], 1, ["망사 모자를 쓴 직원 넷이 벌통 앞에 선다. 반장님이 판을 들어 올리자 \"생각보다 얌전하네\" 하는 소리가 나온다.", "Four workers in mesh hats stand before the hive. When the supervisor lifts a frame, someone says, \"Calmer than I thought.\""]],
       [["\"꿀벌은 웬만하면 안 쏴요\" 하고 넘긴다", "Say, \"Honeybees hardly ever sting\""], 0, ["옆 공장 직원 표정이 굳는다. \"웬만하면요?\"", "The worker's face stiffens. \"Hardly ever?\""]]]],
    [["한여름. 옥상 바닥이 달아오른다. 벌들이 벌통 입구에 매달려 날개로 부채질을 한다. 반장님 이마에 땀이 맺힌다. \"속이 너무 더운 거야.\"", "Midsummer. The rooftop concrete bakes. Bees cling to the hive entrance fanning their wings. Sweat beads on the supervisor's forehead. \"It's too hot inside.\""],
      [[["벌통 위에 그늘막을 치고, 물 접시에 벌이 앉을 돌을 띄운다", "Rig a shade over the hives and float stones in the water dish for the bees to land on"], 1, ["그늘이 지자 부채질하던 벌들이 하나둘 안으로 들어간다. 돌 위에 벌들이 줄지어 물을 마신다.", "Once in shade, the fanning bees go back inside. A line of bees drinks from the stones."]],
       [["해가 진 뒤 벌통을 물탱크 그늘 쪽으로 조금씩 옮기자고 한다", "Suggest moving the hives a little at a time toward the water tank's shade after dark"], 1, ["밤마다 한 걸음씩. 사흘 만에 벌통이 물탱크 그늘에 자리를 잡는다. 벌들이 집을 잃지 않는다.", "One step each night. In three days the hives settle in the tank's shade, and the bees never lose their way home."]],
       [["한낮에 뚜껑을 열어 바람을 넣자고 한다", "Suggest opening the lids at midday to let air in"], 0, ["뚜껑을 들자 벌들이 우르르 날아오른다. 반장님이 급히 덮는다. \"벌집은 사람 집이 아니야.\"", "The bees burst out the moment the lid lifts. The supervisor slams it shut. \"A hive isn't a house.\""]]]],
    [["가을. 메밀꽃이 공단 화단마다 하얗다. 반장님이 첫 꿀을 뜬다. 병이 스무 개. \"이거 어떻게 나눌까.\"", "Autumn. Buckwheat blooms white in every planter in the park. The supervisor harvests the first honey: twenty jars. \"How should we share these?\""],
      [[["병마다 꽃을 심어 준 공장 이름을 적어 그 공장에 돌려준다", "Label each jar with the factory that planted flowers and give it back to them"], 1, ["\"3공장 화단 꿀\", \"정밀 공장 메밀 꿀\". 직원들이 자기 화단 이름이 붙은 병을 들고 사진을 찍는다.", "\"Plant 3 planter honey,\" \"Precision factory buckwheat honey.\" Workers take photos holding the jar with their own planter's name."]],
       [["첫 병은 벌을 무서워하던 옆 공장에 가져간다", "Take the first jar to the next factory that was scared of the bees"], 1, ["옆 공장 직원이 병을 받아 들고 웃는다. \"내년엔 우리도 화단 두 칸 할게요.\"", "The worker takes the jar and laughs. \"Next year we'll do two squares.\""]],
       [["다 팔아서 벌통을 늘리자고 한다", "Suggest selling it all to buy more hives"], 0, ["반장님이 병을 쓰다듬는다. \"꽃이 먼저 늘어야 벌통도 늘지.\"", "The supervisor pats a jar. \"The flowers have to grow first, then the hives.\""]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.wax_candle) K.bag.ITEMS.wax_candle = { ic: "🪺", n: ["밀랍 초", "A beeswax candle"], price: 0, buff: 10, d: ["문 반장님이 공단 첫 꿀을 뜨고 남은 밀랍으로 만든 작은 초. 켜면 메밀꽃 냄새가 난다. 들고 있으면 10분 동안 XP +10%.", "A small candle from the wax left after the first harvest. It smells of buckwheat when lit. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("cit:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("citybee:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🪺 관평 공장 옥상에서 벌 소리가 웅웅 들린다.", "🪺 A low buzz drifts down from a Gwanpyeong factory rooftop."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "citybee"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("wax_candle", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("공단 옥상 꿀벌", "Rooftop bees in the tech valley"));
      if (good) K.life?.add?.("social", 8);
      K.emit("cityBee", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🪺", color: "#facc15", t: L("공단 옥상 꿀벌", "Rooftop bees in the tech valley"), m: L(`${S.step + 1}/${N}장, 관평 전민`, `Chapter ${S.step + 1}/${N}, Gwanpyeong`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "citybee"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🪺 공단 옥상 꿀벌", "🪺 Rooftop bees in the tech valley"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("관평 공단 화단마다 꽃 달력 팻말이 꽂혀 있다. 벌들이 화단과 옥상 사이를 바쁘게 오간다.", "Every planter in the Gwanpyeong park has a flower calendar sign. Bees shuttle busily between planters and the roof."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 관평 전민에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Gwanpyeong and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orci:" + S.step + a) - mix("orci:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "citybee-done";
            p.append(el("p", null, res.gift ? L("헤어질 때 반장님이 작은 초 하나를 건넨다. \"밀랍으로 만든 거야. 켜면 메밀꽃 냄새가 나.\"", "As you leave, the supervisor hands you a small candle. \"Made from the wax. It smells like buckwheat when you light it.\"") : L("반장님이 망사 모자를 벗어 흔든다. 옥상에서 벌 소리가 낮게 이어진다.", "The supervisor waves the mesh hat. The bees hum on over the roof.")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.cityBee = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
