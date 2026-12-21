/* campus-benchchess.js: 🐿️ 벤치 위의 체스판. 노은 아파트 단지 앞 공원 벤치에서 날마다 혼자 체스를 두는 판수 할아버지와, 전학 와서 말 붙일 사람 없는 중학생 해람, 작은도서관 연희 사서(모두 지어낸 인물)를 주인공이 이어 동네 체스 모임을 여는 시내 이야기 다섯 장.
   - 버스로 노은(noeun)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 혼자 두는 판, 2장 첫 상대, 3장 모래시계, 4장 비 오는 날, 5장 다람쥐 대회. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 squirrel_knight(다람쥐 기사 말, 버프).
   이벤트 benchChess {step, good, done, warm}
   API: KRPG.benchChess = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.benchchess.v1"  끄기 ?benchchess=0, 시험 ?benchchessany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]benchchess=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.benchchess.v1", ANY = /[?&]benchchessany=1\b/.test(location.search), PLACE = "noeun";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["노은 아파트 단지 앞 작은 공원. 벤치 위에 접는 체스판. 판수 할아버지가 흰 말을 두고, 일어나 벤치 반대편에 앉아 검은 말을 둔다. 다람쥐 한 마리가 벤치 다리를 오르내린다. 몇 걸음 뒤에서 교복 입은 해람이 가방끈을 쥐고 한참 판을 본다.", "A small park in front of a Noeun apartment complex. A folding chessboard on a bench. Grandpa Pansu moves a white piece, gets up, sits on the other side and moves a black one. A squirrel runs up and down a bench leg. A few steps back, Haeram in a school uniform grips a bag strap and watches the board for a long time."],
      [[["판수 할아버지께 저 학생도 체스를 아는 것 같다고, 한 판 두어 보시라고 말을 건넨다", "Tell Grandpa Pansu that student seems to know chess, and suggest a game"], 1, ["할아버지가 고개를 든다. \"둘 줄 알아?\" 해람이 작게 끄덕인다. 첫 판, 해람이 스무 수 만에 이긴다. 할아버지가 판을 다시 놓는다. \"한 판 더.\" 해가 질 때까지 다섯 판. 헤어질 때 해람이 처음으로 말한다. \"내일도 계세요?\"", "Grandpa looks up. \"You play?\" Haeram nods slightly. In twenty moves, Haeram wins the first game. Grandpa resets the board. \"One more.\" Five games till sunset. Leaving, Haeram speaks for the first time. \"Will you be here tomorrow?\""]],
       [["해람 옆에 서서 지금 판에서 흰 쪽이 뭘 둘지 같이 맞혀 보자고 한다", "Stand beside Haeram and suggest guessing together what white will play next"], 1, ["해람이 속삭인다. \"말을 뛸 거예요.\" 할아버지가 말을 뛴다. 둘이 웃음을 참는다. 그 소리에 할아버지가 돌아본다. \"맞혔어? 그럼 다음 수는 네가 둬 봐.\" 해람이 벤치에 앉는다.", "Haeram whispers, \"The knight's going to jump.\" Grandpa moves the knight. The two of you hold back laughs. Grandpa turns at the sound. \"You guessed? Then you make the next move.\" Haeram sits on the bench."]],
       [["혼자 두시는 걸 방해하면 안 되니 그냥 지나가자고 한다", "Say better not disturb someone playing alone, and walk on"], 0, ["해람이 가방끈을 놓고 돌아선다. 다음 날도 할아버지는 혼자 양쪽을 둔다. 해람은 공원 반대편 길로 학교에 간다.", "Haeram lets go of the strap and turns away. The next day Grandpa plays both sides alone again. Haeram takes the road on the far side of the park to school."]]]],
    [["일주일 뒤. 벤치 앞에 구경하는 아이가 셋 늘었다. 그런데 판은 하나. 해람과 할아버지가 두는 동안 아이들은 서서 기다리다 하나둘 간다. 할아버지가 말한다. \"판이 하나밖에 없어서.\"", "A week later. Three more kids watch at the bench. But there's one board. While Haeram and Grandpa play, the kids stand and wait, then drift off one by one. Grandpa says, \"There's only one board.\""],
      [[["작은도서관 연희 사서님께 빌려줄 수 있는 체스판이나 바둑판이 있는지 여쭤보자고 한다", "Suggest asking librarian Yeonhui at the small library if there are boards to lend"], 1, ["연희 사서가 창고에서 상자를 꺼낸다. \"기증받은 판이 넷 있어요. 말 몇 개가 빠졌지만.\" 빠진 말은 바둑돌에 이름표를 붙여 대신한다. 벤치 셋에 판 넷. 아이들이 바닥에 쭈그려 앉아 둔다.", "Librarian Yeonhui pulls a box from storage. \"Four donated boards. A few pieces missing, though.\" Go stones with labels fill in for the missing pieces. Four boards on three benches. Kids crouch on the ground to play."]],
       [["해람이 기다리는 아이들에게 말 움직이는 법을 가르쳐 주게 한다", "Have Haeram teach the waiting kids how the pieces move"], 1, ["해람이 땅바닥에 나뭇가지로 칸을 그린다. \"이건 대각선만, 이건 기역 자로.\" 작은 아이가 묻는다. \"그럼 이건 왜 한 칸만 가요?\" \"왕이라서 몸이 무거워.\" 아이들이 웃는다. 해람도 웃는다.", "Haeram draws a grid in the dirt with a stick. \"This one only diagonally, this one in an L.\" A small kid asks, \"Then why does this one only go one square?\" \"It's the king, it's heavy.\" The kids laugh. So does Haeram."]],
       [["판이 하나면 이긴 사람이 계속 두는 게 공평하다고 한다", "Say with one board, winner stays on is fair"], 0, ["해람이 계속 이긴다. 아이들은 한 판도 못 두고 돌아간다. 할아버지도 일찍 일어선다. 다음 날 벤치 앞엔 해람 혼자다.", "Haeram keeps winning. The kids go home without a single game. Grandpa leaves early too. The next day only Haeram is at the bench."]]]],
    [["판은 넷이 됐는데 이번엔 시간이 문제다. 해람은 오 초 만에 두고, 처음 배우는 아이는 오 분을 고민한다. 할아버지는 한 수 둘 때마다 옛날이야기를 한다. 기다리던 아이가 투덜댄다. \"언제 끝나요?\"", "Four boards now, but time is the problem. Haeram moves in five seconds; a beginner thinks for five minutes. Grandpa tells an old story with every move. A waiting kid grumbles. \"When does it end?\""],
      [[["연희 사서님께 도서관 모래시계를 빌려 한 판에 모래시계 두 번으로 정하자고 한다", "Suggest borrowing the library's sand timers and setting each game to two flips"], 1, ["모래시계 하나가 삼 분. 두 번 뒤집으면 판이 끝나고 다음 사람 차례. 처음 배우는 아이에겐 세 번. 할아버지가 모래를 보며 말한다. \"옛날이야기는 모래 떨어지는 동안만.\" 기다리는 줄이 짧아진다.", "One timer is three minutes. Two flips and the game ends, next player's turn. Beginners get three. Grandpa watches the sand. \"Old stories only while the sand falls.\" The waiting line gets shorter."]],
       ["friend", 1, ["친구가 학교 체스 동아리 둘을 데려온다. 둘은 실력 따라 판을 나눈다. 처음 배우는 판, 조금 아는 판, 해람과 할아버지 판. 동아리 친구 하나가 처음 배우는 판에 붙어 앉아 '좋은 수'가 나올 때마다 박수를 친다. 아이들이 박수 받으려고 더 오래 남는다.", "Your friend brings two people from the campus chess club. They split boards by level: beginners, a bit experienced, and Haeram and Grandpa's. One club member sits at the beginner board and claps at every good move. The kids stay longer to earn applause."]],
       [["빨리 두는 연습이 되니 처음 배우는 아이도 오 초 안에 두게 하자고 한다", "Say it's good practice, so make beginners move within five seconds too"], 0, ["처음 배우는 아이가 말을 아무 데나 놓는다. 왕이 세 수 만에 잡힌다. 아이가 판을 밀어내고 간다. 다음 날 그 아이는 안 온다.", "The beginner puts pieces anywhere. The king falls in three moves. The kid pushes the board away and leaves. They don't come the next day."]]]],
    [["장마. 사흘째 비. 벤치가 젖어 판을 펼 수 없다. 해람이 단지 경비실 처마 밑에서 휴대폰으로 혼자 체스를 둔다. 판수 할아버지는 사흘째 집 밖에 안 나왔다고 경비원이 말한다.", "Monsoon. Third day of rain. The benches are wet, no room for boards. Haeram plays chess alone on a phone under the security office eaves. The guard says Grandpa Pansu hasn't left home in three days."],
      [[["연희 사서님께 비 오는 날만 작은도서관 구석 탁자를 빌릴 수 있는지 여쭤보자고 한다", "Suggest asking librarian Yeonhui if the library's corner table can be borrowed on rainy days"], 1, ["\"조용히만 두면요.\" 연희 사서가 탁자 둘을 붙여 준다. 해람이 판수 할아버지 집 인터폰을 누른다. \"할아버지, 도서관에서 둬요.\" 할아버지가 우산을 쓰고 내려온다. 그날 모래시계 소리만 났다.", "\"As long as it's quiet.\" Yeonhui pushes two tables together. Haeram buzzes Grandpa Pansu's intercom. \"Grandpa, we're playing at the library.\" Grandpa comes down with an umbrella. That day the only sound was the sand timers."]],
       [["해람과 같이 판수 할아버지 집에 찾아가 안부를 여쭙고 판 하나 두고 오자고 한다", "Suggest visiting Grandpa Pansu with Haeram to check in and play one game"], 1, ["할아버지가 문을 열고 놀란다. 거실 탁자에 판을 편다. 한 판 끝나고 할아버지가 말한다. \"비 오면 무릎이 아파서. 혼자 있으니 판 펼 맘도 없더라.\" 해람이 말한다. \"그럼 비 오는 날은 제가 올게요.\"", "Grandpa opens the door, surprised. The board goes on the living room table. After a game Grandpa says, \"My knees hurt when it rains. Alone, I didn't feel like setting up the board.\" Haeram says, \"Then on rainy days I'll come.\""]],
       [["비 오면 쉬는 거라며 날 갤 때까지 기다리자고 한다", "Say rain means a break, and wait for clear weather"], 0, ["비가 엿새 간다. 날이 개도 벤치 앞엔 아무도 없다. 아이들은 학원에 가고, 할아버지는 창문으로 공원만 내려다본다. 해람은 휴대폰 체스만 둔다.", "Rain lasts six days. Even when it clears, nobody's at the bench. The kids go to cram school, Grandpa only looks down at the park from a window, and Haeram plays phone chess."]]]],
    [["가을. 공원 벤치 앞에 손글씨 종이. '노은 다람쥐 체스 대회. 누구나. 모래시계 두 번.' 아이 열둘, 어르신 넷, 해람네 반 친구 셋. 결승은 판수 할아버지와 처음 배운 지 석 달 된 여덟 살 아이. 할아버지가 슬쩍 실수를 하려는 게 보인다.", "Autumn. A handwritten sign by the park bench: \"Noeun Squirrel Chess Tournament. Anyone. Two flips of the timer.\" Twelve kids, four elders, three of Haeram's classmates. The final: Grandpa Pansu against an eight-year-old who learned three months ago. You can see Grandpa about to make a deliberate mistake."],
      [[["할아버지께 눈짓으로 제대로 두시라고 하고, 끝나면 둘이 같이 그 판을 다시 놓아 보게 한다", "Signal Grandpa to play for real, and after the game have both replay it together"], 1, ["할아버지가 제대로 둔다. 아이가 진다. 울먹이려는 순간 할아버지가 판을 다시 놓는다. \"여기, 열두 번째 수. 이거 나도 깜짝 놀랐어.\" 아이 눈이 반짝인다. 둘이 머리를 맞대고 판을 되짚는다. 구경하던 사람들이 더 오래 남는다.", "Grandpa plays for real. The kid loses. Just as tears threaten, Grandpa resets the board. \"Here, move twelve. This one surprised me.\" The kid's eyes light up. Heads together, they replay the game. The spectators stay even longer."]],
       [["해람에게 다음 달부터 처음 배우는 판을 맡아 달라고, 상으로 할아버지가 깎은 다람쥐 말을 주게 한다", "Ask Haeram to run the beginner board from next month, with Grandpa's carved squirrel piece as a reward"], 1, ["판수 할아버지가 주머니에서 나무 말 하나를 꺼낸다. 기사 대신 다람쥐 머리. \"밤마다 깎았어.\" 해람이 그걸 받아 처음 배우는 판 옆 벤치에 놓는다. \"이거 잡는 사람한테 다음 대회 첫 판 줄게.\" 아이들이 몰려든다.", "Grandpa Pansu takes a wooden piece from a pocket: a knight with a squirrel's head instead of a horse's. \"Carved it at night.\" Haeram takes it and sets it by the beginner board. \"Whoever captures this gets first game at the next tournament.\" Kids crowd in."]],
       [["대회는 이벤트였으니 끝나면 판을 다 도서관에 돌려주자고 한다", "Say the tournament was a one-time thing, so return all boards to the library afterward"], 0, ["판이 상자로 돌아간다. 다음 주 벤치엔 판수 할아버지의 접는 판 하나. 할아버지와 해람이 둔다. 구경하던 아이들은 줄어든다.", "The boards go back in the box. Next week the bench has only Grandpa's folding board. Grandpa and Haeram play. Fewer kids watch."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.squirrel_knight) K.bag.ITEMS.squirrel_knight = { ic: "🐿️", n: ["다람쥐 기사 말", "A squirrel knight piece"], price: 0, buff: 10, d: ["판수 할아버지가 밤마다 깎은 나무 체스 말. 말 머리 대신 다람쥐 머리. 들고 있으면 10분 동안 XP +10%.", "A wooden chess piece Grandpa Pansu carved at night, with a squirrel's head instead of a horse's. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("ben:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("benchchess:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🐿️ 노은 아파트 앞 공원, 판수 할아버지가 벤치 양쪽을 오가며 혼자 체스를 둔다. 교복 입은 아이가 몇 걸음 뒤에서 판을 본다.", "🐿️ At a park by a Noeun apartment complex, Grandpa Pansu plays chess alone, switching sides of the bench. A kid in a school uniform watches from a few steps back."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "benchchess"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("squirrel_knight", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("벤치 위의 체스판", "A Chessboard on the Bench"));
      if (good) K.life?.add?.("social", 8);
      K.emit("benchChess", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🐿️", color: "#fdba74", t: L("벤치 위의 체스판", "A Chessboard on the Bench"), m: L(`${S.step + 1}/${N}장, 노은 아파트 단지 앞 공원`, `Chapter ${S.step + 1}/${N}, A park by a Noeun apartment complex`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "benchchess"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🐿️ 벤치 위의 체스판", "🐿️ A Chessboard on the Bench"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("노은 공원 벤치 셋에 체스판 넷과 모래시계. 처음 배우는 판 옆엔 다람쥐 머리 나무 말.", "Four chessboards and sand timers on three benches in the Noeun park. Next to the beginner board, a wooden piece with a squirrel's head."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 노은에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Noeun and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orbe:" + S.step + a) - mix("orbe:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "benchchess-done";
            p.append(el("p", null, res.gift ? L("판수 할아버지가 다람쥐 말을 하나 더 꺼낸다. \"이건 네 거. 하나 더 깎았어. 다음 대회 땐 이걸로 둬.\"", "Grandpa Pansu takes out another squirrel piece. \"This one's yours. I carved one more. Play with it at the next tournament.\"") : L("해람이 모래시계를 뒤집는다. \"한 판 해요. 두 번 뒤집기.\"", "Haeram flips a sand timer. \"One game. Two flips.\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.benchChess = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
