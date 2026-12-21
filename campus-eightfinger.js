/* campus-eightfinger.js: 🤘 여덟 손가락의 코드. 관평 공단 금형 공장에서 일하는 서른네 살 도은(모두 지어낸 인물)은 석 달 전 프레스 사고로 왼손 손가락 둘을 잃었다. 회사는 '본인 부주의'로 처리하려 하고, 도은은 공단 직장인 밴드에서 치던 기타를 내려놓았다. 주 조장, 주인공과 함께 산재 인정과 여덟 손가락 기타를 되찾는 시내 이야기 다섯 장.
   - 버스로 관평 전민(gwanpyeong-jeonmin)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 붕대 감은 왼손, 2장 고장 난 안전 덮개 사진, 3장 개방현 튜닝, 4장 같은 프레스 앞, 5장 공단 축제 무대. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 openpick(도은의 개방현 피크, 버프).
   이벤트 eightFinger {step, good, done, warm}
   API: KRPG.eightFinger = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.eightfinger.v1"  끄기 ?eightfinger=0, 시험 ?eightfingerany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]eightfinger=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.eightfinger.v1", ANY = /[?&]eightfingerany=1\b/.test(location.search), PLACE = "gwanpyeong-jeonmin";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["관평 공단 편의점 앞 벤치, 점심시간. 도은이 오른손으로만 컵라면을 먹는다. 왼손은 무릎 위에 붕대째 놓여 있다. 휴대폰에 공단 직장인 밴드 단체방 알림. '도은아, 축제 연습 언제 와?' 도은이 화면을 엎는다. 주 조장이 옆에 앉는다.", "A bench outside a convenience store in the Gwanpyeong industrial park, lunchtime. Doeun eats cup noodles with only the right hand, the bandaged left resting on a knee. The phone buzzes with the park's workplace band chat: \"Doeun, when are you coming to festival practice?\" Doeun flips the screen down. Team Lead Ju sits beside them."],
      [[["도은이 하고 싶은 만큼만 그날 이야기를 들어 본다", "Hear as much about that day as Doeun wants to share"], 1, ["\"야간 마지막 한 시간이었어요. 프레스 안전 덮개 센서가 일주일째 고장이었어요. 다들 알았어요. 생산량 맞추느라 그냥 돌렸어요.\" 도은이 붕대를 본다. \"근데 회사는 제가 손을 넣은 게 잘못이래요.\" 주 조장이 고개를 숙인다. \"나도 그 센서 고장 보고했었어.\"", "\"It was the last hour of the night shift. The press guard sensor had been broken for a week. Everyone knew. We kept running it to hit the quota.\" Doeun looks at the bandage. \"But the company says it was my fault for putting my hand in.\" Team Lead Ju bows their head. \"I reported that sensor too.\""]],
       [["도은에게 사고 뒤로 제일 그리운 게 뭔지 물어본다", "Ask Doeun what they miss most since the accident"], 1, ["도은이 한참 말이 없다. \"기타요. 금요일 저녁 공단 체육관에서 밴드 연습하던 거. 왼손이 코드를 잡잖아요.\" 붕대 감은 손가락을 오므렸다 편다. 여덟 개. \"이제 F 코드는 못 잡아요. 사실 원래도 잘 못 잡았지만.\" 처음으로 웃는다.", "Doeun is quiet a while. \"Guitar. Friday evening band practice at the park gym. The left hand makes the chords.\" Doeun curls and uncurls the bandaged fingers. Eight. \"I can't hold an F chord now. Honestly, I never could hold it well.\" A first smile."]],
       [["손가락이 없으면 기타는 어려우니 다른 취미를 찾자고 한다", "Say guitar is hard without those fingers, so find another hobby"], 0, ["도은이 고개를 끄덕인다. 단체방을 나간다. 기타는 친구에게 판다. 금요일 저녁 공단 체육관 앞을 지날 때 도은은 걸음을 빨리한다.", "Doeun nods and leaves the band chat. The guitar is sold to a friend. Passing the park gym on Friday evenings, Doeun walks faster."]]]],
    [["한 주 뒤. 회사 총무팀이 서류를 내민다. '작업자 부주의 사고 경위서.' 서명하면 위로금 조금, 산재 신청은 안 한다는 내용이다. 도은이 펜을 든다. \"싸우기 싫어요. 계속 다녀야 하니까.\"", "A week later the company's admin team hands over a form: \"Incident report, worker negligence.\" Sign it and get a small consolation payment, no industrial accident claim. Doeun picks up the pen. \"I don't want a fight. I have to keep working here.\""],
      [[["서명하기 전에 동네 노동 상담소에 같이 가서 물어보자고 한다", "Suggest going to a neighborhood labor counseling office together before signing"], 1, ["상담소 노무사가 서류를 읽는다. \"서명 안 하셔도 됩니다. 산재는 회사 허락 없이 직접 신청할 수 있어요. 안전장치 고장을 알고도 돌렸다면 회사 책임이 커요. 신청했다고 해고하면 그게 불법이에요.\" 도은이 펜을 내려놓는다. 숨을 길게 쉰다.", "The labor attorney at the office reads the form. \"You don't have to sign this. You can file the industrial accident claim yourself, without the company's permission. If they kept running it knowing the guard was broken, the company bears much of the blame. Firing you for filing would itself be illegal.\" Doeun sets the pen down and breathes out long."]],
       [["주 조장에게 센서 고장 보고 기록과 동료들 이야기를 모아 줄 수 있는지 부탁한다", "Ask Team Lead Ju whether they can gather the sensor failure reports and coworkers' accounts"], 1, ["주 조장이 휴대폰을 뒤진다. 고장 보고 문자 세 통, 날짜까지. 동료 넷이 짧게 적어 준다. '센서 고장 알고 있었음.' 이름 옆에 서명. 주 조장이 말한다. \"다음엔 내 손이었을 수도 있어. 이건 도은이 일만이 아니야.\"", "Team Lead Ju scrolls through the phone: three texts reporting the failure, dated. Four coworkers write short statements: \"Knew the sensor was broken.\" Signatures beside the names. Team Lead Ju says, \"Next time it could be my hand. This isn't just Doeun's problem.\""]],
       [["회사와 척지면 힘드니 그냥 서명하고 넘어가자고 한다", "Say crossing the company will be hard, so just sign and move on"], 0, ["도은이 서명한다. 위로금은 석 달 치 월급보다 적다. 센서는 그 주에 고쳐지지 않는다. 한 달 뒤 옆 라인에서 아차 사고가 한 번 더 난다. 다친 사람은 없다. 이번엔.", "Doeun signs. The payment is less than three months' wages. The sensor isn't fixed that week. A month later, there's another near miss on the next line. No one hurt. This time."]]]],
    [["두 달 뒤. 붕대를 풀었다. 도은이 친구에게서 기타를 다시 빌려 왔다. 코드표를 펴고 왼손을 얹는다. 약지와 새끼손가락이 있던 자리에서 줄이 울리지 않는다. 도은이 기타를 내려놓는다. \"역시 안 돼요.\"", "Two months later, the bandage is off. Doeun has borrowed the guitar back from a friend. Opening a chord chart, Doeun places the left hand. Where the ring and little fingers used to be, the strings won't ring. Doeun sets the guitar down. \"It's no use.\""],
      [[["줄을 개방현 코드로 다시 맞춰, 손가락 하나로 눌러도 화음이 나게 해 보자고 한다", "Suggest retuning to an open chord, so pressing with one finger still makes a chord"], 1, ["여섯 줄을 개방 G로 맞춘다. 아무것도 안 눌러도 G 코드다. 검지 하나로 다섯째 칸을 가로로 누르면 C, 일곱째 칸이면 D. 도은이 쳐 본다. 소리가 난다. 화음이다. 도은이 웃는다. \"블루스 하는 사람들이 이렇게 친대요. 손가락 몇 개든.\"", "All six strings tuned to open G. Pressing nothing, it's already a G chord. One index finger barring the fifth fret makes C; the seventh, D. Doeun strums. Sound. Harmony. Doeun laughs. \"Blues players play like this. However many fingers.\""]],
       ["friend", 1, ["친구가 KAIST 메이커 공간에서 3D 프린터로 작은 보조구를 뽑아 오자고 한다. 남은 손가락 마디에 끼우는 고리, 끝에 고무. 세 번 고쳐 출력한다. 넷째 판. 도은이 끼우고 F 코드를 잡는다. 소리가 난다. \"원래도 못 잡던 F를 이제 잡네요.\" 친구가 도면 파일을 도은에게 넘긴다.", "Your friend suggests printing a small aid on a 3D printer at the KAIST makerspace: a ring that fits over the remaining finger joint, with a rubber tip. Three revisions. On the fourth, Doeun slips it on and holds an F chord. It rings. \"Now I can hold the F I never could before.\" Your friend hands the design file to Doeun."]],
       [["손가락이 없으니 기타 대신 노래만 하라고 한다", "Say without those fingers, just sing instead of playing guitar"], 0, ["도은이 기타를 케이스에 넣는다. 밴드에서 노래만 한다. 금요일 연습에서 다른 기타 소리가 날 때마다 도은 왼손이 무릎 위에서 움찔한다.", "Doeun puts the guitar back in its case and only sings with the band. At Friday practice, whenever another guitar plays, Doeun's left hand twitches on a knee."]]]],
    [["산재가 인정됐다. 회사가 프레스 안전 덮개를 새것으로 바꿨다. 복귀 첫날 아침. 도은이 같은 프레스 앞에 선다. 손이 떨린다. 주 조장이 옆에 서 있다. 라인 동료들이 도은을 본다.", "The industrial accident claim was approved. The company replaced the press guard with a new one. The first morning back, Doeun stands before the same press, hands trembling. Team Lead Ju stands beside them. Coworkers on the line watch Doeun."],
      [[["기계를 켜기 전에, 도은이 동료들 앞에서 새 안전 덮개가 어떻게 멈추는지 직접 시험해 보게 한다", "Before starting, have Doeun test in front of everyone how the new guard stops the machine"], 1, ["도은이 막대를 덮개 안으로 넣는다. 프레스가 멈춘다. 다시. 멈춘다. 세 번. 도은이 말한다. \"이게 멈춰야 손을 넣는 거예요. 멈추지 않으면 생산량 상관없이 기계 끄세요. 제가 그 값을 냈으니까.\" 라인이 조용하다. 주 조장이 박수를 친다. 다들 따라 친다.", "Doeun pushes a rod into the guard. The press stops. Again. It stops. Three times. Doeun says, \"Only reach in once it stops. If it doesn't, shut the machine off, quota or not. I already paid that price.\" The line is silent. Team Lead Ju claps. Everyone follows."]],
       [["라인 입구에 '아차 사고 쪽지함'을 두고, 이름 없이도 위험을 적어 넣게 하자고 한다", "Suggest an anonymous \"near-miss box\" at the line entrance for anyone to report hazards"], 1, ["주 조장이 빈 우유 상자에 구멍을 뚫는다. 첫 주에 쪽지가 열한 장. '3번 컨베이어 비상 정지 버튼 뻑뻑함.' '야간 조명 하나 나감.' 주 조장이 매주 월요일 쪽지를 읽고 고친 건 줄을 긋는다. 한 달 뒤 쪽지에 줄이 서른 개.", "Team Lead Ju cuts a slot in an empty milk crate. Eleven slips in the first week: \"Conveyor 3 emergency stop button is stiff.\" \"One night-shift light is out.\" Every Monday Team Lead Ju reads them and crosses off what's fixed. A month later, thirty lines are crossed out."]],
       [["복귀 첫날이니 조용히 일만 하며 눈치를 보자고 한다", "Say it's the first day back, so keep quiet and just work"], 0, ["도은이 말없이 일한다. 손이 계속 떨린다. 점심도 거른다. 동료들은 도은에게 말을 걸지 못한다. 그날 저녁 도은은 퇴근 버스에서 내릴 정류장을 지나친다.", "Doeun works in silence, hands shaking all day, skipping lunch. Coworkers can't bring themselves to talk to Doeun. That evening Doeun rides past their stop on the bus home."]]]],
    [["관평 공단 가을 축제. 체육관 무대. 직장인 밴드 차례. 도은이 기타를 메고 선다. 객석에 공장 라인 동료들, 상담소 노무사, 주 조장. 도은이 마이크에 대고 말한다. \"첫 곡은 손가락 여덟 개로 칩니다.\"", "The Gwanpyeong industrial park fall festival, the gym stage. The workplace band is up. Doeun stands with the guitar. In the crowd: coworkers from the line, the labor attorney, Team Lead Ju. Doeun says into the mic, \"The first song is played with eight fingers.\""],
      [[["개방현 튜닝으로 도은이 직접 만든 첫 곡을 치게 한다", "Have Doeun play the first original song in open tuning"], 1, ["검지 하나가 지판을 미끄러진다. G, C, D. 노래 제목은 '덮개'. '멈춰야 손을 넣어 / 멈추지 않으면 끄고 가'. 라인 동료들이 후렴을 따라 부른다. 마지막 화음이 체육관에 오래 남는다. 주 조장이 손나팔을 하고 외친다. \"한 곡 더!\"", "One index finger slides along the fretboard: G, C, D. The song is called \"The Guard.\" \"Only reach in once it stops / If it won't stop, shut it off.\" Coworkers sing the chorus. The last chord rings through the gym a long time. Team Lead Ju cups their hands and shouts, \"One more!\""]],
       [["보조구 도면을 누구나 받을 수 있게 공개하고, 무대에서 알리자고 한다", "Suggest making the aid's design file public and announcing it from the stage"], 1, ["도은이 무대에서 휴대폰 화면을 들어 보인다. '여덟 손가락 기타 보조구 도면, 누구나 무료.' 한 달 뒤 메일이 온다. 다른 공단 노동자, 사고로 오른손 손가락을 잃은 고등학생, 손가락 관절염 할머니. 도은이 한 사람씩 답장을 쓴다. '처음엔 넷째 판이 맞았어요. 몇 번 고쳐 보세요.'", "On stage Doeun holds up a phone screen: \"Eight-finger guitar aid design, free for anyone.\" A month later emails arrive: a worker at another industrial park, a high schooler who lost right-hand fingers in an accident, a grandma with arthritic fingers. Doeun replies to each. \"The fourth version fit me. Try a few revisions.\""]],
       [["무대에선 손을 보이지 않게 다른 사람 뒤에 서자고 한다", "Say on stage, stand behind others so the hand doesn't show"], 0, ["도은이 드럼 옆 그늘에 선다. 기타 소리가 작다. 아무도 도은의 손을 보지 못한다. 아무도 도은의 기타를 듣지 못한다. 공연이 끝나고 도은이 기타를 빨리 케이스에 넣는다.", "Doeun stands in the shadow beside the drums. The guitar is quiet. No one sees Doeun's hand. No one hears Doeun's guitar either. After the show, Doeun hurriedly cases the guitar."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.openpick) K.bag.ITEMS.openpick = { ic: "🤘", n: ["도은의 개방현 피크", "Doeun's open-tuning pick"], price: 0, buff: 10, d: ["\"덮개\"라고 적힌 기타 피크. 개방 G로 맞춘 기타에 어울린다. 들고 있으면 10분 동안 XP +10%.", "A guitar pick marked \"The Guard,\" made for a guitar tuned to open G. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("eig:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("eightfinger:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🤘 관평 공단 편의점 앞, 도은이 오른손으로만 컵라면을 먹는다. 밴드 단체방 알림. \"축제 연습 언제 와?\"", "🤘 Outside a Gwanpyeong industrial park convenience store, Doeun eats with only the right hand. The band chat buzzes: \"When are you coming to festival practice?\""));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "eightfinger"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("openpick", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("여덟 손가락의 코드", "Eight-Finger Chords"));
      if (good) K.life?.add?.("social", 8);
      K.emit("eightFinger", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🤘", color: "#fda4af", t: L("여덟 손가락의 코드", "Eight-Finger Chords"), m: L(`${S.step + 1}/${N}장, 관평 공단 금형 공장과 공단 체육관`, `Chapter ${S.step + 1}/${N}, A Gwanpyeong industrial park die factory and the park gym`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "eightfinger"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🤘 여덟 손가락의 코드", "🤘 Eight-Finger Chords"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("관평 공단 금형 공장 라인 입구엔 아차 사고 쪽지함. 금요일 저녁 체육관에선 개방 G 기타 소리가 난다.", "The near-miss box sits at the line entrance of the Gwanpyeong die factory. Friday evenings, open-G guitar rings from the park gym."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 관평 전민에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Gwanpyeong-Jeonmin and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orei:" + S.step + a) - mix("orei:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "eightfinger-done";
            p.append(el("p", null, res.gift ? L("도은이 기타 피크 하나를 건넨다. \"덮개. 멈춰야 손을 넣어요. 기억해 줘요.\"", "Doeun hands you a guitar pick. \"The Guard. Only reach in once it stops. Remember that.\"") : L("주 조장이 쪽지 한 장을 건넨다. \"위험한 거 보면 적어. 이름 안 써도 돼.\"", "Team Lead Ju hands you a slip. \"If you see something dangerous, write it down. No name needed.\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.eightFinger = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
