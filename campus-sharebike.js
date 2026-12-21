/* campus-sharebike.js: 🚲 나눔 자전거. 갈마동 골목 자전거포 배 사장님(지어낸 인물)이 아파트에 버려진 자전거를 고쳐 동네 아이들에게 나눠 주는 일을 돕는 시내 이야기 다섯 장.
   - 버스로 월평 갈마(wolpyeong-galma)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 버려진 자전거 더미, 2장 쓸 만한 것 고르기, 3장 브레이크와 체인, 4장 받을 아이 정하기, 5장 나눔 날. 4장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 bike_bell(사장님이 준 놋쇠 자전거 종, 버프).
   이벤트 shareBike {step, good, done, warm}
   API: KRPG.shareBike = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.sharebike.v1"  끄기 ?sharebike=0, 시험 ?sharebikeany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]sharebike=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.sharebike.v1", ANY = /[?&]sharebikeany=1\b/.test(location.search), PLACE = "wolpyeong-galma";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["갈마동 골목 자전거포 앞에 녹슨 자전거가 산처럼 쌓여 있다. 기름때 묻은 장갑을 낀 사장님이 하나씩 끌어내린다. \"아파트에서 주인 없는 거 치운다길래 다 받아 왔어.\"", "Outside a bike shop in a Galma-dong alley, rusty bicycles are piled like a hill. The owner, in oil-stained gloves, pulls them down one by one. \"The apartments were clearing out abandoned bikes, so I took them all.\""],
      [[["\"이걸 다 어디에 쓰세요?\"", "\"What will you do with all these?\""], 1, ["\"고쳐서 동네 애들 줘야지. 버스비 아끼고 학원 다니게.\" 배 사장님이 바퀴를 돌려 본다. \"근데 혼자 하려니 손이 모자라.\"", "\"Fix them up and give them to the neighborhood kids. Saves bus fare for getting to school.\" Owner Bae spins a wheel. \"But I don't have enough hands.\""]],
       [["더미에서 자전거 내리는 걸 거든다", "Help pull bikes off the pile"], 1, ["녹 가루가 소매에 묻는다. 사장님이 웃으며 장갑 한 켤레를 던져 준다. \"공대생이지? 손이 야무지네.\"", "Rust dust gets on your sleeves. The owner laughs and tosses you a pair of gloves. \"Engineering student? Good hands.\""]],
       [["고물상에 넘기시라고 한다", "Suggest selling them for scrap"], 0, ["\"고물값 몇천 원이지. 애한테 가면 몇 년이야.\" 사장님이 다음 자전거를 내린다.", "\"Scrap's worth a few thousand won. With a kid, it's years of riding.\" The owner pulls down the next bike."]]]],
    [["스무 대가 넘는다. 사장님: \"다 고칠 순 없어. 쓸 만한 걸 먼저 골라야 해.\"", "There are more than twenty. The owner: \"Can't fix them all. We have to pick the good ones first.\""],
      [[["뼈대가 휘지 않았는지부터 본다", "Check first that the frames aren't bent"], 1, ["\"그렇지. 바퀴, 체인은 갈면 되는데 뼈대는 못 고쳐.\" 휜 것을 빼니 열두 대가 남는다.", "\"Right. Wheels and chains you can replace, frames you can't.\" With the bent ones out, twelve remain."]],
       [["부품을 떼어 쓸 몸통을 따로 모은다", "Set aside donor bikes for parts"], 1, ["망가진 셋에서 페달, 안장, 바퀴가 나온다. 사장님이 \"이게 진짜 재활용이지\" 한다.", "Three wrecks yield pedals, saddles, and wheels. The owner says, \"Now that's real recycling.\""]],
       [["반짝이는 것부터 고른다", "Pick the shiniest ones first"], 0, ["반짝이던 하나는 뼈대가 금 가 있다. 사장님이 조용히 옆으로 뺀다.", "The shiny one has a cracked frame. The owner quietly sets it aside."]]]],
    [["작업대 위. 브레이크 줄이 녹슬어 손잡이가 안 돌아온다. 체인도 뻑뻑하다. 사장님: \"애들 탈 거니까 브레이크가 제일 중요해.\"", "At the workbench. A rusty brake cable won't let the lever spring back, and the chain is stiff. The owner: \"Kids will ride these, so brakes come first.\""],
      [[["브레이크 줄을 새로 갈고 손잡이를 끝까지 당겨 확인한다", "Replace the brake cable and test the lever all the way"], 1, ["끼익 소리 없이 바퀴가 딱 선다. 사장님이 \"합격\" 하고 분필로 뼈대에 동그라미를 친다.", "The wheel stops dead without a squeal. \"Pass,\" the owner says, chalking a circle on the frame."]],
       [["체인을 기름에 담갔다 닦아 낸다", "Soak and wipe the chain"], 1, ["검은 기름이 빠지자 체인이 사르르 돈다. 사장님이 \"애들 바지 안 더러워지게 잘 닦아\" 한다.", "Once the black grime is out, the chain spins smoothly. \"Wipe it well so the kids' pants stay clean,\" the owner says."]],
       [["보기 좋게 페인트부터 칠한다", "Paint it first so it looks nice"], 0, ["페인트가 마르는 동안 브레이크는 그대로다. 사장님이 한숨을 쉬고 붓을 내려놓게 한다.", "While the paint dries, the brakes are still broken. The owner sighs and has you put the brush down."]]]],
    [["열 대가 다 고쳐졌다. 사장님: \"누구 줄지가 제일 어려워. 동네 아동센터에 물어봤는데 받고 싶은 애가 스무 명이래.\"", "All ten are fixed. The owner: \"Deciding who gets them is the hard part. The neighborhood children's center says twenty kids want one.\""],
      [[["학원이나 학교가 먼 아이부터 먼저 주자고 한다", "Suggest giving them first to kids with the longest trips"], 1, ["센터 선생님이 지도에 집과 학교를 찍어 본다. 먼 순서로 열 명이 정해진다. 나머지는 다음 더미에서 주기로 한다.", "The center's teacher maps homes and schools. Ten kids with the farthest trips are chosen; the rest will get bikes from the next batch."]],
       ["friend", 1, ["친구가 와서 아이들 키를 재고 안장 높이를 하나하나 맞춘다. \"발이 땅에 닿아야 무섭지 않아.\"", "Your friend comes and measures each kid, setting every saddle height. \"Their feet need to touch the ground so they're not scared.\""]],
       [["제비뽑기로 정하자고 한다", "Suggest drawing lots"], 0, ["사장님이 고개를 갸웃한다. \"그럼 학교 옆에 사는 애가 뽑힐 수도 있잖아.\"", "The owner tilts their head. \"Then a kid living next to the school might win.\""]]]],
    [["토요일 아침 자전거포 앞. 아이들이 줄을 섰다. 처음 타 보는 아이 하나가 페달을 못 밟고 넘어질 듯 비틀거린다.", "Saturday morning outside the shop. Kids are lined up. One kid riding for the first time wobbles and can't get the pedals going."],
      [[["뒤에서 안장을 잡아 주고 몰래 손을 뗀다", "Hold the saddle from behind, then quietly let go"], 1, ["아이가 혼자 골목 끝까지 간다. 돌아보고 네가 멀리 있는 걸 알고는 소리를 지른다. 사장님이 종을 울린다.", "The kid rides alone to the end of the alley, looks back, sees you far behind, and shrieks with joy. The owner rings a bell."]],
       [["아이들에게 브레이크 잡는 법부터 보여 준다", "Show the kids how to brake first"], 1, ["아이들이 줄지어 손잡이를 꽉 쥔다. 사장님이 \"우리 정비사님 말 잘 들어라\" 한다.", "The kids line up squeezing their brake levers. \"Listen to our mechanic,\" the owner says."]],
       [["사진만 찍고 먼저 간다", "Take a photo and leave"], 0, ["사진 속 아이들이 자전거 옆에 서 있다. 골목에서 종소리가 들린다.", "In the photo, the kids stand by their bikes. Bells ring in the alley."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.bike_bell) K.bag.ITEMS.bike_bell = { ic: "🚵", n: ["놋쇠 자전거 종", "Brass bike bell"], price: 0, buff: 10, d: ["배 사장님이 \"정비사님 몫\"이라며 준 놋쇠 종. 엄지로 튕기면 맑게 울린다. 들고 있으면 10분 동안 XP +10%.", "A brass bell the owner gave you as \"the mechanic's share.\" It rings clear when flicked. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("sha:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("sharebike:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🚵 갈마동 골목 자전거포에서 렌치 소리가 들린다.", "🚵 The clink of a wrench comes from a Galma-dong bike shop."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "sharebike"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("bike_bell", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("나눔 자전거", "The shared bikes"));
      if (good) K.life?.add?.("social", 8);
      K.emit("shareBike", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🚵", color: "#2dd4bf", t: L("나눔 자전거", "The shared bikes"), m: L(`${S.step + 1}/${N}장, 갈마`, `Chapter ${S.step + 1}/${N}, Galma`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "sharebike"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🚵 나눔 자전거", "🚵 The shared bikes"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("갈마동 골목을 지나면 자전거포 앞에 새 더미가 쌓여 있다. 지난번 받은 아이들이 와서 바퀴를 돌려 보고 있다.", "Passing the Galma-dong alley, a new pile sits outside the bike shop. Kids from last time are spinning the wheels."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 월평 갈마에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Wolpyeong and Galma and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orsh:" + S.step + a) - mix("orsh:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "sharebike-done";
            p.append(el("p", null, res.gift ? L("사장님이 작업대 서랍에서 놋쇠 종 하나를 꺼내 건넨다. \"정비사님 몫. 학교에서 타고 다녀.\"", "The owner takes a brass bell from the workbench drawer and hands it over. \"The mechanic's share. Ride with it at school.\"") : L("사장님이 장갑 낀 손을 흔든다. 골목에 종소리가 이어진다.", "The owner waves a gloved hand. Bells keep ringing down the alley.")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.shareBike = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
