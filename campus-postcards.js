/* campus-postcards.js: ✉️ 부치지 못한 엽서. 신성동 골목 작은 문방구 할머니(지어낸 인물)가 삼십 년 전 팔고 남은 그림엽서 상자에서, 써 놓고 부치지 못한 엽서 한 장을 찾아 주인을 찾아 주는 시내 이야기 다섯 장.
   - 버스로 도룡 신성(doryong-sinseong)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 엽서 상자, 2장 삐뚤빼뚤한 주소, 3장 우체국 창구, 4장 엑스포 다리의 연구원, 5장 다시 쓰는 엽서. 3장 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 expo_postcard(덤으로 받은 그림엽서, 버프).
   이벤트 postcards {step, good, done, warm}
   API: KRPG.postcards = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.postcards.v1"  끄기 ?postcards=0, 시험 ?postcardsany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]postcards=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.postcards.v1", ANY = /[?&]postcardsany=1\b/.test(location.search), PLACE = "doryong-sinseong";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["신성동 골목 안쪽 작은 문방구. 할머니가 가게 정리를 하다 먼지 쌓인 상자를 연다. 삼십 년 전 동네 풍경 그림엽서가 한가득이다. \"이거 다 버려야 하나 싶어서.\"", "A tiny stationery shop down a Sinseong-dong alley. While tidying up, the owner opens a dusty box full of thirty-year-old picture postcards of the neighborhood. \"I was thinking of throwing all this out.\""],
      [[["\"한 장씩 같이 봐도 돼요?\"", "\"Mind if we look through them together?\""], 1, ["할머니가 의자를 내준다. 엽서를 넘기다 손이 멈춘다. 한 장에 연필 글씨가 빼곡하다. 우표까지 붙어 있는데 부치지 않은 엽서다.", "The owner pulls up a stool. Flipping through, the owner stops. One card is covered in pencil writing, stamped but never mailed."]],
       [["\"중고 장터에 올리면 팔릴 거예요.\"", "\"These would sell online.\""], 0, ["\"그럴까.\" 할머니가 상자를 닫으려다, 맨 위 한 장을 집어 든다. 글씨가 빼곡한 엽서다.", "\"Maybe.\" The owner starts to close the box, then picks up the top card. It's covered in writing."]],
       [["상자 먼지부터 털어 드린다", "Dust off the box for them"], 1, ["먼지를 털자 엽서 한 장이 툭 떨어진다. 연필 글씨에 우표까지 붙은, 부치지 않은 엽서.", "As you dust, a card slips out: pencil writing, a stamp, never sent."]]]],
    [["엽서에는 '다음에 또 같이 오자. 꼭 답장해'라고 적혀 있다. 받는 사람 주소는 '신성동 연구단지 아파트 3동, 민호에게'. 동 번호 말고는 번지가 번져 안 보인다.", "The card reads, 'Let's come again. Write back for sure.' It's addressed to 'Minho, Building 3, research complex apartments, Sinseong-dong.' The rest of the address has smudged."],
      [[["\"그 아파트가 아직 있는지 지도로 찾아볼게요.\"", "\"Let me check a map to see if those apartments still exist.\""], 1, ["지도를 보던 할머니가 손뼉을 친다. \"이름은 바뀌었어도 그 자리 그대로야. 3동도 있네.\"", "The owner claps as you show them the map. \"The name changed but it's the same spot. Building 3 is still there.\""]],
       [["\"삼십 년 전이면 찾기 어려워요.\"", "\"Thirty years ago? That'll be hard to trace.\""], 0, ["할머니가 엽서를 쓰다듬는다. \"그렇겠지. 그래도 아까워서.\"", "The owner smooths the card. \"I suppose. It just feels like a waste.\""]],
       [["보낸 사람 이름을 같이 읽어 본다", "Read the sender's name together"], 1, ["끝에 '은지가'라고 적혀 있다. 할머니 눈이 커진다. \"은지? 우리 가게 단골이던 꼬마가 은지였는데.\"", "It's signed 'Eunji.' Their eyes widen. \"Eunji? A little regular of mine was named Eunji.\""]]]],
    [["아파트 관리실은 주민 정보를 알려 줄 수 없다고 한다. 우체국 창구에 가 보기로 한다. \"오래된 엽서는 어떻게 되나요?\"", "The apartment office can't share resident info. You try the post office counter. \"What happens to really old postcards?\""],
      [[["사정을 차근차근 설명한다", "Explain the whole story patiently"], 1, ["직원이 웃는다. \"직접 전해 드리긴 어려워도, 관리실 게시판에 '이 엽서 주인을 찾습니다' 붙여 보세요. 그런 일 가끔 있어요.\"", "The clerk smiles. \"We can't deliver it ourselves, but try a 'looking for the owner' notice on the apartment board. It happens now and then.\""]],
       ["friend", 1, ["친구가 게시판에 붙일 안내문을 예쁘게 꾸며 준다. 엽서 사진을 넣자 꽤 그럴듯하다.", "Your friend designs a lovely notice for the board. With a photo of the card, it looks great."]],
       [["\"그냥 우체통에 넣으면 안 돼요?\"", "\"Can't I just drop it in a mailbox?\""], 0, ["\"주소가 불분명하면 돌아와요.\" 직원이 고개를 젓는다. 게시판에 붙여 보라는 말을 덧붙인다.", "\"It'll come back with an unclear address.\" The clerk shakes their head, then suggests a notice on the board."]]]],
    [["게시판 안내문을 보고 연락이 왔다. 엑스포 다리에서 만나기로 한다. 나온 사람은 연구소 출입증을 목에 건 중년 연구원. \"제가 3동 민호예요. 은지는 제 짝꿍이었어요.\"", "Someone called about the notice. You meet at the Expo Bridge: a middle-aged researcher with an institute badge. \"I'm Minho from Building 3. Eunji was my best friend back then.\""],
      [[["엽서를 두 손으로 건넨다", "Hand over the card with both hands"], 1, ["연구원이 엽서를 읽다 웃음을 터뜨린다. \"과학 공원 놀이 열차 또 같이 타자고 했는데 은지가 이사 갔어요. 답장을 못 했죠.\"", "Minho reads it and laughs. \"We promised to ride the science park train again, but Eunji moved away. I never wrote back.\""]],
       [["\"왜 연락이 끊겼어요?\" 먼저 묻는다", "Ask right away why they lost touch"], 0, ["연구원이 잠시 머뭇거린다. \"아이들이 그렇죠, 뭐.\" 엽서를 받아 들고 한참 본다.", "Minho hesitates. \"Kids, you know.\" Minho takes the card and stares at it a long while."]],
       [["문방구 할머니 이야기부터 전한다", "Start by telling them about the shop owner"], 1, ["\"그 문방구 아직 있어요?\" 연구원 눈이 커진다. \"우리 둘이 거기서 이 엽서 샀어요!\"", "\"That shop's still there?\" Their eyes go wide. \"We bought this card there together!\""]]]],
    [["문방구에 셋이 모였다. 연구원이 새 엽서를 고른다. \"은지 연락처를 수소문했어요. 삼십 년 늦은 답장을 쓰려고요.\" 할머니가 우표를 내민다.", "The three of you gather at the shop. The researcher picks out a new card. \"I tracked down Eunji's contact. I'm writing a reply, thirty years late.\" The owner holds out a stamp."],
      [[["\"첫 줄은 '다음에 또 같이 오자'로 해요.\"", "\"Start with 'Let's come again.'\""], 1, ["연구원이 웃으며 그대로 적는다. 할머니가 엽서에 가게 도장을 꾹 찍어 준다.", "Minho writes it down, grinning. The owner presses the shop's stamp onto the card."]],
       [["나도 한 장 사서 누군가에게 쓴다", "Buy a card yourself and write to someone"], 1, ["할머니가 덤으로 한 장 더 준다. \"학생도 나중에 이런 거 찾게 될 거야.\"", "The owner throws in an extra card. \"You'll find something like this someday too.\""]],
       [["사진만 찍고 먼저 나온다", "Snap a photo and head out first"], 0, ["가게 문 종이 딸랑 울린다. 안에서 웃음소리가 들린다.", "The shop bell jingles behind you. Laughter drifts out."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.expo_postcard) K.bag.ITEMS.expo_postcard = { ic: "✉️", n: ["그림엽서", "Picture postcard"], price: 0, buff: 10, d: ["문방구 할머니가 덤으로 준 옛 그림엽서. 누구에게 쓸지 아직 못 정했다. 들고 있으면 10분 동안 XP +10%.", "An old picture postcard the shop owner threw in. You haven't decided who to write to yet. Hold it for +10% XP for 10 minutes."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("pc:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("postc:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("✉️ 신성동 골목 문방구 앞에 엽서 상자가 나와 있다.", "✉️ A box of postcards sits outside a Sinseong-dong stationery shop."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "postcards"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("expo_postcard", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("부치지 못한 엽서", "The unsent postcard"));
      if (good) K.life?.add?.("social", 8);
      K.emit("postcards", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "✉️", color: "#c99a6b", t: L("부치지 못한 엽서", "The unsent postcard"), m: L(`${S.step + 1}/${N}장, 도룡 신성`, `Chapter ${S.step + 1}/${N}, Doryong`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "postcards"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("✉️ 부치지 못한 엽서", "✉️ The unsent postcard"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("신성동 문방구 창에 엽서 두 장이 나란히 붙어 있다. 삼십 년 전 것과 지난주 것.", "Two postcards hang side by side in the Sinseong-dong shop window: one from thirty years ago, one from last week."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 도룡 신성에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Doryong and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orP:" + S.step + a) - mix("orP:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "postcards-done";
            p.append(el("p", null, res.gift ? L("할머니가 덤으로 준 그림엽서 한 장을 가방에 넣었다. \"학생도 언젠가 부칠 데가 생길 거야.\"", "You tuck the extra picture postcard into your bag. \"You'll have somewhere to send it someday.\"") : L("문방구 종이 딸랑 울린다. 연구원이 엽서를 우체통에 넣는다.", "The shop bell jingles. The researcher drops the card into the mailbox.")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.postcards = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
