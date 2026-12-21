/* campus-lifephoto.js: 🧓 인생 사진 찍는 날. 유성 시장 골목 2층 사진관의 하 사장님(지어낸 인물)이 문 닫기 전 어르신 무료 사진을 찍겠다는데 아무도 오지 않아, 이름부터 바꿔 동네 어르신들의 가장 좋은 얼굴을 찍어 주는 시내 이야기 다섯 장.
   - 버스로 유성 도심(yuseong-center)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 빈 사진관, 2장 새 이름, 3장 옷과 주름, 4장 계단, 5장 인화하는 날. 2장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 portrait_print(사진관 견본 인화, 버프).
   이벤트 lifePhoto {step, good, done, warm}
   API: KRPG.lifePhoto = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.lifephoto.v1"  끄기 ?lifephoto=0, 시험 ?lifephotoany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]lifephoto=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.lifephoto.v1", ANY = /[?&]lifephotoany=1\b/.test(location.search), PLACE = "yuseong-center";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["유성 시장 골목, 2층 사진관 창에 종이가 붙어 있다. \"어르신 영정 사진 무료로 찍어 드립니다.\" 사흘째 손님이 없다. 하 사장님이 조명 앞에서 빈 의자를 바라본다. \"마흔 해 하고 내년 봄에 닫아. 마지막으로 좋은 일 하려 했는데.\"", "In a Yuseong market alley, a sign hangs in a second-floor studio window: \"Free memorial portraits for seniors.\" Three days, no one. Ha sits by the lights, looking at an empty chair. \"Forty years, and I close next spring. I wanted to do one last good thing.\""],
      [[["시장 어르신들께 왜 안 오시는지 직접 여쭤 본다", "Ask the market elders yourself why nobody's come"], 1, ["떡집 할머니가 손사래를 친다. \"영정이라니, 아직 안 죽었어.\" 옆 채소 가게 어르신도 웃는다. \"그 말 들으면 계단 올라가기 싫지.\" 하 사장님이 종이를 떼며 머리를 긁는다. \"글자가 문제였네.\"", "The rice-cake grandma waves it off. \"Memorial? I'm not dead yet.\" The elder at the vegetable stall laughs too. \"Hear that word and you don't want to climb the stairs.\" Ha peels the sign off, scratching their head. \"So it was the wording.\""]],
       [["조명과 배경 천을 같이 정리하며 사진관 이야기를 듣는다", "Help set up the lights and backdrop while hearing about the studio"], 1, ["벽에 마흔 해 치 견본 사진이 빼곡하다. 돌잔치, 입학식, 결혼식, 회갑연. 하 사장님이 한 장을 가리킨다. \"이 사람, 돌 사진부터 결혼 사진까지 다 내가 찍었어.\"", "Forty years of sample prints crowd the walls. First birthdays, school entrances, weddings, sixtieth birthdays. Ha points to one. \"I shot this one from their first birthday all the way to their wedding.\""]],
       [["요즘은 휴대폰으로 찍으면 되지 않느냐고 한다", "Ask if people don't just use phone cameras now"], 0, ["하 사장님이 쓴웃음을 짓는다. \"휴대폰 속에 있는 사진은 아무도 벽에 안 걸어.\"", "Ha gives a bitter smile. \"Nobody hangs a photo that lives in a phone.\""]]]],
    [["하 사장님: \"그럼 뭐라고 써야 오시려나.\" 새 종이와 매직펜이 책상 위에 놓여 있다.", "Ha: \"So what should I write to bring them in?\" A fresh sheet and a marker sit on the desk."],
      [[["\"인생 사진 찍는 날\"로 이름을 바꾸고 경로당과 시장 가게를 한 집씩 돌며 알린다", "Rename it \"Best Photo of Your Life Day\" and spread the word shop by shop and at the seniors' center"], 1, ["\"인생 사진? 그건 찍어야지.\" 떡집 할머니가 제일 먼저 이름을 쓴다. 경로당 화이트보드에 신청 명단이 스물셋까지 늘어난다.", "\"Best photo of my life? That I'll do.\" The rice-cake grandma signs up first. The list on the seniors' center whiteboard grows to twenty-three."]],
       ["friend", 1, ["친구가 학교 사람들을 데려온다. 머리 손질 잘하는 사람, 화장 잘하는 사람, 말동무 잘하는 사람. \"촬영 전에 꾸며 드리는 거 우리가 할게요.\"", "Your friend brings people from campus: someone good with hair, someone good with makeup, someone good at chatting. \"We'll do the styling before the shoot.\""]],
       [["동네 어르신들께 단체 문자를 돌린다", "Send a mass text to the neighborhood elders"], 0, ["문자에 답이 하나 온다. \"누구세요?\" 나머지는 읽지도 않는다.", "One reply comes back: \"Who is this?\" The rest go unread."]]]],
    [["신청은 했는데 망설이는 분이 많다. \"입을 옷이 없어.\" \"주름이 이렇게 많은데 뭘 찍어.\" 촬영 날 사흘 전, 명단에서 이름 넷이 지워졌다.", "People signed up, but many are wavering. \"I have nothing to wear.\" \"With all these wrinkles, what's to photograph?\" Three days before the shoot, four names come off the list."],
      [[["동네 한복집과 세탁소에서 옷을 빌려 입는 옷장 한쪽을 차린다", "Set up a borrowable wardrobe with clothes from the local hanbok shop and dry cleaner"], 1, ["세탁소에서 찾아가지 않은 양복 여섯 벌, 한복집에서 고운 저고리 아홉 벌이 온다. 채소 가게 어르신이 넥타이를 대 보며 거울 앞에서 한참 서 있다.", "The dry cleaner sends six unclaimed suits; the hanbok shop sends nine fine jackets. The vegetable-stall elder holds a tie up to the mirror and stands there a long time."]],
       [["촬영 전에 젊을 적 사진을 한 장씩 가져와 이야기를 나누게 한다", "Ask everyone to bring one photo of their younger self to talk about before the shoot"], 1, ["떡집 할머니가 스무 살 사진을 꺼낸다. \"이때 대전 엑스포 갔어.\" 이야기하다 웃음이 터진다. 하 사장님이 그 순간 셔터를 누른다. \"그 얼굴이에요.\"", "The rice-cake grandma pulls out a photo from age twenty. \"I went to the Expo that year.\" Mid-story they burst out laughing. Ha presses the shutter right then. \"That's the face.\""]],
       [["보정으로 주름을 다 지워 드린다고 약속한다", "Promise to retouch all the wrinkles away"], 0, ["하 사장님이 고개를 젓는다. \"그럼 그 사람이 아니잖아.\" 망설이던 어르신이 더 망설인다.", "Ha shakes their head. \"Then it isn't them anymore.\" The hesitant elder hesitates even more."]]]],
    [["촬영 날 아침. 사진관은 2층이고 계단이 가파르다. 지팡이 짚은 어르신 세 분이 계단 아래서 올려다보고만 있다.", "Shoot day morning. The studio is on the second floor, up steep stairs. Three elders with canes stand at the bottom, just looking up."],
      [[["시장 1층 통로에 배경 천과 조명을 내려 임시 촬영장을 차린다", "Bring the backdrop and lights down and set up a pop-up studio in the market aisle"], 1, ["시장 통로 한복판에 사진관이 생긴다. 지나가던 상인들까지 줄을 선다. 하 사장님이 웃는다. \"마흔 해 만에 1층으로 이사했네.\"", "A studio appears in the middle of the market aisle. Passing vendors join the line. Ha laughs. \"Forty years and I finally moved to the ground floor.\""]],
       [["못 나오시는 분들은 집으로 찾아가는 출장 촬영을 잡는다", "Schedule house calls for anyone who can't come out"], 1, ["배경 천을 접어 들고 골목 셋을 돈다. 누워 지내는 어르신이 창가 의자에 앉아 손주 사진을 들고 찍는다. \"이렇게 앉은 것도 오랜만이야.\"", "You fold up the backdrop and make the rounds of three alleys. An elder who's mostly bedridden sits by the window holding a grandchild's photo. \"Haven't sat up like this in a long while.\""]],
       [["계단 오를 수 있는 분만 찍자고 한다", "Shoot only those who can make the stairs"], 0, ["지팡이 세 개가 시장 골목 밖으로 천천히 사라진다. 하 사장님이 그 뒷모습을 오래 본다.", "Three canes slowly disappear down the market alley. Ha watches them go for a long time."]]]],
    [["인화하는 날. 서른한 장이 나왔다. 하 사장님이 첫 장을 들어 빛에 비춰 본다. \"마흔 해 중에 제일 잘 나왔어.\"", "Print day. Thirty-one portraits. Ha holds the first up to the light. \"Best I've done in forty years.\""],
      [[["시장 통로 기둥마다 큰 사진을 걸어 작은 전시를 연다", "Hang large prints on every pillar in the market aisle as a small exhibition"], 1, ["장 보러 온 사람들이 멈춰 선다. \"어머, 떡집 할머니 아니야?\" 할머니가 자기 사진 앞에서 쑥스러워하다가 결국 웃는다. 사진 속과 똑같은 얼굴로.", "Shoppers stop. \"Isn't that the rice-cake grandma?\" The grandma stands shyly in front of their own portrait and finally laughs, with the very same face as in the photo."]],
       [["액자를 집집이 직접 배달하면서, 멀리 사는 가족에게 보낼 한 장을 더 챙겨 드린다", "Deliver the frames door to door, with an extra print to send to family far away"], 1, ["채소 가게 어르신이 두 번째 사진을 봉투에 넣는다. \"서울 사는 우리 애한테 보내야지. 아빠 아직 멋있다고.\" 우체국까지 같이 걷는다.", "The vegetable-stall elder slips the second print into an envelope. \"Sending this to my kid in Seoul. So they know their dad still looks sharp.\" You walk to the post office together."]],
       [["사진 파일만 문자로 보내 드린다", "Just text everyone their photo files"], 0, ["떡집 할머니가 휴대폰을 이리저리 돌려 보다가 묻는다. \"이거 어디 있다는 거야?\"", "The rice-cake grandma turns the phone this way and that and asks, \"So where is it?\""]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.portrait_print) K.bag.ITEMS.portrait_print = { ic: "🧓", n: ["사진관 견본 인화", "A studio sample print"], price: 0, buff: 10, d: ["유성 시장 2층 사진관 하 사장님이 건넨 견본 인화 한 장. 들고 있으면 10분 동안 XP +10%.", "A sample print from Ha's second-floor studio in the Yuseong market. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("lif:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("lifephoto:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🧓 유성 시장 2층 사진관 창에 \"영정 사진 무료\" 종이가 붙어 있다. 사흘째 손님이 없다.", "🧓 A sign in a second-floor studio over the Yuseong market: \"Free memorial portraits.\" Three days, no customers."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "lifephoto"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("portrait_print", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("인생 사진 찍는 날", "Best Photo of Your Life Day"));
      if (good) K.life?.add?.("social", 8);
      K.emit("lifePhoto", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🧓", color: "#f9a8d4", t: L("인생 사진 찍는 날", "Best Photo of Your Life Day"), m: L(`${S.step + 1}/${N}장, 유성 시장 골목`, `Chapter ${S.step + 1}/${N}, Yuseong market alley`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "lifephoto"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🧓 인생 사진 찍는 날", "🧓 Best Photo of Your Life Day"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("유성 시장 통로 기둥마다 어르신 사진이 걸려 있다. 2층 사진관 창엔 \"인생 사진 찍는 날, 다음 달 또 해요\" 종이가 붙었다.", "Portraits of the market elders hang on every pillar in the Yuseong market aisle. The studio window now reads \"Best Photo of Your Life Day, again next month.\""))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 유성 도심에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Yuseong and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orli:" + S.step + a) - mix("orli:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "lifephoto-done";
            p.append(el("p", null, res.gift ? L("하 사장님이 벽에서 견본 사진 한 장을 떼어 준다. \"다음엔 네 차례야. 졸업할 때 와.\"", "Ha takes a sample print off the wall and hands it to you. \"Next time it's your turn. Come when you graduate.\"") : L("하 사장님이 카메라를 가방에 넣으며 손을 흔든다. \"다음 달에도 해.\"", "Ha packs the camera away and waves. \"We're doing it again next month.\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.lifePhoto = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
