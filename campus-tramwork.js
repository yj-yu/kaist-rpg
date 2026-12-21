/* campus-tramwork.js: 🚧 공사장 옆 떡집. 도안대로 트램 공사로 버스 정류장이 옮겨 가고 가림막에 간판이 가려진 떡집 "솔떡방"(지어낸 가게)의 명순 사장님(지어낸 인물)과의 시내 이야기 다섯 장.
   - 버스로 도안 관저(doan-gwanjeo)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 옮겨 간 정류장, 2장 가림막 안내판 문구, 3장 돌아오는 길 화살표, 4장 가게 소개 글(친구가 있으면 친구에게 부탁, 정 +1 why "tramwork"), 5장 줄 선 아침.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 tram_tteok(꿀떡 한 팩, 체력).
   이벤트 tramwork {step, good, done, warm, friend}
   API: KRPG.tramwork = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.tramwork.v1"  끄기 ?tramwork=0, 시험 ?tramworkany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]tramwork=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.tramwork.v1", ANY = /[?&]tramworkany=1\b/.test(location.search), PLACE = "doan-gwanjeo";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]. 4장의 friend 칸은 친구에게 부탁하는 고르기.
  const STEPS = [
    [["버스에서 내리니 정류장 자리가 비어 있다. \"트램 공사로 정류장을 200m 옮깁니다\" 종이가 붙어 있다. 높은 가림막 틈으로 떡집 하나가 보이고, 사장님이 가게 앞 흙먼지를 쓸고 있다.", "You get off the bus to an empty stop. A notice: \"Stop moved 200 m due to tram construction.\" Through a gap in the tall fence you see a rice cake shop. The owner is sweeping dust off the doorstep."],
      [[["\"가래떡 한 줄 주세요.\"", "\"One stick of garaetteok, please.\""], 1, ["\"아이고, 오늘 첫 손님이네.\" 명순 사장님이 갓 뽑은 떡을 한 번 더 썰어 넣어 준다.", "\"Oh my, first customer today.\" Myeongsun, the owner, slips in an extra slice of fresh rice cake."]],
       [["\"새 정류장이 어디예요?\"", "\"Where's the new stop?\""], 0, ["사장님이 빗자루로 저쪽을 가리킨다. \"다들 그거 물어보고 그냥 가요.\"", "The owner points the broom down the road. \"Everyone asks that and then just leaves.\""]],
       [["먼지가 싫어 서둘러 지나간다", "Hurry past the dust"], 0, ["뒤에서 비질 소리만 계속 난다.", "Only the sound of sweeping follows you."]]]],
    [["명순 사장님이 박스를 펼쳐 놓고 매직을 들고 있다. \"가림막에 붙일 건데, 뭐라고 써야 사람들이 들어올까?\"", "Myeongsun has a flattened box and a marker. \"I'll tape this to the fence. What should it say so people come in?\""],
      [[["\"공사 중에도 떡은 쪄집니다\"", "\"Construction outside, rice cakes still steaming inside\""], 1, ["사장님이 웃음을 참으며 크게 쓴다. \"이거 좋네. 김 나는 그림도 그려야지.\"", "The owner tries not to laugh and writes it big. \"I like it. I'll draw some steam too.\""]],
       [["\"영업 중\"", "\"Open\""], 0, ["\"그건 원래 써 놨는데…\" 문 옆 작은 글씨를 가리킨다.", "\"I already have that…\" The owner points at the tiny lettering by the door."]],
       [["\"트램 개통 기념 할인!\"", "\"Tram opening sale!\""], 0, ["\"개통이 2030년쯤이라던데, 그때까지 할인하면 나 망해.\"", "\"They say it opens around 2030. I'd go broke discounting till then.\""]]]],
    [["손님들이 가림막 끝에서 길을 잃는다. 사장님이 분필을 내민다. \"새 정류장에서 여기까지 화살표 좀 그려 줄래요?\"", "Customers get lost at the end of the fence. The owner hands you chalk. \"Could you draw arrows from the new stop to here?\""],
      [[["건널목을 지나 가림막을 따라 도는 길", "Over the crosswalk, then along the fence"], 1, ["화살표 열한 개. 첫 손님이 화살표를 따라 들어오자 사장님이 박수를 친다.", "Eleven arrows. When the first customer follows them in, the owner claps."]],
       [["공사장 안 지름길", "A shortcut through the site"], 0, ["안전모 쓴 관리자가 손을 흔든다. \"학생, 여긴 안 돼요!\" 화살표를 지우고 다시 그린다.", "A site manager in a hard hat waves you off. \"Not through here!\" You wipe the arrows and start over."]],
       [["건널목 없이 바로 길 건너기", "Straight across, no crosswalk"], 0, ["사장님이 고개를 젓는다. \"우리 손님 다치면 떡 못 팔아.\"", "The owner shakes their head. \"If my customers get hurt, I can't sell rice cakes.\""]]]],
    [["\"요즘 젊은 사람들은 휴대폰 보고 찾아온다며?\" 사장님이 떡 접시를 내민다. \"우리 가게 소개 좀 써 줄 수 있어요?\"", "\"Young people find places on their phones, right?\" The owner pushes over a plate. \"Could you write something about the shop?\""],
      [["friend", 1, ["친구가 금방 글을 올린다. \"공사장 뒤 숨은 꿀떡집, 화살표 따라가세요.\" 저녁에 사진 보고 왔다는 손님이 둘.", "Your friend posts right away: \"Hidden honey rice cake shop behind the construction. Follow the arrows.\" Two customers show up that evening saying they saw it."]],
       [["직접 사진 찍어 동네 지도 앱에 올린다", "Take photos and post them on a local map app"], 1, ["김 나는 시루 사진이 제일 반응이 좋다. 사장님이 화면을 몇 번이고 넘겨 본다.", "The steaming rice cake pot photo gets the most likes. The owner keeps scrolling through it."]],
       [["\"글은 잘 못 써서요…\"", "\"I'm not much of a writer…\""], 0, ["\"괜찮아요, 떡이나 먹고 가.\" 사장님이 접시를 조금 더 민다.", "\"That's fine, just eat.\" The owner pushes the plate a little closer."]]]],
    [["아침 버스에서 내리니 가림막 앞에 줄이 서 있다. 박스 안내판 앞에서 사진 찍는 사람도 있다. 사장님이 앞치마 바람으로 뛰어나온다.", "Off the morning bus, there's a line in front of the fence. People are taking photos with the cardboard sign. The owner rushes out in an apron."],
      [[["앞치마를 빌려 포장을 돕는다", "Borrow an apron and help pack"], 1, ["떡 상자 마흔 개. 마지막 상자를 묶고 나니 사장님이 등을 두드린다.", "Forty boxes. When you tie the last one, the owner pats your back."]],
       [["줄 끝에 서서 차례를 기다린다", "Wait your turn at the end of the line"], 1, ["차례가 오자 사장님이 눈을 찡긋한다. \"우리 화살표 선생님 오셨네.\"", "When it's your turn, the owner winks. \"Ah, my arrow teacher's here.\""]],
       [["줄이 길어 다음에 오기로 한다", "The line's too long, come back later"], 0, ["멀리서 사장님이 손을 흔든다. 바빠서 잘 보이지도 않는다.", "The owner waves from afar, too busy to really see you."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.tram_tteok) K.bag.ITEMS.tram_tteok = { ic: "🍡", n: ["솔떡방 꿀떡", "Soltteokbang honey rice cakes"], price: 0, hp: 30, d: ["공사장 옆 떡집 사장님이 싸 준 꿀떡 한 팩. 먹으면 기운 +30.", "A pack of honey rice cakes from the shop by the construction site. +30 energy."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("tw:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("tram:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🚧 도안대로 공사 가림막 너머로 떡 찌는 김이 올라온다.", "🚧 Steam from a rice cake shop rises over the Doan-daero construction fence."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "tramwork"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("tram_tteok", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("공사장 옆 떡집", "The rice cake shop by the construction"));
      if (good) K.life?.add?.("social", 8);
      K.emit("tramwork", { step, good, done, warm: S.warm, friend: fr?.id || null });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🚧", color: "#d9a441", t: L("공사장 옆 떡집", "The rice cake shop by the construction"), m: L(`${S.step + 1}/${N}장, 도안`, `Chapter ${S.step + 1}/${N}, Doan`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "tramwork"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🚧 공사장 옆 떡집", "🚧 The rice cake shop by the construction"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("도안대로를 지날 때면 가림막의 박스 안내판이 아직 붙어 있다. 김 그림이 조금 바랬다.", "Passing Doan-daero, the cardboard sign is still on the fence. The drawn steam has faded a little."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 도안에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Doan and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("twO:" + S.step + a) - mix("twO:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "tramwork-done";
            p.append(el("p", null, res.gift ? L("가게 문을 닫을 무렵 사장님이 꿀떡 한 팩을 쥐여 준다. \"트램 생기면 그거 타고 또 와요.\"", "At closing, the owner presses a pack of honey rice cakes into your hands. \"When the tram opens, ride it here again.\"") : L("사장님이 바쁜 틈에 고개를 끄덕여 준다. 가림막 너머로 김이 계속 오른다.", "The owner nods at you between customers. Steam keeps rising over the fence.")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.tramwork = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
