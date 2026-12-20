/* campus-longgreen.js: 🚦 초록불 서른두 초. 용전 복합터미널 앞 큰 사거리 보행 신호가 짧아 어르신들이 길 한가운데 섬에 갇히는 것을, 동네 교통 봉사 조 반장님(지어낸 인물)과 함께 재고 세고 알려 신호를 늘리는 시내 이야기 다섯 장.
   - 버스로 용전 가양(yongjeon-gayang)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 섬에 갇힌 걸음, 2장 숫자 모으기, 3장 막히는 차, 4장 그때까지 할 일, 5장 늘어난 초록불. 2장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 yellow_flag(반장님이 준 노란 건널목 깃발, 버프).
   이벤트 longGreen {step, good, done, warm}
   API: KRPG.longGreen = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.longgreen.v1"  끄기 ?longgreen=0, 시험 ?longgreenany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]longgreen=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.longgreen.v1", ANY = /[?&]longgreenany=1\b/.test(location.search), PLACE = "yongjeon-gayang";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["용전 복합터미널 앞 여덟 차로 사거리. 초록불이 깜빡이다 빨간불로 바뀐다. 보행 보조기를 민 어르신이 길 한가운데 좁은 섬에 멈춰 선다. 차들이 바로 옆을 지나간다. 형광 조끼를 입은 반장님이 뛰어온다.", "An eight-lane intersection outside the Yongjeon bus terminal. The green blinks, then turns red. An elder pushing a walker stops on the narrow island in the middle. Cars rush past inches away. A supervisor in a hi-vis vest runs over."],
      [[["다음 초록불에 어르신 옆에서 같이 건넌다", "Cross with the elder on the next green"], 1, ["한 걸음, 한 걸음. 건너편에 닿자 빨간불이다. 조 반장님이 숨을 고른다. \"매일 이래. 신호가 젊은 사람 걸음으로 맞춰져 있어.\"", "Step by step. You reach the far side just as it turns red. Supervisor Jo catches their breath. \"Every day. The signal's timed for young legs.\""]],
       [["휴대폰 초시계로 초록불 길이와 어르신 걸음 시간을 재 본다", "Time the green light and the elder's crossing on a phone stopwatch"], 1, ["초록불 이십 초. 어르신은 서른두 초. 반장님이 화면을 들여다본다. \"십이 초가 모자란 거구나. 숫자로 보니 다르네.\"", "Green: twenty seconds. The elder: thirty-two. Jo peers at the screen. \"Twelve seconds short. Looks different as a number.\""]],
       [["차들한테 왜 안 기다리냐고 소리친다", "Yell at the drivers for not waiting"], 0, ["창문 하나가 내려갔다 올라간다. 신호는 그대로다.", "One window rolls down, then back up. The signal stays the same."]]]],
    [["조 반장님: \"구청에 몇 번 말했어. 신호는 경찰이 정한다더라. 근데 경찰은 '얼마나 못 건너는데요?' 하고 묻지.\"", "Jo: \"I've told the district office. They say the police set signals. The police ask, 'How many people can't make it?'\""],
      [[["일주일 동안 아침저녁으로 초록불 안에 못 건넌 사람 수를 표로 센다", "Count, morning and evening for a week, how many people don't make it across on green"], 1, ["보조기 열하나, 유모차 여섯, 목발 둘, 큰 짐 든 사람 열넷. 반장님이 표를 접어 조끼 주머니에 넣는다. \"이게 답이다.\"", "Eleven walkers, six strollers, two on crutches, fourteen carrying big bags. Jo folds the chart into the vest pocket. \"There's our answer.\""]],
       ["friend", 1, ["친구가 도로 폭 삼십이 미터를 어르신 걸음 초속 1미터로 나눈 계산을 들고 온다. \"서른두 초는 있어야 해요.\" 반장님이 계산지를 조끼에 꽂는다.", "Your friend brings the math: thirty-two meters of road divided by an elder's one meter per second. \"It needs at least thirty-two seconds.\" Jo pins the sheet to the vest."]],
       [["민원 게시판에 '신호 짧음' 한 줄을 올리자고 한다", "Suggest posting 'Signal too short' on the complaints board"], 0, ["답글이 달린다. \"검토하겠습니다.\" 그 뒤로 아무 소식이 없다.", "A reply: \"We will review it.\" Nothing after that."]]]],
    [["경찰서 교통 담당자가 표를 본다. \"숫자는 알겠어요. 근데 초록불을 늘리면 터미널 쪽 차가 꽉 막혀요. 출퇴근에는 버스도 서요.\"", "The police traffic officer looks at the chart. \"I see the numbers. But longer greens jam traffic by the terminal. At rush hour the buses back up too.\""],
      [[["출퇴근 시간은 두고, 어르신이 많은 낮 시간에만 늘리자고 한다", "Suggest leaving rush hour alone and extending only midday, when elders cross most"], 1, ["담당자가 표의 시간 칸을 짚는다. 못 건넌 사람은 대부분 열 시에서 네 시 사이다. \"그건 해 볼 만하네요.\"", "The officer runs a finger down the time column. Most missed crossings were between ten and four. \"That's doable.\""]],
       [["남은 초를 보여 주는 숫자 신호등을 먼저 달아 달라고 한다", "Ask for a countdown timer on the signal first"], 1, ["\"숫자가 보이면 건너도 될지 아니까요.\" 담당자가 고개를 끄덕인다. \"그건 예산이 있어요. 다음 달에.\"", "\"If people see the seconds, they know whether to start.\" The officer nods. \"There's budget for that. Next month.\""]],
       [["어르신들은 육교로 가시면 된다고 한다", "Say the elders could use the footbridge"], 0, ["반장님이 고개를 돌린다. \"계단이 마흔 개야. 보조기 들고?\"", "Jo turns away. \"Forty steps. With a walker?\""]]]],
    [["신호가 바뀌려면 두 달이 걸린다. 반장님: \"그동안 다치면 안 되는데.\"", "The signal change will take two months. Jo: \"Nobody can get hurt in the meantime.\""],
      [[["횡단보도 양쪽에 노란 깃발 통을 두고, 깃발을 들고 건너면 차가 보게 하자고 한다", "Put yellow flag bins at both ends so people can carry a flag across where drivers see it"], 1, ["어르신 하나가 깃발을 높이 들고 건넌다. 우회전하려던 차가 멈춘다. 건너편 통에 깃발이 꽂힌다.", "An elder crosses holding a flag high. A car about to turn right stops. The flag lands in the bin on the far side."]],
       [["가운데 섬에 접이식 의자를 두어 쉬어 가게 하자고 한다", "Suggest a folding seat on the middle island for resting"], 1, ["섬에 작은 의자가 선다. 빨간불에 걸린 어르신이 앉아 숨을 고른다. \"서 있을 때보다 덜 무섭네.\"", "A small seat goes up on the island. An elder caught by the red sits and breathes. \"Less scary than standing.\""]],
       [["그냥 조심하시라고 전단만 돌린다", "Just hand out 'Be careful' flyers"], 0, ["전단이 터미널 앞 쓰레기통에 쌓인다.", "The flyers pile up in the terminal trash can."]]]],
    [["두 달 뒤 오전 열한 시. 신호등 아래 숫자가 켜진다. 32, 31, 30. 조 반장님 옆에 처음 그 어르신이 보조기를 잡고 선다.", "Two months later, eleven a.m. A number lights up under the signal: 32, 31, 30. Beside Jo stands the same elder, hands on the walker."],
      [[["어르신 걸음에 맞춰 같이 건너며 숫자를 소리 내어 센다", "Cross at the elder's pace and count the seconds aloud"], 1, ["\"5, 4.\" 어르신 발이 건너편 턱에 닿는다. 숫자가 3에서 멈춘 것처럼 보인다. 반장님이 조끼 주머니의 표를 꺼내 쥔다.", "\"Five, four.\" The elder's foot touches the far curb. The number seems to stop at three. Jo pulls the chart from the vest pocket and grips it."]],
       [["세었던 표와 깃발 통 방법을 다른 사거리 봉사 모임에 나눈다", "Share the counting chart and flag bins with volunteer groups at other intersections"], 1, ["반장님 휴대폰이 울린다. 가양동 사거리 봉사자다. \"그 표 양식 좀 보내 주세요.\"", "Jo's phone buzzes. It's a volunteer at the Gayang intersection. \"Could you send me that chart template?\""]],
       [["바뀐 걸 확인했으니 바로 떠난다", "Confirm it changed and leave"], 0, ["숫자가 0이 된다. 다음 초록불을 기다리는 사람들 사이에 반장님 혼자 깃발을 든다.", "The number hits zero. Among those waiting for the next green, Jo holds a flag alone."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.yellow_flag) K.bag.ITEMS.yellow_flag = { ic: "🚦", n: ["노란 건널목 깃발", "A yellow crossing flag"], price: 0, buff: 10, d: ["조 반장님이 깃발 통에서 하나 뽑아 준 노란 깃발. 들고 있으면 10분 동안 XP +10%.", "A yellow flag Jo pulled from the crossing bin for you. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("lon:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("longgreen:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🚦 용전 터미널 앞 사거리 한가운데, 보조기를 민 어르신이 빨간불에 갇힌다.", "🚦 At the Yongjeon terminal intersection, an elder with a walker is stranded mid-road by a red light."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "longgreen"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("yellow_flag", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("초록불 서른두 초", "Thirty-two seconds of green"));
      if (good) K.life?.add?.("social", 8);
      K.emit("longGreen", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🚦", color: "#4ade80", t: L("초록불 서른두 초", "Thirty-two seconds of green"), m: L(`${S.step + 1}/${N}장, 용전 가양`, `Chapter ${S.step + 1}/${N}, Yongjeon`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "longgreen"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🚦 초록불 서른두 초", "🚦 Thirty-two seconds of green"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("용전 터미널 앞 신호등 아래 숫자가 32부터 센다. 횡단보도 양쪽 노란 깃발 통이 반쯤 비었다.", "Under the Yongjeon terminal signal, the countdown starts at 32. The yellow flag bins at both ends are half empty."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 용전 가양에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Yongjeon and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orlo:" + S.step + a) - mix("orlo:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "longgreen-done";
            p.append(el("p", null, res.gift ? L("헤어질 때 조 반장님이 깃발 하나를 건넨다. \"큰길 건널 때 들어. 너도 누가 봐야 하니까.\"", "As you part, Jo hands you a flag. \"Carry it on big roads. People need to see you too.\"") : L("반장님이 깃발을 흔들어 인사한다. 숫자가 다시 32부터 센다.", "Jo waves a flag goodbye. The countdown starts again at 32.")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.longGreen = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
