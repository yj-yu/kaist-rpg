/* campus-doorbag.js: 🍰 현관 앞 가방. 유성 봉명동 아파트에서 위탁 가정 석 달째인 열세 살 새솔은 늘 현관 앞에 가방을 싸 둔다. 위탁 엄마 은정(모두 지어낸 인물)과, 복지관 소개로 수학을 봐 주러 온 주인공이 새솔의 첫 생일을 함께 맞는 시내 이야기 다섯 장.
   - 버스로 유성(yuseong-center)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 현관 앞 가방, 2장 작은 좋은 날, 3장 보낼 수 있는 편지, 4장 촛불 앞에서, 5장 선반 위 한 가지. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 cake_candle(새솔의 초 한 자루, 버프).
   이벤트 doorBag {step, good, done, warm}
   API: KRPG.doorBag = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.doorbag.v1"  끄기 ?doorbag=0, 시험 ?doorbagany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]doorbag=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.doorbag.v1", ANY = /[?&]doorbagany=1\b/.test(location.search), PLACE = "yuseong-center";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["유성 봉명동 아파트, 화요일 저녁 수학 시간. 현관 앞에 배낭 하나가 늘 지퍼를 잠근 채 서 있다. 열세 살 새솔이 문제집을 펴다 말고 그 가방을 힐끔 본다. 부엌에서 위탁 엄마 은정이 작게 말한다. \"석 달째 저래요. 잘 때도 저기 둬요. 풀자고 하면 안 된대요.\"", "An apartment in Bongmyeong-dong, Yuseong, Tuesday evening math tutoring. By the front door, a backpack always stands zipped shut. Thirteen-year-old Saesol opens a workbook, then glances at the bag. From the kitchen, foster mom Eunjeong says quietly, \"Three months like that. It stays there even at night. When I suggest unpacking, the answer's no.\""],
      [[["가방 이야기는 꺼내지 않고, 새솔에게 문제 대신 요즘 좋아하는 걸 하나 묻는다", "Leave the bag alone and ask Saesol about one thing they like these days instead of a problem"], 1, ["새솔이 머뭇거린다. \"고양이 영상이요. 치즈색.\" 휴대폰을 보여 준다. 고양이가 상자에 들어갔다 나왔다 한다. \"얘도 상자에서 안 나와요. 근데 밥은 먹어요.\" 처음으로 새솔이 웃는다. 그날 문제는 세 개만 푼다.", "Saesol hesitates. \"Cat videos. Orange ones.\" They show you their phone: a cat going in and out of a box. \"This one won't come out of the box either. But it eats.\" Saesol smiles for the first time. You only get through three problems that night."]],
       [["은정에게, 위탁 상담원께 현관 가방 이야기를 여쭤보면 어떨지 조용히 말한다", "Quietly suggest Eunjeong ask the foster care caseworker about the bag"], 1, ["다음 주 은정이 전한다. \"상담원님이 그러는데, 처음 온 아이들한테 흔한 일이래요. 언제든 떠날 수 있게, 아니 떠나게 될까 봐. 풀라고 하지 말고, 그냥 두래요. 스스로 풀 때까지.\" 은정이 현관 가방 옆에 작은 의자 하나를 놓는다. 가방이 넘어지지 않게.", "The next week Eunjeong reports back. \"The caseworker said it's common for kids who've just arrived. Ready to leave any time, or afraid they'll be made to. Don't tell them to unpack. Just leave it, until they do it themselves.\" Eunjeong sets a small stool beside the bag so it won't tip over."]],
       [["가방이 무거워 보이니 짐을 같이 풀어서 방에 정리해 주자고 한다", "Say the bag looks heavy, so help unpack it into their room"], 0, ["지퍼에 손이 닿는 순간 새솔이 가방을 낚아챈다. 방문이 닫힌다. 그날 수학 시간은 거기서 끝난다. 다음 주, 가방은 현관이 아니라 새솔 방 침대 밑으로 들어가 있다.", "The moment your hand touches the zipper, Saesol snatches the bag. A door shuts. Tutoring ends there. The next week the bag isn't by the front door anymore. It's under Saesol's bed."]]]],
    [["은정이 달력을 가리킨다. 다음 주 토요일, 새솔의 열세 번째 생일. 은정은 들떠 있다. \"풍선도 달고 반 친구들도 부를까 해요.\" 새솔이 문제집에서 고개를 든다. \"생일 같은 거 필요 없어요. 한 번도 안 했어요.\"", "Eunjeong points at the calendar: next Saturday, Saesol's thirteenth birthday. Eunjeong is excited. \"I'm thinking balloons, inviting kids from class.\" Saesol looks up from the workbook. \"I don't need a birthday. I've never had one.\""],
      [[["새솔에게 '작고 괜찮은 하루'면 어떤 모습일지 직접 고르게 하자고 한다", "Suggest letting Saesol pick what a \"small, okay day\" would look like"], 1, ["새솔이 종이에 적는다. '사람 셋 이하. 노래 안 부르기. 고양이 케이크.' 은정이 웃음을 참으며 읽는다. \"고양이 케이크는 어디서 사지?\" 새솔이 처음으로 은정 쪽으로 몸을 돌린다. \"제가 찾아볼게요.\"", "Saesol writes on paper: \"Three people or fewer. No singing. A cat cake.\" Eunjeong reads it, holding back a laugh. \"Where do you buy a cat cake?\" For the first time Saesol turns toward Eunjeong. \"I'll look it up.\""]],
       [["유성 시장 빵집에 케이크 맛을 새솔이 직접 고르러 가 보자고 한다", "Suggest going to a Yuseong market bakery so Saesol can pick the cake flavor themselves"], 1, ["빵집 진열장 앞에서 새솔이 십 분을 서 있다. 초코, 딸기 생크림, 고구마. \"이거 다 먹어 본 적 없어요.\" 빵집 사장님이 작은 시식 조각 셋을 내준다. 새솔은 고구마를 고른다. \"할머니가 쪄 주던 맛이에요.\"", "In front of the bakery display, Saesol stands ten minutes: chocolate, strawberry cream, sweet potato. \"I've never had any of these.\" The baker sets out three tiny tasting pieces. Saesol picks sweet potato. \"It tastes like what Grandma used to steam.\""]],
       [["새솔 몰래 반 친구들을 불러 깜짝 파티를 하자고 한다", "Suggest secretly inviting classmates for a surprise party"], 0, ["토요일, 문을 연 새솔 앞에 아이들 열 명과 풍선. \"생일 축하해!\" 새솔이 얼어붙는다. 다음 날 반에 소문이 돈다. '쟤 위탁 가정이래.' 새솔은 월요일에 학교를 안 간다.", "Saturday, Saesol opens the door to ten kids and balloons. \"Happy birthday!\" Saesol freezes. The next day a rumor spreads in class: \"That kid's in foster care.\" Saesol skips school Monday."]]]],
    [["생일 사흘 전. 새솔이 수학 문제집 사이에 쪽지를 끼워 둔다. '엄마한테 생일 날 연락할 수 있어요? 진짜 엄마요.' 은정이 쪽지를 읽고 한참 창밖을 본다. 새솔의 엄마는 지금 아이를 만날 수 없는 사정이다.", "Three days before the birthday, Saesol tucks a note into the workbook: \"Can I contact my mom on my birthday? My real mom.\" Eunjeong reads it and looks out the window a long time. Saesol's mom isn't able to see Saesol right now."],
      [[["상담원께, 기관을 거쳐 편지는 전할 수 있는지 함께 여쭤보자고 한다", "Suggest asking the caseworker together whether a letter can be passed on through the agency"], 1, ["상담원이 답한다. \"편지는 저희가 전해 드릴 수 있어요. 답장은 약속 못 해요.\" 새솔이 고개를 끄덕인다. \"알아요. 그래도 쓸래요.\" 그날 밤 새솔 방에 늦게까지 불이 켜져 있다.", "The caseworker replies, \"We can pass a letter on. We can't promise a reply.\" Saesol nods. \"I know. I'll still write.\" That night the light in Saesol's room stays on late."]],
       ["friend", 1, ["친구가 작은 녹음기를 빌려준다. \"글이 어려우면 목소리로 남겨도 돼.\" 새솔이 방에 들어가 삼십 분 뒤 나온다. \"고양이 이야기만 했어요. 다른 건 못 하겠어서.\" 친구가 말한다. \"그거면 돼. 잘 지낸다는 얘기니까.\" 녹음 파일은 상담원에게 간다.", "Your friend lends a small voice recorder. \"If writing is hard, you can leave it in your voice.\" Saesol goes into their room and comes out thirty minutes later. \"I only talked about the cat videos. Couldn't do the rest.\" Your friend says, \"That's enough. It tells your mom you're doing okay.\" The file goes to the caseworker."]],
       [["생일엔 엄마가 분명 연락 올 거라고 새솔을 안심시킨다", "Reassure Saesol that their mom is sure to get in touch on the birthday"], 0, ["생일 날 새솔은 휴대폰을 손에서 놓지 않는다. 저녁이 되어도 아무 연락이 없다. 새솔이 휴대폰을 엎어 놓는다. \"거봐요. 원래 이래요.\"", "On the birthday Saesol never lets go of the phone. By evening, nothing. Saesol turns the phone face down. \"See? It's always like this.\""]]]],
    [["토요일 저녁. 식탁 위 고구마 케이크, 고양이 모양 초 하나. 은정, 주인공, 새솔. 셋이다. 은정이 초에 불을 붙인다. 새솔이 불꽃을 보다가 갑자기 일어선다. 현관 가방을 메고 뛰쳐나간다. 유성천 쪽이다.", "Saturday evening. On the table: a sweet potato cake, a single cat-shaped candle. Eunjeong, you, Saesol. Three. Eunjeong lights the candle. Saesol stares at the flame, suddenly stands, shoulders the backpack by the door and runs out, toward the Yuseongcheon."],
      [[["거리를 두고 따라가, 유성천 둔치 벤치 몇 칸 떨어진 자리에 말없이 앉는다", "Follow at a distance and sit silently a few benches away on the Yuseongcheon bank"], 1, ["십 분. 새솔은 가방을 끌어안고 물만 본다. 이십 분. 새솔이 말한다. \"촛불 보니까 무서웠어요. 좋으면 끝날까 봐.\" 주인공은 대답 대신 고개만 끄덕인다. 새솔이 일어난다. \"케이크 아직 있어요?\"", "Ten minutes. Saesol hugs the bag and watches the water. Twenty. Saesol speaks. \"The candle scared me. If it's good, it might end.\" Instead of answering, you just nod. Saesol stands up. \"Is the cake still there?\""]],
       [["은정이 새솔에게 문자를 보내게 한다. '케이크는 기다릴게. 천천히 와.'", "Have Eunjeong text Saesol: \"The cake will wait. Take your time.\""], 1, ["답이 없다. 한 시간 뒤 현관문이 열린다. 새솔이 가방을 멘 채 들어온다. 식탁 위 케이크에는 아무도 손대지 않았다. 초는 꺼져 있고, 새 초 하나가 옆에 놓여 있다. 새솔이 그 초를 집어 든다. \"이번엔 제가 붙일게요.\"", "No reply. An hour later the front door opens. Saesol comes in, still wearing the backpack. No one has touched the cake. The candle's out; a new one sits beside it. Saesol picks it up. \"This time I'll light it.\""]],
       [["새솔을 따라가 어디 가냐고, 은정 마음도 생각하라고 다그친다", "Go after Saesol and demand where they're going, telling them to think of Eunjeong's feelings"], 0, ["새솔이 더 빨리 걷는다. 은정이 경찰에 전화를 건다. 밤 열한 시, 경찰차를 타고 돌아온 새솔이 가방을 멘 채 방문을 잠근다. 케이크는 그대로 냉장고에 들어간다.", "Saesol walks faster. Eunjeong calls the police. At 11 p.m. Saesol comes back in a patrol car, locks their door, backpack still on. The cake goes into the fridge untouched."]]]],
    [["두 주 뒤 화요일 수학 시간. 현관 앞에 가방이 그대로 있다. 그런데 조금 홀쭉하다. 새솔 방 선반 위에 처음 보는 게 하나 놓여 있다.", "Two weeks later, Tuesday tutoring. The backpack is still by the door, but a little flatter. On the shelf in Saesol's room sits something you haven't seen before."],
      [[["선반 위 물건이 뭔지 묻지 않고, 새솔이 먼저 이야기할 때까지 기다린다", "Don't ask what's on the shelf; wait until Saesol brings it up"], 1, ["문제 다섯 개를 풀고 나서 새솔이 말한다. \"저거 할머니 사진이에요. 고구마 쪄 주던.\" 잠깐 쉬고. \"가방에서 꺼냈어요. 하나만.\" 부엌에서 은정이 설거지를 하다 멈춘다. 물소리만 들린다.", "After five problems Saesol says, \"That's a photo of my grandma. The one who steamed sweet potatoes.\" A pause. \"I took it out of the bag. Just one thing.\" In the kitchen, Eunjeong stops mid-dishes. Only the sound of running water."]],
       [["은정이 새솔에게 현관 열쇠 하나를 고양이 열쇠고리에 달아 건네게 한다", "Have Eunjeong give Saesol a front door key on a cat keychain"], 1, ["새솔이 열쇠를 손바닥에 올려 본다. \"제 거예요?\" 은정이 고개를 끄덕인다. \"언제 나가도 되고, 언제 와도 되는 열쇠.\" 새솔이 열쇠를 가방 앞주머니에 넣는다. 그리고 가방을 현관에서 방 문 앞으로 한 걸음 옮긴다.", "Saesol weighs the key in their palm. \"It's mine?\" Eunjeong nods. \"A key for going out any time, and coming back any time.\" Saesol puts it in the bag's front pocket. Then moves the bag one step, from the front door to their bedroom door."]],
       [["사진도 꺼냈으니 이제 가방도 다 풀자고 권한다", "Say since the photo's out, it's time to unpack the whole bag"], 0, ["새솔이 사진을 선반에서 내려 다시 가방에 넣는다. \"아직이에요.\" 지퍼가 닫힌다. 다음 주에도, 그다음 주에도 선반은 비어 있다.", "Saesol takes the photo down and puts it back in the bag. \"Not yet.\" The zipper closes. The next week, and the one after, the shelf is empty."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.cake_candle) K.bag.ITEMS.cake_candle = { ic: "🍰", n: ["새솔의 초 한 자루", "Saesol's candle"], price: 0, buff: 10, d: ["새솔이 직접 불을 붙인 고양이 모양 초. 들고 있으면 10분 동안 XP +10%.", "The cat-shaped candle Saesol lit themselves. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("doo:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("doorbag:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🍰 유성 봉명동 아파트 현관 앞, 지퍼를 잠근 배낭 하나. 위탁 가정 석 달째인 열세 살 새솔의 가방이다.", "🍰 By a front door in Bongmyeong-dong, Yuseong, a zipped-up backpack. It belongs to thirteen-year-old Saesol, three months into foster care."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "doorbag"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("cake_candle", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("현관 앞 가방", "The Bag by the Door"));
      if (good) K.life?.add?.("social", 8);
      K.emit("doorBag", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🍰", color: "#fdba74", t: L("현관 앞 가방", "The Bag by the Door"), m: L(`${S.step + 1}/${N}장, 유성 봉명동 아파트`, `Chapter ${S.step + 1}/${N}, An apartment in Bongmyeong-dong, Yuseong`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "doorbag"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🍰 현관 앞 가방", "🍰 The Bag by the Door"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("새솔 방 선반 위에 할머니 사진 한 장. 현관 앞 가방은 방문 앞으로 한 걸음 옮겨졌고, 앞주머니엔 고양이 열쇠고리.", "A photo of Grandma on the shelf in Saesol's room. The backpack has moved one step, from the front door to the bedroom door, a cat keychain in its front pocket."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 유성에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Yuseong and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("ordo:" + S.step + a) - mix("ordo:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "doorbag-done";
            p.append(el("p", null, res.gift ? L("새솔이 초 한 자루를 내민다. \"생일 때 두 번째로 붙인 초예요. 이건 선생님 거.\"", "Saesol holds out a candle. \"The second candle from my birthday. This one's yours, teacher.\"") : L("은정이 고구마 케이크 한 조각을 싸 준다. \"새솔이 고른 맛이에요.\"", "Eunjeong wraps you a slice of sweet potato cake. \"The flavor Saesol picked.\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.doorBag = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
