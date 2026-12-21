/* campus-cottonquilt.js: ☁️ 할머니 솜이불. 중앙시장 골목 솜틀집 탁 사장님(지어낸 인물)과, 돌아가신 할머니의 목화솜 이불을 곧 태어날 아기 이불로 다시 틀어 달라는 젊은 부부를 돕는 시내 이야기 다섯 장.
   - 버스로 대전역, 중앙시장(station-market)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 낡은 솜이불, 2장 멈춘 솜틀 기계, 3장 솜 고르기, 4장 이불 홑청, 5장 아기 이불. 4장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 cotton_puff(사장님이 준 목화 한 송이, 버프).
   이벤트 cottonQuilt {step, good, done, warm}
   API: KRPG.cottonQuilt = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.cottonquilt.v1"  끄기 ?cottonquilt=0, 시험 ?cottonquiltany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]cottonquilt=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.cottonquilt.v1", ANY = /[?&]cottonquiltany=1\b/.test(location.search), PLACE = "station-market";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["중앙시장 이불 골목 끝, 하얀 먼지가 문틈으로 새어 나오는 솜틀집. 젊은 부부가 누렇게 바랜 솜이불을 안고 서 있다. \"할머니가 시집올 때 가져온 이불이래요. 아기 이불로 다시 틀 수 있을까요?\" 사장님이 솜을 한 줌 뜯어 비벼 본다.", "At the end of the bedding alley in the central market, white fluff drifts from a cotton-fluffing shop's door. A young couple holds a yellowed cotton quilt. \"It's the quilt Grandma brought when Grandma got married. Can it be remade into a baby quilt?\" The owner pulls off a pinch and rubs it."],
      [[["\"솜을 다시 틀면 새것처럼 돼요?\" 하고 묻는다", "Ask, \"Does re-fluffing make it like new?\""], 1, ["\"목화솜은 틀면 다시 숨을 쉬어. 오십 년 된 것도.\" 탁 사장님이 웃다가 기계 쪽을 본다. \"근데 기계가 말썽이야.\"", "\"Cotton breathes again once it's fluffed. Even fifty-year-old cotton.\" Owner Tak smiles, then glances at the machine. \"But the machine's acting up.\""]],
       [["부부에게 할머니 이야기를 묻는다", "Ask the couple about their grandmother"], 1, ["\"이 이불 덮고 다 컸어요. 할머니 냄새가 나요.\" 부부가 이불 귀퉁이 수놓인 이름을 보여 준다. 사장님이 조용히 듣는다.", "\"We grew up under this. It smells like Grandma.\" They show a name embroidered in the corner. The owner listens quietly."]],
       [["먼지가 많아 문 앞에서 돌아선다", "Turn back at the door, it's too dusty"], 0, ["하얀 솜 먼지가 햇빛에 반짝이며 골목으로 흩어진다.", "White fluff glitters in the sun as it scatters down the alley."]]]],
    [["솜틀 기계 앞. 큰 바퀴가 돌다 덜컥 멈춘다. 사장님: \"벨트가 자꾸 벗겨져. 기계 만든 데는 문 닫은 지 오래고.\"", "At the fluffing machine. The big wheel turns, then jerks to a stop. The owner: \"The belt keeps slipping off. The company that made it closed ages ago.\""],
      [[["두 바퀴가 나란한지 자를 대 보고 축을 맞춘다", "Lay a straightedge across both wheels and realign the shaft"], 1, ["바퀴 하나가 손가락 한 마디만큼 비틀어져 있다. 볼트를 풀어 맞추자 벨트가 제자리에서 돈다. 사장님이 \"삼 년 묵은 체증이 내려가네\" 한다.", "One wheel is off by a finger's width. Loosen the bolts, line it up, and the belt runs true. \"Three years of heartburn gone,\" says the owner."]],
       [["벨트 장력을 조절해 팽팽하게 맞춘다", "Adjust the belt tension until it's taut"], 1, ["너무 세게도, 느슨하게도 아니게. 기계가 고르게 돌기 시작한다. 사장님이 귀를 대고 \"이 소리야\" 한다.", "Not too tight, not too loose. The machine settles into an even hum. The owner leans in. \"That's the sound.\""]],
       [["벨트에 테이프를 감아 붙인다", "Wrap tape around the belt"], 0, ["몇 바퀴 못 가 테이프가 끊어져 날아간다. 사장님이 웃으며 테이프를 주워 온다.", "A few turns later the tape snaps and flies off. The owner laughs and picks it up."]]]],
    [["기계가 돈다. 그런데 오래된 솜 속에 누렇게 뭉친 덩어리가 섞여 있다. 사장님: \"다 넣으면 아기 이불이 무거워져. 골라내야 해.\"", "The machine runs. But the old cotton has yellow clumps mixed in. The owner: \"Put it all in and the baby quilt will be heavy. We have to pick those out.\""],
      [[["뭉친 솜은 골라 따로 두고, 모자란 만큼 새 목화솜을 섞자고 한다", "Set the clumps aside and blend in new cotton to make up the difference"], 1, ["할머니 솜과 새 솜이 기계를 지나며 하나가 된다. 사장님: \"반은 할머니, 반은 아기 거네.\"", "Grandma's cotton and the new cotton become one as they pass through. The owner: \"Half Grandma, half baby.\""]],
       [["부부에게 뭉친 솜 처리를 직접 정하게 한다", "Let the couple decide what to do with the clumps"], 1, ["부부가 뭉친 솜을 작은 베개 하나에 넣어 달라고 한다. \"할머니 몫으로 따로 두고 싶어요.\"", "The couple asks for the clumps to go into a small pillow. \"We want to keep that part for Grandma.\""]],
       [["뭉친 것까지 다 넣어 버린다", "Just throw everything in"], 0, ["틀어 나온 솜이 군데군데 울퉁불퉁하다. 사장님이 한숨을 쉬고 다시 고른다.", "The fluffed cotton comes out lumpy in spots. The owner sighs and starts sorting again."]]]],
    [["솜은 준비됐다. 이제 겉을 싸는 홑청이 필요하다. 부부: \"아기 피부에 닿는 거라 걱정돼요.\"", "The cotton is ready. Now it needs a cover. The couple: \"It'll touch the baby's skin, so we're worried.\""],
      [[["옆 가게에서 삶아 빤 순면 홑청을 고른다", "Pick a boiled, pure cotton cover from the shop next door"], 1, ["이불 가게 사장님이 \"아기용은 이거\" 하며 부드러운 거즈 면을 꺼낸다. 부부가 뺨에 대 본다.", "The bedding shop owner pulls out soft gauze cotton. \"This one's for babies.\" The couple presses it to their cheeks."]],
       ["friend", 1, ["친구가 할머니 이불 귀퉁이 이름 자수를 그대로 본떠 새 홑청에 수놓는다. 부부가 한참 말이 없다.", "Your friend copies the embroidered name from Grandma's quilt onto the new cover. The couple falls silent for a long moment."]],
       [["무늬가 화려한 합성 천을 고른다", "Pick a flashy synthetic fabric"], 0, ["사장님이 천을 비벼 보고 고개를 젓는다. \"아기는 땀이 많아서 안 돼.\"", "The owner rubs it and shakes their head. \"Babies sweat a lot. Won't do.\""]]]],
    [["몇 주 뒤. 부부가 아기를 안고 솜틀집에 왔다. 할머니 이름이 수놓인 작은 이불에 아기가 싸여 있다. 사장님이 기계를 멈추고 손을 턴다.", "A few weeks later, the couple returns with their baby, wrapped in a small quilt with Grandma's name embroidered on it. The owner stops the machine and dusts off their hands."],
      [[["아기 이불 끝을 살짝 만져 본다", "Gently touch the edge of the baby quilt"], 1, ["보송보송하다. 부부가 \"할머니가 안아 주는 것 같대요\" 한다. 사장님이 처음으로 크게 웃는다.", "It's fluffy and soft. \"It feels like Grandma's holding the baby,\" the couple says. The owner laughs out loud for the first time."]],
       [["사장님, 부부, 아기 사진을 솜틀 기계 앞에서 찍는다", "Photograph the owner, the couple, and the baby by the machine"], 1, ["사진은 솜틀집 벽 오래된 달력 옆에 붙는다. 사장님: \"기계도 같이 찍혔으니 기념이다.\"", "The photo goes up beside an old calendar on the shop wall. The owner: \"The machine's in it too. A keepsake.\""]],
       [["축하만 하고 바로 나온다", "Say congratulations and leave"], 0, ["골목 끝까지 기계 도는 소리가 따라온다.", "The hum of the machine follows you down the alley."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.cotton_puff) K.bag.ITEMS.cotton_puff = { ic: "☁️", n: ["목화 한 송이", "A cotton boll"], price: 0, buff: 10, d: ["솜틀집 사장님이 \"기계 고친 값\"이라며 준 마른 목화 한 송이. 들고 있으면 10분 동안 XP +10%.", "A dried cotton boll the shop owner gave you \"for fixing the machine.\" +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("cot:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("cottonquilt:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("☁️ 중앙시장 이불 골목에서 하얀 솜 먼지가 날린다.", "☁️ White fluff drifts out of the central market's bedding alley."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "cottonquilt"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("cotton_puff", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("할머니 솜이불", "Grandma's cotton quilt"));
      if (good) K.life?.add?.("social", 8);
      K.emit("cottonQuilt", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "☁️", color: "#94a3b8", t: L("할머니 솜이불", "Grandma's cotton quilt"), m: L(`${S.step + 1}/${N}장, 중앙시장`, `Chapter ${S.step + 1}/${N}, Central market`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "cottonquilt"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("☁️ 할머니 솜이불", "☁️ Grandma's cotton quilt"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("중앙시장 이불 골목을 지나면 솜틀 기계가 고르게 돈다. 벽에 붙은 아기 사진 옆에 새 사진이 하나 늘었다.", "Passing the bedding alley, the fluffing machine hums evenly. A new photo has joined the baby's on the wall."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 대전역, 중앙시장에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Daejeon Station and the central market and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orco:" + S.step + a) - mix("orco:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "cottonquilt-done";
            p.append(el("p", null, res.gift ? L("나서는데 사장님이 선반에서 마른 목화 한 송이를 꺼내 준다. \"기계 고친 값. 이게 다 저기서 시작돼.\"", "As you leave, the owner hands you a dried cotton boll from the shelf. \"For fixing the machine. It all starts with this.\"") : L("사장님이 솜 먼지를 털며 손을 흔든다. 기계 소리가 골목에 오래 남는다.", "The owner waves, shaking off fluff. The machine's hum lingers in the alley.")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.cottonQuilt = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
