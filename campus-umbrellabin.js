/* campus-umbrellabin.js: 🌂 돌아오는 우산. 노은역 앞 약국 함 약사님(지어낸 인물)이 놓아둔 나눔 우산통이 늘 비는 까닭을 찾고, 우산이 돌아오는 길을 만드는 시내 이야기 다섯 장.
   - 버스로 노은(noeun)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 빈 우산통, 2장 왜 안 돌아올까, 3장 꼬리표와 도장, 4장 다른 역과 잇기, 5장 비 오는 날. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 umbrella_tag(우산 꼬리표 첫 장, 버프).
   이벤트 umbrellaBin {step, good, done, warm}
   API: KRPG.umbrellaBin = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.umbrellabin.v1"  끄기 ?umbrellabin=0, 시험 ?umbrellabinany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]umbrellabin=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.umbrellabin.v1", ANY = /[?&]umbrellabinany=1\b/.test(location.search), PLACE = "noeun";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["노은역 출구 앞 약국. 비가 쏟아지는데 문 옆 \"나눔 우산\" 통에 우산이 하나도 없다. 약사님이 빈 통을 들여다보며 한숨을 쉰다. \"봄에 백 개 채웠는데.\"", "A pharmacy outside Noeun Station. Rain is pouring, and the \"Share an umbrella\" bin by the door is empty. The pharmacist peers into it and sighs. \"I filled it with a hundred this spring.\""],
      [[["\"몇 개나 돌아왔어요?\" 하고 묻는다", "Ask, \"How many came back?\""], 1, ["\"세 개.\" 함 약사님이 손가락 셋을 든다. \"다들 나쁜 사람은 아닐 텐데, 왜 안 돌아올까.\"", "\"Three.\" Pharmacist Ham holds up three fingers. \"People aren't bad. So why don't they come back?\""]],
       [["약국 처마 밑에서 비를 피하는 사람들에게 물어본다", "Ask the people sheltering under the pharmacy awning"], 1, ["\"빌렸는데 내린 역이 달라서 못 갖다 놨어요.\" \"집에 두고 잊어버렸어요.\" 약사님이 받아 적는다.", "\"I borrowed one, but I got off at a different station.\" \"I left it at home and forgot.\" The pharmacist writes it all down."]],
       [["\"요즘 우산 싸잖아요\" 하고 간다", "Say, \"Umbrellas are cheap these days,\" and go"], 0, ["약사님이 빈 통을 문 안으로 들여놓는다.", "The pharmacist pulls the empty bin inside."]]]],
    [["약사님이 받아 적은 쪽지를 펼친다. \"다른 역에서 내림\" 열한 번, \"잊어버림\" 아홉 번, \"돌려줄 데를 모름\" 일곱 번.", "The pharmacist spreads out the notes. \"Got off elsewhere\": eleven. \"Forgot\": nine. \"Didn't know where to return it\": seven."],
      [[["돌려받을 곳이 노은역 하나뿐인 게 문제라고, 반납할 데를 늘리자고 한다", "Point out the only return spot is Noeun, and suggest more drop-offs"], 1, ["\"그러네. 빌리는 데는 하나인데, 사람은 사방으로 가니까.\" 약사님이 지하철 노선도를 꺼내 동그라미를 친다.", "\"Right. One place to borrow, but people scatter everywhere.\" Pharmacist Ham pulls out a subway map and circles stations."]],
       [["우산에 \"어디에 돌려주세요\"를 적자고 한다", "Suggest writing \"where to return\" on the umbrellas"], 1, ["약사님이 우산 하나를 펼쳐 손잡이를 본다. \"아무것도 안 써 있네. 이러니 모르지.\"", "Pharmacist Ham opens one and checks the handle. \"Nothing written on it. No wonder.\""]],
       [["보증금 만 원을 받자고 한다", "Suggest a ten-thousand-won deposit"], 0, ["\"그럼 지갑 없는 학생이나 어르신은 비 맞고 가라고?\" 약사님이 고개를 젓는다.", "\"So students and elders without cash just get wet?\" Pharmacist Ham shakes their head."]]]],
    [["약사님: \"그럼 꼬리표를 달자. 근데 그냥 종이면 금방 버리겠지.\"", "The pharmacist: \"Let's tag them, then. But plain paper will just get tossed.\""],
      [[["돌려주면 도장을 찍고, 도장 다섯 개면 약국 비타민 한 병을 주는 꼬리표를 만든다", "Make tags that get a stamp on return, five stamps for a bottle of vitamins"], 1, ["꼬리표 뒷면에 동그라미 다섯 칸. 약사님이 도장을 꺼낸다. \"우산 돌려주러 일부러 오겠네.\"", "Five circles on the back of each tag. Pharmacist Ham pulls out a stamp. \"People will come just to return them.\""]],
       ["friend", 1, ["친구가 꼬리표에 우산 쓴 고양이 그림을 그린다. \"노은역으로 돌아와냥.\" 약사님이 웃다가 백 장을 주문한다.", "Your friend draws a cat holding an umbrella on the tag: \"Come back to Noeun, meow.\" The pharmacist laughs and orders a hundred."]],
       [["\"안 돌려주면 신고합니다\"라고 쓴다", "Write \"Unreturned umbrellas will be reported\""], 0, ["약사님이 꼬리표를 읽고 찡그린다. \"우산 빌려주면서 겁을 주면 쓰나.\"", "Pharmacist Ham reads it and frowns. \"You don't scare people while lending them an umbrella.\""]]]],
    [["꼬리표 단 우산 백 개. 이제 다른 역에도 반납할 곳이 있어야 한다. 약사님: \"지하철역마다 통을 둘 순 없고.\"", "A hundred tagged umbrellas. Now other stations need a drop-off. The pharmacist: \"I can't put a bin at every station.\""],
      [[["역 근처 약국들에 \"우산 받아 주는 약국\" 스티커를 붙여 달라고 같이 찾아간다", "Visit pharmacies near other stations and ask them to be \"umbrella return\" points"], 1, ["월평, 갈마, 시청역 앞 약국 넷이 스티커를 붙인다. 모인 우산은 금요일마다 노은으로 온다. 약사님 단톡방이 생긴다.", "Four pharmacies by Wolpyeong, Galma, and City Hall stations put up stickers. Collected umbrellas come back to Noeun every Friday. A pharmacists' group chat is born."]],
       [["역무실에 반납 바구니를 둘 수 있는지 묻는다", "Ask the station office if a return basket can go there"], 1, ["역무원님이 개찰구 옆 자리를 내준다. \"분실물로 들어오는 우산도 많아요. 같이 돌려 드릴게요.\"", "The station attendant offers a spot by the gates. \"Lots of umbrellas turn up as lost property. We'll send those back too.\""]],
       [["약사님이 매주 역마다 돌며 걷어 오시면 된다고 한다", "Suggest the pharmacist go around every station each week to collect them"], 0, ["\"약국은 누가 보고?\" 약사님이 웃으며 흰 가운을 가리킨다.", "\"And who minds the pharmacy?\" Pharmacist Ham laughs, pointing at their white coat."]]]],
    [["한 달 뒤 비 오는 아침. 노은역 앞 우산통이 꽉 차 있다. 한 사람이 우산을 꽂으며 쪽지를 건넨다. \"3년 전에 빌려 간 거예요. 꼬리표 보고 생각났어요.\"", "A rainy morning a month later. The bin outside Noeun Station is full. Someone slots an umbrella in and hands over a note. \"I borrowed this three years ago. The tags reminded me.\""],
      [[["쪽지를 약국 유리창에 붙이자고 한다", "Suggest taping the note to the pharmacy window"], 1, ["쪽지 옆에 다른 쪽지가 하나둘 붙는다. \"갈마역에서 반납했어요.\" \"도장 다섯 개 모았어요!\" 약사님이 비타민 병을 꺼낸다.", "More notes join it: \"Returned at Galma.\" \"Got all five stamps!\" The pharmacist takes out a vitamin bottle."]],
       [["우산을 하나 빌려 가고 꼬리표 첫 도장을 받는다", "Borrow one yourself and get the first stamp"], 1, ["약사님이 꼬리표 첫 칸에 도장을 꾹 찍는다. \"학생 덕에 생긴 거니까, 1번 손님.\"", "Pharmacist Ham presses the stamp into the first circle. \"You made this happen, so you're customer number one.\""]],
       [["비가 오니 바로 지하철을 탄다", "It's raining, so head straight into the subway"], 0, ["계단을 내려가는데 뒤에서 우산 펴는 소리가 연달아 난다.", "Going down the stairs, you hear umbrellas popping open behind you."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.umbrella_tag) K.bag.ITEMS.umbrella_tag = { ic: "🌂", n: ["우산 꼬리표 첫 장", "The first umbrella tag"], price: 0, buff: 10, d: ["노은역 나눔 우산 꼬리표 1번. 첫 칸에 약국 도장이 찍혀 있다. 들고 있으면 10분 동안 XP +10%.", "Tag number 1 from the Noeun share umbrellas, with the pharmacy stamp in the first circle. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("umb:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("umbrellabin:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🌂 노은역 앞 약국 문 옆 우산통이 눈에 들어온다.", "🌂 The umbrella bin by the pharmacy door outside Noeun Station catches your eye."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "umbrellabin"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("umbrella_tag", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("돌아오는 우산", "The umbrellas that come back"));
      if (good) K.life?.add?.("social", 8);
      K.emit("umbrellaBin", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🌂", color: "#60a5fa", t: L("돌아오는 우산", "The umbrellas that come back"), m: L(`${S.step + 1}/${N}장, 노은`, `Chapter ${S.step + 1}/${N}, Noeun`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "umbrellabin"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🌂 돌아오는 우산", "🌂 The umbrellas that come back"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("노은역 앞 약국 우산통이 오늘도 반쯤 차 있다. 유리창에 반납 쪽지가 빼곡하다.", "The umbrella bin outside Noeun Station is half full again today. Return notes cover the pharmacy window."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 노은에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Noeun and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orum:" + S.step + a) - mix("orum:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "umbrellabin-done";
            p.append(el("p", null, res.gift ? L("약사님이 도장 찍힌 꼬리표 1번을 우산에서 떼어 건넨다. \"1번은 학생이 간직해요. 우산은 또 돌아올 테니까.\"", "The pharmacist unclips tag number 1, stamped, and hands it to you. \"Keep number one. The umbrella will come back anyway.\"") : L("약사님이 우산통을 문 앞에 내놓고 손을 흔든다.", "The pharmacist sets the bin out by the door and waves.")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.umbrellaBin = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
