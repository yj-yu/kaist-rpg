/* campus-hatday.js: 🧢 아린의 모자 도서관. 송촌동 열한 살 아린(모두 지어낸 인물)은 원형 탈모로 머리 한쪽이 동그랗게 비어 늘 모자를 쓴다. 반 단체 사진 날 "교실에서는 모자를 벗는다"는 규칙 앞에서, 아린 엄마, 시장 모자 가게 명희 할머니, 주인공이 함께 아린이 직접 고른 방법으로 사진을 찍게 돕는 시내 이야기 다섯 장.
   - 버스로 대덕 송촌(daedeok-songchon)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 사진 날 안내문, 2장 반 친구들의 수군거림, 3장 모자 가게 뒷방, 4장 단체 사진, 5장 모자 도서관. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 starcap(아린이 고른 별 모자, 버프).
   이벤트 hatDay {step, good, done, warm}
   API: KRPG.hatDay = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.hatday.v1"  끄기 ?hatday=0, 시험 ?hatdayany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]hatday=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.hatday.v1", ANY = /[?&]hatdayany=1\b/.test(location.search), PLACE = "daedeok-songchon";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["송촌동 아파트 놀이터 그네. 열한 살 아린이 야구 모자를 푹 눌러쓰고 안내문을 구기고 있다. '다음 주 금요일 반 단체 사진. 교실에서는 모자를 벗습니다.' 아린 엄마가 옆에 앉는다. 아린이 말한다. \"안 갈래. 그날 아파.\"", "A swing at a Songchon-dong apartment playground. Eleven-year-old Arin, a baseball cap pulled low, is crumpling a school notice: \"Class photo next Friday. Hats come off in the classroom.\" Arin's mom sits down beside. Arin says, \"I'm not going. I'll be sick that day.\""],
      [[["아린에게 사진 날 무엇이 제일 무서운지 먼저 물어본다", "First ask Arin what scares them most about photo day"], 1, ["아린이 한참 그네를 흔든다. \"사진은 괜찮아. 사진은 앞에서 찍으니까. 근데 모자 벗을 때 뒤에 있는 애들이 보잖아.\" 아린 엄마가 처음 듣는 이야기다. 무서운 건 사진이 아니라 벗는 그 몇 초였다.", "Arin swings for a long while. \"The photo's fine. They take it from the front. But when I take the hat off, the kids behind me see.\" Arin's mom is hearing this for the first time. The scary part isn't the photo. It's those few seconds of taking it off."]],
       [["아린 엄마와 함께 담임 선생님께 규칙 이야기를 미리 상의하자고 한다", "Suggest you and Arin's mom talk to the homeroom teacher about the rule ahead of time"], 1, ["담임 선생님이 바로 답장을 보낸다. \"규칙은 햇빛 모자를 실내에서 벗자는 뜻이에요. 아린이 마음 편한 쪽으로 같이 정해요. 아린이 원하는 방법을 알려 주세요.\" 아린 엄마가 화면을 아린에게 보여 준다. 아린이 모자 챙을 조금 올린다.", "The homeroom teacher replies right away. \"The rule just means sun hats come off indoors. Let's decide together what makes Arin comfortable. Tell me what Arin wants.\" Arin's mom shows the screen to Arin. Arin tips the cap brim up a little."]],
       [["하루만 참고 벗으면 금방 지나간다고 말한다", "Say it's just one day, take it off and it'll be over quickly"], 0, ["아린이 그네에서 내려 집으로 뛰어 들어간다. 그날 밤 아린 엄마가 문 앞에서 아린 이름을 부른다. 대답이 없다. 다음 날 아침 아린은 모자를 쓴 채 잠들어 있다.", "Arin jumps off the swing and runs home. That night Arin's mom calls Arin's name at the bedroom door. No answer. The next morning Arin is asleep with the cap still on."]]]],
    [["월요일. 아린이 학교에서 일찍 돌아온다. \"민서가 내 모자 왜 맨날 쓰냐고 물었어. 다른 애들이 웃었어.\" 아린 엄마 휴대폰엔 병원 진료 기록이 있다. 원형 탈모, 자라는 데 시간이 걸릴 뿐 아프지 않다는 의사 선생님 말.", "Monday. Arin comes home early. \"Minseo asked why I always wear my hat. Other kids laughed.\" On Arin's mom's phone is the clinic note: alopecia areata. It doesn't hurt, the doctor said; the hair just takes time to grow back."],
      [[["아린이 원하면 반에서 직접 말할 짧은 글을 같이 써 보자고 한다", "Suggest writing a short thing Arin could say to the class, if Arin wants"], 1, ["아린이 연필을 쥔다. 세 줄. '내 머리는 한쪽에 동그란 빈 데가 있어. 아프지 않고 옮지 않아. 천천히 다시 자라.' 아린이 고쳐 쓴다. 마지막 줄을 덧붙인다. '그래서 모자가 많아. 골라 주고 싶으면 말해.'", "Arin picks up a pencil. Three lines: \"My hair has a round empty spot on one side. It doesn't hurt and you can't catch it. It grows back slowly.\" Arin revises and adds a last line: \"That's why I have lots of hats. Tell me if you want to help pick one.\""]],
       [["아린 엄마가 민서 부모에게 따지기보다, 아린이 누구에게 먼저 알리고 싶은지 묻게 한다", "Have Arin's mom ask who Arin wants to tell first, instead of confronting Minseo's parents"], 1, ["\"주안. 주안는 안 웃었어.\" 다음 날 아린이 쉬는 시간에 주안에게만 말한다. 주안가 고개를 끄덕인다. \"우리 할머니도 그래. 할머니는 두건 써.\" 점심시간에 주안가 아린 옆자리에 앉는다.", "\"Juan. Juan didn't laugh.\" The next day, at recess, Arin tells only Juan. Juan nods. \"My grandma has that too. Grandma wears a headscarf.\" At lunch Juan sits next to Arin."]],
       [["아린 엄마에게 당장 전학이나 홈스쿨링을 알아보자고 한다", "Suggest to Arin's mom looking into a school transfer or homeschooling right away"], 0, ["아린 엄마가 전학 서류를 찾아본다. 아린이 그걸 본다. \"나 때문에 이사 가?\" 그 주 내내 아린은 학교에서 한마디도 하지 않는다.", "Arin's mom looks up transfer forms. Arin sees. \"Are we moving because of me?\" All that week Arin doesn't say a word at school."]]]],
    [["송촌 시장 골목 모자 가게. 명희 할머니가 쉰 개 넘는 모자 사이에서 아린을 반긴다. \"교실에서 쓸 거면 챙이 없어야지. 앞이 가리면 사진에 얼굴이 안 나와.\" 아린이 거울 앞에서 모자를 하나씩 쓴다. 다 마음에 안 든다.", "A hat shop in a Songchon market alley. Among more than fifty hats, Grandma Myeonghui greets Arin. \"For a classroom it should have no brim. If the front's covered, your face won't show in the photo.\" Arin tries hats one by one in the mirror. None feel right."],
      [[["뒷방 재봉틀로 아린이 직접 천을 골라 두건 모자를 만들자고 한다", "Suggest using the back-room sewing machine so Arin can pick fabric and make a soft cap"], 1, ["아린이 남색 천에 작은 노란 별이 박힌 걸 고른다. 명희 할머니가 재봉틀을 돌리고, 아린이 발판을 밟는 신호를 준다. \"지금!\" 두 시간 뒤 챙 없는 별 모자. 아린이 거울을 본다. \"이건 숨는 모자가 아니라 내 모자야.\"", "Arin picks navy fabric dotted with small yellow stars. Grandma Myeonghui runs the sewing machine while Arin calls out when to press the pedal. \"Now!\" Two hours later, a brimless star cap. Arin looks in the mirror. \"This isn't a hiding hat. It's my hat.\""]],
       ["friend", 1, ["친구가 반 친구들 몫으로 작은 천 조각을 잔뜩 얻어 오자고 한다. \"아린이 친구들 모자에 별 하나씩 달아 주면 어때요?\" 명희 할머니가 별 모양 틀을 꺼낸다. 아린이 노란 별을 서른 개 오린다. 사진 날 반 모두가 아린 별을 하나씩 단다.", "Your friend suggests collecting scraps for the whole class. \"What if Arin sewed a star onto each classmate's hat?\" Grandma Myeonghui brings out a star template. Arin cuts out thirty yellow stars. On photo day everyone in class wears one of Arin's stars."]],
       [["사진에선 아무도 모르게 가발을 맞추자고 한다", "Suggest getting a wig so nobody in the photo will know"], 0, ["명희 할머니가 가발 가게 주소를 적어 준다. 아린이 가발을 써 본다. 덥고 간지럽다. 거울 속 아이가 낯설다. 아린이 가발을 벗어 놓고 가게를 나간다. 모자도 사지 않는다.", "Grandma Myeonghui writes down a wig shop's address. Arin tries one on. Hot and itchy. The kid in the mirror looks like a stranger. Arin takes it off and leaves the shop without a hat either."]]]],
    [["단체 사진 날, 아침 아홉 시. 교실 앞에 의자 세 줄. 사진사가 말한다. \"모자 쓴 사람 벗어 주세요.\" 아이들이 아린을 돌아본다. 아린이 별 모자를 만진다. 담임 선생님이 아린과 눈을 맞춘다.", "Photo day, 9 a.m. Three rows of chairs at the front of the classroom. The photographer says, \"Anyone in a hat, please take it off.\" The kids turn to look at Arin. Arin touches the star cap. The homeroom teacher meets Arin's eyes."],
      [[["쓰고 찍을지 벗고 찍을지 아린이 정하게 둔다", "Leave it to Arin whether to keep the cap on or take it off"], 1, ["아린이 일어선다. \"이건 제가 만든 모자예요. 쓰고 찍을게요.\" 사진사가 웃는다. \"그럼 맨 앞 가운데.\" 사진 속 아린은 별 모자를 쓰고 가장 크게 웃고 있다. 아린 엄마가 그 사진을 냉장고에 붙인다.", "Arin stands up. \"I made this hat. I'll wear it in the photo.\" The photographer smiles. \"Then front and center.\" In the photo Arin wears the star cap and has the biggest smile. Arin's mom puts it on the fridge."]],
       [["사진을 두 장 찍자고 제안한다. 한 장은 모자 쓰고, 한 장은 아린이 원하면 벗고", "Suggest two photos: one with the cap on, and one with it off if Arin wants"], 1, ["첫 장, 별 모자. 둘째 장 직전에 아린이 모자를 벗는다. 몇 아이가 숨을 들이켠다. 주안가 자기 모자도 벗어 흔든다. 반 전체가 따라 한다. 둘째 사진은 서른 명이 모자를 흔드는 흐릿한 사진이다. 아린이 둘 다 달라고 한다.", "First shot, star cap on. Just before the second, Arin takes it off. A few kids gasp. Juan pulls off a cap too and waves it. The whole class follows. The second photo is a blur of thirty kids waving hats. Arin asks for both."]],
       [["규칙은 규칙이니 이번만 벗자고 아린을 설득한다", "Persuade Arin that rules are rules, so just take it off this once"], 0, ["아린이 모자를 벗는다. 셔터가 눌린다. 사진 속 아린은 고개를 숙이고 있다. 집에 와서 아린이 사진을 서랍 맨 아래에 넣는다.", "Arin takes the cap off. The shutter clicks. In the photo Arin's head is bowed. At home Arin puts the photo at the very bottom of a drawer."]]]],
    [["한 달 뒤. 명희 할머니 가게에 엄마 한 사람이 찾아온다. \"우리 애가 항암 치료 중이에요. 아린이 모자 얘기를 들었어요.\" 아린이 마침 가게 뒷방에서 별을 오리고 있다. 할머니가 아린을 본다.", "A month later, a mom comes to Grandma Myeonghui's shop. \"My kid is in chemotherapy. We heard about Arin's hat.\" Arin happens to be cutting out stars in the back room. Grandma looks over at Arin."],
      [[["가게 한쪽에 아이들이 모자를 빌려 가고 돌려주는 '모자 도서관'을 열자고 한다", "Suggest a \"hat library\" corner in the shop, where kids borrow hats and bring them back"], 1, ["선반 하나에 모자 스무 개. 별, 줄무늬, 공룡, 무지개. 빌린 아이가 공책에 이름과 한 줄을 남긴다. 첫 장에 아린 글씨. '내 머리는 천천히 자라. 그동안 모자를 바꿔 쓴다.' 둘째 줄은 항암 치료 중인 아이. '공룡 모자 빌려 가요. 머리 나면 돌려줄게요.'", "One shelf, twenty hats: stars, stripes, dinosaurs, rainbows. Borrowers leave their name and one line in a notebook. First page, in Arin's handwriting: \"My hair grows back slowly. Meanwhile I switch hats.\" Second line, from the kid in chemo: \"Borrowing the dinosaur hat. I'll bring it back when my hair grows.\""]],
       [["아린이 그 아이에게 직접 별 모자를 하나 만들어 주게 한다", "Have Arin make a star cap for that kid personally"], 1, ["아린이 천을 고르게 한다. 그 아이는 초록을 고른다. 아린이 재봉틀 발판 신호를 준다. \"지금!\" 초록 별 모자가 나온다. 아린이 말한다. \"쓰고 사진 찍어도 돼. 내가 해 봤어.\"", "Arin lets the kid choose fabric. Green. Arin calls the pedal cue. \"Now!\" Out comes a green star cap. Arin says, \"You can wear it in photos. I tried it.\""]],
       [["아린 일은 끝났으니 다른 집 아이까지 맡을 필요는 없다고 한다", "Say Arin's done with this, no need to take on other families' kids"], 0, ["명희 할머니가 가발 가게 주소를 적어 그 엄마에게 건넨다. 엄마가 고개를 숙이고 나간다. 아린이 뒷방에서 오리던 별을 내려놓는다. 아무 말이 없다.", "Grandma Myeonghui writes down a wig shop address for the mom, who nods and leaves. In the back room, Arin sets down the half-cut star and says nothing."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.starcap) K.bag.ITEMS.starcap = { ic: "🧢", n: ["아린이 고른 별 모자", "Arin's star cap"], price: 0, buff: 10, d: ["남색 천에 노란 별이 박힌 챙 없는 모자. 모자 가게 뒷방 재봉틀로 만든 것. 들고 있으면 10분 동안 XP +10%.", "A brimless navy cap dotted with yellow stars, sewn on the back-room machine of a hat shop. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("hat:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("hatday:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🧢 송촌동 놀이터 그네, 아린이 모자를 푹 눌러쓰고 안내문을 구긴다. \"교실에서는 모자를 벗습니다.\" \"안 갈래. 그날 아파.\"", "🧢 On a Songchon-dong playground swing, Arin, cap pulled low, crumples a notice: \"Hats come off in the classroom.\" \"I'm not going. I'll be sick that day.\""));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "hatday"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("starcap", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("아린의 모자 도서관", "Arin's Hat Library"));
      if (good) K.life?.add?.("social", 8);
      K.emit("hatDay", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🧢", color: "#fde047", t: L("아린의 모자 도서관", "Arin's Hat Library"), m: L(`${S.step + 1}/${N}장, 송촌 시장 골목 모자 가게`, `Chapter ${S.step + 1}/${N}, A hat shop in a Songchon market alley`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "hatday"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🧢 아린의 모자 도서관", "🧢 Arin's Hat Library"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("송촌 시장 모자 가게 한쪽엔 \"모자 도서관\" 선반. 공책 첫 장에 아린 글씨가 있다.", "A corner of the Songchon market hat shop holds the \"hat library\" shelf. The notebook's first page is in Arin's handwriting."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 대덕 송촌에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Daedeok-Songchon and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orha:" + S.step + a) - mix("orha:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "hatday-done";
            p.append(el("p", null, res.gift ? L("아린이 노란 별을 단 모자 하나를 건넨다. \"도와준 사람 몫. 이건 안 돌려줘도 돼.\"", "Arin hands you a cap with a yellow star. \"This one's for the helper. You don't have to return it.\"") : L("명희 할머니가 노란 별 천 조각 하나를 건넨다. \"모자 어디에든 달아. 별 하나면 충분해.\"", "Grandma Myeonghui hands you a yellow star scrap. \"Sew it on any hat. One star is enough.\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.hatDay = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
