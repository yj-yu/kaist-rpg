/* campus-aptcast.js: 🔈 토요일 일 분 방송. 갈마동 아파트 안내방송이 날마다 주차, 음식물 쓰레기 잔소리뿐인데, 혼자 사는 정순 할머니에겐 그게 하루에 듣는 유일한 사람 목소리다. 중학생 승재, 관리사무소 막례 소장(모두 지어낸 인물)과 주인공이 토요일 아침 일 분짜리 동네 좋은 소식 방송을 여는 시내 이야기 다섯 장.
   - 버스로 월평, 갈마(wolpyeong-galma)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 잔소리 방송, 2장 누가 읽나, 3장 원고 상자, 4장 아침 아홉 시, 5장 다음 목소리. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 cast_script(토요일 방송 원고, 버프).
   이벤트 aptCast {step, good, done, warm}
   API: KRPG.aptCast = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.aptcast.v1"  끄기 ?aptcast=0, 시험 ?aptcastany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]aptcast=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.aptcast.v1", ANY = /[?&]aptcastany=1\b/.test(location.search), PLACE = "wolpyeong-galma";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["갈마동 오래된 아파트 놀이터 벤치. 천장 스피커에서 띵동. \"관리사무소에서 알려 드립니다. 음식물 쓰레기는 봉투째 버리지 마시고...\" 옆에 앉은 정순 할머니가 스피커를 올려다본다. \"저게 오늘 처음 들은 사람 목소리야. 맨날 혼나는 소리지만.\"", "A playground bench at an old apartment complex in Galma-dong. Ding-dong from the speaker. \"This is the management office. Please don't throw food waste out in the bag...\" Grandma Jeongsun, sitting beside you, looks up at the speaker. \"That's the first human voice I've heard today. Always a scolding, though.\""],
      [[["관리사무소에 가서 안내방송에 좋은 소식 한 꼭지를 넣을 수 있는지 여쭤보자고 한다", "Suggest going to the management office to ask whether a short good-news segment could be added to the announcements"], 1, ["막례 소장이 안경을 내린다. \"좋은 소식요? 그런 거 들어온 적이 없어서.\" 잠깐 생각하더니 달력을 본다. \"토요일 아침에 방송 비어요. 일 분이면 돼요. 근데 누가 읽어요?\"", "Manager Mangnye lowers their glasses. \"Good news? We've never had any come in.\" After a moment they check the calendar. \"Saturday mornings are free. One minute. But who'll read it?\""]],
       [["현관 우편함 옆에 '우리 동 좋은 소식' 상자를 놓아 보자고 한다", "Suggest putting a \"Good news from our building\" box next to the entrance mailboxes"], 1, ["상자를 놓은 지 사흘, 쪽지 일곱 장. '302호 아기 첫걸음.' '경비원님이 화분에 물 줌.' '1층 고양이 새끼 넷.' 정순 할머니가 쪽지를 하나하나 읽는다. \"이런 일이 다 있었어?\"", "Three days after the box goes out, seven notes. \"Baby in 302 took a first step.\" \"The guard watered the planters.\" \"Ground-floor cat had four kittens.\" Grandma Jeongsun reads each one. \"All this was happening?\""]],
       [["시끄러우니 아예 안내방송을 줄여 달라고 민원을 넣자고 한다", "Suggest filing a complaint to cut down the announcements altogether"], 0, ["방송이 하루 한 번으로 준다. 정순 할머니 하루엔 이제 사람 목소리가 하나도 없다. 할머니가 텔레비전 소리를 키운다.", "Announcements drop to once a day. Grandma Jeongsun's day now has no human voice at all. Grandma turns up the TV."]]]],
    [["토요일 일 분을 받았다. 막례 소장이 마이크를 내민다. 그런데 누가 읽을까. 관리사무소 앞에서 쪽지 상자를 보던 중학생 승재가 슬쩍 다가온다. 국어 시간에 낭독상을 받았다는데, 마이크 앞에선 얼굴이 빨개진다.", "You got the Saturday minute. Manager Mangnye holds out the mic. But who reads? Middle schooler Seungjae, who'd been looking at the note box by the office, edges closer. Won a reading prize in Korean class, but in front of a mic their face goes red."],
      [[["빈 관리사무소에서 승재와 녹음을 미리 여러 번 해 보고, 가장 좋은 걸 틀자고 한다", "Suggest practicing recordings with Seungjae in the empty office several times and playing the best one"], 1, ["첫 녹음은 숨소리만. 다섯 번째에 승재가 웃으며 말한다. \"302호 아기가 첫걸음을 뗐습니다. 넘어지지 않고 세 걸음.\" 막례 소장이 엄지를 든다. 토요일 아홉 시, 스피커에서 승재 목소리가 나온다.", "The first take is just breathing. On the fifth, Seungjae smiles and says, \"The baby in 302 took a first step. Three steps without falling.\" Manager Mangnye gives a thumbs up. Saturday at nine, Seungjae's voice comes out of the speakers."]],
       [["정순 할머니와 승재가 한 줄씩 나눠 읽게 하자고 한다", "Suggest Grandma Jeongsun and Seungjae read alternate lines"], 1, ["할머니가 첫 줄. \"안녕하세요, 토요일 아침입니다.\" 승재가 이어 읽는다. 둘이 번갈아 읽으니 승재 목소리가 덜 떨린다. 방송이 끝나고 할머니가 마이크를 쓰다듬는다. \"내 목소리가 저기서 나갔네.\"", "Grandma takes the first line. \"Good morning, it's Saturday.\" Seungjae continues. Reading back and forth, Seungjae's voice shakes less. After the broadcast, Grandma strokes the mic. \"My voice went out of there.\""]],
       [["사람이 읽으면 떨리니 기계 음성으로 읽게 하자고 한다", "Say a person will be nervous, so use a computer voice"], 0, ["기계 목소리가 아기 첫걸음 소식을 주차 안내와 같은 높이로 읽는다. 아무도 귀 기울이지 않는다. 정순 할머니가 말한다. \"저건 사람 목소리가 아니잖아.\"", "The computer voice reads the baby's first step at the same pitch as parking notices. Nobody listens. Grandma Jeongsun says, \"That's not a human voice.\""]]]],
    [["몇 주 지나자 상자에 쪽지가 서른 장. 그런데 섞여 있다. '808호 차 맨날 두 칸 주차함, 칭찬합니다(?)' 같은 비꼬는 쪽지. '504호 할아버지 입원하셨대요' 같은 남의 이야기. 승재가 묻는다. \"이거 다 읽어요?\"", "A few weeks in, thirty notes in the box. But mixed. Sarcastic ones like \"Praise for 808 always parking across two spaces(?).\" Other people's business like \"The grandpa in 504 is in the hospital.\" Seungjae asks, \"Do we read all of these?\""],
      [[["좋은 소식만, 이름이 나오는 사람에겐 먼저 물어보고 읽는다는 규칙을 상자에 붙이자고 한다", "Suggest posting a rule on the box: good news only, and ask anyone named before reading"], 1, ["규칙이 붙고, 승재가 쪽지 주인을 찾아다닌다. 302호가 웃는다. \"아기 이름도 불러 주세요.\" 504호 가족은 고개를 젓는다. 그 쪽지는 읽지 않고, 대신 가족이 쓴 쪽지가 온다. '아버지 퇴원했어요. 걱정해 주셔서 고맙습니다.'", "The rule goes up and Seungjae tracks down note writers. 302 laughs. \"Say the baby's name too.\" 504's family shakes their heads, so that note stays unread. Instead the family sends one: \"Dad's out of the hospital. Thank you for worrying.\""]],
       ["friend", 1, ["친구가 학교 방송국 둘을 데려온다. 둘은 일 분 원고 쓰는 법을 알려 준다. 소식 셋, 한 소식에 두 문장, 끝은 날씨. 비꼬는 쪽지도 바꿔 쓴다. '주차선 안에 차를 세워 준 이웃들 덕분에 이번 주 접촉 사고 0건.' 808호 차가 다음 날 한 칸에 선다.", "Your friend brings two people from the campus broadcasting club. They teach one-minute scripts: three items, two sentences each, end with the weather. They even rewrite the sarcastic note: \"Thanks to neighbors parking inside the lines, zero fender benders this week.\" The next day, 808's car is in one space."]],
       [["들어온 쪽지는 다 공평하게 읽자고 한다", "Say read every note that comes in, to be fair"], 0, ["토요일 아침, 504호 할아버지 입원 소식이 단지 전체에 울린다. 가족이 관리사무소에 찾아와 따진다. 막례 소장이 고개를 숙인다. 그다음 주 방송은 쉬게 된다.", "Saturday morning, news of 504's hospitalization echoes through the complex. The family storms into the office. Manager Mangnye bows in apology. The next week's segment is cancelled."]]]],
    [["관리사무소에 민원 하나. '토요일 아침 아홉 시 방송 때문에 깸. 야간 근무하고 여섯 시에 들어와 자는 사람도 있음.' 7동 이름 없는 쪽지. 막례 소장이 난처한 얼굴이다.", "A complaint at the office: \"Woken by the Saturday 9 a.m. broadcast. Some of us work nights and sleep from six.\" An unsigned note from Building 7. Manager Mangnye looks troubled."],
      [[["방송을 토요일 저녁 여섯 시로 옮기고, 7동 스피커 소리를 줄여 보자고 한다", "Suggest moving the segment to Saturday at 6 p.m. and lowering the volume of Building 7's speakers"], 1, ["저녁 여섯 시 방송이 나간다. 그 주 상자에 새 쪽지. '7동입니다. 저녁 방송 잘 들었어요. 출근하면서.' 승재가 쪽지를 들고 뛰어온다. \"민원 낸 분이에요!\"", "The 6 p.m. segment airs. That week, a new note in the box: \"Building 7 here. Heard the evening broadcast on my way to work.\" Seungjae runs over with it. \"It's the person who complained!\""]],
       [["7동 야간 근무하는 이웃에게도 좋은 소식을 하나 보내 달라고 상자 옆에 적어 두자고 한다", "Suggest writing a note by the box inviting the Building 7 night-shift neighbor to send good news too"], 1, ["며칠 뒤 쪽지 하나. '새벽 다섯 시 반, 7동 옥상 위로 해가 떴습니다. 매일 보는데 아무도 모르는 것 같아서.' 승재가 그걸 읽는다. 그 주부터 '새벽 근무자 소식'이 한 줄씩 들어간다.", "A few days later, a note: \"5:30 a.m., the sun rose over Building 7's roof. I see it every day, but nobody else seems to know.\" Seungjae reads it on air. From that week, a \"dawn shift news\" line goes in."]],
       [["많은 사람이 좋아하니 민원 하나는 무시해도 된다고 한다", "Say lots of people like it, so one complaint can be ignored"], 0, ["다음 토요일 아홉 시, 7동에서 창문이 쾅 닫힌다. 민원이 구청까지 올라간다. 막례 소장은 방송을 아예 멈춘다.", "Next Saturday at nine, a window slams shut in Building 7. The complaint goes up to the district office. Manager Mangnye stops the segment altogether."]]]],
    [["겨울. 승재가 고등학교 기숙사로 간다. 마지막 방송 원고를 쓰다가 연필을 멈춘다. \"제가 가면 누가 읽어요?\" 정순 할머니가 문간에서 듣고 있다.", "Winter. Seungjae is going to a high school dorm. Halfway through the last script, the pencil stops. \"Who reads when I'm gone?\" Grandma Jeongsun is listening from the doorway."],
      [[["승재가 떠나기 전에 동생뻘 아이 둘에게 녹음 연습을 가르쳐 주게 한다", "Have Seungjae teach recording practice to two younger kids before leaving"], 1, ["열 살, 열두 살 둘이 마이크 앞에 선다. 승재가 말한다. \"다섯 번 녹음해. 다섯 번째가 제일 좋아.\" 첫 방송, 열 살 아이가 '1층 고양이 새끼들이 다 입양 갔습니다'를 읽다가 웃음을 터뜨린다. 단지 곳곳에서 같이 웃는 소리가 난다.", "Two kids, ten and twelve, stand at the mic. Seungjae says, \"Record five times. The fifth is always best.\" On their first broadcast, the ten-year-old bursts out laughing reading \"All the ground-floor kittens have been adopted.\" Laughter echoes all over the complex."]],
       [["정순 할머니가 원고 상자 담당을 맡고, 동마다 돌아가며 읽는 사람을 정하자고 한다", "Suggest Grandma Jeongsun take charge of the note box, with each building taking turns to provide a reader"], 1, ["정순 할머니 현관에 '원고 상자 담당' 종이. 할머니가 쪽지를 모아 동별로 나눈다. 1월은 3동, 2월은 7동. 7동 야간 근무 이웃이 첫 순서를 자원한다. 할머니가 말한다. \"이제 하루에 사람 목소리를 열 번은 들어.\"", "A \"Note box keeper\" sign on Grandma Jeongsun's door. Grandma collects the notes and sorts them by building: January is Building 3, February Building 7. The Building 7 night-shift neighbor volunteers first. Grandma says, \"Now I hear a human voice ten times a day.\""]],
       [["승재가 없으면 그만둬도 된다고 한다", "Say it's fine to stop once Seungjae's gone"], 0, ["토요일 저녁 여섯 시, 스피커가 조용하다. 상자에 쪽지가 쌓이다가 멈춘다. 정순 할머니는 다시 주차 안내 방송을 기다린다.", "Saturday at 6 p.m., the speakers are silent. Notes pile up in the box, then stop. Grandma Jeongsun waits for the parking announcements again."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.cast_script) K.bag.ITEMS.cast_script = { ic: "🔈", n: ["토요일 방송 원고", "A Saturday broadcast script"], price: 0, buff: 10, d: ["승재가 연필로 쓴 일 분짜리 아파트 방송 원고. 소식 셋, 두 문장씩, 끝은 날씨. 들고 있으면 10분 동안 XP +10%.", "Seungjae's pencil-written one-minute apartment broadcast script: three items, two sentences each, ending with the weather. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("apt:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("aptcast:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🔈 갈마동 아파트 놀이터, 스피커에서 또 음식물 쓰레기 안내가 나오자 정순 할머니가 올려다본다.", "🔈 At a Galma-dong apartment playground, another food waste announcement plays, and Grandma Jeongsun looks up at the speaker."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "aptcast"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("cast_script", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("토요일 일 분 방송", "The Saturday Minute"));
      if (good) K.life?.add?.("social", 8);
      K.emit("aptCast", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🔈", color: "#a5f3fc", t: L("토요일 일 분 방송", "The Saturday Minute"), m: L(`${S.step + 1}/${N}장, 갈마동 오래된 아파트 단지`, `Chapter ${S.step + 1}/${N}, An old apartment complex in Galma-dong`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "aptcast"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🔈 토요일 일 분 방송", "🔈 The Saturday Minute"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("갈마동 아파트 현관마다 \"우리 동 좋은 소식\" 상자. 토요일 저녁 여섯 시면 스피커에서 아이들 목소리.", "A \"Good news from our building\" box at every Galma-dong apartment entrance. Saturday at 6 p.m., kids' voices from the speakers."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 월평, 갈마에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Wolpyeong or Galma and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orap:" + S.step + a) - mix("orap:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "aptcast-done";
            p.append(el("p", null, res.gift ? L("승재가 마지막 원고를 건넨다. \"이거 첫 방송 원고예요. 다섯 번째 녹음 때 쓴 거.\"", "Seungjae hands you the last script. \"This is the first broadcast's script. The one from the fifth take.\"") : L("정순 할머니가 상자를 가리킨다. \"좋은 일 있으면 써 넣어. 내가 골라 줄게.\"", "Grandma Jeongsun points at the box. \"If something good happens, write it down. I'll pick the best.\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.aptCast = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
