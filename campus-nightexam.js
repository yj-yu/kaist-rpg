/* campus-nightexam.js: 🧾 새벽 두 시의 수학. 복합터미널 옆 편의점 야간 알바생 준서(지어낸 인물)가 계산대 뒤에서 몰래 푸는 검정고시 수학을 같이 공부하는 시내 이야기 다섯 장.
   - 버스로 용전, 가양(yongjeon-gayang)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 계산대 뒤 문제집, 2장 방정식, 3장 공부 시간 짜기, 4장 모의고사, 5장 합격 발표. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 receipt_note(준서가 영수증 뒤에 쓴 쪽지, 버프).
   이벤트 nightExam {step, good, done, warm}
   API: KRPG.nightExam = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.nightexam.v1"  끄기 ?nightexam=0, 시험 ?nightexamany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]nightexam=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.nightexam.v1", ANY = /[?&]nightexamany=1\b/.test(location.search), PLACE = "yongjeon-gayang";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["복합터미널 옆 편의점. 막차가 끊긴 시간이라 손님이 없다. 계산대 뒤 동갑쯤 되는 알바생이 문제집을 급히 덮는다. 표지에 \"고졸 검정고시 수학\".", "A convenience store by the bus terminal. The last bus is gone and the store is empty. Behind the counter, a clerk about your age hastily closes a workbook: \"High School Equivalency Math.\""],
      [[["\"그 문제 나도 헷갈렸어\" 하고 말을 건다", "Say, \"That one tripped me up too\""], 1, ["알바생 준서가 피식 웃는다. \"거짓말. 카이스트 점퍼 입고.\" 그래도 문제집을 다시 편다. \"이거, 이차방정식이요.\"", "The clerk, Junseo, snorts. \"Liar. You're wearing a KAIST jacket.\" But the workbook opens again. \"This one. Quadratics.\""]],
       [["컵라면을 사면서 \"공부하면서 일하는 거 대단하다\" 한다", "Buy cup noodles and say, \"Working and studying, that's impressive\""], 1, ["준서가 어깨를 으쓱한다. \"고등학교 그만두고 일만 했어요. 이제 늦었나 싶기도 하고.\" 문제집 귀퉁이가 너덜너덜하다.", "Junseo shrugs. \"Quit high school and just worked. Sometimes I wonder if it's too late.\" The workbook's corners are frayed."]],
       [["못 본 척 계산만 한다", "Pretend not to notice and just pay"], 0, ["\"봉투 필요하세요?\" 문제집은 계산대 밑으로 들어간다.", "\"Need a bag?\" The workbook goes under the counter."]]]],
    [["다음에 들르니 준서가 영수증 뒷면에 식을 잔뜩 써 놨다. \"근의 공식은 외웠는데, 언제 쓰는지를 모르겠어요.\"", "Next time, Junseo has covered the back of a receipt with equations. \"I memorized the quadratic formula, but I don't know when to use it.\""],
      [[["편의점 물건값으로 문제를 만들어 같이 풀어 본다", "Turn the store's prices into problems and solve them together"], 1, ["\"삼각김밥을 x개 사면...\" 준서 눈이 반짝인다. \"아, 이거 재고 맞출 때 맨날 하는 건데.\" 식이 갑자기 익숙해진다.", "\"If you buy x rice balls...\" Junseo lights up. \"Oh, I do this every time I count stock.\" The equations suddenly feel familiar."]],
       [["인수분해 먼저, 안 되면 근의 공식, 순서를 정리해 준다", "Lay out the order: factor first, formula if that fails"], 1, ["준서가 영수증 맨 위에 순서를 적는다. \"1. 쪼개 보기 2. 안 되면 공식.\" 다음 문제를 혼자 푼다.", "Junseo writes at the top of a receipt: \"1. Try splitting. 2. Else formula.\" The next problem goes solo."]],
       [["답만 알려 준다", "Just give the answers"], 0, ["준서가 답을 받아 적는다. 다음 문제에서 다시 막힌다.", "Junseo copies the answers down, then gets stuck again on the next one."]]]],
    [["시험까지 다섯 주. 준서: \"낮엔 자고, 밤엔 일하고. 공부할 시간이 없어요.\"", "Five weeks to the exam. Junseo: \"I sleep by day and work by night. There's no time to study.\""],
      [[["손님 없는 새벽 두 시에서 네 시를 공부 시간으로 정하고 주마다 범위를 나눈다", "Make 2 to 4 a.m., the dead hours, study time and split the material by week"], 1, ["달력에 다섯 칸이 생긴다. 함수, 도형, 확률. 준서가 계산대 옆에 달력을 붙인다. \"사장님한테 허락 받았어요.\"", "Five blocks appear on a calendar: functions, geometry, probability. Junseo tapes it by the register. \"The owner said it's fine.\""]],
       ["friend", 1, ["친구가 기출 문제를 주제별로 묶어 프린트해 온다. 준서가 묶음을 넘겨 보며 \"이건 학원보다 낫다\" 한다.", "Your friend prints past exam questions sorted by topic. Junseo flips through. \"This beats cram school.\""]],
       [["\"알바를 그만두면 되잖아\" 한다", "Say, \"Then quit the job\""], 0, ["\"그럼 월세는요.\" 준서가 웃지만 눈은 안 웃는다.", "\"And rent?\" Junseo laughs, but the eyes don't."]]]],
    [["모의고사 날 새벽. 준서가 채점한 시험지를 내민다. 수학 52점. 합격선은 60점이다. \"역시 안 되나 봐요.\"", "Mock exam, early morning. Junseo hands over the graded sheet: 52 in math. The passing line is 60. \"Guess I can't do it.\""],
      [[["틀린 문제를 유형별로 나눠 보자고 한다", "Suggest sorting the wrong answers by type"], 1, ["틀린 것 열 개 중 일곱이 확률이다. \"확률만 잡으면 넘어요.\" 준서가 시험지를 다시 펼친다.", "Seven of the ten misses are probability. \"Fix probability and you're over.\" Junseo spreads the sheet out again."]],
       [["52점이 지난달보다 몇 점 오른 건지 같이 계산한다", "Work out together how much 52 is up from last month"], 1, ["지난달은 31점이었다. \"21점 올랐네.\" 준서가 숫자를 한참 본다. \"이 속도면.\"", "Last month was 31. \"Up twenty-one points.\" Junseo stares at the number. \"At this rate...\""]],
       [["\"다음 시험에 다시 보면 되지\" 하고 넘긴다", "Say, \"There's always the next exam\""], 0, ["준서가 시험지를 반으로 접는다.", "Junseo folds the sheet in half."]]]],
    [["합격 발표 날 아침. 편의점 문이 열리자 준서가 계산대 너머로 휴대폰 화면을 내민다. \"합격\" 두 글자. 수학 71점.", "Results morning. As you open the door, Junseo thrusts a phone over the counter. One word: \"Passed.\" Math: 71."],
      [[["계산대 너머로 하이파이브를 한다", "High-five across the counter"], 1, ["손바닥 소리가 편의점에 울린다. 준서: \"다음은 수능이에요. 새벽 두 시 반, 계속 해요?\"", "The slap echoes through the store. Junseo: \"Next is the college entrance exam. Two a.m. class, still on?\""]],
       [["축하 컵라면 두 개를 사서 같이 먹는다", "Buy two celebration cup noodles and eat together"], 1, ["창가 자리에서 둘이 컵라면을 먹는다. 첫차가 터미널로 들어온다. 준서가 \"오늘은 내가 산다\" 하며 계산한다.", "You eat at the window counter as the first bus pulls into the terminal. Junseo rings it up. \"My treat today.\""]],
       [["\"잘됐네\" 하고 출근하러 간다", "Say, \"Nice,\" and head off"], 0, ["문 닫히는 소리 뒤로 준서가 혼자 화면을 다시 본다.", "As the door shuts, Junseo looks at the screen again, alone."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.receipt_note) K.bag.ITEMS.receipt_note = { ic: "🧾", n: ["영수증 뒤 쪽지", "The note on a receipt"], price: 0, buff: 10, d: ["준서가 영수증 뒷면에 쓴 쪽지. \"1. 쪼개 보기 2. 안 되면 공식. 고마워요.\" 들고 있으면 10분 동안 XP +10%.", "Junseo's note on the back of a receipt: \"1. Try splitting. 2. Else formula. Thanks.\" +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("nig:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("nightexam:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🧾 복합터미널 옆 편의점 불빛 아래 알바생이 문제집을 펴고 있다.", "🧾 Under the lights of the convenience store by the terminal, the clerk has a workbook open."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "nightexam"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("receipt_note", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("새벽 두 시의 수학", "Math at 2 a.m."));
      if (good) K.life?.add?.("social", 8);
      K.emit("nightExam", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🧾", color: "#818cf8", t: L("새벽 두 시의 수학", "Math at 2 a.m."), m: L(`${S.step + 1}/${N}장, 용전`, `Chapter ${S.step + 1}/${N}, Yongjeon`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "nightexam"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🧾 새벽 두 시의 수학", "🧾 Math at 2 a.m."))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("복합터미널 옆 편의점 계산대 옆에 새 달력이 붙었다. 칸마다 \"수능 수학\"이라고 적혀 있다. 준서가 손을 흔든다.", "A new calendar hangs by the register at the terminal store. Every box says \"College exam math.\" Junseo waves."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 용전, 가양에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Yongjeon and Gayang and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orni:" + S.step + a) - mix("orni:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "nightexam-done";
            p.append(el("p", null, res.gift ? L("계산을 마친 영수증 뒷면에 준서가 뭔가 적어 건넨다. \"1. 쪼개 보기 2. 안 되면 공식. 고마워요.\"", "Junseo scribbles on the back of your receipt and hands it over: \"1. Try splitting. 2. Else formula. Thanks.\"") : L("준서가 계산대 너머로 엄지를 세운다. 첫차가 터미널로 들어온다.", "Junseo gives a thumbs-up over the counter. The first bus pulls into the terminal.")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.nightExam = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
