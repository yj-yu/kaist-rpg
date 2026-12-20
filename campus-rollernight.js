/* campus-rollernight.js: 🛼 지하 롤러장의 하룻밤. 송촌 상가 지하에 스무 해 닫혀 있던 롤러장에서, 그 시절 디제이였던 쉰둘 정민과 인라인을 타는 열한 살 윤슬(모두 지어낸 인물)이 동네 사람들과 하룻밤 롤러 디스코를 여는 시내 이야기 다섯 장.
   - 버스로 송촌, 대덕(daedeok-songchon)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 닫힌 셔터, 2장 바퀴와 조명, 3장 안전, 4장 위층 독서실, 5장 디스코의 밤. 2장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 skate_wheel(롤러 바퀴 하나, 버프).
   이벤트 rollerNight {step, good, done, warm}
   API: KRPG.rollerNight = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.rollernight.v1"  끄기 ?rollernight=0, 시험 ?rollernightany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]rollernight=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.rollernight.v1", ANY = /[?&]rollernightany=1\b/.test(location.search), PLACE = "daedeok-songchon";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["송촌 상가 지하 계단. 녹슨 셔터가 반쯤 올라가 있다. 안은 깜깜한데 바닥이 반들반들하다. 쉰둘 정민이 손전등을 비춘다. 벽에 붙은 빛바랜 글씨: '송촌 롤러장.' \"스무 해 전에 문 닫았어. 나는 저 구석 부스에서 음악 틀었고.\" 계단 위에서 인라인을 신은 열한 살 윤슬이 내려다본다. \"여기 롤러장이었어요?\"", "The stairs to a Songchon shopping-arcade basement. A rusty shutter is half raised. Inside it's pitch-dark, but the floor gleams. Fifty-two-year-old Jeongmin shines a flashlight. Faded letters on the wall: 'Songchon Roller Rink.' \"Closed twenty years ago. I spun records in that booth in the corner.\" From the top of the stairs, eleven-year-old Yunseul, in inline skates, peers down. \"This was a roller rink?\""],
      [[["정민에게 그 시절 롤러장 이야기를 들려 달라고 한다", "Ask Jeongmin to tell you about the rink back in the day"], 1, ["\"금요일 밤이면 계단까지 줄을 섰어. 고백도 여기서 하고, 싸움도 여기서 하고. 마지막 곡이 나오면 다들 손잡고 기차처럼 돌았지.\" 정민이 부스 먼지를 손가락으로 쓴다. \"그 노래들 아직 다 기억나.\"", "\"Friday nights, the line went up the stairs. People confessed crushes here, picked fights here. When the last song played, everyone held hands and went round like a train.\" Jeongmin runs a finger through the dust on the booth. \"I still remember every one of those songs.\""]],
       [["윤슬과 구석에 쌓인 옛 롤러 신발 가운데 맞는 걸 찾아 본다", "Dig through the pile of old roller skates in the corner with Yunseul to find a pair that fits"], 1, ["바퀴 넷 달린 낡은 신발. 윤슬이 신고 일어나자마자 엉덩방아를 찧는다. \"인라인이랑 완전 달라요!\" 그래도 다시 일어난다. 세 바퀴째엔 똑바로 선다. 정민이 손뼉을 친다. \"그 자세, 딱 그때 애들 같다.\"", "Old four-wheel skates. Yunseul puts a pair on, stands, and immediately lands on their bottom. \"These are nothing like inlines!\" They get up anyway. By the third lap, they're steady. Jeongmin claps. \"That stance, just like the kids back then.\""]],
       [["지하라 위험하니 그냥 나가자고 한다", "Say it's a basement and dangerous, so let's just leave"], 0, ["정민이 손전등을 끈다. \"그래, 다들 그러더라.\" 셔터가 다시 내려간다.", "Jeongmin turns off the flashlight. \"Yeah, that's what everyone says.\" The shutter rolls back down."]]]],
    [["정민이 결심한다. \"동네 축제 날 하룻밤만 다시 열어 보자.\" 그런데 롤러 신발 바퀴는 굳었고, 천장 조명은 반이 나갔고, 스피커에선 지직 소리만 난다.", "Jeongmin makes up their mind. \"Let's open it again for one night, the night of the neighborhood festival.\" But the skate wheels are seized, half the ceiling lights are dead, and the speakers only crackle."],
      [[["동네 사람들과 '바퀴 닦는 토요일'을 연다", "Hold a 'Wheel-Cleaning Saturday' with the neighbors"], 1, ["상가 사장님들, 윤슬네 인라인 동호회, 그 시절 롤러장 단골 몇이 모인다. 바퀴를 풀고, 닦고, 기름 치고. 아흔 켤레가 다시 구른다. 한 단골이 신발 안쪽에서 쪽지를 찾는다. '1999년 금요일, 또 오자.' 다들 웃음이 터진다.", "Arcade shop owners, Yunseul's inline club, and a few old rink regulars show up. Unscrew, clean, oil. Ninety pairs roll again. One regular finds a note tucked inside a skate: 'Friday, 1999. Let's come back.' Everyone bursts out laughing."]],
       ["friend", 1, ["친구가 학교 전자 동아리를 데려온다. 대학생들이 부스 뒤에 기어 들어가 스피커 선을 갈고, 천장 조명을 하나씩 살린다. 마지막으로 바닥 쪽 색 조명에 불이 들어온다. 정민이 입을 막는다. \"저 불빛, 스무 해 만이야.\"", "Your friend brings the campus electronics club. The students crawl behind the booth, replace speaker cables, and bring the ceiling lights back one by one. Last, the colored floor lights flicker on. Jeongmin covers their mouth. \"Those lights. First time in twenty years.\""]],
       [["옛것은 버리고 새 장비를 빌리자고 한다", "Suggest tossing the old gear and renting new equipment"], 0, ["견적서를 본 정민이 한숨을 쉰다. \"하룻밤에 이 돈이면, 차라리 안 하지.\"", "Jeongmin looks at the quote and sighs. \"This much for one night? Might as well not do it.\""]]]],
    [["상가 관리인이 팔짱을 낀다. \"지하에서 사람들 넘어지고 다치면 누가 책임져요? 보험도 없잖아요.\"", "The arcade manager folds their arms. \"If people fall and get hurt down there, who's responsible? You don't even have insurance.\""],
      [[["구 생활체육 인라인 강사를 안전요원으로 모시고, 들어올 때 보호대를 꼭 차게 한다", "Bring in the district's community inline instructor as safety staff, and make pads mandatory at the door"], 1, ["강사가 바닥을 한 바퀴 돌아보고 말한다. \"바닥 상태 좋네요. 입구에서 헬멧, 무릎, 손목 다 확인할게요.\" 관리인이 보호대 상자를 들여다본다. \"이 정도면 행사 보험도 받아 주겠네.\"", "The instructor skates a lap and says, \"Floor's in good shape. I'll check helmets, knees, and wrists at the entrance.\" The manager looks into the box of pads. \"With this, they'll write event insurance.\""]],
       [["어린이 시간, 어른 시간으로 나눠 사람이 몰리지 않게 한다", "Split the night into a kids' session and an adults' session so it doesn't get crowded"], 1, ["'저녁 여섯 시~여덟 시 어린이와 보호자, 여덟 시~열 시 어른.' 시간표를 본 관리인이 고개를 끄덕인다. \"한 번에 마흔 명이면 괜찮겠네요.\" 윤슬이 투덜댄다. \"저도 어른 시간 타고 싶은데.\"", "'6 to 8 p.m.: kids and guardians. 8 to 10 p.m.: adults.' The manager reads the schedule and nods. \"Forty at a time, that works.\" Yunseul grumbles. \"I want to skate in the adult session too.\""]],
       [["다들 알아서 조심할 거라고 한다", "Say everyone will be careful on their own"], 0, ["관리인이 셔터 열쇠를 주머니에 넣는다. \"그럼 열쇠는 못 드려요.\"", "The manager pockets the shutter key. \"Then I can't give you the key.\""]]]],
    [["축제 사흘 전, 위층 독서실 총무가 내려온다. \"시험 기간이에요. 바닥에서 쿵쿵 음악이 올라오면 애들 공부 못 해요.\"", "Three days before the festival, the manager of the study café upstairs comes down. \"It's exam season. If music thumps up through the floor, the kids can't study.\""],
      [[["무선 헤드폰을 빌려 '조용한 디스코'로 하자고 한다", "Suggest renting wireless headphones and making it a 'silent disco'"], 1, ["헤드폰 마흔 개. 바깥에선 바퀴 소리뿐인데, 다들 같은 박자로 고개를 까딱인다. 정민이 부스에서 채널을 돌린다. 독서실 총무가 헤드폰 하나를 써 보더니 웃는다. \"이거 우리 애들도 쉬는 시간에 내려보내도 돼요?\"", "Forty headphones. From outside, all you hear is wheels, but everyone bobs to the same beat. Jeongmin switches channels in the booth. The study café manager tries a pair and grins. \"Can I send my students down on their breaks?\""]],
       [["독서실 학생들을 쉬는 시간 한 시간 동안 초대한다", "Invite the study café students down for an hour during their break"], 1, ["밤 아홉 시, 독서실 학생 열댓이 계단을 내려온다. 처음엔 쭈뼛대다가 금세 엉덩방아 대회가 된다. 한 학생이 숨을 헐떡이며 말한다. \"한 시간 놀고 나니까 머리가 맑아요.\" 총무가 시계를 가리킨다. \"딱 한 시간만!\"", "At nine, a dozen or so study café students come down the stairs. Awkward at first, then it turns into a falling-down contest. One of them pants, \"After an hour of this, my head's clear.\" The manager points at the clock. \"One hour only!\""]],
       [["축제 날 하루쯤은 참아 달라고 한다", "Ask them to just put up with it for one festival night"], 0, ["총무가 구청에 소음 민원을 넣는다. 축제 날 저녁, 음악 볼륨이 절반으로 묶인다.", "The manager files a noise complaint with the district office. On festival night, the music is capped at half volume."]]]],
    [["축제 날 밤, 송촌 롤러장. 색 조명이 바닥을 돈다. 어린이 시간이 끝나고 어른 시간. 그 시절 단골들이 신발 끈을 맨다. 정민이 부스에 앉아 헤드폰을 쓴다. 윤슬이 부스 옆에 서 있다.", "Festival night at the Songchon Roller Rink. Colored lights sweep the floor. The kids' session ends and the adults' begins. Old regulars lace up. Jeongmin sits down in the booth and puts on headphones. Yunseul stands beside the booth."],
      [[["정민에게 윤슬과 함께 첫 곡을 고르자고 한다", "Suggest Jeongmin pick the first song together with Yunseul"], 1, ["윤슬이 고른 요즘 노래 한 곡, 정민이 고른 1999년 노래 한 곡. 첫 곡에 아이들이, 둘째 곡에 어른들이 소리를 지른다. 셋째 곡부터는 누가 누구 노래인지 모른다. 다 같이 돈다.", "One current song picked by Yunseul, one 1999 song picked by Jeongmin. The kids scream at the first, the adults at the second. By the third, nobody can tell whose song is whose. Everyone just goes round."]],
       [["마지막 곡 때 모두 손잡고 기차처럼 돌자고 한다", "Suggest that for the last song, everyone holds hands and goes round like a train"], 1, ["정민이 마이크를 잡는다. \"마지막 곡입니다. 다 손잡아요.\" 윤슬, 단골들, 독서실 학생들, 관리인까지 한 줄로 이어진다. 기차가 롤러장을 세 바퀴 돈다. 정민이 부스에서 눈가를 훔친다.", "Jeongmin grabs the mic. \"Last song. Everyone, hold hands.\" Yunseul, the regulars, the study café students, even the manager link up in one line. The train circles the rink three times. In the booth, Jeongmin wipes their eyes."]],
       [["사진 몇 장 찍고 먼저 나간다", "Snap a few photos and head out early"], 0, ["계단을 오르는데 아래서 함성이 올라온다. 마지막 곡이 뭐였는지는 다음 날 윤슬에게 듣는다.", "Climbing the stairs, you hear a cheer rise from below. You hear what the last song was from Yunseul the next day."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.skate_wheel) K.bag.ITEMS.skate_wheel = { ic: "🛼", n: ["롤러 바퀴", "A roller skate wheel"], price: 0, buff: 10, d: ["송촌 지하 롤러장 바퀴 닦는 날에 남은 롤러 바퀴 하나. 들고 있으면 10분 동안 XP +10%.", "A spare wheel from Wheel-Cleaning Saturday at the Songchon basement rink. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("rol:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("rollernight:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🛼 송촌 상가 지하 계단, 녹슨 셔터 틈으로 반들반들한 바닥이 보인다.", "🛼 Down the stairs of a Songchon arcade basement, a gleaming floor shows under a rusty shutter."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "rollernight"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("skate_wheel", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("지하 롤러장의 하룻밤", "One night at the basement rink"));
      if (good) K.life?.add?.("social", 8);
      K.emit("rollerNight", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🛼", color: "#f9a8d4", t: L("지하 롤러장의 하룻밤", "One night at the basement rink"), m: L(`${S.step + 1}/${N}장, 송촌 상가 지하 롤러장`, `Chapter ${S.step + 1}/${N}, Songchon arcade basement rink`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "rollernight"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🛼 지하 롤러장의 하룻밤", "🛼 One night at the basement rink"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("송촌 상가 지하 셔터에 손글씨 종이가 붙어 있다. \"다음 축제 때 또 엽니다. 바퀴 닦는 토요일은 매달 첫째 주.\"", "A handwritten sign hangs on the Songchon basement shutter: \"Opening again next festival. Wheel-Cleaning Saturday, first week of every month.\""))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 송촌, 대덕에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Songchon or Daedeok and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orro:" + S.step + a) - mix("orro:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "rollernight-done";
            p.append(el("p", null, res.gift ? L("윤슬이 주머니에서 롤러 바퀴 하나를 꺼낸다. \"바퀴 닦는 날 하나 남았어요. 다음엔 같이 기차 해요.\"", "Yunseul pulls a skate wheel from a pocket. \"One left over from cleaning day. Join the train next time.\"") : L("정민이 부스에서 헤드폰을 벗고 손을 흔든다. \"다음 축제 때 또 와!\"", "Jeongmin takes off the headphones in the booth and waves. \"Come again next festival!\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.rollerNight = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
