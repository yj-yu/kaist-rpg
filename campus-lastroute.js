/* campus-lastroute.js: 📮 집배원의 마지막 달. 유성 온천 족욕장 옆에서 만난 정년을 앞둔 집배원 강 반장님(지어낸 인물)과 마지막 배달을 함께하는 시내 이야기 다섯 장.
   - 버스로 유성 온천(yuseong-center)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 족욕장, 2장 헐린 집 주소, 3장 빗속 배달, 4장 인사 쪽지, 5장 마지막 날.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 post_stamp(반장님 기념 우표, 버프).
   이벤트 lastRoute {step, good, done, warm}
   API: KRPG.lastRoute = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.lastroute.v1"  끄기 ?lastroute=0, 시험 ?lastrouteany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]lastroute=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.lastroute.v1", ANY = /[?&]lastrouteany=1\b/.test(location.search), PLACE = "yuseong-center";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["유성 온천 족욕장 옆. 빨간 오토바이를 세운 집배원님이 족욕장 가장자리에 앉아 우편 가방을 정리한다. 가방에 \"마지막 달\"이라고 쓴 종이가 꽂혀 있다.", "By the Yuseong foot bath. A mail carrier has parked their red motorbike and sits on the edge, sorting their bag. A note tucked in it says \"Last month.\""],
      [[["\"마지막 달이요?\"", "\"Last month?\""], 1, ["\"다음 달에 정년이에요. 이 동네만 스물여섯 해.\" 집배원 강 반장님이 웃는다.", "\"I retire next month. Twenty-six years on this route.\" Carrier Kang smiles."]],
       [["떨어진 엽서를 주워 드린다", "Pick up a postcard Carrier Kang dropped"], 1, ["\"아이고, 이거 없어지면 큰일 나요.\" 엽서엔 서툰 글씨로 \"할머니 생신 축하해요\".", "\"Oh, losing that would be a disaster.\" The postcard says, in clumsy handwriting, \"Happy birthday, Grandma.\""]],
       [["족욕만 하고 간다", "Just soak your feet and go"], 0, ["오토바이 소리가 골목으로 멀어진다.", "The motorbike puts off down the alley."]]]],
    [["반장님이 주소 하나를 들고 고개를 갸웃한다. \"이 집이 헐리고 빌라가 섰는데, 받는 분 이름이 명단에 없네.\"", "Carrier Kang frowns at an address. \"This house was torn down for a villa. The name isn't on the list.\""],
      [[["관리실에 물어보자고 한다", "Suggest asking the building office"], 1, ["관리원님이 안다. \"그 할머니? 3층 자녀 집으로 들어가셨어요.\" 편지가 제자리를 찾는다.", "The manager knows. \"That grandma? Moved in with their kid's family on the third floor.\" The letter finds its home."]],
       [["\"반송하시면 되잖아요.\"", "\"Just return it to sender.\""], 0, ["\"그게 제일 쉽죠.\" 반장님이 편지를 오래 내려다본다.", "\"That's the easy way.\" Carrier Kang looks at the letter for a long time."]],
       [["옆 가게 사장님께 물어본다", "Ask the shop owner next door"], 1, ["\"아, 그 할머니 매일 아침 여기 커피 드시러 와요.\" 내일 아침 가게에 맡기기로 한다.", "\"Oh, that grandma comes here for coffee every morning.\" You leave it at the shop for tomorrow."]]]],
    [["비가 온다. 반장님 오토바이가 시동이 안 걸린다. 남은 편지는 스무 통. \"걸어서 돌면 저녁이겠네.\"", "It's raining. Their motorbike won't start. Twenty letters left. \"On foot, that'll take till evening.\""],
      [[["우산 받치고 같이 걸어서 돈다", "Hold the umbrella and walk the route with them"], 1, ["골목마다 반장님 이름을 부르는 사람이 있다. \"강 반장, 커피 한 잔 하고 가!\" 스무 통이 금방이다.", "In every alley someone calls their name. \"Chief Kang, have a coffee!\" Twenty letters go by fast."]],
       [["택시를 불러 드린다", "Call them a taxi"], 0, ["\"우편물은 택시로 못 다녀요.\" 반장님이 웃으며 우비를 꺼낸다.", "\"Mail can't ride in taxis.\" Carrier Kang laughs and pulls out a raincoat."]],
       [["오토바이 플러그를 봐 드린다", "Check the motorbike's spark plug"], 1, ["젖은 플러그를 닦으니 부르릉. \"카이스트는 다르네!\" 반장님이 엄지를 든다.", "You dry the wet plug and it roars. \"KAIST, I tell you!\" Carrier Kang gives a thumbs-up."]]]],
    [["반장님이 마지막 주에 동네 사람들에게 인사 쪽지를 돌리고 싶다고 한다. \"뭐라고 쓰지. 글은 영 자신이 없어.\"", "Carrier Kang wants to hand out goodbye notes to the neighborhood in their last week. \"What do I write? I'm no good with words.\""],
      [[["\"그동안 문 열어 주셔서 고마웠습니다\"", "\"Thank you for opening your doors all these years\""], 1, ["반장님이 소리 내어 읽고 고개를 끄덕인다. \"내 말이 딱 그거야.\"", "Carrier Kang reads it aloud and nods. \"That's exactly what I mean.\""]],
       [["긴 시를 써 드린다", "Write them a long poem"], 0, ["\"이거… 내가 쓴 거라고 하면 아무도 안 믿겠는데.\" 반장님이 머리를 긁는다.", "\"Nobody'll believe I wrote this.\" Carrier Kang scratches their head."]],
       [["반장님이 직접 쓰게 옆에서 받아 적어 드린다", "Take dictation so the words are theirs"], 1, ["\"스물여섯 해 동안 개한테 세 번 물렸지만…\" 반장님 말 그대로 적는다. 다 쓰고 둘 다 웃는다.", "\"Bitten by dogs three times in twenty-six years, but…\" You write it word for word. You both laugh when it's done."]]]],
    [["마지막 날 오후, 족욕장. 동네 사람들이 하나둘 모인다. 누가 케이크를 들고 왔고, 꼬마가 손 편지를 내민다. 반장님이 우편 가방을 내려놓는다.", "Last afternoon, the foot bath. Neighbors gather one by one. Someone brought a cake; a kid holds out a handwritten letter. Carrier Kang sets their mailbag down."],
      [[["사람들 사이에서 같이 박수를 친다", "Clap along with everyone"], 1, ["반장님이 꼬마 편지를 받아 든다. \"이건 내가 받는 첫 편지네.\" 다들 웃는데 몇은 눈가를 닦는다.", "Carrier Kang takes the kid's letter. \"First letter anyone's ever delivered to me.\" Everyone laughs; a few wipe their eyes."]],
       [["단체 사진을 찍어 드린다", "Take a group photo"], 1, ["빨간 오토바이를 가운데 두고 스무 명이 넘게 선다. 반장님이 사진을 자기한테도 보내 달라며 주소를 적어 준다.", "Twenty-some people around the red motorbike. Carrier Kang writes down their address so you can mail them a copy."]],
       [["멀리서 보다 조용히 간다", "Watch from afar and slip away"], 0, ["뒤에서 박수 소리가 들린다.", "Applause rises behind you."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.post_stamp) K.bag.ITEMS.post_stamp = { ic: "📮", n: ["반장님의 기념 우표", "Chief Kang's keepsake stamp"], price: 0, buff: 10, d: ["집배원 강 반장님이 정년 날 건넨 기념 우표. 들고 있으면 10분 동안 XP +10%.", "A keepsake stamp from Carrier Kang on their last day. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("tw:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("route:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("📮 족욕장 옆에 빨간 집배원 오토바이가 서 있다.", "📮 A red mail carrier's motorbike is parked by the foot bath."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "lastroute"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("post_stamp", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("집배원의 마지막 달", "The mail carrier's last month"));
      if (good) K.life?.add?.("social", 8);
      K.emit("lastRoute", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "📮", color: "#c9473f", t: L("집배원의 마지막 달", "The mail carrier's last month"), m: L(`${S.step + 1}/${N}장, 유성 온천`, `Chapter ${S.step + 1}/${N}, Yuseong`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "lastroute"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("📮 집배원의 마지막 달", "📮 The mail carrier's last month"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("유성 족욕장을 지날 때면 빨간 오토바이 소리가 들리는 것 같다. 새 집배원도 이제 이름을 불러 준다.", "Passing the Yuseong foot bath, you almost hear the red motorbike. The new carrier calls people by name now too."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 유성 온천에 내리다 보면 또 마주칠 거예요. (${S.step}/${N}장)`, `Take the bus to Yuseong and you'll run into them again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("lrO:" + S.step + a) - mix("lrO:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "lastroute-done";
            p.append(el("p", null, res.gift ? L("헤어질 때 반장님이 기념 우표 한 장을 건넨다. \"편지 쓸 일 있으면 이거 붙여요. 내가 마지막으로 주는 배달이에요.\"", "As you part, Carrier Kang hands you a keepsake stamp. \"Use it when you write someone. My last delivery.\"") : L("반장님이 오토바이 경적을 짧게 두 번 울리고 떠난다.", "Carrier Kang taps the motorbike horn twice and rides off.")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.lastRoute = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
