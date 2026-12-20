/* campus-hanjidoor.js: 🌿 잎 넣은 창호지 문. 송촌동 동춘당 공원 옆 마을 사랑방(옛 한옥) 문살 창호지가 아이들 손가락 구멍으로 숭숭하자, 표구사를 하던 덕만 할아버지, 초등 2학년 로아, 마을 해설사 정윤(모두 지어낸 인물)과 주인공이 늦가을에 창호지를 새로 바르는 시내 이야기 다섯 장.
   - 버스로 대덕, 송촌(daedeok-songchon)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 구멍 난 문, 2장 풀 쑤기, 3장 바르기, 4장 잎 넣기, 5장 첫눈 오는 날. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 paper_petal(잎 넣은 창호지 조각, 버프).
   이벤트 hanjiDoor {step, good, done, warm}
   API: KRPG.hanjiDoor = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.hanjidoor.v1"  끄기 ?hanjidoor=0, 시험 ?hanjidoorany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]hanjidoor=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.hanjidoor.v1", ANY = /[?&]hanjidoorany=1\b/.test(location.search), PLACE = "daedeok-songchon";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["늦가을, 송촌동 동춘당 공원 옆 마을 사랑방. 옛 한옥 대청 문살 창호지에 손가락 구멍이 스무 개 넘게 났다. 찬바람이 숭숭 든다. 덕만 할아버지가 혀를 찬다. 문 뒤에서 초등 2학년 로아가 손가락을 감춘다. \"구멍 내면 밖이 동그랗게 보여서요.\"", "Late autumn, the village sarangbang beside Dongchundang Park in Songchon-dong. The paper on the old hanok's lattice doors has over twenty finger holes. Cold wind whistles through. Grandpa Deokman clicks their tongue. Behind the door, second-grader Roa hides a finger. \"When you poke a hole, the outside looks round.\""],
      [[["로아를 탓하는 대신, 다시 바를 때 아이들이 내다볼 '잎 창'을 만들어 주자고 한다", "Instead of scolding Roa, suggest that when the doors are redone, the kids get a \"leaf window\" to peek through"], 1, ["덕만 할아버지가 눈썹을 올린다. \"잎 창이라. 옛날엔 문에 국화잎, 단풍잎 넣어 발랐지.\" 로아가 손가락을 내민다. \"제가 잎 주워 올게요!\" 할아버지가 웃음을 참는다.", "Grandpa Deokman raises an eyebrow. \"A leaf window. In the old days we pressed chrysanthemum and maple leaves into door paper.\" Roa sticks the finger out. \"I'll collect leaves!\" Grandpa holds back a laugh."]],
       [["문짝마다 구멍 수와 문살 칸 수를 세어 한지가 몇 장 필요한지 적는다", "Count holes and lattice panes on each door and note how many hanji sheets are needed"], 1, ["문짝 여섯, 칸이 모두 백마흔넷. 해설사 정윤이 공책을 들여다본다. \"한지 열두 장에 여유로 두 장.\" 덕만 할아버지가 고개를 끄덕인다. \"표구사 할 때도 셈부터 했어.\"", "Six doors, a hundred forty-four panes. Village guide Jeongyun looks over the notebook. \"Twelve sheets of hanji, plus two spare.\" Grandpa Deokman nods. \"When I ran a framing shop, I always counted first too.\""]],
       [["구멍마다 투명 테이프를 붙여 막는다", "Patch every hole with clear tape"], 0, ["테이프가 반짝거린다. 덕만 할아버지가 문을 열었다 닫는다. 테이프 하나가 떨어져 마루에 붙는다. 로아가 그 옆에 새 구멍을 낸다.", "The tape shines. Grandpa Deokman opens and shuts the door. One piece falls off and sticks to the floor. Roa pokes a new hole right beside it."]]]],
    [["사랑방 부엌. 덕만 할아버지가 밀가루 한 봉지와 냄비를 꺼낸다. \"사 온 풀은 너무 세서 문살이 상해. 그런데 묵은 종이부터 떼야지.\" 문살에 낡은 창호지가 겹겹이 눌어붙어 있다.", "The sarangbang kitchen. Grandpa Deokman brings out a bag of flour and a pot. \"Store-bought paste is too strong; it damages the lattice. But first the old paper has to come off.\" Layers of old paper are stuck fast to the frames."],
      [[["분무기로 묵은 종이에 물을 뿌려 불린 뒤 손으로 살살 떼자고 한다", "Suggest misting the old paper with a spray bottle to soften it, then peeling it off gently by hand"], 1, ["십 분 뒤 종이가 흐물흐물해진다. 로아가 손톱으로 끝을 잡아당기자 한 칸이 통째로 벗겨진다. \"우와!\" 문살 나무가 다치지 않고 말갛게 드러난다. 덕만 할아버지가 문살을 쓰다듬는다.", "Ten minutes later the paper goes limp. Roa pulls a corner with a fingernail and a whole pane peels off at once. \"Whoa!\" The lattice wood shows up clean and unharmed. Grandpa Deokman runs a hand along it."]],
       [["할아버지 옆에서 약불에 밀가루 풀을 쉬지 않고 젓는다", "Stand by Grandpa and stir the flour paste over low heat without stopping"], 1, ["\"멈추면 눌어.\" 이십 분 동안 나무 주걱을 돌린다. 풀이 뿌옇다가 투명해진다. 덕만 할아버지가 손가락으로 찍어 본다. \"됐다. 이 정도면 내년 이맘때 물만 뿌려도 떨어져.\"", "\"Stop and it scorches.\" You turn the wooden paddle for twenty minutes. The paste goes from cloudy to clear. Grandpa Deokman tests it with a finger. \"That's it. Next year, a little water and it'll come right off.\""]],
       [["시간 아끼게 칼로 묵은 종이를 긁어낸다", "Scrape the old paper off with a knife to save time"], 0, ["칼끝에 문살이 긁혀 하얀 결이 일어난다. 덕만 할아버지가 칼을 빼앗는다. \"이 문살이 백 년 된 거야.\" 그날은 긁힌 자리에 사포질만 하다 해가 진다.", "The blade scratches the lattice, raising white grain. Grandpa Deokman takes the knife away. \"This lattice is a hundred years old.\" The rest of the day goes to sanding the scratches."]]]],
    [["바르는 날. 대청마루에 문짝 여섯을 눕혔다. 정윤 해설사가 동네 아이 다섯을 데려왔다. 덕만 할아버지가 한지를 편다. \"주름 하나 없이 팽팽하게. 그게 어려워.\"", "Pasting day. Six doors lie flat on the wooden floor. Guide Jeongyun has brought five neighborhood kids. Grandpa Deokman spreads out the hanji. \"Taut, not a single wrinkle. That's the hard part.\""],
      [[["문살에 풀을 얇게 바르고 종이를 얹은 뒤, 마르기 전에 분무기로 물을 살짝 뿌려 두자고 한다", "Spread paste thinly on the lattice, lay the paper on, and mist it lightly before it dries"], 1, ["처음엔 종이가 쭈글쭈글하다. 로아가 울상이다. \"망했어요.\" 한 시간 뒤, 마르면서 종이가 북처럼 팽팽해진다. 로아가 손가락으로 톡 튕긴다. 퉁. 덕만 할아버지가 웃는다. \"한지는 마르면서 펴져.\"", "At first the paper is all crinkled. Roa looks crushed. \"It's ruined.\" An hour later, as it dries, the paper pulls drum-tight. Roa flicks it with a finger. Thunk. Grandpa Deokman laughs. \"Hanji smooths itself as it dries.\""]],
       ["friend", 1, ["친구가 학교 전통문화 동아리를 데려온다. 대학생들이 아이들과 짝을 지어 문짝 하나씩 맡는다. 한 사람이 종이를 들고 한 사람이 솔로 쓴다. 정윤 해설사가 사진을 찍는다. 덕만 할아버지가 문짝 사이를 돌며 솔질 방향만 고쳐 준다. \"가운데서 바깥으로.\"", "Your friend brings the campus traditional culture club. The students pair up with the kids, one door per pair: one holds the paper, one brushes. Guide Jeongyun takes photos. Grandpa Deokman walks between the doors, correcting only the brush direction. \"Center outward.\""]],
       [["바람 덜 들게 두 장씩 겹쳐 두껍게 바르자고 한다", "Suggest doubling every sheet so less wind gets in"], 0, ["두 겹 문이 마르자 방 안이 어둑해진다. 정윤 해설사가 말한다. \"창호지는 빛이 들어오라고 바르는 거예요.\" 덕만 할아버지가 한 겹을 다시 떼어 낸다.", "When the double-layer doors dry, the room goes dim. Guide Jeongyun says, \"Door paper is there to let light in.\" Grandpa Deokman peels one layer back off."]]]],
    [["잎 넣는 날. 로아와 아이들이 비닐봉지 가득 잎을 주워 왔다. 단풍잎, 은행잎, 국화잎, 그리고 바삭바삭 부서진 낙엽. 덕만 할아버지가 문고리 둘레를 가리킨다. \"여기가 손이 제일 많이 닿는 데야.\"", "Leaf day. Roa and the kids have brought bags full of leaves: maple, ginkgo, chrysanthemum, and crumbly dry ones. Grandpa Deokman points around the door handle. \"This spot gets touched the most.\""],
      [[["문고리 둘레에 한 겹을 덧바르며 그 사이에 잎을 넣어, 손때도 막고 잎 창도 만든다", "Paste an extra layer around each door handle with leaves pressed between, both guarding against hand wear and making a leaf window"], 1, ["단풍잎 하나, 은행잎 둘, 국화잎 셋. 덕만 할아버지가 덧종이를 둥글게 오려 덮는다. 햇빛이 들자 잎이 문 위에 떠오른다. 로아가 문 앞에 서서 숨을 죽인다. \"구멍보다 이게 더 예뻐요.\"", "One maple leaf, two ginkgo, three chrysanthemum. Grandpa Deokman cuts a round extra sheet to cover them. When sunlight hits, the leaves seem to float on the door. Roa stands still in front of it. \"This is prettier than a hole.\""]],
       [["부서진 낙엽은 빼고, 아이마다 제일 마음에 드는 잎 하나씩만 고르게 한다", "Leave out the crumbly ones and have each kid pick just one favorite leaf"], 1, ["아이들이 잎을 한참 고른다. 정윤 해설사가 문 아래쪽 작은 칸에 이름 대신 잎을 하나씩 넣는다. \"내년에 와서 내 잎 찾기.\" 로아는 반쯤 빨간 단풍잎을 고른다. \"반은 아직 여름이에요.\"", "The kids take a long time choosing. Guide Jeongyun puts one leaf per child in the small lower panes, in place of names. \"Come back next year and find your leaf.\" Roa picks a maple leaf that's half red. \"Half of it is still summer.\""]],
       [["문짝 한가운데 잎으로 큰 그림을 꾸미자고 한다", "Suggest making a big leaf picture across the middle of each door"], 0, ["잎이 겹쳐 붙으며 문 가운데가 시커멓다. 방 안 빛이 반으로 준다. 사흘 뒤 마른 잎이 부서져 종이가 찢어진다. 덕만 할아버지가 그 칸을 다시 바른다.", "The overlapping leaves turn the middle of each door dark. Half the light in the room is gone. Three days later the dried leaves crumble and tear the paper. Grandpa Deokman redoes those panes."]]]],
    [["첫눈 오는 날. 사랑방 문을 다 닫고 안에 앉으니 하얀 빛이 은은하다. 잎 그림자가 마루에 떨어진다. 그런데 로아가 고개를 푹 숙이고 있다. 아래 칸에 새 손가락 구멍 하나. \"눈 오는 거 보고 싶어서요.\"", "First snow. With all the sarangbang doors shut, a soft white light fills the room. Leaf shadows fall on the floor. But Roa is hanging their head. A new finger hole in a lower pane. \"I wanted to see the snow.\""],
      [[["그 구멍에 작은 은행잎을 대고 덧종이를 바르는 법을 로아에게 가르쳐 '구멍 수리 당번'으로 삼는다", "Teach Roa how to cover the hole with a small ginkgo leaf and a patch, and make them the \"hole repair monitor\""], 1, ["로아가 풀을 찍어 동그란 덧종이를 붙인다. 은행잎 하나가 구멍을 덮는다. 덕만 할아버지가 남은 풀과 붓을 작은 통에 담아 로아에게 준다. \"이제 구멍 나면 네가 고쳐.\" 로아가 통을 꼭 안는다.", "Roa dabs paste and sticks on a round patch. One ginkgo leaf covers the hole. Grandpa Deokman packs the leftover paste and a brush into a small tin and gives it to Roa. \"From now on, holes are yours to fix.\" Roa hugs the tin."]],
       [["정윤 해설사와 해마다 입동 무렵 '문 바르는 날'을 마을 행사로 정한다", "Work with Guide Jeongyun to make a yearly \"door papering day\" around the start of winter a village event"], 1, ["정윤 해설사가 마을 게시판에 날짜를 적는다. '입동 앞 토요일, 문 바르는 날. 잎 하나씩 가져오세요.' 덕만 할아버지가 그 밑에 쓴다. '풀은 내가 쑨다.' 로아가 맨 밑에 은행잎 그림을 그린다.", "Guide Jeongyun writes the date on the village board: \"Saturday before the start of winter, door papering day. Bring one leaf each.\" Grandpa Deokman writes under it: \"I'll make the paste.\" Roa draws a ginkgo leaf at the very bottom."]],
       [["어차피 또 찢어질 테니 유리문으로 바꾸자고 한다", "Say it'll just tear again, so switch to glass doors"], 0, ["덕만 할아버지가 말없이 문을 연다. 눈이 들어온다. 정윤 해설사가 조용히 말한다. \"유리문이면 잎은 못 넣죠.\" 로아가 구멍에 손가락을 다시 댄다.", "Grandpa Deokman opens the door without a word. Snow drifts in. Guide Jeongyun says quietly, \"With glass doors, there'd be no leaves.\" Roa puts a finger to the hole again."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.paper_petal) K.bag.ITEMS.paper_petal = { ic: "🌿", n: ["잎 넣은 창호지 조각", "A leaf-pressed door paper scrap"], price: 0, buff: 10, d: ["송촌 사랑방 문 바르는 날 남은 한지에 은행잎을 넣어 바른 조각. 빛에 비추면 잎이 뜬다. 들고 있으면 10분 동안 XP +10%.", "A hanji scrap from door papering day at the Songchon sarangbang, with a ginkgo leaf pressed in. Hold it to the light and the leaf floats. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("han:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("hanjidoor:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🌿 동춘당 공원 옆 사랑방, 구멍 숭숭 난 창호지 문 뒤에서 로아가 손가락을 감춘다.", "🌿 At the sarangbang by Dongchundang Park, Roa hides a finger behind a door paper full of holes."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "hanjidoor"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("paper_petal", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("잎 넣은 창호지 문", "The Leaf-Pressed Paper Doors"));
      if (good) K.life?.add?.("social", 8);
      K.emit("hanjiDoor", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🌿", color: "#bef264", t: L("잎 넣은 창호지 문", "The Leaf-Pressed Paper Doors"), m: L(`${S.step + 1}/${N}장, 동춘당 공원 옆 마을 사랑방`, `Chapter ${S.step + 1}/${N}, The village sarangbang by Dongchundang Park`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "hanjidoor"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🌿 잎 넣은 창호지 문", "🌿 The Leaf-Pressed Paper Doors"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("송촌 사랑방 문고리 둘레에 단풍잎, 은행잎이 떠 있다. 아래 칸 하나엔 반쯤 빨간 잎.", "Maple and ginkgo leaves float around the door handles of the Songchon sarangbang. In one lower pane, a half-red leaf."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 대덕, 송촌에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Daedeok or Songchon and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orha:" + S.step + a) - mix("orha:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "hanjidoor-done";
            p.append(el("p", null, res.gift ? L("덕만 할아버지가 은행잎 넣은 한지 조각을 건넨다. \"남은 걸로 하나 발랐어. 기숙사 창에 대 봐. 빛이 달라.\"", "Grandpa Deokman hands you a hanji scrap with a ginkgo leaf inside. \"Made one from the leftovers. Hold it up to your dorm window. The light changes.\"") : L("로아가 풀통을 흔든다. \"구멍 나면 저한테 말해요! 제가 당번이에요!\"", "Roa shakes the paste tin. \"If there's a hole, tell me! I'm the monitor!\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.hanjiDoor = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
