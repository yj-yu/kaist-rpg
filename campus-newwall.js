/* campus-newwall.js: 🧻 새 벽지, 두 번째 시작. 탄방동 골목 도배 가게 육 사장님(모두 지어낸 인물)은 교도소 직업 훈련에서 도배 기능사를 딴 서른여덟 살 정우를 새로 들였다. 동네 단체방에 "그 사람 교도소 나왔대"라는 글이 돌고, 첫 현장인 순례 할머니 집에서 정우와 주인공이 벽지 한 장씩 동네의 믿음을 다시 바르는 시내 이야기 다섯 장.
   - 버스로 둔산 탄방(dunsan-tanbang)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 벗으려던 앞치마, 2장 숨긴 지갑, 3장 벽 속 키 눈금, 4장 단체방 글, 5장 벽 하나 봉사. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 pasteknife(정우의 풀칼, 버프).
   이벤트 newWall {step, good, done, warm}
   API: KRPG.newWall = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.newwall.v1"  끄기 ?newwall=0, 시험 ?newwallany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]newwall=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.newwall.v1", ANY = /[?&]newwallany=1\b/.test(location.search), PLACE = "dunsan-tanbang";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["탄방동 골목 도배 가게, 아침 여덟 시. 벽지 두루마리 사이에서 정우가 앞치마 끈을 풀고 있다. 육 사장님 휴대폰에 예약 취소 문자가 두 통. 동네 단체방에 누가 올린 글 때문이다. '도배집 새 사람, 교도소 나왔대요.' 정우가 말한다. \"사장님 가게 망치기 전에 제가 나갈게요.\"", "A Tanbang-dong alley wallpaper shop, 8 a.m. Among the rolls, Jeongu is untying an apron. Owner Yuk's phone shows two cancellation texts, all because of a post in the neighborhood group chat: \"The wallpaper shop's new hire just got out of prison.\" Jeongu says, \"I'll leave before I sink your shop.\""],
      [[["앞치마를 다시 묶기 전에, 정우가 말하고 싶은 만큼만 지난 이야기를 들어 본다", "Before the apron goes back on, hear as much of Jeongu's past as Jeongu wants to share"], 1, ["정우가 벽지 두루마리에 기대 앉는다. \"스물아홉에 큰 잘못을 했어요. 사람을 다치게 했어요. 사 년 살았어요. 안에서 도배를 배웠고, 그 사람한테는 아직 편지만 써요. 답은 없어요.\" 정우가 손바닥을 본다. 풀 자국이 말라 있다. \"벽은 바르면 새것이 되는데, 사람은 그게 안 되더라고요.\"", "Jeongu sits back against the rolls. \"At twenty-nine I did something very wrong. I hurt someone. Served four years. Learned wallpapering inside. I still write that person letters. No reply.\" Jeongu looks at their palms, dried paste on them. \"Paper a wall and it's new. People don't work like that.\""]],
       [["육 사장님께 왜 정우를 뽑았는지 물어본다", "Ask Owner Yuk why they hired Jeongu"], 1, ["육 사장님이 커피를 탄다. \"내가 스무 살 때 남의 가게 유리창을 깼어. 그때 그 가게 주인이 날 신고 대신 일 시켰지. 유리창 값 갚을 때까지. 그게 도배 가게였어.\" 사장님이 정우 앞치마 끈을 다시 묶어 준다. \"그 빚, 나도 아직 다 못 갚았어.\"", "Owner Yuk mixes coffee. \"At twenty I smashed a shop window. Instead of calling the police, the owner put me to work until I paid for the glass. It was a wallpaper shop.\" Owner Yuk reties Jeongu's apron. \"I still haven't paid that debt off either.\""]],
       [["사정을 아는 사람 없는 다른 동네로 가서 일하는 게 낫겠다고 한다", "Say it'd be better to work in another neighborhood where nobody knows"], 0, ["정우가 고개를 끄덕이고 앞치마를 접어 놓고 나간다. 육 사장님이 그 앞치마를 걸어 둔다. 한 달 뒤 정우에게서 문자가 온다. '다른 데서도 알게 됐어요. 거기서도 그만뒀어요.'", "Jeongu nods, folds the apron and leaves. Owner Yuk hangs it up. A month later a text from Jeongu: \"They found out at the other place too. I quit there as well.\""]]]],
    [["첫 현장. 탄방동 오래된 아파트 순례 할머니 집. 할머니가 문을 반만 연다. 정우를 위아래로 본다. 들어가자마자 할머니가 지갑을 서랍에 넣고 열쇠로 잠근다. 정우가 그걸 본다. 손에 든 벽지 견본이 살짝 구겨진다.", "First job: Grandma Sunrye's place in an old Tanbang-dong apartment. Grandma opens the door only halfway and looks Jeongu up and down. The moment you step in, Grandma puts a wallet in a drawer and locks it. Jeongu sees. The wallpaper sample in Jeongu's hand crumples slightly."],
      [[["일 시작 전에 정우가 할머니께 벽지 견본을 펼쳐 놓고 먼저 고르시게 하자고 한다", "Before starting, have Jeongu lay out the samples and let Grandma choose first"], 1, ["견본 열두 장. 할머니가 한 장씩 넘기다 멈춘다. 연한 미색에 작은 들꽃. \"이거. 우리 처음 이사 왔을 때 벽지랑 비슷해.\" 정우가 고개를 끄덕인다. \"그 벽지, 어디쯤에 꽃이 있었는지 기억나세요?\" 할머니가 처음으로 웃는다. \"창문 옆에 제일 많았지.\"", "Twelve samples. Grandma flips through and stops on pale cream with tiny wildflowers. \"This. Like the paper when we first moved in.\" Jeongu nods. \"Do you remember where the flowers were thickest on that paper?\" Grandma smiles for the first time. \"By the window, most of all.\""]],
       [["벽지 뜯기 전에 할머니와 차 한 잔 하며 이 벽에 무엇이 걸려 있었는지 듣자고 한다", "Before stripping the wall, suggest having tea with Grandma and hearing what used to hang there"], 1, ["할머니가 보리차를 내온다. 벽엔 떼어 낸 액자 자국이 네모나게 남아 있다. \"먼저 간 짝꿍 사진이랑 애들 졸업 사진이 저기 있었어.\" 정우가 액자 자국 하나하나를 손으로 짚는다. \"새 벽지 바르고 나서 못 자리 똑같이 맞춰 드릴게요.\"", "Grandma brings out barley tea. Square marks on the wall show where frames hung. \"My late partner's photo and the kids' graduation pictures were there.\" Jeongu touches each square mark. \"After the new paper, I'll put the nails back in exactly the same spots.\""]],
       [["할머니 태도는 신경 쓰지 말고 일만 빨리 끝내고 나오자고 한다", "Say ignore Grandma's attitude, just finish fast and get out"], 0, ["정우가 말없이 벽지를 바른다. 할머니는 거실 의자에 앉아 정우 손만 본다. 네 시간 뒤 일이 끝난다. 할머니가 돈을 건네며 서랍 열쇠를 한 번 더 확인한다. 정우는 그날 저녁 아무것도 먹지 않는다.", "Jeongu papers the wall in silence. Grandma sits in the living room watching only Jeongu's hands. Four hours later it's done. Handing over the money, Grandma checks the drawer lock once more. Jeongu eats nothing that evening."]]]],
    [["옛 벽지를 뜯다가 정우 손이 멈춘다. 부엌 문틀 옆 벽에 연필 눈금이 줄줄이 나온다. '큰애 7살', '작은애 5살', '큰애 12살'. 그 위에 벽지가 세 번 덧발라져 있었다. 할머니가 다가와 눈금을 손가락으로 쓸어 본다. 말이 없다.", "Stripping the old paper, Jeongu's hands stop. On the wall by the kitchen doorframe, a column of pencil marks appears: \"Oldest, 7,\" \"Youngest, 5,\" \"Oldest, 12.\" Three layers of paper had covered them. Grandma comes over and runs a finger down the marks. No words."],
      [[["그 눈금 부분만 벽지를 바르지 않고 투명 필름을 붙여 보이게 남기자고 한다", "Suggest leaving just that strip unpapered, covered in clear film so it stays visible"], 1, ["정우가 눈금 둘레를 반듯하게 재단한다. 새 들꽃 벽지 사이로 투명한 창이 생긴다. 그 안에 연필 글씨 열한 줄. 할머니가 그 앞에 오래 서 있다. \"애들 오면 여기부터 보여 줘야겠네.\" 할머니가 서랍 열쇠를 꺼내 주머니에 넣는다. 서랍은 그 뒤로 잠기지 않는다.", "Jeongu trims neatly around the marks. Among the new wildflower paper, a clear window appears with eleven lines of pencil inside. Grandma stands before it a long time. \"When the kids visit, I'll show them this first.\" Grandma takes the drawer key out and pockets it. After that the drawer stays unlocked."]],
       ["friend", 1, ["친구가 눈금을 사진으로 찍고, 할머니 손 글씨로 날짜를 적은 종이를 새 벽지 뒤에 같이 붙이자고 한다. \"다음에 누가 이 벽을 뜯으면, 여기 누가 살았는지 알 거예요.\" 할머니가 펜을 든다. '2026년, 순례 할머니 집. 도배는 정우.' 정우가 펜을 받아 들고 한참 망설인다. 그리고 자기 이름 옆에 작게 적는다. '고맙습니다.'", "Your friend photographs the marks and suggests pasting a sheet behind the new paper with the date in Grandma's handwriting. \"Whoever strips this wall next will know who lived here.\" Grandma picks up a pen: \"2026, Grandma Sunrye's home. Papered by Jeongu.\" Jeongu takes the pen and hesitates a long time, then writes small beside their name: \"Thank you.\""]],
       [["어차피 옛날 거니 그냥 새 벽지로 덮자고 한다", "Say it's old anyway, just paper over it"], 0, ["정우가 눈금 위에 풀을 바른다. 들꽃 벽지가 눈금을 덮는다. 할머니가 부엌으로 들어간다. 물 끓는 소리만 난다. 그날 할머니는 정우에게 차를 내오지 않는다.", "Jeongu brushes paste over the marks. Wildflower paper covers them. Grandma goes into the kitchen. Only the sound of boiling water. That day Grandma doesn't bring Jeongu any tea."]]]],
    [["한 주 뒤. 동네 단체방에 글이 또 올라온다. '그 도배집 사람 아직 일해요? 애들 있는 집은 조심하세요.' 댓글이 줄줄이 달린다. 육 사장님 가게 예약표에 빈칸이 늘어난다. 정우가 휴대폰을 엎어 놓는다.", "A week later another post goes up in the neighborhood group chat: \"Is that wallpaper person still working? Families with kids, be careful.\" Comments pile up. Blank slots spread across Owner Yuk's booking sheet. Jeongu turns the phone face down."],
      [[["정우가 원하면, 정우가 쓰고 싶은 만큼만 직접 짧은 글을 올리게 돕는다", "If Jeongu wants, help Jeongu post a short note in their own words, saying only as much as they choose"], 1, ["정우가 세 번 지우고 다시 쓴다. '도배집 정우입니다. 저는 잘못을 했고 벌을 받았습니다. 다친 분께 지금도 편지를 씁니다. 여기서는 벽만 바르겠습니다. 불편하신 분은 사장님께 따로 말씀해 주세요.' 올린다. 댓글이 한동안 없다. 그리고 하나. '말해 줘서 고마워요.'", "Jeongu deletes it three times and writes again: \"This is Jeongu from the wallpaper shop. I did wrong and served my sentence. I still write to the person I hurt. Here, I'll just paper walls. If you're uncomfortable, please tell the owner directly.\" Posted. No comments for a while. Then one: \"Thank you for saying it.\""]],
       [["순례 할머니께 이 일을 말씀드리고, 할머니가 하고 싶은 말이 있는지 여쭤 보자고 한다", "Suggest telling Grandma Sunrye and asking if there's anything Grandma wants to say"], 1, ["할머니는 단체방을 쓸 줄 모른다. 대신 손주에게 전화를 걸어 받아 적게 한다. '순례입니다. 우리 집 벽 그 사람이 했어요. 애들 키 눈금 살려 준 사람이에요. 서랍 잠근 거 미안하다고 전해 주세요.' 그 글 밑에 예약 문의가 세 개 달린다.", "Grandma doesn't know how to use the group chat, so calls a grandkid to type it up: \"This is Sunrye. That person did my walls. The one who saved my kids' height marks. Tell them I'm sorry I locked the drawer.\" Under that post, three booking inquiries appear."]],
       [["대꾸하면 더 커지니 정우가 당분간 현장에 나가지 말고 가게 안에만 있으라고 한다", "Say responding will only make it bigger, so Jeongu should stay inside the shop and skip site jobs for a while"], 0, ["정우가 가게 뒷방에서 벽지만 자른다. 한 달. 단체방 글은 지워지지 않는다. 사람들은 정우 얼굴을 본 적 없이 그 글만 기억한다. 육 사장님 혼자 현장에 나간다. 허리가 아프다.", "Jeongu just cuts paper in the back room. A month passes. The post is never deleted. People remember the post without ever seeing Jeongu's face. Owner Yuk goes to every job alone, back aching."]]]],
    [["석 달 뒤. 육 사장님이 정우에게 봉투 하나를 내민다. 교도소 직업 훈련 담당자에게서 온 편지다. '도배 훈련 마친 사람이 곧 나옵니다. 받아 줄 가게를 찾습니다.' 사장님이 말한다. \"이번엔 네가 정해.\"", "Three months later Owner Yuk hands Jeongu an envelope from the prison's vocational training officer: \"Someone finishing wallpaper training is about to be released. We're looking for a shop to take them.\" Owner Yuk says, \"This time, you decide.\""],
      [[["정우가 그 사람을 받아, 자기가 배운 대로 첫 현장에 같이 가게 하자고 한다", "Suggest Jeongu take the person on and go to the first job together, the way Jeongu learned"], 1, ["새 사람은 스물넷이다. 첫날 앞치마 끈을 제대로 못 묶는다. 정우가 묶어 준다. \"첫 현장 가면 벽지 고르는 건 집주인이 먼저 하게 해요. 그리고 벽에 뭐가 나오면, 덮기 전에 꼭 물어봐요.\" 육 사장님이 가게 문간에서 그 말을 듣는다.", "The new hire is twenty-four and can't tie the apron right the first day. Jeongu ties it. \"At your first job, let the homeowner pick the paper first. And if anything turns up in the wall, always ask before covering it.\" Owner Yuk hears it from the doorway."]],
       [["한 달에 한 번, 혼자 사는 어르신 집 벽 한 면을 무료로 바르는 '벽 하나 봉사'를 열자고 한다", "Suggest a monthly \"one wall\" service, papering one wall free for elders living alone"], 1, ["첫 봉사 집은 순례 할머니가 소개한 옆 동 할머니. 벽 한 면, 창문 옆. 정우가 견본을 펼친다. 할머니가 고른다. 벽지를 뜯는다. 이번엔 못 자국 사이에서 오래된 달력 한 장이 나온다. 정우가 손을 멈춘다. \"이거 어떻게 할까요?\"", "The first service home is a grandma in the next building, introduced by Grandma Sunrye. One wall, by the window. Jeongu lays out samples. Grandma chooses. Stripping begins. This time an old calendar page appears among the nail holes. Jeongu stops. \"What should we do with this?\""]],
       [["정우도 겨우 자리 잡았으니 남의 사정까지 떠안지 말라고 한다", "Say Jeongu has only just found footing, no need to take on someone else's situation"], 0, ["정우가 봉투를 돌려준다. 육 사장님이 고개를 끄덕인다. 답장은 '자리가 없습니다'로 간다. 그날 밤 정우는 아직 답이 없는 사람에게 쓰던 편지를 끝까지 쓰지 못한다.", "Jeongu hands the envelope back. Owner Yuk nods. The reply goes out: \"No openings.\" That night Jeongu can't finish the letter to the person who still hasn't answered."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.pasteknife) K.bag.ITEMS.pasteknife = { ic: "🧻", n: ["정우의 풀칼", "Jeongu's paste knife"], price: 0, buff: 10, d: ["손잡이에 육 사장님 이름과 정우 이름이 나란히 새겨진 도배 풀칼. 들고 있으면 10분 동안 XP +10%.", "A wallpaper paste knife with Owner Yuk's name and Jeongu's carved side by side on the handle. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("new:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("newwall:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🧻 탄방동 도배 가게, 정우가 앞치마 끈을 풀고 있다. 단체방엔 \"새 사람, 교도소 나왔대요.\"", "🧻 At a Tanbang-dong wallpaper shop, Jeongu is untying an apron. The group chat says: \"The new hire just got out of prison.\""));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "newwall"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("pasteknife", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("새 벽지, 두 번째 시작", "New Wallpaper, Second Start"));
      if (good) K.life?.add?.("social", 8);
      K.emit("newWall", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🧻", color: "#fdba74", t: L("새 벽지, 두 번째 시작", "New Wallpaper, Second Start"), m: L(`${S.step + 1}/${N}장, 탄방동 골목 도배 가게`, `Chapter ${S.step + 1}/${N}, A Tanbang-dong alley wallpaper shop`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "newwall"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🧻 새 벽지, 두 번째 시작", "🧻 New Wallpaper, Second Start"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("탄방동 도배 가게는 한 달에 한 번 \"벽 하나 봉사\". 벽에서 뭐가 나오면 덮기 전에 꼭 묻는다.", "Once a month the Tanbang-dong wallpaper shop does a \"one wall\" service. If anything turns up in a wall, they always ask before covering it."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 둔산 탄방에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Dunsan-Tanbang and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orne:" + S.step + a) - mix("orne:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "newwall-done";
            p.append(el("p", null, res.gift ? L("정우가 풀칼 하나를 건넨다. \"사장님이 저한테 준 것처럼요. 손잡이에 이름 새겨 드릴까요?\"", "Jeongu hands you a paste knife. \"Like the one Owner Yuk gave me. Want your name carved on the handle?\"") : L("순례 할머니가 들꽃 벽지 견본 한 장을 건넨다. \"창문 옆에 꽃이 제일 많은 거야.\"", "Grandma Sunrye hands you a wildflower wallpaper sample. \"The one with the most flowers by the window.\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.newWall = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
