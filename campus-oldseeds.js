/* campus-oldseeds.js: 🫘 서른 해 묵은 씨앗. 신성동 연구단지 아파트에 사는 은퇴 연구원 할아버지(지어낸 인물)가 냉장고에 서른 해 둔 토종 씨앗을 이사 전에 싹 틔우려는 시내 이야기 다섯 장.
   - 버스로 연구단지 동네(doryong-sinseong)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 화분 줄, 2장 싹 틔우기 조건, 3장 자라는 기록(친구 부탁), 4장 태풍 밤, 5장 꽃과 씨앗 나눔.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 old_seeds(토종 씨앗 봉투, 버프).
   이벤트 oldSeeds {step, good, done, warm}
   API: KRPG.oldSeeds = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.oldseeds.v1"  끄기 ?oldseeds=0, 시험 ?oldseedsany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]oldseeds=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.oldseeds.v1", ANY = /[?&]oldseedsany=1\b/.test(location.search), PLACE = "doryong-sinseong";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["신성동 아파트 화단 앞. 흰머리 할아버지가 요구르트 병 화분 스무 개를 줄 세우고 하나씩 들여다본다. 병마다 날짜와 숫자가 적혀 있다. \"서른 해 묵은 씨앗이야. 다음 달 자식네로 이사 가기 전에 싹을 봐야 하는데.\"", "By a Sinseong-dong apartment flowerbed, a white-haired grandpa lines up twenty yogurt-bottle pots and peers at each one. Every bottle has a date and a number. \"Thirty-year-old seeds. I need to see them sprout before I move in with my kid's family next month.\""],
      [[["어떤 씨앗인지 여쭌다", "Ask what kind of seeds they are"], 1, ["\"이 동네가 연구단지 되기 전, 논둑에 피던 토종 들꽃이야. 연구소 다닐 때 받아서 냉장고에 넣어 뒀지. 그 들판은 이제 없고.\"", "\"A native wildflower that grew on the paddy dikes before this became a research town. I collected them back at the institute and kept them in the fridge. The fields are gone now.\""]],
       [["화분 번호 붙인 법을 묻는다", "Ask about the numbering on the pots"], 1, ["\"조건마다 번호야. 물, 온도, 빛. 연구원 버릇은 은퇴해도 안 없어져.\" 할아버지가 수첩을 흔든다.", "\"Each number is a condition. Water, temperature, light. A researcher's habits don't retire.\" Grandpa waves a notebook."]],
       [["화분이 귀엽다고만 하고 간다", "Say the pots are cute and move on"], 0, ["뒤에서 할아버지가 혼잣말을 한다. \"귀엽긴. 서른 해짜리 실험인데.\"", "Behind you Grandpa mutters, \"Cute. It's a thirty-year experiment.\""]]]],
    [["스무 병 가운데 아직 하나도 싹이 안 났다. 할아버지가 수첩을 넘긴다. \"씨껍질이 너무 딱딱해진 것 같아. 어떻게 해 볼까?\"", "Not one of the twenty has sprouted. Grandpa flips through the notebook. \"I think the seed coats have gone too hard. What should we try?\""],
      [[["사포로 껍질을 살짝 긁어 물에 불린다", "Nick the coats lightly with sandpaper, then soak them"], 1, ["사흘 뒤 7번 병에서 하얀 뿌리가 삐죽 나온다. 할아버지가 돋보기를 떨어뜨릴 뻔한다. \"살아 있었어!\"", "Three days later a white root peeks out of bottle 7. Grandpa nearly drops their magnifier. \"Alive!\""]],
       [["뜨거운 물에 잠깐 담가 본다", "Dip them briefly in hot water"], 1, ["반은 익어 버리고 반은 부푼다. 할아버지가 둘 다 꼼꼼히 적는다. \"실패도 자료야.\" 이틀 뒤 부푼 쪽에서 싹이 하나.", "Half cook, half swell. Grandpa records both carefully. \"Failure is data too.\" Two days later, one sprout from the swollen batch."]],
       [["비료를 듬뿍 준다", "Pour on plenty of fertilizer"], 0, ["흙 위에 하얀 곰팡이가 핀다. 할아버지가 고개를 젓는다. \"씨앗은 배고픈 게 아니라 잠든 거야.\"", "White mold blooms on the soil. Grandpa shakes their head. \"Seeds aren't hungry, they're asleep.\""]]]],
    [["싹 셋이 자란다. 할아버지가 말한다. \"자식네 가면 못 보는데, 누가 날마다 키를 재서 보내 주면 좋겠어.\"", "Three sprouts are growing. Grandpa says, \"I won't see them after I move. If only someone could measure them every day and send it to me.\""],
      [[["단지 아이들에게 키 재기 당번을 부탁한다", "Ask the complex kids to take turns measuring"], 1, ["아이들이 자를 들고 줄을 선다. 당번표에 이름이 빼곡하다. 할아버지가 수첩 한 권씩 나눠 준다.", "Kids line up with rulers. The duty chart fills with names. Grandpa hands each one a notebook."]],
       ["friend", 1, ["친구가 낡은 휴대폰으로 하루 한 장 찍히는 사진기를 만들어 화분 앞에 세운다. 할아버지가 자식네서도 날마다 싹을 볼 수 있다며 박수를 친다.", "Your friend turns an old phone into a camera that shoots one photo a day and sets it by the pots. Grandpa claps: now Grandpa can watch them grow from the new place."]],
       [["사진은 가끔 보내 드리겠다고만 한다", "Just promise to send a photo now and then"], 0, ["할아버지가 고맙다며 웃지만 수첩을 덮는 손이 느리다.", "Grandpa smiles their thanks, but their hand is slow to close the notebook."]]]],
    [["태풍 예보가 뜬 밤. 바람이 화단을 할퀸다. 싹 셋이 꺾일 것 같다.", "A typhoon warning night. Wind claws at the flowerbed. The three sprouts look ready to snap."],
      [[["화분을 경비실 안으로 옮긴다", "Move the pots into the security office"], 1, ["경비원님이 책상을 비워 준다. \"서른 해 기다린 애들이면 하룻밤은 여기서 재워야지.\"", "The guard clears the desk. \"If they waited thirty years, they can sleep here one night.\""]],
       [["페트병을 잘라 씌우고 나무젓가락 지지대를 세운다", "Cover them with cut plastic bottles and stake them with chopsticks"], 1, ["밤새 바람이 분다. 아침에 보니 병 셋 아래 싹이 꼿꼿하다. 할아버지가 지지대 방법을 수첩에 적는다.", "Wind all night. In the morning, three sprouts stand straight under the bottles. Grandpa writes the staking method in their notebook."]],
       [["태풍이니 어쩔 수 없다며 들어간다", "Figure there's nothing to do in a typhoon and go inside"], 0, ["아침에 싹 하나가 꺾여 있다. 할아버지가 꺾인 잎을 수첩 사이에 끼운다.", "In the morning one sprout is snapped. Grandpa presses its leaf between notebook pages."]]]],
    [["이사 전날 아침. 7번 병에서 작은 보라색 꽃이 핀다. 할아버지가 한참 말없이 앉아 있다. \"서른 해 만이야. 이 동네에 다시 폈어.\"", "Morning before the move. A tiny purple flower opens in bottle 7. Grandpa sits silently for a long time. \"Thirty years. It bloomed in this neighborhood again.\""],
      [[["씨앗을 받아 동네 텃밭에 나누자고 한다", "Suggest saving the seeds to share with the community garden"], 1, ["꽃이 지고 씨앗 한 줌이 맺힌다. 할아버지가 반은 텃밭에, 반은 봉투에 담아 건넨다. \"학생 몫. 냉장고 말고 흙에 넣어.\"", "The flower fades into a handful of seeds. Grandpa gives half to the garden and puts half in an envelope for you. \"Yours. Put them in soil, not a fridge.\""]],
       [["꽃 앞에서 할아버지 사진을 찍어 드린다", "Take their photo beside the flower"], 1, ["사진 속 할아버지는 꽃보다 더 활짝 웃는다. \"자식한테 이거 먼저 보여 줘야지.\"", "In the photo Grandpa's beaming wider than the flower. \"I'll show my kid this first.\""]],
       [["꽃 이름만 물어보고 간다", "Just ask the flower's name and go"], 0, ["\"이름은 몰라. 우린 그냥 논둑꽃이라 불렀어.\" 할아버지가 웃는다.", "\"Don't know its name. We just called it the dike flower.\" Grandpa laughs."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.old_seeds) K.bag.ITEMS.old_seeds = { ic: "🫘", n: ["토종 씨앗 봉투", "Heirloom seed envelope"], price: 0, buff: 10, d: ["신성동 은퇴 연구원 할아버지가 준 들꽃 씨앗. 들고 있으면 10분 동안 XP +10%.", "Wildflower seeds from the retired Sinseong-dong researcher. Hold them for +10% XP for 10 minutes."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("oldseeds1:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("oldseeds2:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🫘 신성동 아파트 화단 앞에 요구르트 병 화분이 줄지어 있다.", "🫘 Yogurt-bottle pots line a Sinseong-dong apartment flowerbed."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "oldseeds"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("old_seeds", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("서른 해 묵은 씨앗", "The thirty-year seeds"));
      if (good) K.life?.add?.("social", 8);
      K.emit("oldseeds", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🫘", color: "#8e6cc2", t: L("서른 해 묵은 씨앗", "The thirty-year seeds"), m: L(`${S.step + 1}/${N}장, 신성동`, `Chapter ${S.step + 1}/${N}, Sinseong-dong`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "oldseeds"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, "🫘 " + L("서른 해 묵은 씨앗", "The thirty-year seeds"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("신성동 텃밭 한쪽에 보라색 논둑꽃이 피어 있다.", "Purple dike flowers bloom in a corner of the Sinseong-dong garden."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 연구단지 동네에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to the research town and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("oldseeds3:" + S.step + a) - mix("oldseeds3:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "oldseeds-done";
            p.append(el("p", null, res.gift ? L("씨앗 봉투를 가방에 넣었다. 봉투에 '흙에 넣을 것'이라 적혀 있다.", "You tuck the seed envelope into your bag. It says 'Plant in soil' on the front.") : L("단지 아이들이 자를 들고 화분 앞에 줄을 선다.", "Kids from the complex line up by the pots with rulers.")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.oldSeeds = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
