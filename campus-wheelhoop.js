/* campus-wheelhoop.js: 🦽 다섯 번째 바퀴. 중구 남쪽 동네 체육관에서 넷뿐이라 경기를 못 나가는 휠체어 농구팀 '보문 바퀴'의 주장 도율과 열다섯 살 막내 은찬(모두 지어낸 인물)을 도와, 다섯 번째 선수를 찾고 첫 통합 경기를 치르는 시내 이야기 다섯 장.
   - 버스로 중구 남쪽(junggu-south)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 넷뿐인 팀, 2장 다섯 번째 선수, 3장 경기용 휠체어, 4장 체육관 바닥, 5장 첫 경기. 2장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 wheel_tape(손바퀴 테이프, 버프).
   이벤트 wheelHoop {step, good, done, warm}
   API: KRPG.wheelHoop = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.wheelhoop.v1"  끄기 ?wheelhoop=0, 시험 ?wheelhoopany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]wheelhoop=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.wheelhoop.v1", ANY = /[?&]wheelhoopany=1\b/.test(location.search), PLACE = "junggu-south";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["중구 남쪽 동네 체육관. 바퀴가 바닥을 긁는 소리, 공이 림을 때리는 소리. 휠체어 넷이 코트를 가로지른다. 주장 도율이 공을 받아 돌아선다. \"구경만 하지 말고 앉아 봐요. 우리 팀은 넷이라 대회에 못 나가거든요. 다섯이 있어야 해서.\"", "A neighborhood gym in southern Jung-gu. Wheels scraping the floor, a ball banging the rim. Four wheelchairs cut across the court. Captain Doyul catches the ball and spins around. \"Don't just watch, sit down. There are only four of us, so we can't enter tournaments. You need five.\""],
      [[["빈 휠체어에 앉아 골밑 슛을 한 번 던져 본다", "Sit in the spare wheelchair and try a shot under the basket"], 1, ["앉아서 던지니 림이 하늘만큼 높다. 공이 림 아래를 스친다. 도율이 웃는다. \"다들 처음엔 그래요. 다리 힘 없이 팔로만 던져야 하거든.\" 막내 은찬이 공을 주워 다시 건넨다. \"한 번 더요.\"", "Shooting from a seat, the rim looks sky-high. The ball grazes under it. Doyul laughs. \"Everyone does that at first. You throw with your arms alone, no legs.\" The youngest, Eunchan, grabs the ball and hands it back. \"One more.\""]],
       [["막내 은찬에게 언제부터 농구를 했는지 묻는다", "Ask the youngest, Eunchan, how long they've been playing"], 1, ["\"작년에 사고 나고 반년은 방에만 있었어요. 재활 병원 선생님이 여기 데려왔어요.\" 은찬이 바퀴를 한 바퀴 굴린다. \"처음엔 공 받다가 넘어졌는데, 도율 주장이 뭐라는 줄 알아요? 넘어지는 법부터 배우재요.\"", "\"After my accident last year, I stayed in my room for half a year. A therapist at the rehab hospital brought me here.\" Eunchan rolls a wheel forward. \"I fell over catching the ball my first time. Know what Doyul said? Learn how to fall first.\""]],
       [["힘들 텐데 무리하지 말라고 한다", "Tell them it must be hard, so don't push yourselves"], 0, ["도율이 공을 튕긴다. \"그 말 하루에 열 번은 들어요.\" 다시 코트로 돌아선다.", "Doyul bounces the ball. \"I hear that ten times a day.\" They turn back to the court."]]]],
    [["\"다섯 번째 선수만 있으면 시 대회 통합 리그에 나갈 수 있어요. 통합 리그는 장애 없는 사람도 휠체어 타고 같이 뛰어도 돼요. 그런데 누가 오겠어요.\"", "\"With one more player, we could enter the city's integrated league. In the integrated league, non-disabled players can play in wheelchairs too. But who'd come?\""],
      [[["체육관 게시판과 동네 고등학교 농구부에 '휠체어 타고 같이 뛸 사람' 쪽지를 붙인다", "Post 'Play with us in a wheelchair' notes on the gym board and at the local high school basketball club"], 1, ["사흘 뒤 고등학교 농구부 주장이 찾아온다. \"서서 하는 농구는 자신 있었는데요.\" 첫 연습에서 휠체어를 세 번 넘어뜨린다. 은찬이 넘어지는 법부터 가르친다.", "Three days later, the high school team captain shows up. \"I was confident at regular basketball.\" They tip the wheelchair over three times at first practice. Eunchan teaches them how to fall first."]],
       ["friend", 1, ["친구가 학교 농구 동아리를 데려온다. 대학생 셋이 번갈아 휠체어에 앉는다. 한 명이 숨을 몰아쉰다. \"팔이 터질 것 같아요.\" 도율이 등을 두드린다. \"이제 우리 팀 후보 선수까지 생겼네.\"", "Your friend brings the campus basketball club. Three students take turns in the chair. One gasps for breath. \"My arms are about to fall off.\" Doyul pats their back. \"Now we've even got subs.\""]],
       [["시청에 선수를 모아 달라고 요청하자고 한다", "Suggest asking city hall to recruit players for them"], 0, ["담당자가 친절하게 답한다. \"선수 모집은 팀에서 하셔야 해요.\" 대회 접수 마감이 한 주 줄어든다.", "The official answers kindly. \"Teams have to recruit their own players.\" The registration deadline is a week closer."]]]],
    [["새 선수가 왔는데 의자가 없다. 일상용 휠체어로는 방향을 못 틀고, 경기용 휠체어는 한 대에 수백만 원이다. 도율이 팀 통장을 들여다본다. \"이걸로는 바퀴 하나도 못 사요.\"", "A new player has come, but there's no chair. You can't turn fast in an everyday wheelchair, and a sports wheelchair costs millions of won. Doyul looks at the team account. \"This wouldn't buy a single wheel.\""],
      [[["구 장애인체육회에 경기용 휠체어 대여가 되는지 같이 알아본다", "Look into renting a sports wheelchair from the district para-sports association together"], 1, ["\"창고에 낡은 경기용 두 대 있어요. 바퀴만 갈면 돼요.\" 체육회 직원이 열쇠를 건넨다. 도율과 은찬이 먼지를 털고 바퀴를 간다. 은찬이 첫 바퀴를 굴린다. \"이거 빨라요!\"", "\"There are two old sports chairs in storage. They just need new wheels.\" The staffer hands over a key. Doyul and Eunchan dust them off and swap the wheels. Eunchan rolls the first one. \"This thing is fast!\""]],
       [["동네 자전거 가게 사장님께 낡은 휠체어를 경기용으로 손봐 줄 수 있는지 여쭌다", "Ask the neighborhood bike shop owner if they can rework an old wheelchair for sport use"], 1, ["사장님이 휠체어를 이리저리 돌려 본다. \"바퀴 기울기만 바꾸면 되겠네. 자전거랑 원리는 같아.\" 사흘 뒤, 바퀴가 팔자로 벌어진 휠체어가 나온다. 도율이 한 바퀴 돌고 엄지를 든다.", "The owner turns the chair this way and that. \"Just change the wheel camber. Same principle as a bike.\" Three days later, out comes a chair with wheels angled out. Doyul does a lap and gives a thumbs-up."]],
       [["일상용 휠체어로 일단 버텨 보자고 한다", "Say they should just make do with everyday wheelchairs for now"], 0, ["첫 연습 경기에서 새 선수가 급하게 돌다 옆으로 넘어진다. 다행히 다치진 않았지만 다음 주에 안 나온다.", "In the first scrimmage, the new player turns too fast and tips over. No one's hurt, but they don't come back the next week."]]]],
    [["체육관 관리인이 팀을 부른다. \"배드민턴 동호회에서 항의가 왔어요. 바퀴 자국이 바닥에 남는다고. 대관을 다시 생각해 봐야겠어요.\" 코트 바닥에 검은 줄이 여럿 그어져 있다.", "The gym manager calls the team over. \"The badminton club complained. Wheel marks on the floor. I may have to rethink your booking.\" Dark streaks run across the court."],
      [[["연습 끝날 때마다 팀이 다 같이 바닥 자국을 지우고, 바퀴를 닦고 들어오기로 한다", "Agree that after every practice the whole team scrubs off the marks, and wipes the wheels before coming in"], 1, ["걸레 다섯 개, 지우개 다섯 개. 연습 뒤 십 분, 다섯이 엎드려 바닥을 문지른다. 다음 주 배드민턴 동호회 회장이 한 마디 한다. \"바닥이 우리 쓸 때보다 깨끗하네.\"", "Five mops, five erasers. Ten minutes after each practice, all five lean down and scrub. The next week, the badminton club chair says, \"The floor's cleaner than when we use it.\""]],
       [["배드민턴 동호회와 같이 휠체어 배드민턴 한 판을 하자고 제안한다", "Propose a game of wheelchair badminton with the badminton club"], 1, ["배드민턴 회원들이 휠체어에 앉는다. 셔틀콕 하나 받으려다 다들 허우적댄다. 웃음이 터진다. 회장이 땀을 닦는다. \"바퀴 자국쯤이야. 다음 주에 한 판 더 해요.\"", "The badminton players sit in the chairs. Everyone flails trying to reach a single shuttlecock. Laughter breaks out. The chair wipes their brow. \"A few wheel marks, who cares. Rematch next week.\""]],
       [["휠체어도 체육관을 쓸 권리가 있다고 따진다", "Argue that wheelchairs have just as much right to use the gym"], 0, ["맞는 말이다. 그런데 관리인은 대관 시간을 밤 아홉 시 이후로 옮긴다. 은찬은 그 시간에 못 온다.", "It's true. But the manager moves the booking to after nine p.m. Eunchan can't come that late."]]]],
    [["시 통합 리그 첫 경기. '보문 바퀴' 다섯 대가 코트에 선다. 관중석에 재활 병원 선생님, 자전거 가게 사장님, 배드민턴 동호회가 앉아 있다. 종료 30초 전, 한 점 차로 지고 있다. 공이 은찬에게 간다.", "The city integrated league opener. Five 'Bomun Wheels' chairs take the court. In the stands: the rehab therapist, the bike shop owner, the badminton club. Thirty seconds left, down by one. The ball goes to Eunchan."],
      [[["관중석에서 \"넘어져도 괜찮아!\" 하고 외친다", "Shout from the stands, \"It's okay to fall!\""], 1, ["은찬이 씩 웃는다. 몸을 크게 기울여 던진다. 휠체어가 옆으로 넘어간다. 공은 림을 한 바퀴 돌고 들어간다. 넘어진 채로 은찬이 두 팔을 든다. 도율이 바퀴를 굴려 와 은찬을 일으킨다.", "Eunchan grins. Leans way over and shoots. The chair tips sideways. The ball rolls once around the rim and drops. Still on the floor, Eunchan throws both arms up. Doyul rolls over and pulls them upright."]],
       [["경기 끝나고 상대 팀과 다 같이 사진 찍자고 제안한다", "After the game, suggest a group photo with the opposing team"], 1, ["이긴 팀, 진 팀, 관중석 사람들까지 코트 한가운데 모인다. 휠체어 열 대가 둥글게 선다. 상대 팀 주장이 도율에게 말한다. \"다음 달 연습 경기 해요. 우리도 선수가 모자라서.\"", "Winners, losers, and the crowd all gather at center court. Ten chairs form a circle. The other team's captain tells Doyul, \"Let's scrimmage next month. We're short on players too.\""]],
       [["점수만 확인하고 나간다", "Check the score and leave"], 0, ["복도에서 체육관 안 함성이 들린다. 누가 넣었는지는 나중에 단체방에서 본다.", "From the hallway, you hear the gym erupt. You find out who scored later, in the group chat."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.wheel_tape) K.bag.ITEMS.wheel_tape = { ic: "🦽", n: ["손바퀴 테이프", "A roll of push-rim tape"], price: 0, buff: 10, d: ["중구 휠체어 농구팀 보문 바퀴에서 은찬이 건넨 손바퀴 테이프 한 롤. 들고 있으면 10분 동안 XP +10%.", "A roll of push-rim tape Eunchan gave you at the Bomun Wheels wheelchair basketball team in Jung-gu. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("whe:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("wheelhoop:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🦽 중구 남쪽 동네 체육관에서 바퀴가 바닥을 긁는 소리와 공 소리가 함께 울린다.", "🦽 Wheels squeal and a ball bangs in a neighborhood gym in southern Jung-gu."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "wheelhoop"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("wheel_tape", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("다섯 번째 바퀴", "The fifth wheel"));
      if (good) K.life?.add?.("social", 8);
      K.emit("wheelHoop", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🦽", color: "#a5f3fc", t: L("다섯 번째 바퀴", "The fifth wheel"), m: L(`${S.step + 1}/${N}장, 중구 남쪽 동네 체육관`, `Chapter ${S.step + 1}/${N}, Neighborhood gym, southern Jung-gu`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "wheelhoop"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🦽 다섯 번째 바퀴", "🦽 The fifth wheel"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("중구 남쪽 체육관 벽에 \"보문 바퀴\" 첫 경기 사진이 붙어 있다. 휠체어 열 대가 둥글게 섰다. 코트 구석엔 걸레 다섯 개가 가지런하다.", "The \"Bomun Wheels\" first-game photo hangs on the southern Jung-gu gym wall, ten chairs in a circle. Five mops lean neatly in a corner of the court."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 중구 남쪽에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to southern Jung-gu and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orwh:" + S.step + a) - mix("orwh:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "wheelhoop-done";
            p.append(el("p", null, res.gift ? L("은찬이 손바퀴에 감던 테이프 한 롤을 던져 준다. \"손 안 미끄러지게요. 다음엔 같이 뛰어요.\"", "Eunchan tosses you a roll of the tape they wrap the push rims with. \"Keeps your hands from slipping. Play with us next time.\"") : L("도율이 공을 높이 들어 보인다. \"화요일 저녁 연습이에요!\"", "Doyul holds the ball up high. \"Practice is Tuesday evening!\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.wheelHoop = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
