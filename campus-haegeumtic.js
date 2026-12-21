/* campus-haegeumtic.js: 🪕 흡, 그리고 해금. 송촌 복지관 해금 교실에서 투렛 증후군이 있는 열네 살 예강은 틱 소리 때문에 늘 계단실에서 혼자 연습한다. 해금 선생님 점례 할머니(모두 지어낸 인물)와 주인공이 예강을 동춘당 공원 가을 국악 마당 무대까지 함께 가는 시내 이야기 다섯 장.
   - 버스로 대덕 송촌(daedeok-songchon)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 계단실의 해금, 2장 틱이 줄어드는 때, 3장 편하게 듣는 공연, 4장 노래 한가운데의 흡, 5장 다음 무대. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 haegeum_rosin(예강의 송진 조각, 버프).
   이벤트 haegeumTic {step, good, done, warm}
   API: KRPG.haegeumTic = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.haegeumtic.v1"  끄기 ?haegeumtic=0, 시험 ?haegeumticany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]haegeumtic=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.haegeumtic.v1", ANY = /[?&]haegeumticany=1\b/.test(location.search), PLACE = "daedeok-songchon";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["송촌 복지관 이 층 계단실. 문틈으로 해금 소리가 새어 나온다. 가늘고 맑다. 그러다 \"흡!\" 하는 짧은 소리와 함께 활이 튄다. 다시 이어진다. 열네 살 예강이 혼자 의자에 앉아 있다. 해금 교실은 옆방이다. 예강이 말한다. \"제 틱 소리 때문에 다들 놀라서요. 여기서 해요.\"", "The second-floor stairwell of the Songchon welfare center. Haegeum music leaks through the door, thin and clear. Then a short \"Hup!\" and the bow jumps. It picks up again. Fourteen-year-old Yegang sits alone on a chair. The haegeum class is next door. Yegang says, \"My tics startle everyone. So I play here.\""],
      [[["계단에 앉아 한 곡을 끝까지 듣고, 틱이 어떤 건지 예강이 말하고 싶은 만큼만 묻는다", "Sit on the steps, hear a whole piece, then ask about the tics only as much as Yegang wants to say"], 1, ["곡이 끝난다. 예강이 활을 내린다. \"투렛이에요. 소리 틱이랑 어깨 틱. 참으면 더 쌓였다가 터져요.\" 잠깐 쉬고. \"근데 해금 할 땐 좀 덜해요. 이상하죠.\" 계단실 창으로 오후 볕이 든다.", "The piece ends. Yegang lowers the bow. \"It's Tourette's. Vocal tics and a shoulder tic. If I hold them in, they build up and burst.\" A pause. \"But they're less when I play. Weird, right?\" Afternoon light slants through the stairwell window."]],
       [["점례 선생님께 계단실로 와서 예강 연주를 한 번 들어 보시라고 청한다", "Ask Teacher Jeomnye to come to the stairwell and hear Yegang play once"], 1, ["점례 선생님이 계단 난간에 기대 듣는다. 틱 소리가 두 번 난다. 선생님은 눈을 감은 채 끝까지 듣는다. \"농현이 좋다. 손이 떨리는 게 아니라 소리가 떠.\" 예강이 고개를 든다. \"교실에 와도 돼요?\" \"당연하지.\"", "Jeomnye leans on the railing and listens. Two tic sounds. The teacher keeps their eyes closed to the end. \"Lovely vibrato. Your hand isn't shaking, the sound is floating.\" Yegang looks up. \"Can I come into the class?\" \"Of course.\""]],
       [["교실 분위기를 생각하면 집에서 혼자 연습하는 게 낫겠다고 한다", "Say considering the class, practicing alone at home might be better"], 0, ["예강이 고개를 끄덕인다. 다음 주부터 계단실도 조용하다. 점례 선생님이 출석부 예강 이름 옆에 작게 물음표를 그린다.", "Yegang nods. From the next week, even the stairwell is quiet. Next to Yegang's name in the attendance book, Jeomnye draws a small question mark."]]]],
    [["해금 교실. 예강이 처음 교실 의자에 앉았다. 수강생은 일곱, 대부분 예순이 넘었다. 예강이 조율하는 동안 \"흡!\" 소리가 세 번. 몇이 돌아본다. 점례 선생님이 말한다. \"가을 국악 마당에 우리 교실도 나가. 예강이도 한 곡 해 볼래?\"", "The haegeum class. Yegang sits in a classroom chair for the first time. Seven students, most over sixty. While Yegang tunes, three \"Hup!\" sounds. A few heads turn. Jeomnye says, \"Our class is playing at the autumn gugak festival. Yegang, want to do a piece?\""],
      [[["예강이 연주하는 모습을 휴대폰으로 찍어, 틱이 언제 줄고 늘어나는지 함께 보자고 한다", "Suggest filming Yegang playing to see together when the tics rise and fall"], 1, ["영상을 같이 본다. 조율할 때 틱 여섯 번. 느린 가락에 빠져 있을 때 한 번. 빠른 대목 직전에 두 번. 예강이 말한다. \"빠른 데 들어가기 전에 무서워서 그래요.\" 점례 선생님이 악보 빠른 대목 앞에 작은 쉼표를 하나 그린다. \"여기서 숨 한 번 쉬어.\"", "You watch together. Six tics while tuning. One while lost in the slow melody. Two right before the fast passage. Yegang says, \"I get scared before the fast part.\" Jeomnye draws a small breath mark before the fast passage. \"Take one breath here.\""]],
       [["예강이 원하면 수강생들에게 투렛을 세 문장으로 직접 소개하게 하자고 한다", "If Yegang wants, suggest they introduce Tourette's to the class themselves in three sentences"], 1, ["예강이 일어선다. \"저는 투렛이 있어요. 소리랑 어깨가 제 마음대로 움직여요. 놀라셔도 되는데, 참으라고만 안 하시면 돼요.\" 조용하다. 맨 앞 할아버지가 말한다. \"나도 보청기 삑삑거려. 같이 하자.\" 다들 웃는다.", "Yegang stands. \"I have Tourette's. Sounds and my shoulder move on their own. You can be startled, just please don't tell me to hold it in.\" Silence. A grandpa in front says, \"My hearing aid beeps too. Let's play together.\" Everyone laughs."]],
       [["무대에서는 틱을 꾹 참는 연습을 해 보자고 한다", "Suggest practicing holding the tics in for the stage"], 0, ["예강이 입술을 깨물고 연주한다. 두 곡째에 활이 멈춘다. 참았던 틱이 한꺼번에 터진다. 연달아 열 번. 예강이 해금을 내려놓고 계단실로 나간다.", "Yegang bites their lip and plays. In the second piece the bow stops. The held-in tics burst out at once, ten in a row. Yegang sets down the haegeum and goes out to the stairwell."]]]],
    [["국악 마당 일주일 전. 예강이 걱정한다. \"관객이 놀라면 어떡해요. 애들이 웃으면.\" 동춘당 공원 무대 앞엔 돗자리가 깔릴 거고, 동네 사람 백 명쯤 온다.", "A week before the festival, Yegang worries. \"What if the audience gets startled? What if kids laugh?\" Mats will cover the ground before the Dongchundang park stage, with about a hundred neighbors coming."],
      [[["점례 선생님이 첫 곡을 예강과 둘이 같이 하자고 제안하게 한다", "Have Jeomnye propose playing the first piece as a duet with Yegang"], 1, ["\"내가 옆에서 같이 켜면 틱이 나도 소리가 안 끊겨.\" 연습해 본다. 예강이 \"흡!\" 할 때 점례 선생님 가락이 그대로 이어진다. 빈자리가 없다. 예강이 웃는다. \"이러면 틱이 박자 같아요.\"", "\"If I play beside you, the music won't break even if a tic comes.\" They try it. When Yegang goes \"Hup!\", Jeomnye's line carries straight on. No gap. Yegang laughs. \"This way the tic sounds like a beat.\""]],
       ["friend", 1, ["친구가 공연 안내지를 만든다. 맨 위에 한 줄. '편하게 듣는 공연입니다. 무대와 객석 모두 소리나 움직임이 있어도 괜찮아요.' 친구가 돗자리 자리마다 안내지를 놓는다. 예강이 그 줄을 몇 번 읽는다. \"객석도, 래요.\"", "Your friend makes a program, with one line at the top: \"This is a relaxed performance. Sounds and movement are welcome, onstage and in the audience.\" Your friend sets one on every mat. Yegang reads that line several times. \"The audience too, it says.\""]],
       [["혹시 모르니 예강 차례는 막 뒤에서 소리만 내보내자고 한다", "Suggest, just in case, Yegang plays from behind the curtain with only the sound going out"], 0, ["막 뒤에서 예강이 연주한다. 객석에선 해금 소리 중간에 \"흡!\" 소리만 들린다. 얼굴이 안 보이니 사람들이 웅성거린다. \"저게 무슨 소리야?\"", "Yegang plays behind the curtain. The audience hears only a \"Hup!\" in the middle of the haegeum. With no face to see, people murmur. \"What was that noise?\""]]]],
    [["토요일 오후, 동춘당 공원. 돗자리 위 백여 명. 점례 선생님과 예강이 나란히 앉는다. 첫 가락은 고르다. 그런데 빠른 대목 직전, 쉼표 자리에서 \"흡!\" 어깨가 튀고 활이 줄을 긁는다. 앞줄 아이 하나가 키득 웃는다.", "Saturday afternoon at Dongchundang park, about a hundred people on mats. Jeomnye and Yegang sit side by side. The first phrases are smooth. But right at the breath mark before the fast passage: \"Hup!\" The shoulder jumps, the bow scrapes the string. A kid in the front row giggles."],
      [[["점례 선생님이 멈추지 않고 가락을 이으며 예강에게 고개를 끄덕이게 한다", "Have Jeomnye keep playing without stopping and nod to Yegang"], 1, ["점례 선생님 가락이 끊기지 않는다. 예강이 그 소리를 따라 다시 들어간다. 빠른 대목. 손이 날아다닌다. 웃던 아이가 입을 벌린 채 본다. 곡이 끝나자 박수가 길다. 예강이 숨을 몰아쉬며 점례 선생님을 본다.", "Jeomnye's line doesn't break. Yegang follows it back in. The fast passage: hands flying. The giggling kid watches open-mouthed. When the piece ends, the applause runs long. Breathing hard, Yegang looks at Jeomnye."]],
       [["곡이 끝나면 예강이 직접 한마디 하게 미리 정해 둔 대로 둔다", "Let it go as planned: Yegang says a few words after the piece"], 1, ["곡이 끝나고 예강이 활을 든 채 말한다. \"아까 '흡' 소리는 제 틱이에요. 해금은 틱이 있어도 끝까지 칠 수 있어요.\" 웃던 아이가 손을 든다. \"한 번 더 해 주세요!\" 객석이 웃는다. 이번엔 다 같이.", "After the piece, bow still in hand, Yegang says, \"That 'hup' earlier was my tic. You can play the haegeum all the way through even with tics.\" The kid who giggled raises a hand. \"Play it again!\" The audience laughs, all together this time."]],
       [["공연을 멈추고 예강이 관객에게 사과하게 한다", "Stop the performance and have Yegang apologize to the audience"], 0, ["예강이 활을 내리고 고개를 숙인다. \"죄송합니다.\" 점례 선생님도 멈춘다. 곡은 거기서 끝난다. 다음 순서가 급하게 올라온다. 예강은 무대 뒤 나무 밑에서 해금을 케이스에 넣는다.", "Yegang lowers the bow and bows. \"I'm sorry.\" Jeomnye stops too. The piece ends there. The next act hurries on. Under a tree behind the stage, Yegang puts the haegeum in its case."]]]],
    [["두 주 뒤 해금 교실. 문이 열리고 낯선 아이 하나가 엄마 손을 잡고 서 있다. 일곱 살. 고개가 자꾸 옆으로 까딱인다. 엄마가 말한다. \"국악 마당에서 봤어요. 이 애도 틱이 있어서요. 해금, 배울 수 있을까요?\"", "Two weeks later at the haegeum class, the door opens on an unfamiliar kid holding Mom's hand. Seven years old, head jerking sideways again and again. Mom says, \"We saw you at the festival. This one has tics too. Could they learn haegeum?\""],
      [[["예강이 그 아이에게 첫 활 잡는 법을 직접 가르쳐 주게 한다", "Let Yegang teach the kid how to hold the bow for the first time"], 1, ["예강이 아이 옆에 쪼그려 앉는다. \"활은 이렇게. 고개 까딱여도 돼. 나도 흡 해.\" 예강이 \"흡!\" 하자 아이가 깔깔 웃는다. 아이의 첫 소리가 끽 하고 난다. 점례 선생님이 출석부에 새 이름을 적고, 예강 이름 옆 물음표를 지운다.", "Yegang crouches beside the kid. \"Hold the bow like this. It's fine if your head jerks. I go hup.\" Yegang goes \"Hup!\" and the kid cackles. The kid's first note comes out a squeak. Jeomnye writes a new name in the attendance book and erases the question mark beside Yegang's."]],
       [["복지관에 달마다 '편하게 듣는 음악회'를 열자고 예강과 점례 선생님이 제안하게 한다", "Have Yegang and Jeomnye propose a monthly \"relaxed concert\" at the welfare center"], 1, ["첫 음악회. 객석에 휠체어 둘, 아기 셋, 틱이 있는 아이 하나. 아기가 울어도 아무도 쳐다보지 않는다. 예강이 무대에서 \"흡!\" 하자 객석에서 아이가 \"흡!\" 따라 한다. 둘이 마주 보고 웃는다.", "The first concert: two wheelchairs in the audience, three babies, one kid with tics. A baby cries and no one turns around. Onstage Yegang goes \"Hup!\" and from the audience the kid echoes \"Hup!\" The two grin at each other."]],
       [["내년엔 무대 대신 녹음한 연주를 틀자고 한다", "Suggest that next year, they play a recording instead of performing live"], 0, ["녹음은 깨끗하다. 틱 소리는 편집으로 지웠다. 공원 스피커에서 해금 소리가 흘러나온다. 무대 위엔 아무도 없다. 문 앞에 섰던 아이는 그 주에 교실에 오지 않는다.", "The recording is clean, the tics edited out. Haegeum music flows from the park speakers. No one is onstage. The kid who stood at the door doesn't come to class that week."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.haegeum_rosin) K.bag.ITEMS.haegeum_rosin = { ic: "🪕", n: ["예강의 송진 조각", "Yegang's rosin chip"], price: 0, buff: 10, d: ["해금 활에 바르는 송진 한 조각. 예강이 반으로 쪼개 주었다. 들고 있으면 10분 동안 XP +10%.", "A chip of rosin for a haegeum bow; Yegang broke it in half to share. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("hae:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("haegeumtic:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🪕 송촌 복지관 계단실에서 해금 소리가 새어 나온다. 중간에 \"흡!\" 하는 짧은 소리.", "🪕 Haegeum music leaks from the stairwell of the Songchon welfare center, broken now and then by a short \"Hup!\""));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "haegeumtic"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("haegeum_rosin", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("흡, 그리고 해금", "Hup, and the Haegeum"));
      if (good) K.life?.add?.("social", 8);
      K.emit("haegeumTic", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🪕", color: "#fca5a5", t: L("흡, 그리고 해금", "Hup, and the Haegeum"), m: L(`${S.step + 1}/${N}장, 송촌 복지관 해금 교실`, `Chapter ${S.step + 1}/${N}, The haegeum class at the Songchon welfare center`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "haegeumtic"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🪕 흡, 그리고 해금", "🪕 Hup, and the Haegeum"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("송촌 복지관 게시판에 \"달마다 편하게 듣는 음악회\" 안내. 해금 교실 출석부엔 이름이 하나 늘었다.", "A notice on the Songchon welfare center board: \"Monthly relaxed concert.\" One more name in the haegeum class attendance book."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 대덕 송촌에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Daedeok-Songchon and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orha:" + S.step + a) - mix("orha:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "haegeumtic-done";
            p.append(el("p", null, res.gift ? L("예강이 송진 한 조각을 반으로 쪼개 건넨다. \"활이 미끄러질 때 바르는 거예요. 반은 제 거.\"", "Yegang snaps a chip of rosin in half and hands you one piece. \"For when the bow slips. The other half's mine.\"") : L("점례 선생님이 국악 마당 안내지 한 장을 건넨다. \"맨 위 줄, 그게 제일 좋았어.\"", "Jeomnye hands you a festival program. \"That top line. That was the best part.\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.haegeumTic = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
