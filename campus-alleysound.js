/* campus-alleysound.js: 👂 골목 소리 지도. 재개발로 곧 헐릴 중구 남쪽 오래된 골목에서, 청소년 기록 동아리 윤재(지어낸 인물)와 떠나는 이웃들의 목소리와 골목 소리를 녹음해 지도로 남기는 시내 이야기 다섯 장.
   - 버스로 중구 남쪽(junggu-south)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 빨간 표시 골목, 2장 무엇을 담을까, 3장 거절, 4장 열 시간을 일 분으로, 5장 들려주는 날. 2장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 alley_tape(윤재가 준 골목 소리 녹음 카드, 버프).
   이벤트 alleySound {step, good, done, warm}
   API: KRPG.alleySound = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.alleysound.v1"  끄기 ?alleysound=0, 시험 ?alleysoundany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]alleysound=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.alleysound.v1", ANY = /[?&]alleysoundany=1\b/.test(location.search), PLACE = "junggu-south";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["중구 남쪽 오래된 골목. 대문마다 빨간 스프레이로 동그라미가 그려졌다. 철거 예정. 평상에 앉은 어르신 셋 앞에서 고등학생 하나가 녹음기를 내밀었다가 거절당한다. \"뭘 그런 걸 녹음해.\"", "An old alley in south Jung-gu. Every gate has a red spray-painted circle: scheduled for demolition. In front of three elders on a wooden bench, a high schooler holds out a recorder and gets turned down. \"Why would you record that?\""],
      [[["녹음기를 끄고 평상에 같이 앉아 그냥 이야기를 듣는다", "Turn off the recorder, sit on the bench, and just listen"], 1, ["\"이 골목에 연탄 배달 리어카가 하루 세 번 다녔어.\" 한 시간이 지나자 어르신이 윤재를 보고 말한다. \"그거, 이제 켜도 돼.\"", "\"Coal-briquette carts came through three times a day.\" After an hour, an elder looks at Yunjae. \"You can turn that thing on now.\""]],
       [["윤재에게 왜 녹음하려는지 먼저 어르신들께 말씀드려 보자고 한다", "Suggest Yunjae first explain to the elders why they want to record"], 1, ["\"저희 할머니도 이 골목 살았어요. 다 없어지기 전에 소리라도 남기고 싶어서요.\" 어르신 하나가 평상 자리를 내준다. \"누구네 손주인데?\"", "\"My grandma lived in this alley too. I want to keep at least the sounds before it's gone.\" An elder makes room on the bench. \"Whose grandkid are you?\""]],
       [["다시 녹음기를 내밀며 한 마디만 해 달라고 한다", "Hold the recorder out again and ask for just one line"], 0, ["어르신들이 일어나 각자 대문 안으로 들어간다. 평상이 빈다.", "The elders get up and go inside their own gates. The bench empties."]]]],
    [["윤재: \"사람 이야기만 녹음하면 될까요? 뭔가 빠진 것 같아요.\"", "Yunjae: \"Should I only record people talking? Feels like something's missing.\""],
      [[["대문 삐걱 소리, 우물 펌프, 저녁 두부 장수 종소리처럼 골목 소리도 같이 담자고 한다", "Suggest also recording alley sounds: creaking gates, the old pump, the tofu seller's evening bell"], 1, ["삐이걱. 쿨렁쿨렁. 딸랑딸랑. 이어폰을 낀 어르신이 눈을 감는다. \"이게 우리 집 대문 소리야. 눈 감으니 알겠네.\"", "Creeeak. Glug glug. Ding-a-ling. An elder wearing earphones closes their eyes. \"That's my gate. I can tell with my eyes shut.\""]],
       ["friend", 1, ["친구가 골목 지도를 그려 오고, 녹음한 자리마다 핀을 꽂는다. 핀이 하나씩 늘 때마다 지도가 동네처럼 보인다.", "Your friend draws a map of the alley and sticks a pin at every recording spot. With each pin, the map looks more like the neighborhood."]],
       [["영상 채널에 올릴 인터뷰처럼 찍자고 한다", "Suggest filming it like an interview for a video channel"], 0, ["카메라를 보자 어르신들 말투가 딱딱해진다. \"저는, 이 골목에서, 오십 년을.\"", "Facing a camera, the elders' voices stiffen. \"I have, in this alley, for fifty years.\""]]]],
    [["끝집 할아버지는 문을 열지 않는다. 대문 너머로 목소리만 들린다. \"떠나는 게 자랑이냐. 녹음은 무슨.\" 윤재가 녹음기를 꼭 쥔다.", "The grandpa in the last house won't open the gate. Only their voice comes through. \"Leaving's nothing to be proud of. What's there to record?\" Yunjae grips the recorder."],
      [[["녹음 말고 그 집에서 가장 오래된 물건 하나만 사진으로 남겨도 되는지 여쭌다", "Instead of recording, ask if you could photograph just one oldest thing in the house"], 1, ["한참 뒤 대문이 반쯤 열린다. 손에 든 건 문패다. 오십 년 된 나무 문패. \"이거나 찍어.\" 사진을 찍자 할아버지가 문패를 오래 쓰다듬는다.", "After a long pause, the gate opens halfway. In their hand is the nameplate, fifty years old, wooden. \"Take a picture of this.\" After the photo, Grandpa runs their hand over it a long time."]],
       [["거절도 기록의 일부라며, 다음에는 녹음 없이 안부만 묻자고 윤재와 정한다", "Agree with Yunjae that a refusal is part of the record too, and next time just say hello without recording"], 1, ["다음 주 윤재가 빈손으로 인사한다. 할아버지가 대문을 연다. \"그 녹음기는?\" \"안 가져왔어요.\" \"...들어와.\"", "Next week Yunjae comes empty-handed to say hello. Grandpa opens the gate. \"Where's the recorder?\" \"Didn't bring it.\" \"...Come in.\""]],
       [["다른 이웃들 녹음을 들려주며 계속 설득한다", "Keep trying to convince them by playing other neighbors' recordings"], 0, ["대문 너머가 조용해진다. 다음에 왔을 때 대문에 '방문 사절' 종이가 붙어 있다.", "It goes silent behind the gate. Next time there's a 'No visitors' sign taped on."]]]],
    [["녹음 파일이 열 시간을 넘었다. 윤재가 노트북 앞에서 한숨 쉰다. \"이걸 누가 다 들어요?\"", "The recordings top ten hours. Yunjae sighs at the laptop. \"Who's going to listen to all this?\""],
      [[["집마다 일 분씩만 골라 지도 핀에 하나씩 붙이자고 한다", "Suggest picking one minute per house and attaching each to its pin on the map"], 1, ["골목 집 스물셋, 스물세 개의 일 분. 핀을 누르면 그 집 대문 소리와 목소리가 나온다. 윤재가 처음부터 끝까지 눌러 본다. 이십삼 분.", "Twenty-three houses, twenty-three minutes. Tap a pin and that house's gate and voice play. Yunjae taps through start to finish: twenty-three minutes."]],
       [["주민들에게 자기 집 일 분을 직접 고르게 하자고 한다", "Suggest each resident pick their own house's minute"], 1, ["평상에 노트북을 놓고 어르신들이 차례로 듣는다. \"아니, 거기 말고 내가 웃는 데.\" 고르는 데 하루가 꼬박 걸린다. 다들 즐겁다.", "Laptop on the bench, the elders take turns listening. \"No, not there, the part where I laugh.\" Picking takes a full day. Everyone enjoys it."]],
       [["윤재 혼자 좋은 부분만 골라 편집하자고 한다", "Suggest Yunjae edit the best parts alone"], 0, ["완성본을 들은 어르신이 고개를 갸웃한다. \"내가 이런 말을 했나.\"", "An elder listens to the finished cut and tilts their head. \"Did I say that?\""]]]],
    [["철거가 시작되고 한 달 뒤. 새 아파트 단지 주민 사랑방에 골목 사람들이 모였다. 벽에 커다란 골목 지도, 핀 스물셋, 스피커 하나.", "A month after demolition begins. The alley's people gather in a community room at their new apartment complex. A big alley map on the wall, twenty-three pins, one speaker."],
      [[["각자 자기 집 핀을 직접 눌러 보게 한다", "Let each person tap their own house's pin"], 1, ["삐이걱. 첫 핀에서 대문 소리가 나자 방이 조용해진다. 끝집 할아버지가 마지막 핀을 누른다. 문패 사진과 함께 \"...들어와\" 하는 자기 목소리. 할아버지가 웃는다.", "Creeeak. At the first pin's gate sound, the room goes still. The grandfather from the last house taps the final pin: the nameplate photo and their own voice saying, \"...Come in.\" Grandpa laughs."]],
       [["골목 소리 지도를 구립 도서관 지역 기록실에 기증하자고 한다", "Suggest donating the sound map to the district library's local archive"], 1, ["기록실 담당자가 지도를 받으며 말한다. \"골목 소리는 처음 받아 봐요.\" 윤재가 기증서에 동아리 이름을 적는다.", "The archivist takes the map. \"First time we've received alley sounds.\" Yunjae writes the club's name on the donation form."]],
       [["파일만 단체 대화방에 올리고 끝낸다", "Just post the files in the group chat"], 0, ["파일 스물셋이 올라간다. 어르신 대부분은 여는 법을 모른다.", "Twenty-three files go up. Most of the elders don't know how to open them."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.alley_tape) K.bag.ITEMS.alley_tape = { ic: "👂", n: ["골목 소리 카드", "An alley sound card"], price: 0, buff: 10, d: ["윤재가 골목 대문 소리 스물세 개를 담아 준 작은 녹음 카드. 들고 있으면 10분 동안 XP +10%.", "A small memory card where Yunjae saved the twenty-three gate sounds of the alley. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("all:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("alleysound:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("👂 중구 남쪽 골목 평상 앞에서 녹음기를 든 고등학생이 거절당한다.", "👂 In a south Jung-gu alley, a high schooler with a recorder gets turned down at the bench."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "alleysound"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("alley_tape", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("골목 소리 지도", "The alley sound map"));
      if (good) K.life?.add?.("social", 8);
      K.emit("alleySound", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "👂", color: "#fcd34d", t: L("골목 소리 지도", "The alley sound map"), m: L(`${S.step + 1}/${N}장, 중구 남쪽`, `Chapter ${S.step + 1}/${N}, South Jung-gu`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "alleysound"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("👂 골목 소리 지도", "👂 The alley sound map"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("중구 남쪽 골목 자리에 공사 가림막이 섰다. 가림막 한쪽에 핀 스물셋이 꽂힌 지도 사진이 붙어 있다.", "A construction screen now stands where the south Jung-gu alley was. On one side hangs a photo of the map with its twenty-three pins."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 중구 남쪽에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to south Jung-gu and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("oral:" + S.step + a) - mix("oral:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "alleysound-done";
            p.append(el("p", null, res.gift ? L("헤어질 때 윤재가 작은 녹음 카드를 건넨다. \"대문 소리 스물셋이 다 들어 있어요. 선배 가져요.\"", "As you part, Yunjae hands you a small memory card. \"All twenty-three gate sounds are on it. It's yours.\"") : L("윤재가 녹음기를 들어 인사한다. 사랑방에서 대문 소리가 한 번 더 들린다.", "Yunjae lifts the recorder in farewell. From the community room, one more gate creaks.")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.alleySound = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
