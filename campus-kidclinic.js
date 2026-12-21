/* campus-kidclinic.js: 🩺 그림 문진표. 몽골에서 온 오윤이 다섯 살 바투가 열이 나 관저동 소아과에 왔지만 접수 문진표도, 의사 말도 알아듣기 어려워 하자, 소아과 은비 간호사, 오윤(모두 지어낸 인물)과 주인공이 그림으로 된 문진표와 약 먹는 법 카드를 만들고 오윤이 다른 이주 가정의 통역 짝이 되는 시내 이야기 다섯 장.
   - 버스로 도안, 관저(doan-gwanjeo)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 대기실, 2장 그림 카드, 3장 시럽 한 컵, 4장 밤 열한 시, 5장 통역 짝. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 picture_chart(그림 문진표, 버프).
   이벤트 kidClinic {step, good, done, warm}
   API: KRPG.kidClinic = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.kidclinic.v1"  끄기 ?kidclinic=0, 시험 ?kidclinicany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]kidclinic=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.kidclinic.v1", ANY = /[?&]kidclinicany=1\b/.test(location.search), PLACE = "doan-gwanjeo";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["월요일 아침, 관저동 소아과 대기실. 아이들 울음소리, 꽉 찬 의자. 오윤이 열 나는 바투를 안고 접수대 앞에 서 있다. 손에 든 문진표 칸은 비어 있다. \"이거, 어떻게 써요?\" 은비 간호사가 다음 환자를 부르다 멈춘다.", "Monday morning, the waiting room of a pediatric clinic in Gwanjeo-dong. Crying kids, every chair taken. Oyun stands at reception holding feverish Batu. The intake form in their hand is blank. \"This, how do I write?\" Nurse Eunbi, about to call the next patient, pauses."],
      [[["오윤 옆에 앉아 휴대폰 번역기로 한 칸씩 같이 읽고, 오윤이 직접 답을 쓰게 돕는다", "Sit beside Oyun and read each box together on a phone translator, helping them write the answers themself"], 1, ["'열은 언제부터?' 오윤이 손가락 두 개를 편다. '이틀.' '먹은 약?' 가방에서 몽골 글씨가 적힌 약통을 꺼낸다. 사진을 찍어 둔다. 문진표가 한 칸씩 채워진다. 오윤이 숨을 내쉰다. \"처음으로 다 썼어요.\"", "\"When did the fever start?\" Oyun holds up two fingers: \"Two days.\" \"Medicine taken?\" From the bag comes a bottle labeled in Mongolian. You photograph it. The form fills box by box. Oyun exhales. \"First time I filled it all.\""]],
       [["은비 간호사께 진료실에서 오윤이 할 말을 미리 같이 정리해도 되는지 여쭤본다", "Ask Nurse Eunbi if you can help Oyun prepare what to say in the exam room"], 1, ["은비 간호사가 고개를 끄덕인다. \"세 가지만 적어 오세요. 열, 기침, 먹는 것.\" 오윤이 휴대폰 메모에 세 줄을 한국어로 옮겨 적는다. 진료실에서 의사가 메모를 보고 바로 묻는다. \"밥은 언제부터 안 먹었어요?\" 오윤이 대답한다. \"어제부터요.\"", "Nurse Eunbi nods. \"Write down just three things: fever, cough, eating.\" Oyun copies three lines into a phone note in Korean. In the exam room, the doctor reads it and asks right away, \"Since when has Batu not been eating?\" Oyun answers, \"Since yesterday.\""]],
       [["바쁜 시간이니 칸은 비워 두고 의사에게 직접 말하라고 한다", "Say it's busy, so leave the boxes blank and just tell the doctor"], 0, ["진료실에서 오윤이 말을 고르다 멈춘다. 의사가 빠르게 묻는다. 오윤이 고개만 끄덕인다. 처방전을 받아 나오며 오윤이 작게 말한다. \"뭐라고 했는지 반은 몰라요.\"", "In the exam room Oyun searches for words and stops. The doctor asks quickly. Oyun just nods. Walking out with the prescription, Oyun says quietly, \"I didn't understand half of it.\""]]]],
    [["점심시간, 은비 간호사가 문진표를 펼쳐 보인다. \"오윤 씨 같은 가족이 일주일에 다섯은 와요. 베트남, 몽골, 우즈베키스탄. 매번 번역기로 하다 보면 줄이 길어져요.\"", "At lunch, Nurse Eunbi spreads out an intake form. \"About five families like Oyun's come each week: Vietnam, Mongolia, Uzbekistan. Using a translator every time makes the line grow.\""],
      [[["문진표 칸마다 그림을 붙이자고 한다. 체온계, 기침하는 얼굴, 숟가락, 화장실", "Suggest adding a picture to each box: a thermometer, a coughing face, a spoon, a toilet"], 1, ["은비 간호사가 펜으로 체온계를 그린다. 오윤이 옆에서 기침하는 아이 얼굴을 그린다. 화장실 그림 옆엔 '몇 번?' 칸. 완성된 한 장을 본 원장이 말한다. \"한국 부모님들도 이게 더 편하겠네.\"", "Nurse Eunbi draws a thermometer. Beside them, Oyun draws a coughing child. Next to the toilet picture: a \"How many times?\" box. Looking at the finished sheet, the clinic director says, \"Korean parents would find this easier too.\""]],
       [["오윤에게 몽골어로 칸 이름을 옆에 적어 달라고 부탁하고, 다른 말은 아는 가족에게 받아 보자고 한다", "Ask Oyun to write the box labels in Mongolian alongside, and gather other languages from families who know them"], 1, ["오윤이 키릴 글자로 또박또박 적는다. 그 주에 진료 온 베트남 가정이 베트남어 칸을 채우고, 우즈베키스탄 가정이 또 한 줄을 채운다. 문진표 한 장에 네 가지 말. 은비 간호사가 복사기 앞에서 웃는다. \"이건 우리 병원 보물이에요.\"", "Oyun writes carefully in Cyrillic. That week a Vietnamese family fills the Vietnamese line, and an Uzbek family adds another. Four languages on one form. Nurse Eunbi laughs at the copier. \"This is our clinic's treasure.\""]],
       [["바쁜 병원에서 그런 걸 따로 만들기는 어렵다고 한다", "Say a busy clinic can't make something like that separately"], 0, ["은비 간호사가 문진표를 다시 접는다. 다음 주 대기실에서도 같은 장면. 번역기 화면을 들고 선 부모 뒤로 줄이 길어진다.", "Nurse Eunbi folds the form back up. Next week, the same scene in the waiting room: a parent holding up a translator screen, the line growing behind."]]]],
    [["약국. 바투 약은 해열 시럽과 가루약. 약사가 빠르게 설명한다. \"하루 세 번, 오 밀리. 열 나면 이건 따로.\" 오윤이 집에 와서 숟가락을 든다. 오 밀리가 숟가락 몇 개인지 모른다.", "The pharmacy. Batu's medicine: fever syrup and a powder. The pharmacist explains fast: \"Three times a day, five milliliters. This one separately for fever.\" At home, Oyun picks up a spoon, not knowing how many spoons five milliliters is."],
      [[["약에 딸려 온 계량컵 오 밀리 눈금에 매직으로 동그라미를 치고, 아침 점심 저녁 그림 칸을 붙인다", "Circle the 5 ml mark on the included measuring cup with marker, and tape on picture boxes for morning, noon, and evening"], 1, ["계량컵에 빨간 동그라미 하나. 냉장고에 해, 구름, 달 그림 칸. 먹을 때마다 칸에 바투가 스티커를 붙인다. 바투가 달 칸에 스티커를 붙이며 말한다. \"다 먹었어!\" 오윤이 웃는다. 열이 내려간다.", "One red circle on the measuring cup. On the fridge: sun, cloud, and moon boxes. Each dose, Batu sticks a sticker in a box. Sticking one in the moon box, Batu says, \"All done!\" Oyun smiles. The fever drops."]],
       ["friend", 1, ["친구가 학교 의료 봉사 동아리 선배를 데려온다. 선배가 약 봉투마다 그림 카드를 만든다. 해열제는 체온계 그림, 기침약은 기침 얼굴. '열 나면만'이라는 말 옆엔 38이라는 숫자. 오윤이 카드를 사진 찍어 몽골 가족 단체 대화방에 올린다. \"이거 다들 필요해요.\"", "Your friend brings a senior from the campus medical volunteer club. The senior makes picture cards for each medicine packet: a thermometer for the fever reducer, a coughing face for cough medicine, and next to \"only if feverish,\" the number 38. Oyun photographs the cards and posts them in a Mongolian families' group chat. \"Everyone needs these.\""]],
       [["대충 밥숟가락 하나면 될 거라고 한다", "Say one tablespoon is probably about right"], 0, ["밥숟가락 하나는 오 밀리보다 훨씬 많다. 이틀 뒤 바투가 축 처진다. 다시 소아과. 은비 간호사가 계량컵을 꺼내 보여 준다. \"꼭 이걸로요.\" 오윤이 고개를 숙인다.", "A tablespoon is much more than five milliliters. Two days later Batu is listless. Back to the clinic. Nurse Eunbi takes out the measuring cup. \"Always use this.\" Oyun lowers their head."]]]],
    [["금요일 밤 열한 시. 바투가 다시 열이 오른다. 삼십구 도. 소아과는 문을 닫았다. 오윤이 떨리는 목소리로 전화한다. \"어디 가야 해요? 큰 병원 응급실이요?\"", "Friday, eleven p.m. Batu's fever is back up: 39 degrees. The clinic is closed. Oyun calls, voice shaking. \"Where do I go? A big hospital emergency room?\""],
      [[["숨쉬기와 의식을 먼저 같이 확인하고, 괜찮으면 대전의 밤에 여는 어린이 병원을 찾아 함께 간다", "First check breathing and alertness together; if those are okay, find a children's clinic in Daejeon that's open at night and go together"], 1, ["바투가 칭얼거리지만 숨은 고르고 눈을 맞춘다. 지도 앱에서 밤 진료하는 어린이 병원을 찾는다. 택시로 십오 분. 당직 의사가 그림 문진표를 보고 놀란다. \"이거 관저 소아과 거죠? 우리도 쓰고 싶네.\" 해열제를 받아 새벽 한 시에 돌아온다.", "Batu is fussy but breathing evenly and making eye contact. A maps app shows a children's clinic open at night, fifteen minutes by taxi. The doctor on duty sees the picture form and is surprised. \"This is from the Gwanjeo clinic, right? We'd like to use it too.\" You come home at 1 a.m. with fever medicine."]],
       [["오윤에게 그림 카드의 '숨쉬기 힘들면, 깨워도 안 깨면 119'를 짚어 보이고, 지금 상태를 카드로 하나씩 같이 본다", "Point Oyun to the card line \"If breathing is hard or the child won't wake, call 119,\" and check the current state card by card together"], 1, ["오윤이 카드를 한 장씩 넘긴다. 숨쉬기 괜찮음. 깨면 눈 맞춤. 물 마심. 오윤 손이 조금씩 덜 떨린다. \"119는 아니네요.\" 해열제 칸 동그라미를 확인하고 먹인다. 한 시간 뒤 열이 삼십팔 도로 내려간다. 내일 아침 소아과 첫 번째 줄에 선다.", "Oyun flips through the cards one by one. Breathing okay. Eye contact when awake. Drinking water. Oyun's hands shake a little less. \"Not 119, then.\" They check the circled dose and give the fever reducer. An hour later it's down to 38. Tomorrow morning, first in line at the clinic."]],
       [["밤에 갈 데가 없으니 아침까지 기다려 보자고 한다", "Say there's nowhere to go at night, so wait until morning"], 0, ["오윤이 밤새 바투 이마를 짚는다. 새벽 네 시, 바투가 축 늘어진다. 그제야 119를 부른다. 바투는 응급실에서 수액을 맞는다. 오윤이 대기실 의자에서 운다.", "Oyun keeps a hand on Batu's forehead all night. At 4 a.m., Batu goes limp. Only then is 119 called. Batu gets an IV in the ER. Oyun cries in a waiting-room chair."]]]],
    [["한 달 뒤, 관저동 소아과 대기실. 오윤이 바투 예방접종을 하러 왔다. 옆자리에 낯선 엄마가 우는 아기를 안고 번역기 화면만 보고 있다. 화면엔 키릴 글자. 오윤이 그 화면을 본다.", "A month later, the Gwanjeo clinic waiting room. Oyun is here for Batu's vaccination. In the next seat, an unfamiliar mom holds a crying baby, staring only at a translator screen. Cyrillic on the screen. Oyun looks at it."],
      [[["오윤에게 그 엄마에게 말을 걸어 그림 문진표를 같이 써 주는 '통역 짝'이 되어 보자고 한다", "Encourage Oyun to speak to that mom and fill out the picture form together, becoming an \"interpreter buddy\""], 1, ["오윤이 몽골어로 말을 건다. 낯선 엄마 얼굴이 풀린다. 둘이 머리를 맞대고 그림 칸을 채운다. 은비 간호사가 그 모습을 보다 오윤에게 묻는다. \"목요일 오전마다 와 줄 수 있어요? 통역 짝으로.\" 오윤이 바투를 안고 고개를 끄덕인다.", "Oyun speaks to them in Mongolian. The stranger's face relaxes. Heads together, the two fill in the picture boxes. Watching, Nurse Eunbi asks Oyun, \"Could you come Thursday mornings? As an interpreter buddy.\" Holding Batu, Oyun nods."]],
       [["은비 간호사와 그림 문진표를 구 보건소에 보내 다른 소아과도 쓸 수 있게 하자고 한다", "Suggest that Nurse Eunbi send the picture form to the district health center so other pediatric clinics can use it"], 1, ["보건소 담당자가 답장한다. '네 가지 말 그대로 인쇄해서 구 안 소아과 열네 곳에 보내겠습니다.' 오윤이 몽골 가족 대화방에 그 답장을 올린다. 하트가 줄줄이 달린다. 바투가 엄마 휴대폰을 보며 묻는다. \"이거 엄마가 그린 거야?\"", "The health center officer replies: \"We'll print it in all four languages and send it to the district's fourteen pediatric clinics.\" Oyun posts the reply in the Mongolian families' chat. Hearts pour in. Batu looks at mom's phone and asks, \"Did you draw this?\""]],
       [["낯선 사람 일에 끼어들지 말자고 한다", "Say don't get involved in a stranger's business"], 0, ["오윤이 시선을 돌린다. 낯선 엄마가 접수대 앞에서 번역기 화면을 들고 선다. 뒤로 줄이 길어진다. 오윤이 바투를 꼭 안는다. 한 달 전 자기 모습이다.", "Oyun looks away. The stranger stands at reception holding up the translator screen. The line grows behind them. Oyun hugs Batu tight. It's them a month ago."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.picture_chart) K.bag.ITEMS.picture_chart = { ic: "🩺", n: ["그림 문진표", "A picture intake form"], price: 0, buff: 10, d: ["관저동 소아과의 네 가지 말 그림 문진표 한 장. 체온계, 기침 얼굴, 숟가락. 들고 있으면 10분 동안 XP +10%.", "One copy of the Gwanjeo pediatric clinic's four-language picture intake form: thermometer, coughing face, spoon. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("kid:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("kidclinic:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🩺 관저동 소아과 대기실, 오윤이 열 나는 바투를 안고 빈 문진표를 들고 서 있다.", "🩺 In the Gwanjeo-dong pediatric waiting room, Oyun holds feverish Batu and a blank intake form."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "kidclinic"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("picture_chart", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("그림 문진표", "The Picture Intake Form"));
      if (good) K.life?.add?.("social", 8);
      K.emit("kidClinic", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🩺", color: "#bae6fd", t: L("그림 문진표", "The Picture Intake Form"), m: L(`${S.step + 1}/${N}장, 관저동 소아과 대기실`, `Chapter ${S.step + 1}/${N}, A pediatric clinic waiting room in Gwanjeo-dong`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "kidclinic"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🩺 그림 문진표", "🩺 The Picture Intake Form"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("관저동 소아과 접수대에 네 가지 말 그림 문진표가 꽂혀 있다. 목요일 오전엔 통역 짝 자리.", "The four-language picture intake form sits at the Gwanjeo-dong clinic's reception. Thursday mornings, an interpreter buddy's seat."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 도안, 관저에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Doan or Gwanjeo and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orki:" + S.step + a) - mix("orki:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "kidclinic-done";
            p.append(el("p", null, res.gift ? L("오윤이 그림 문진표 한 장을 건넨다. \"학교 친구 중에 필요한 사람 있으면 줘요. 몽골어 줄은 제 글씨예요.\"", "Oyun hands you a picture intake form. \"Give it to any classmate who needs it. The Mongolian line is my handwriting.\"") : L("은비 간호사가 계량컵을 들어 보인다. \"오 밀리는 빨간 동그라미까지! 잊지 마요.\"", "Nurse Eunbi holds up a measuring cup. \"Five milliliters is up to the red circle! Don't forget.\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.kidClinic = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
