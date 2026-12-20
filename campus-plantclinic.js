/* campus-plantclinic.js: 🌵 토요일 화분 병원. 도룡동 아파트 화단 옆에 '식물 아파요? 봐 드립니다' 종이를 붙인 일흔둘 은퇴 식물 연구원 해원과, 돌아가신 할머니의 게발선인장이 시들어 가는 서른 민채(모두 지어낸 인물)가 동네 화분 병원을 꾸리는 시내 이야기 다섯 장.
   - 버스로 도룡, 신성(doryong-sinseong)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 첫 환자, 2장 늘어나는 줄, 3장 흔한 병, 4장 진료할 곳, 5장 겨울 꽃. 2장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 cactus_cutting(게발선인장 한 마디, 버프).
   이벤트 plantClinic {step, good, done, warm}
   API: KRPG.plantClinic = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.plantclinic.v1"  끄기 ?plantclinic=0, 시험 ?plantclinicany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]plantclinic=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.plantclinic.v1", ANY = /[?&]plantclinicany=1\b/.test(location.search), PLACE = "doryong-sinseong";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["토요일 오전, 도룡동 아파트 화단 옆. 접이식 탁자에 종이 한 장: '식물 아파요? 봐 드립니다.' 돋보기를 든 일흔둘 해원이 앉아 있다. 서른 민채가 화분을 안고 머뭇거린다. 축 늘어진 게발선인장이다. \"할머니가 키우시던 거예요. 할머니 돌아가시고 제가 가져왔는데, 자꾸 마디가 떨어져요.\"", "Saturday morning, beside the flower bed of a Doryong apartment complex. A sheet of paper on a folding table: 'Plant feeling sick? We'll take a look.' Seventy-two-year-old Haewon sits holding a magnifying glass. Thirty-year-old Minchae hovers, hugging a pot: a drooping Christmas cactus. \"It was my grandma's. After Grandma passed, I brought it home, but the segments keep falling off.\""],
      [[["해원이 화분을 살피는 동안 민채에게 할머니가 이 화분을 어떻게 키우셨는지 묻는다", "While Haewon examines the pot, ask Minchae how their grandma used to care for it"], 1, ["\"베란다 구석에 두고, 겨울엔 꼭 꽃을 피웠어요. 빨간 꽃.\" 민채가 웃다가 멈춘다. \"저는 매일 물 줬어요. 잘 키우고 싶어서.\" 해원이 돋보기를 내린다. \"그게 탈이었네. 이건 사막이 아니라 나무 위에서 사는 선인장이야. 물을 좋아해도 젖어 있는 건 싫어해.\"", "\"Grandma kept it in a corner of the balcony, and every winter it bloomed. Red flowers.\" Minchae smiles, then stops. \"I watered it every day. I wanted to take good care of it.\" Haewon lowers the magnifying glass. \"That's the trouble. This one lives on trees, not in the desert. Likes water, hates being soggy.\""]],
       [["해원에게 왜 이런 병원을 열었는지 여쭌다", "Ask Haewon why they started this clinic"], 1, ["\"연구소에서 마흔 해 식물을 봤어. 은퇴하니 아파트 베란다마다 시들어 가는 화분이 보이더라고.\" 해원이 민채 화분 흙을 손가락으로 찔러 본다. \"사람들이 버리기 전에 한 번만 데려오면 돼.\"", "\"Forty years studying plants at the institute. After I retired, I started noticing dying pots on every apartment balcony.\" Haewon pokes a finger into the soil of Minchae's pot. \"If people just brought them here once before throwing them out.\""]],
       [["새로 하나 사는 게 낫지 않냐고 한다", "Suggest it'd be easier to just buy a new one"], 0, ["민채가 화분을 꼭 끌어안는다. \"이건 살 수 있는 게 아니에요.\" 해원이 조용히 고개를 끄덕인다.", "Minchae hugs the pot tighter. \"This isn't something you can buy.\" Haewon nods quietly."]]]],
    [["둘째 토요일. 소문이 났다. 탁자 앞에 화분 든 사람이 열다섯. 고무나무, 몬스테라, 시든 허브, 이름 모를 다육이. 해원 혼자 돋보기 하나로는 한 시간에 넷이 고작이다.", "The second Saturday. Word has spread. Fifteen people with pots line up at the table: a rubber plant, a monstera, wilted herbs, a mystery succulent. With just one magnifying glass, Haewon can manage maybe four an hour."],
      [[["민채와 '화분 진료 카드'를 만들어 기다리는 동안 미리 적게 한다", "Make 'plant check-in cards' with Minchae so people can fill them out while they wait"], 1, ["'물은 며칠에 한 번? 해는 몇 시간? 언제부터 아팠나요?' 카드를 받은 사람들이 줄에서 적는다. 해원이 카드만 보고도 반은 알아챈다. \"물 매일, 해 없음. 다음 분.\" 한 시간에 열둘이 된다.", "'How often do you water? How many hours of sun? When did it get sick?' People fill out cards in line. Haewon can diagnose half of them from the card alone. \"Watered daily, no sun. Next.\" Now it's twelve an hour."]],
       ["friend", 1, ["친구가 학교 생명과학 동아리를 데려온다. 대학생 넷이 탁자를 하나 더 펴고 해원 옆에 앉는다. 해원이 하나 보여 주면 학생들이 따라 본다. \"뿌리 냄새를 맡아 봐. 시큼하면 썩은 거야.\" 학생 하나가 코를 찡그리며 웃는다.", "Your friend brings the campus life sciences club. Four students set up another table beside Haewon. Haewon shows one, the students follow. \"Smell the roots. If it's sour, they're rotting.\" One student wrinkles their nose and laughs."]],
       [["사람이 많으니 다음 주에 오라고 돌려보내자고 한다", "Suggest sending people home and telling them to come back next week"], 0, ["사람들이 화분을 안고 돌아선다. 다음 주에 온 사람은 반도 안 된다. 나머지 화분이 어떻게 됐는지는 모른다.", "People turn away, still holding their pots. Fewer than half come back the next week. No one knows what happened to the rest."]]]],
    [["진료 카드를 모아 보니 열에 일곱이 같은 병이다. 물을 너무 많이 줬다. 해원이 한숨을 쉰다. \"다들 사랑을 물로만 줘.\"", "Going through the cards, seven out of ten have the same problem: overwatering. Haewon sighs. \"Everyone shows love with water.\""],
      [[["줄 선 사람들에게 '손가락 두 마디 흙 검사'를 다 같이 해 보게 한다", "Have everyone in line try the 'two-knuckle soil test' together"], 1, ["\"손가락을 흙에 두 마디만 꽂아 봐요. 축축하면 물 주지 말고, 말랐으면 그때 흠뻑.\" 줄 선 사람들이 각자 화분에 손가락을 꽂는다. 한 사람이 외친다. \"어, 아직 젖었네!\" 여기저기서 웃음이 터진다.", "\"Stick your finger two knuckles into the soil. Damp? Don't water. Dry? Then soak it.\" Everyone in line pokes a finger into their pot. Someone shouts, \"Oh, it's still wet!\" Laughter pops up all along the line."]],
       [["화분마다 나무젓가락을 꽂아 두고 젖은 자국으로 물 줄 때를 알게 한다", "Stick a wooden chopstick in every pot so a damp mark shows when it's time to water"], 1, ["해원이 나무젓가락 한 묶음을 꺼낸다. \"꽂아 두고 물 주기 전에 뽑아 봐. 젖어 있으면 기다려.\" 민채가 자기 화분에 젓가락을 꽂는다. 일주일 뒤 문자가 온다. '젓가락이 아직 젖어 있어요. 꾹 참는 중.'", "Haewon pulls out a bundle of wooden chopsticks. \"Leave one in, pull it out before you water. If it's damp, wait.\" Minchae sticks one in their pot. A week later, a text: 'Chopstick's still damp. Holding back.'"]],
       [["영양제를 하나씩 꽂아 주자고 한다", "Suggest giving each pot a fertilizer stick"], 0, ["해원이 고개를 젓는다. \"뿌리가 썩는데 밥을 더 주면 체해.\" 영양제를 꽂은 화분 몇이 다음 주에 더 시들어 돌아온다.", "Haewon shakes their head. \"Feeding rotting roots just gives them indigestion.\" A few pots with fertilizer come back worse the next week."]]]],
    [["넷째 토요일 아침, 관리소에서 쪽지가 온다. '화단 앞 통로에 화분 줄이 길어 주민 통행이 불편합니다. 다른 장소를 찾아 주세요.'", "On the fourth Saturday morning, a note arrives from the management office: 'The line of plant pots by the flower bed is blocking the walkway. Please find another location.'"],
      [[["주민센터에 토요일 오전 다목적실을 빌려 달라고 부탁한다", "Ask the community center to lend the multipurpose room on Saturday mornings"], 1, ["주민센터 담당자가 달력을 넘긴다. \"토요일 오전은 비어요. 창이 남향이라 식물한테도 좋겠네요.\" 문 앞에 새 종이가 붙는다. '토요일 화분 병원, 2층.' 담당자가 자기 책상의 시든 스킨답서스를 들고 첫 손님이 된다.", "The community center staffer flips through the calendar. \"Saturday mornings are free. South-facing windows, good for plants too.\" A new sign goes up: 'Saturday Plant Clinic, 2nd floor.' The staffer becomes the first patient, carrying a wilted pothos from their own desk."]],
       [["관리소와 의논해 화단 안쪽 그늘에 탁자를 옮기고 줄은 잔디 쪽으로 서게 한다", "Work out with the management office to move the table into the shade inside the flower bed, with the line forming on the grass"], 1, ["관리소장이 직접 나와 자리를 잡아 준다. 통로는 비고, 줄은 나무 그늘 아래 잔디에 선다. 소장이 웃으며 묻는다. \"관리소 앞 고무나무도 좀 봐 주실래요? 이파리가 다 떨어져서.\"", "The building manager comes out to help find a spot. The walkway clears, and the line forms on the grass under a tree. The manager asks with a smile, \"Could you look at the rubber plant outside our office? It's losing all its leaves.\""]],
       [["통로 좀 막는다고 뭐가 문제냐고 한다", "Ask what the big deal is about blocking the walkway a little"], 0, ["다음 주 관리소가 탁자를 치운다. 해원이 종이를 떼어 접는다.", "The next week, the management office removes the table. Haewon takes down the sign and folds it up."]]]],
    [["십이월 첫 토요일. 민채가 화분을 안고 뛰어온다. 게발선인장 마디 끝마다 빨간 꽃봉오리가 맺혔고, 맨 위 하나는 활짝 피었다. \"할머니 꽃이에요. 할머니 꽃이 피었어요.\"", "The first Saturday of December. Minchae runs in hugging the pot. A red bud sits at the tip of every Christmas cactus segment, and the topmost has opened wide. \"It's Grandma's flower. Grandma's flower bloomed.\""],
      [[["해원과 민채가 떨어진 마디를 심어 키운 새끼 화분을 동네 사람들에게 나누자고 한다", "Suggest Haewon and Minchae share the baby pots grown from fallen segments with the neighbors"], 1, ["처음에 떨어졌던 마디들을 해원이 몰래 꽂아 두었다. 작은 화분 열두 개. 민채가 하나씩 건넨다. \"할머니 화분 손주예요. 물은 젓가락 보고 주세요.\" 받는 사람마다 웃는다.", "Haewon had quietly planted the segments that fell off at the start. Twelve little pots. Minchae hands them out one by one. \"These are Grandma's plant's grandkids. Water when the chopstick says so.\" Everyone who takes one smiles."]],
       [["화분 병원 문 앞에 꽃 핀 게발선인장을 한 주 동안 두자고 한다", "Suggest leaving the blooming cactus at the clinic door for a week"], 1, ["꽃 핀 화분이 문 앞에 놓인다. 옆에 민채 손글씨. '매일 물 주다 죽일 뻔했어요. 해원 선생님 덕분에 살았어요.' 그 주 토요일, 화분 병원 줄이 계단까지 이어진다.", "The blooming pot sits by the clinic door, with a note in Minchae's handwriting: 'I nearly killed it by watering every day. Haewon saved it.' That Saturday, the clinic line reaches all the way down the stairs."]],
       [["꽃 사진만 찍고 먼저 간다", "Snap a photo of the flower and leave early"], 0, ["문을 나서는데 뒤에서 박수가 터진다. 민채가 무슨 말을 했는지는 사진에 담기지 않았다.", "As you head out, applause breaks out behind you. Whatever Minchae said didn't make it into the photo."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.cactus_cutting) K.bag.ITEMS.cactus_cutting = { ic: "🌵", n: ["게발선인장 한 마디", "A Christmas cactus cutting"], price: 0, buff: 10, d: ["도룡동 화분 병원에서 해원이 꽂아 키운 게발선인장 한 마디. 들고 있으면 10분 동안 XP +10%.", "A Christmas cactus cutting Haewon rooted at the Doryong plant clinic. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("pla:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("plantclinic:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🌵 도룡동 아파트 화단 옆 탁자에 \"식물 아파요? 봐 드립니다\" 종이가 붙어 있다.", "🌵 A sign on a table by a Doryong apartment flower bed reads: \"Plant feeling sick? We'll take a look.\""));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "plantclinic"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("cactus_cutting", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("토요일 화분 병원", "The Saturday plant clinic"));
      if (good) K.life?.add?.("social", 8);
      K.emit("plantClinic", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🌵", color: "#bbf7d0", t: L("토요일 화분 병원", "The Saturday plant clinic"), m: L(`${S.step + 1}/${N}장, 도룡동 아파트 화단, 주민센터 2층`, `Chapter ${S.step + 1}/${N}, Doryong apartment flower bed, community center 2F`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "plantclinic"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🌵 토요일 화분 병원", "🌵 The Saturday plant clinic"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("도룡동 주민센터 2층 문 앞에 \"토요일 화분 병원\". 창가에 나무젓가락이 꽂힌 화분들이 줄지어 있다.", "\"Saturday Plant Clinic\" on the door of the Doryong community center's second floor. Pots with wooden chopsticks stuck in them line the windowsill."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 도룡, 신성에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Doryong or Sinseong and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orpl:" + S.step + a) - mix("orpl:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "plantclinic-done";
            p.append(el("p", null, res.gift ? L("민채가 작은 화분 하나를 건넨다. \"할머니 화분 손주예요. 물은 젓가락 보고 주세요.\"", "Minchae hands you a tiny pot. \"One of Grandma's plant's grandkids. Water when the chopstick says so.\"") : L("해원이 돋보기를 흔든다. \"토요일 오전에 아픈 화분 데려와!\"", "Haewon waves the magnifying glass. \"Bring your sick plants Saturday morning!\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.plantClinic = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
