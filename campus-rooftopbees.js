/* campus-rooftopbees.js: 🐝 상가 옥상의 꿀벌. 노은 상가 옥상에서 벌을 치는 꽃집 사장님(지어낸 인물)이 민원 때문에 벌통을 옮겨야 하는 사정을 함께 푸는 시내 이야기 다섯 장.
   - 버스로 노은(noeun)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 벌 한 마리 따라 옥상, 2장 관리사무소 민원 쪽지, 3장 주민 꿀 맛보기(친구 부탁), 4장 반석천 꿀벌 정원으로 옮기는 밤, 5장 첫 꿀 나눔.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 noeun_honey(옥상 꿀, 버프).
   이벤트 rooftopBees {step, good, done, warm}
   API: KRPG.rooftopBees = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.rooftopbees.v1"  끄기 ?rooftopbees=0, 시험 ?rooftopbeesany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]rooftopbees=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.rooftopbees.v1", ANY = /[?&]rooftopbeesany=1\b/.test(location.search), PLACE = "noeun";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["노은역 앞 상가 골목. 꿀벌 한 마리가 꽃집 화분 사이를 오가다 계단 위로 사라진다. 따라 올라가니 옥상에 하얀 벌통 셋. 앞치마 두른 꽃집 사장님이 훈연기를 들고 돌아본다. \"어머, 손님이 여기까지.\"", "An arcade alley by Noeun Station. A honeybee drifts between flowerpots at a florist, then vanishes up a stairwell. Up on the roof: three white hives. The florist, in an apron, turns with a smoker in hand. \"Oh, a customer all the way up here.\""],
      [[["가만히 서서 벌들이 드나드는 걸 지켜본다", "Stand still and watch the bees come and go"], 1, ["사장님이 웃는다. \"벌은 가만있는 사람한텐 관심 없어요.\" 벌들이 다리에 노란 꽃가루를 잔뜩 묻히고 돌아온다.", "The florist smiles. \"Bees ignore people who stay calm.\" They return with legs packed in yellow pollen."]],
       [["\"도시 한가운데서 벌을 쳐요?\"", "\"You keep bees right in the city?\""], 1, ["\"가로수랑 공원 꽃이 생각보다 많아요. 아파트 화단도요.\" 사장님이 벌통 뚜껑을 살짝 연다.", "\"There are more street trees and park flowers than you'd think. Apartment flower beds too.\" The florist lifts a hive lid a crack."]],
       [["손을 휘저으며 벌을 쫓는다", "Swat at the bees"], 0, ["벌 몇 마리가 웅웅거리며 따라온다. 사장님이 얼른 연기를 뿜어 준다. \"휘저으면 더 와요.\"", "A few bees follow, buzzing. The florist puffs smoke to calm them. \"Swatting brings more.\""]]]],
    [["다음에 들르니 꽃집 유리문에 쪽지가 붙어 있다. 관리사무소 이름으로 '옥상 벌통 민원 접수, 이달 안 철거 바랍니다.' 사장님이 쪽지를 떼며 웃지만 손이 느리다.", "Next time, a note is taped to the florist's door, from the building office: 'Complaint received about rooftop hives. Please remove within the month.' The florist peels it off with a smile, but slowly."],
      [[["민원 넣은 분이 뭘 걱정하는지 먼저 알아보자고 한다", "Suggest finding out what the complainant is worried about"], 1, ["관리사무소 직원이 귀띔한다. 3층 학원 원장님, 아이들이 쏘일까 봐 걱정이란다. 사장님이 고개를 끄덕인다. \"그럴 만하죠.\"", "The office clerk tips you off: the third-floor academy director worries the kids will get stung. The florist nods. \"Fair enough.\""]],
       [["꿀벌이 도시에 왜 필요한지 정리해 본다", "Write up why cities need honeybees"], 1, ["가로수 열매, 공원 꽃, 텃밭 채소. 사장님이 정리한 종이를 보며 말한다. \"이걸 말로 하려니 어려웠는데.\"", "Street-tree fruit, park flowers, garden vegetables. Looking at your notes the florist says, \"I could never put it into words.\""]],
       [["\"그냥 몰래 두시면 안 돼요?\"", "\"Can't you just keep them quietly?\""], 0, ["\"옆집이랑 척지면 장사 못 해요.\" 사장님이 쪽지를 접어 앞치마에 넣는다.", "\"Fall out with the neighbors and the shop is done.\" The florist folds the note into their apron."]]]],
    [["사장님이 주민들을 꽃집 앞에 불러 꿀 맛보기를 열기로 한다. 학원 원장님도 오신단다. 작은 숟가락은 많은데 사람을 모을 방법이 없다.", "The florist decides to hold a honey tasting outside the shop and invite the residents, the academy director included. Plenty of tiny spoons, but no way to draw a crowd."],
      [[["벌통 사진과 계절별 꿀 색을 판에 붙인다", "Pin up hive photos and the colors of each season's honey"], 1, ["봄 아카시아는 연한 금색, 여름 밤꽃은 짙은 갈색. 지나가던 아이들이 판 앞에 멈춰 선다.", "Spring acacia is pale gold, summer chestnut a deep brown. Passing kids stop in front of the board."]],
       ["friend", 1, ["친구가 '노은 옥상 꿀, 오늘만 공짜' 손팻말을 들고 역 출구에 선다. 반 시간 만에 줄이 상가 끝까지 선다.", "Your friend stands at the station exit with a sign: 'Noeun rooftop honey, free today.' In half an hour the line reaches the end of the arcade."]],
       [["가게 안에서 조용히 기다린다", "Wait quietly inside the shop"], 0, ["몇 사람이 기웃거리다 지나간다. 숟가락이 그대로 남는다.", "A few people peek in and move on. The spoons stay untouched."]]]],
    [["맛보기 날 학원 원장님이 꿀을 맛보고 말한다. \"맛은 좋네요. 그래도 애들이 옥상 문을 열 때가 있어서.\" 사장님이 한참 생각하더니 반석천 둑의 꿀벌 정원 이야기를 꺼낸다. 옮기려면 벌들이 다 들어온 밤에 해야 한다.", "On tasting day the academy director tries the honey. \"It's good. But the kids open the roof door sometimes.\" After a long pause, the florist mentions a bee garden on the Banseokcheon embankment. Moving hives has to happen at night, once every bee is home."],
      [[["밤에 벌통 입구 막는 걸 돕겠다고 한다", "Offer to help seal the hive entrances at night"], 1, ["해가 지고 벌들이 다 들어오자 둘이서 입구에 망을 댄다. 벌통이 따뜻하게 웅웅거린다. 원장님이 아래서 손전등을 비춰 준다.", "After dark, with every bee home, you two tape mesh over the entrances. The hives hum, warm to the touch. The director holds a flashlight from below."]],
       [["낮에 서둘러 옮기자고 한다", "Suggest hurrying to move them in daytime"], 0, ["\"낮엔 밖에 나간 애들이 집을 잃어요.\" 사장님이 고개를 젓는다.", "\"In daytime the foragers out in the field lose their home.\" The florist shakes their head."]],
       [["원장님께 아이들과 정원 견학을 제안한다", "Suggest the director bring the kids to the garden"], 1, ["원장님이 눈을 동그랗게 뜬다. \"쏘일 걱정 없이 보는 거면 좋죠.\" 민원 쪽지가 견학 신청서로 바뀐다.", "The director's eyes widen. \"If they can watch without getting stung, sure.\" The complaint note turns into a field-trip sign-up."]]]],
    [["반석천 꿀벌 정원에 벌통 셋이 나란히 섰다. 첫 꿀을 뜨는 날, 학원 아이들이 망 모자를 쓰고 줄지어 서 있다. 사장님이 꿀 병에 이름표를 붙인다. '노은 옥상 출신.'", "Three hives stand in a row in the Banseokcheon bee garden. On the first harvest day, the academy kids line up in veiled hats. The florist labels the jars: 'Originally from a Noeun rooftop.'"],
      [[["아이들에게 꿀 뜨는 판을 들어 보게 한다", "Let the kids hold up a honey frame"], 1, ["판 위로 꿀이 햇빛에 반짝인다. 원장님이 제일 크게 박수를 친다. 사장님이 작은 병 하나를 내민다. \"학생 몫.\"", "Honey glints in the sun on the frame. The director claps loudest. The florist holds out a small jar. \"Your share.\""]],
       [["옥상 자리에 꽃 화분을 놓자고 한다", "Suggest putting flowerpots where the hives were"], 1, ["\"벌들이 옛집 들르러 오겠네.\" 사장님이 웃으며 꽃모종 상자를 챙긴다.", "\"The bees will drop by their old home.\" Laughing, the florist grabs a tray of seedlings."]],
       [["꿀값부터 묻는다", "Ask what the honey costs first"], 0, ["\"오늘은 다 나눠요.\" 사장님이 웃으며 병을 아이들 손에 쥐여 준다.", "\"Today it all gets shared.\" The florist smiles and presses jars into the kids' hands."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.noeun_honey) K.bag.ITEMS.noeun_honey = { ic: "🍯", n: ["노은 옥상 꿀", "Noeun rooftop honey"], price: 0, buff: 10, d: ["꽃집 사장님이 나눠 준 첫 꿀. 들고 있으면 10분 동안 XP +10%.", "The first honey, shared by the florist. Hold it for +10% XP for 10 minutes."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("rooftopbees1:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("rooftopbees2:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🐝 노은 상가 계단으로 꿀벌 한 마리가 올라간다.", "🐝 A honeybee drifts up a Noeun arcade stairwell."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "rooftopbees"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("noeun_honey", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("상가 옥상의 꿀벌", "Bees on the arcade roof"));
      if (good) K.life?.add?.("social", 8);
      K.emit("rooftopbees", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🐝", color: "#d9a521", t: L("상가 옥상의 꿀벌", "Bees on the arcade roof"), m: L(`${S.step + 1}/${N}장, 노은`, `Chapter ${S.step + 1}/${N}, Noeun`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "rooftopbees"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, "🐝 " + L("상가 옥상의 꿀벌", "Bees on the arcade roof"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("꽃집 옥상엔 이제 꽃 화분이 있고, 반석천 둑엔 벌통 셋이 웅웅거린다.", "Flowerpots fill the florist's roof now, and three hives hum on the Banseokcheon embankment."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 노은에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Noeun and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("rooftopbees3:" + S.step + a) - mix("rooftopbees3:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "rooftopbees-done";
            p.append(el("p", null, res.gift ? L("옥상 꿀 한 병을 가방에 넣었다. \"벌들이 학생 덕에 이사 잘 했대요.\"", "You tuck a jar of rooftop honey into your bag. \"The bees say thanks for the smooth move.\"") : L("반석천 둑에서 벌들이 꽃 사이를 오간다. 아이들 웃음소리가 들린다.", "Bees drift between flowers on the embankment. You can hear the kids laughing.")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.rooftopBees = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
