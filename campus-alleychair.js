/* campus-alleychair.js: 🛋️ 골목 의자 서른 개. 유성 시장 오르막 골목을 보행기로 오르며 다섯 번을 쉬어 가는 육 할머니(지어낸 인물)와, 버려진 의자를 고쳐 골목마다 쉬어 갈 자리를 놓는 시내 이야기 다섯 장.
   - 버스로 유성 도심(yuseong-center)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 다섯 번 쉬는 길, 2장 버려진 의자, 3장 가게 앞 걱정, 4장 장맛비, 5장 의자 지도. 2장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 chair_tag(첫 의자에 달았던 나무 이름표, 버프).
   이벤트 alleyChair {step, good, done, warm}
   API: KRPG.alleyChair = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.alleychair.v1"  끄기 ?alleychair=0, 시험 ?alleychairany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]alleychair=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.alleychair.v1", ANY = /[?&]alleychairany=1\b/.test(location.search), PLACE = "yuseong-center";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["유성 시장으로 오르는 골목. 육 할머니가 보행기 좌석에 걸터앉아 숨을 고른다. \"집에서 시장까지 오백 미터. 다섯 번 쉬어. 근데 앉을 데가 없어서 이 보행기에 앉지. 이게 자꾸 굴러가.\"", "The uphill alley to the Yuseong market. Grandma Yuk perches on the seat of a rolling walker, catching their breath. \"Five hundred meters from home to market. I rest five times. But there's nowhere to sit, so I sit on this thing. It keeps rolling away.\""],
      [[["할머니와 같이 걸으며 어디서 쉬는지 하나씩 세어 본다", "Walk with Grandma and note each place they stop to rest"], 1, ["약국 앞 계단, 전봇대, 세탁소 셔터, 버스 정류장, 꽃집 화분 턱. 다섯 군데 중 제대로 앉을 데는 정류장 하나다. 할머니가 웃는다. \"꽃집 화분 턱이 제일 편해. 사장님이 싫어하지만.\"", "The pharmacy steps, a utility pole, the dry cleaner's shutter, the bus stop, the ledge of a flower shop planter. Of the five, only the bus stop has a real seat. Grandma laughs. \"The planter ledge is the comfiest. The owner hates it, though.\""]],
       [["장바구니를 들어 드리고 보행기 브레이크를 꽉 잠가 드린다", "Carry the shopping bag and lock the walker's brakes tight"], 1, ["브레이크가 걸리자 보행기가 멈춘다. 할머니가 한숨 놓는다. \"이거 잠그는 걸 몰랐네.\" 장바구니를 든 채 시장까지 같이 간다. 쉬는 곳마다 할머니가 이웃 이야기를 하나씩 들려준다.", "With the brakes on, the walker stays put. Grandma exhales. \"Didn't know these locked.\" You carry the bag all the way to market. At every stop, Grandma tells you about a different neighbor."]],
       [["시장까지 택시를 타시라고 한다", "Suggest taking a taxi to the market"], 0, ["할머니가 고개를 젓는다. \"오백 미터 가는데 택시를 어떻게 불러. 기사님이 싫어해. 그리고 걸어야 다리가 안 굳어.\"", "Grandma shakes their head. \"Call a taxi for five hundred meters? Drivers hate that. Besides, I have to walk or my legs stiffen.\""]]]],
    [["\"동네에 버려지는 의자가 얼마나 많은데. 이사 갈 때마다 멀쩡한 걸 내놔.\" 할머니가 골목 끝 전봇대를 가리킨다. 대형 폐기물 스티커가 붙은 나무 의자 둘이 서 있다.", "\"So many chairs get thrown out around here. Every move, perfectly good ones go out.\" Grandma points to a pole at the end of the alley. Two wooden chairs sit there with bulky-waste stickers on them."],
      [[["폐기물 스티커 붙은 의자 주인을 찾아 허락받고 모은다", "Track down the owners of stickered chairs, get permission, and collect them"], 1, ["\"가져가요, 고맙죠.\" 일주일 만에 의자 열넷이 모인다. 등받이 나무 의자, 플라스틱 의자, 사무실 의자 하나. 할머니 집 마당이 의자로 가득 찬다. 할머니가 하나씩 앉아 본다. \"이건 높고, 이건 딱 좋다.\"", "\"Take them, thanks!\" In a week, fourteen chairs: wooden ones with backs, plastic ones, one office chair. Grandma's yard fills up. Grandma tries each one. \"Too high. This one's just right.\""]],
       ["friend", 1, ["친구가 학교 목공 동아리를 데려온다. 흔들리는 다리에 쐐기를 박고, 사포질하고, 등받이를 새로 단다. \"어르신 키에 맞게 다리를 3센티 잘랐어요.\" 할머니가 앉아 보더니 박수를 친다.", "Your friend brings the campus woodworking club. They wedge wobbly legs, sand, attach new backs. \"We trimmed the legs three centimeters for your height.\" Grandma sits down and claps."]],
       [["구청에 골목 벤치를 놓아 달라고 민원을 넣는다", "File a request with the district office for alley benches"], 0, ["답장: \"검토 결과 내후년 예산에 반영하겠습니다.\" 할머니가 웃는다. \"내후년이면 내가 걸을 수 있으려나.\"", "The reply: \"Under review; will be considered for the budget the year after next.\" Grandma laughs. \"Who knows if I'll still be walking by then.\""]]]],
    [["의자를 놓으려는데 반대가 나온다. 꽃집 사장님: \"가게 앞에 놓으면 화분을 못 내놔요.\" 주민 하나: \"밤에 의자에서 술판 벌어지면 어떡해요.\"", "Time to place the chairs, but there's pushback. The flower shop owner: \"If you put one out front, I can't set out my pots.\" A resident: \"What if people drink on them at night?\""],
      [[["가게마다 원하는 곳만 의자를 '입양'해서 가게 주인이 자리와 시간을 정하게 한다", "Let each shop 'adopt' a chair only if they want, choosing the spot and hours themselves"], 1, ["꽃집 사장님이 머뭇거리다 말한다. \"화분 옆이면 괜찮아요. 꽃 보는 사람이 많아질 테니.\" 골목 가게 열하나가 의자를 하나씩 입양한다. 세탁소는 셔터 옆, 약국은 계단 위.", "The flower shop owner hesitates, then says, \"Next to the pots is fine. More people looking at flowers.\" Eleven shops each adopt a chair. The dry cleaner puts theirs by the shutter, the pharmacy at the top of the steps."]],
       [["접이식 의자로 바꾸고 '밤 열 시 이후엔 접어 주세요' 팻말을 단다", "Swap in folding chairs with signs: 'Please fold after 10 p.m.'"], 1, ["팻말 아래 작은 글씨: \"쉬어 가세요. 다음 사람도 쉬게 접어 주세요.\" 밤 열 시, 골목 의자들이 하나씩 접혀 벽에 기대 있다. 술판 걱정하던 주민이 고개를 끄덕인다.", "In small print under the sign: \"Rest here. Fold it so the next person can too.\" At ten, the alley chairs stand folded against the walls, one by one. The worried resident nods."]],
       [["빈자리면 아무 데나 놓자고 한다", "Just put them in any open spot"], 0, ["다음 날 꽃집 앞 의자가 골목 구석으로 치워져 있다. 세탁소 앞 의자엔 \"치워 주세요\" 쪽지가 붙었다.", "The next day the chair outside the flower shop has been shoved into a corner. The one by the dry cleaner has a note: \"Please remove.\""]]]],
    [["장마. 사흘 내리 비가 오자 나무 의자들 다리가 불고 플라스틱 의자 하나가 금이 갔다. 할머니가 젖은 의자를 쓰다듬는다. \"의자도 사람처럼 돌봐 줘야 해.\"", "Rainy season. After three days of downpour, the wooden chairs' legs swell and a plastic one cracks. Grandma strokes a wet chair. \"Chairs need looking after, same as people.\""],
      [[["목공 동아리와 방수 칠을 하고, 의자마다 돌보는 '의자 지기'를 정한다", "Waterproof the chairs with the woodworking club and assign a 'chair keeper' to each one"], 1, ["의자 지기 명단에 꽃집 사장님, 세탁소, 중학생 둘, 할머니. 비 오는 날 아침이면 의자 지기들이 자기 의자를 처마 밑으로 옮긴다. 장마가 끝나도 의자 서른 개가 멀쩡하다.", "The keeper list: the flower shop owner, the dry cleaner, two middle schoolers, Grandma. On rainy mornings, each keeper moves their chair under the eaves. When the rains end, all thirty chairs are fine."]],
       [["의자 등받이마다 이름과 돌보는 가게를 새긴 나무 이름표를 단다", "Hang a wooden name tag on every chair with its name and the shop that looks after it"], 1, ["\"꽃집 의자, 이름은 해바라기.\" \"약국 의자, 이름은 쌍화탕.\" 아이들이 이름 붙인 의자 찾기 놀이를 시작한다. 망가지면 누구한테 말해야 할지 모두가 안다.", "\"Flower shop chair, name: Sunflower.\" \"Pharmacy chair, name: Ginger Tea.\" Kids start a game of finding all the named chairs. When one breaks, everyone knows whom to tell."]],
       [["비닐만 씌워 두고 장마 끝날 때까지 둔다", "Cover them with plastic and leave them till the rains end"], 0, ["비닐 속에 물이 고인다. 장마가 끝나자 나무 의자 셋이 썩어 있다. 할머니가 썩은 다리를 오래 만진다.", "Water pools under the plastic. When the rains end, three wooden chairs have rotted. Grandma runs a hand over a rotten leg for a long time."]]]],
    [["가을 장날 아침. 골목 오백 미터에 의자 서른 개. 육 할머니가 보행기를 밀고 나선다. 오늘은 쉬는 곳마다 진짜 의자가 있다.", "Market-day morning in autumn. Thirty chairs line five hundred meters of alley. Grandma Yuk sets off pushing the walker. Today, every resting spot has a real chair."],
      [[["의자 서른 개 위치를 그린 '쉬어 가는 길' 지도를 만들어 경로당과 보건소에 붙인다", "Make a 'Resting Route' map of all thirty chairs and post it at the seniors' center and health clinic"], 1, ["지도에 의자 서른 개, 이름, 그늘 있는 곳, 화장실. 보건소 간호사가 지도를 보더니 하나 더 달라고 한다. \"무릎 아픈 분들께 산책 처방으로 드릴게요.\"", "Thirty chairs on the map, with names, shady spots, restrooms. A nurse at the health clinic asks for another copy. \"I'll prescribe it as a walking route for patients with bad knees.\""]],
       [["할머니와 같이 걸으며 첫 의자에 할머니 이름 이름표를 단다", "Walk with Grandma and hang a name tag with Grandma's name on the very first chair"], 1, ["\"육 할머니 의자. 여기서부터 쉬어 가세요.\" 할머니가 이름표를 만지며 웃는다. \"내 이름이 의자에 붙을 줄이야.\" 그날 할머니는 시장까지 두 번만 쉬었다. 의자가 편해서 오래 앉아 있었을 뿐이다.", "\"Grandma Yuk's Chair. Rest starts here.\" Grandma touches the tag and laughs. \"Never thought my name would end up on a chair.\" That day Grandma only rested twice on the way to market, and lingered only because the chairs were comfy."]],
       [["의자 놓기가 끝났으니 할머니께 인사만 드리고 간다", "The chairs are out; say goodbye to Grandma and go"], 0, ["할머니가 첫 의자에 앉아 손을 흔든다. 다음 의자까지 같이 걷자는 말은 나오지 않았다.", "Grandma waves from the first chair. Neither of you suggests walking to the next one together."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.chair_tag) K.bag.ITEMS.chair_tag = { ic: "🛋️", n: ["의자 나무 이름표", "A wooden chair tag"], price: 0, buff: 10, d: ["유성 시장 골목 첫 의자에 달았던 나무 이름표. 들고 있으면 10분 동안 XP +10%.", "The wooden name tag from the first chair in the Yuseong market alley. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("all:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("alleychair:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🛋️ 유성 시장 오르막 골목, 보행기 좌석에 걸터앉아 숨을 고르는 사람이 있다.", "🛋️ On the uphill alley to the Yuseong market, someone perches on a rolling walker's seat to catch their breath."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "alleychair"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("chair_tag", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("골목 의자 서른 개", "Thirty chairs in the alley"));
      if (good) K.life?.add?.("social", 8);
      K.emit("alleyChair", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🛋️", color: "#d9f99d", t: L("골목 의자 서른 개", "Thirty chairs in the alley"), m: L(`${S.step + 1}/${N}장, 유성 시장 오르막 골목`, `Chapter ${S.step + 1}/${N}, Uphill alley to Yuseong market`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "alleychair"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🛋️ 골목 의자 서른 개", "🛋️ Thirty chairs in the alley"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("유성 시장 오르막 골목에 이름표 단 의자 서른 개가 놓여 있다. 첫 의자 이름표엔 \"육 할머니 의자. 여기서부터 쉬어 가세요.\"", "Thirty name-tagged chairs line the uphill alley to the Yuseong market. The first one reads \"Grandma Yuk's Chair. Rest starts here.\""))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 유성 도심에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Yuseong and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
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
            p.id = "alleychair-done";
            p.append(el("p", null, res.gift ? L("육 할머니가 남은 나무 이름표 하나를 건넨다. \"기숙사 의자에 달아. 네 이름 써서.\"", "Grandma Yuk hands you a spare wooden tag. \"Hang it on your dorm chair, with your name on it.\"") : L("육 할머니가 해바라기 의자에 앉아 손을 흔든다. \"다음 장날 또 와.\"", "Grandma Yuk waves from the Sunflower chair. \"Come back next market day.\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.alleyChair = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
