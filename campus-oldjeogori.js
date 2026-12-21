/* campus-oldjeogori.js: 🎀 할머니의 연분홍 저고리. 대전역 중앙시장 한복 골목에서, 열여덟 살 연서가 할머니 팔순 잔치에 입으려고 쉰여덟 해 된 할머니 혼례 저고리를 들고 온다. 한복집 정례 사장님(모두 지어낸 인물)은 못 고친다고 고개를 젓는다. 주인공이 둘과 함께 낡은 옷을 자르지 않고 살려 내는 시내 이야기 다섯 장.
   - 버스로 대전역(station-market)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 보자기, 2장 좀먹은 등판, 3장 고름 빛깔, 4장 동정 달기, 5장 팔순 잔치. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 jeogori_scrap(연분홍 자투리 천, 버프).
   이벤트 oldJeogori {step, good, done, warm}
   API: KRPG.oldJeogori = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.oldjeogori.v1"  끄기 ?oldjeogori=0, 시험 ?oldjeogoriany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]oldjeogori=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.oldjeogori.v1", ANY = /[?&]oldjeogoriany=1\b/.test(location.search), PLACE = "station-market";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["대전역 중앙시장 한복 골목, 정례 한복집. 열여덟 살 연서가 보자기를 풀어 연분홍 저고리 한 벌을 펼친다. 할머니가 쉰여덟 해 전 혼례 때 입은 옷이다. \"열흘 뒤가 할머니 팔순이에요. 이걸 입고 깜짝 놀라게 해 드리고 싶어요.\" 정례 사장님이 소매를 들어 보더니 고개를 젓는다. \"겨드랑이 솔기가 다 삭았어. 이건 못 고쳐. 새로 맞춰.\"", "Jeongnye's Hanbok, in the hanbok alley of Daejeon Station's central market. Eighteen-year-old Yeonseo unties a wrapping cloth and lays out a pale pink jeogori, the jacket Grandma wore at their wedding fifty-eight years ago. \"Grandma turns eighty in ten days. I want to surprise them in this.\" Jeongnye lifts a sleeve and shakes their head. \"The underarm seams have rotted through. Can't fix this. Get a new one made.\""],
      [[["연서에게 할머니가 이 옷을 입은 사진이 있는지 묻고, 정례 사장님께 한 번만 같이 봐 달라고 한다", "Ask Yeonseo if there's a photo of Grandma wearing it, and ask Jeongnye to look at it together just once"], 1, ["연서가 휴대폰 속 흑백 사진을 내민다. 스무 살 할머니가 이 저고리를 입고 웃고 있다. 정례 사장님이 돋보기를 쓴다. 한참 말이 없다. \"손바느질이네. 요즘 이렇게 못 해.\" 사장님이 줄자를 꺼낸다. \"자르지는 말자. 풀어서 보자.\"", "Yeonseo holds out a black-and-white photo on their phone: Grandma at twenty, smiling in this very jeogori. Jeongnye puts on reading glasses and is silent a long while. \"Hand-sewn. Nobody sews like this now.\" Out comes a tape measure. \"Let's not cut it. Let's open it up and see.\""]],
       [["연서의 치수를 재 보고, 소매 안 시접에 남은 천이 얼마나 되는지 같이 살펴보자고 한다", "Suggest measuring Yeonseo and checking how much spare fabric is left in the sleeve seam allowances"], 1, ["정례 사장님이 솔기 안쪽을 뒤집는다. 옛날 옷이라 시접이 손가락 두 마디만큼 넉넉하다. \"이 정도면 소매 한 치는 내겠네.\" 연서가 숨을 내쉰다. 사장님이 저고리를 다시 접는다. \"사흘 뒤에 와. 다 풀어 놓을게.\"", "Jeongnye turns the seams inside out. Old garments had generous seam allowances, two finger joints wide. \"I can let the sleeves out an inch with this.\" Yeonseo exhales. Jeongnye folds the jacket back up. \"Come back in three days. I'll have it all opened up.\""]],
       [["대여 한복집에서 비슷한 색으로 한 벌 빌려 입는 게 낫겠다고 한다", "Say renting a similar-colored hanbok would be easier"], 0, ["연서가 저고리를 다시 보자기에 싼다. \"그럼 그냥 빌릴게요.\" 잔치 날, 연서는 반짝이는 대여 한복을 입는다. 할머니가 \"곱다\" 하고 웃는다. 보자기는 장롱 속으로 다시 들어간다.", "Yeonseo wraps the jacket back up. \"Then I'll just rent one.\" On the day, Yeonseo wears a shiny rental. Grandma smiles and says \"lovely.\" The bundle goes back into the wardrobe."]]]],
    [["사흘 뒤. 저고리가 조각조각 풀려 작업대 위에 누워 있다. 등판 가운데에 좀이 먹은 구멍 셋, 왼쪽 앞섶에 누런 다리미 자국 하나. 정례 사장님이 혀를 찬다. \"구멍은 그렇다 쳐도, 이 탄 자국은 안 빠져.\" 연서가 다리미 자국을 손끝으로 만진다.", "Three days later. The jeogori lies in pieces on the worktable. Three moth holes in the middle of the back panel, a yellowed iron scorch on the left front. Jeongnye clicks their tongue. \"The holes are one thing, but this scorch won't come out.\" Yeonseo touches the scorch with a fingertip."],
      [[["소매 시접에서 떼어 낸 같은 천을 구멍 안쪽에 대고, 겉에서는 안 보이게 꿰매자고 한다", "Suggest backing the holes from inside with matching fabric taken from the sleeve seam allowance, stitched so it doesn't show from outside"], 1, ["정례 사장님이 시접에서 손톱만 한 조각 셋을 떼어 낸다. 쉰여덟 해 같은 볕을 받은 천이라 색이 똑같다. 안쪽에 대고 머리카락만 한 실로 꿰맨다. 겉에서 보면 구멍이 어디 있었는지 모른다. \"새 천이었으면 혼자 튀었을 거야.\"", "Jeongnye snips three fingernail-sized pieces from the seam allowance. Fabric that's seen the same fifty-eight years of light, so the color matches exactly. Backed from inside with hair-fine thread, the holes vanish from the outside. \"New fabric would have stood out on its own.\""]],
       [["다리미 자국은 지우지 말고, 할머니께 그 자국 이야기를 여쭤보라고 연서에게 권한다", "Encourage Yeonseo not to remove the scorch, and to ask Grandma the story behind it"], 1, ["그날 밤 연서가 전화를 건다. 다음 날 연서가 웃으며 온다. \"혼례 전날 밤에 할머니가 떨려서 다리미를 올려놓고 깜빡했대요. 그래서 혼례 내내 고름으로 가렸대요.\" 정례 사장님이 웃음을 터뜨린다. \"그럼 이건 남겨야지.\"", "That night Yeonseo calls. The next day Yeonseo arrives grinning. \"The night before the wedding, Grandma was so nervous they left the iron sitting on it. Spent the whole ceremony hiding it with the ribbon.\" Jeongnye bursts out laughing. \"Then this stays.\""]],
       [["얼룩이 안 보이게 저고리 전체를 진한 색으로 새로 물들이자고 한다", "Suggest dyeing the whole jeogori a darker color to hide the stains"], 0, ["염색집에 다녀온 저고리는 짙은 자주색이다. 얼룩은 사라졌다. 연분홍도 사라졌다. 연서가 휴대폰 속 흑백 사진과 저고리를 번갈아 본다. 아무 말도 하지 않는다.", "The jacket comes back from the dyer a deep purple. The stains are gone. So is the pale pink. Yeonseo looks from the old photo to the jacket and back, and says nothing."]]]],
    [["앞섶에 다는 고름 한 쌍이 없어졌다. 사진 속 고름은 진한 빛깔인데 흑백이라 무슨 색인지 모른다. 연서가 원단 상가 견본을 한 아름 안고 온다. 빨강만 해도 스무 가지다. \"다 비슷해 보여요.\"", "The pair of front ribbons is missing. In the photo the ribbons are dark, but it's black and white, so there's no telling the color. Yeonseo arrives with an armload of swatches from the fabric arcade. Twenty shades of red alone. \"They all look the same.\""],
      [[["가게 형광등 아래 말고, 한낮에 골목 볕 아래로 나가 견본을 저고리 옆에 하나씩 대 보자고 한다", "Suggest skipping the shop's fluorescent light and holding each swatch against the jacket outside in midday sun"], 1, ["골목 볕 아래에서 견본 스무 장이 전혀 달라 보인다. 대부분 연분홍 옆에서 탁해진다. 딱 하나, 붉은 기 도는 자주가 저고리를 환하게 만든다. 정례 사장님이 고개를 끄덕인다. \"옛날 혼례 고름은 다 이 색이었어. 잊고 있었네.\"", "Out in the alley sunlight the twenty swatches look nothing alike. Most turn muddy beside the pale pink. Just one, a reddish purple, makes the jacket glow. Jeongnye nods. \"Old wedding ribbons were all this color. I'd forgotten.\""]],
       ["friend", 1, ["친구가 학교에서 색 재는 기계를 빌려 온다. 흑백 사진 속 고름 밝기와 견본 밝기를 하나하나 비교한다. 연분홍과 밝기 차이가 사진과 똑같이 나는 견본은 셋. 그중 하나를 연서가 고른다. 정례 사장님이 기계를 들여다본다. \"요새는 이런 것도 있네. 내 눈이랑 같은 걸 골랐어.\"", "Your friend borrows a color meter from campus. They compare the ribbon's brightness in the photo against each swatch. Three swatches sit at exactly the same contrast to the pale pink as in the photo. Yeonseo picks one. Jeongnye peers at the device. \"They've got gadgets for this now. It picked the same one my eye did.\""]],
       [["요즘 유행하는 선명한 빨강이 사진에 잘 나오니 그걸로 하자고 한다", "Say the trendy bright red photographs better, so go with that"], 0, ["선명한 빨강 고름이 달린다. 연분홍 저고리가 갑자기 흐릿해 보인다. 정례 사장님이 아무 말 없이 고름 끝을 한 번 접어 본다. 연서가 거울 앞에서 고개를 갸웃한다.", "Bright red ribbons go on. The pale pink suddenly looks washed out. Jeongnye silently folds a ribbon end under once. Yeonseo tilts their head at the mirror."]]]],
    [["잔치 이틀 전. 남은 건 목둘레에 다는 하얀 동정 하나. 정례 사장님이 바늘을 연서에게 내민다. \"이건 네가 달아.\" 연서 손이 떨린다. 첫 땀이 삐뚤게 들어간다. \"망치면 어떡해요. 사장님이 하시면 십 분이면 되잖아요.\"", "Two days before the party. All that's left is the white collar strip. Jeongnye holds out the needle to Yeonseo. \"You sew this one.\" Yeonseo's hands shake. The first stitch goes in crooked. \"What if I ruin it? You'd finish in ten minutes.\""],
      [[["삐뚤어도 연서가 끝까지 달게 하고, 정례 사장님께 고쳐 주지 말고 옆에서 봐 달라고 한다", "Let Yeonseo finish even if it's crooked, and ask Jeongnye to watch rather than redo it"], 1, ["한 시간 반. 땀이 들쭉날쭉하다. 정례 사장님이 손을 뒤로 감춘 채 \"좀 더 촘촘히\"만 몇 번 말한다. 마지막 땀을 매듭짓고 연서가 바늘을 내려놓는다. 동정이 아주 조금 비뚤다. 사장님이 말한다. \"됐다. 이게 네 거야.\"", "An hour and a half. The stitches wander. Jeongnye keeps their hands behind their back and only says \"a little tighter\" now and then. Yeonseo knots the last stitch and sets the needle down. The collar sits ever so slightly askew. Jeongnye says, \"Done. That one's yours.\""]],
       [["안감 안쪽, 다리미 자국 바로 뒤에 연서가 오늘 날짜를 작게 수놓게 하자고 한다", "Suggest Yeonseo embroider today's date small on the lining, right behind the scorch mark"], 1, ["연서가 분홍 실로 숫자를 놓는다. 다리미 자국 뒤에 두 날짜가 겹친다. 하나는 정례 사장님이 안감 솔기에서 찾아낸 할머니 혼례 날, 하나는 오늘. \"쉰여덟 해 차이네.\" 연서가 실을 끊으며 웃는다.", "Yeonseo stitches numbers in pink thread. Behind the scorch, two dates now sit together: Grandma's wedding day, which Jeongnye found inked in a lining seam, and today. \"Fifty-eight years apart.\" Yeonseo snips the thread, smiling."]],
       [["시간이 없으니 정례 사장님이 재봉틀로 빨리 박아 주시는 게 낫겠다고 한다", "Say there's no time, so Jeongnye should just run it through the sewing machine"], 0, ["재봉틀이 드르륵 한 번 돈다. 동정이 반듯하게 붙는다. 연서가 저고리를 받아 들고 \"감사합니다\" 한다. 손바느질 옷에 재봉틀 땀 한 줄이 곧게 지나간다.", "The machine whirs once. The collar goes on perfectly straight. Yeonseo takes the jacket and says thanks. One straight line of machine stitching now runs through a hand-sewn garment."]]]],
    [["팔순 잔치, 대전역 앞 한정식집 작은 방. 연서가 연분홍 저고리를 입고 문을 연다. 할머니가 숟가락을 내려놓는다. 한참 연서를 본다. 그리고 앞섶 왼쪽, 고름 아래를 손가락으로 짚는다. \"이거... 내 다리미 자국이네.\"", "The eightieth birthday party, a small room at a Korean set-meal restaurant by Daejeon Station. Yeonseo opens the door in the pale pink jeogori. Grandma sets down their spoon and looks at Yeonseo a long time. Then a finger touches the left front, under the ribbon. \"That's my iron mark.\""],
      [[["연서가 정례 사장님과 고친 이야기, 안감에 놓은 두 날짜를 할머니께 보여 드리게 한다", "Have Yeonseo tell Grandma about fixing it with Jeongnye, and show the two dates in the lining"], 1, ["할머니가 안감을 뒤집어 두 날짜를 읽는다. 한 번, 또 한 번. \"내가 이 옷 입고 떨던 날이랑, 네가 이걸 꿰맨 날이구나.\" 할머니가 연서 손등의 바늘 자국을 쓰다듬는다. 방 안 가족들이 휴대폰을 내려놓는다.", "Grandma turns back the lining and reads the two dates, once, then again. \"The day I trembled in this, and the day you sewed it.\" Grandma strokes the needle pricks on the back of Yeonseo's hand. Around the room, family members put their phones down."]],
       [["정례 사장님께 잔치에 잠깐 들러 주십사 미리 부탁해 두었다고 한다", "Mention you asked Jeongnye ahead of time to drop by the party"], 1, ["문이 열리고 정례 사장님이 떡 한 상자를 들고 들어온다. 할머니가 눈을 가늘게 뜬다. \"중앙시장 노씨네 한복집? 내 이 저고리를 그 집 어른이 지었는데.\" 정례 사장님이 굳는다. \"우리 엄마가요?\" 두 사람이 손을 맞잡는다. 쉰여덟 해 만에 같은 집 바느질이 돌아왔다.", "The door opens and Jeongnye walks in with a box of rice cakes. Grandma squints. \"The Noh family hanbok shop in the central market? An elder of that shop made this jeogori.\" Jeongnye freezes. \"My mom?\" The two clasp hands. After fifty-eight years, the same shop's stitching came home."]],
       [["잔치 사진을 빨리 찍어 올리자고 연서를 재촉한다", "Hurry Yeonseo to take party photos and post them"], 0, ["연서가 할머니 옆에서 사진을 열 장 찍는다. 조명이 어두워 다시 열 장. 할머니가 웃으며 포즈를 취한다. 다리미 자국 이야기는 그날 끝내 나오지 않는다.", "Yeonseo takes ten photos beside Grandma. The light's dim, so ten more. Grandma smiles and poses. The story of the iron mark never comes up that day."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.jeogori_scrap) K.bag.ITEMS.jeogori_scrap = { ic: "🎀", n: ["연분홍 자투리 천", "Pale pink fabric scrap"], price: 0, buff: 10, d: ["할머니 저고리 시접에서 남은 손톱만 한 연분홍 천. 들고 있으면 10분 동안 XP +10%.", "A fingernail-sized scrap of pale pink left from the seam allowance of Grandma's jeogori. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("old:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("oldjeogori:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🎀 대전역 중앙시장 한복 골목, 열여덟 살 연서가 할머니의 쉰여덟 해 된 저고리를 보자기에 싸 들고 서 있다.", "🎀 In the hanbok alley of Daejeon Station's central market, eighteen-year-old Yeonseo stands holding Grandma's fifty-eight-year-old jeogori in a wrapping cloth."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "oldjeogori"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("jeogori_scrap", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("할머니의 연분홍 저고리", "Grandma's Pale Pink Jeogori"));
      if (good) K.life?.add?.("social", 8);
      K.emit("oldJeogori", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🎀", color: "#f9a8d4", t: L("할머니의 연분홍 저고리", "Grandma's Pale Pink Jeogori"), m: L(`${S.step + 1}/${N}장, 대전역 중앙시장 한복 골목`, `Chapter ${S.step + 1}/${N}, The hanbok alley of Daejeon Station's central market`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "oldjeogori"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🎀 할머니의 연분홍 저고리", "🎀 Grandma's Pale Pink Jeogori"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("정례 한복집 유리창에 흑백 사진 한 장과 연분홍 저고리를 입은 연서 사진이 나란히 붙어 있다.", "In the window of Jeongnye's Hanbok, an old black-and-white photo hangs beside one of Yeonseo in the pale pink jeogori."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 대전역에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Daejeon Station and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orol:" + S.step + a) - mix("orol:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "oldjeogori-done";
            p.append(el("p", null, res.gift ? L("연서가 작은 봉투를 건넨다. \"시접에서 남은 천이에요. 사장님이 하나는 드리라고 하셨어요.\"", "Yeonseo hands you a small envelope. \"Scraps from the seam allowance. Jeongnye said one should go to you.\"") : L("정례 사장님이 실 한 타래를 건넨다. \"단추 떨어지면 이걸로 달아.\"", "Jeongnye hands you a skein of thread. \"Use this when a button comes off.\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.oldJeogori = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
