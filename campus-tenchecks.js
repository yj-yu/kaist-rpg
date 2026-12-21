/* campus-tenchecks.js: 🧼 열 번의 확인. 유성 궁동 원룸에 사는 스물여섯 살 대학원생 지온(모두 지어낸 인물)은 강박장애로 가스 밸브, 문고리, 손 씻기를 몇십 번씩 확인하느라 랩 미팅에 날마다 늦는다. 학생 상담 센터 선생님, 같은 랩 동료 태율, 주인공과 함께 확인을 한 번씩 줄여 가는 시내 이야기 다섯 장.
   - 버스로 유성 중심(yuseong-center)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 현관 앞 마흔 번째 확인, 2장 상담실의 사다리, 3장 사진 한 장, 4장 학회 발표 날 아침, 5장 궁동 수요일 모임. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 laddercard(지온의 확인 사다리 카드, 버프).
   이벤트 tenChecks {step, good, done, warm}
   API: KRPG.tenChecks = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.tenchecks.v1"  끄기 ?tenchecks=0, 시험 ?tenchecksany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]tenchecks=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.tenchecks.v1", ANY = /[?&]tenchecksany=1\b/.test(location.search), PLACE = "yuseong-center";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["궁동 원룸 복도, 아침 아홉 시 사십 분. 지온이 현관문 앞에 서서 문고리를 당긴다. 또 당긴다. 다시 열고 들어가 가스 밸브를 본다. 나온다. 문고리. 랩 미팅은 열 시다. 지온이 복도에서 주인공을 보고 얼굴이 빨개진다. \"이상하죠. 잠긴 거 아는데, 손이 안 믿어요.\"", "A Gungdong studio hallway, 9:40 a.m. Jion stands at the front door, tugging the handle. Again. Goes back in to look at the gas valve. Comes out. The handle. Lab meeting is at ten. Seeing you in the hallway, Jion flushes. \"Weird, right? I know it's locked, but my hand doesn't believe it.\""],
      [[["놀라지 않고, 지금 몇 번째인지 지온에게 조용히 물어본다", "Without reacting, quietly ask Jion what count this is"], 1, ["\"마흔한 번째요.\" 지온이 웃으려다 만다. \"학부 땐 세 번이었어요. 대학원 와서 늘었어요. 실험 하나 잘못되면 다 날아가니까, 집에서도 다 확인해야 할 것 같아요.\" 지온이 시계를 본다. 아홉 시 오십 분. \"오늘도 늦겠네요.\"", "\"Forty-one.\" Jion almost laughs, then doesn't. \"It was three times in undergrad. It grew in grad school. One mistake in an experiment wipes everything, so it feels like I have to check everything at home too.\" Jion checks the clock. 9:50. \"Late again today.\""]],
       [["학생 상담 센터에 강박 상담이 있는지 같이 알아보자고 한다", "Suggest looking up together whether the student counseling center handles obsessive-compulsive issues"], 1, ["지온이 휴대폰으로 상담 신청서를 연다. 오래 들여다본다. '현재 어려움' 칸에 쓴다. '확인을 멈출 수 없음.' 지운다. 다시 쓴다. 제출. 지온이 휴대폰을 주머니에 넣는다. 그날 아침은 문고리를 서른 번만 당긴다.", "Jion opens the counseling request form on the phone and stares a long time. In the \"current difficulties\" box: \"I can't stop checking.\" Deletes it. Writes it again. Submit. Jion pockets the phone. That morning the handle gets tugged only thirty times."]],
       [["대신 한 번 확인해 주고, 이제 됐으니 가자고 끌고 간다", "Check it once for Jion, say it's fine now and pull them along"], 0, ["지온이 끌려가다 멈춘다. \"죄송해요, 제가 봐야 해요.\" 다시 돌아간다. 이번엔 쉰 번. 랩 미팅엔 사십 분 늦는다. 지온은 그날 주인공과 눈을 마주치지 않는다.", "Being pulled along, Jion stops. \"Sorry, I have to see it myself.\" Back again. Fifty times this time. Forty minutes late to lab meeting. Jion won't meet your eyes that day."]]]],
    [["학생 상담 센터. 상담 선생님이 종이에 사다리를 그린다. 맨 아래 칸은 '가스 밸브 확인 마흔 번', 맨 위 칸은 '한 번'. \"한 칸씩 내려가요. 불안이 올라오는 걸 그냥 두고, 확인은 참는 연습이에요. 불안은 기다리면 내려가요.\" 지온이 사다리를 본다.", "The student counseling center. The counselor draws a ladder on paper. Bottom rung: \"check the gas valve forty times.\" Top rung: \"once.\" \"We go up one rung at a time. Let the anxiety rise, and hold off on checking. If you wait, anxiety comes down.\" Jion stares at the ladder."],
      [[["이번 주 칸을 지온이 직접 고르게 하자고 한다", "Suggest letting Jion choose this week's rung"], 1, ["지온이 아래에서 두 번째 칸을 짚는다. '서른 번.' \"이건 할 수 있을 것 같아요.\" 선생님이 고개를 끄덕인다. 일주일 뒤. 지온이 사다리 종이에 스티커를 붙인다. 서른 번, 닷새 성공. 이틀 실패. \"실패한 날도 적어요?\" \"그럼요. 그게 기록이에요.\"", "Jion points to the second rung from the bottom: \"thirty times.\" \"I think I can do this.\" The counselor nods. A week later Jion puts stickers on the ladder sheet. Thirty times: five days succeeded, two failed. \"Do I write the failed days too?\" \"Of course. That's the record.\""]],
       [["불안이 내려가는 걸 숫자로 볼 수 있게, 참는 동안 불안 점수를 십 분마다 적게 하자고 한다", "Suggest writing down an anxiety score every ten minutes while holding off, to see it come down in numbers"], 1, ["확인을 참은 첫 아침. 0분, 불안 9. 10분, 8. 20분, 6. 40분, 3. 지온이 숫자를 본다. \"진짜 내려가네요. 확인 안 했는데.\" 실험 노트처럼 표를 그린다. 대학원생답다. 다음 주엔 그래프가 된다.", "The first morning of holding off. Minute 0, anxiety 9. Minute 10, 8. Minute 20, 6. Minute 40, 3. Jion looks at the numbers. \"It really comes down. Without checking.\" Jion draws a table like a lab notebook, every bit the grad student. The next week it becomes a graph."]],
       [["사다리는 너무 느리니 오늘부터 바로 한 번만 확인하자고 한다", "Say the ladder is too slow, so start at just one check today"], 0, ["다음 날 아침 지온이 한 번만 확인하고 나선다. 버스에서 불안이 터진다. 정류장 셋 만에 내려 궁동으로 뛰어간다. 그날 문고리는 예순 번. 지온이 사다리 종이를 구긴다.", "The next morning Jion checks once and leaves. On the bus the anxiety erupts. Three stops in, Jion gets off and runs back to Gungdong. Sixty tugs on the handle that day. Jion crumples the ladder sheet."]]]],
    [["한 달째. 사다리 중간쯤. 열다섯 번. 그런데 밤이 문제다. 자려고 누우면 '가스 잠갔나'가 다시 떠오른다. 지온이 일어나 부엌에 간다. 새벽 두 시. 태율에게 문자를 보낸다. '나 또 일어났어.'", "Month one, halfway up the ladder: fifteen checks. But nights are the problem. Lying down, \"Did I turn off the gas?\" surfaces again. Jion gets up and goes to the kitchen. 2 a.m. A text to labmate Taeyul: \"I'm up again.\""],
      [[["상담 선생님과 정한 대로, 확인하는 대신 그 생각을 종이에 적고 다시 누워 보자고 답한다", "Reply as agreed with the counselor: instead of checking, write the thought on paper and lie back down"], 1, ["지온이 머리맡 공책에 쓴다. '2시 3분. 가스 잠갔나. 불안 8.' 공책을 덮는다. 눕는다. 새벽 두 시 사십 분, 다시 쓴다. '불안 4.' 그리고 잠든다. 아침에 태율이 문자를 본다. '나 확인 안 하고 잤어.' 태율이 엄지 이모티콘을 보낸다.", "Jion writes in the bedside notebook: \"2:03. Did I turn off the gas? Anxiety 8.\" Closes it. Lies down. At 2:40, writes again: \"Anxiety 4.\" And falls asleep. In the morning Taeyul reads the text: \"I slept without checking.\" Taeyul sends a thumbs-up."]],
       ["friend", 1, ["친구가 한 가지 방법을 꺼낸다. 잠그고 나서 사진을 딱 한 장만 찍고, 그 사진은 하루에 한 번만 본다. 지온이 해 본다. 밤에 사진을 열고 싶다. 참는다. 아침에 한 번 연다. 잠겨 있다. 지온이 웃는다. \"사진이 대신 기억해 주니까, 손이 덜 불안해요.\" 상담 선생님도 이 방법을 사다리 한 칸에 넣는다.", "Your friend offers an idea: after locking up, take exactly one photo, and only look at it once a day. Jion tries it. At night Jion wants to open the photo. Holds off. Opens it once in the morning. Locked. Jion laughs. \"The photo remembers for me, so my hand is less anxious.\" The counselor adds it as a rung on the ladder."]],
       [["불안하면 확인하고 자는 게 낫다고 답한다", "Reply that if it's that anxious, better to check and then sleep"], 0, ["지온이 가스 밸브를 확인한다. 열 번. 스무 번. 누웠다 다시 일어난다. 새벽 네 시. 사다리 종이의 스티커가 한 칸 아래로 내려간다. 다음 날 지온은 상담을 미룬다.", "Jion checks the gas valve. Ten times. Twenty. Lies down, gets back up. 4 a.m. The sticker on the ladder sheet drops one rung. The next day Jion postpones counseling."]]]],
    [["학회 발표 날 아침. 첫차 고속버스를 타야 한다. 다섯 시 사십 분. 지온이 현관 앞에 선다. 사다리는 이제 다섯 번까지 왔다. 그런데 오늘은 몸이 떨린다. 다섯 번째 확인이 끝났는데 손이 다시 문고리로 간다. 버스는 이십 분 뒤다.", "The morning of the conference talk. Jion must catch the first express bus at 5:40. Standing at the door: the ladder has reached five checks now. But today Jion's body shakes. The fifth check is done, and the hand goes back to the handle. The bus leaves in twenty minutes."],
      [[["사진 한 장을 찍고, 불안 점수를 소리 내어 말하며 같이 정류장까지 걸어가자고 한다", "Suggest taking one photo, saying the anxiety score aloud, and walking to the stop together"], 1, ["찰칵. \"불안 9.\" 계단을 내려간다. \"8.\" 골목. \"7.\" 정류장. \"6.\" 버스에 오른다. \"5.\" 지온이 창가에 앉아 숨을 쉰다. 대전 톨게이트를 지날 때 지온이 말한다. \"3. 사진 안 열었어요.\" 그날 오후 지온의 발표가 끝나고 질문이 여섯 개 나온다.", "Click. \"Anxiety 9.\" Down the stairs. \"8.\" The alley. \"7.\" The stop. \"6.\" Boarding. \"5.\" Jion sits by the window and breathes. Passing the Daejeon tollgate, Jion says, \"3. I didn't open the photo.\" That afternoon, after Jion's talk, six questions come from the floor."]],
       [["태율에게 전화해, 지온이 버스에 타기까지 통화를 이어 가자고 한다", "Suggest calling Taeyul and staying on the line until Jion is on the bus"], 1, ["태율이 잠이 덜 깬 목소리로 받는다. \"발표 첫 장 뭐였지?\" 지온이 발표 내용을 말하며 걷는다. 문고리 생각이 끼어들 틈이 없다. 버스에 오른다. 태율이 말한다. \"이제 끊는다. 너 지금 다섯 번에서 멈춘 거야.\" 지온이 창밖을 본다. 해가 뜬다.", "Taeyul answers, half asleep. \"What's your first slide again?\" Jion walks and talks through the talk. No gap for thoughts of the handle. Jion boards. Taeyul says, \"Hanging up now. You stopped at five, you know.\" Jion looks out the window. The sun is rising."]],
       [["학회는 다음에도 있으니 오늘은 집에 있으라고 한다", "Say there'll be other conferences, so stay home today"], 0, ["지온이 문을 닫고 들어간다. 확인할 필요가 없어졌다. 대신 발표는 지도 교수님이 대신 한다. 지온은 학회 영상을 혼자 방에서 본다. 자기 슬라이드가 지나간다.", "Jion closes the door and goes back in. No need to check anymore. Instead the advisor gives the talk. Jion watches the conference stream alone in their room as their own slides go by."]]]],
    [["석 달 뒤. 상담 선생님이 말한다. \"궁동에 지온 씨 같은 학생이 꽤 돼요. 손 씻기, 확인, 숫자 세기. 다들 혼자예요.\" 지온이 사다리 종이를 본다. 맨 위 칸 바로 아래에 스티커가 붙어 있다. '두 번.'", "Three months later the counselor says, \"There are quite a few students like you in Gungdong. Hand-washing, checking, counting. All of them alone.\" Jion looks at the ladder sheet. A sticker sits just below the top rung: \"twice.\""],
      [[["궁동 카페에서 수요일 저녁마다 '확인 사다리 모임'을 열어, 서로 이번 주 칸을 말하게 하자고 한다", "Suggest a Wednesday-evening \"checking ladder\" circle at a Gungdong café, where people share this week's rung"], 1, ["첫 수요일. 다섯 명. 다들 처음엔 말을 못 한다. 지온이 먼저 사다리 종이를 편다. \"저는 마흔한 번에서 시작했어요.\" 옆 사람이 웃는다. \"저는 손을 여든 번 씻었어요.\" 그날 저녁, 다섯 장의 사다리 종이가 탁자 위에 나란히 놓인다. 상담 선생님이 커피를 산다.", "The first Wednesday: five people, none able to speak at first. Jion unfolds their ladder sheet first. \"I started at forty-one.\" The person beside them smiles. \"I washed my hands eighty times.\" That evening five ladder sheets lie side by side on the table. The counselor buys the coffee."]],
       [["지온이 랩 동료들에게 강박장애를 짧게 설명하는 시간을 랩 미팅에서 갖게 하자고 한다", "Suggest Jion take a few minutes at lab meeting to explain OCD to labmates"], 1, ["슬라이드 세 장. '확인은 의심이 아니라 불안 때문이에요. 대신 확인해 주지 마세요. 그냥 기다려 주세요.' 랩이 조용하다. 박사과정 선배 하나가 손을 든다. \"나도 실험실 문 열 번 확인해. 사다리 그거, 나도 받을 수 있어?\" 지도 교수님이 랩 미팅 시간을 열 시 반으로 옮긴다.", "Three slides: \"Checking isn't doubt, it's anxiety. Please don't check for me. Just wait.\" The lab goes quiet. A senior PhD student raises a hand. \"I check the lab door ten times. Can I get one of those ladders too?\" The advisor moves lab meeting to 10:30."]],
       [["이제 거의 나았으니 상담은 그만 다녀도 되겠다고 한다", "Say Jion is almost better, so counseling can stop now"], 0, ["지온이 상담을 끊는다. 두 달은 괜찮다. 시험 기간에 다시 문고리 앞에 선다. 열 번, 스무 번. 사다리 종이는 서랍 어딘가에 있다. 지온은 찾지 못한다.", "Jion stops counseling. Two months are fine. Then during exam season Jion is back at the handle. Ten, twenty times. The ladder sheet is somewhere in a drawer. Jion can't find it."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.laddercard) K.bag.ITEMS.laddercard = { ic: "🧼", n: ["지온의 확인 사다리 카드", "Jion's checking ladder card"], price: 0, buff: 10, d: ["맨 아래 \"마흔 번\", 맨 위 \"한 번\"이 적힌 사다리 그림 카드. 칸마다 스티커가 붙어 있다. 들고 있으면 10분 동안 XP +10%.", "A ladder card with \"forty times\" at the bottom and \"once\" at the top, a sticker on each rung. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("ten:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("tenchecks:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🧼 궁동 원룸 복도, 지온이 현관 문고리를 또 당긴다. \"잠긴 거 아는데, 손이 안 믿어요.\"", "🧼 In a Gungdong studio hallway, Jion tugs the door handle again. \"I know it's locked, but my hand doesn't believe it.\""));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "tenchecks"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("laddercard", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("열 번의 확인", "Ten Checks"));
      if (good) K.life?.add?.("social", 8);
      K.emit("tenChecks", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🧼", color: "#a5f3fc", t: L("열 번의 확인", "Ten Checks"), m: L(`${S.step + 1}/${N}장, 유성 궁동 원룸과 학생 상담 센터`, `Chapter ${S.step + 1}/${N}, A Gungdong studio and the student counseling center`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "tenchecks"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🧼 열 번의 확인", "🧼 Ten Checks"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("궁동 카페엔 수요일 저녁마다 \"확인 사다리 모임\". 탁자 위에 사다리 종이가 나란히 놓인다.", "Every Wednesday evening a Gungdong café hosts the \"checking ladder\" circle. Ladder sheets lie side by side on the table."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 유성 중심에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Yuseong Center and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orte:" + S.step + a) - mix("orte:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "tenchecks-done";
            p.append(el("p", null, res.gift ? L("지온이 빈 사다리 카드 한 장을 건넨다. \"맨 아래 칸은 직접 적어요. 한 칸씩이에요.\"", "Jion hands you a blank ladder card. \"Write your own bottom rung. One rung at a time.\"") : L("태율이 말한다. \"대신 확인해 주지 말고, 그냥 기다려 주면 돼.\"", "Taeyul says, \"Don't check for them. Just wait with them.\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.tenChecks = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
