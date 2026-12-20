/* campus-swinggift.js: 🕵️ 그네 위의 나무 새. 관저동 아파트 놀이터 그네 위에 월요일 아침마다 나무로 깎은 작은 동물이 놓이자, 아홉 살 하솔(지어낸 인물)과 '그네 탐정단'이 단서를 따라 지하 주차장 야간 관리원 덕배를 찾아내는 시내 이야기 다섯 장.
   - 버스로 도안, 관저(doan-gwanjeo)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 월요일 선물, 2장 나무 단서, 3장 지하 주차장, 4장 관리소 경고, 5장 고마움 갚기. 2장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 wood_bird(나무 새, 버프).
   이벤트 swingGift {step, good, done, warm}
   API: KRPG.swingGift = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.swinggift.v1"  끄기 ?swinggift=0, 시험 ?swinggiftany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]swinggift=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.swinggift.v1", ANY = /[?&]swinggiftany=1\b/.test(location.search), PLACE = "doan-gwanjeo";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["월요일 아침, 관저동 아파트 놀이터. 그네 위에 손바닥만 한 나무 새 한 마리. 쪽지도 이름도 없다. 아홉 살 하솔이 돋보기를 들고 있다. \"벌써 넷째 주예요. 토끼, 거북이, 고래, 이번엔 새. 그네 탐정단이 범인을 찾을 거예요.\" 뒤에서 아이 셋이 고개를 끄덕인다.", "Monday morning, a playground in a Gwanjeo apartment complex. On a swing sits a wooden bird the size of a palm. No note, no name. Nine-year-old Hasol holds a magnifying glass. \"This is the fourth week. A rabbit, a turtle, a whale, and now a bird. The Swing Detectives are going to find who did it.\" Three kids behind them nod."],
      [[["하솔과 나무 새를 돋보기로 살펴 단서를 찾는다", "Examine the wooden bird with Hasol's magnifying glass, looking for clues"], 1, ["칼자국이 촘촘하다. 밑바닥에 검은 기름 얼룩 한 점, 그리고 희미한 숫자 도장 '…41.' 하솔이 공책에 적는다. \"단서 하나, 기름. 단서 둘, 숫자.\" 새를 코에 대 본다. \"휘발유 냄새가 살짝 나요.\"", "Fine knife marks everywhere. On the bottom, one black smudge of grease and a faint stamped number: '...41.' Hasol writes in a notebook. \"Clue one, grease. Clue two, number.\" They sniff the bird. \"Smells a little like gasoline.\""]],
       [["탐정단이 받은 동물 넷을 그네 앞에 나란히 놓고 비교해 본다", "Have the detectives line up all four animals in front of the swing and compare them"], 1, ["토끼, 거북이, 고래, 새. 넷 다 같은 칼자국, 같은 나무. 한 아이가 소리친다. \"이거 우리가 그네 순서대로 타는 애들 좋아하는 동물이야!\" 토끼는 하솔, 거북이는 막내, 고래는 쌍둥이. 하솔이 눈을 가늘게 뜬다. \"범인은 우리를 매일 보는 사람이에요.\"", "Rabbit, turtle, whale, bird. Same knife marks, same wood. One kid shouts, \"These are our favorite animals, in the order we ride the swing!\" The rabbit is Hasol's, the turtle the youngest's, the whale the twins'. Hasol narrows their eyes. \"The culprit sees us every day.\""]],
       [["관리소에 CCTV를 보여 달라고 하자고 한다", "Suggest asking the management office to show the CCTV"], 0, ["관리소 직원이 웃으며 손을 젓는다. \"선물 받은 걸로는 영상 못 보여 줘요.\" 탐정단 사기가 한풀 꺾인다.", "The office staffer laughs and waves it off. \"We can't show footage because someone got a present.\" The detectives' spirits sag."]]]],
    [["\"기름 냄새, 숫자 41.\" 하솔이 공책을 넘긴다. \"이 단지에서 기름 냄새 나는 데가 어디지?\"", "\"Gas smell, number 41.\" Hasol flips through the notebook. \"Where in this complex smells like gas?\""],
      [[["일요일 밤 하솔네 창문에서 엄마와 함께 놀이터를 지켜보게 한다", "Have Hasol watch the playground from their window on Sunday night, with their mom"], 1, ["새벽 한 시. 하솔이 졸다가 엄마가 어깨를 흔든다. 놀이터에 형광 조끼를 입은 사람 하나. 그네 앞에 쪼그려 앉았다 일어나 지하 주차장 입구로 사라진다. 하솔이 속삭인다. \"주차장이다.\"", "One a.m. Hasol dozes off and their mom shakes their shoulder. Someone in a reflective vest is at the playground. They crouch by the swing, stand, and disappear into the underground garage entrance. Hasol whispers, \"The garage.\""]],
       ["friend", 1, ["친구가 학교 목공 동아리를 데려온다. 대학생이 나무 새를 뒤집어 보고 바로 안다. \"이건 화물 운반대 나무예요. 숫자 41은 운반대 번호 도장이고요. 지하 주차장 택배 하역장에 이런 게 쌓여 있어요.\" 탐정단이 일제히 주차장 쪽을 본다.", "Your friend brings the campus woodworking club. One student flips the bird over and knows right away. \"This is pallet wood. That 41 is a pallet stamp. There's a stack of these at the delivery dock in the underground garage.\" The detectives all turn toward the garage."]],
       [["경찰에 수상한 사람이 있다고 알리자고 한다", "Suggest reporting a suspicious person to the police"], 0, ["하솔이 고개를 젓는다. \"선물 주는 사람이 왜 수상해요.\" 탐정단이 하솔 편에 선다.", "Hasol shakes their head. \"Why would someone giving presents be suspicious?\" The detectives side with Hasol."]]]],
    [["지하 주차장 2층, 관리실 문틈으로 불빛. 안에서 사각사각 소리가 난다. 하솔이 조심스레 문을 두드린다. 예순셋 야간 관리원 덕배가 손에 작은 칼과 나뭇조각을 든 채 굳는다. 책상 위에 반쯤 깎인 다람쥐.", "Second basement level of the garage, light from the office door gap, and a soft scritch-scritch inside. Hasol knocks carefully. Sixty-three-year-old night attendant Deokbae freezes, a small knife and a piece of wood in hand. On the desk, a half-carved squirrel."],
      [[["\"선물 고마워요\"라고 먼저 말하고, 왜 깎는지 묻는다", "Say \"Thank you for the presents\" first, then ask why they carve"], 1, ["덕배 얼굴이 붉어진다. \"밤새 앉아 있으면 졸려서. 손주가 부산에 사는데, 일 년에 두 번 봐. 놀이터 애들 보면 생각나서.\" 다람쥐를 내민다. \"이건 다음 주 거였는데. 그 쌍둥이 동생 거.\"", "Deokbae turns red. \"Sitting up all night, I get sleepy. My grandkid lives in Busan, I see them twice a year. Watching the kids at the playground reminds me.\" They hold out the squirrel. \"This was for next week. For the twins' little sibling.\""]],
       [["하솔이 탐정 공책을 보여 주며 어떻게 찾았는지 설명하게 한다", "Let Hasol show the detective notebook and explain how they figured it out"], 1, ["\"단서 하나, 기름. 둘, 숫자 41. 셋, 형광 조끼.\" 하솔이 또박또박 읽는다. 덕배가 웃음을 터뜨린다. \"내가 졌다. 이렇게 똑똑한 탐정들한테 들킬 줄은.\" 덕배가 하솔 공책에 사인을 해 준다. '범인 덕배.'", "\"Clue one, grease. Two, number 41. Three, reflective vest.\" Hasol reads it out carefully. Deokbae bursts out laughing. \"You got me. Never thought I'd be caught by detectives this sharp.\" Deokbae signs Hasol's notebook: 'Culprit: Deokbae.'"]],
       [["근무 중에 이래도 되냐고 묻는다", "Ask whether they're allowed to do this on the job"], 0, ["덕배가 칼을 서랍에 넣는다. \"그렇지. 안 되지.\" 다람쥐가 책상 위에 반쯤 깎인 채 남는다.", "Deokbae puts the knife in a drawer. \"Right. I'm not.\" The squirrel stays on the desk, half-carved."]]]],
    [["탐정단 이야기가 단지 단체방에 퍼졌다. 다음 날 관리소장이 덕배를 부른다. \"근무 중에 칼질이요? 사고 나면 어쩌려고요. 앞으로 하지 마세요.\" 덕배가 고개를 숙인다. 하솔이 그 소식을 듣고 입을 꾹 다문다.", "The detectives' story spreads in the complex group chat. The next day, the building manager calls Deokbae in. \"Carving with a knife on duty? What if there's an accident? Don't do it again.\" Deokbae bows their head. Hasol hears about it and presses their lips tight."],
      [[["주민들과 관리소를 찾아가 덕배가 쉬는 시간에만 깎았다는 근무 기록을 함께 확인한다", "Go to the office with residents and check Deokbae's shift log together to show they only carved on breaks"], 1, ["근무 일지를 넘겨 보니 순찰은 한 번도 빠지지 않았다. 깎은 건 새벽 두 시부터 세 시, 정해진 휴게 시간뿐. 관리소장이 일지를 덮는다. \"휴게 시간이면 할 말 없지요. 대신 칼은 서랍에 잠가 두세요.\"", "The shift log shows not a single patrol missed. Carving only from two to three a.m., the official break. The manager closes the log. \"If it's break time, I've got nothing to say. Just keep the knife locked in the drawer.\""]],
       [["덕배에게 주말 낮에 놀이터에서 아이들과 같이 깎는 '나무 동물 교실'을 열자고 한다", "Suggest Deokbae run a weekend daytime 'wooden animals class' at the playground with the kids"], 1, ["토요일 오후, 놀이터 정자. 덕배가 아이들 손에 칼 대신 사포를 쥐여 준다. \"깎는 건 내가, 다듬는 건 너희가.\" 관리소장이 지나가다 멈춰 본다. 그리고 묻는다. \"저도 하나 다듬어 봐도 돼요?\"", "Saturday afternoon, the playground pavilion. Deokbae gives the kids sandpaper instead of knives. \"I carve, you smooth.\" The manager walks by, stops to watch, then asks, \"Could I sand one too?\""]],
       [["규칙이니 어쩔 수 없다고 한다", "Say rules are rules, nothing to be done"], 0, ["다음 월요일 아침, 그네 위는 비어 있다. 탐정단이 한참 그네 앞에 서 있다.", "The next Monday morning, the swing is empty. The detectives stand in front of it for a long while."]]]],
    [["한 달 뒤 일요일 저녁, 덕배 근무 시작 전. 탐정단이 놀이터에 모였다. 하솔 손에 상자 하나. 이번엔 아이들이 덕배에게 선물할 차례다.", "A month later, Sunday evening, before Deokbae's shift. The detectives gather at the playground. Hasol holds a box. This time, it's the kids' turn to give Deokbae a present."],
      [[["아이들이 사포로 다듬어 만든 나무 메달을 덕배 목에 걸어 주게 한다", "Have the kids hang a wooden medal they sanded themselves around Deokbae's neck"], 1, ["메달에 크레파스 글씨. '그네 선물 상. 범인 덕배.' 하솔이 까치발로 목에 건다. 덕배가 메달을 손으로 쥐고 한참 말이 없다. 그러다 웃는다. \"이거 차고 근무하면 소장님한테 또 혼나겠다.\"", "Crayon letters on the medal: 'Swing Present Award. Culprit: Deokbae.' Hasol stands on tiptoe to hang it. Deokbae grips it and is quiet for a long time. Then laughs. \"If I wear this on shift, the manager'll scold me again.\""]],
       [["덕배 손주가 방학에 오면 놀이터에서 탐정단이 같이 놀아 주기로 약속하게 한다", "Have the detectives promise to play with Deokbae's grandkid at the playground when they visit over vacation"], 1, ["하솔이 공책 마지막 장을 찢어 준다. '방학 때 손주 오면 그네 탐정단 명예 단원.' 겨울방학, 부산에서 온 일곱 살이 그네에 앉는다. 탐정단이 번갈아 민다. 덕배가 관리실 창문으로 내다본다.", "Hasol tears out the last page of the notebook: 'When your grandkid visits over break, honorary Swing Detective.' Over winter break, a seven-year-old from Busan sits on the swing. The detectives take turns pushing. Deokbae watches from the office window."]],
       [["상자만 전해 주고 먼저 간다", "Just hand over the box and leave"], 0, ["놀이터를 나서는데 뒤에서 아이들 환호가 터진다. 덕배가 무슨 표정을 지었는지는 보지 못했다.", "As you leave the playground, the kids cheer behind you. You never saw the look on Deokbae's face."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.wood_bird) K.bag.ITEMS.wood_bird = { ic: "🕵️", n: ["나무 새", "A carved wooden bird"], price: 0, buff: 10, d: ["관저동 그네 위에 놓였던 것과 같은, 덕배가 깎은 손바닥만 한 나무 새. 들고 있으면 10분 동안 XP +10%.", "A palm-sized wooden bird Deokbae carved, like the one left on the Gwanjeo swing. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("swi:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("swinggift:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🕵️ 관저동 아파트 놀이터, 월요일 아침 그네 위에 나무로 깎은 작은 새 한 마리.", "🕵️ Monday morning at a Gwanjeo apartment playground, a small carved wooden bird sits on a swing."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "swinggift"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("wood_bird", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("그네 위의 나무 새", "The wooden bird on the swing"));
      if (good) K.life?.add?.("social", 8);
      K.emit("swingGift", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🕵️", color: "#fde68a", t: L("그네 위의 나무 새", "The wooden bird on the swing"), m: L(`${S.step + 1}/${N}장, 관저동 아파트 놀이터, 지하 주차장`, `Chapter ${S.step + 1}/${N}, Gwanjeo apartment playground, underground garage`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "swinggift"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🕵️ 그네 위의 나무 새", "🕵️ The wooden bird on the swing"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("관저동 아파트 놀이터 정자에 \"토요일 나무 동물 교실\". 그네 옆 기둥엔 아이들이 다듬은 나무 동물이 줄지어 매달려 있다.", "\"Saturday Wooden Animals Class\" at the Gwanjeo apartment playground pavilion. A row of kid-sanded wooden animals hangs from the post by the swings."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 도안, 관저에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Doan or Gwanjeo and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orsw:" + S.step + a) - mix("orsw:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "swinggift-done";
            p.append(el("p", null, res.gift ? L("하솔이 나무 새 하나를 건넨다. \"덕배 할아버지가 탐정단 조수한테도 주래요.\"", "Hasol hands you a wooden bird. \"Grandpa Deokbae said the detectives' assistant gets one too.\"") : L("하솔이 돋보기를 흔든다. \"그네 탐정단은 다음 사건을 기다린다!\"", "Hasol waves the magnifying glass. \"The Swing Detectives await their next case!\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.swingGift = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
