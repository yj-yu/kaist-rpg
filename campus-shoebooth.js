/* campus-shoebooth.js: 👞 시청역 구두 수선 부스. 둔산 시청역 출구 옆 구두 수선 사장님(지어낸 인물)의 부스가 보행로 정비로 치워질 처지. 사십 년 단골 공책과 함께 부스를 지키는 시내 이야기 다섯 장.
   - 버스로 둔산 탄방(dunsan-tanbang)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 덜렁이는 밑창, 2장 단골 공책, 3장 구청 의견, 4장 모인 단골들, 5장 새 부스. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 shoe_polish(구두약 통, 버프).
   이벤트 shoeBooth {step, good, done, warm}
   API: KRPG.shoeBooth = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.shoebooth.v1"  끄기 ?shoebooth=0, 시험 ?shoeboothany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]shoebooth=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.shoebooth.v1", ANY = /[?&]shoeboothany=1\b/.test(location.search), PLACE = "dunsan-tanbang";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["둔산 시청역 출구 옆, 어른 둘이 들어가면 꽉 차는 구두 수선 부스. 운동화 밑창이 덜렁거려 들어가자 사장님이 돋보기를 올린다. \"달리기 많이 했구먼.\" 부스 유리에 '이전 안내' 종이가 붙어 있다.", "A shoe repair booth by the Dunsan City Hall Station exit, barely big enough for two. Your sneaker sole is flapping, so you step in. The cobbler pushes up their magnifier. \"Been running a lot, huh.\" A 'relocation notice' is taped to the glass."],
      [[["\"이전이요? 어디로 가세요?\"", "\"Relocation? Where are you moving?\""], 1, ["\"글쎄, 정해진 데가 없어. 길 넓힌다고 부스를 치운대.\" 사장님이 본드를 바르며 말한다. 손이 아주 빠르다.", "\"Nowhere decided. They're clearing booths to widen the sidewalk.\" The cobbler spreads glue while talking, hands moving fast."]],
       [["가만히 고치는 손을 구경한다", "Quietly watch their hands work"], 1, ["망치질 세 번, 실 두 땀. 밑창이 새것처럼 붙는다. \"사십 년 하면 이 정도는 해.\"", "Three taps of the hammer, two stitches. The sole holds like new. \"Forty years, you get this good.\""]],
       [["\"요즘 누가 신발을 고쳐 신어요?\"", "\"Who even repairs shoes these days?\""], 0, ["사장님이 잠깐 손을 멈춘다. \"그러게. 그래서 치운다나 봐.\" 다시 본드를 바른다.", "The cobbler pauses. \"Right. Guess that's why they're clearing us.\" The cobbler goes back to the glue."]]]],
    [["다시 들르자 사장님이 낡은 공책을 꺼낸다. 단골들 신발 치수와 고친 날짜가 사십 년 치 적혀 있다. \"이 사람은 결혼식 구두, 이 사람은 첫 출근 구두.\"", "On your next visit the cobbler pulls out a worn notebook: forty years of regulars' shoe sizes and repair dates. \"Wedding shoes for this one, first-day-at-work shoes for that one.\""],
      [[["한 사람씩 이야기를 들려 달라고 한다", "Ask for the story behind each name"], 1, ["\"이 버스 기사님은 이십 년째 같은 구두야. 밑창만 일곱 번 갈았지.\" 사장님 얼굴이 환해진다.", "\"This bus driver's worn the same shoes for twenty years. Seven new soles.\" Their face lights up."]],
       [["공책을 사진으로 남겨 두자고 한다", "Suggest photographing the notebook"], 1, ["한 장씩 찍는 동안 사장님이 이름마다 짧게 덧붙인다. 사진첩이 하나의 동네 역사가 된다.", "As you shoot each page the cobbler adds a word about every name. The photos turn into a neighborhood history."]],
       [["\"개인정보라 조심하셔야 해요.\"", "\"You should be careful with personal info.\""], 0, ["\"그렇지.\" 사장님이 공책을 덮는다. 조금 서운한 얼굴이다.", "\"Right.\" The cobbler closes the notebook, looking a little hurt."]]]],
    [["구청에서 '보행로 정비 주민 의견'을 받는다고 한다. 창구 직원이 묻는다. \"부스가 왜 남아야 하는지, 한 줄로 써 주시겠어요?\"", "The district office is taking 'public input on the sidewalk plan.' The clerk asks, \"Could you write in one line why the booth should stay?\""],
      [[["\"사십 년 동안 이 동네 발을 지켜 온 곳이라서\"", "\"Because it's kept this neighborhood on its feet for forty years\""], 1, ["직원이 그 줄을 소리 내어 읽고 웃는다. \"이거 좋네요. 회의 자료 맨 앞에 넣을게요.\"", "The clerk reads it aloud and smiles. \"That's good. It's going on the front page of the meeting notes.\""]],
       ["friend", 1, ["친구가 단골 공책 사진으로 한 장짜리 자료를 만들어 준다. 직원이 한참 들여다본다.", "Your friend turns the notebook photos into a one-page handout. The clerk studies it a long time."]],
       [["\"그냥 두면 안 돼요?\"", "\"Can't you just leave it?\""], 0, ["\"이유를 써 주셔야 회의에 올릴 수 있어요.\" 직원이 빈칸을 가리킨다.", "\"We need a reason to bring it to the meeting.\" The clerk points to the blank line."]]]],
    [["의견 마감 날, 부스 앞에 사람들이 모였다. 버스 기사, 은행 직원, 아이 운동화를 든 엄마. 모두 공책에 이름이 있는 단골이다. 사장님이 당황해서 모자를 고쳐 쓴다.", "On the last day for input, people gather at the booth: a bus driver, a bank teller, a mom holding a kid's sneaker. All names from the notebook. The cobbler fidgets with their cap."],
      [[["단골들 신발을 한 줄로 세워 사진 찍기", "Line up the regulars' shoes for a photo"], 1, ["구두, 운동화, 장화가 보도 위에 나란히 선다. 지나가던 사람들도 걸음을 멈추고 휴대폰을 꺼낸다.", "Dress shoes, sneakers and rain boots line the sidewalk. Passersby stop and pull out their phones."]],
       [["단골들에게 의견서 한 줄씩 받아 모으기", "Collect a one-line note from each regular"], 1, ["\"첫 월급으로 산 구두를 여기서 고쳤어요.\" 의견서가 금방 스무 장이 된다.", "\"I fixed the shoes I bought with my first paycheck here.\" The notes reach twenty in no time."]],
       [["사람이 너무 많다며 자리를 뜬다", "Leave because it's too crowded"], 0, ["뒤돌아보니 사장님이 단골들에게 사탕을 나눠 주고 있다.", "Looking back, you see them handing candy to their regulars."]]]],
    [["구청에서 답이 왔다. 부스는 몇 걸음 옮겨 역 출구 옆 넓은 자리로 가고, 새로 칠도 해 준단다. 사장님이 새 부스 앞에서 구두약 통을 내민다. \"학생 덕이야. 이거 받아.\"", "The district office replies: the booth will move a few steps to a wider spot by the station exit, freshly painted. In front of the new booth the cobbler holds out a tin of shoe polish. \"Thanks to you. Take this.\""],
      [[["\"제 운동화도 또 고쳐 주세요\"", "\"Fix my sneakers again sometime\""], 1, ["\"뛰다 떨어지면 언제든 와.\" 사장님이 새 부스 유리를 소매로 닦는다.", "\"Whenever they come apart, come by.\" The cobbler wipes the new glass with their sleeve."]],
       [["공책 맨 끝에 내 이름을 적는다", "Write your name at the end of the notebook"], 1, ["사장님이 치수 칸에 '260, 달리기 많이 함'이라고 적어 넣는다.", "The cobbler fills in the size column: '260, runs a lot.'"]],
       [["사진만 찍고 바로 간다", "Take a photo and go"], 0, ["새 부스 위로 첫 손님이 들어간다. 망치 소리가 다시 들린다.", "The first customer steps into the new booth. The hammering starts again."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.shoe_polish) K.bag.ITEMS.shoe_polish = { ic: "🥾", n: ["구두약 통", "Tin of shoe polish"], price: 0, buff: 10, d: ["구두 수선 사장님이 준 구두약. 운동화엔 안 쓰지만 버릴 수 없다. 들고 있으면 10분 동안 XP +10%.", "Shoe polish from the cobbler. Useless on sneakers, but you can't throw it out. Hold it for +10% XP for 10 minutes."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("sb:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("shoeb:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("👞 시청역 출구 옆 구두 수선 부스에 불이 켜져 있다.", "👞 The shoe repair booth by City Hall Station has its light on."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "shoebooth"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("shoe_polish", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("시청역 구두 수선 부스", "The City Hall shoe booth"));
      if (good) K.life?.add?.("social", 8);
      K.emit("shoebooth", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "👞", color: "#a0785a", t: L("시청역 구두 수선 부스", "The City Hall shoe booth"), m: L(`${S.step + 1}/${N}장, 둔산`, `Chapter ${S.step + 1}/${N}, Dunsan`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "shoebooth"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("👞 시청역 구두 수선 부스", "👞 The City Hall shoe booth"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("새로 칠한 부스에서 망치 소리가 난다. 유리에 단골들 신발 사진이 붙어 있다.", "Hammering comes from the freshly painted booth. Photos of the regulars' shoes line the glass."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 둔산에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Dunsan and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orS:" + S.step + a) - mix("orS:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "shoebooth-done";
            p.append(el("p", null, res.gift ? L("구두약 통을 가방에 넣었다. \"운동화엔 안 써도 돼. 그냥 갖고 있어.\"", "You tuck the polish tin into your bag. \"You don't have to use it. Just keep it.\"") : L("새 부스 유리문이 닫히고, 망치 소리가 다시 들린다.", "The new booth's glass door closes and the hammering resumes.")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.shoeBooth = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
