/* campus-morningclub.js: 🤸 약수터 아침 체조 모임. 보문산 아래 약수터에서 삼십 년째 아침 체조를 해 온 모임(지어낸 회장 할아버지와 회원들)이 사람이 줄어 흩어지려는 것을 다시 모으는 시내 이야기 다섯 장.
   - 버스로 중구 남쪽(junggu-south)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 새벽 구령, 2장 출석 수첩, 3장 젊은 사람 모으기(친구 부탁), 4장 무릎 아픈 회원 배려한 순서, 5장 백 번째 아침.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 yaksu_bottle(약수 한 병, 버프).
   이벤트 morningClub {step, good, done, warm}
   API: KRPG.morningClub = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.morningclub.v1"  끄기 ?morningclub=0, 시험 ?morningclubany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]morningclub=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.morningclub.v1", ANY = /[?&]morningclubany=1\b/.test(location.search), PLACE = "junggu-south";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["보문산 아래 약수터. 아직 어둑한데 \"하나, 둘!\" 구령이 들린다. 흰 운동복의 할아버지 한 분과 회원 넷이 팔을 돌린다. 나무에 걸린 현수막은 빛이 바랬다. '아침 체조 모임, 1996년부터.'", "A spring at the foot of Bomunsan. Still dark, but you hear a count: \"One, two!\" A grandpa in a white tracksuit and four members swing their arms. A faded banner hangs from a tree: 'Morning exercise club, since 1996.'"],
      [[["줄 끝에 서서 따라 한다", "Join the end of the line and follow along"], 1, ["회장 할아버지가 구령을 한 박자 늦춘다. \"처음 온 사람 있으니 천천히!\" 회원들이 웃는다.", "The club president slows the count by a beat. \"Newcomer, go slow!\" The members laugh."]],
       [["\"매일 이 시간에 하세요?\"", "\"Every day at this hour?\""], 1, ["\"비 오는 날만 빼고. 눈 오는 날은 해.\" 할아버지가 약수 한 바가지를 건넨다.", "\"Every day but rainy ones. Snow days we still go.\" The president hands you a ladle of spring water."]],
       [["사진만 찍고 지나간다", "Snap a photo and walk on"], 0, ["구령이 멀어진다. 현수막 글씨가 사진에 흐릿하게 찍혔다.", "The count fades behind you. The banner's letters come out blurry in the photo."]]]],
    [["체조가 끝나고 할아버지가 낡은 수첩을 편다. 출석 칸이 해마다 줄어 있다. 서른 명이던 줄이 올해는 다섯. \"내년엔 현수막 떼야 하나 싶어.\"", "After exercise the president opens a worn notebook. The attendance columns shrink year by year: thirty names once, five this year. \"I wonder if we should take the banner down next year.\""],
      [[["왜 사람들이 안 오게 됐는지 여쭌다", "Ask why people stopped coming"], 1, ["\"이사 가고, 무릎 아프고, 아침잠 많아지고.\" 할아버지가 손가락을 꼽다 웃는다. \"다 나이 탓이지.\"", "\"They moved, knees hurt, they sleep in now.\" The president counts on their fingers and laughs. \"Age, all of it.\""]],
       [["수첩 맨 앞 1996년 명단을 같이 본다", "Look at the 1996 roster together"], 1, ["이름 옆에 작은 메모가 있다. '체조 끝나고 막걸리 금지'. 할아버지가 그 줄을 짚으며 웃는다.", "Next to the names is a little note: 'No makgeolli after exercise.' The president taps it and grins."]],
       [["\"요즘은 다들 헬스장 가죠.\"", "\"Everyone goes to the gym these days.\""], 0, ["할아버지가 수첩을 덮는다. \"헬스장엔 약수가 없잖아.\"", "The president shuts the notebook. \"Gyms don't have spring water.\""]]]],
    [["다음 달 첫 토요일을 '함께 체조하는 날'로 정했다. 회장 할아버지가 손으로 쓴 안내문을 들고 왔다. 동네에 붙이긴 했는데, 젊은 사람들은 어디서 찾지?", "You set the first Saturday of next month as 'exercise together day.' The president brings a handwritten flyer. It's up around the neighborhood, but where do you find younger people?"],
      [[["학교 게시판과 동아리방에도 붙인다", "Post it on campus boards and club rooms too"], 1, ["'새벽 6시 약수터, 커피 대신 약수.' 다음 날 학생 둘이 사진을 찍어 갔다는 소식이 들린다.", "'6 a.m. at the spring, water instead of coffee.' Word comes back that two students snapped photos of it."]],
       ["friend", 1, ["친구가 러닝 모임 단톡방에 '보문산 새벽 체조 후 하산 러닝' 코스로 올린다. 토요일 새벽, 운동화 신은 사람이 열둘 나타난다.", "Your friend posts it to a running group as a 'dawn exercise then downhill run' route. Saturday at dawn, twelve people in sneakers show up."]],
       [["할아버지께 그냥 기다려 보자고 한다", "Tell the president to just wait and see"], 0, ["토요일 새벽, 회원 다섯과 비둘기 몇 마리. 할아버지가 그래도 구령을 크게 붙인다.", "Saturday dawn: five members and a few pigeons. The president counts loud anyway."]]]],
    [["사람이 늘자 걱정이 생겼다. 1996년부터 나온 할머니 회원이 무릎 때문에 뒤로 빠져 계신다. 할아버지 체조 순서엔 쪼그려 앉기가 셋.", "More people, new worry. A grandma who's come since 1996 hangs back because of sore knees. The president's routine has three deep squats."],
      [[["쪼그려 앉기 대신 의자 짚고 하는 동작을 같이 짠다", "Work out a chair-supported move to replace the squats"], 1, ["할머니가 맨 앞줄로 돌아온다. 할아버지가 새 순서를 수첩에 옮겨 적고 이름을 붙인다. '모두 체조.'", "The grandma moves back to the front row. The president copies the new routine into the notebook and names it: 'Everyone's routine.'"]],
       [["젊은 사람 줄과 어르신 줄을 나누자고 한다", "Suggest separate lines for young and old"], 0, ["할머니가 고개를 젓는다. \"나눠 서면 그게 무슨 모임이야.\"", "The grandma shakes their head. \"Split us up and it's not a club anymore.\""]],
       [["할머니께 구령을 맡아 달라고 부탁한다", "Ask the grandma to lead the count"], 1, ["할머니 구령이 할아버지보다 크다. 회원들이 박수를 친다. 할아버지가 머쓱하게 웃는다.", "The grandma counts louder than the president. The members clap. The president grins sheepishly."]]]],
    [["백 번째 아침. 약수터에 사람이 스물을 넘었다. 할아버지가 빛바랜 현수막을 내리고 새것을 단다. '아침 체조 모임, 1996년부터. 그리고 내일도.'", "The hundredth morning. More than twenty people at the spring. The president takes down the faded banner and hangs a new one: 'Morning exercise club, since 1996. And tomorrow too.'"],
      [[["새 현수막 아래서 다 같이 사진을 찍자고 한다", "Suggest a group photo under the new banner"], 1, ["\"하나, 둘!\" 이번엔 셔터 구령이다. 할아버지가 약수 한 병을 건넨다. \"학생 몫. 내일도 와.\"", "\"One, two!\" This time it's for the shutter. The president hands you a bottle of spring water. \"Yours. Come tomorrow too.\""]],
       [["옛 현수막을 접어 할아버지께 드린다", "Fold the old banner and hand it to them"], 1, ["할아버지가 현수막을 수첩 사이에 끼운다. \"이건 1996년 사람들 몫으로.\"", "The president tucks the banner into their notebook. \"This one's for the 1996 crowd.\""]],
       [["오늘은 늦잠 자고 사진만 받는다", "Sleep in and just get the photo later"], 0, ["단체 사진 맨 끝에 빈자리가 하나 있다. 할아버지가 그 자리에 손가락을 짚어 놨다.", "The group photo has an empty spot at the end. The president is pointing at it."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.yaksu_bottle) K.bag.ITEMS.yaksu_bottle = { ic: "🫗", n: ["약수 한 병", "Bottle of spring water"], price: 0, buff: 10, d: ["보문산 약수터 회장 할아버지가 준 약수. 들고 있으면 10분 동안 XP +10%.", "Spring water from the Bomunsan club president. Hold it for +10% XP for 10 minutes."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("morningclub1:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("morningclub2:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🤸 보문산 아래서 \"하나, 둘!\" 구령이 들린다.", "🤸 A count drifts down from Bomunsan: \"One, two!\""));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "morningclub"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("yaksu_bottle", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("약수터 아침 체조 모임", "The spring-side morning club"));
      if (good) K.life?.add?.("social", 8);
      K.emit("morningclub", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🤸", color: "#5fae7a", t: L("약수터 아침 체조 모임", "The spring-side morning club"), m: L(`${S.step + 1}/${N}장, 중구 남쪽`, `Chapter ${S.step + 1}/${N}, south Jung-gu`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "morningclub"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, "🤸 " + L("약수터 아침 체조 모임", "The spring-side morning club"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("약수터에 새 현수막이 걸려 있다. '그리고 내일도.'", "A new banner hangs at the spring: 'And tomorrow too.'"))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 중구 남쪽에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to south Jung-gu and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("morningclub3:" + S.step + a) - mix("morningclub3:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "morningclub-done";
            p.append(el("p", null, res.gift ? L("약수 한 병을 가방에 넣었다. \"내일 아침 6시. 늦으면 구령 두 배.\"", "You tuck the bottle into your bag. \"Six tomorrow morning. Late means double the count.\"") : L("약수터에서 구령 소리가 산 아래까지 울린다.", "The count rings all the way down the hill.")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.morningClub = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
