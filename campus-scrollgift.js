/* campus-scrollgift.js: ㊗️ 한 글자씩 족자. 갈마동 표구사 변 사장님(지어낸 인물)과, 졸업을 앞둔 초등학교 6학년 한 반이 육 년 동안 밥을 해 준 급식실 조리사님들께 드릴 족자를 한 글자씩 쓰는 시내 이야기 다섯 장.
   - 버스로 월평 갈마(wolpyeong-galma)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 표구사 유리문, 2장 글자 고르기, 3장 번지는 먹, 4장 숨긴 글자, 5장 급식실 앞 전달. 2장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 silk_scrap(사장님이 준 비단 자투리, 버프).
   이벤트 scrollGift {step, good, done, warm}
   API: KRPG.scrollGift = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.scrollgift.v1"  끄기 ?scrollgift=0, 시험 ?scrollgiftany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]scrollgift=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.scrollgift.v1", ANY = /[?&]scrollgiftany=1\b/.test(location.search), PLACE = "wolpyeong-galma";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["갈마동 골목 표구사. 유리문 안에 족자와 액자가 빼곡하다. 초등학생 셋이 문 앞에서 서로 등을 민다. \"네가 말해.\" \"아니 반장이 말해.\" 안에서 앞치마를 두른 사장님이 문을 연다.", "A framing shop in a Galma-dong alley, its glass door crowded with scrolls and frames. Three grade schoolers push each other toward the door. \"You say it.\" \"No, the class president says it.\" The owner, in an apron, opens the door."],
      [[["아이들 옆에 서서 무슨 일인지 들어 준다", "Stand beside the kids and listen"], 1, ["\"졸업 선물이요. 급식실 조리사님들한테요. 육 년 동안 밥 해 주셨는데 아무도 고맙다고 안 했어요.\" 변 사장님이 앞치마를 벗는다. \"들어와.\"", "\"It's a graduation gift. For the cafeteria cooks. They fed us for six years and nobody ever said thanks.\" Owner Byeon takes off the apron. \"Come in.\""]],
       [["\"족자 하나에 얼마예요?\" 하고 대신 묻는다", "Ask for them, \"How much is a scroll?\""], 1, ["아이들이 모은 돈을 꺼낸다. 이만 삼천 원. 사장님이 동전까지 세어 보고 웃는다. \"딱 맞네. 종이랑 먹은 너희가 사 와.\"", "The kids pull out their savings: 23,000 won. The owner counts down to the coins and smiles. \"Exactly enough. You bring the paper and ink.\""]],
       [["액자 가게는 비싸니 문구점에 가 보라고 한다", "Say framing shops are pricey and suggest a stationery store"], 0, ["아이들이 고개를 숙이고 돌아선다. 사장님이 \"얘들아\" 하고 부르는 소리가 늦게 들린다.", "The kids turn away, heads down. The owner's \"Hey, kids\" comes a moment too late."]]]],
    [["표구사 작업대 앞. 반 아이들은 스물넷인데 족자에 들어갈 글자는 한 줄이다. 반장: \"다 같이 쓰고 싶은데, 어떻게 해요?\"", "At the shop's work table. There are twenty-four kids in the class but only one line on the scroll. The class president: \"We all want to write. How?\""],
      [[["스물네 글자짜리 문장을 같이 지어 한 사람이 한 글자씩 쓰자고 한다", "Compose a twenty-four-character sentence together, one character per kid"], 1, ["\"육 년 동안 따뜻한 밥 고맙습니다 우리는 컸어요 맛있었어요\" 손가락으로 세어 보니 꼭 스물넷이다. 아이들이 환호한다.", "They work out a sentence of thanks for six years of warm meals. Counted on fingers, it's exactly twenty-four. The kids cheer."]],
       ["friend", 1, ["친구가 반 아이들이 좋아한 급식 메뉴를 하나씩 적어 족자 테두리에 작게 그려 넣자고 한다. 카레, 짜장, 미역국. 사장님이 \"테두리는 내가 비단으로 감쌀게\" 한다.", "Your friend suggests each kid draw a favorite cafeteria dish small around the border. Curry, black-bean noodles, seaweed soup. The owner says, \"I'll wrap the border in silk.\""]],
       [["글씨 잘 쓰는 아이 하나가 다 쓰자고 한다", "Suggest the kid with the best handwriting write it all"], 0, ["스물셋이 조용해진다. 반장이 \"그럼 우리 선물이 아니잖아\" 하고 중얼거린다.", "Twenty-three kids go quiet. The class president mutters, \"Then it's not our gift.\""]]]],
    [["첫 연습. 화선지에 붓을 대자마자 먹이 번져 동그란 얼룩이 된다. 아이들이 \"으악\" 한다. 사장님: \"다들 먹을 너무 많이 찍어.\"", "First practice. The moment the brush touches rice paper, the ink bleeds into a blob. The kids groan. The owner: \"Everyone's loading too much ink.\""],
      [[["붓을 벼루 가장자리에 두 번 훑고 쓰는 법을 사장님께 배워 같이 따라 한다", "Learn from the owner to wipe the brush twice on the inkstone edge, and copy along"], 1, ["두 번 훑자 획이 또렷해진다. 아이 하나가 자기 글자를 들어 올린다. \"번지지 않았어!\"", "Two wipes and the strokes come out crisp. One kid holds up a character. \"It didn't bleed!\""]],
       [["신문지에 먼저 열 번씩 써 보고 화선지로 옮기자고 한다", "Suggest ten tries each on newspaper before the rice paper"], 1, ["표구사 바닥이 신문지로 덮인다. 열 번째 글자부터 다들 손이 덜 떨린다.", "The shop floor is covered in newspaper. By the tenth try, hands shake less."]],
       [["사인펜으로 쓰고 붓글씨처럼 꾸미자고 한다", "Suggest writing in marker and styling it like brushwork"], 0, ["사장님이 고개를 젓는다. \"그건 표구해도 사인펜이야.\"", "The owner shakes their head. \"Frame it all you want, it's still marker.\""]]]],
    [["다들 한 글자씩 썼는데 한 장이 빈다. '밥' 자를 맡은 아이가 자기 종이를 가방에 숨겼다. \"비뚤어서 망칠까 봐요.\"", "Everyone has written a character except one. The kid assigned '밥' (rice) hid their sheet in a backpack. \"It's crooked. I'll ruin it.\""],
      [[["숨긴 종이를 같이 펴 보고, 비뚤어도 자기 글씨라서 좋은 거라고 말해 준다", "Open the hidden sheet together and say crooked is fine because it's theirs"], 1, ["펴 보니 '밥' 자가 숟가락처럼 기울어 있다. 사장님이 웃는다. \"이게 제일 밥 같네.\" 아이가 종이를 내민다.", "Unfolded, the character leans like a spoon. The owner laughs. \"Looks the most like a meal of them all.\" The kid hands it over."]],
       [["사장님께 그 아이 옆에 앉아 한 번만 손을 잡고 같이 써 달라고 부탁한다", "Ask the owner to sit beside the kid and guide their hand once"], 1, ["사장님 손이 아이 손등에 얹힌다. 첫 획만 같이 긋고 손을 뗀다. 나머지는 아이 혼자 쓴다.", "The owner's hand rests on the kid's. They draw the first stroke together, then let go. The kid finishes alone."]],
       [["그 글자만 사장님이 대신 써 주자고 한다", "Suggest the owner just write that character"], 0, ["아이 얼굴이 빨개진다. 족자엔 스물셋의 글씨와 어른 글씨 하나가 남는다.", "The kid turns red. The scroll ends up with twenty-three kids' characters and one grown-up's."]]]],
    [["졸업식 전날, 급식실 앞. 비단 테두리를 두른 족자를 아이 둘이 양쪽에서 든다. 조리사님 다섯이 고무장갑을 낀 채 나온다.", "The day before graduation, outside the cafeteria. Two kids hold the silk-bordered scroll by its ends. Five cooks come out still in rubber gloves."],
      [[["아이들이 자기가 쓴 글자 앞에 한 명씩 서서 차례로 읽게 한다", "Have each kid stand at their own character and read it in turn"], 1, ["스물네 목소리가 한 글자씩 이어진다. '밥' 자에서 아이가 크게 외친다. 조리사님 하나가 고무장갑으로 눈가를 닦는다.", "Twenty-four voices, one character each. At '밥', the kid shouts it out. One cook wipes their eyes with a rubber glove."]],
       [["족자를 급식실 배식대 위에 걸 자리를 같이 찾는다", "Find a spot to hang the scroll above the serving line"], 1, ["배식대 위 빈 벽에 족자가 걸린다. 조리사님: \"내년 애들도 이거 보면서 밥 먹겠네.\"", "The scroll goes up on the blank wall above the serving line. A cook: \"Next year's kids will eat looking at this.\""]],
       [["사진만 찍고 얼른 교실로 돌아가자고 한다", "Suggest a quick photo and back to class"], 0, ["찰칵. 조리사님들이 고개를 끄덕이고 다시 급식실로 들어간다.", "Click. The cooks nod and go back into the kitchen."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.silk_scrap) K.bag.ITEMS.silk_scrap = { ic: "㊗️", n: ["비단 자투리", "A scrap of silk"], price: 0, buff: 10, d: ["변 사장님이 족자 테두리를 감고 남은 비단 한 조각. 들고 있으면 10분 동안 XP +10%.", "A scrap of silk left from the scroll border Owner Byeon wrapped. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("scr:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("scrollgift:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("㊗️ 갈마동 표구사 앞에서 초등학생 셋이 서로 등을 민다.", "㊗️ Three grade schoolers push each other toward a Galma-dong framing shop."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "scrollgift"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("silk_scrap", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("한 글자씩 족자", "One character each"));
      if (good) K.life?.add?.("social", 8);
      K.emit("scrollGift", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "㊗️", color: "#fda4af", t: L("한 글자씩 족자", "One character each"), m: L(`${S.step + 1}/${N}장, 월평 갈마`, `Chapter ${S.step + 1}/${N}, Galma`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "scrollgift"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("㊗️ 한 글자씩 족자", "㊗️ One character each"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("갈마동 표구사 유리문에 아이들이 쓴 연습 글자가 붙어 있다. 숟가락처럼 기운 밥 자가 한가운데다.", "Kids' practice characters are taped on the Galma-dong framing shop's glass door. A spoon-tilted \"rice\" sits in the middle."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 월평 갈마에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Galma and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orsc:" + S.step + a) - mix("orsc:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "scrollgift-done";
            p.append(el("p", null, res.gift ? L("족자를 걸고 나오는 길, 사장님이 비단 자투리 하나를 건넨다. \"남은 거야. 너도 한 글자 거들었으니까.\"", "On the way out, the owner hands you a silk scrap. \"Leftover. You helped with a character too.\"") : L("사장님이 손을 흔들고 표구사로 돌아간다. 작업대엔 새 족자 종이가 펼쳐져 있다.", "The owner waves and heads back to the shop, where fresh scroll paper is spread on the table.")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.scrollGift = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
