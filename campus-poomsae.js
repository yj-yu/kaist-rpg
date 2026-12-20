/* campus-poomsae.js: 🥋 하람이의 첫 품새. 송촌동 상가 2층 작은 태권도장의 권 관장님과 승급 심사를 앞두고 품새 순서를 자꾸 잊는 수줍은 아이 하람(둘 다 지어낸 인물)을 돕는 시내 이야기 다섯 장.
   - 버스로 대덕 송촌(daedeok-songchon)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 도장 창가, 2장 순서 외우기, 3장 기합, 4장 심사 전날, 5장 심사 날. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 belt_tag(하람이가 준 띠 이름표, 버프).
   이벤트 poomsae {step, good, done, warm}
   API: KRPG.poomsae = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.poomsae.v1"  끄기 ?poomsae=0, 시험 ?poomsaeany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]poomsae=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.poomsae.v1", ANY = /[?&]poomsaeany=1\b/.test(location.search), PLACE = "daedeok-songchon";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["송촌동 상가 2층 태권도장. 창 너머로 아이들이 줄 맞춰 기합을 넣는다. 맨 뒷줄 한 아이만 동작이 한 박자씩 늦다. 수업이 끝나자 그 아이가 계단에 혼자 앉아 신발 끈을 오래 묶는다.", "A small taekwondo school on the second floor of a Songchon-dong shopping building. Through the window, kids shout in unison. One kid in the back row is always a beat behind. After class, that kid sits alone on the stairs, tying a shoelace for a long time."],
      [[["옆에 앉아 \"태권도 재밌어?\" 하고 묻는다", "Sit down and ask, \"Do you like taekwondo?\""], 1, ["\"다음 주에 심사인데 품새 순서를 자꾸 까먹어요.\" 하람이 운동화 끈만 본다. 위에서 관장님이 내려와 고개를 숙여 인사한다.", "\"The belt test is next week and I keep forgetting the form.\" Haram stares at the shoelace. The instructor comes down the stairs and bows to you."]],
       [["관장님에게 도장 구경을 해도 되는지 묻는다", "Ask the instructor if you can look around the school"], 1, ["권 관장님이 매트 위에 의자를 내준다. \"마침 잘 왔어요. 하람이가 사람 앞에서 하는 걸 연습해야 하거든.\"", "Instructor Kwon sets a chair on the mat. \"Good timing. Haram needs to practice in front of people.\""]],
       [["창 너머로 구경만 하다 간다", "Just watch through the window and leave"], 0, ["기합 소리가 계단 아래까지 따라온다.", "The shouts follow you down the stairs."]]]],
    [["관장님이 바닥에 테이프로 발자국을 붙여 두었다. 하람이 세 번째 동작에서 또 멈춘다. \"막기 다음이 지르기였나, 차기였나.\"", "The instructor has taped footprints on the floor. Haram freezes again at the third move. \"After the block, is it a punch or a kick?\""],
      [[["동작마다 짧은 이름을 붙여 노래처럼 외워 보자고 한다", "Suggest giving each move a short name and chanting them like a song"], 1, ["\"막고, 지르고, 돌고, 차고!\" 하람이 리듬을 타며 따라 한다. 세 번째 동작을 처음으로 안 멈추고 넘긴다.", "\"Block, punch, turn, kick!\" Haram follows the rhythm and gets past the third move without stopping for the first time."]],
       [["발자국 옆에 번호를 크게 적어 준다", "Write big numbers next to the taped footprints"], 1, ["하람이 번호를 따라 밟는다. 관장님이 \"그거 좋네\" 하며 다른 줄에도 번호를 붙인다.", "Haram steps along the numbers. The instructor says, \"Nice,\" and numbers the other lines too."]],
       [["\"그냥 될 때까지 백 번 해\" 한다", "Say, \"Just do it a hundred times until it sticks\""], 0, ["하람이 고개를 끄덕이지만 열 번째쯤에서 주저앉는다.", "Haram nods, but sinks to the floor around the tenth try."]]]],
    [["순서는 외웠는데 기합 소리가 모기만 하다. 관장님: \"심사위원은 소리도 봐요. 하람이는 사람이 많으면 목소리가 숨어.\"", "Haram knows the order now, but the shout is barely a whisper. The instructor: \"The judges listen too. When there are people around, Haram's voice hides.\""],
      [[["같이 큰 소리로 기합을 넣어 준다", "Shout the kiai together with Haram"], 1, ["둘이 \"얍!\" 하자 하람이 먼저 웃음을 터뜨린다. 세 번째엔 소리가 창문까지 울린다.", "You shout \"Hyah!\" together and Haram bursts out laughing. By the third time, the windows rattle."]],
       ["friend", 1, ["친구가 따라와 맨 앞에서 일부러 엉터리 기합을 넣는다. 하람이 웃다가 \"그거 아니에요!\" 하며 제대로 된 기합을 보여 준다.", "Your friend tags along and does a deliberately silly kiai up front. Haram laughs, then shouts, \"Not like that!\" and shows the real one."]],
       [["\"부끄러워하면 떨어져\" 한다", "Say, \"If you're shy, you'll fail\""], 0, ["하람이 입을 꾹 다문다. 관장님이 조용히 고개를 젓는다.", "Haram presses their lips shut. The instructor quietly shakes their head."]]]],
    [["심사 전날 저녁. 하람이 도장 문 앞에서 서성인다. \"내일 사람 많으면 또 까먹을 것 같아요.\"", "The evening before the test. Haram paces outside the school door. \"If there are lots of people tomorrow, I'll forget again.\""],
      [[["실수해도 다음 동작으로 넘어가면 된다고, 같이 일부러 틀려 보는 연습을 한다", "Practice making a mistake on purpose and moving on to the next move"], 1, ["하람이 일부러 동작 하나를 빼먹고, 멈추지 않고 이어 간다. \"어, 괜찮네요?\"", "Haram skips a move on purpose and keeps going without stopping. \"Huh, that was fine?\""]],
       [["도장 거울 앞에서 처음부터 끝까지 한 번만 같이 해 본다", "Run the whole form once together in front of the mirror"], 1, ["거울 속 둘이 같은 동작을 한다. 끝 동작에서 하람이 거울 속 자기를 보고 씩 웃는다.", "Two reflections move in sync. On the last move, Haram grins at the mirror."]],
       [["\"잘하겠지\" 하고 먼저 간다", "Say, \"You'll be fine,\" and leave"], 0, ["뒤에서 문이 닫힌다. 도장 불이 오래 켜져 있다.", "The door closes behind you. The school's lights stay on late."]]]],
    [["심사 날. 구민회관 강당에 아이들과 부모들이 가득하다. 하람이 이름이 불린다. 세 번째 동작에서 잠깐 멈칫한다.", "Test day. The community hall is packed with kids and parents. Haram's name is called. At the third move, a tiny hesitation."],
      [[["관중석에서 입 모양으로 \"막고, 지르고\"를 해 준다", "Mouth \"block, punch\" from the stands"], 1, ["하람이 너를 보고 다음 동작으로 넘어간다. 마지막 기합이 강당 천장까지 올라간다. 관장님이 박수를 가장 먼저 친다.", "Haram catches your eye and moves on. The final kiai rings up to the ceiling. The instructor is the first to clap."]],
       [["조용히 끝까지 지켜본다", "Watch quietly to the end"], 1, ["하람이 스스로 다음 동작을 찾아 이어 간다. 인사를 마치고 관중석을 찾아 손을 흔든다.", "Haram finds the next move alone and finishes. After the bow, Haram searches the stands and waves."]],
       [["사람이 많아 먼저 나온다", "Leave early, it's too crowded"], 0, ["강당 밖까지 기합 소리가 들린다.", "You hear the kiai from outside the hall."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.belt_tag) K.bag.ITEMS.belt_tag = { ic: "🥋", n: ["하람이의 띠 이름표", "Haram's belt tag"], price: 0, buff: 10, d: ["하람이가 새 띠로 바꾸며 떼어 준 옛 띠 이름표. \"막고, 지르고\"라고 삐뚤빼뚤 적혀 있다. 들고 있으면 10분 동안 XP +10%.", "The tag from Haram's old belt, handed over with the new one. \"Block, punch\" is scrawled on it. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("poo:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("poomsae:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🥋 송촌동 상가 2층에서 아이들 기합 소리가 들린다.", "🥋 Kids' kiai shouts ring out from a second floor in Songchon-dong."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "poomsae"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("belt_tag", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("하람이의 첫 품새", "Haram's first form"));
      if (good) K.life?.add?.("social", 8);
      K.emit("poomsae", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🥋", color: "#1d4ed8", t: L("하람이의 첫 품새", "Haram's first form"), m: L(`${S.step + 1}/${N}장, 송촌`, `Chapter ${S.step + 1}/${N}, Songchon`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "poomsae"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🥋 하람이의 첫 품새", "🥋 Haram's first form"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("송촌동 상가 앞을 지나면 2층 창가에서 새 띠를 맨 하람이 손을 흔든다. 요즘은 동생들 순서를 봐 준다고 한다.", "Passing the Songchon building, Haram waves from the window in a new belt, now helping the younger kids with their forms."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 대덕 송촌에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Songchon and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orpo:" + S.step + a) - mix("orpo:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "poomsae-done";
            p.append(el("p", null, res.gift ? L("강당을 나서는데 하람이 뛰어와 옛 띠 이름표를 내민다. \"이거 가져요. 우리 연습 쌤 거예요.\"", "As you leave the hall, Haram runs up holding out the old belt tag. \"Take this. It's yours, teacher.\"") : L("하람이 새 띠를 들어 보이며 꾸벅 인사한다. 관장님이 엄지를 세운다.", "Haram holds up the new belt and bows. The instructor gives a thumbs-up.")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.poomsae = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
