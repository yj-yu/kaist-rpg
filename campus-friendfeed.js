/* campus-friendfeed.js: 📸 친구 스토리. 휴대폰 앱 하나. 만난 친구들(특수 인물)이 짧은 글을 올린다.
   - 나와 함께한 일(노래방, 빵집, 조기축구, 김장, 철 산책, 터미널 배웅, 비 오는 날 전, 친구네 저녁, 약속 겹침, 0시 축제, 첫눈, 시험 야식, 무지개, 절친 여행, 사진관, 보드게임, 분수, 산행, 설날 윷놀이, 우암 해설, 막차 데리러 가기, 다리 놓기, MT, 모임, 깜짝 파티, 집들이, 고민 상담, 화해, 이사, 병문안, 탁구)이 끝나면 함께한 친구가 그 이야기를 올린다.
   - 그 밖에 하루 한두 개, 만난 친구의 평범한 하루 글(시간대마다 다름).
   - ❤️ 누르면 하루 세 번까지 그 친구 우정 +1. 💬 댓글(셋 중 하나)은 친구마다 하루 한 번 +2. 최근 30개만 남긴다.
   이벤트 feedLike {id}, feedComment {id, k}
   API: KRPG.friendFeed = {open(), post(id, ko, en, ic), like(postK), comment(postK, k), list(), state}  글마다 번호 k  저장 "kaist.friendfeed.v1"  끄기 ?friendfeed=0 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]friendfeed=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.friendfeed.v1", MAX = 30, LIKES = 3;
  let S = { seq: 0, posts: [], likeDay: -1, likes: 0, cmt: {}, amb: -1, unseen: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o, posts: o.posts || [], cmt: o.cmt || {} }; } catch (e) {}
  for (const p of S.posts) if (p.k == null) p.k = ++S.seq;
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const mix = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); return (h ^ (h >>> 15)) >>> 0; };
  // 평범한 하루 글: [시작 시, 끝 시, ic, ko, en]
  const AMB = [
    [6, 10, "☕", "아침 커피 없으면 나는 사람이 아니다", "Without morning coffee I'm not a person"],
    [7, 11, "🚌", "버스 놓쳐서 뛰었는데 기사님이 기다려 주셨다. 오늘 운 다 썼다", "Ran for the bus and the driver waited. Used up today's luck"],
    [11, 14, "🍱", "학식 오늘 대박. 줄 서는 보람이 있다", "Cafeteria is amazing today. Worth the line"],
    [11, 15, "🦆", "오리연못 오리들 오늘 단체로 산책 중", "The pond ducks are out on a group walk today"],
    [13, 18, "📚", "도서관 창가 자리 잡았다. 오늘은 진짜 집중한다(아마)", "Got a window seat at the library. Real focus today (probably)"],
    [14, 19, "🌳", "잔디밭에 누우니까 과제가 사라졌다. 기분만", "Lying on the lawn made my assignments disappear. In spirit"],
    [16, 20, "🏃", "갑천 따라 달렸다. 노을이 반칙이다", "Ran along Gapcheon. The sunset is cheating"],
    [18, 23, "🍜", "야식 고민 30분째. 결국 라면", "Thirty minutes deciding on a late-night snack. Ramen, obviously"],
    [20, 24, "🔭", "오늘 별 진짜 많다. 고개 들어 봐", "So many stars tonight. Look up"],
    [21, 26, "💻", "코드가 돌아간다. 왜 돌아가는지는 모른다", "The code runs. No idea why"],
    [22, 27, "🌙", "기숙사 복도에서 라면 냄새 나면 다 같이 배고파진다", "When ramen smell hits the dorm hallway, everyone gets hungry"],
    [9, 17, "🐈", "고양이 급식소에 새 얼굴 등장. 이름 공모합니다", "A new face at the cat feeding station. Name suggestions welcome"]
  ];
  const CMT = { cheer: ["👏", ["멋지다!", "Awesome!"]], lol: ["😂", ["ㅋㅋㅋ 이거 나도 알아", "LOL, I know this feeling"]], join: ["🙋", ["다음엔 나도 불러", "Invite me next time"]] };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12;
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const met = () => (K.specials?.list?.() || []).filter(s => s.met).map(s => s.id);
    function post(id, ko, en, ic) {
      if (!id || !K.specials?.info?.(id)) return null;
      const p = { k: ++S.seq, id, ic: ic || "📸", t: [ko, en], day: d(), h: Math.floor(h()), liked: false, c: null };
      S.posts.unshift(p); S.posts = S.posts.slice(0, MAX); S.unseen++; save(); return p;
    }
    // 함께한 일 → 친구 글
    const ON = (ev, ids, ko, en, ic) => K.on(ev, e => { if (!e) return; const list = [].concat(ids(e) || []).filter(Boolean).slice(0, 2); for (const id of list) post(id, ko(e), en(e), ic); });
    ON("profilePic", e => e.grade >= 1 ? e.id : null, e => e.grade === 2 ? "프사 바꿈. 찍어 준 사람 사진 실력 무엇" : "프사 바꿨다. 오랜만에 사람 같이 나옴", e => e.grade === 2 ? "New profile pic. Whoever took this has real skills" : "Changed my profile pic. I look human for once", "📸");
    ON("karaoke", e => e.ids, () => "코노에서 목 다 쉼. 내일 발표 어쩌지", () => "Lost my voice at coin karaoke. What about tomorrow's presentation", "🎤");
    ON("bakery", e => e.mate, () => "빵 사려고 줄 선 게 이렇게 재밌을 일인가", () => "Who knew lining up for bread could be this fun", "🥐");
    ON("sundayFC", e => e.mate, e => e.win ? "새벽 조기축구 승부차기 이겼다. 아저씨들이 또 오래" : "새벽 승부차기 졌다. 다음 주에 복수한다", e => e.win ? "Won the dawn football shootout. The uncles want us back" : "Lost the dawn shootout. Revenge next week", "⚽");
    ON("kimjang", e => e.ids, () => "김장 품앗이 하고 김치 받아 옴. 손에서 고춧가루 냄새 안 빠짐", () => "Helped with kimchi and got some to take home. My hands still smell of chili", "🥬");
    ON("seasonWalk", e => e.id, () => "철 바뀌는 길 같이 걸었다. 사진 백 장 찍음", () => "Walked the seasonal path together. Took a hundred photos", "🌸");
    ON("terminalBye", e => e.id, () => "터미널까지 배웅받았다. 이런 친구 있음?", () => "Got seen off at the terminal. Who has friends like this?", "🧳");
    ON("rainyPajeon", e => e.id, () => "비 오는 날엔 역시 전. 시장 기름 냄새가 좋았다", () => "Rainy days mean pancakes. Loved the market smell", "☔");
    ON("homeDinner", e => e.id, () => "오늘 친구가 집에 왔다. 부모님이 나보다 걔를 더 좋아하심", () => "A friend came over today. My parents like them more than me", "🍚");
    ON("doubleBook", e => e.pick === "both" ? [e.a, e.b] : e.pick === "a" ? e.a : e.pick === "b" ? e.b : null, e => e.pick === "both" ? "셋이 놀았는데 생각보다 훨씬 재밌었다" : "저녁 약속, 수다 세 시간", e => e.pick === "both" ? "Three of us hung out. Way more fun than expected" : "Evening plans. Three hours of chatting", "📆");
    ON("zeroFest", e => e.ids, e => e.midnight ? "0시 카운트다운 같이 외쳤다. 막차는 놓쳤다" : "0시 축제 과거 구역에서 옛 교복 입어 봄", e => e.midnight ? "Shouted the midnight countdown together. Missed the last bus" : "Tried on an old school uniform at the Midnight Festival", "🕛");
    ON("firstSnow", e => e.late ? null : e.id, () => "첫눈 약속 지킴. 손 시려도 좋다", () => "Kept our first-snow promise. Cold hands, warm heart", "❄️");
    ON("examCare", e => e.id, () => "밤새는데 친구가 야식 들고 옴. 시험 잘 볼 것 같다", () => "Pulling an all-nighter and a friend brought snacks. I might ace this", "🍙");
    ON("rainbow", e => e.id, () => "무지개 사진 받았다. 나도 봤는데 더 예쁘게 찍었네", () => "Got sent a rainbow photo. Saw it too, but theirs is prettier", "🌈");
    ON("bffTrip", e => e.id, () => "절친이랑 하루 여행. 사진첩 꽉 참", () => "Day trip with my best friend. Camera roll is full", "🧳");
    ON("photoBooth", e => e.ids, () => "네 컷 사진 표정 다 망함. 그래서 좋다", () => "Every face in the photo strip is a mess. That's why I love it", "📷");
    ON("diceCafe", e => e.ids, e => e.yacht ? "보드게임에서 요트 나옴. 소리 질렀다" : "보드게임 카페에서 주사위만 굴리다 왔다", e => e.yacht ? "Rolled a Yacht at the board game cafe. I screamed" : "Spent the night rolling dice at the board game cafe", "🎲");
    ON("fountainShow", e => e.mate, () => "음악분수 앞에서 멍하니 30분. 힐링 끝", () => "Thirty minutes zoning out at the music fountain. Fully healed", "⛲");
    ON("hike", e => e.ok ? e.mate : null, e => e.sunrise ? "보문산 일출 봤다. 새벽 다섯 시 기상 가치 있음" : "보문산 정상! 다리가 내 것이 아니다", e => e.sunrise ? "Saw the sunrise on Bomunsan. Worth the 5 a.m. alarm" : "Top of Bomunsan! My legs are not my own", "⛰️");
    ON("cupid", e => e.ok ? [e.a, e.b] : null, () => "누가 다리 놔 줬는지 다 안다. 고마워", () => "I know exactly who set us up. Thank you", "💘");
    ON("mt", e => e.ids, e => e.talk ? "MT 밤샘 수다. 오늘 동기들이랑 진짜 친해짐" : "MT 다녀옴. 고기 굽는 담당이었음", e => e.talk ? "Talked all night at the MT. Really bonded with everyone" : "Back from the MT. I was on grill duty", "🏕️");
    ON("gathering", e => e.ids, () => "오늘 모임 사람 조합 최고였다", () => "Today's get-together had the perfect crowd", "🍻");
    ON("surpriseParty", e => e.id, () => "깜짝 파티 당했다. 다들 언제 준비한 거야", () => "Got surprised with a party. When did you all plan this", "🎉");
    ON("housewarm", e => e.ok ? e.id : null, () => "집들이 끝! 손님들이 다 맛있게 먹고 감", () => "Housewarming done! Everyone ate well", "🏠");
    ON("advice", e => e.ok ? e.id : null, () => "고민 들어 준 사람 덕분에 좀 가벼워졌다", () => "Feeling lighter thanks to someone who listened", "💭");
    ON("reconcile", e => [e.a, e.b], () => "오랜만에 화해했다. 다리 놔 준 사람 고마워", () => "Made up after a long time. Thanks to whoever bridged us", "🤝");
    ON("moving", e => e.ok ? e.id : null, () => "이사 끝. 도와준 친구 없었으면 아직 박스 속", () => "Moving done. Without my friend's help I'd still be in boxes", "📦");
    ON("sickVisit", e => e.id, () => "아파 누웠는데 병문안 와 줬다. 감동", () => "Was sick in bed and someone visited. So touched", "🤒");
    ON("pingpong", e => e.id, e => e.win ? "탁구 졌다. 다음엔 안 봐준다" : "탁구 이겼다. 서브 연습한 보람", e => e.win ? "Lost at ping pong. No mercy next time" : "Won at ping pong. Serve practice paid off", "🏓");
    ON("pickup", e => e.how === "fetch" ? e.id : null, () => "막차 놓쳤는데 친구가 데리러 왔다. 평생 갚을게", () => "Missed the last bus and a friend came to get me. I owe you forever", "🌙");
    ON("cheer", e => e.id, e => e.won ? "오늘 무대 잘 끝남. 와 준 사람 덕분" : "결과는 아쉽지만 응원 와 준 사람 있어서 괜찮았다", e => e.won ? "Nailed it today. Thanks to the one who came to cheer" : "Didn't go my way, but someone came to cheer, so it's fine", "📣"),
    ON("interviewResult", e => e.id, e => e.pass ? "합격!!! 같이 연습해 준 사람 고마워 진짜" : "이번 면접은 아쉽게. 연습한 건 남는다", e => e.pass ? "I GOT THE JOB!!! Huge thanks to my practice partner" : "Missed this one. The practice stays with me", "💼"),
    ON("arborPlant", e => e.ids, () => "식목일에 친구랑 나무 심음. 이름표에 내 이름도 있음", () => "Planted a tree with a friend on Arbor Day. My name's on the tag too", "🌱"),
    ON("yearEnd", e => e.thanked, () => "한 해 고마웠다는 문자 받음. 연말에 이런 거 반칙", () => "Got a thank-you-for-this-year text. Unfair at year's end", "📅"),
    ON("dongji", e => e.ids, () => "동지라고 친구가 팥죽 사 줌. 새알심 세다 웃음 터짐", () => "A friend treated me to solstice porridge. We lost it counting rice balls", "🥣"),
    ON("halloween", e => e.ids, e => e.pairs?.length ? "핼러윈에 친구랑 분장이 겹침. 이건 운명" : "핼러윈 분장 밤 다녀옴. 사탕 득템", e => e.pairs?.length ? "Same Halloween costume as my friend. It's fate" : "Halloween costume night. Scored candy", "🎃"),
    ON("hangeul", e => e.mate, () => "한글날 우리말 겨루기 같은 팀 함. 귀띔 하나 해 줬다", () => "Teamed up for the Hangeul Day word contest. I slipped them one answer", "🔤"),
    ON("peak", e => e.mate && e.ok ? [e.mate] : [], () => "정상 도장 찍음. 다리는 내일 걱정하기로", () => "Got the summit stamp. Tomorrow's legs are tomorrow's problem", "🏔️"),
    ON("typhoonNight", e => e.ids, e => e.safe ? "태풍 밤 정전. 손전등 켜고 수다 떨다 새벽 됨" : "태풍 밤 정전에 촛불 켰다가 사감 선생님께 혼남. 다들 반성 중", e => e.safe ? "Typhoon blackout. Flashlights on, talked till dawn" : "Lit a candle in the typhoon blackout, got scolded by the supervisor. We are all reflecting", "🌀"),
    ON("candyDay", e => e.ids, () => "사탕 꾸러미 받음. 내 취향 어떻게 알았지", () => "Got a candy pack. How did they know my taste?", "🍬"),
    ON("sticks", e => e.ids, e => e.kind === "tteok" ? "11월 11일에 가래떡 받음. 센스 무엇" : "막대과자 받았다. 하나만 먹으려 했는데 다 먹음", e => e.kind === "tteok" ? "Got rice cake sticks on Nov 11. Great taste" : "Got chocolate sticks. Meant to eat one, ate them all", "🥢"),
    ON("newYearSun", e => e.ids, () => "새해 첫 해 같이 봄. 소원 빌어 줬는데 딱 맞았다", () => "Watched the first sunrise of the year together. They wished for exactly the right thing", "🌅"),
    ON("hoodParty", e => e.ids, () => "친구 따라 동네 잔치 감. 할머니들이 계속 밥 더 주심", () => "Tagged along to a block party. The grandmas kept refilling my plate", "🏮"),
    ON("muralDone", e => e.ids, () => "골목 벽화 칠하러 감. 옷에 노란 물감 묻었는데 기분 좋음", () => "Helped paint an alley mural. Yellow paint on my clothes, zero regrets", "🎨"),
    ON("busFriend", e => e.how === "walk" ? e.id : null, () => "버스에서 친구 만나서 한 정거장 걸었다. 이런 우연 좋다", () => "Ran into a friend on the bus and walked a stop together. Love coincidences like that", "🚌"),
    ON("suneung", e => e.ids, () => "새벽 6시에 수능 응원 다녀옴. 내 수능보다 더 떨렸다", () => "Went to cheer on exam-day test takers at 6 a.m. More nervous than my own exam", "📣"),
    ON("petAdopt", e => e.id, () => "오늘부터 집사. 같이 골라 준 친구 고마워", () => "Officially a cat parent today. Thanks to the friend who helped me choose", "🐈"),
    ON("weekendMeetup", e => e.ids, () => "단톡방 투표로 정한 주말 모임, 이번엔 진짜 모였다", () => "The weekend plan from the group poll actually happened this time", "🗳️"),
    ON("missYouKept", e => e.kept ? e.id : null, () => "오랜만에 만나서 밥 먹음. 역시 얘랑은 할 말이 끝이 없다", () => "Finally caught up over a meal. We never run out of things to say", "🍚"),
    ON("bowling", e => e.ids, e => e.win ? "볼링 졌다. 다음 판은 진짜 이긴다" : "볼링 내가 이김. 음료수 잘 마셨다", e => e.win ? "Lost at bowling. Next game is mine for real" : "Won at bowling. Thanks for the drink", "🎳"),
    ON("campTrip", e => e.ids, () => "호숫가 캠핑 다녀옴. 아직 옷에서 장작 냄새 남", () => "Back from lakeside camping. My clothes still smell like firewood", "🏕️"),
    ON("boknal", e => e.ids, () => "복날이라고 친구가 삼계탕 사 줌. 다리 양보받음", () => "A friend bought me samgyetang for boknal. Got the drumstick", "🍗"),
    ON("daeboreum", e => e.part === "heat" ? [e.id] : e.part === "moon" ? e.ids : [], e => e.part === "heat" ? (e.sold ? "아침부터 더위 삼. 억울함" : "더위팔기 역관광 성공") : "보름달 보면서 소원 빎. 달 진짜 큼", e => e.part === "heat" ? (e.sold ? "Got stuck with someone's summer heat first thing. Unfair" : "Reverse heat-sale, nailed it") : "Wished on the full moon. Huge moon", "🌕"),
    ON("parentsDay", e => e.mate ? [e.mate] : [], () => "어버이날 선물 친구가 같이 골라 줌. 엄마가 좋아하심", () => "A friend helped me pick a Parents' Day gift. Mom loved it", "💐"),
    ON("docentDone", e => e.ids, () => "친구 미술관 해설 들으러 감. 생각보다 말 잘해서 놀람", () => "Went to hear my friend's museum tour. Surprisingly good speaker", "🖼️"),
    ON("concertDone", e => e.ids, () => "호숫가 음악회 다녀옴. 아코디언 할아버지 팬 됨", () => "Went to a lakeside concert. Now a fan of the accordion grandpa", "🎻"),
    ON("auctionDone", e => e.ids, () => "친구 따라 노은 시장 사과 배달. 수레 무거움, 사과 맛있음", () => "Helped a friend haul apples at Noeun market. Heavy cart, great apples", "🍎"),
    ON("recipeDone", e => e.ids, () => "반찬 나눔 다녀옴. 어르신이 사탕 세 개 주심", () => "Delivered side dishes to the elders. Got three candies", "📓"),
    ON("puffDone", e => e.ids, () => "유성 장날 뻥튀기 기계 물려주는 날 구경함. 귀 아직도 멍함", () => "Watched a puffed-rice machine get handed down at the Yuseong market. Ears still ringing", "🍿"),
    ON("familyShop", e => [e.id], () => "친구가 우리 가게 일 도와줌. 엄마가 나보다 걔를 더 좋아함", () => "My friend helped at our family shop. Mom likes them more than me now", "🏪"),
    ON("diaryDone", e => [e.id], () => "교환일기 한 권 다 씀. 초등학생 때보다 글씨 더 못 씀", () => "Filled a whole exchange diary. My handwriting is worse than in grade school", "📔"),
    ON("storytimeDone", e => e.ids, () => "작은도서관 그림책 시간 도우미 함. 부엉이 소리 내다 목 쉼", () => "Helped at library storytime. Lost my voice doing owl hoots", "🧸"),
    ON("otterDone", e => e.ids, () => "갑천 수달 설명회 따라감. 친구가 말 잘해서 조명 바뀜", () => "Went to the Gapcheon otter meeting. My friend talked them into changing the lights", "🦦"),
    ON("outfitHelp", e => e.ids, e => e.score === 3 ? "친구가 골라 준 옷 입고 나감. 오늘 칭찬 세 번 들음" : "친구랑 지하상가에서 옷 고르기. 탈의실 앞이 제일 웃겼다", e => e.score === 3 ? "Wore the outfit my friend picked. Got three compliments today" : "Clothes shopping with a friend in the underground mall. The fitting room was the funniest part", "👗"),
    ON("endLine", e => e.ids, () => "친구랑 아무 버스나 타고 종점까지 감. 여기가 어디지? 근데 좋다", () => "Rode a random bus to the last stop with a friend. Where even are we? Love it though", "🎲"),
    ON("songLive", e => e.ids, e => `첫 공연 끝! 관객 ${e.crowd}명. 대전 소리로 만든 노래, 녹음은 내 친구가 다 했다`, e => `First show done! ${e.crowd} people. A song made of Daejeon sounds, all recorded by my friend`, "🎧"),
    ON("runRace", e => e.ids, e => `10km 완주 ${e.time}분! 같이 연습해 준 친구 덕분`, e => `Finished the 10K in ${e.time} min! All thanks to the friend who trained with me`, "🏅"),
    ON("popupOpen", e => e.ids, e => `오늘 하루, 내 가게 사장이었다. 손님 ${e.guests}명! 도와준 친구 평생 고마워`, e => `Today I ran my own shop for a day. ${e.guests} guests! Forever grateful to the friend who helped`, "☕"),
    ON("knitGift", e => e.ids, e => e.fav ? "목도리 선물 받음. 직접 뜬 거래. 내가 제일 좋아하는 색으로" : "직접 뜬 목도리 선물 받음. 오늘부터 매일 두름", e => e.fav ? "Got a hand-knit scarf as a gift, in my favorite color" : "Got a hand-knit scarf as a gift. Wearing it every day from now on", "🧣"),
    ON("hotpot", e => e.ids, () => "친구가 역전시장에서 장 봐 와서 기숙사 전골 파티. 냄비 바닥까지 먹음", () => "A friend shopped at the station market and we had a dorm hotpot party. Scraped the pot clean", "🍲"),
    ON("bikeFix", e => e.ids?.length ? e.ids.slice(0, 1) : null, e => "자전거 맡겼더니 증상 한 줄 듣고 바로 고쳐 줌. 수리 동아리 실화냐", e => "Dropped off my bike and they fixed it from one line of symptoms. The repair club is real", "🔧"),
    ON("matchFriends", e => e.linked ? [e.a] : null, e => "소개받은 친구랑 이야기가 너무 잘 통함. 주선자한테 밥 사야 할 듯", e => "Clicked so well with the friend I just got introduced to. I owe the matchmaker a meal", "🔗");
    ON("stationQuiz", e => e.score >= 4 ? [e.friend] : null, () => "지하철에서 역 맞히기 했는데 졌다. 노선도 외우고 다니는 사람 처음 봄", () => "Played a station guessing game on the subway and lost. Never met someone who memorized the line map", "🚇");
    ON("rootPark", e => e.friend ? [e.friend] : null, () => "뿌리공원에서 내 성씨 비석 찾음. 조상님 생각보다 멋있으셨음", () => "Found my family name stone at Ppuri Park. My ancestors were cooler than I thought", "🌳");
    ON("misread", e => e.ok ? [e.id] : null, () => "혼자 삐져 있었는데 먼저 와 줘서 고마움. 앞으로 말로 할게", () => "I was sulking on my own and they came to me first. Grateful. I'll just say things next time", "🫶");
    ON("podcast", e => e.host ? [e.host] : null, e => `우리 팟캐스트 ${e.ep}화 올라감. 이번엔 진짜 웃김`, e => `Our podcast episode ${e.ep} is up. Actually funny this time`, "🎙️");
    ON("windowPlant", e => e.act === "share" && e.friend ? [e.friend] : null, () => "꺾꽂이 받아 옴. 물컵에 꽂아 놨는데 뿌리 나면 자랑할 거", () => "Got a plant cutting. It's in a cup of water, will brag when it roots", "🌱");
    ON("summerNight", e => e.ids?.length ? e.ids.slice(0, 1) : null, e => e.kind === "seed" ? (e.win ? "수박 씨 뱉기 졌다. 바람 탓임" : "수박 씨 뱉기 내가 이김. 껍질 왕관 씌워 줌") : e.kind === "river" ? "더워서 갑천 둑에 누워 있었는데 바람 좋더라" : "빙수 한 그릇 둘이 나눠 먹음. 팥은 내 거", e => e.kind === "seed" ? (e.win ? "Lost at seed spitting. Blame the wind" : "Won at seed spitting. Gave them the rind crown") : e.kind === "river" ? "Too hot, so we lay on the Gapcheon bank. Great breeze" : "Shared one bingsu. The red beans were mine", "🍉"),
    ON("jangtae", e => [e.mate], e => e.told ? "장태산 출렁다리. 사실 무서웠는데 같이 발맞춰 줘서 건넜다" : e.score >= 3 ? "장태산 메타세쿼이아 숲. 공기가 다름" : "장태산 다녀옴. 다리 아픔", e => e.told ? "Jangtaesan bridge. Was secretly scared, but we matched steps and I made it" : e.score >= 3 ? "Jangtaesan metasequoia forest. The air is different there" : "Back from Jangtaesan. Legs sore", "🌲"),
    ON("skyPark", e => [e.mate], e => e.score > 4 ? "대동 언덕 풍차 앞 야경. 벽화 길 하나도 안 헤맴. 같이 간 사람이 길눈 밝음" : "하늘공원 올라가다 막다른 골목 두 번. 야경은 예뻤다", e => e.score > 4 ? "Night view by the Daedong windmill. Didn't get lost once. My companion knows the way" : "Hit two dead ends climbing to the sky park. The view was worth it", "🌃"),
    ON("picnic", e => [e.mate], e => e.score > 5 ? "친구가 싸 온 도시락에 내 최애만 있었음. 감동" : "엑스포 잔디에서 도시락 소풍. 날씨 좋다", e => e.score > 5 ? "My friend packed a lunchbox with only my favorites. Touched" : "Lunchbox picnic on the Expo lawn. Great weather", "🧺"),
    ON("friendRace", e => e.step === "vote" && e.winner ? [e.winner] : null, e => "동아리 회장 됐다. 부회장은 어제까지 경쟁자", e => "Became club president. My VP was my rival until yesterday", "⚖️"),
    ON("exhibit", e => e.step === "open" && e.ids?.length ? e.ids.slice(0, 1) : null, e => "친구 사진전 다녀옴. 버스 창밖이 이렇게 예쁜 줄 몰랐네", e => "Went to my friend's photo show. Never knew the view from the bus was this pretty", "🖼️"),
    ON("comicCafe", e => e.mate ? [e.mate] : null, e => e.spoil ? "만화카페 갔다가 결말 스포 당함. 용서 못 해" : "만화카페에서 추천받은 거 다음에 꼭 읽을 거", e => e.spoil ? "Got the ending spoiled at the comic cafe. Unforgivable" : "Got a great comic rec at the cafe. Reading it next time", "📚"),
    ON("billiards", e => e.mate ? [e.mate] : null, e => e.win ? "당구 졌다. 짜장면 삼" : "당구 이김. 오늘 짜장면은 공짜", e => e.win ? "Lost at billiards. Buying the noodles" : "Won at billiards. Free noodles tonight", "🎱"),
    ON("cityTour", e => e.mate ? [e.mate] : null, e => `대전 살면서 시티투어 처음 타 봄. ${e.stops}곳 찍고 옴`, e => `First City Tour ride despite living in Daejeon. Hit ${e.stops} stops`, "🚌"),
    ON("wedding", e => e.went ? [e.mate] : null, e => "사촌 형 결혼식. 같이 와 준 친구 덕에 뷔페 두 바퀴", e => "Cousin's wedding. Thanks to my friend for coming, two rounds at the buffet", "💐"),
    ON("badminton", e => e.mate ? [e.mate] : null, e => e.win ? "갑천 둔치 동호회 복식 이김. 짝꿍 덕분" : "갑천 둔치 동호회 복식 짐. 그래도 땀 빼니 개운", e => e.win ? "Won doubles with the riverside club. Thanks, partner" : "Lost doubles with the riverside club. Good sweat though", "🏸"),
    ON("bathHouse", e => e.mate ? [e.mate] : null, e => "목욕탕 다녀옴. 등 밀어 주는 사이가 생겼다", e => "Back from the bathhouse. I now have a back-scrub buddy", "♨️"),
    ON("teaHouse", e => e.mate ? [e.mate] : null, e => "월평 찻집에서 손님 역할 함. 차 우리는 손이 꽤 진지했다", e => "Played the guest at a Wolpyeong tea house. The brewer was very serious about it", "🍵"),
    ON("museum", e => e.mate && e.hits >= 3 ? [e.mate] : null, e => "과학관 다녀옴. 헬륨 목소리 내 거 녹음해 둠 (보내 달라 하지 마)", e => "Back from the science museum. Recorded my helium voice (don't ask)", "🔭"),
    ON("djShow", e => e.ids?.length ? e.ids.slice(0, 1) : null, e => "수요일 밤 학교 라디오에서 내 신청곡 나옴. 진행하는 목소리 익숙하더라", e => "My request played on Wednesday night campus radio. The host sounded familiar", "🎙️"),
    ON("meetPlan", e => e.step === "meet" ? e.ids.slice(0, 1) : null, e => "셋이 시간 맞추기 힘든데 이번 주말엔 다 모임. 총무 고생했다", e => "Hard to line up three schedules, but we all made it this weekend. Thanks, organizer", "📆"),
    ON("gym", e => e.buddy && e.w === 2 && e.ok ? [e.buddy] : null, e => "오늘 보조 서 줬는데 무게 늘었더라. 내가 다 뿌듯", e => "Spotted my gym buddy today and they went up in weight. I'm proud", "🏋️"),
    ON("climb", e => e.fresh && e.mate ? [e.mate] : null, e => `오늘 같이 간 사람 V${e.grade} 첫 완등. 내가 베타 알려 줌 (거의)`, e => `My climbing buddy sent their first V${e.grade} today. I gave the beta (mostly)`, "🧗"),
    ON("zooDay", e => e.step === "done" && e.mate ? [e.mate] : null, e => e.mood >= 4 ? "오늘 동물원 코스 누가 짰는지 완전 내 취향. 다리는 없어짐" : "동물원 다녀옴. 줄이 길었는데 수다 떠느라 몰랐다", e => e.mood >= 4 ? "Whoever planned today's zoo route knows me. My legs are gone, though" : "Back from the zoo. Long lines, but we were too busy talking to notice", "🦒"),
    ON("stationPiano", e => e.mate && e.score >= 4 ? [e.mate] : null, e => "시청역 지나다가 피아노 소리에 멈췄는데 아는 얼굴이 치고 있었다", e => "Stopped at City Hall Station for a piano tune. Turned out I knew the player", "🎹"),
    ON("timeCapsule", e => e.ids?.length ? e.ids : null, e => e.step === "open" ? "60일 전에 묻은 캡슐 열었다. 내가 쓴 쪽지 읽고 혼자 웃음" : "연못 벚나무 아래 뭘 좀 묻었다. 60일 뒤에 다시 와야 함", e => e.step === "open" ? "Dug up the capsule from sixty days ago. Laughed at my own note" : "Buried something under the cherry tree by the pond. Coming back in sixty days", "⏳"),
    ON("umbrellaWalk", e => e.step === "done" ? [e.id] : null, e => e.dry ? "우산 없이 갇혀 있었는데 데리러 와 준 사람이 있다. 하나도 안 젖음" : "우산 같이 써 준 사람 덕에 살았다. 어깨는 좀 젖었지만", e => e.dry ? "I was stuck without an umbrella and someone came to get me. Totally dry" : "Someone shared their umbrella and saved me. Shoulder a bit wet, though", "☂️"),
    ON("lostShift", e => e.step === "done" ? ["lostkeeper"] : null, e => `오늘 창구는 둘이 봤다. ${e.hits}명 제대로. 열쇠 복사본 하나 더 만들었다`, e => `Two of us at the counter today. ${e.hits} calls right. I had one more key copied`, "🧺"),
    ON("gooseTalk", e => e.step === "done" ? ["goose"] : null, e => `거위말 제자가 생겼다. 상황 ${e.hits}개 통과. 거위들 반응도 좋음`, e => `I have a goose-speak student now. ${e.hits} scenes passed. The geese approve`, "🪿"),
    ON("returnSlip", e => e.step === "done" ? ["returner"] : null, e => `반납함 옆 상자에 쪽지 ${e.hits}장. 오늘은 책 말고 시간도 돌려줬다`, e => `${e.hits} notes on the box by the book drop. Today we returned time, not just books`, "📮"),
    ON("talkRun", e => e.step === "done" ? ["jogger"] : null, e => `오늘 5km ${e.min}분. 처음으로 뛰면서 하고 싶던 얘기를 ${e.talks}개 했다`, e => `5K today in ${e.min} min. For the first time I said ${e.talks} of the things I wanted to say while running`, "👟"),
    ON("menuProphecy", e => e.step === "done" ? ["oracle"] : null, e => `오늘은 내가 예언을 들었다. ${e.hits}개 적중. 수첩에 남의 글씨가 생겼다`, e => `Today someone else prophesied for me. ${e.hits} right. There's new handwriting in my notebook`, "🔮"),
    ON("sleepPlan", e => e.step === "result" ? ["alchemist"] : null, e => `시험 ${e.grade}. 비결: 잤다. 잠 계획 짜 준 사람한테 감사`, e => `Exam: ${e.grade}. Secret: I slept. Thanks to my sleep planner`, "🌙"),
    ON("hometownDish", e => e.step === "dinner" ? ["buddy"] : null, e => e.hits === 3 ? "대전 시장 재료로 엄마 국수를 끓였는데 엄마 맛이 났다. 장 같이 봐 준 사람 덕분" : "엄마 국수에 대전 맛이 섞였다. 이것도 이제 내 고향 맛", e => e.hits === 3 ? "Made mom's noodles with Daejeon market ingredients and it tasted like mom's. Thanks to my shopping partner" : "Mom's noodles got some Daejeon mixed in. That's a taste of home now too", "🍜"),
    ON("softGhost", e => e.step === "read" ? ["ghostclub"] : null, () => "괴담의 밤 역사상 처음으로 웃음소리가 비명보다 컸다. 공동 작가 덕분", () => "For the first time in ghost night history, laughter beat the screams. Thanks to my co-author", "👻"),
    ON("swimBreath", e => e.step === "try" && e.ok ? ["swimmer"] : null, () => "오늘 처음으로 남한테 숨 쉬는 법을 가르쳤다. 물 밖에서 배운 걸 물속에서 갚음", () => "Taught someone to breathe today. Paid back in the water what I learned on land", "🏊"),
    ON("noTimetable", e => e.step === "done" ? ["olev"] : null, () => "오늘 배차표 안 봄. 세 번 갈아탔는데 한 번도 안 늦었다. 늦을 데가 없었으니까", () => "Didn\'t check a timetable today. Three transfers, never late. Nowhere to be late for", "🚌"),
    ON("favRoute", e => e.step === "done" ? ["guide"] : null, () => "오늘은 안내 말고 산책. 내 길을 처음으로 누구한테 보여 줬다", () => "Not a tour today, a walk. Showed someone my path for the first time", "🚩"),
    ON("catCensus", e => e.step === "done" ? ["catkeeper"] : null, () => "고양이 명부 새로 씀. 고양이 다섯, 사람 하나", () => "Rewrote the cat roster. Five cats, one human", "📜"),
    ON("safetyWalk", e => e.step === "done" ? ["safety"] : null, () => "이번 주 점검표 서명란에 이름이 둘. 잔소리도 둘이 하니 덜 무섭다는 후기", () => "Two names on this week's inspection sign-off. Reviews say nagging is less scary in pairs", "🥽"),
    ON("paperPlane", e => e.step === "throw" ? ["windtunnel"] : null, e => `오늘 풍동 실험 대상: 종이비행기. 결과 ${e.m}m. 공동 연구자 있음`, e => `Today's wind tunnel subject: a paper plane. Result: ${e.m} m. One co-researcher`, "✈️"),
    ON("nightRound", e => e.step === "done" ? ["dormhead"] : null, () => "오늘 순찰은 둘이 돌았다. 열쇠 꾸러미가 방울 하나만큼 가벼워졌다", () => "Two of us walked the round tonight. My key ring is one bell lighter", "🔑"),
    ON("stockDay", e => e.step === "done" ? ["warehouse"] : null, () => "올해 재고 조사 끝. 새 목록 맨 위 한 줄은 물건이 아니다", () => "This year's stock check is done. The top line of the new list isn't an item", "📋"),
    ON("bugHunt", e => e.step === "done" ? ["hacker"] : null, e => `git log 한 줄: "${e.msg?.[0] || ""}"`, e => `One line from git log: "${e.msg?.[1] || ""}"`, "🐞"),
    ON("cueSheet", e => e.step === "show" ? ["stagehand"] : null, e => e.note ? "오늘 커튼콜에 내 이름이 불렸다. 누가 쪽지 건넸는지 안다" : "오늘 조명실엔 큐 불러 주는 사람이 있었다. 둘이 치는 박수도 크다", e => e.note ? "My name got called at curtain call tonight. I know who passed the note" : "Tonight someone called cues beside me in the booth. Two people clapping is loud too", "🎭"),
    ON("firstPage", e => e.step === "drawn" ? ["sketcher"] : null, () => "새 스케치북 첫 장은 내가 그린 게 아니다. 그래서 더 좋다", () => "The first page of my new sketchbook isn't mine. That's why I love it", "✏️"),
    ON("shelfPhoto", e => e.step === "shelf" ? ["nupcollector"] : null, () => "진열장 개편. 맨 앞자리는 비매품", () => "Shelf rearranged. The front spot is not for sale", "🐾"),
    ON("festPoster", e => e.step === "found" ? ["festprep"] : null, () => "새 축제 포스터 붙였다. 숨은 그림 하나 있음. 아는 사람만 앎", () => "New festival poster is up. There's one hidden thing. Only those who know, know", "🎪"),
    ON("taCoffee", e => e.step === "done" ? ["ta"] : null, () => "학위 논문 심사 통과. 커피 넉 잔 동안 고민 들어 준 사람이 있었다", () => "Passed my thesis defense. Someone listened to my worries over four coffees", "🎫"),
    ON("pivot18", e => e.step === "pitch" ? ["pivot"] : null, e => e.pass ? `열여덟 번째 '${e.idea?.[0] || ""}', 지원금 받음. 공동 창업자 덕분` : `열여덟 번째도 떨어졌다. 근데 이번엔 혼자가 아니었다`, e => e.pass ? `Number eighteen, "${e.idea?.[1] || ""}," got a grant. Thanks to my co-founder` : `Number eighteen didn't make it either. But this time I wasn't alone`, "💡"),
    ON("bigFish", e => e.step === "land" ? ["angler"] : null, e => `갑천 ${e.size}cm. 찌는 내가 봤지만 소리 지른 건 둘이었다`, e => `Gapcheon, ${e.size}cm. I watched the float, but we both did the yelling`, "🐟"),
    ON("blend", e => e.step === "made" ? ["barista"] : null, e => `새 블렌드 완성. 이름은 '${e.name?.[0] || ""}'. 누구 입맛인지는 비밀`, e => `New blend done. It's called "${e.name?.[1] || ""}." Whose taste it's for is a secret`, "☕"),
    ON("thirdStep", e => e.step === "live" ? ["busker", ...(e.ids || [])] : null, () => "노천극장 계단에서 새 곡 첫 무대. 세 번째 계단은 오늘도 그 사람 자리", () => "Premiered a new song on the amphitheater steps. The third step was still that person's seat", "🎸"),
    ON("haramTour", e => e.step === "tour" ? ["freshman"] : null, () => "오늘 고등학생들 캠퍼스 안내 무사히 끝! 연습 같이 해 준 선배 고마워요", () => "Finished guiding the high schoolers around campus! Thanks to the senior who practiced with me", "🐣"),
    ON("filmRoll", e => e.step === "print" ? ["photog"] : null, () => "이번 롤 인화 완료. 서른여섯 장 중 반이 같은 사람이다. 모델료는 사진으로 대신", () => "Roll developed. Half of the thirty-six frames are the same person. Paid the model in prints", "🎞️"),
    ON("satPass", () => ["satellite"], () => "오늘 패스 신호 깨끗. 누가 밖에서 손 흔들어 준 덕분인 듯", () => "Clean signal on today's pass. Probably because someone was waving from outside", "🛰️"),
    ON("meteor", e => e.ids, e => `물가에 누워서 별똥별 ${e.n}개 봤다. 소원은 비밀`, e => `Lay by the water and saw ${e.n} shooting stars. The wish is a secret`, "☄️"),
    ON("bucketStep", e => e.done ? ["grad7"] : null, () => "칠 년 만에 학위복. 마지막 몇 주 대전 구석구석 같이 다녀 준 후배 덕에 졸업이 아쉽다", () => "A graduation gown after seven years. Thanks to the junior who explored Daejeon with me these last weeks, I almost don't want to leave", "🎓"),
    ON("countdown", e => e.ids, e => e.way === "walk" ? "새해 카운트다운 하고 새벽에 다 같이 걸어서 귀가. 다리 아픈데 웃겨서 괜찮았음" : "엑스포 다리에서 새해 카운트다운! 올해도 이 사람들이랑", e => e.way === "walk" ? "New Year countdown, then we all walked home before dawn. Sore legs, too busy laughing to care" : "New Year countdown at the Expo bridge! Another year with these people", "🎆"),
    ON("courseDone", e => e.ids, () => "친구가 짠 코스로 동네 세 곳 돌았다. 버스 갈아타는 것까지 여행 같았음", () => "Did three neighborhoods on a route a friend planned. Even the bus transfers felt like a trip", "🧭"),
    ON("abroadStep", e => e.step === "bye" || e.step === "back" ? [e.id] : null, e => e.step === "bye" ? "공항버스 타기 전에 친구가 배웅 와 줌. 한 학기 잘 다녀올게" : "한국 도착! 마중 나와 준 친구 덕에 집에 온 느낌", e => e.step === "bye" ? "A friend came to see me off before the airport bus. See you in a semester" : "Back in Korea! A friend met me at the bus and it finally feels like home", "✈️"),
    ON("xmasEve", e => e.ids, () => "이브에 원도심 불빛 터널 걷고 트리에 소원 쪽지 걸었다. 손 시려도 좋았음", () => "Walked the downtown light tunnel on Christmas Eve and hung a wish card on the tree. Cold hands, worth it", "🎄"),
    ON("plog", e => e.ids, () => "토요일 아침 갑천 줍깅. 봉투 두 개 꽉 채웠다. 뛰다 줍다 하니 운동 두 배", () => "Saturday morning plogging on the Gapcheon. Filled two bags. Jogging plus squatting, double workout", "🗑️"),
    ON("sled", e => e.ids, e => e.win ? "눈썰매 시합 졌다. 어묵 두 꼬치 사 줌. 다음엔 안 진다" : "눈썰매 시합 이김! 얻어먹는 어묵이 제일 맛있다", e => e.win ? "Lost the sled race and bought two fish cake skewers. Not losing next time" : "Won the sled race! Fish cakes taste best when someone else pays", "🛷"),
    ON("skate", e => e.mate, e => e.ms === 0 ? "빙상장에서 친구 손 잡고 버팀. 내가 넘어질 뻔" : "빙상장 감. 넘어진 횟수는 비밀", e => e.ms === 0 ? "Held a friend up at the ice rink. Nearly went down myself" : "Went skating. Number of falls: classified", "⛸️"),
    ON("farm", e => e.act === "harvest" ? e.mate : null, () => "친구 텃밭 수확 도우러 감. 흙냄새 최고", () => "Helped a friend harvest their garden. Love the smell of soil", "🥬"),
    ON("arboretum", e => e.mate, e => e.stars >= 2 ? "수목원에서 친구가 찍어 준 사진 인생샷 됨" : "수목원 꽃보다 내가 더 흔들려 나옴", e => e.stars >= 2 ? "A friend took my best photo ever at the arboretum" : "At the arboretum I came out blurrier than the flowers", "🌷"),
    ON("sciFest", e => e.mate, () => "과학 축제 부스 지킴. 아이들 질문 공격에 탈탈 털림", () => "Staffed the science festival booth. Got grilled by small children", "🧪"),
    ON("hoodMeet", e => e.pick !== "hi" ? e.id : null, e => e.pick === "coffee" ? "우리 동네에서 친구 만나서 커피 마심. 이런 우연 좋다" : "동네 산책하다 친구 만남. 내 단골집 소개해 줬다", e => e.pick === "coffee" ? "Ran into a friend in my neighborhood and got coffee. Love these coincidences" : "Bumped into a friend on a walk and showed them my favorite spot", "🏘️"),
    ON("football", e => e.mate, e => e.win ? "직관 승리! 응원가가 아직 귀에서 맴돈다" : "졌지만 응원은 우리가 이겼다", e => e.win ? "We won! The chants are still ringing in my ears" : "Lost the match, won the stands", "⚽"),
    ON("pottery", e => e.mate, () => "공방에서 물레 돌렸다. 손톱에 흙 낌. 그래도 재밌다", () => "Tried the pottery wheel. Clay under my nails. Still fun", "🏺"),
    ON("observatory", e => e.mate, e => e.ok ? "천문대에서 별 봤다. 망원경 초점은 친구가 맞춤" : "천문대 갔는데 초점 맞추다 끝남. 그래도 예뻤다", e => e.ok ? "Saw stars at the observatory. A friend nailed the focus" : "Spent the whole time on the focus knob. Still pretty", "🔭"),
    ON("movie", e => e.mate, e => e.liked ? "오늘 본 영화 인생 영화 될 듯" : "영화는 그냥 그랬는데 팝콘은 맛있었다", e => e.liked ? "Today's movie might be my all-time favorite" : "The movie was meh but the popcorn was great", "🎬"),
    ON("blood", e => e.mate, () => "같이 헌혈하고 왔다. 주스 두 잔 마심", () => "Gave blood together. Had two juices", "🩸"),
    ON("barefoot", e => e.mate, e => e.good ? "계족산 황톳길 맨발로 완주. 발바닥 새로 태어남" : "황톳길 걷다가 자갈 밟음. 아직 얼얼함", e => e.good ? "Finished the clay trail barefoot. Brand new soles" : "Stepped on gravel on the clay trail. Still stings", "🦶"),
    ON("taste", e => e.mate, e => e.liked ? "같이 먹은 집 진짜 내 입맛. 또 가자" : "맛집 따라갔다. 배 터질 듯", e => e.liked ? "That place was exactly my taste. Let's go again" : "Tagged along to a famous spot. So full", "🍲"),
    ON("seollal", e => e.id, e => e.win ? "설날 윷놀이 졌다. 모가 안 나온다 모가" : "설날 윷놀이 이겼다! 떡국 두 그릇 먹음", e => e.win ? "Lost at New Year yut. I just couldn't roll a Mo" : "Won New Year yut! Had two bowls of rice cake soup", "🧧");
    ON("uamTour", e => e.ok ? e.mate : null, () => "친구 해설 따라 우암사적공원 한 바퀴. 생각보다 재밌음", () => "Followed a friend's tour of Uam park. More fun than expected", "🏯");
    // 친구가 직접 올리는 글(R605): 고양이 맡긴 주말, 공연, 나 어디게, 스무고개
    ON("petSit", e => e.step === "done" && e.days ? e.id : null, e => e.days >= 3 ? "본가 다녀옴. 고양이가 나보다 친구를 더 반김. 서운함" : "본가 다녀옴. 고양이 밥 챙겨 준 친구 고마워", e => e.days >= 3 ? "Back from home. My cat greeted my friend more warmly than me. Hurt" : "Back from home. Thanks to the friend who fed my cat", "🐾");
    ON("ticketing", e => e.step === "show" ? e.id : null, e => e.fav ? "앙코르에 최애곡 나옴. 옆에서 친구가 외쳐 준 덕분" : "공연 다녀옴. 목 쉼. 후회 없음", e => e.fav ? "They played my favorite at the encore. My friend shouted for it" : "Concert done. Voice gone. No regrets", "🎸");
    ON("whereAmI", e => e.step === "found" ? e.id : null, e => e.clues <= 1 ? "힌트 하나 줬는데 바로 찾아옴. 친구가 무서움" : "나 어디게 했는데 결국 찾아옴. 간식 사 줌", e => e.clues <= 1 ? "Gave one clue and they showed up. My friend is scary" : "Played where-am-I. They found me. Bought snacks", "📍");
    ON("twentyQ", e => e.step === "win" && e.used <= 6 ? e.id : null, () => "스무고개 했는데 금방 맞힘. 다음엔 더 어려운 거 낸다", () => "Played twenty questions. Guessed way too fast. Next one's harder", "❓");
    ON("mealRun", e => e.friend, e => e.stars === 2 ? "둔산 도시락 배달. 다 따끈하게" : "둔산 도시락 배달. 한 번 데우러 돌아감", e => e.stars === 2 ? "Dunsan meal delivery. All still warm" : "Dunsan meal delivery. Went back to reheat once", "⏲️");
    ON("potBot", e => e.friend, e => e.stars === 2 ? "나들관 화단 로봇. 한 번에 한 바퀴" : "나들관 화단 로봇. 몇 번 멈춤", e => e.stars === 2 ? "W4-2 garden robot. One clean loop" : "W4-2 garden robot. Stalled a few times", "🌼");
    ON("tteokEnds", e => e.friend, e => e.stars === 2 ? "송촌 경로당 떡 집기. 할머니와 무승부급" : "송촌 경로당 떡 집기. 할머니 완승", e => e.stars === 2 ? "Rice cake game at Songchon. Kept up with Grandma" : "Rice cake game at Songchon. Grandma won big", "🥮");
    ON("heavySwap", e => e.friend, e => e.stars === 2 ? "신뢰관 보관실 정리. 허리 멀쩡" : "신뢰관 보관실 정리. 파스 한 장", e => e.stars === 2 ? "N20 storage sorting. Back intact" : "N20 storage sorting. One pain patch", "💪");
    ON("snowLink", e => e.friend, e => e.stars === 2 ? "유성 골목 샛길 정하기. 딱 필요한 만큼" : "유성 골목 샛길 정하기. 몇 번 다시 그림", e => e.stars === 2 ? "Yuseong alley shortcuts. Exactly enough" : "Yuseong alley shortcuts. Redrew a few times", "🛣️");
    ON("sampleTray", e => e.friend, e => e.stars === 2 ? "연구원 시료 트레이 라벨. 한 번에 통과" : "연구원 시료 트레이 라벨. 몇 번 고쳐 붙임", e => e.stars === 2 ? "Sample tray labels. Passed first try" : "Sample tray labels. Relabeled a few times", "🥼");
    ON("bookStack", e => e.friend, e => e.stars === 2 ? "작은도서관 책 수레 정리. 군더더기 없이" : "작은도서관 책 수레 정리. 팔 후들거림", e => e.stars === 2 ? "Library cart sorting. Not a wasted move" : "Library cart sorting. Arms shaking", "📙");
    ON("pieCut", e => e.friend, e => e.stars === 2 ? "아름관 파이 나누기. 부스러기 하나 없이" : "아름관 파이 나누기. 몇 번 다시 자름", e => e.stars === 2 ? "N19 pie cutting. Not a crumb wasted" : "N19 pie cutting. Recut a few times", "🥧");
    ON("darkExit", e => e.friend, e => e.stars === 2 ? "원도심 정전 대피 안내. 배터리 딱 맞게 씀" : "원도심 정전 대피 안내. 손전등 한 번 꺼짐", e => e.stars === 2 ? "Blackout evacuation downtown. Battery used to the last minute" : "Blackout evacuation downtown. The flashlight died once", "🪫");
    ON("dormLeague", e => e.friend, e => e.stars === 2 ? "사랑관 리그 일정. 밤 하나도 안 남김" : "사랑관 리그 일정. 몇 번 다시 짬", e => e.stars === 2 ? "Dorm league schedule. Not a night wasted" : "Dorm league schedule. Took a few redos", "🥅");
    ON("lightStrand", e => e.friend, e => e.stars === 2 ? "호수공원 전구 봉사. 줄 단번에 다 켬" : "호수공원 전구 봉사. 줄 몇 번 풀었다 다시", e => e.stars === 2 ? "Lake park lights. Every strand lit first try" : "Lake park lights. Untangled and restrung a few times", "🎇");
    ON("carpetTile", e => e.friend, e => e.stars === 2 ? "라운지 카펫 알바. 조각 단번에 맞춤" : "라운지 카펫 알바. 몇 번 다 걷고 다시", e => e.stars === 2 ? "Carpet tiling shift. Pieces fit the first time" : "Carpet tiling shift. Pulled everything up a few times", "🟧");
    ON("shuntYard", e => e.friend, e => e.stars === 2 ? "철도 체험의 날 봉사. 화차 단번에 정렬" : "철도 체험의 날 봉사. 몇 번 막혔다 다시", e => e.stars === 2 ? "Railway open day. Sorted the cars first try" : "Railway open day. Got stuck and restarted a few times", "🚃");
    ON("eqBalance", e => e.friend, e => e.stars === 2 ? "화학 예습지 채점 알바. 계수 단번에" : "화학 예습지 채점 알바. 산소 때문에 몇 번 다시", e => e.stars === 2 ? "Chem prelab shift. Coefficients right the first time" : "Chem prelab shift. Redid it a few times because of oxygen", "⚛️");
    ON("debateSplit", e => e.friend, e => e.stars === 2 ? "청소년 토론 대회 봉사. 대진표 단번에" : "청소년 토론 대회 봉사. 편 몇 번 다시 가름", e => e.stars === 2 ? "Youth debate volunteering. Brackets right the first time" : "Youth debate volunteering. Reshuffled sides a few times", "🆚");
    ON("stageCheck", e => e.friend, e => e.stars === 2 ? "노천극장 음향 점검 알바. 큐시트 단번에" : "노천극장 음향 점검 알바. 점검 시각 몇 번 옮김", e => e.stars === 2 ? "Outdoor sound check shift. Cue sheet right the first time" : "Outdoor sound check shift. Moved the check times a few times", "🔊");
    ON("winterCamp", e => e.friend, e => e.stars === 2 ? "지역아동센터 겨울 교실 봉사. 시간표 단번에" : "지역아동센터 겨울 교실 봉사. 선생님 몇 번 바꿈", e => e.stars === 2 ? "Kids' center winter classes. Timetable right the first time" : "Kids' center winter classes. Swapped teachers a few times", "🏫");
    ON("wireBond", e => e.friend, e => e.stars === 2 ? "칩 금선 본딩 알바. 엇갈림 없이 단번에" : "칩 금선 본딩 알바. 금선 몇 번 뗐다 붙임", e => e.stars === 2 ? "Wire bonding shift. No crossings on the first try" : "Wire bonding shift. Pulled and rebonded a few wires", "〰️");
    ON("fairBooths", e => e.friend, e => e.stars === 2 ? "중앙시장 나눔 장터 봉사. 부스 계획 단번에" : "중앙시장 나눔 장터 봉사. 부스 몇 번 열었다 닫음", e => e.stars === 2 ? "Central Market charity fair. Booth plan right the first time" : "Central Market charity fair. Opened and closed a few booths", "🛖");
    ON("deadLock", e => e.friend, e => e.stars === 2 ? "운영체제 실습 조교. 교착 단번에 풀림" : "운영체제 실습 조교. 프로세스 몇 번 살렸다 껐다 함", e => e.stars === 2 ? "OS lab TA. Deadlocks broken first try" : "OS lab TA. Killed and revived a few processes", "⛓️");
    ON("thermoRoom", e => e.friend, e => e.stars === 2 ? "경로당 난방 기록 봉사. 기록지 단번에 복원" : "경로당 난방 기록 봉사. 눈금 몇 번 다시 셈", e => e.stars === 2 ? "Senior center log volunteering. Restored the sheets first try" : "Senior center log volunteering. Recounted the marks a few times", "🌡️");
    ON("railLight", e => e.friend, e => e.stars === 2 ? "졸업 전시 조명 알바. 레일 최소로 한 번에" : "졸업 전시 조명 알바. 레일 몇 번 다시 켬", e => e.stars === 2 ? "Grad show lighting. Fewest rails first try" : "Grad show lighting. Flipped rails a few times", "🎑");
    ON("fireLane", e => e.friend, e => e.stars === 2 ? "의용소방대 진입로 봉사. 큰 차가 한 번에" : "의용소방대 진입로 봉사. 길 몇 번 다시 그림", e => e.stars === 2 ? "Fire lane volunteering. Big truck through on the first try" : "Fire lane volunteering. Redrew the route a few times", "🚒");
    ON("jointStage", e => e.friend, e => e.stars === 2 ? "동아리 합동 무대 알바. 가장 큰 팀 한 번에" : "동아리 합동 무대 알바. 명단 몇 번 고침", e => e.stars === 2 ? "Joint stage shift. Biggest team first try" : "Joint stage shift. Reworked the roster a few times", "🫂");
    ON("trailSplit", e => e.friend, e => e.stars === 2 ? "관평천 정화 봉사. 모든 조가 같이 끝남" : "관평천 정화 봉사. 한 조가 좀 늦음", e => e.stars === 2 ? "Stream cleanup. Every team finished together" : "Stream cleanup. One team ran late", "🚮");
    ON("lockerSpot", e => e.friend, e => e.stars === 2 ? "기숙사 택배 보관함 알바. 끝방도 가깝게" : "기숙사 택배 보관함 알바. 보관함 몇 번 옮김", e => e.stars === 2 ? "Dorm locker shift. Even end rooms close" : "Dorm locker shift. Moved lockers a few times", "📫");
    ON("seatLedger", e => e.friend, e => e.stars === 2 ? "소극장 예매 장부 봉사. 단골 자리 다 지킴" : "소극장 예매 장부 봉사. 몇 자리 다시 셈", e => e.stars === 2 ? "Theater ledger volunteering. Every regular's seat saved" : "Theater ledger volunteering. Recounted a few seats", "🎦");
    ON("kmapCover", e => e.friend, e => e.stars === 2 ? "논리 회로 실습 조교. 최소 게이트 한 번에" : "논리 회로 실습 조교. 묶음 몇 번 다시 고름", e => e.stars === 2 ? "Logic lab TA. Fewest gates first try" : "Logic lab TA. Regrouped a few times", "🟪");
    ON("plotSplit", e => e.friend, e => e.stars === 2 ? "주민 텃밭 나누기. 다툼 없이 한 번에" : "주민 텃밭 나누기. 끈 몇 번 다시 맴", e => e.stars === 2 ? "Community garden plots. No quarrels, first try" : "Community garden plots. Retied the strings a few times", "🫛");
    ON("readMerge", e => e.friend, e => e.stars === 2 ? "유전체 실습 조교. 가장 짧은 서열 한 번에" : "유전체 실습 조교. 조각 순서 몇 번 바꿈", e => e.stars === 2 ? "Genomics lab TA. Shortest join first try" : "Genomics lab TA. Reordered the reads a few times", "🔗");
    ON("cartSplit", e => e.friend, e => e.stars === 2 ? "장터 장바구니 배달. 세 수레 거의 같이 도착" : "장터 장바구니 배달. 한 수레가 좀 늦음", e => e.stars === 2 ? "Market basket delivery. All three carts back together" : "Market basket delivery. One cart ran late", "🛞");
    ON("markerPanel", e => e.friend, e => e.stars === 2 ? "미생물 실습 조교. 시약 최소로 한 번에" : "미생물 실습 조교. 검사표 몇 번 다시 짬", e => e.stars === 2 ? "Microbiology lab TA. Fewest reagents first try" : "Microbiology lab TA. Redid the sheet a few times", "🧷");
    ON("ineqGrid", e => e.friend, e => e.stars === 2 ? "과학관 부등호 퍼즐 봉사. 아이들보다 먼저 풂" : "과학관 부등호 퍼즐 봉사. 아이들한테 배움", e => e.stars === 2 ? "Science museum puzzles. Beat the kids to it" : "Science museum puzzles. The kids taught us", "🔺");
    ON("shipPlan", e => e.friend, e => e.stars === 2 ? "물류 실습 조교. 최소 운송비 한 번에" : "물류 실습 조교. 몇 번 고쳐 셈", e => e.stars === 2 ? "Logistics lab TA. Lowest cost on the first try" : "Logistics lab TA. Recounted a few times", "🚛");
    ON("passPlan", e => e.friend, e => e.stars === 2 ? "노은역 교통 상담 봉사. 최저가 한 번에" : "노은역 교통 상담 봉사. 몇 번 다시 셈", e => e.stars === 2 ? "Noeun transit desk. Cheapest plan on the first try" : "Noeun transit desk. Recounted a few times", "🎫");
    ON("numberShade", e => e.friend, e => e.stars === 2 ? "수학 주간 퍼즐 검수. 두 장 다 한 번에" : "수학 주간 퍼즐 검수. 지우개 많이 씀", e => e.stars === 2 ? "Math week puzzle check. Both on the first try" : "Math week puzzle check. Used a lot of eraser", "⬛");
    ON("stallMap", e => e.friend, e => e.stars === 2 ? "장터 천막 지도 봉사. 한 번에 복원" : "장터 천막 지도 봉사. 몇 번 고쳐 그림", e => e.stars === 2 ? "Market tent map. Restored on the first try" : "Market tent map. Redrew it a few times", "⛱️");
    ON("labMove", e => e.friend, e => e.stars === 2 ? "연구실 장비 배치 알바. 최소 걸음 한 번에" : "연구실 장비 배치 알바. 몇 번 옮김", e => e.stars === 2 ? "Lab layout shift. Fewest steps on the first try" : "Lab layout shift. Moved things a few times", "🧲");
    ON("expoVan", e => e.friend, e => e.stars === 2 ? "엑스포 셔틀 배차 알바. 차 딱 맞춤" : "엑스포 셔틀 배차 알바. 몇 번 다시 짬", e => e.stars === 2 ? "Expo shuttle dispatch. Vans fit exactly" : "Expo shuttle dispatch. Reworked a few times", "🚐");
    ON("dumplingRun", e => e.friend, e => e.stars === 2 ? "기말 야식 나눔 알바. 불평 0" : "기말 야식 나눔 알바. 불평 조금", e => e.stars === 2 ? "Finals snack run. Zero complaints" : "Finals snack run. A few complaints", "🥟");
    ON("blockTown", e => e.friend, e => e.stars === 2 ? "어린이 블록 도시 봉사. 한 번에 다 세움" : "어린이 블록 도시 봉사. 몇 번 다시 쌓음", e => e.stars === 2 ? "Kids' block town. Rebuilt it all on the first try" : "Kids' block town. Restacked a few times", "🏗️");
    ON("dropTest", e => e.friend, e => e.stars === 2 ? "시편 낙하 시험 알바. 예산 안에 딱" : "시편 낙하 시험 알바. 시편 좀 깨 먹음", e => e.stars === 2 ? "Drop test shift. Right on budget" : "Drop test shift. Smashed a few specimens", "🔩");
    ON("gardenHose", e => e.friend, e => e.stars === 2 ? "텃밭 호스 봉사. 최소 칸으로 한 번에" : "텃밭 호스 봉사. 몇 번 다시 깖", e => e.stars === 2 ? "Garden hose volunteering. Minimum hose on the first try" : "Garden hose volunteering. Relaid a few times", "🚿");
    ON("gpuPack", e => e.friend, e => e.stars === 2 ? "GPU 서버 배치 알바. 빈틈 없이 한 번에" : "GPU 서버 배치 알바. 몇 번 다시 실음", e => e.stars === 2 ? "GPU packing shift. No gaps on the first try" : "GPU packing shift. Reloaded a few times", "🖥️");
    ON("pegJump", e => e.friend, e => e.stars === 2 ? "경로당 바둑알 놀이. 할아버지께 두 판 다 이김" : "경로당 바둑알 놀이. 몇 번 되돌려 겨우 풂", e => e.stars === 2 ? "Peg game at the seniors' center. Beat both of Grandpa's boards" : "Peg game at the seniors' center. Solved after some undoing", "🔘");
    ON("rnaFold", e => e.friend, e => e.stars === 2 ? "RNA 접힘 알바. 최대 짝 한 번에" : "RNA 접힘 알바. 짝 몇 번 풀었다 지음", e => e.stars === 2 ? "RNA folding shift. Max pairs first try" : "RNA folding shift. Unpaired and repaired a few", "🎗️");
    ON("sandBag", e => e.friend, e => e.stars === 2 ? "갑천 모래주머니 봉사. 최소로 한 번에 막음" : "갑천 모래주머니 봉사. 몇 번 다시 쌓음", e => e.stars === 2 ? "Gapcheon sandbags. Sealed with the minimum first try" : "Gapcheon sandbags. Restacked a few times", "🛡️");
    ON("taAssign", e => e.friend, e => e.stars === 2 ? "조교 배정 알바. 최소 합 한 번에" : "조교 배정 알바. 몇 줄 바꿔 다시", e => e.stars === 2 ? "TA assignment shift. Minimum total first try" : "TA assignment shift. Swapped a few rows", "🗃️");
    ON("careVisit", e => e.friend, e => e.stars === 2 ? "송촌 어르신 안부 방문 길. 최단으로 한 번에" : "송촌 어르신 안부 방문 길. 몇 번 다시 짬", e => e.stars === 2 ? "Songchon senior check-ins. Shortest route first try" : "Songchon senior check-ins. Replanned a few times", "🫓");
    ON("dicing", e => e.friend, e => e.stars === 2 ? "웨이퍼 다이싱 알바. 조각 최소로 한 번에" : "웨이퍼 다이싱 알바. 자투리 좀 냄", e => e.stars === 2 ? "Wafer dicing shift. Fewest pieces first try" : "Wafer dicing shift. Left some scraps", "💠");
    ON("guardPost", e => e.friend, e => e.stars === 2 ? "안심 귀갓길 지킴이 배치. 최소 인원 한 번에" : "안심 귀갓길 지킴이 배치. 몇 번 옮김", e => e.stars === 2 ? "Safe-walk guard roster. Fewest guards first try" : "Safe-walk guard roster. Moved a few around", "🧑‍✈️");
    ON("bindery", e => e.friend, e => e.stars === 2 ? "교양분관 잡지 합본. 제본비 최소로 한 번에" : "교양분관 잡지 합본. 몇 번 풀었다 다시 묶음", e => e.stars === 2 ? "Library magazine binding. Cheapest plan first try" : "Library magazine binding. Unbound and rebound a few times", "📚");
    ON("muralWalk", e => e.friend, e => e.stars === 2 ? "가양동 벽화 골목 산책 지도. 한 번에 최고점" : "가양동 벽화 골목 산책 지도. 몇 번 다시 걸음", e => e.stars === 2 ? "Gayang mural walk map. Top score first try" : "Gayang mural walk map. Walked it a few times", "🖼️");
    ON("downLink", e => e.friend, e => e.stars === 2 ? "위성 교신 데이터 복구. 체크섬 한 번에 통과" : "위성 교신 데이터 복구. 몇 칸 다시 채움", e => e.stars === 2 ? "Satellite downlink recovery. Checksums passed first try" : "Satellite downlink recovery. Refilled a few cells", "🛰️");
    ON("choirPhoto", e => e.friend, e => e.stars === 2 ? "도룡동 합창단 단체 사진. 한 번에 찰칵" : "도룡동 합창단 단체 사진. 몇 번 다시 세움", e => e.stars === 2 ? "Doryong choir photo. One click" : "Doryong choir photo. Reshuffled a few times", "🎶");
    ON("seqAlign", e => e.friend, e => e.stars === 2 ? "유전자 서열 정렬 알바. 최고점 한 번에" : "유전자 서열 정렬 알바. 빈칸 넣었다 뺐다", e => e.stars === 2 ? "Gene alignment shift. Top score first try" : "Gene alignment shift. Gaps in, gaps out", "🧬");
    ON("stampRoute", e => e.friend, e => e.stars === 2 ? "관평 축제 스탬프 투어 길 짜기. 한 번에 통과" : "관평 축제 스탬프 투어 길 짜기. 구석 부스에서 몇 번 막힘", e => e.stars === 2 ? "Gwanpyeong festival stamp tour. Passed first try" : "Gwanpyeong festival stamp tour. Got stuck at corner booths", "👣");
    ON("proctorSeat", e => e.friend, e => e.stars === 2 ? "시험 감독 자리 배치 알바. 한 번에 통과" : "시험 감독 자리 배치 알바. 감독 둘이 자꾸 붙었다", e => e.stars === 2 ? "Proctor seating shift. Passed first try" : "Proctor seating shift. Two proctors kept ending up together", "👁️");
    ON("busCharge", e => e.friend, e => e.stars === 2 ? "마을버스 충전 계획 알바. 전기값 최저" : "마을버스 충전 계획 알바. 새벽 공기가 차다", e => e.stars === 2 ? "E-shuttle charging plan. Lowest cost" : "E-shuttle charging plan. Chilly dawn air", "🚎");
    ON("dueBoard", e => e.friend, e => e.stars === 2 ? "동문창업관 외주 접수. 이번 주 일정 꽉 채움" : "동문창업관 외주 접수. 하나 아깝게 놓쳤다", e => e.stars === 2 ? "Startup job intake. Filled the week perfectly" : "Startup job intake. Missed one we could have had", "📥");
    ON("stepBridge", e => e.friend, e => e.stars === 2 ? "도안 습지 데크 봉사. 한 번에 다 이음" : "도안 습지 데크 봉사. 몇 번 걷었다 다시 놨다", e => e.stars === 2 ? "Doan wetland decks. Linked it all first try" : "Doan wetland decks. Pulled up a few and relaid", "🌉");
    ON("bitGrid", e => e.friend, e => e.stars === 2 ? "N26 메모리 시험 패턴 알바. 초록 불 한 번에" : "N26 메모리 시험 패턴 알바. 빨간 불 몇 번 봤다", e => e.stars === 2 ? "N26 memory patterns. Green light first try" : "N26 memory patterns. Saw a few red lights", "🎛️");
    ON("outingGuide", e => e.friend, e => e.stars === 2 ? "어르신 나들이 길동무. 가장 빠른 길로 모심" : "어르신 나들이 길동무. 조금 돌아갔지만 다들 웃으심", e => e.stars === 2 ? "Seniors' outing guide. Took the fastest way" : "Seniors' outing guide. A bit roundabout, but everyone smiled", "🦯");
    ON("doublePark", e => e.friend, e => e.stars === 2 ? "교직원회관 이중 주차 빼기. 몇 수 만에 끝냄" : "교직원회관 이중 주차 빼기. 차를 몇 번이나 왔다 갔다", e => e.stars === 2 ? "Faculty club double parking. Done in a few moves" : "Faculty club double parking. Lots of back and forth", "🅿️");
    ON("alleyLamp", e => e.friend, e => e.stars === 2 ? "갈마동 골목 정원등 봉사. 한 번에 다 밝힘" : "갈마동 골목 정원등 봉사. 등 몇 번 옮겨 달았다", e => e.stars === 2 ? "Galma alley lamps. Lit it all first try" : "Galma alley lamps. Moved a few lamps around", "🏮");
    ON("inkFlood", e => e.friend, e => e.stars === 2 ? "산디동 마블링 체험 조교. 물감 거의 안 씀" : "산디동 마블링 체험 조교. 손톱까지 물들었다", e => e.stars === 2 ? "Marbling workshop TA. Barely used any paint" : "Marbling workshop TA. Even my nails are dyed", "🎏");
    ON("peerMatch", e => e.friend, e => e.stars === 2 ? "청소년 멘토링 짝짓기 봉사. 몰래 바꿀 짝 없음" : "청소년 멘토링 짝짓기 봉사. 눈짓하는 둘을 잡아냈다", e => e.stars === 2 ? "Youth mentoring match. No secret swaps" : "Youth mentoring match. Caught a pair making eyes", "🪢");
    ON("toolBench", e => e.friend, e => e.stars === 2 ? "실습동 공구실 알바. 공구함 가장 적게 다녀옴" : "실습동 공구실 알바. 복도를 몇 번이나 왕복했다", e => e.stars === 2 ? "Machine shop tool desk. Fewest cabinet trips" : "Machine shop tool desk. Walked that hallway way too often", "🧰");
    ON("ferryCross", e => e.friend, e => e.stars === 2 ? "대청호 나룻배 봉사. 가장 적게 건넘" : "대청호 나룻배 봉사. 팔이 아프다", e => e.stars === 2 ? "Lake ferry volunteering. Fewest trips" : "Lake ferry volunteering. Arms are sore", "🚣");
    ON("fiberNet", e => e.friend, e => e.stars === 2 ? "중앙기계실 광케이블 도면. 최소 비용으로 연결" : "중앙기계실 광케이블 도면. 찻길 밑을 너무 많이 팜", e => e.stars === 2 ? "Fiber plans at the central plant. Connected at minimum cost" : "Fiber plans at the central plant. Dug under too many roads", "🧵");
    ON("mathKids", e => e.friend, e => e.stars === 2 ? "아동센터 수학 놀이 봉사. 문제 셋 다 풂" : "아동센터 수학 놀이 봉사. 아이들이 우리보다 빨랐다", e => e.stars === 2 ? "Kids' math play. Solved all three" : "Kids' math play. The kids beat us to it", "➗");
    ON("coursePlan", e => e.friend, e => e.stars === 2 ? "학사 상담 도우미. 새내기 둘 다 가장 빨리 졸업 계획" : "학사 상담 도우미. 선수 과목 하나를 놓침", e => e.stars === 2 ? "Advising helper. Fastest graduation plans for both freshmen" : "Advising helper. Missed a prerequisite chain", "📑");
    ON("flyerRoute", e => e.friend, e => e.stars === 2 ? "중앙시장 전단지 알바. 한 번도 안 되돌아감" : "중앙시장 전단지 알바. 구석 가게에서 몇 번 막힘", e => e.stars === 2 ? "Market flyer job. Never had to back up" : "Market flyer job. Got stuck at the corner shops a few times", "🗞️");
    ON("roomBook", e => e.friend, e => e.stars === 2 ? "세미나실 예약표 조교. 이틀 다 가장 많이 채움" : "세미나실 예약표 조교. 큰 모임 욕심내다 손해", e => e.stars === 2 ? "Seminar room booking. Filled both days to the max" : "Seminar room booking. Got greedy with the big groups", "🛎️");
    ON("saltSort", e => e.friend, e => e.stars === 2 ? "유성 입욕 소금 공방 알바. 무지개 진열 완성" : "유성 입욕 소금 공방 알바. 빈 병을 너무 일찍 씀", e => e.stars === 2 ? "Yuseong bath salt workshop. Rainbow shelf complete" : "Yuseong bath salt workshop. Used up the empty jars too soon", "🛁");
    ON("huffZip", e => e.friend, e => e.stars === 2 ? "코딩 동아리 압축 챌린지. 두 문장 다 최소 비트" : "코딩 동아리 압축 챌린지. 큰 것끼리 먼저 묶었다가 망함", e => e.stars === 2 ? "Coding club compression challenge. Minimum bits on both" : "Coding club compression challenge. Merged the big ones first and paid for it", "🗜️");
    ON("tentPlot", e => e.friend, e => e.stars === 2 ? "갑천 캠핑장 텐트 배정. 배치도 한 번에 통과" : "갑천 캠핑장 텐트 배정. 대각선을 깜빡함", e => e.stars === 2 ? "Campsite tent plots. The plan passed on the first try" : "Campsite tent plots. Forgot about diagonals", "⛺");
    ON("sweepRoute", e => e.friend, e => e.stars === 2 ? "시설팀 새벽 청소. 한 번도 헛걸음 없이 한 바퀴" : "시설팀 새벽 청소. 같은 길을 세 번 지남", e => e.stars === 2 ? "Dawn sweep with facilities. One clean loop, no wasted roads" : "Dawn sweep with facilities. Drove the same road three times", "🚜");
    ON("boxPush", e => e.friend, e => e.stars === 2 ? "이삿짐 창고 알바. 상자 하나도 구석에 안 박음" : "이삿짐 창고 알바. 구석이 상자를 자꾸 삼킨다", e => e.stars === 2 ? "Moving warehouse job. Not one box jammed in a corner" : "Moving warehouse job. The corners keep eating boxes", "🗄️");
    ON("bazaarChange", e => e.friend, e => e.stars === 2 ? "나눔 바자회 거스름 봉사. 쿠폰 한 장도 안 낭비함" : "나눔 바자회 거스름 봉사. 1점 쿠폰이 금방 동났다", e => e.stars === 2 ? "Charity bazaar change. Not a single coupon wasted" : "Charity bazaar change. The 1-point coupons ran out fast", "🪙");
    ON("slideToy", e => e.friend, e => e.stars === 2 ? "장난감 수리점 퍼즐 알바. 둘 다 거의 가장 짧게 맞춤" : "장난감 수리점 퍼즐 알바. 8번 조각이랑 한참 싸움", e => e.stars === 2 ? "Toy shop puzzle job. Solved both in near-fewest moves" : "Toy shop puzzle job. Had a long fight with piece 8", "🪀");
    ON("pourLab", e => e.friend, e => e.stars === 2 ? "화학과 용액 준비 알바. 가장 짧은 순서로 딱 맞춤" : "화학과 용액 준비 알바. 개수대에 버린 물이 꽤 된다", e => e.stars === 2 ? "Chemistry prep job. Hit every target in the fewest steps" : "Chemistry prep job. A lot of water went down the sink", "🧴");
    ON("lightsOut", e => e.friend, e => e.stars === 2 ? "과학관 체험 부스 봉사. 전구판 가장 적게 끄기 성공" : "과학관 체험 부스 봉사. 아이들이 우리보다 빨랐다", e => e.stars === 2 ? "Science booth volunteering. Cleared the light board in the fewest presses" : "Science booth volunteering. The kids were faster than us", "🟡");
    ON("dotsBox", e => e.friend, e => e.stars ? "휴게실 땅따먹기 이김. 마지막에 두 칸 남겨 주기 성공" : "휴게실 땅따먹기 짐. 줄줄이 내줬다", e => e.stars ? "Won dots and boxes in the lounge. The two-box trick worked" : "Lost dots and boxes in the lounge. Gave away a whole chain", "🔳");
    ON("washRun", e => e.friend, e => e.stars === 2 ? "빨래방 대행 알바. 세탁기, 건조기 한 번도 안 놀림" : "빨래방 대행 알바. 건조기 앞에서 기다림의 미학", e => e.stars === 2 ? "Laundromat run. Neither machine idled once" : "Laundromat run. The art of waiting by the dryer", "🫧");
    ON("rampMap", e => e.friend, e => e.stars === 2 ? "산성동 무장애 길 지도 봉사. 언덕 없는 길 찾음" : "산성동 무장애 길 지도 봉사. 골목이 생각보다 가파르다", e => e.stars === 2 ? "Barrier-free mapping in Sanseong. Found a route with no hills" : "Barrier-free mapping in Sanseong. The alleys are steeper than they look", "♿");
    ON("shelfSort", e => e.friend, e => e.stars === 2 ? "노은 도서관 서가 정리 봉사. 최소로 옮김" : "노은 도서관 서가 정리 봉사. 813은 어디에", e => e.stars === 2 ? "Shelving at the Noeun library. Fewest moves possible" : "Shelving at the Noeun library. Where does 813 go", "📗");
    ON("oldSafe", e => e.friend, e => e.stars === 2 ? "중앙시장 철물점 금고 열었다. 숫자 야구 실력 인정" : "중앙시장 철물점 금고 앞에서 딸깍 틱 세는 중", e => e.stars === 2 ? "Cracked the old safe at the market hardware store. Number-baseball skills confirmed" : "Counting clicks and ticks at the market hardware store's safe", "🔒");
    ON("sangaji", e => e.friend, e => e.stars === 3 ? "경로당 할아버지한테 산가지 세 판 다 이김. 할아버지가 제자 삼겠대" : "경로당 산가지 놀이. 할아버지 너무 셈", e => e.stars === 3 ? "Beat the grandpa at all three sangaji games. He wants me as an apprentice" : "Sangaji at the seniors' center. Grandpa is too strong", "🀄");
    ON("centerSlots", e => e.friend, e => e.stars === 2 ? "주민센터 동아리 요일표 완성. 민원 0건 예상" : "주민센터 동아리 요일표. 회원 겹침이 미로 같았다", e => e.stars === 2 ? "Finished the community center club schedule. Zero complaints expected" : "Community center club schedule. The overlapping members were a maze", "🏢");
    ON("boxNet", e => e.friend, e => e.stars === 2 ? "디자인센터 상자 전개도 검수. 머릿속 접기 성공" : "디자인센터 상자 전개도 검수. 결국 가위 들었다", e => e.stars === 2 ? "Checked box nets at the Design Center. Folded them all in my head" : "Checked box nets at the Design Center. Ended up grabbing scissors", "✂️");
    ON("kidShuttle", e => e.friend, e => e.stars === 2 ? "학원 차 동승. 애들이 거의 안 기다림" : "학원 차 동승. 초등학생 다섯의 수다는 체력전", e => e.stars === 2 ? "Rode the academy van. The kids barely waited" : "Rode the academy van. Five kids chatting is a workout", "🚸");
    ON("banquetOrder", e => e.friend, e => e.stars === 2 ? "교수회관 행사 큐시트. 객석이 한 번도 안 식음" : "교수회관 행사 큐시트. 만찬 시간 맞추느라 진땀", e => e.stars === 2 ? "Cue sheet for a Faculty Club event. The room never cooled" : "Cue sheet for a Faculty Club event. Sweated over the dinner timing", "🗒️");
    ON("wifiPlan", e => e.friend, e => e.stars === 2 ? "새 건물 와이파이 자리 잡기. 최소 대수로 끝" : "새 건물 와이파이 자리 잡기. 구석방이 문제였다", e => e.stars === 2 ? "Planned Wi-Fi for a new building. Fewest routers possible" : "Planned Wi-Fi for a new building. The corner room was the problem", "📶");
    ON("truckLoad", e => e.friend, e => e.stars === 2 ? "금요일 밤 택배 상차. 기사님이 한 번도 안 뒤졌대" : "금요일 밤 택배 상차. 허리야", e => e.stars === 2 ? "Friday night parcel loading. The driver never had to dig once" : "Friday night parcel loading. My back", "🚚");
    ON("hangShow", e => e.friend, e => e.stars === 2 ? "휴관일 미술관에서 그림 걸기. 큐레이터가 완벽하대" : "휴관일 미술관에서 그림 걸기. 줄자 든 팔이 아직 떨림", e => e.stars === 2 ? "Hung a show on the museum's closed day. The curator called it perfect" : "Hung paintings at the closed museum. My tape-measure arm is still shaking", "🪝");
    ON("pcrPrimer", e => e.friend, e => e.stars === 4 ? "PCR 프라이머 두 판 다 한 번에. Tm 계산은 내 몫" : "PCR 프라이머 고르기. G랑 C 세다가 눈 빠지는 줄", e => e.stars === 4 ? "Nailed both PCR primer rounds first try. I did the Tms" : "Picked PCR primers. Counting Gs and Cs nearly broke my eyes", "🧫");
    ON("foodBank", e => e.friend, e => e.stars === 2 ? "푸드뱅크 꾸러미 완벽하게 나눔. 하나는 내가 골라 줌" : "노은 푸드뱅크 봉사. 상자 접는 건 이제 자신 있음", e => e.stars === 2 ? "Perfect food bank split. I picked one" : "Volunteered at the Noeun food bank. I'm a box-folding pro now", "🥫");
    ON("logicGate", e => e.friend, e => e.stars === 3 ? "논리 회로 실습 별 셋. 게이트 하나는 내가 맞힘" : "논리 회로 실습 도우미. 진리표 보면 눈이 핑핑 돎", e => e.stars === 3 ? "Three stars in the logic lab. I got one gate" : "Logic lab helper. Truth tables make my head spin", "🔀");
    ON("robotArm", e => e.friend, e => e.stars === 3 ? "로봇 팔 실습 최소 수로 끝. 자세는 내가 짚어 줌" : "로봇 팔 실습 조교. 팔꿈치 방향이 이렇게 중요할 줄이야", e => e.stars === 3 ? "Robot arm lab in the fewest moves. I pointed out the pose" : "Robot arm lab assistant gig. Who knew elbow direction mattered so much", "🦾");
    ON("quakeFind", e => e.friend, e => e.stars === 4 ? "지진 진앙 두 번 다 정확히 찍음. 원 하나는 내가 그림" : "지진 관측소 시민 교실. P파 S파 이제 구분함", e => e.stars === 4 ? "Nailed both epicenters. One of the rings was mine" : "Seismic station class. I can tell P from S waves now", "🌋");
    ON("rankVote", e => e.friend, e => e.stars === 4 ? "동아리 연합 개표 실수 하나 없이 끝. 표 세는 건 내가 도움" : "순위 투표 개표 도우미 함. 1등이 1등이 아닐 수도 있더라", e => e.stars === 4 ? "Club council count with zero mistakes. I helped tally" : "Helped count a ranked vote. The front-runner doesn't always win", "🗂️");
    ON("streamBugs", e => e.friend, e => e.stars === 3 ? "대전천 물속 생물 조사 별 셋. 깔따구는 내가 찾음" : "대전천에서 뜰채로 벌레 뜨기 봉사. 장화에 물 들어옴", e => e.stars === 3 ? "Three stars on the Daejeoncheon stream survey. I named the bloodworm" : "Netted stream critters on Daejeoncheon. Water got in my boots", "🪲");
    ON("cipherNight", e => e.friend, e => e.stars === 3 ? "암호 입문 밤 세 문제 다 한 번에 품. 옆에서 실마리 준 거 나임" : "보안 동아리 암호 풀기. 비제네르 바퀴 돌리다 손가락 아픔", e => e.stars === 3 ? "All three cipher-night flags on the first try. The hint was mine" : "Cipher night at the security club. My finger hurts from turning Vigenère wheels", "🏴");
    ON("groupSlot", e => e.stars ? e.friends : null, e => e.stars === 2 ? "단톡방 총무 바뀜. 모임 시간 한 번에 딱 잡아 줌" : "모임 시간 잡혔다. 다들 한 마디씩 투덜대긴 함", e => e.stars === 2 ? "We have a new group chat organizer. Found a time in one go" : "Meetup time is set. Everyone grumbled a little", "🕐");
    ON("thinning", e => e.friend, e => e.stars === 4 ? "보문산 숲 가꾸기 조사 별 넷. 솎을 나무 하나는 내가 찾음" : "보문산에서 솎아 낼 나무에 끈 달기 봉사. 다리 아픔", e => e.stars === 4 ? "Four stars on the Bomunsan forest survey. I spotted one tree to thin" : "Tied ribbons on trees to thin on Bomunsan. My legs hurt", "🌲");
    ON("counterBal", e => e.friend, e => e.stars === 4 ? "fMRI 실험 순서표 별 넷. 한 칸은 내가 채움" : "fMRI 센터에서 실험 순서표 짜기. 스도쿠 친척 같음", e => e.stars === 4 ? "Four stars on the fMRI order tables. I filled one cell" : "Built experiment order tables at the fMRI center. Sudoku's cousin", "🧠");
    ON("pvArray", e => e.friend, e => e.stars === 4 ? "옥상 태양광 배선 별 넷. 겨울 새벽 전압은 내가 계산함" : "태양광 배선 설계 알바. 판은 많이 이을수록 좋은 게 아니더라", e => e.stars === 4 ? "Four stars on rooftop solar wiring. I did the winter-dawn voltage" : "Solar wiring gig. Turns out more panels in series isn't always better", "☀️");
    ON("centrifuge", e => e.friend, e => e.stars === 6 ? "W16 원심 실험 보조 별 여섯. 균형추 계산은 내 몫이었음" : "지오센트리퓨지 실험 구경. 흙이 50g로 눌리는 거 처음 봄", e => e.stars === 6 ? "Six stars at the W16 centrifuge job. I did the counterweight math" : "Watched a geo-centrifuge run. First time seeing soil pressed at 50g", "🎡");
    ON("abTest", e => e.friend, e => e.right === 4 ? "A/B 실험 알바 넷 다 맞힘. z 값 계산은 내가 함" : "A/B 실험 알바. 비율 높아 보여서 B 골랐다가 표본 스무 명이었음", e => e.right === 4 ? "A/B test job, all four right. I did the z math" : "A/B test job. Picked B because it looked higher. Sample size: twenty", "📈");
    ON("mediate", e => e.friend, e => e.stars === 4 ? "가양동 이웃 조정 봉사. 두 건 다 양쪽 웃으면서 끝남. 보리차 맛있었음" : "이웃 조정 모임 따라감. 층간소음 얘기 듣다가 우리 기숙사 생각남", e => e.stars === 4 ? "Volunteered at neighbor mediation. Both cases ended with smiles. Great barley tea" : "Tagged along to neighbor mediation. The noise case reminded me of our dorm", "🕊️");
    ON("orienteer", e => e.friend, e => e.stars === 4 ? "도안 호수공원 오리엔티어링. 두 코스 다 최단. 크루장이 정식 회원 하래" : "일요일 아침 러닝 크루. 호수 한 바퀴 더 돈 건 비밀", e => e.stars === 4 ? "Orienteering at Doan lake park. Shortest route on both courses. The crew lead wants us as members" : "Sunday running crew. The extra lap around the lake stays between us", "🎽");
    ON("lineBalance", e => e.friend, e => e.stars === 3 ? "라인 밸런싱 실습 셋 다 최소 자리. 조교님이 산공 오라고 함" : "라인 밸런싱 실습. 드론 하나에 자리 다섯 씀. 공장이었으면 망함", e => e.stars === 3 ? "Line balancing lab, minimum stations on all three. The TA told us to major in IE" : "Line balancing lab. Used five stations for one drone. A real factory would've gone bust", "🧰");
    ON("langBuddy", e => e.friend, e => e.done ? "유학생 친구 집들이. 우갈리 처음 먹어 봄. 다음엔 우리가 김치찌개 끓여 주기로" : "유학생 친구랑 시내 볼일. 안내문 한국어가 나한테도 어려움", e => e.done ? "Housewarming at an international friend's place. First time trying ugali. We owe kimchi stew next" : "City errands with an international friend. Those notices are hard even for me", "🛂");
    ON("scopeBuild", e => e.friend, e => e.stars === 3 ? "N5 옥상 천문 동아리. 토성 고리 틈까지 봄. 바로우 빌려 온 보람 있음" : "천문 동아리 관측. 오리온 성운 찾다가 목 꺾일 뻔. 컵라면은 맛있었음", e => e.stars === 3 ? "Astronomy club on the N5 roof. Saw the gap in Saturn's rings. Worth borrowing the Barlow" : "Astronomy club night. Nearly cricked my neck hunting the Orion Nebula. Cup noodles were great", "🪐");
    ON("marketLunch", e => e.friend, e => e.stars === 3 ? "노은 시장 경로당 장보기 봉사. 예산 안에 부탁 셋 다 지킴. 덤으로 귤 받음" : "경로당 점심 장보기. 반찬 값 계산하다 머리 터질 뻔. 그래도 어르신들 잘 드셨대", e => e.stars === 3 ? "Market shopping for a senior center. All three requests, on budget. Got a free tangerine" : "Senior center lunch shopping. Side-dish math nearly broke me. The elders ate well though", "🥦");
    ON("chipTest", e => e.friend, e => e.right === 3 ? "반도체동 칩 검사 알바. 고장 셋 다 찾음. 탐침 빌려 온 건 나" : "칩 고장 찾기 알바. XOR 하나 때문에 한 시간 고민함", e => e.right === 3 ? "Chip testing job. Found all three faults. I'm the one who borrowed the probe" : "Chip fault hunting job. Spent an hour on a single XOR", "🔲");
    ON("turtleBug", e => e.friend, e => e.stars === 3 ? "전민동 코딩 교실 봉사. 꼬마 셋 거북이 다 살려 냄. 쌤 소리 들으니 좀 뿌듯" : "어린이 코딩 교실 도우미. 반복 4번을 5번으로 써도 네모가 나온다는 걸 꼬마한테 배움", e => e.stars === 3 ? "Volunteered at a kids' coding class. Rescued all three turtles. Being called teacher felt nice" : "Helped at a kids' coding class. A kid taught me repeat 5 still draws a square", "🐢");
    ON("inkNote", e => e.friend, e => e.right === 3 ? "연구실 냉장고 쪽지 주인 셋 다 찾음. 잉크 아껴 찍은 건 나야" : "잉크로 쪽지 쓴 사람 찾기. 에탄올에서 띠가 갈라질 때 소리 지를 뻔", e => e.right === 3 ? "Found all three fridge note writers. Saving the ink was my idea" : "Finding note writers from the ink. Almost yelled when the bands split in ethanol", "🖋️");
    ON("journalClub", e => e.friend, e => e.right === 3 ? "과학 기사 허점 찾기 모임. 셋 다 짚음. 이제 뉴스 제목 하나도 못 믿겠음" : "허점 찾기 모임 다녀옴. 초록 젤리가 여드름 부른다는 기사 이제 안 속음", e => e.right === 3 ? "Fact-check club. Caught all three. Now I can't trust a single headline" : "Back from the fact-check club. Green jelly causing acne won't fool me anymore", "🧐");
    ON("anchovyBox", e => e.friend, e => e.solved === 3 ? "중앙시장 건어물 가게 저울 알바 구경. 열두 상자 중에 하나를 세 번 만에 찾음. 사장님이 박수침" : "시장 저울로 멸치 상자 찾기. 내 머리가 저울보다 먼저 기울었음", e => e.solved === 3 ? "Watched the market scale job. Found the odd one of twelve boxes in three weighings. The owner applauded" : "Finding anchovy boxes with a market balance. My head tipped before the scale did", "🦐");
    ON("maker3d", e => e.friend, e => e.stars >= 7 ? "메이커 스페이스에서 내 부품 뽑아 줌. 받침 하나도 없이 깔끔" : "3D 프린터 처음 봄. 층층이 쌓이는 거 한 시간 넋 놓고 봄", e => e.stars >= 7 ? "Got my part printed at the makerspace. Clean, zero supports" : "First time seeing a 3D printer. Watched the layers stack for an hour", "⚙️");
    ON("folkGames", e => e.friend, e => e.win ? "노은 놀이 마당 투호 딱지 비석 내기. 졌다. 다음 주 설욕전 예약" : "전통 놀이 마당에서 이김! 딱지 넘길 때 소리가 끝내줌", e => e.win ? "Folk games bet at Noeun: tuho, ddakji, biseok. I lost. Rematch booked for next week" : "Won at the folk games! The sound of a flipped ddakji is the best", "🪃");
    ON("lunchRush", e => e.friend, e => e.stars >= 7 ? "김밥집 계산대 알바 체험. 주문 순서 짜는 거 보고 감탄함. 이모님이 우리 둘 다 또 오래" : "점심 러시 김밥집. 계산하다가 단무지 세 번 쏟음", e => e.stars >= 7 ? "Worked the register at a gimbap shop. Amazed by the ticket ordering. Auntie wants us both back" : "Gimbap lunch rush. Spilled the pickled radish three times at the register", "🧾");
    ON("mineral", e => e.friend, e => e.solved === 3 ? "신소재과 광물 감정. 셋 다 맞힘. 조흔판 문지르는 소리가 은근 중독" : "광물 감정 체험. 손톱으로 돌 긁는 날이 올 줄은", e => e.solved === 3 ? "Mineral ID at Materials Science. Got all three. The streak plate sound is weirdly addictive" : "Mineral ID. Never thought I'd scratch rocks with my fingernail", "💎");
    ON("liarGame", e => e.friends, e => e.wins === 3 ? "휴게실 라이어 게임. 얘 표정 하나도 안 변함. 무서움" : "라이어 게임 했는데 제시어 그대로 말한 사람 있음. 누군지는 안 밝힘", e => e.wins === 3 ? "Lounge liar game. This one's face never moved. Scary" : "Liar game tonight. Someone just said the word out loud. Not naming names", "🤥");
    ON("spectro", e => e.friend, e => e.solved === 3 ? "분석센터 분광 체험. 시료 셋 다 맞힘. 헬륨 밑에 나트륨 숨은 거 내가 먼저 봤다" : "불꽃 분광 체험. 칸이 겹치니까 눈이 빠질 것 같음", e => e.solved === 3 ? "Spectroscopy at the analysis center. Got all three samples. I spotted the sodium under helium first" : "Flame spectroscopy. Overlapping bins made my eyes cross", "💫");
    ON("janggi", e => e.friend, e => e.solved === 3 ? "공원 정자에서 박보 장기 세 판 다 풀었대. 옆에서 훈수 뒀다가 어르신한테 혼남" : "공원 장기판 구경. 한 수 외통이 이렇게 안 보일 줄이야", e => e.solved === 3 ? "Watched a friend solve all three janggi puzzles at the park pavilion. Got scolded for coaching" : "Park janggi. Who knew mate in one could hide so well", "♟️");
    ON("pipeFix", e => e.friend, e => e.stars === 2 ? "가양동 집수리 봉사. 수도관 두 집 다 한 번에 이음. 손은 흙투성이, 마음은 뿌듯" : "일요일 집수리 봉사. 관 돌리다 보니 오전이 다 감", e => e.stars === 2 ? "Home repair in Gayang. Fixed both houses' pipes cleanly. Muddy hands, full heart" : "Sunday home repair. Turning pipes ate the whole morning", "🪠");
    ON("flyCross", e => e.friend, e => e.stars === 2 ? "초파리 유전자형 둘 다 교배 한 번에 맞힘. 멘델 선생님 보고 계신가요" : "초파리 교배 실험. 날개 짧은 애들이 은근 귀여움", e => e.stars === 2 ? "Nailed both fly genotypes with one cross each. Are you watching, Mendel?" : "Fruit fly crosses. The short-winged ones are kind of cute", "🧬");
    ON("stoneSkip", e => e.friend, e => e.win === false ? "갑천 물수제비 내가 이김. 납작한 돌은 내 거" : e.best >= 10 ? "갑천 물수제비, 옆 사람이 열 번 넘게 튀김. 산책하던 분들 박수" : "갑천 물수제비. 졌지만 노을이 예뻤으니 됐다", e => e.win === false ? "Won at stone skipping on the Gapcheon. The flat stones are mine" : e.best >= 10 ? "Stone skipping on the Gapcheon: my friend got ten-plus skips. Walkers clapped" : "Stone skipping on the Gapcheon. Lost, but the sunset was worth it", "🌊");
    ON("playlist", e => e.id, e => e.stars === 3 ? "친구가 만들어 준 플레이리스트, 첫 곡부터 마지막 곡까지 내 취향 저격" : "친구가 노래 골라 줌. 중간에 하나만 바꿔 듣는 중", e => e.stars === 3 ? "A friend made me a playlist. Every song, first to last, is exactly my taste" : "A friend picked songs for me. Swapping just one in the middle", "🎧");
    ON("sikhye", e => e.friend, e => e.stars === e.of ? "송촌 시장 식혜 나누기, 한 번도 안 헛부음. 할머니한테 식혜 받음" : "시장 할머니 식혜 나누기 도와드림. 통 세 개로 반반 만들기 생각보다 어려움", e => e.stars === e.of ? "Sikhye sharing at Songchon market, not one wasted pour. The grandmother gave us sikhye" : "Helped split sikhye at the market. Halving with three jugs is harder than it looks", "🍶");
    ON("kenken", e => e.friend, e => e.star ? "수학 카페 칠판에 이름 올라감. 숫자 상자 세 판 한 번에" : "수학 카페 숫자 상자. 공짜 커피 두 잔 마심", e => e.star ? "Our names went up on the math cafe board. Three cages, first try" : "Number cages at the math cafe. Had two free coffees", "🧮");
    ON("samul", e => e.friend, e => e.star ? "사물놀이 교실에서 징 담당. 옆 사람이 여덟 박을 넘김. 선생님 눈이 커짐" : "사물놀이 교실. 징은 한 번 치면 오래 운다. 인생 같다", e => e.star ? "On jing duty at samul nori class. My partner went past eight beats. The teacher's eyes went wide" : "Samul nori class. One strike of the jing rings forever. Like life", "🪘");
    ON("lockerCode", e => e.id, e => e.ok ? "사물함 번호 까먹었는데 친구가 추리로 열어 줌. 명탐정 인정" : "사물함 번호 까먹음. 결국 관리실 열쇠. 그래도 같이 고민해 준 사람 있음", e => e.ok ? "Forgot my locker code and a friend deduced it open. Certified detective" : "Forgot my locker code. Office key in the end. Still, someone stuck with me", "🔓");
    ON("laserMaze", e => e.friend, e => e.star ? "레이저 거울 미로 한 번도 안 틀림. 반사각은 우리 편" : "광학 실험실 레이저 미로. 거울 하나는 내가 맞췄다", e => e.star ? "Laser mirror maze, not a single miss. The angle of reflection is on our side" : "Laser maze at the optics lab. I set one of the mirrors", "🪞");
    ON("seatPlan", e => e.ids?.[0], e => e.stars === 3 ? "원탁 저녁 초대받음. 자리 배치가 신의 한 수. 처음 본 사람이랑 번호 교환함" : "일요일 원탁 저녁. 다 같이 먹으니 맛있다", e => e.stars === 3 ? "Got invited to a round-table dinner. The seating was genius. Swapped numbers with someone new" : "Sunday round-table dinner. Food tastes better together", "🍽️");
    ON("ledCanopy", e => e.friend, e => e.star ? "은행동 천장에 뜬 그림, 저거 우리가 켠 거임. 한 번도 안 틀림" : "LED 천장 거리 관리실 일손. 숫자 맞추다 눈이 반짝반짝", e => e.star ? "That picture on the Eunhaeng-dong canopy? We lit it. Zero mistakes" : "Helped at the LED canopy office. My eyes are still sparkling from the numbers", "🔆");
    ON("geiger", e => e.friend, e => e.star ? "숨은 선원 네 번 재고 찾음. 역제곱 법칙 최고" : "계수기 실습. 딸깍 소리가 빨라지면 심장도 빨라짐", e => e.star ? "Found the hidden source in four readings. Inverse square law forever" : "Geiger counter lab. When the clicks speed up, so does your heart", "📟");
    ON("waterFilter", e => e.friend, e => e.star ? "페트병 거름통 별 받음. 흙탕물이 생수처럼 나옴(마시진 않음)" : "물 거르기 실습. 숯은 생각보다 손에 많이 묻는다", e => e.star ? "Got a star for our bottle filter. Mud in, clear water out (not drinking it)" : "Water filter lab. Charcoal gets everywhere", "🪣");
    ON("pancakeSort", e => e.friend, e => e.stars === 9 ? "팬케이크 정렬 별 아홉 개 옆에서 목격. 저 사람 머릿속에 BFS 돌아감" : "팬케이크 정렬의 밤. 귀띔은 내 담당이었음", e => e.stars === 9 ? "Witnessed a nine-star pancake sort. There's a BFS running in that head" : "Pancake sorting night. I was on hint duty", "🔃");
    ON("titration", e => e.friend, e => e.pts === 3 ? "적정 만점 옆에서 봄. 마지막 한 방울에 숨 멈춤" : "화학 실험실 다녀옴. 분홍색이 이렇게 긴장되는 색인 줄", e => e.pts === 3 ? "Watched a perfect titration. Held my breath on the last drop" : "Back from the chem lab. Never knew pink could be so tense", "⚗️");
    ON("waterRocket", e => e.friend, e => e.hit ? "물로켓 명중! 펌프질 담당 팔 빠짐" : "물로켓 대회. 로켓보다 내가 더 젖음", e => e.hit ? "Water rocket hit the target! The pumper's arms are toast" : "Water rocket contest. I got wetter than the rocket", "💦");
    ON("ledBadge", e => e.friend, e => e.burnt ? "납땜의 밤. LED 타는 냄새 처음 맡아 봄" : "납땜의 밤 다녀옴. 저항 색띠 읽기는 내 담당", e => e.burnt ? "Soldering night. First time smelling a burnt LED" : "Back from soldering night. Reading resistor bands is my job", "🔋");
    ON("paperBridge", e => e.friend, e => e.win ? "종이 다리 우승 현장에 있었음. 추 올릴 때 숨 참느라 죽는 줄" : "종이 다리 대회. 다리보다 내 멘탈이 먼저 꺾임", e => e.win ? "Was there for the paper bridge win. Held my breath through every weight" : "Paper bridge contest. My nerves buckled before the bridge did", "🌉");
    ON("eggDrop", e => e.friend, e => e.ok ? "달걀 낙하 대회 구경 감. 초등학생들이 대학생을 헹가래 치는 거 처음 봄" : "달걀 낙하 대회 다녀옴. 결과는 계란말이", e => e.ok ? "Went to the egg drop. First time I've seen kids toss a college student in the air" : "Went to the egg drop. Result: omelet", "🪂");
    ON("jegi", e => e.friend, e => e.win ? "제기 내기 졌다. 다음 주 일요일 아침 다시 붙자" : "제기 내기 이김. 헐랭이는 아직 무리인 듯", e => e.win ? "Lost the jegi bet. Rematch next Sunday morning" : "Won the jegi bet. The free-leg kick is still beyond them", "🎐");
    ON("volleyScore", e => e.friend, e => e.right >= 7 ? "옆에서 배구 기록 구경함. 주심이 우리 기록원 잘한대" : "배구 기록 옆자리. 손가락 신호 내가 다 보냄", e => e.right >= 7 ? "Watched the volleyball scoring from the next seat. The ref says our scorer is good" : "Sat next to the volleyball scorer. I was the one flashing finger signals", "🔢");
    ON("midpoint", e => e.ids, e => e.fair ? "약속 장소 정해 준 사람 덕에 버스 딱 적당히 탐" : "오늘 버스 좀 오래 탔지만 만나서 좋았다", e => e.fair ? "Thanks to whoever picked the spot, the bus ride was just right" : "Long bus ride today, but worth it to hang out", "📌");
    ON("snowShovel", e => e.friend, () => "눈 치우기 봉사. 팔은 후들, 유자차는 꿀맛", () => "Snow-clearing volunteer day. Arms shaking, yuja tea tasted amazing", "🪏");
    ON("sweetPotato", e => e.friend, e => e.profit >= 20000 ? "군고구마 장사 대박. 목 쉬었는데 기분 최고" : "군고구마 장사 해 봄. 호객은 내가 다 했다", e => e.profit >= 20000 ? "Sweet potato stall was a hit. Voice is gone, mood is great" : "Tried running a sweet potato stall. I did all the shouting", "🍠");
    ON("friendPitch", e => e.id, e => e.got * 3 >= e.best * 2 ? "내일 발표 연습 들어 줬다. 포스트잇 맞는 말만 붙어 있음" : "발표 연습 들어 줘서 덜 떨림. 내일 잘 해 볼게", e => e.got * 3 >= e.best * 2 ? "Got my practice talk reviewed. Every sticky note was right" : "Someone sat through my practice talk. Less nervous now", "📊");
    ON("choir", e => e.friend, e => e.concert ? "동네 합창단 공연 끝! 떨렸는데 화음 맞을 때 소름" : "동네 합창단 연습. 옆에서 허밍해 주는 거 은근 재밌다", e => e.concert ? "Choir concert done! Nervous, but chills when the chord locked in" : "Choir rehearsal. Humming hints from the side is weirdly fun", "🎵");
    ON("woodshop", e => e.friend, e => e.perfect ? "목공 공방에서 책꽂이 같은 거 만듦. 한 번에 딱 맞음" : "목공 공방 다녀옴. 줄자 들어 주는 것도 일이더라", e => e.perfect ? "Built furniture at the woodshop. Fit on the first try" : "Woodshop day. Holding the tape measure is real work", "🪚");
    ON("jokgu", e => e.mates?.[0], e => e.win ? "학과 족구 이김. 음료수 얻어먹음" : "학과 족구 짐. 음료수 삼. 다음 주 복수전", e => e.win ? "Won department jokgu. Free drinks" : "Lost department jokgu. Bought the drinks. Rematch next week", "🦶");
    ON("waterStation", e => e.friend, e => "갑천 마라톤 급수대 봉사. 신발 다 젖음", e => "Volunteered at the Gapcheon marathon water table. Shoes soaked", "🥤");
    ON("magicShow", e => e.friend, e => "노은역 광장 마술 공연 바람잡이 함. 아직도 어떻게 한 건지 모름", e => "Played the shill at a magic show at Noeun Station. Still don't know how it works", "🃏");
    ON("droneShot", e => e.friend, e => e.safe ? "갑천에서 드론 바람 봐 줌. 사진 잘 나옴" : "갑천에서 드론 찾느라 풀숲을 한 시간 뒤짐", e => e.safe ? "Spotted wind for a drone at Gapcheon. Great shots" : "Spent an hour in the riverside grass looking for a drone", "🚁");
    ON("briquette", e => e.friend, e => e.ok ? "연탄 300장 올림. 팔이 내 팔이 아님" : "연탄 나눔 다녀옴. 내년엔 더 빨리 올린다", e => e.ok ? "Carried 300 briquettes. My arms are not my arms" : "Briquette delivery done. Faster next year", "🧱");
    ON("prompter", e => e.friend, e => "동네 연극 무사히 끝남. 대사 까먹었는데 막 뒤에서 살려 줌", e => "Community play done. Forgot a line but got saved from the wings", "🎭");
    ON("repairCafe", e => e.friend, e => e.fixed >= 3 ? "동네 수리 카페 다녀옴. 오늘 거의 다 고쳤다" : "동네 수리 카페 다녀옴. 고장은 생각보다 어렵다", e => e.fixed >= 3 ? "Repair café today. We fixed nearly everything" : "Repair café today. Broken stuff is harder than it looks", "🛠️");
    ON("clothSwap", e => e.friend, e => "옷 바꿔 입기 장터 다녀옴. 친구가 골라 준 옷 마음에 쏙", e => "Went to a clothing swap. Love the piece my friend picked", "👕");
    ON("festMC", e => e.friend, e => "장기자랑 무대 올라감. 사회자가 소개를 너무 잘해 줌", e => "Played the talent show. The MC's intro was perfect", "🎤");
    ON("seatSave", e => e.mates, e => "친구가 도서관 자리 맡아 줌. 시험은 몰라도 자리는 A+", e => "A friend saved me a library seat. Not sure about the exam, but the seat gets an A+", "🪑");
    ON("grill", e => e.mates, e => "고기는 남이 구워 주는 게 제일 맛있다", e => "Meat tastes best when someone else grills it", "🥓");
    ON("bikePath", e => e.mate, e => "타슈로 갑천 따라 11km. 엉덩이가 아직 얼얼함", e => "11 km along the Gapcheon on a Tashu. Still sore", "🚲");
    ON("seniorGrad", e => e.who, e => "드디어 졸업. 후배가 꽃 들고 와서 울 뻔", e => "Finally graduated. Nearly cried when my junior showed up with flowers", "💐");
    ON("archery", e => e.mate, e => "활터 가서 국궁 쏨. 145m 진짜 멀다", e => "Tried Korean archery. 145 meters is really far", "🏹");
    ON("gapYear", e => e.stage === "back" ? e.id : null, e => "복학 신청 완료. 다시 학생이다", e => "Re-enrolled. A student again", "🎒");
    ON("stoneTower", e => e.mate, e => e.fell ? "상소동 돌탑 쌓다 와르르. 돌 굴러가는 소리에 둘 다 웃음 터짐" : "상소동 숲에서 돌탑 쌓음. 소원은 비밀", e => e.fell ? "Our stone tower at Sangso came crashing down. We cracked up at the rolling stones" : "Stacked a stone tower in the Sangso forest. The wish is a secret", "🪨");
    ON("foodBooth", e => e.ids?.length ? e.ids : null, e => "축제 학과 부스 알바 완료. 파전 냄새 아직도 남", e => "Done with the festival booth shift. Still smell like pancakes", "🍢");
    ON("jacket", e => e.stage === "arrive" && e.ids?.length ? e.ids : null, e => "과잠 왔다! 총무 덕에 치수 딱 맞음", e => "Department jackets arrived! Perfect fit thanks to our organizer", "🧥");
    ON("drive", e => e.id, e => e.wrong >= 2 ? "친구 차 타고 드라이브. 내가 길 안내 했는데 둘이서 같은 동네 세 바퀴 돎" : "친구가 면허 따고 첫 드라이브! 조수석 DJ는 나", e => e.wrong >= 2 ? "Drive with a friend. I navigated, we circled the same block three times" : "Friend just got their license, first drive! I was the passenger-seat DJ", "🚙");
    ON("myCold", e => e.stage === "visit" && e.ids?.length ? e.ids : null, e => "감기 걸린 친구 병문안. 아픈 사람이 제일 말 많았음", e => "Visited a sick friend. The sick one talked the most", "🥣");
    ON("birding", e => e.mate, e => e.ok ? "아침 물가에서 새 이름 맞히기 함. 쌍안경 하나로 번갈아 봄" : "새 보러 갔는데 우리가 너무 시끄러워서 다 날아감", e => e.ok ? "Guessed bird names by the river this morning. Shared one pair of binoculars" : "Went birdwatching, we were too loud and they all flew off", "🐦");
    ON("candle", e => e.step === "give" ? e.id : null, e => e.score >= 9 ? "친구가 향초를 직접 만들어 줌. 어떻게 내 취향을 이렇게 잘 알지" : "친구한테 손수 만든 향초 받음. 방이 좋은 냄새로 가득", e => e.score >= 9 ? "A friend made me a candle. How do they know my taste this well" : "Got a handmade candle from a friend. My room smells great", "🕯️");
    ON("snowball", e => e.ids?.length ? e.ids.slice(0, 2) : null, e => e.hits >= 6 ? "눈싸움 했는데 친구가 바람까지 계산해서 던짐. 이건 반칙" : "연못에서 눈싸움. 얼굴로 다 받음. 그래도 재밌었다", e => e.hits >= 6 ? "Snowball fight. My friend calculated the wind. That's cheating" : "Snowball fight at the pond. Took most of them to the face. Still fun", "❄️");
    ON("kayak", e => e.mate || null, e => e.hits ? "갑천 카약 2인승 탐. 둘 다 흠뻑 젖음. 범인은 앞자리" : "갑천 카약 2인승 탐. 바위 하나도 안 박음. 호흡 최고", e => e.hits ? "Tandem kayak on the Gapcheon. Both soaked. Blame the front seat" : "Tandem kayak on the Gapcheon. Not one rock. Perfect sync", "🛶");
    ON("hoops", e => e.mates?.length ? e.mates : null, e => e.win ? "저녁에 3대3 농구 이김. 우리 팀 호흡 미쳤음" : "3대3 농구 졌음. 손바닥 얼얼. 내일 복수", e => e.win ? "Won 3-on-3 tonight. Our team chemistry is unreal" : "Lost at 3-on-3. Palms stinging. Revenge tomorrow", "🏀");
    ON("baekiljang", e => { const fs = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id)).sort((a, b) => (K.bonds?.score?.(b.id) || 0) - (K.bonds?.score?.(a.id) || 0)); return fs[0]?.id || null; }, e => e.prize === 3 ? "내 친구 백일장 장원 먹음. 시인이랑 밥 먹는 사이" : "친구가 쓴 시 수목원 게시판에 붙은 거 보고 옴. 괜히 뿌듯", e => e.prize === 3 ? "My friend won the grand prize at the writing contest. I eat lunch with a poet" : "Saw my friend's poem on the arboretum board. Weirdly proud", "✍️");
    ON("gyeryong", e => e.mate || null, e => e.back ? "계룡산 단풍 능선 다녀옴. 종아리 내일 아플 예정" : "계룡산 다녀옴. 마지막은 손전등 산행. 그래도 단풍은 최고", e => e.back ? "Did the Gyeryongsan foliage ridge. Calves will hurt tomorrow" : "Gyeryongsan trip. Ended by flashlight. Colors were worth it", "🍁");
    ON("hotpackGive", e => e.id || null, () => "오늘 한파였는데 친구가 핫팩 쥐여 줌. 천사 실존", () => "Bitter cold today and a friend pressed a hand warmer into my hand. Angels exist", "🔥");
    // 평범한 하루 글: 게임 시각 세 시간마다 한 번 굴려 하루 한두 개
    let lastSlot = -1;
    K.onFrame?.(() => {
      const slot = Math.floor((d() * 24 + h()) / 3); if (slot === lastSlot) return; lastSlot = slot;
      const ids = met(); if (!ids.length || mix("amb" + slot) % 4) return;
      const hh = h(), pool = AMB.filter(a => (hh >= a[0] && hh < a[1]) || (hh + 24 >= a[0] && hh + 24 < a[1])); if (!pool.length) return;
      const a = pool[mix("amp" + slot) % pool.length], id = ids[mix("ami" + slot) % ids.length];
      post(id, a[3], a[4], a[2]);
    });
    // 글은 번호(k)로 찾는다. 창이 열린 동안 새 글이 위에 붙어도 엉뚱한 글을 누르지 않게
    const byK = k => S.posts.find(p => p.k === k);
    function like(k) {
      const p = byK(k); if (!p || p.liked) return null;
      p.liked = true; if (S.likeDay !== d()) { S.likeDay = d(); S.likes = 0; }
      const counts = S.likes < LIKES; if (counts) { S.likes++; K.bonds?.add?.(p.id, 1, "feed"); }
      save(); K.emit("feedLike", { id: p.id }); return { counts };
    }
    function comment(pk, k) {
      const p = byK(pk); if (!p || p.c || !CMT[k]) return null;
      p.c = k; const first = S.cmt[p.id] !== d(); if (first) { S.cmt[p.id] = d(); K.bonds?.add?.(p.id, 2, "feed"); }
      save(); K.emit("feedComment", { id: p.id, k }); return { first };
    }
    let dialog = null;
    const ago = p => { const m = (d() - p.day) * 24 + (Math.floor(h()) - p.h); return m < 1 ? L("방금", "just now") : m < 24 ? L(`${m}시간 전`, `${m}h ago`) : L(`${Math.floor(m / 24)}일 전`, `${Math.floor(m / 24)}d ago`); };
    function open() {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "friendfeed"; document.body.append(dialog); }
      S.unseen = 0; save();
      const parts = [el("h2", null, L("📸 친구 스토리", "📸 Friend stories")), el("p", "sub", L(`❤️는 하루 ${LIKES}번까지 우정 +1, 댓글(👏 멋지다, 😂 공감, 🙋 나도 불러)은 친구마다 하루 한 번 +2`, `❤️ gives +1 friendship up to ${LIKES} times a day. Comments (👏 awesome, 😂 relatable, 🙋 invite me) give +2 once per friend a day`))];
      if (!S.posts.length) parts.push(el("p", null, L("아직 올라온 글이 없어요. 친구를 만나고 같이 놀아 봐요.", "No posts yet. Meet people and hang out.")));
      S.posts.forEach((p, i) => {
        const box = el("div", "fact"); box.dataset.post = i;
        box.append(el("div", "sub", `${emo(p.id)} ${nm(p.id)}, ${ago(p)}`), el("div", null, `${p.ic} ${L(p.t[0], p.t[1])}`));
        const row = el("div"); row.style.cssText = "display:flex;flex-wrap:wrap;gap:4px;margin-top:4px";
        const lk = btn(p.liked ? "❤️" : "🤍", () => { if (like(p.k)) open(); }); lk.dataset.like = p.k; row.append(lk);
        if (p.c) row.append(el("span", "sub", `${CMT[p.c][0]} ${L(CMT[p.c][1][0], CMT[p.c][1][1])}`));
        else for (const [k, c] of Object.entries(CMT)) { const b = btn(c[0], () => { if (comment(p.k, k)) open(); }); b.title = b.ariaLabel = L(c[1][0], c[1][1]); b.dataset.c = p.k + ":" + k; row.append(b); }
        box.append(row); parts.push(box);
      });
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    K.friendFeed = { open, post, like, comment, list: () => S.posts.slice(), get state() { return S; } };
  });
})();
