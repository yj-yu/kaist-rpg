/* campus-uniformswap.js: 👕 소매가 짧아진 교복. 겨울 사이 키가 훌쩍 커 교복 소매가 손목 위로 올라간 탄방동 중학교 일 학년 태린과, 교복 가게를 서른 해 하다 접은 은숙(모두 지어낸 인물)이 졸업생 교복을 모아 '치수 바꾸는 옷장'을 여는 시내 이야기 다섯 장.
   - 버스로 둔산, 탄방(dunsan-tanbang)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 짧은 소매, 2장 졸업식 상자, 3장 이름표 자국, 4장 둘 곳, 5장 옷장 여는 날. 2장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 name_tag(뜯어낸 명찰, 버프).
   이벤트 uniformSwap {step, good, done, warm}
   API: KRPG.uniformSwap = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.uniformswap.v1"  끄기 ?uniformswap=0, 시험 ?uniformswapany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]uniformswap=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.uniformswap.v1", ANY = /[?&]uniformswapany=1\b/.test(location.search), PLACE = "dunsan-tanbang";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["3월, 탄방동 중학교 앞 버스 정류장. 일 학년 태린이 자꾸 소매를 끌어내린다. 교복 소매가 손목뼈 위로 올라가 있다. \"입학할 때 산 건데 겨울 동안 십이 센티 컸어요. 새로 사면 한 벌에 이십만 원이 넘는대요.\" 정류장 의자에 앉은 은숙이 태린 소매를 힐끗 본다.", "March, the bus stop outside a middle school in Tanbang. Seventh grader Taerin keeps tugging at their sleeves. The uniform cuffs sit above the wrist bone. \"I got this when school started, and I grew twelve centimeters over winter. A new set costs over two hundred thousand won.\" Eunsuk, sitting on the bench, glances at Taerin's sleeves."],
      [[["태린에게 반에 그런 친구가 또 있는지 묻는다", "Ask Taerin whether other kids in class have the same problem"], 1, ["\"반에 다섯은 돼요. 바지가 깡충한 애, 단추가 안 잠기는 애.\" 태린이 웃는다. \"서로 놀리긴 하는데 다들 속으론 신경 쓰여요. 부모님한테 말하기도 그렇고.\"", "\"At least five in my class. Pants too short, buttons that won't close.\" Taerin laughs. \"We tease each other, but everyone's secretly bothered. And it's awkward to bring up with our parents.\""]],
       [["은숙에게 교복을 잘 아시는 것 같다고 말을 건넨다", "Say to Eunsuk that they seem to know a thing or two about uniforms"], 1, ["은숙이 웃는다. \"서른 해 동안 이 동네에서 교복 가게를 했어. 작년에 접었지.\" 태린 소매 끝을 만져 본다. \"이건 안단이 넉넉해서 삼 센티는 내릴 수 있겠다. 근데 십이 센티는 새 옷이 맞지.\"", "Eunsuk smiles. \"I ran a uniform shop in this neighborhood for thirty years. Closed it last year.\" They feel the end of Taerin's sleeve. \"There's enough hem here to let out three centimeters. But twelve? That needs a new one.\""]],
       [["애들은 금방 크니 조금 작게 입어도 된다고 한다", "Say kids grow fast, so wearing it a little small is fine"], 0, ["태린이 소매를 다시 끌어내린다. 버스가 오자 아무 말 없이 탄다.", "Taerin tugs the sleeve down again. When the bus comes, they get on without a word."]]]],
    [["은숙이 아이디어를 낸다. \"졸업하면 교복이 장롱에서 썩어. 그걸 모으면 돼. 근데 언제 어떻게 모으지?\"", "Eunsuk has an idea. \"Once kids graduate, their uniforms rot in a closet. We just need to collect them. But when, and how?\""],
      [[["졸업식 날 교문 앞에 '교복 두고 가세요' 상자를 놓는다", "Put a 'Leave your uniform here' box at the school gate on graduation day"], 1, ["졸업식이 끝나자 꽃다발 든 졸업생들이 상자 앞에 멈춘다. 한 명이 교복 재킷을 벗어 넣는다. \"어차피 다시 안 입어요.\" 해 질 녘까지 상자 셋이 찬다. 재킷 마흔, 바지 서른, 치마 스물.", "After the ceremony, graduates with bouquets stop at the box. One takes off their blazer and drops it in. \"Never wearing it again anyway.\" By sundown, three boxes are full: forty blazers, thirty pairs of pants, twenty skirts."]],
       ["friend", 1, ["친구가 학교 봉사 동아리를 데려온다. 대학생들이 근처 고등학교 세 곳 졸업생 단체방에 공지를 돌리고, 주말에 집집이 받으러 다닌다. \"저희도 이거 버릴 데 없었어요.\" 일주일 만에 교복이 백 벌을 넘는다.", "Your friend brings the campus volunteer club. The students post the notice to graduate group chats at three nearby high schools and go door to door on the weekend. \"We never knew where to throw ours out either.\" In a week, there are over a hundred uniforms."]],
       [["졸업생들에게 중고 앱에 팔라고 하자고 한다", "Suggest telling graduates to sell them on a secondhand app"], 0, ["몇 벌은 팔린다. 치수가 맞는 사람을 찾느라 몇 주가 걸리고, 나머지는 여전히 장롱 안이다.", "A few sell. It takes weeks to find buyers in the right sizes, and the rest stay in the closet."]]]],
    [["교복 백 벌이 은숙 거실에 쌓였다. 그런데 하나같이 가슴에 명찰 자국이 선명하다. 바느질 자국, 볼펜 낙서, 단추 떨어진 것. 은숙이 한숨을 쉰다. \"이대로 주면 누가 입던 건지 다 보여.\"", "A hundred uniforms pile up in Eunsuk's living room. Every one has a clear name-tag mark on the chest. Stitch holes, pen marks, missing buttons. Eunsuk sighs. \"Hand them out like this and everyone can tell whose it was.\""],
      [[["은숙의 옛 가게 재봉틀을 꺼내 주말마다 명찰 자국을 지우고 단추를 단다", "Haul out the sewing machine from Eunsuk's old shop and spend weekends erasing tag marks and sewing on buttons"], 1, ["은숙이 재봉틀 먼지를 털며 웃는다. \"이게 다시 돌 줄은 몰랐네.\" 명찰 자국 위에 같은 천을 덧대고, 단추를 단다. 태린이 옆에서 실을 꿴다. 서른 해 손놀림에 한 벌이 오 분이면 새 옷이 된다.", "Eunsuk dusts off the machine, smiling. \"Never thought this would run again.\" Matching fabric over the tag marks, new buttons. Taerin threads needles beside them. With thirty years of practice, each uniform looks new in five minutes."]],
       [["동네 세탁소에 단체 세탁을 부탁하고, 명찰은 새 학년 아이가 자기 이름으로 다시 달게 한다", "Ask the local dry cleaner to wash them in bulk, and let each new kid sew on their own name tag"], 1, ["세탁소 사장님이 비닐을 씌워 내준다. \"교복이면 반값만 받을게요.\" 명찰 자리엔 빈 천 조각. 태린이 말한다. \"자기 이름 달면 처음부터 자기 옷 같잖아요.\"", "The dry cleaner returns them in plastic. \"School uniforms? Half price.\" A blank patch where the name tag goes. Taerin says, \"If you sew on your own name, it feels like yours from the start.\""]],
       [["대충 빨아서 그냥 나눠 주자고 한다", "Suggest just washing them roughly and handing them out"], 0, ["첫 날, 한 아이가 받은 재킷 가슴에 선배 이름 자국이 그대로다. 친구들이 그 이름으로 부른다. 그 아이는 다음 날 재킷을 돌려준다.", "On the first day, one kid's blazer still shows an older student's name on the chest. Friends start calling them by that name. The next day, the kid returns the blazer."]]]],
    [["교복이 깨끗해졌다. 그런데 백 벌을 둘 데가 없다. 은숙 거실은 꽉 찼고, 주민센터 창고는 비가 샌다. 태린이 걱정한다. \"치수별로 걸어 둬야 찾기 쉬운데.\"", "The uniforms are clean now. But there's nowhere to keep a hundred of them. Eunsuk's living room is full, and the community center storeroom leaks. Taerin frets. \"They need to hang by size, or nobody'll find anything.\""],
      [[["교장 선생님께 쓰지 않는 탈의실 한 칸을 '치수 바꾸는 옷장'으로 내 달라고 부탁한다", "Ask the principal to lend an unused changing room as a 'size-swap closet'"], 1, ["교장 선생님이 탈의실 문을 연다. \"체육복 갈아입는 데로만 썼는데 반은 비어 있어요.\" 옷걸이 봉 셋, 치수 표 하나. 학생회가 열쇠를 맡는다. 태린이 첫 옷걸이를 건다.", "The principal opens the changing room. \"We only use it for PE changes, and half of it's empty.\" Three hanging rails, one size chart. The student council takes the key. Taerin hangs the first hanger."]],
       [["은숙의 닫은 교복 가게 자리를 한 달에 한 번 '교복 바꾸는 날'로 쓰자고 한다", "Suggest using Eunsuk's shuttered shop once a month for 'Uniform Swap Day'"], 1, ["은숙이 일 년 만에 가게 셔터를 올린다. 거울도, 탈의 커튼도 그대로다. \"건물주가 다음 세입자 올 때까지 써도 된대.\" 쇼윈도에 '교복, 작아졌으면 바꿔 가세요'가 붙는다.", "Eunsuk raises the shop shutter for the first time in a year. The mirror and fitting curtain are still there. \"The landlord says I can use it until the next tenant.\" A sign goes up in the window: 'Uniform too small? Come swap it.'"]],
       [["교복을 상자째 학교에 맡기고 알아서 하라고 한다", "Suggest dropping the boxes at the school and letting them figure it out"], 0, ["상자는 교무실 구석에 쌓인다. 한 달 뒤에도 아무도 열지 않았다.", "The boxes pile up in a corner of the staff room. A month later, nobody has opened them."]]]],
    [["4월 첫 토요일, '치수 바꾸는 옷장'이 문을 연다. 규칙은 하나. '작아진 걸 걸고, 맞는 걸 가져가세요. 없으면 그냥 가져가도 돼요.' 태린이 짧은 재킷을 들고 줄 맨 앞에 섰다.", "The first Saturday in April, the 'size-swap closet' opens. One rule: 'Hang up what's too small, take what fits. If you have nothing to swap, just take one.' Taerin stands at the front of the line holding the short blazer."],
      [[["태린이 자기 재킷을 걸고 새 재킷을 고르는 걸 지켜본다", "Watch Taerin hang up their blazer and pick out a new one"], 1, ["태린이 재킷을 걸고 한 치수 큰 걸 입어 본다. 소매가 손목을 덮는다. 은숙이 어깨를 툭툭 턴다. \"딱이다. 내년에 또 크면 또 와.\" 태린이 거울 앞에서 팔을 쭉 뻗는다. 소매가 따라 내려온다.", "Taerin hangs up the blazer and tries one a size up. The sleeves cover the wrists. Eunsuk brushes off the shoulders. \"Perfect. Grow again next year, come back.\" Taerin stretches their arms in front of the mirror. The sleeves come along."]],
       [["은숙에게 옷장 첫 손님들 치수를 직접 재 달라고 부탁한다", "Ask Eunsuk to personally measure the first customers"], 1, ["은숙이 목에 줄자를 건다. 일 년 만이다. \"팔 들어 봐. 어깨 펴고.\" 아이들이 하나둘 줄을 선다. 한 아이가 묻는다. \"할머니 교복 가게 사장님이었어요?\" \"서른 해. 너희 선배들 다 내가 재 줬어.\"", "Eunsuk drapes a tape measure around their neck for the first time in a year. \"Arms up. Shoulders back.\" Kids line up one by one. One asks, \"Were you the uniform shop owner?\" \"Thirty years. I measured every one of your seniors.\""]],
       [["옷장 문 여는 것만 보고 간다", "See the closet open and then leave"], 0, ["정류장으로 걸어가는데 뒤에서 웃음소리가 들린다. 누가 무엇을 입어 봤는지는 모른다.", "Walking to the bus stop, you hear laughter behind you. You never find out who tried on what."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.name_tag) K.bag.ITEMS.name_tag = { ic: "👕", n: ["빈 명찰 천", "A blank name-tag patch"], price: 0, buff: 10, d: ["탄방동 치수 바꾸는 옷장에서 은숙이 남긴 빈 명찰 천 조각. 들고 있으면 10분 동안 XP +10%.", "A blank name-tag patch Eunsuk left at the Tanbang size-swap closet. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("uni:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("uniformswap:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("👕 탄방동 중학교 앞 정류장, 한 아이가 자꾸 교복 소매를 끌어내린다.", "👕 At a bus stop outside a Tanbang middle school, a kid keeps tugging at uniform sleeves."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "uniformswap"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("name_tag", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("소매가 짧아진 교복", "Uniform sleeves too short"));
      if (good) K.life?.add?.("social", 8);
      K.emit("uniformSwap", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "👕", color: "#bfdbfe", t: L("소매가 짧아진 교복", "Uniform sleeves too short"), m: L(`${S.step + 1}/${N}장, 탄방동 중학교 앞, 치수 바꾸는 옷장`, `Chapter ${S.step + 1}/${N}, Tanbang middle school, the size-swap closet`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "uniformswap"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("👕 소매가 짧아진 교복", "👕 Uniform sleeves too short"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("탄방동 중학교 탈의실 한 칸에 \"치수 바꾸는 옷장\" 팻말. 교복이 치수별로 걸려 있고, 옷장 옆에 줄자가 하나 걸려 있다.", "A \"Size-Swap Closet\" sign on one stall of the Tanbang middle school changing room. Uniforms hang by size, and a tape measure hangs beside it."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 둔산, 탄방에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Dunsan or Tanbang and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orun:" + S.step + a) - mix("orun:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "uniformswap-done";
            p.append(el("p", null, res.gift ? L("태린이 빈 명찰 천 하나를 건넨다. \"은숙 사장님이 남는 거 주셨어요. 자기 이름 달면 자기 거래요.\"", "Taerin hands you a blank name-tag patch. \"Eunsuk had extras. Sew your name on and it's yours.\"") : L("은숙이 줄자를 목에 건 채 손을 흔든다. \"작아지면 언제든 와!\"", "Eunsuk waves, tape measure around their neck. \"Outgrow it, come back anytime!\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.uniformSwap = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
