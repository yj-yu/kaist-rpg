/* campus-framefaces.js: 🫥 안경테로 기억하는 사람. 대전역 중앙시장에서 부모님 안경점을 물려받은 서른여섯 살 서담(모두 지어낸 인물)은 태어날 때부터 얼굴을 알아보지 못하는 안면인식장애가 있다. 대신 안경테, 목소리, 걸음, 신발로 사람을 기억한다. 단골들이 "요즘 나를 모른 척한다"며 서운해하고, 여덟 살 다현의 학예회가 다가온다. 주인공과 함께하는 시내 이야기 다섯 장.
   - 버스로 대전역 시장 동네(station-market)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 서운한 단골, 2장 얼굴 대신 수첩, 3장 새 외투 입은 단골, 4장 똑같은 토끼 옷 스무 벌, 5장 시장 이름표 날. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 framenote(서담의 단골 수첩 한 장, 버프).
   이벤트 frameFaces {step, good, done, warm}
   API: KRPG.frameFaces = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.framefaces.v1"  끄기 ?framefaces=0, 시험 ?framefacesany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]framefaces=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.framefaces.v1", ANY = /[?&]framefacesany=1\b/.test(location.search), PLACE = "station-market";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["대전역 중앙시장 골목 안경점. 당신이 안경 나사를 조이러 들어가자 할아버지 손님 하나가 문을 쾅 닫고 나간다. \"삼십 년 단골을 몰라봐? 아버지 때는 안 그랬어!\" 서담이 드라이버를 든 채 굳어 있다. \"방금 그분, 안경을 벗고 오셨어요. 그래서...\" 말끝이 흐려진다.", "An optician's down an alley of Daejeon Station's Central Market. As you come in to get a screw tightened, an old customer storms out, slamming the door. \"Thirty years a regular and you don't know me? Your father never did this!\" Seodam stands frozen, screwdriver in hand. \"That customer came in without their glasses. So...\" The sentence trails off."],
      [[["손님이 나간 뒤 서담에게 조용히, 무슨 일인지 물어본다", "After the customer leaves, quietly ask Seodam what's going on"], 1, ["서담이 의자에 앉는다. \"안면인식장애예요. 태어날 때부터. 얼굴이 다 비슷하게 보여요. 저희 엄마 얼굴도 사진으로는 못 맞혀요.\" 계산대 밑에서 낡은 공책을 꺼낸다. 칸마다 안경테 그림. '갈색 뿔테, 왼쪽 다리 테이프, 목소리 낮음, 삼십 년 단골.' \"안경을 벗고 오시면 저한텐 처음 보는 분이에요.\"", "Seodam sits down. \"Prosopagnosia. Since birth. All faces look about the same to me. I can't even pick out my mom from photos.\" From under the counter comes a worn notebook, a frame sketch in each box: \"Brown horn-rims, tape on the left arm, low voice, thirty-year regular.\" \"If they come in without their glasses, to me they're a stranger.\""]],
       [["서담이 손님을 맞을 때 얼굴이 아니라 발밑과 손을 먼저 보는 걸 눈치채고 그걸 물어본다", "Notice that Seodam looks at feet and hands first when greeting people, and ask about it"], 1, ["서담이 놀란 눈으로 본다. \"들켰네요.\" 웃는다. \"신발, 지팡이, 가방, 반지. 얼굴은 안 보여서요. 안면인식장애예요.\" 당신 운동화를 가리킨다. \"학생은 오른쪽 끈이 늘 풀려 있었어요. 지난달에도.\" 당신이 내려다본다. 풀려 있다.", "Seodam looks at you, surprised. \"Caught me.\" A laugh. \"Shoes, canes, bags, rings. Faces don't register for me. It's called prosopagnosia.\" Seodam points at your sneakers. \"Your right lace is always untied. It was last month too.\" You look down. It is."]],
       [["할아버지를 쫓아가, 사장님이 요즘 바빠서 그런 거라고 대신 둘러댄다", "Chase after the grandpa and cover for Seodam by saying the shop's just been busy"], 0, ["할아버지가 콧방귀를 뀐다. \"바쁘면 사람을 몰라봐?\" 다음 날 시장에 소문이 돈다. '안경점 젊은 사장이 손님을 가린다.' 서담 가게에 단골 둘이 더 끊긴다.", "The grandpa snorts. \"Too busy to know people?\" The next day a rumor goes around the market: \"The young optician picks and chooses customers.\" Two more regulars stop coming."]]]],
    [["서담이 공책을 펼친다. 단골 이백 명. 안경테 그림, 목소리, 걸음, 늘 하는 말. \"아버지는 얼굴로 기억했어요. 저는 이걸로 해요. 근데 안경 벗고 오시거나, 새 옷 입고 오시면 끝이에요.\" 서담이 공책을 덮는다.", "Seodam opens the notebook: two hundred regulars. Frame sketches, voices, gaits, the things they always say. \"My father remembered faces. I do it with this. But if someone comes without glasses, or in new clothes, I'm lost.\" Seodam closes the notebook."],
      [[["가게 문에 '들어오실 때 이름 한 번만 불러 주세요. 사장이 얼굴을 못 알아봅니다' 안내를 붙이자고 한다", "Suggest a sign on the door: \"Please say your name once when you come in. The owner can't recognize faces\""], 1, ["서담이 한참 망설인다. 그리고 쓴다. '저는 얼굴을 알아보지 못합니다. 들어오실 때 이름 한 번만 불러 주세요. 그럼 반갑게 인사할게요.' 다음 날, 첫 손님이 문을 열며 말한다. \"떡집 판례이요.\" 서담 얼굴이 환해진다. \"아, 금테 반달 안경! 다리 조이러 오셨죠?\"", "Seodam hesitates a long time, then writes: \"I can't recognize faces. Please say your name once when you come in, and I'll greet you properly.\" The next day the first customer opens the door: \"Panrye, from the rice-cake shop.\" Seodam lights up. \"Ah, gold half-rims! Here to tighten the arms?\""]],
       [["공책에 단골마다 '안경 말고 하나 더' 칸을 만들자고 한다. 목소리 버릇, 늘 드는 가방", "Suggest adding a \"one more thing besides the glasses\" column for each regular: a verbal tic, the bag they always carry"], 1, ["둘이 한 주 내내 칸을 채운다. '헛기침 두 번.' '빨간 장바구니.' '꼭 날씨 얘기부터.' 다음 주, 안경 없이 들어온 손님이 헛기침을 두 번 한다. 서담이 고개를 든다. \"철물점 사장님?\" 손님이 놀란다. \"어떻게 알았어?\" 서담이 공책을 톡톡 친다.", "The two of you spend the week filling it in. \"Two throat-clears.\" \"Red shopping basket.\" \"Always starts with the weather.\" The next week a customer comes in without glasses and clears their throat twice. Seodam looks up. \"The hardware store owner?\" The customer is startled. \"How'd you know?\" Seodam taps the notebook."]],
       [["단골들 사진을 찍어 벽에 붙이고 외우자고 한다", "Suggest photographing the regulars and memorizing a wall of their photos"], 0, ["서담이 고개를 젓는다. \"사진은 더 안 돼요. 다 똑같아 보여요.\" 그래도 해 본다. 한 주 뒤 사진 벽 앞에서 서담이 이름 다섯 개를 다 틀린다. 손님 하나가 그걸 보고 웃는다. 서담은 사진을 뗀다.", "Seodam shakes their head. \"Photos are even worse. They all look the same.\" They try anyway. A week later, at the photo wall, Seodam gets all five names wrong. A customer sees and laughs. Seodam takes the photos down."]]]],
    [["토요일 장날, 가게가 붐빈다. 문이 열리고 누군가 들어온다. 새 털외투, 새 안경테. 이름을 안 부른다. \"나야 나, 몰라?\" 서담이 웃음을 짓는다. 모른다. 손님 얼굴이 굳기 시작한다. 뒤에 손님이 셋 더 서 있다.", "Saturday market day, and the shop is packed. Someone comes in: new fur coat, new frames. No name. \"It's me! Don't you know me?\" Seodam smiles. No idea. The customer's face starts to harden. Three more customers wait behind."],
      [[["서담에게 정직하게 \"성함 한 번만 알려 주세요\"라고 말해도 된다고 눈짓한다", "Signal to Seodam that it's fine to say honestly, \"Could you tell me your name, just once?\""], 1, ["서담이 숨을 고른다. \"죄송해요. 제가 얼굴을 못 알아봐요. 성함 한 번만요.\" 손님이 멈칫한다. \"...반찬가게 옥향.\" \"아! 은테 동그란 안경 쓰시던! 새 테 잘 어울리세요.\" 손님 얼굴이 풀린다. \"그래? 우리 애가 골라 준 건데.\" 뒤의 손님들이 문 옆 안내문을 읽는다. 다음 손님부터 다들 이름을 먼저 말한다.", "Seodam takes a breath. \"I'm sorry. I can't recognize faces. Just your name, once?\" The customer pauses. \"...Okhyang, from the side-dish shop.\" \"Oh! The round silver frames! The new ones suit you.\" The customer's face softens. \"Yeah? My kid picked them out.\" The customers behind read the sign by the door. From then on, everyone says their name first."]],
       ["friend", 1, ["친구가 문 앞에 서서 들어오는 손님마다 웃으며 묻는다. \"성함이요? 사장님께 전해 드릴게요.\" 그러고는 서담에게 크게 외친다. \"반찬가게 옥향 님 오셨어요!\" 시장 안내 방송 같다. 손님들이 재미있어한다. 옥향 할머니가 웃는다. \"이거 좋네. 내가 왔다고 동네방네 알리고.\"", "Your friend stands by the door and smiles at each customer. \"Your name? I'll let the owner know.\" Then calls out to Seodam, \"Okhyang from the side-dish shop is here!\" Like a market announcement. The customers love it. Grandma Okhyang laughs. \"I like this. Announcing my arrival to the whole street.\""]],
       [["반가운 척 대충 맞장구치고 넘어가자고 한다", "Suggest just faking recognition and playing along"], 0, ["\"아, 네네! 오랜만이에요!\" 서담이 맞장구친다. 손님이 묻는다. \"지난번에 맞춘 돋보기는 어때?\" 서담이 엉뚱한 안경을 꺼낸다. 손님 얼굴이 하얘진다. \"나 아니잖아. 몰랐으면서.\" 손님이 나간다.", "\"Oh, yes, yes! Long time no see!\" Seodam plays along. The customer asks, \"How are the reading glasses I ordered last time?\" Seodam pulls out the wrong pair. The customer goes pale. \"That's not mine. You didn't know me at all.\" The customer leaves."]]]],
    [["다현의 학예회 날. 초등학교 강당. 1학년 스무 명이 똑같은 토끼 옷을 입고 무대에 선다. 서담이 객석에서 손을 꽉 쥔다. \"어느 게 다현이야.\" 다현은 안경을 쓰지 않는다. 목소리도 노래에 섞여 안 들린다.", "Dahyeon's school show. In the elementary school auditorium, twenty first graders stand on stage in identical rabbit costumes. In the audience Seodam grips their own hands. \"Which one is Dahyeon?\" Dahyeon doesn't wear glasses, and the voice is lost in the singing."],
      [[["어제 다현이 고른 '둘만의 신호'를 기억해 내라고 귓속말한다. 노래 끝에 왼쪽 귀를 두 번 만지기로 한 것", "Whisper a reminder of the secret signal Dahyeon chose yesterday: touching the left ear twice at the end of the song"], 1, ["노래가 끝난다. 스무 마리 토끼 중 하나가 왼쪽 귀를 톡, 톡. 서담이 벌떡 일어나 손을 흔든다. \"다현아!\" 토끼가 두 손을 흔든다. 공연이 끝나고 다현이 달려온다. \"봤어? 나 찾았어?\" \"찾았지. 왼쪽 귀.\" 다현이 의기양양하다. \"내가 정한 거야.\"", "The song ends. Among twenty rabbits, one taps their left ear: tap, tap. Seodam jumps up waving. \"Dahyeon!\" The rabbit waves both hands. After the show Dahyeon comes running. \"Did you see? Did you find me?\" \"Of course. Left ear.\" Dahyeon is triumphant. \"I picked that.\""]],
       [["다현 토끼 옷에 다현이 직접 고른 노란 리본을 달게 했던 걸 떠올리게 한다", "Remind Seodam about the yellow ribbon Dahyeon chose to pin on their rabbit costume"], 1, ["서담이 무대를 훑는다. 스무 마리 토끼. 노란 리본 하나. 서담이 휴대폰을 든다. 처음으로 다현만 찍힌 동영상. 집에 와서 다현이 말한다. \"내일도 리본 달고 갈래. 아빠가 나 찾게.\"", "Seodam scans the stage. Twenty rabbits. One yellow ribbon. Seodam raises the phone: the first video with just Dahyeon in it. At home Dahyeon says, \"I'll wear the ribbon tomorrow too. So you can find me.\""]],
       [["어차피 못 찾을 테니 그냥 전체를 찍고 나중에 선생님께 물어보자고 한다", "Say you won't find Dahyeon anyway, so just film everyone and ask the teacher later"], 0, ["서담이 강당 전체를 찍는다. 공연이 끝나고 다현이 달려온다. \"나 봤어? 나 어디 있었어?\" 서담이 대답을 못 한다. 다현 입술이 삐죽 나온다. 그날 밤, 다현은 학예회 이야기를 하지 않는다.", "Seodam films the whole auditorium. After the show Dahyeon runs up. \"Did you see me? Where was I?\" Seodam can't answer. Dahyeon's lip juts out. That night Dahyeon doesn't talk about the show."]]]],
    [["봄, 중앙시장 상인회 회의. 서담 이야기가 돈다. 판례 사장님이 말한다. \"생각해 보니 우리도 손님 이름 잘 몰라. 얼굴만 알지. 삼십 년을 봤는데.\" 상인회장이 서담을 본다. \"뭐 좋은 생각 없어요?\"", "Spring, a meeting of the Central Market merchants' association. Seodam's story has been making the rounds. Panrye from the rice-cake shop says, \"Come to think of it, we don't know our customers' names either. Just faces. After thirty years.\" The association head looks at Seodam. \"Any good ideas?\""],
      [[["시장 전체가 한 달에 한 번 '이름 먼저 부르는 날'을 하자고 한다. 상인도 손님도 이름표를 단다", "Suggest a market-wide \"names first\" day once a month, with name tags for merchants and customers alike"], 1, ["첫 이름표 날. 떡집 판례, 철물점 만식, 반찬가게 옥향. 손님들도 이름표를 단다. 생선가게 앞에서 두 할머니가 서로 이름표를 보다 손뼉을 친다. \"우리 삼십 년 동안 인사만 했지 이름은 처음이네!\" 서담 가게 문 앞에 줄이 선다. 다들 이름을 먼저 말한다.", "The first name-tag day. Panrye from the rice-cake shop, Mansik from the hardware store, Okhyang from the side-dish shop. Customers wear tags too. In front of the fish stall two grandmas read each other's tags and clap. \"Thirty years of saying hello and this is the first time we've learned each other's names!\" A line forms at Seodam's door. Everyone says their name first."]],
       [["서담의 단골 수첩 방식을 상인들에게 나눠, 가게마다 '단골 한 줄 수첩'을 만들자고 한다", "Suggest sharing Seodam's notebook method so each shop keeps a \"one line per regular\" notebook"], 1, ["서담이 공책 한 쪽을 복사해 나눈다. '이름, 늘 사는 것, 하나 더.' 떡집 공책 첫 줄. '만식, 꿀떡 한 팩, 꼭 날씨 얘기.' 한 달 뒤 상인회장이 말한다. \"단골이 안 보이면 공책 보고 전화를 해. 아프다는 할머니를 그렇게 찾았어.\"", "Seodam copies a notebook page and hands it out: \"Name, what they always buy, one more thing.\" First line in the rice-cake shop's notebook: \"Mansik, one pack of honey rice cakes, always talks weather.\" A month later the association head says, \"When a regular stops showing up we check the notebook and call. That's how we found a grandma who'd fallen ill.\""]],
       [["서담 사연을 시장 홍보 영상으로 만들자고 한다", "Suggest turning Seodam's story into a market promo video"], 0, ["영상 제목은 '얼굴 못 알아보는 안경사'. 구경 오는 사람이 늘어난다. 다들 서담 앞에서 장난을 친다. \"나 누구게?\" 서담이 가게 문 안내문을 뗀다. 이름을 먼저 말해 주던 단골들도 그 주엔 안 온다.", "The video's title: \"The Optician Who Can't Recognize Faces.\" Gawkers start coming. They all play games in front of Seodam: \"Guess who I am?\" Seodam takes down the door sign. Even the regulars who used to say their names stay away that week."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.framenote) K.bag.ITEMS.framenote = { ic: "🫥", n: ["서담의 단골 수첩 한 장", "A page of Seodam's regulars notebook"], price: 0, buff: 10, d: ["안경테 그림 옆에 '오른쪽 끈 늘 풀림'. 당신 칸이다. 들고 있으면 10분 동안 XP +10%.", "A frame sketch with \"right lace always untied\" beside it. Your entry. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("fra:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("framefaces:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🫥 대전역 중앙시장 안경점, 할아버지 손님이 문을 쾅 닫고 나간다. \"삼십 년 단골을 몰라봐?\"", "🫥 At a Central Market optician's by Daejeon Station, an old customer storms out. \"Thirty years a regular and you don't know me?\""));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "framefaces"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("framenote", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("안경테로 기억하는 사람", "Remembered by Their Frames"));
      if (good) K.life?.add?.("social", 8);
      K.emit("frameFaces", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🫥", color: "#c4b5fd", t: L("안경테로 기억하는 사람", "Remembered by Their Frames"), m: L(`${S.step + 1}/${N}장, 대전역 중앙시장 안경점과 초등학교 강당`, `Chapter ${S.step + 1}/${N}, A Central Market optician's by Daejeon Station and an elementary school auditorium`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "framefaces"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🫥 안경테로 기억하는 사람", "🫥 Remembered by Their Frames"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("중앙시장은 달마다 '이름 먼저 부르는 날'. 상인도 손님도 이름표를 단다.", "Once a month Central Market holds a \"names first\" day. Merchants and customers alike wear name tags."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 대전역 시장 동네에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to the Daejeon Station market area and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orfr:" + S.step + a) - mix("orfr:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "framefaces-done";
            p.append(el("p", null, res.gift ? L("서담이 수첩 한 장을 찢어 준다. \"학생 칸이에요. 신발 끈은 묶고 다녀요. 그래도 알아볼게요.\"", "Seodam tears out a notebook page. \"Your entry. Tie your laces. I'll still know you.\"") : L("다현이 말한다. \"이름만 먼저 말해 주면 돼요. 그럼 우리 아빠가 반가워해요.\"", "Dahyeon says, \"Just say your name first. Then my dad will be happy to see you.\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.frameFaces = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
