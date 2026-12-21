/* campus-memoryshop.js: 💓 기억 지킴이 가게. 치매 초기인 종만 할아버지가 오후마다 은행동 상가에 와서 사라진 옛 다방을 찾자, 함께 사는 영란 할머니, 상가 옷가게 수경 사장님(모두 지어낸 인물)과 주인공이 상가 가게들을 할아버지를 알아보고 지켜 주는 '기억 지킴이 가게'로 엮는 시내 이야기 다섯 장.
   - 버스로 대흥, 은행, 선화(daeheung-eunhaeng-seonhwa)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 같은 질문, 2장 영란 할머니, 3장 스티커, 4장 저녁 여섯 시, 5장 다방 자리. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 memory_sticker(기억 지킴이 가게 스티커, 버프).
   이벤트 memoryShop {step, good, done, warm}
   API: KRPG.memoryShop = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.memoryshop.v1"  끄기 ?memoryshop=0, 시험 ?memoryshopany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]memoryshop=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.memoryshop.v1", ANY = /[?&]memoryshopany=1\b/.test(location.search), PLACE = "daeheung-eunhaeng-seonhwa";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["오후 세 시, 은행동 상가 옷가게. 깔끔한 양복을 입은 종만 할아버지가 들어와 묻는다. \"여기 2층에 다방 있지 않았나? 친구랑 약속이 있는데.\" 수경 사장님이 작게 한숨을 쉰다. \"어제도, 그제도 똑같이 물으셨어요. 그 다방은 이십 년 전에 없어졌거든요.\"", "Three p.m., a clothing shop in the Eunhaeng-dong mall. Grandpa Jongman, in a neat suit, comes in and asks, \"Wasn't there a tearoom on the second floor? I'm meeting a friend.\" Owner Sugyeong sighs softly. \"Same question yesterday and the day before. That tearoom closed twenty years ago.\""],
      [[["없어졌다고 바로 말하기보다, 그 다방이 어떤 곳이었는지 할아버지께 여쭤보며 같이 앉아 있는다", "Rather than saying it's gone, ask Grandpa what the tearoom was like and sit with them"], 1, ["종만 할아버지 얼굴이 환해진다. \"창가 자리가 좋았지. 쌍화차에 노른자 띄워 주고.\" 십 분 동안 다방 이야기가 이어진다. 할아버지가 시계를 본다. \"친구가 늦네. 내일 다시 오지.\" 할아버지가 웃으며 나간다. 수경 사장님이 말한다. \"이렇게 하니까 덜 불안해 보이시네요.\"", "Grandpa Jongman's face lights up. \"The window seat was the best. They'd float an egg yolk in the herbal tea.\" Ten minutes of tearoom stories. Grandpa checks the watch. \"My friend's late. I'll come back tomorrow.\" Grandpa leaves smiling. Sugyeong says, \"Doing it this way, they seem less anxious.\""]],
       [["할아버지 양복 안주머니나 손목에 연락처가 있는지 조심스럽게 여쭤본다", "Gently ask whether Grandpa has contact info in the suit's inner pocket or on a wrist"], 1, ["할아버지가 안주머니에서 접힌 종이를 꺼낸다. 또박또박한 글씨. '김종만. 길을 잃으면 이 번호로. 영란.' 할아버지가 종이를 보며 웃는다. \"우리 영란이 글씨야.\" 수경 사장님이 번호를 휴대폰에 저장한다.", "Grandpa pulls a folded slip from the inner pocket. Neat handwriting: \"Kim Jongman. If lost, call this number. Yeongran.\" Grandpa smiles at it. \"That's my Yeongran's writing.\" Sugyeong saves the number to their phone."]],
       [["다방은 없으니 그만 집에 가시라고 분명히 말한다", "Tell Grandpa clearly that the tearoom is gone and they should go home"], 0, ["종만 할아버지 얼굴이 굳는다. \"없어? 그럼 친구는 어디 있어?\" 할아버지가 상가 복도를 헤맨다. 한 시간 뒤 상가 경비가 계단 구석에 앉아 있는 할아버지를 찾는다.", "Grandpa Jongman's face goes stiff. \"Gone? Then where's my friend?\" Grandpa wanders the mall corridors. An hour later the mall guard finds them sitting in a corner of the stairwell."]]]],
    [["수경 사장님이 전화를 걸자 영란 할머니가 상가로 달려온다. 숨이 차다. \"미안해요, 또 폐 끼쳤네요. 내가 낮잠 든 사이에 나가요. 문을 잠글 수도 없고.\" 할머니 눈 밑이 거뭇하다.", "Sugyeong calls, and Grandma Yeongran rushes to the mall, out of breath. \"I'm sorry, we've troubled you again. They slip out while I nap. I can't exactly lock the door.\" There are dark circles under Grandma's eyes."],
      [[["영란 할머니께 폐가 아니라고, 할아버지가 오시는 시간과 좋아하시는 이야기를 상가가 알고 있으면 된다고 말한다", "Tell Grandma Yeongran it's no trouble, and that the mall just needs to know when Grandpa comes and what they like to talk about"], 1, ["영란 할머니 어깨가 풀린다. \"오후 세 시쯤. 다방 얘기, 그리고 기차 얘기 좋아해요. 철도청에 다녔거든요.\" 수경 사장님이 받아 적는다. 할머니가 덧붙인다. \"화내시면 그냥 '그렇구나' 해 주면 돼요.\"", "Grandma Yeongran's shoulders relax. \"Around three. They love talking about the tearoom, and trains. They worked for the railway.\" Sugyeong writes it down. Grandma adds, \"If they get upset, just say 'I see.'\""]],
       [["구청 치매안심센터에 같이 연락해 길 잃음 대비 지원이 있는지 알아보자고 한다", "Suggest contacting the district dementia care center together to see what support exists for wandering"], 1, ["센터 상담사가 말한다. \"인식표하고 배회 감지기 신청하실 수 있어요. 지문 사전 등록도 경찰서에서 돼요.\" 영란 할머니가 처음 듣는 얼굴이다. \"혼자 감당해야 하는 줄만 알았어요.\" 그 주에 할아버지 손목에 작은 인식표가 생긴다.", "The center counselor says, \"You can apply for an ID tag and a wandering-alert device. And fingerprints can be pre-registered at the police station.\" Grandma Yeongran has never heard of these. \"I thought I had to handle it all alone.\" That week a small ID tag appears on Grandpa's wrist."]],
       [["집에서 문을 잠그는 장치를 다는 게 낫겠다고 한다", "Suggest installing a lock on the door at home instead"], 0, ["영란 할머니가 고개를 숙인다. \"그것도 생각했어요. 근데 갇힌 줄 알고 문을 두드려요.\" 할머니가 상가를 나간다. 다음 날 오후 세 시, 할아버지는 오지 않는다. 수경 사장님이 오히려 더 불안해진다.", "Grandma Yeongran lowers their head. \"I thought of that. But they pound on the door thinking they're trapped.\" Grandma leaves the mall. Next day at three, Grandpa doesn't come. Sugyeong ends up more worried."]]]],
    [["수경 사장님이 상가 상인 모임에서 할아버지 이야기를 꺼낸다. 떡집, 안경점, 약국, 분식집. 다들 고개를 끄덕인다. \"우리 가게에도 오셨어.\" 그런데 누가 무엇을 해야 할지는 아무도 모른다.", "Sugyeong brings up Grandpa at the mall merchants' meeting: the rice cake shop, the optician, the pharmacy, the snack bar. Everyone nods. \"They've come to our shop too.\" But nobody knows who should do what."],
      [[["가게 문에 붙일 '기억 지킴이 가게' 스티커와, 할아버지를 만나면 할 세 가지를 한 장에 적자고 한다", "Suggest a \"memory keeper shop\" door sticker, plus one page of three things to do when you meet Grandpa"], 1, ["한 장에 세 줄. '1. 다방, 기차 이야기로 맞장구. 2. 인식표 번호로 영란 할머니께 전화. 3. 할머니 오실 때까지 앉아 계시게.' 상가 가게 열한 곳 문에 연보라 스티커가 붙는다. 떡집 주인이 말한다. \"우리도 언젠가 이렇게 될 수 있잖아.\"", "Three lines on one page: \"1. Go along with tearoom and train stories. 2. Call Grandma Yeongran at the ID tag number. 3. Keep them seated until Grandma arrives.\" Pale purple stickers go up on eleven shop doors. The rice cake shop owner says, \"Any of us could end up like this someday.\""]],
       ["friend", 1, ["친구가 학교 간호학 공부하는 선배를 데려온다. 선배가 상인들 앞에서 짧게 설명한다. \"틀린 걸 고쳐 드리기보다, 지금 느끼는 마음에 맞장구쳐 주세요.\" 안경점 주인이 손을 든다. \"화내시면요?\" \"목소리를 낮추고, 앉으실 자리를 드리세요.\" 상인들이 받아 적는다.", "Your friend brings a senior studying nursing. The senior explains briefly to the merchants: \"Rather than correcting what's wrong, go along with what they're feeling now.\" The optician raises a hand. \"What if they get angry?\" \"Lower your voice and offer a seat.\" The merchants take notes."]],
       [["상가 경비에게 할아버지가 오시면 바로 돌려보내 달라고 하자고 한다", "Suggest asking the mall guard to turn Grandpa away as soon as they arrive"], 0, ["경비가 상가 입구에서 할아버지를 막는다. 할아버지가 소리를 높인다. \"내가 왜 못 들어가!\" 사람들이 쳐다본다. 영란 할머니가 그 소식을 듣고 다음 날부터 할아버지를 집에 붙잡아 둔다. 할아버지가 하루 종일 창밖만 본다.", "The guard blocks Grandpa at the entrance. Grandpa raises their voice. \"Why can't I go in!\" People stare. Hearing of it, Grandma Yeongran keeps Grandpa home from the next day. Grandpa stares out the window all day."]]]],
    [["십이월, 저녁 여섯 시. 영란 할머니 전화. 목소리가 떨린다. \"오후에 나갔는데 아직 안 들어왔어요. 상가에도 안 갔대요.\" 해가 졌다. 기온이 영하로 떨어진다.", "December, six p.m. Grandma Yeongran calls, voice shaking. \"They went out this afternoon and still aren't back. The mall says they never came.\" The sun's down. It's dropping below freezing."],
      [[["영란 할머니께 바로 112에 신고하시라고 하고, 그사이 상가 단체 대화방에 할아버지 옷차림과 사진을 올린다", "Have Grandma Yeongran call 112 right away, and meanwhile post Grandpa's outfit and photo in the mall group chat"], 1, ["경찰이 인식표 번호로 등록 정보를 확인한다. 상가 대화방에 글이 올라간다. '회색 양복, 갈색 중절모.' 이십 분 뒤 약국 사장님 답장. '대전역 쪽 옛 철도청 건물 앞 벤치! 지금 옆에 있어요. 기차 얘기 중.' 영란 할머니가 택시를 잡는다.", "Police check the registration via the ID tag number. A post goes up in the mall chat: \"Gray suit, brown fedora.\" Twenty minutes later, the pharmacist replies: \"Bench outside the old railway office near Daejeon Station! I'm with them now. Talking trains.\" Grandma Yeongran hails a taxi."]],
       [["영란 할머니께 할아버지가 옛날에 자주 가던 곳을 물어, 기차 이야기를 떠올려 대전역 쪽부터 찾아본다", "Ask Grandma Yeongran where Grandpa used to go, and remembering the trains, start searching toward Daejeon Station"], 1, ["영란 할머니가 말한다. \"철도청 다닐 때 매일 걷던 길이 있어요.\" 그 길을 따라 걷는다. 옛 철도 관사 골목 끝 벤치에 회색 양복이 앉아 있다. 할아버지가 고개를 든다. \"출근 시간인데 문이 잠겼어.\" 할머니가 할아버지 손을 잡는다. 동시에 112에도 찾았다고 알린다.", "Grandma Yeongran says, \"There's a road they walked every day back at the railway.\" You follow it. At the end of the old railway housing alley, a gray suit sits on a bench. Grandpa looks up. \"It's time for work but the door's locked.\" Grandma takes Grandpa's hand, and at the same time tells 112 they've been found."]],
       [["한두 시간 더 기다려 보면 들어오실 거라고 한다", "Say wait another hour or two, they'll come home"], 0, ["두 시간 뒤에도 할아버지는 오지 않는다. 그제야 신고가 들어간다. 밤 열 시, 경찰이 대전천 둑에서 할아버지를 찾는다. 손이 얼음장 같다. 할아버지는 사흘 동안 병원에 있는다.", "Two hours later, still no Grandpa. Only then is it reported. At ten p.m., police find Grandpa on the Daejeoncheon embankment, hands ice-cold. Grandpa spends three days in the hospital."]]]],
    [["봄. 종만 할아버지가 다시 오후 세 시에 상가에 온다. 수경 사장님 옷가게 앞에 서서 2층을 올려다본다. \"여기 다방 있지 않았나?\" 2층 옛 다방 자리는 지금 빈 사무실이다. 수경 사장님이 당신을 본다.", "Spring. Grandpa Jongman comes to the mall at three again, stands outside Sugyeong's shop and looks up at the second floor. \"Wasn't there a tearoom here?\" The old tearoom spot is now an empty office. Sugyeong looks at you."],
      [[["상인 모임과 함께 옛 다방 자리 앞 복도에 창가 의자 하나와 쌍화차 보온병을 두는 '기억 쉼터'를 만들자고 한다", "Suggest working with the merchants to put a window chair and a thermos of herbal tea in the corridor by the old tearoom: a \"memory rest spot\""], 1, ["복도 창가에 의자 하나, 작은 탁자, 보온병. 떡집 주인이 옛 다방 사진을 액자로 걸어 준다. 종만 할아버지가 의자에 앉아 쌍화차를 마신다. \"그래, 이 자리야.\" 다른 동네 어르신 하나가 옆에 앉는다. 둘이 기차 이야기를 한다.", "A window chair, a small table, a thermos. The rice cake shop owner hangs a framed old photo of the tearoom. Grandpa Jongman sits and sips the herbal tea. \"Yes, this is the spot.\" An elder from another neighborhood sits beside them. The two talk trains."]],
       [["영란 할머니가 쉴 수 있게, 상가 가게들이 돌아가며 오후 세 시 할아버지 말벗 당번을 서자고 한다", "So Grandma Yeongran can rest, suggest the shops take turns as Grandpa's 3 p.m. companion"], 1, ["월요일 떡집, 화요일 안경점, 수요일 약국. 당번표가 상가 게시판에 붙는다. 영란 할머니가 처음으로 오후에 낮잠을 푹 잔다. 그리고 상가에 와서 수경 사장님 손을 잡는다. \"이 동네에 살아서 다행이에요.\"", "Monday the rice cake shop, Tuesday the optician, Wednesday the pharmacy. The roster goes up on the mall board. For the first time, Grandma Yeongran takes a full afternoon nap. Then comes to the mall and takes Sugyeong's hand. \"I'm glad we live in this neighborhood.\""]],
       [["다방은 이제 없다고 사진을 보여 드리며 확실히 알려 드린다", "Show Grandpa photos proving the tearoom is gone, to make it clear"], 0, ["사진을 본 종만 할아버지가 한참 말이 없다. \"그럼 내 친구들은 다 어디 갔어.\" 할아버지가 그날 처음으로 상가 계단에 주저앉아 운다. 영란 할머니가 데리러 온다.", "Looking at the photos, Grandpa Jongman goes quiet for a long time. \"Then where did all my friends go?\" That day, for the first time, Grandpa sits down on the mall stairs and cries. Grandma Yeongran comes to pick them up."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.memory_sticker) K.bag.ITEMS.memory_sticker = { ic: "💓", n: ["기억 지킴이 가게 스티커", "A memory keeper shop sticker"], price: 0, buff: 10, d: ["은행동 상가 가게 문에 붙은 연보라 스티커와 똑같은 것. 뒷면에 할 일 세 줄. 들고 있으면 10분 동안 XP +10%.", "A twin of the pale purple stickers on the Eunhaeng-dong mall shop doors, with three steps on the back. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("mem:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("memoryshop:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("💓 은행동 상가 옷가게, 양복 입은 종만 할아버지가 \"여기 2층에 다방 있지 않았나?\" 묻는다.", "💓 At a clothing shop in the Eunhaeng-dong mall, Grandpa Jongman in a suit asks, \"Wasn't there a tearoom upstairs?\""));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "memoryshop"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("memory_sticker", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("기억 지킴이 가게", "Memory Keeper Shops"));
      if (good) K.life?.add?.("social", 8);
      K.emit("memoryShop", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "💓", color: "#e9d5ff", t: L("기억 지킴이 가게", "Memory Keeper Shops"), m: L(`${S.step + 1}/${N}장, 은행동 상가 옷가게`, `Chapter ${S.step + 1}/${N}, A clothing shop in the Eunhaeng-dong mall`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "memoryshop"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("💓 기억 지킴이 가게", "💓 Memory Keeper Shops"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("은행동 상가 2층 복도 창가에 의자 하나와 보온병이 놓여 있다. 벽엔 옛 다방 사진.", "By the second-floor corridor window of the Eunhaeng-dong mall sit one chair and a thermos. On the wall, an old photo of the tearoom."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 대흥, 은행, 선화에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Daeheung, Eunhaeng, or Seonhwa and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orme:" + S.step + a) - mix("orme:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "memoryshop-done";
            p.append(el("p", null, res.gift ? L("수경 사장님이 연보라 스티커를 한 장 준다. \"학교 근처 가게에도 하나 붙여 봐요. 뒷면 세 줄만 알면 돼요.\"", "Sugyeong gives you a pale purple sticker. \"Try putting one up at a shop near campus. You just need the three lines on the back.\"") : L("영란 할머니가 보온병을 가리킨다. \"세 시엔 쌍화차! 우리 종만 씨 이야기 좀 들어 줘.\"", "Grandma Yeongran points at the thermos. \"Herbal tea at three! Listen to their stories a bit.\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.memoryShop = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
