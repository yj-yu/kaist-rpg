/* campus-terminalpiano.js: 🎼 대합실 피아노. 복합터미널 대합실 구석 기증 피아노의 죽은 건반을, 은퇴한 조율사 변 할아버지(지어낸 인물)와 되살리는 시내 이야기 다섯 장.
   - 버스로 용전, 가양(yongjeon-gayang)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 안 눌리는 건반, 2장 조율사 찾기, 3장 펠트와 해머, 4장 칠 수 있는 시간, 5장 막차 전 연주. 4장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 tuning_pin(할아버지가 준 오래된 조율 핀, 버프).
   이벤트 terminalPiano {step, good, done, warm}
   API: KRPG.terminalPiano = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.terminalpiano.v1"  끄기 ?terminalpiano=0, 시험 ?terminalpianoany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]terminalpiano=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.terminalpiano.v1", ANY = /[?&]terminalpianoany=1\b/.test(location.search), PLACE = "yongjeon-gayang";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["복합터미널 대합실 구석. \"누구나 쳐 주세요\" 팻말이 붙은 낡은 피아노 앞에서 아이가 동요를 치다 멈춘다. 몇몇 건반이 눌러도 소리가 안 난다. 대기 의자에 앉은 할아버지가 그쪽을 오래 본다.", "A corner of the bus terminal waiting hall. A kid playing a nursery tune on an old piano marked \"Anyone may play\" stops short. Several keys make no sound. A grandpa on a waiting bench watches for a long time."],
      [[["할아버지에게 \"피아노 아세요?\" 하고 묻는다", "Ask the grandpa, \"Do you know pianos?\""], 1, ["\"마흔 해 조율했지.\" 변 할아버지가 건반을 하나 눌러 본다. \"해머 펠트가 다 닳았어. 고칠 수는 있는데 공구가 없어.\"", "\"Tuned them for forty years.\" Grandpa Byun presses a key. \"The hammer felt is worn through. It can be fixed, but I've no tools.\""]],
       [["아이에게 안 나는 건반을 피해서 치는 법을 같이 찾아 준다", "Help the kid find a way to play around the dead keys"], 1, ["한 옥타브 올려 치니 노래가 끝까지 이어진다. 아이가 웃자 할아버지가 다가온다. \"그래도 고쳐야지.\"", "An octave up, the song makes it to the end. The kid grins, and the grandpa comes over. \"Still, it ought to be fixed.\""]],
       [["버스 시간이 다 돼서 지나간다", "Your bus is due, walk past"], 0, ["뒤에서 끊긴 동요가 다시 시작됐다 또 끊긴다.", "Behind you the tune starts again and breaks off again."]]]],
    [["할아버지: \"공구는 예전 가게 창고에 있을 텐데. 가게 접은 지가 오래라 열쇠를 어디 뒀는지.\"", "The grandpa: \"My tools should be in the old shop's storeroom. I closed it years ago, and I'm not sure where the key went.\""],
      [[["할아버지 따라 옛 악기점 골목에 가서 같이 창고를 찾는다", "Go with them to the old instrument shop alley and look for the storeroom together"], 1, ["녹슨 자물쇠 옆 화분 밑에서 열쇠가 나온다. 공구 가방을 열자 할아버지 눈이 반짝인다. \"다 그대로네.\"", "The key turns up under a flowerpot beside a rusty lock. When Grandpa Byun opens the tool bag, their eyes light up. \"All still here.\""]],
       [["터미널 관리실에 피아노 수리를 해도 되는지 먼저 물어본다", "Ask the terminal office first whether repairs are allowed"], 1, ["관리실 직원이 반긴다. \"기증받고 아무도 손을 안 대서 걱정이었어요. 밤 열한 시 뒤에 하세요.\"", "The office worker brightens. \"No one has touched it since it was donated. We were worried. Do it after 11 p.m.\""]],
       [["새 피아노를 기증받자고 한다", "Suggest getting a new piano donated"], 0, ["\"이 피아노 기증한 사람한테는 이게 하나뿐이었을 거야.\" 할아버지가 피아노 옆판을 쓸어 본다.", "\"Whoever gave this one probably had only the one.\" Grandpa Byun runs a hand along its side."]]]],
    [["밤 열한 시 대합실. 피아노 앞판을 떼니 해머 줄이 드러난다. 할아버지: \"닳은 펠트를 갈아야 하는데, 손이 떨려서 바늘이 안 들어가.\"", "The waiting hall at 11 p.m. With the front panel off, the row of hammers shows. The grandpa: \"The worn felt needs replacing, but my hands shake too much for the needle.\""],
      [[["할아버지가 말하는 대로 해머마다 펠트를 붙이고 높이를 맞춘다", "Glue felt to each hammer as Grandpa Byun directs and match the heights"], 1, ["\"자를 대 봐. 털 한 올 차이야.\" 열두 개를 갈자 건반이 하나하나 살아난다. 할아버지가 도부터 시까지 쳐 본다.", "\"Use the ruler. A hair's difference matters.\" After twelve hammers, the keys come back one by one. Grandpa Byun plays a scale."]],
       [["떨어진 스프링과 부품을 한 칸씩 사진 찍어 순서를 남긴다", "Photograph each spring and part before removing it to keep the order"], 1, ["다시 끼울 때 사진이 지도가 된다. 할아버지: \"나도 젊을 땐 이렇게 할걸. 늘 하나씩 남았거든.\"", "The photos become a map when reassembling. Grandpa Byun laughs. \"Wish I'd done that when I was young. There was always a part left over.\""]],
       [["대충 본드로 붙여 빨리 끝낸다", "Slap on glue to finish fast"], 0, ["굳은 본드에 해머가 들러붙어 소리가 둔하다. 할아버지가 한숨을 쉬고 칼로 긁어낸다.", "The hardened glue makes the hammer stick and thud. Grandpa Byun sighs and scrapes it off with a knife."]]]],
    [["피아노가 살아나자 새 걱정이 생긴다. 관리실: \"새벽에 치면 대기실에서 자는 분들이 깨요. 시간을 정해야 할 것 같아요.\"", "With the piano revived comes a new worry. The office: \"If people play at dawn, it wakes those sleeping in the waiting room. We need set hours.\""],
      [[["첫차 뒤부터 막차 전까지만 치도록 시간표를 붙이자고 한다", "Suggest posting hours: from the first bus until the last one"], 1, ["\"첫차 6시, 막차 23시\"라고 적힌 팻말이 피아노 위에 선다. 할아버지가 그 밑에 작게 덧붙인다. \"조율은 매달 첫 월요일.\"", "A sign goes up: \"First bus 6:00, last bus 23:00.\" Beneath it, the grandpa adds in small letters: \"Tuning: first Monday each month.\""]],
       ["friend", 1, ["친구가 피아노 뚜껑 안쪽에 부드러운 천을 덧대 소리를 반쯤 줄이는 약음 장치를 만든다. 할아버지가 쳐 보고 고개를 끄덕인다. \"밤엔 이거면 되겠다.\"", "Your friend lines the inside of the lid with soft cloth to halve the volume. The grandpa plays a few bars and nods. \"That'll do for nights.\""]],
       [["시끄러우면 다른 데 가서 자면 된다고 한다", "Say anyone bothered can sleep elsewhere"], 0, ["관리실 직원 표정이 굳는다. \"막차 놓친 분들이 갈 데가 있으면 여기 안 계시죠.\"", "The office worker's face hardens. \"If people who missed the last bus had somewhere to go, they wouldn't be here.\""]]]],
    [["막차 출발 십 분 전. 할아버지가 피아노 앞에 앉는다. 손이 떨리지만 첫 음이 대합실에 울린다. 캐리어를 끌던 사람들이 걸음을 멈춘다.", "Ten minutes before the last bus. The grandpa sits at the piano. Their hands tremble, but the first note rings through the hall. People pulling suitcases stop."],
      [[["옆에 서서 악보 대신 건반 위치를 짚어 드린다", "Stand beside them and point out the keys in place of sheet music"], 1, ["할아버지가 네 손가락을 따라 끝까지 친다. 막차 안내 방송이 마지막 음 위에 겹친다. 박수가 대합실을 채운다.", "Following your finger, Grandpa Byun plays to the end. The last-bus announcement overlaps the final note. Applause fills the hall."]],
       [["처음 만난 그 아이를 불러 같이 치게 한다", "Call over the kid from the first day to play together"], 1, ["아이가 높은 쪽, 할아버지가 낮은 쪽. 동요가 끝까지 끊기지 않는다. 버스 기사님이 문 앞에서 기다려 준다.", "The kid takes the high keys, the grandpa the low ones. The tune never breaks. The bus driver waits at the door for them to finish."]],
       [["막차를 타러 먼저 간다", "Head off to catch the last bus"], 0, ["버스 창 너머로 피아노 소리가 희미하게 들린다.", "Through the bus window the piano sounds faint."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.tuning_pin) K.bag.ITEMS.tuning_pin = { ic: "🎼", n: ["오래된 조율 핀", "An old tuning pin"], price: 0, buff: 10, d: ["변 할아버지가 공구 가방에서 꺼내 준 반들반들한 조율 핀. 들고 있으면 10분 동안 XP +10%.", "A polished tuning pin Grandpa Byun took from their tool bag for you. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("ter:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("terminalpiano:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🎼 복합터미널 대합실 구석 피아노에서 끊긴 동요가 들린다.", "🎼 A broken-off nursery tune drifts from the piano in the terminal waiting hall."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "terminalpiano"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("tuning_pin", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("대합실 피아노", "The waiting hall piano"));
      if (good) K.life?.add?.("social", 8);
      K.emit("terminalPiano", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🎼", color: "#a8a29e", t: L("대합실 피아노", "The waiting hall piano"), m: L(`${S.step + 1}/${N}장, 복합터미널`, `Chapter ${S.step + 1}/${N}, Bus terminal`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "terminalpiano"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🎼 대합실 피아노", "🎼 The waiting hall piano"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("복합터미널 대합실 피아노 위 팻말에 \"조율: 매달 첫 월요일, 변\"이라고 적혀 있다. 오늘도 누군가 치고 있다.", "The sign on the terminal piano reads, \"Tuning: first Monday each month, Byun.\" Someone is playing it today too."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 용전, 가양에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Yongjeon and Gayang and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orte:" + S.step + a) - mix("orte:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "terminalpiano-done";
            p.append(el("p", null, res.gift ? L("박수가 잦아들자 할아버지가 공구 가방에서 반들반들한 조율 핀 하나를 꺼낸다. \"내 첫 핀이야. 이제 학생이 가져.\"", "As the applause fades, the grandpa takes a polished tuning pin from a tool bag. \"My very first pin. It's yours now.\"") : L("할아버지가 뚜껑을 덮고 손을 흔든다. 막차 불빛이 대합실 유리에 비친다.", "Grandpa Byun closes the lid and waves. The last bus's lights reflect in the hall's glass.")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.terminalPiano = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
