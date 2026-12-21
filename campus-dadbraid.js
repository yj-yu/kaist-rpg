/* campus-dadbraid.js: 🪮 아빠의 세 갈래 머리. 가양동에서 아홉 살 채이를 혼자 키운 지 이 년 된 연우 아빠(모두 지어낸 인물)는 아침마다 머리끈과 싸운다. 학예회 날 채이가 원하는 세 갈래 땋은 머리를 해 주려고, 동네 미용실 원장님과 주인공이 함께 연습하는 시내 이야기 다섯 장.
   - 버스로 용전 가양(yongjeon-gayang)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 끊어진 머리끈, 2장 미용실 마감 뒤, 3장 털실 세 가닥, 4장 학예회 아침, 5장 토요일 머리 묶기 교실. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 hair_tie(채이의 별 머리끈, 버프).
   이벤트 dadBraid {step, good, done, warm}
   API: KRPG.dadBraid = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.dadbraid.v1"  끄기 ?dadbraid=0, 시험 ?dadbraidany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]dadbraid=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.dadbraid.v1", ANY = /[?&]dadbraidany=1\b/.test(location.search), PLACE = "yongjeon-gayang";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["가양동 초등학교 앞, 아침 여덟 시 이십 분. 정문 옆 화단에 연우 아빠가 쪼그려 앉아 아홉 살 채이의 머리를 묶고 있다. 툭. 머리끈이 끊어진다. 세 번째다. 채이가 울먹인다. \"다른 애들처럼 땋아 줘. 학예회 때도 이러면 어떡해.\" 종이 울리기 오 분 전이다.", "Outside a Gayang-dong elementary school, 8:20 a.m. By the flower bed at the gate, Yeonu crouches, tying nine-year-old Chaei's hair. Snap. The hair tie breaks. Third one. Chaei's voice wobbles. \"Braid it like the other kids. What if it's like this at the talent show too?\" Five minutes to the bell."],
      [[["머리끈을 대신 잡아 주며, 오늘은 낮게 하나로 묶고 땋기는 같이 배워 보자고 한다", "Hold the hair tie for Yeonu and suggest a simple low ponytail today, and learning braids together later"], 1, ["낮게 하나. 이번엔 끊어지지 않는다. 채이가 거울 대신 휴대폰 화면을 본다. \"괜찮네.\" 교문으로 뛰어가다 돌아본다. \"아빠, 진짜 배울 거지?\" 연우 아빠가 손가락 셋을 든다. \"세 갈래. 약속.\"", "One low ponytail. This time the tie holds. Chaei checks in a phone screen instead of a mirror. \"It's okay.\" Running to the gate, Chaei turns back. \"Dad, you'll really learn?\" Yeonu holds up three fingers. \"Three strands. Promise.\""]],
       [["채이에게 학예회 날 어떤 머리를 하고 싶은지 물어본다", "Ask Chaei what hairstyle they want for the talent show"], 1, ["채이가 휴대폰 사진을 보여 준다. 옆머리에서 시작해 뒤로 내려가는 세 갈래 땋은 머리. \"이거. 무대에서 돌 때 예뻐.\" 연우 아빠가 화면을 확대한다. 한참 본다. \"이걸... 아빠가?\" 채이가 고개를 끄덕인다. \"아빠가.\"", "Chaei shows a phone photo: a three-strand braid that starts at the side and runs down the back. \"This. It looks pretty when I spin onstage.\" Yeonu zooms in and stares a long time. \"This? Me?\" Chaei nods. \"You.\""]],
       [["매일 이러면 힘드니 짧게 자르는 게 편하지 않겠냐고 한다", "Say if it's this hard every day, wouldn't short hair be easier?"], 0, ["채이가 머리를 두 손으로 감싼다. \"싫어!\" 교문으로 뛰어간다. 연우 아빠가 끊어진 머리끈을 주머니에 넣는다. 그날 저녁 채이는 아빠와 말하지 않는다.", "Chaei clutches their hair with both hands. \"No!\" and runs through the gate. Yeonu pockets the broken tie. That evening Chaei won't talk to Dad."]]]],
    [["가양동 골목 미용실, 저녁 여덟 시 마감 뒤. 원장님이 연습용 마네킹 머리를 꺼낸다. \"아빠들 손은 크고 힘이 세서 다 당겨. 그래서 끈이 끊어지는 거야.\" 연우 아빠가 마네킹 머리 앞에 앉는다. 손가락이 굳어 있다.", "A Gayang-dong alley hair salon, after closing at 8 p.m. The owner brings out a practice mannequin head. \"Dads' hands are big and strong. They pull everything tight. That's why the ties break.\" Yeonu sits before the mannequin, fingers stiff."],
      [[["원장님 손을 아주 느리게 찍어, 연우 아빠가 집에서 몇 번이고 볼 수 있게 하자고 한다", "Suggest filming the owner's hands in very slow motion so Yeonu can rewatch at home"], 1, ["원장님이 한 번은 보통 빠르기로, 한 번은 아주 천천히 땋는다. \"오른쪽 걸 가운데로. 왼쪽 걸 가운데로. 당기지 말고 얹어.\" 영상 두 개. 그날 밤 연우 아빠 휴대폰 재생 기록에 같은 영상이 마흔 번.", "The owner braids once at normal speed, once very slowly. \"Right one to the middle. Left one to the middle. Don't pull, just lay it over.\" Two videos. That night Yeonu's phone shows the same video played forty times."]],
       [["마네킹을 빌려 가서 저녁마다 열 번씩 연습하게 하자고 한다", "Suggest borrowing the mannequin so Yeonu can practice ten times every evening"], 1, ["원장님이 마네킹 머리를 봉지에 넣어 준다. \"이름은 순자야. 잘 부탁해.\" 일주일 뒤 연우 아빠가 사진을 보낸다. 마네킹 머리에 삐뚤삐뚤한 세 갈래. '칠십 번째.' 다음 사진. 조금 덜 삐뚤다. '백 번째.'", "The owner bags up the mannequin head. \"It's called Sunja. Take good care of it.\" A week later Yeonu sends a photo: a wobbly three-strand braid on the mannequin. \"Attempt 70.\" Next photo, a little less wobbly: \"Attempt 100.\""]],
       [["학예회 날 아침에 원장님께 맡기면 되니 굳이 배울 필요 없다고 한다", "Say they can just have the owner do it on the morning of the show, no need to learn"], 0, ["원장님이 고개를 끄덕인다. \"그날 일곱 시에 문 열게.\" 연우 아빠는 연습하지 않는다. 채이가 묻는다. \"아빠 연습해?\" \"원장님이 해 주신대.\" 채이가 아무 말 없이 방으로 들어간다.", "The owner nods. \"I'll open at seven that day.\" Yeonu doesn't practice. Chaei asks, \"Are you practicing?\" \"The salon owner's going to do it.\" Chaei goes to their room without a word."]]]],
    [["학예회 닷새 전. 마네킹으로는 되는데 채이 머리로는 안 된다. 채이 머리카락은 가늘고 미끄럽다. 채이가 아프다고 움찔하면 연우 아빠 손이 멈춘다. \"아빠가 하면 아파.\" 둘 다 지쳤다.", "Five days before the show. It works on the mannequin, not on Chaei. Chaei's hair is fine and slippery. When Chaei flinches in pain, Yeonu's hands stop. \"It hurts when you do it.\" Both are worn out."],
      [[["채이가 인형 머리로 아빠에게 거꾸로 가르쳐 주게 하자고 한다", "Suggest Chaei teach Dad in reverse, using their doll's hair"], 1, ["채이가 인형을 안고 선생님 흉내를 낸다. \"아빠, 이렇게 살살. 당기면 인형도 아파.\" 연우 아빠가 웃음을 참으며 따라 한다. 채이가 손을 잡아 각도를 고쳐 준다. 그날 밤 채이 머리를 땋는데, 채이가 한 번도 움찔하지 않는다.", "Holding a doll, Chaei plays teacher. \"Dad, gently like this. If you pull, the doll hurts too.\" Yeonu tries not to laugh and follows along. Chaei moves Dad's hand to fix the angle. That night, braiding Chaei's hair, Chaei doesn't flinch once."]],
       ["friend", 1, ["친구가 털실 세 가닥을 의자 다리에 묶어 온다. 빨강, 파랑, 노랑. \"색이 다르면 어느 게 다음인지 안 헷갈려요.\" 연우 아빠가 털실로 서른 번을 땋는다. 손이 순서를 외운다. 채이가 옆에서 털실 땋기에 끼어든다. 둘이 의자 다리 네 개를 다 땋는다.", "Your friend ties three strands of yarn to a chair leg: red, blue, yellow. \"If the colors differ, you won't lose track of which goes next.\" Yeonu braids the yarn thirty times until the hands memorize the order. Chaei joins in. Together they braid all four chair legs."]],
       [["아프다고 하면 끝이 안 나니 채이에게 조금만 참으라고 한다", "Say if Chaei keeps saying it hurts you'll never finish, so tell them to bear it a little"], 0, ["채이가 입술을 깨문다. 연우 아빠가 끝까지 땋는다. 단단하다. 채이 눈가가 빨개져 있다. 다음 날 아침 채이가 말한다. \"그냥 하나로 묶어.\"", "Chaei bites their lip. Yeonu braids it all the way through. Tight. Chaei's eyes are red at the rims. The next morning Chaei says, \"Just do one ponytail.\""]]]],
    [["학예회 아침, 여섯 시 오십 분. 거실 거울 앞. 연우 아빠가 채이 머리를 땋는다. 왼쪽은 반듯하게 내려온다. 오른쪽 끝에서 한 가닥이 삐져나온다. 시계는 일곱 시 이십 분. 채이가 거울을 본다.", "Talent show morning, 6:50. In front of the living room mirror, Yeonu braids Chaei's hair. The left side comes down neat. At the end on the right, one strand pokes out. The clock says 7:20. Chaei looks in the mirror."],
      [[["다시 할지 그대로 갈지 채이가 정하게 한다", "Let Chaei decide whether to redo it or go as is"], 1, ["채이가 삐져나온 가닥을 손가락으로 만진다. 그리고 웃는다. \"이건 아빠 표시야. 그냥 갈래.\" 무대에서 채이가 한 바퀴 돈다. 땋은 머리가 날린다. 객석 끝에서 연우 아빠가 휴대폰을 들지도 못하고 손뼉만 친다.", "Chaei touches the stray strand. Then smiles. \"That's Dad's signature. I'll go like this.\" Onstage Chaei spins once and the braid flies. At the back of the audience Yeonu can't even raise a phone, only clap."]],
       [["원장님이 일곱 시에 문을 열어 두었으니, 연우 아빠가 그 의자에서 원장님 옆에 앉아 마지막 한 가닥만 같이 고치자고 한다", "Since the owner opened at seven anyway, suggest Yeonu sit in that chair beside the owner and fix just the last strand together"], 1, ["원장님은 손을 대지 않는다. 옆에서 말만 한다. \"그 가닥 위로 얹고, 끈 두 번 감아.\" 연우 아빠가 고친다. 반듯하다. 원장님이 말한다. \"다 아빠가 했어. 나는 입만 썼고.\" 채이가 미용실 거울 앞에서 한 바퀴 돈다.", "The owner doesn't lay a finger on it, only talks. \"Lay that strand over, wrap the tie twice.\" Yeonu fixes it. Neat. The owner says, \"Dad did all of it. I only used my mouth.\" Chaei spins once in front of the salon mirror."]],
       [["완벽해야 하니 처음부터 다시 땋자고 한다", "Say it should be perfect, so redo it from the start"], 0, ["다시. 또 다시. 일곱 시 오십 분. 채이가 울기 시작한다. 학교에 늦는다. 무대 순서는 지나가 있다. 채이는 마지막 단체 인사에만 선다.", "Again. And again. 7:50. Chaei starts crying. They're late to school, and Chaei's turn has already passed. Chaei only makes it onstage for the final group bow."]]]],
    [["학예회 다음 주 토요일. 미용실 원장님이 말한다. \"아빠 둘이 물어 왔어. 땋는 거 어디서 배웠냐고. 할아버지 하나도. 손주 머리 묶어 줘야 한대.\" 연우 아빠가 웃는다. \"저도 이제 겨우 백 번 했는데요.\"", "The Saturday after the show, the salon owner says, \"Two dads asked where you learned to braid. And a grandpa, who has to do a grandkid's hair.\" Yeonu laughs. \"I've only just hit a hundred tries.\""],
      [[["토요일 아침 미용실에서 '아빠, 할아버지 머리 묶기 교실'을 열고, 연우 아빠가 첫 선생 옆자리에 앉게 하자고 한다", "Suggest a Saturday-morning \"hair-tying class for dads and grandpas\" at the salon, with Yeonu as the teacher's assistant"], 1, ["첫 교실. 마네킹 넷, 의자 다리에 털실 열두 가닥. 아빠 셋, 할아버지 하나. 연우 아빠가 말한다. \"당기지 말고 얹으세요. 그리고 아이한테 배우세요.\" 채이가 마네킹 순자 옆에서 조교 노릇을 한다. \"살살요!\"", "First class: four mannequins, twelve strands of yarn on chair legs, three dads and one grandpa. Yeonu says, \"Don't pull, just lay it over. And let your kid teach you.\" Chaei plays assistant beside Sunja the mannequin. \"Gently!\""]],
       [["연우 아빠가 털실 연습 의자를 동네 한부모 모임에 빌려주게 한다", "Have Yeonu lend the yarn practice chair to the neighborhood single-parent group"], 1, ["의자가 한부모 모임 방으로 간다. 다리 네 개에 털실 세 가닥씩. 한 달 뒤 모임 단체방에 사진이 올라온다. 엄마 하나가 아이 머리를 짧게 다듬는 법을 배우고, 아빠 둘이 땋는 법을 배웠다. 사진 아래 한 줄. '의자 주인 고맙습니다.'", "The chair goes to the single-parent group's room, three strands of yarn on each of four legs. A month later a photo goes up in the group chat: one mom learned to trim a kid's hair, and two dads learned to braid. Under it: \"Thanks to the chair's owner.\""]],
       [["연우 아빠도 이제 할 줄 아니 다른 사람 가르칠 필요는 없다고 한다", "Say Yeonu can do it now, so there's no need to teach anyone"], 0, ["연우 아빠가 고개를 끄덕인다. 물어 온 아빠 둘에겐 영상 주소만 보낸다. 다음 주 초등학교 정문 옆 화단. 다른 아빠 하나가 쪼그려 앉아 끊어진 머리끈을 들고 있다.", "Yeonu nods and just sends the two dads a video link. The next week, by the flower bed at the school gate, another dad crouches, holding a broken hair tie."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.hair_tie) K.bag.ITEMS.hair_tie = { ic: "🪮", n: ["채이의 별 머리끈", "Chaei's star hair tie"], price: 0, buff: 10, d: ["작은 별이 달린 머리끈. 백 번째 연습 날 채이가 아빠 손목에 채워 준 것과 같은 것. 들고 있으면 10분 동안 XP +10%.", "A hair tie with a little star, the same kind Chaei slipped onto Dad's wrist on practice day 100. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("dad:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("dadbraid:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🪮 가양동 초등학교 정문 옆, 연우 아빠 손에서 머리끈이 또 끊어진다. 채이가 울먹인다. \"다른 애들처럼 땋아 줘.\"", "🪮 By the gate of a Gayang-dong elementary school, another hair tie snaps in Yeonu's hands. Chaei's voice wobbles: \"Braid it like the other kids.\""));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "dadbraid"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("hair_tie", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("아빠의 세 갈래 머리", "Dad's Three-Strand Braid"));
      if (good) K.life?.add?.("social", 8);
      K.emit("dadBraid", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🪮", color: "#f0abfc", t: L("아빠의 세 갈래 머리", "Dad's Three-Strand Braid"), m: L(`${S.step + 1}/${N}장, 가양동 골목 미용실`, `Chapter ${S.step + 1}/${N}, An alley hair salon in Gayang-dong`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "dadbraid"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🪮 아빠의 세 갈래 머리", "🪮 Dad's Three-Strand Braid"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("가양동 미용실 토요일 아침엔 \"아빠, 할아버지 머리 묶기 교실\". 마네킹 순자 옆에서 채이가 조교를 한다.", "Saturday mornings the Gayang-dong salon runs a \"hair-tying class for dads and grandpas.\" Chaei assists beside Sunja the mannequin."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 용전 가양에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Yongjeon-Gayang and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orda:" + S.step + a) - mix("orda:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "dadbraid-done";
            p.append(el("p", null, res.gift ? L("채이가 별 머리끈 하나를 건넨다. \"아빠 손목에 하나 채워 줬어요. 이건 연습 도와준 사람 거.\"", "Chaei hands you a star hair tie. \"I put one on Dad's wrist. This one's for the person who helped practice.\"") : L("미용실 원장님이 털실 세 가닥을 건넨다. \"빨강, 파랑, 노랑. 의자 다리에 묶어 봐.\"", "The salon owner hands you three strands of yarn. \"Red, blue, yellow. Tie them to a chair leg.\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.dadBraid = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
