/* campus-gateball.js: 🏑 공원 시간표. 관평 근린공원 게이트볼장에서 아침마다 경기하는 어르신 팀 남 회장님(지어낸 인물)과, 방과 후 공을 차고 싶은 중학생들이 한 마당을 나눠 쓰는 법을 찾는 시내 이야기 다섯 장.
   - 버스로 관평 전민(gwanpyeong-jeonmin)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 굴러든 축구공, 2장 시간 나누기, 3장 서로의 경기, 4장 섞은 팀, 5장 세대 섞어 한 판. 2장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 wood_ball(회장님이 준 게이트볼 나무 공, 버프).
   이벤트 gateBall {step, good, done, warm}
   API: KRPG.gateBall = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.gateball.v1"  끄기 ?gateball=0, 시험 ?gateballany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]gateball=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.gateball.v1", ANY = /[?&]gateballany=1\b/.test(location.search), PLACE = "gwanpyeong-jeonmin";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["관평 근린공원. 게이트볼장에서 어르신 여섯이 숨죽이고 공 하나를 본다. 그때 축구공이 날아와 게이트볼 공을 쳐 낸다. 어르신 하나가 \"또야!\" 하고 소리친다. 담장 밖 중학생 넷이 얼어붙는다.", "A Gwanpyeong neighborhood park. Six elders hold their breath over one gateball shot. A soccer ball flies in and knocks the gateball away. One elder shouts, \"Again!\" Four middle schoolers outside the fence freeze."],
      [[["중학생들과 같이 공을 주우러 가서 먼저 사과한다", "Go with the middle schoolers to fetch the ball and apologize first"], 1, ["\"죄송합니다.\" 넷이 꾸벅 고개를 숙인다. 남 회장님이 지팡이 같은 채를 내려놓는다. \"공원에 공 찰 데가 여기밖에 없긴 하지.\"", "\"We're sorry.\" All four bow. Chairperson Nam lowers the mallet. \"Well, this is the only open ground in the park.\""]],
       [["어르신들께 방금 그 공이 어떤 상황이었는지 묻는다", "Ask the elders what was happening with that shot"], 1, ["\"마지막 문 통과하면 이기는 공이었어.\" 남 회장님이 손가락으로 길을 그린다. 듣던 중학생 하나가 \"아, 진짜 죄송해요\" 한다.", "\"That ball was going through the last gate for the win.\" Nam traces the path with a finger. A middle schooler listening says, \"Oh. Really sorry.\""]],
       [["\"공원은 다 같이 쓰는 거잖아요\" 하고 아이들 편을 든다", "Side with the kids: \"The park belongs to everyone\""], 0, ["어르신들이 말없이 채를 챙겨 간다. 다음 날 게이트볼장에 '공놀이 금지' 팻말이 선다.", "The elders gather their mallets without a word. Next day a 'No ball games' sign goes up by the court."]]]],
    [["남 회장님: \"우리는 아침 여섯 시부터 열한 시. 오후엔 몇 명 안 나와.\" 중학생: \"저희는 학교 끝나고 네 시부터요.\" 겹치는 시간은 거의 없다.", "Nam: \"We play six to eleven in the morning. Only a few come in the afternoon.\" A middle schooler: \"We come after school, from four.\" Almost no overlap."],
      [[["공원 입구에 오전은 게이트볼, 오후 네 시부터 여섯 시는 공놀이라고 쓴 시간표 판을 세우자고 한다", "Suggest a schedule board at the entrance: mornings for gateball, four to six for ball games"], 1, ["판자에 두 칸이 그려진다. 남 회장님이 오전 칸에, 중학생 반장이 오후 칸에 이름을 적는다. \"이렇게 쉬운 걸.\"", "Two columns go on a board. Nam signs the morning column, the middle school class rep the afternoon. \"That simple, huh.\""]],
       ["friend", 1, ["친구가 체육관에서 안 쓰는 낮은 그물 펜스를 빌려 온다. 게이트볼장 둘레에 세우자 공이 넘어오지 않는다. 회장님이 그물을 손으로 흔들어 본다. \"튼튼하네.\"", "Your friend borrows a low net fence the gym wasn't using. Set up around the gateball court, it stops stray balls. Nam gives it a shake. \"Sturdy.\""]],
       [["구청에 축구장을 따로 지어 달라고 하자고 한다", "Suggest asking the district to build a separate soccer field"], 0, ["중학생들이 웃는다. \"저희 졸업하고 생기겠네요.\"", "The middle schoolers laugh. \"It'll open after we graduate.\""]]]],
    [["시간표는 지켜지는데 두 쪽은 여전히 말을 안 한다. 오후 네 시에 어르신들이 짐을 싸고, 중학생들은 어르신들이 다 나갈 때까지 담장 밖에서 기다린다.", "The schedule holds, but the two groups still don't talk. At four, the elders pack up, and the kids wait outside the fence until they've all left."],
      [[["중학생들에게 게이트볼 한 판을 배워 보자고 한다", "Suggest the middle schoolers learn one game of gateball"], 1, ["첫 공이 문에 맞고 튕긴다. 남 회장님이 웃으며 채 잡는 법을 고쳐 준다. \"축구처럼 세게 차는 게 아니야. 살살 밀어.\"", "The first shot bounces off the gate. Nam laughs and fixes the grip. \"It's not soccer. Don't kick it. Ease it.\""]],
       [["어르신 한 분께 중학생들 축구 심판을 부탁한다", "Ask one of the elders to referee the kids' soccer"], 1, ["호루라기를 목에 건 어르신이 손을 번쩍 든다. \"반칙! 손 썼어!\" 중학생들이 항의하다가 웃음이 터진다.", "An elder with a whistle around the neck throws up a hand. \"Foul! Hand ball!\" The kids protest, then crack up."]],
       [["각자 시간만 지키면 된다고 둔다", "Leave it: as long as everyone keeps their time"], 0, ["네 시 정각. 어르신들이 나가고 중학생들이 들어온다. 둘 사이에 인사가 없다.", "Four o'clock sharp. Elders out, kids in. No greetings in between."]]]],
    [["남 회장님이 먼저 말을 꺼낸다. \"우리랑 한 판 붙어 볼래? 게이트볼은 우리가 이기고, 공 차는 건 너희가 이기겠지만.\"", "Nam speaks first this time. \"Want to play us? We'd win at gateball, you'd win at soccer, but still.\""],
      [[["어르신 셋, 중학생 둘을 섞은 팀 둘로 나누자고 한다", "Suggest two mixed teams, three elders and two kids each"], 1, ["팀 이름은 \"새벽\"과 \"방과 후\". 어르신이 공 길을 읽고, 중학생이 멀리 굴린다. 연습만 했는데 벌써 서로 소리친다. \"오른쪽 문!\"", "Teams \"Dawn\" and \"After School.\" Elders read the angles, kids roll it long. Just practicing and they're already calling out, \"Right gate!\""]],
       [["게이트볼 문 셋과 승부차기 다섯 번을 합친 쉬운 규칙을 만들자고 한다", "Suggest simple rules combining three gateball gates and five penalty kicks"], 1, ["회장님이 칠판에 점수판을 그린다. \"문 하나에 1점, 골 하나에 1점.\" 중학생이 \"골키퍼는 누가 해요?\" 하자 어르신 하나가 장갑을 낀다.", "Nam draws a scoreboard. \"One point a gate, one point a goal.\" A kid asks, \"Who's goalie?\" and an elder pulls on gloves."]],
       [["진 팀이 간식을 사는 내기를 걸자고 한다", "Suggest the losing side buys snacks"], 0, ["어르신과 중학생이 서로 쳐다본다. 내기가 걸리자 연습이 말싸움이 된다.", "Elders and kids eye each other. Once there's a bet, practice turns into bickering."]]]],
    [["토요일 오후, 관평 근린공원. \"새벽\" 대 \"방과 후\". 게이트볼장 둘레에 그물 펜스, 한쪽 끝엔 작은 골대. 동네 사람들이 벤치에 줄지어 앉았다.", "Saturday afternoon in the Gwanpyeong park. \"Dawn\" versus \"After School.\" A net fence around the gateball court, a small goal at one end. Neighbors line the benches."],
      [[["마지막 공을 중학생과 어르신이 함께 치게 한다", "Have a kid and an elder take the last shot together"], 1, ["두 손이 채 하나를 잡는다. 살살. 공이 마지막 문을 지나 멈춘다. 벤치가 들썩인다. 남 회장님이 중학생 어깨를 두드린다.", "Two pairs of hands on one mallet. Gently. The ball rolls through the last gate and stops. The benches erupt. Nam claps the kid on the shoulder."]],
       [["경기 뒤 시간표 판에 '토요일 오후: 같이' 칸을 새로 그린다", "After the game, add a 'Saturday afternoon: together' column to the schedule board"], 1, ["중학생 반장이 분필로 칸을 긋는다. 남 회장님이 그 칸에 이름을 맨 먼저 적는다.", "The class rep chalks in the column. Nam signs it first."]],
       [["점수만 적고 해산한다", "Just record the score and break up"], 0, ["7대 6. 어르신들은 동쪽 문으로, 중학생들은 서쪽 문으로 나간다.", "Seven to six. Elders out the east gate, kids out the west."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.wood_ball) K.bag.ITEMS.wood_ball = { ic: "🏑", n: ["게이트볼 나무 공", "A wooden gateball"], price: 0, buff: 10, d: ["남 회장님이 경기 뒤 건넨 오래된 게이트볼 공. 손때가 반질반질하다. 들고 있으면 10분 동안 XP +10%.", "An old gateball Chairperson Nam handed you after the game, polished by years of hands. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("gat:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("gateball:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🏑 관평 공원 게이트볼장에 축구공이 날아든다. \"또야!\"", "🏑 A soccer ball lands on the Gwanpyeong park gateball court. \"Again!\""));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "gateball"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("wood_ball", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("공원 시간표", "The park schedule"));
      if (good) K.life?.add?.("social", 8);
      K.emit("gateBall", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🏑", color: "#bef264", t: L("공원 시간표", "The park schedule"), m: L(`${S.step + 1}/${N}장, 관평 전민`, `Chapter ${S.step + 1}/${N}, Gwanpyeong`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "gateball"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🏑 공원 시간표", "🏑 The park schedule"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("관평 근린공원 입구 시간표 판에 \"토요일 오후: 같이\" 칸이 있다. 그물 펜스 너머로 공 굴러가는 소리와 웃음이 섞인다.", "The Gwanpyeong park schedule board has a \"Saturday afternoon: together\" column. Rolling balls and laughter mix beyond the net fence."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 관평 전민에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Gwanpyeong and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orga:" + S.step + a) - mix("orga:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "gateball-done";
            p.append(el("p", null, res.gift ? L("경기가 끝나고 남 회장님이 반질반질한 나무 공을 건넨다. \"삼십 년 친 공이야. 살살 미는 거, 잊지 마.\"", "After the game Nam hands you a polished wooden ball. \"Thirty years of play in this. Remember: ease it.\"") : L("회장님이 채를 들어 인사한다. 중학생들이 그물 펜스를 접어 창고로 나른다.", "Nam raises the mallet in farewell. The kids fold up the net fence and carry it to storage.")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.gateBall = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
