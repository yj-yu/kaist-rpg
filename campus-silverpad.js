/* campus-silverpad.js: 🎮 갈마 경로당 게임단. 갈마동 경로당에 손주가 두고 간 게임기로 축구 게임을 하던 일흔아홉 봉구 할아버지와 여든둘 두례 할머니(모두 지어낸 인물)가 구청 '어르신 게임 대회' 포스터를 보고, 동네 PC방 사장 하빈, 주인공과 함께 넷이 팀을 꾸려 대회에 나가는 시내 이야기 다섯 장.
   - 버스로 월평 갈마(wolpyeong-galma)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 헷갈리는 버튼, 2장 프로젝터 화면, 3장 버티는 작전, 4장 0 대 3, 5장 금요일 세대 리그. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 stickerpad(색 스티커 붙은 게임 패드, 버프).
   이벤트 silverPad {step, good, done, warm}
   API: KRPG.silverPad = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.silverpad.v1"  끄기 ?silverpad=0, 시험 ?silverpadany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]silverpad=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.silverpad.v1", ANY = /[?&]silverpadany=1\b/.test(location.search), PLACE = "wolpyeong-galma";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["갈마동 경로당, 오후 두 시. 텔레비전 앞에서 봉구 할아버지와 두례 할머니가 게임 패드를 쥐고 있다. 화면 속 선수가 엉뚱한 쪽으로 달린다. \"이 동그라미가 차는 거여, 세모가 차는 거여?\" 벽에 구청 포스터가 붙어 있다. '어르신 게임 대회, 네 명 한 팀.'", "A Galma-dong senior center, 2 p.m. In front of the TV, Grandpa Bonggu and Grandma Durye grip game pads. The player on screen runs the wrong way. \"Is circle the kick, or triangle?\" A district poster on the wall: \"Seniors' Game Tournament, teams of four.\""],
      [[["버튼마다 색 스티커를 붙이고, 종이에 '빨강은 차기, 파랑은 패스'라고 크게 적어 드리자고 한다", "Suggest putting color stickers on each button and writing big on paper: \"Red is kick, blue is pass\""], 1, ["빨강, 파랑, 노랑, 초록. 두례 할머니가 종이를 텔레비전 밑에 붙인다. 다음 판. 봉구 할아버지가 빨강을 누른다. 공이 골대로 날아간다. 들어간다. 경로당이 떠나갈 듯하다. 봉구 할아버지가 패드를 높이 든다. \"내가 넣었어!\"", "Red, blue, yellow, green. Grandma Durye tapes the paper under the TV. Next game, Grandpa Bonggu presses red. The ball flies toward the goal. In. The senior center erupts. Grandpa Bonggu holds the pad up high. \"I scored!\""]],
       [["포스터를 가리키며 두 분이 정말 대회에 나가고 싶은지 먼저 여쭤 본다", "Point at the poster and first ask whether they really want to enter"], 1, ["두례 할머니가 포스터를 오래 본다. \"우리 손주가 맨날 이것만 해서 미웠거든. 근데 해 보니까 재밌어. 손주랑 할 얘기가 생겼어.\" 봉구 할아버지가 덧붙인다. \"나가면 손주가 보러 올까?\" 둘이 동시에 고개를 끄덕인다. \"나가자.\"", "Grandma Durye studies the poster a long time. \"I used to resent our grandkid for playing this all day. But it's fun. Now we have something to talk about.\" Grandpa Bonggu adds, \"If we enter, will the grandkid come watch?\" Both nod at once. \"Let's enter.\""]],
       [["어르신들은 이런 것보다 다른 놀이가 맞지 않냐고 한다", "Say this kind of thing doesn't suit seniors, maybe another pastime would fit better"], 0, ["두례 할머니가 패드를 내려놓는다. \"그렇지, 우리가 무슨.\" 게임기는 텔레비전 밑 서랍으로 들어간다. 포스터는 그 주에 다른 공지에 가려진다.", "Grandma Durye sets the pad down. \"Right, who are we kidding.\" The console goes into the drawer under the TV. That week the poster gets covered by another notice."]]]],
    [["팀원이 둘 더 필요하다. 경로당 어르신들이 구경은 하는데 하려고는 안 한다. \"눈이 침침해서 화면이 안 보여.\" \"손이 느려.\" 텔레비전은 작고, 소파는 멀다.", "Two more teammates are needed. The other seniors watch but won't play. \"My eyes are dim, I can't see the screen.\" \"My hands are slow.\" The TV is small and the sofa far away."],
      [[["경로당에 있는 강의용 프로젝터로 벽에 화면을 크게 띄우자고 한다", "Suggest using the senior center's lecture projector to throw the game big on the wall"], 1, ["벽 한 면이 축구장이 된다. 선수가 사람만 하다. 구경하던 영분 할머니가 일어선다. \"이렇게 크면 나도 보이네.\" 패드를 잡는다. 십 분 뒤 영분 할머니가 첫 패스를 성공한다. 팀원 셋.", "One whole wall becomes a soccer field, the players almost life-size. Grandma Yeongbun, who'd been watching, stands. \"This big, even I can see it.\" Picks up a pad. Ten minutes later Grandma Yeongbun makes a first successful pass. Three on the team."]],
       [["골목 PC방 하빈 사장에게 코치를 부탁해 보자고 한다", "Suggest asking Habin, who runs the PC café in the alley, to coach"], 1, ["하빈이 경로당에 온다. 처음엔 어색하게 웃는다. 그러다 진지해진다. \"할아버지, 패스는 길게 누르면 멀리 가요. 짧게 누르면 짧게.\" 봉구 할아버지가 따라 한다. 하빈이 손뼉을 친다. 그날 저녁 경로당 옆 동 할아버지가 와서 묻는다. \"나도 끼워 줘.\" 팀원 넷.", "Habin comes to the senior center, smiling awkwardly at first, then getting serious. \"Grandpa, hold the pass button longer to send it far. Tap it for short.\" Grandpa Bonggu tries. Habin claps. That evening a grandpa from the next building comes by. \"Count me in.\" Four on the team."]],
       [["손이 느리면 동네 학생을 대신 앉히고 어르신들은 응원만 하자고 한다", "Say if hands are slow, seat neighborhood students in their place and have the seniors just cheer"], 0, ["학생 둘이 앉는다. 이긴다. 그런데 대회 접수처에서 묻는다. \"어르신 대회인데요?\" 팀은 접수가 안 된다. 봉구 할아버지가 학생들에게 음료수만 사 주고 돌아온다.", "Two students sit in. They win. But at registration the desk asks, \"This is a seniors' tournament?\" The team can't register. Grandpa Bonggu buys the students drinks and goes home."]]]],
    [["대회 열흘 전. 연습 경기마다 진다. 상대 팀 공이 너무 빠르다. 두례 할머니가 한숨을 쉰다. \"우리는 손이 느려서 따라가질 못해.\" 하빈이 작전판을 편다.", "Ten days before the tournament. They lose every practice match. The other team's ball moves too fast. Grandma Durye sighs. \"Our hands are too slow to keep up.\" Habin opens a tactics board."],
      [[["빨리 따라가지 말고, 넷이 골대 앞을 지키며 버티다가 한 번에 길게 차는 작전을 하자고 한다", "Suggest not chasing speed: four defend the goal, hold out, then one long kick"], 1, ["하빈이 작전판에 네 점을 찍는다. 골대 앞 일렬. 이름은 두례 할머니가 짓는다. '성벽'. 연습 경기. 상대가 몇 번을 차도 성벽이 막는다. 후반 끝무렵 봉구 할아버지가 빨강을 길게 누른다. 공이 경기장 반을 넘는다. 들어간다. 1 대 0.", "Habin marks four dots on the board in a line before the goal. Grandma Durye names it \"The Wall.\" In the practice match, however many shots the opponents take, the wall holds. Late in the second half, Grandpa Bonggu holds red down long. The ball sails past midfield. In. 1 to 0."]],
       ["friend", 1, ["친구가 중학생 사촌 셋을 데려와 연습 상대를 해 주자고 한다. 아이들이 처음엔 봐준다. 두례 할머니가 말한다. \"봐주지 마. 진짜로 해.\" 아이들이 진짜로 한다. 어르신들이 진다. 그런데 다섯 판째, 아이들이 놀란다. 두례 할머니가 아이들 버릇을 다 외웠다. \"너는 꼭 왼쪽으로 가더라.\"", "Your friend brings three middle-school cousins as sparring partners. At first the kids go easy. Grandma Durye says, \"Don't go easy. Play for real.\" They do, and the seniors lose. But by the fifth game the kids are stunned: Grandma Durye has memorized all their habits. \"You always go left.\""]],
       [["이길 수 없으니 대회에선 그냥 즐기기만 하자고 한다", "Say they can't win, so just have fun at the tournament"], 0, ["연습이 느슨해진다. 봉구 할아버지가 패드를 일찍 내려놓는 날이 늘어난다. \"어차피 질 건데 뭐.\" 하빈이 작전판을 접는다.", "Practice goes slack. More days end with Grandpa Bonggu setting the pad down early. \"We'll lose anyway.\" Habin folds the tactics board."]]]],
    [["대회 날. 구청 강당. 첫 경기 상대는 대덕구 경로당 팀. 전반이 끝났는데 0 대 3. 성벽이 무너졌다. 상대가 너무 잘한다. 두례 할머니 손이 땀에 젖었다. 봉구 할아버지 손주가 객석 맨 앞에 앉아 있다.", "Tournament day, the district hall. First opponent: a senior center team from Daedeok-gu. Halftime, 0 to 3. The wall has crumbled. The other team is just too good. Grandma Durye's hands are sweaty. Grandpa Bonggu's grandkid sits in the front row."],
      [[["작전 시간에 점수 얘기 말고, 넷이 처음 골 넣었던 날 이야기를 하며 웃자고 한다", "At the time-out, skip the score and laugh about the day the four of them scored their first goal"], 1, ["\"봉구 씨 '내가 넣었어!' 하고 패드 들다가 콘센트 뽑았잖아.\" 넷이 웃는다. 어깨가 풀린다. 후반. 성벽이 다시 선다. 두 골을 더 막는다. 마지막에 봉구 할아버지 긴 슛. 1 대 3. 객석 맨 앞에서 손주가 일어나 소리친다. \"할아버지!\"", "\"Remember when Bonggu shouted 'I scored!' and yanked the plug out lifting the pad?\" All four laugh. Shoulders loosen. Second half, the wall stands again, blocks two more, and at the end Grandpa Bonggu fires a long shot. 1 to 3. In the front row the grandkid jumps up and yells, \"Grandpa!\""]],
       [["경기가 끝나면 상대 팀을 찾아가 성벽을 어떻게 뚫었는지 물어보자고 한다", "Suggest going to the opposing team after the match to ask how they broke the wall"], 1, ["상대 팀 할머니가 웃는다. \"성벽 앞에서 공을 옆으로 한 번 돌리면 다들 따라와. 그때 빈 데로 차.\" 두례 할머니가 공책에 적는다. 상대 팀이 경로당 전화번호를 준다. \"다음 달에 우리 경로당 와서 한판 해요. 점심은 우리가 살게.\"", "A grandma from the other team laughs. \"In front of a wall, swing the ball sideways once and everyone follows. Then kick into the gap.\" Grandma Durye writes it down. The other team hands over their senior center's number. \"Come to ours next month for a game. Lunch is on us.\""]],
       [["이미 졌으니 후반은 대충 하고 일찍 끝내자고 한다", "Say it's already lost, so coast through the second half and finish early"], 0, ["후반에 두 골을 더 먹는다. 0 대 5. 손주가 경기 중간에 자리를 뜬다. 집에 가는 길에 봉구 할아버지가 말이 없다. 게임기는 다시 서랍으로 들어간다.", "Two more goals conceded in the second half. 0 to 5. The grandkid leaves mid-match. On the way home Grandpa Bonggu says nothing. The console goes back in the drawer."]]]],
    [["대회가 끝나고 한 주 뒤. 봉구 할아버지 손주가 경로당에 친구 셋을 데리고 온다. \"할아버지, 우리랑 한판 해요. 진짜로.\" 두례 할머니가 프로젝터를 켠다. 하빈이 문간에 서서 웃는다.", "A week after the tournament, Grandpa Bonggu's grandkid shows up at the senior center with three friends. \"Grandpa, play us. For real.\" Grandma Durye turns on the projector. Habin stands in the doorway, smiling."],
      [[["매주 금요일 오후를 경로당 대 동네 중학생 '세대 리그'로 정하자고 한다", "Suggest making every Friday afternoon a \"generations league\": the senior center versus neighborhood middle schoolers"], 1, ["금요일 네 시. 벽에 축구장. 할머니 할아버지 넷, 중학생 넷. 점수판은 두례 할머니가 분필로 쓴다. 첫 금요일은 2 대 4. 셋째 금요일은 3 대 3. 아이들이 경로당 간식을 먹고 간다. 봉구 할아버지가 손주에게 문자를 보낸다. '다음 주에 너 왼쪽 막는다.'", "Fridays at four: the soccer field on the wall, four seniors and four middle schoolers. Grandma Durye keeps score in chalk. First Friday, 2 to 4. Third Friday, 3 to 3. The kids eat senior center snacks before leaving. Grandpa Bonggu texts the grandkid: \"Next week I'm blocking your left.\""]],
       [["색 스티커와 프로젝터 방법을 다른 경로당에도 알려 주자고 한다", "Suggest sharing the color sticker and projector method with other senior centers"], 1, ["하빈이 한 장짜리 안내를 만든다. '버튼에 색 스티커, 화면은 벽에 크게, 작전은 성벽.' 구청이 경로당 열두 곳에 돌린다. 다음 해 대회엔 서른 팀이 나온다. 첫 경기 전 두례 할머니가 다른 팀 패드에 스티커를 붙여 준다.", "Habin makes a one-page guide: \"Color stickers on the buttons, the screen big on the wall, The Wall as your tactic.\" The district office sends it to twelve senior centers. The next year thirty teams enter. Before the first match, Grandma Durye puts stickers on another team's pads."]],
       [["대회 한 번 나갔으면 됐으니 이제 경로당에선 조용히 지내시라고 한다", "Say one tournament was enough, so keep things quiet at the senior center now"], 0, ["손주와 친구들이 돌아간다. 프로젝터는 다시 강의 때만 켜진다. 두례 할머니가 텔레비전 밑 종이를 떼어 접는다. '빨강은 차기.' 그 종이는 서랍 맨 위에 놓인다.", "The grandkid and friends head home. The projector goes back to lecture days only. Grandma Durye peels the paper off the TV and folds it: \"Red is kick.\" It goes on top in the drawer."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.stickerpad) K.bag.ITEMS.stickerpad = { ic: "🎮", n: ["색 스티커 붙은 게임 패드", "Color-stickered game pad"], price: 0, buff: 10, d: ["버튼마다 빨강, 파랑, 노랑, 초록 스티커가 붙은 게임 패드. 빨강은 차기. 들고 있으면 10분 동안 XP +10%.", "A game pad with red, blue, yellow and green stickers on the buttons. Red is kick. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("sil:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("silverpad:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🎮 갈마동 경로당, 봉구 할아버지가 게임 패드를 쥐고 묻는다. \"이 동그라미가 차는 거여, 세모가 차는 거여?\"", "🎮 At the Galma-dong senior center, Grandpa Bonggu grips a game pad. \"Is circle the kick, or triangle?\""));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "silverpad"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("stickerpad", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("갈마 경로당 게임단", "The Galma Senior Center Gamers"));
      if (good) K.life?.add?.("social", 8);
      K.emit("silverPad", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🎮", color: "#86efac", t: L("갈마 경로당 게임단", "The Galma Senior Center Gamers"), m: L(`${S.step + 1}/${N}장, 갈마동 경로당`, `Chapter ${S.step + 1}/${N}, The Galma-dong senior center`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "silverpad"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🎮 갈마 경로당 게임단", "🎮 The Galma Senior Center Gamers"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("갈마동 경로당은 금요일 네 시마다 \"세대 리그\". 벽에 축구장이 뜨고, 점수는 분필로 쓴다.", "Every Friday at four the Galma-dong senior center hosts the \"generations league.\" A soccer field lights up the wall and the score goes up in chalk."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 월평 갈마에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Wolpyeong-Galma and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orsi:" + S.step + a) - mix("orsi:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "silverpad-done";
            p.append(el("p", null, res.gift ? L("두례 할머니가 스티커 붙인 패드 하나를 건넨다. \"빨강은 차기. 길게 누르면 멀리 가.\"", "Grandma Durye hands you a stickered pad. \"Red is kick. Hold it long to send it far.\"") : L("하빈이 작전판 한 장을 찢어 준다. \"성벽 작전이에요. 넷이 골대 앞에 일렬.\"", "Habin tears off a tactics sheet for you. \"The Wall. Four in a line in front of the goal.\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.silverPad = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
