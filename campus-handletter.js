/* campus-handletter.js: ✉️ 손편지. 휴대폰 앱에서 친한 사이 이상 친구에게 손편지를 쓴다. 같은 친구에게는 스무 날에 한 번.
   - 편지에 넣을 추억은 그 친구와 실제로 함께한 일(우정이 오른 까닭)에서 고른다(셋까지). 아는 까닭만 문장이 있다.
   - 끝맺음 셋(고마워, 응원해, 다음에 또 보자) 가운데 하나. 친구마다 좋아하는 끝맺음이 있다(id로 정함).
   - 이틀 뒤 답장이 온다: 추억마다 +2, 끝맺음이 맞으면 +2 더. 친구 스토리에도 편지 받았다는 글.
   이벤트 letterSent {id, mems, tone}, letterReply {id, n, liked}
   API: KRPG.handLetter = {open(id), write(id, mems, tone), memories(id), state}  저장 "kaist.handletter.v1"  끄기 ?handletter=0, 시험 ?letterfast=1(답장 바로) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]handletter=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.handletter.v1", FAST = /[?&]letterfast=1\b/.test(location.search), AGAIN = 20;
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  // 까닭(bonds.add why) → 편지 한 줄(내 말투)
  const MEM = {
    camping: ["🏕️", ["모닥불 앞에서 했던 이야기, 아직 생각나.", "I still think about what we talked about by the campfire."]],
    bowling: ["🎳", ["볼링장에서 네 공 휘는 거 보고 진짜 놀랐어.", "I was honestly amazed watching your ball curve at the bowling alley."]],
    boknal: ["🍗", ["복날 삼계탕 줄 서면서 땀 흘린 거 웃겼다.", "Sweating in the samgyetang line on boknal was hilarious."]],
    karaoke: ["🎤", ["노래방에서 네 18번 듣고 반했어.", "I fell for your signature song at karaoke."]],
    movie: ["🎬", ["영화 끝나고 수다 떤 게 영화보다 재밌었어.", "Chatting after the movie was better than the movie."]],
    taste: ["🍲", ["같이 대전 맛집 다닌 거, 내 위장이 기억해.", "My stomach remembers all those Daejeon eateries we tried."]],
    hike: ["⛰️", ["보문산 정상에서 먹은 김밥 맛 못 잊어.", "I can't forget the gimbap at the top of Bomunsan."]],
    friendpet: ["🐈", ["고양이 고르러 같이 간 날, 나도 설렜어.", "The day we picked out your cat, I was excited too."]],
    suneung: ["📣", ["새벽에 수능 응원 같이 간 거, 추웠는데 뿌듯했다.", "Cheering at dawn on exam day was cold but so worth it."]],
    weekendvote: ["🗳️", ["단톡방 투표로 정한 주말, 진짜 재밌었어.", "That weekend we picked in the group poll was so fun."]],
    busfriend: ["🚌", ["버스에서 우연히 만나서 같이 걸은 거 좋았어.", "Running into you on the bus and walking together was nice."]],
    missyou: ["🍚", ["한동안 못 보다가 밥 먹은 날, 할 말이 끝이 없었지.", "When we finally ate together after so long, we never ran out of things to say."]],
    heritage: ["🏛️", ["원도심 옛 건물 같이 걸어 다닌 거 기억나?", "Remember walking around the old downtown buildings together?"]],
    gift: ["🎁", ["내 선물 좋아해 줘서 고마웠어.", "Thanks for liking my gift."]],
    invite: ["📨", ["먼저 놀자고 연락해 줘서 늘 고마워.", "Thanks for always being the one to reach out first."]],
    diary: ["📔", ["교환일기에 네가 쓴 글, 몇 번이나 다시 읽었어.", "I reread what you wrote in our exchange diary so many times."]],
    pottery: ["🏺", ["공방에서 만든 컵, 아직 매일 써.", "I still use the cup we made at the studio every day."]],
    umbrellawalk: ["☂️", ["비 오던 날 데리러 와 줘서 고마워. 네 어깨만 젖어 있던 거 다 봤어.", "Thanks for coming to get me in the rain. I saw only your shoulder was wet."]],
    lostshift: ["🧺", ["창구에 둘이 앉아 있던 날, 나도 어디 속하는 사람이 된 것 같았어.", "The day we sat at the counter together, I felt like I belonged somewhere too."]],
    goosetalk: ["🪿", ["거위들이 너를 부르는 말, 이제 너도 알지? 꽉꽉 꾹.", "Now you know what the geese call you, right? Honk-honk hoonk."]],
    returnslip: ["📮", ["영수증 하나로 새벽의 공대생을 알아본 너, 나보다 사서 같았어.", "You spotted the dawn engineer from one receipt. You were more of a librarian than me."]],
    talkrun: ["👟", ["천천히 뛰자고 해 준 그 새벽 덕에 하고 싶던 말을 다 했어.", "Thanks to that dawn when you chose to run slow, I got to say everything I wanted."]],
    menuprophecy: ["🔮", ["'오늘은 맞았네'를 처음으로 내가 들었던 날, 잊지 않을게.", "The first day I was the one hearing 'Got it right today,' I won't forget it."]],
    sleepplan: ["🌙", ["밤샘 비약 대신 수면 비약을 만들게 해 준 사람, 너야.", "You're the one who got me brewing sleep elixirs instead of all-nighter potions."]],
    hometowndish: ["🍜", ["엄마가 영상 통화로 그 국수 보더니 너한테 고맙다고 전해 달래.", "My mom saw those noodles on a video call and asked me to thank you."]],
    softghost: ["👻", ["요즘 동아리 애들이 안 무서운 괴담만 써 달래. 너 때문이야. 고마워.", "These days the club only wants not-scary stories. Your fault. Thank you."]],
    swimbreath: ["🏊", ["물속에서 \"숨!\" 하던 네 목소리가 물방울로 올라왔어. 그게 제일 좋았어.", "Your \"Breathe!\" came up as bubbles underwater. That was my favorite part."]],
    notimetable: ["🚌", ["그날 놓친 버스 세 대, 하나도 안 아까웠어.", "The three buses we missed that day, I didn\'t mind a single one."]],
    favroute: ["🚩", ["오리연못에 노을 두 개 뜨는 날이면 네 생각 나. 그날 같이 봤잖아.", "On days with two sunsets on the pond, I think of you. We saw it together."]],
    catcensus: ["📜", ["장화가 요즘 네 이름 부르면 돌아봐. 진짜야.", "Boots turns around when I say your name these days. Really."]],
    safetywalk: ["🥽", ["점검 돌 때마다 서명란 옆자리가 비어 보여. 또 와.", "Every inspection, the space next to my signature looks empty. Come again."]],
    paperplane: ["✈️", ["풍동 소리 들릴 때마다 네가 \"코가 무겁대!\" 하고 웃던 게 생각나.", "Whenever the tunnel roars, I remember you laughing, \"It says the nose is too heavy!\""]],
    nightround: ["🔑", ["순찰 돌 때마다 네 방 앞에서 잠깐 서. 조용하고 따뜻한 건 그대로야.", "On every round I pause outside your door. Still quiet, still warm."]],
    stockday: ["📋", ["내 이상한 목록을 끝까지 읽어 준 사람은 네가 처음이야.", "You're the first person who read my strange list all the way through."]],
    bughunt: ["🐞", ["그날 네가 짚은 줄, 아직도 주석으로 고맙다고 적어 놨어.", "The lines you pointed at that night still have a thank-you comment next to them."]],
    cuesheet: ["🎭", ["네가 \"암전!\" 부르던 목소리, 아직도 조명실에서 들리는 것 같아.", "Your voice calling \"Blackout!\" still seems to echo in the booth."]],
    firstpage: ["✏️", ["지우개 없이 그려 준 내 얼굴, 내가 그린 어떤 그림보다 오래 들여다봐.", "The face you drew of me with no eraser: I look at it longer than anything I've drawn."]],
    shelfphoto: ["🖼️", ["손님이 오면 굿즈보다 네 사진부터 자랑해. 다들 그게 제일 희귀하대.", "When guests come I show off your photo before the merch. Everyone says it's the rarest."]],
    festposter: ["🎪", ["축제 끝나고 포스터 다 뗄 때, 네 이름 있는 한 장만 몰래 챙겼어.", "When we took down all the posters, I secretly kept the one with your name."]],
    tacoffee: ["🎫", ["\"첫 문장은 맨 나중에\" 그 말 덕에 논문 끝냈어. 커피는 평생 내가 살게.", "\"First sentence last\" got my thesis done. Coffee's on me for life."]],
    pivot18: ["💡", ["발표회 날 심사위원 질문을 네가 다 받아 줬지. 그 명함, 아직 지갑에 있어.", "On pitch day you took every judge question. That card is still in my wallet."]],
    bigfish: ["🐟", ["갑천 둑에서 네가 \"지금 채요!\" 하던 목소리, 아직 귀에 남아 있어.", "Your \"Strike now!\" on the Gapcheon bank still rings in my ears."]],
    blend: ["☕", ["네가 고른 맛으로 섞은 원두, 우리 카페 메뉴에도 몰래 올렸어.", "I secretly put the blend you picked on our cafe menu too."]],
    thirdstep: ["🎸", ["그날 계단에서 들은 노래, 아직도 혼자 흥얼거려.", "I still hum the song we heard on the steps that night."]],
    haramtour: ["🐣", ["안내하다 막혔을 때 손가락으로 길 알려 준 거, 다 봤어요. 고마워요.", "When I froze on the tour and you pointed the way, I saw it. Thank you."]],
    filmroll: ["🎞️", ["인화한 사진 중에 네가 웃다가 눈 감은 거, 그게 제일 잘 나왔어.", "Of all the prints, the one where you laughed with your eyes shut came out best."]],
    satpass: ["🛰️", ["패스 시각 알려 주면 꼭 나가서 봐 주는 사람, 너 하나야.", "You're the only one who actually goes out to look when I tell you the pass time."]],
    meteor: ["☄️", ["별똥별 지나갈 때마다 네가 \"봤어?\" 하고 물어보던 거, 그게 더 기억나.", "What I remember most is you asking \"did you see it?\" every time one flew by."]],
    bucket: ["🎓", ["보문산 아침 공기, 다리 위 야경, 칼국수 국물. 졸업 선물로 받은 대전이야.", "Bomunsan morning air, the bridge at night, that broth. Daejeon was my graduation present."]],
    bikefix: ["🔧", ["네가 고쳐 준 자전거, 브레이크가 아직도 쫀쫀해.", "The bike you fixed still has the snappiest brakes."]],
    matchfriends: ["🔗", ["네가 소개해 준 그 친구랑 이제 자주 봐. 네 이야기 엄청 해. 좋은 이야기만.", "I see that friend you introduced all the time now. We talk about you a lot. Only good things."]],
    stationquiz: ["🚇", ["요즘 지하철 탈 때마다 다음 역 먼저 말해 보는 버릇이 생겼어. 네 탓이야.", "Now every time I ride the subway I guess the next stop out loud. Your fault."]],
    rootpark: ["🌳", ["뿌리공원에서 서로 비석 찾아 준 날, 집에 가서 엄마한테 우리 성씨 이야기 물어봤어. 생각보다 길더라.", "After we found each other's stones at Ppuri Park, I asked my mom about our family name. Longer story than I expected."]],
    misread: ["🫶", ["그때 서운하다고 말도 안 하고 삐져 있었는데, 네가 먼저 알아봐 줘서 사실 좀 감동이었어.", "Back then I sulked without saying anything, and you noticed first. Honestly, it moved me."]],
    interview: ["📰", ["학보 인터뷰에서 내 이름 말해 준 거, 아직 그 기사 저장해 놨어.", "You said my name in that newspaper interview. I still have the article saved."]],
    podcast: ["🎙️", ["녹음 버튼 누르기 전에 둘 다 목 가다듬던 거 생각나? 그 소리까지 다 녹음된 거 아직도 웃겨.", "Remember us both clearing our throats before hitting record? It all got recorded. Still funny."]],
    plant: ["🌱", ["네가 준 꺾꽂이, 이제 뿌리가 손가락만큼 났어. 우리 방에서 제일 잘 크는 게 그거야.", "The cutting you gave me has roots as long as a finger now. It's the best-growing thing in my room."]],
    summer: ["🍉", ["열대야에 옥상에서 수박 씨 뱉던 밤, 여름 하면 그게 제일 먼저 떠올라.", "That tropical night spitting watermelon seeds on the roof. It's the first thing I think of when I think of summer."]],
    peaks: ["🏔️", ["리본 색 헷갈려서 같이 20분 헤맨 산길, 그것도 좋았어.", "That trail where we mixed up the ribbon colors and wandered for twenty minutes. Even that was good."]],
    typhoon: ["🌀", ["태풍 밤 손전등 넷으로 천장에 별 만들던 거, 그게 제일 예뻤어.", "Four flashlights making stars on the ceiling that typhoon night. Prettiest thing."]],
    profilepic: ["📸", ["네가 찍어 준 프로필 사진, 아직도 그대로야. 바꿀 생각 없어.", "The profile pic you took is still up. Not changing it."]],
    roomhunt: ["🏠", ["방 보러 다니던 주말, 네가 벽 두드리던 거 생각나면 웃겨.", "That weekend of room hunting. Picturing you knocking on walls still makes me laugh."]],
    dano: ["🪭", ["단옷날 준 부채, 여름 내내 들고 다녔어.", "The Dano fan you gave me went everywhere with me all summer."]],
    blocktray: ["🟨", ["꼬마가 우리 정리함 보고 무지개라고 한 거, 그 말 아직도 기억나.", "A little one called our tray a rainbow. I still remember that."]],
    mousemaze: ["🐭", ["터널 끝에서 생쥐가 고개 내밀 때 둘이 동시에 숨 참은 거, 아직도 웃겨.", "We both held our breath when a mouse poked its head out of the tunnel. Still makes me laugh."]],
    parkdeck: ["🏞️", ["평상 다 놓고 어르신들 옆에 끼어 앉아 귤 얻어먹은 거, 그게 제일 좋았어.", "Squeezing in beside the elders on the platform we just laid and getting handed tangerines. Best part."]],
    scootercourse: ["🛴", ["분필 들고 쭈그려 앉아 코스 그리다 둘 다 무릎 하얘진 거, 아이들이 더 웃었지.", "Crouching with chalk until both our knees went white. The kids laughed harder than we did."]],
    gardenrope: ["🏵️", ["로프 끝 잡고 둘이 화단 한 바퀴 돌던 거, 꽃 피면 그 앞에서 사진 찍자.", "Walking the rope around the beds together. Let's take a photo there once the flowers bloom."]],
    playmat: ["🛝", ["매트 다 깔고 둘이 미끄럼틀 한 번씩 탄 거, 어른 둘이 제일 신났지.", "Taking a turn on the slide after the mats were down. The two grown-ups had the most fun."]],
    spintile: ["☯️", ["도안 거꾸로 들고 둘이 맞다 아니다 하던 거, 그 타일 깔리면 같이 밟으러 가자.", "Holding the design upside down and arguing whether it matched. Let's go walk on it once the tiles are laid."]],
    fleamat: ["🪆", ["자리 다 잡고 둘이 천 원짜리 인형 하나씩 산 거, 책상에 아직 있어.", "The thousand-won dolls we each bought after setting up. Mine's still on my desk."]],
    soilcreek: ["🏜️", ["원심기 돌 때 둘이 숨죽이고 보던 거, 그 웅웅 소리가 아직 들려.", "Holding our breath while the centrifuge spun. I can still hear that hum."]],
    lilyripple: ["🐸", ["연못가에서 개구리 소리 들으며 번호 달던 거, 여름에 꽃 피면 꼭 같이 가자.", "Tagging pots to the sound of frogs by the pond. We have to go back when they bloom."]],
    gutterslant: ["🌧️", ["호스 물 맞고 둘이 옥상에서 웃던 거, 다음엔 진짜 비 올 때 보러 가자.", "Getting splashed by the hose on that roof. Let's go watch it in real rain sometime."]],
    magnetbox: ["🔴", ["아이가 우리한테 자석 블록 선물로 준 거, 아직 필통에 붙어 있어.", "That magnet block a kid gave us is still stuck to my pencil case."]],
    sortnet: ["⏬", ["칩 하나 줄일 때마다 둘이 하이파이브한 거, 손바닥 아직 얼얼해.", "High-fiving every time we cut a chip. My palm still stings."]],
    truckglow: ["🌯", ["트럭 다 세우고 둘이 등불 밑에서 사 먹은 거, 그게 제일 맛있었어.", "Eating under the lanterns after we parked every truck. Best snack I've had."]],
    bitmend: ["📠", ["모뎀 등 보면서 둘이 이진수 세던 거, 이제 신호등만 봐도 그 생각 나.", "Counting binary off the modem lamps together. Now every traffic light reminds me."]],
    fieldditch: ["🥒", ["장화에 진흙 잔뜩 묻히고 둘이 물길 판 거, 여름에 오이 따러 또 가자.", "Digging ditches with you in muddy boots. Let's go back in summer to pick cucumbers."]],
    gearbox: ["🏎️", ["시운전 때 둘이 귀 막고 기다린 거, 그 소리 아직도 생생해.", "We covered our ears waiting for the test run. I can still hear that sound."]],
    bloomplot: ["🪻", ["흙 묻은 장갑 끼고 둘이 사진 찍은 거, 봄 되면 꽃 핀 거 보러 가자.", "That photo of us in muddy gloves. Let's go see the flowers in spring."]],
    roomroster: ["🏡", ["경비 아저씨가 준 귤, 명단 맞히면서 둘이 다 까먹었잖아.", "We ate every tangerine the guard gave us while solving that roster."]],
    stickmath: ["➕", ["꼬마가 우리보다 먼저 막대 셈 푼 거, 그 표정 잊을 수가 없어.", "That kid solving the stick sum before us. I'll never forget the look on their face."]],
    feedcart: ["🐁", ["수레 바퀴 삐걱대서 둘이 살금살금 민 거, 생쥐들이 다 쳐다봤지.", "That squeaky cart wheel had us tiptoeing, and every mouse stared at us."]],
    mobilehang: ["🐋", ["모빌 보고 웃던 아기 얼굴, 너도 기억하지? 나 그날 하루 종일 기분 좋았어.", "Remember the baby laughing at the mobile? I was happy all day after that."]],
    truthcard: ["😇", ["네가 거짓 카드 뽑았을 때 표정, 진행하면서 웃음 참느라 혼났어.", "Your face when you drew a lie card. I could barely keep a straight face hosting."]],
    puckslide: ["🏒", ["빙상장에서 둘이 미끄러져 넘어진 거, 애들이 더 크게 웃었지.", "When we both slipped on the rink, the kids laughed even harder."]],
    dominobox: ["🎴", ["상자 다 맞추고 그 도미노로 한 판 한 거, 네가 졌지만 재밌었어.", "After we sorted the box we played a round with those dominoes. You lost, but it was fun."]],
    wafflebite: ["🧇", ["매운 칸 먹고 둘이 물 한 통 다 비운 거, 아직도 웃겨.", "We both downed a whole bottle of water after that spicy square. Still makes me laugh."]],
    untangle: ["🕸️", ["케이블 다 풀리고 초록불 켜질 때, 둘이 하이파이브한 거 기억나.", "Remember the high five when the cables came loose and the lights went green?"]],
    spinshelf: ["🍑", ["시장 아주머니가 쥐여 준 복숭아, 둘이 나눠 먹은 거 기억나?", "Remember splitting that peach the market lady gave us?"]],
    ringlock: ["➰", ["사물함 열리자마자 둘이 소리 지른 거, 복도 다 울렸지.", "We both yelled when that locker popped open. The whole hall echoed."]],
    mealrun: ["⏲️", ["보온 가방 메고 골목 뛰어다닌 거, 다리는 아팠어도 뿌듯했어.", "Running the street with those insulated bags hurt my legs but felt so good."]],
    potbot: ["🌼", ["로봇이 삑 하고 멈출 때마다 둘이 같이 한숨 쉰 거, 웃겼어.", "Us both sighing every time the robot beeped and stopped was hilarious."]],
    tteokends: ["🥮", ["경로당 할머니가 너한테만 떡 하나 더 쥐여 주신 거, 다 봤다.", "I saw Grandma slip you an extra rice cake."]],
    heavyswap: ["💪", ["상자 옮기다 둘이 동시에 \"아이고\" 한 거, 생각만 해도 웃겨.", "Us both groaning at the same time while moving boxes still cracks me up."]],
    snowlink: ["🛣️", ["눈 쌓인 골목에서 같이 쪽문 찾아 헤맨 거, 은근 모험 같았어.", "Hunting for side gates with you in the snowy alleys felt like a little adventure."]],
    sampletray: ["🥼", ["실험실 가운 빌려 입고 둘이 연구원 흉내 낸 거, 사진 아직 있어.", "I still have the photo of us playing researcher in borrowed lab coats."]],
    bookstack: ["📙", ["수레 정리하다가 둘이 같은 그림책 집어 들고 웃었던 거, 기억나.", "Remember us both grabbing the same picture book off the cart and laughing?"]],
    piecut: ["🥧", ["파이 나누고 남은 한 조각 몰래 반씩 먹은 거, 우리만 아는 거야.", "Splitting that last secret slice of pie with you stays between us."]],
    darkexit: ["🪫", ["캄캄한 복도에서 네가 손전등 비춰 주던 거, 든든했어.", "You holding the flashlight in that pitch-dark hall made me feel safe."]],
    dormleague: ["🥅", ["자치회실에서 일정표 붙이고 같이 복도 풋살 구경한 거, 재밌었어.", "Pinning up the league schedule and watching hallway futsal with you was fun."]],
    lightstrand: ["🎇", ["호수에 비친 전구 보면서 한참 말없이 서 있던 거, 좋았어.", "Standing quietly by the lake watching our lights was really nice."]],
    carpettile: ["🟧", ["새 카펫 위에서 둘이 대자로 누워 쉬었던 거, 또 하고 싶다.", "I want to sprawl out on that new carpet with you again."]],
    shuntyard: ["🚃", ["조차장에서 기적 소리 듣고 애들보다 우리가 더 신났던 거, 잊지 마.", "Don't forget how we got more excited than the kids at the rail yard horn."]],
    eqbalance: ["⚛️", ["실험실에서 산소 원자 세다가 둘 다 머리 싸맸던 거, 그립다.", "I miss us clutching our heads counting oxygen atoms in the lab."]],
    debatesplit: ["🆚", ["토론 대회 끝나고 학생들보다 우리가 더 열띠게 떠들었던 거 기억나?", "Remember how we argued more than the students after the debate?"]],
    stagecheck: ["🔊", ["노천극장에서 핫팩 나눠 쥐고 첫 곡 듣던 거, 오래 기억할 거야.", "I'll remember sharing hand warmers at the outdoor theater when the first song started."]],
    wintercamp: ["🏫", ["센터 아이들이 우리 이름 불러 주던 거, 그게 올겨울 제일 좋았어.", "The kids at the center calling our names was the best part of this winter."]],
    wirebond: ["〰️", ["방진복 입고 서로 못 알아봐서 웃었던 거, 아직도 생각나.", "I still laugh about not recognizing each other in clean suits."]],
    fairbooths: ["🛖", ["중앙시장 장터에서 같이 붕어빵 나눠 먹은 거, 올겨울 제일 따뜻한 기억이야.", "Sharing fish-shaped buns at the market fair is my warmest memory this winter."]],
    deadlock: ["⛓️", ["실습실 터미널이 다시 돌아가던 순간, 너랑 같이 소리 질렀던 거 기억나.", "I remember us both cheering when the lab terminals came back to life."]],
    thermoroom: ["🌡️", ["경로당 어르신들이 준 귤, 아직도 그 맛이 생각나.", "I still remember the taste of those tangerines from the seniors."]],
    raillight: ["🎑", ["전시장 불 켜지던 순간, 네 얼굴도 같이 환해졌던 거 기억해.", "When the exhibit lights came on, your face lit up too. I remember."]],
    firelane: ["🚒", ["보문산에서 소방 헬멧 쓴 네 모습, 사진 아직 갖고 있어.", "I still have that photo of you in a fire helmet on Bomunsan."]],
    jointstage: ["🫂", ["합동 무대 명단 짜다가 우리 둘도 같이 무대에 서 볼까 했던 말, 아직 유효해.", "That idea of the two of us sharing a stage while we built the roster still stands."]],
    trailsplit: ["🚮", ["관평천에서 집게 들고 나란히 걷던 아침, 물소리 좋았지.", "That morning walking the stream with grabbers side by side, the water sounded lovely."]],
    lockerspot: ["📫", ["보관함 자리 정하던 밤, 네가 끝방 걸음 수 세러 복도를 몇 번이나 왕복했는지 몰라.", "That night picking locker spots, you paced the hall counting steps to the end rooms over and over."]],
    seatledger: ["🎦", ["소극장 장부 되살리고 받은 초대권, 같이 본 그 연극 아직도 생각나.", "I still think about the play we saw on that ledger ticket."]],
    kmapcover: ["🟪", ["브레드보드 LED가 처음 켜졌을 때 네가 박수 친 거, 실습실 사람들 다 봤어.", "Everyone in the lab saw you clap when the breadboard LED first lit up."]],
    plotsplit: ["🫛", ["텃밭에서 받은 상추로 같이 쌈 싸 먹은 거, 올해 제일 맛있는 저녁이었어.", "The lettuce wraps from that garden were the best dinner of my year."]],
    readmerge: ["🔗", ["ACGT만 한 시간 보다가 둘이 눈 비비던 거, 그래도 재밌었어.", "Staring at ACGT for an hour until we both rubbed our eyes was still fun."]],
    cartsplit: ["🛞", ["장터에서 손수레 밀던 날, 할머니가 너한테만 사탕 두 개 주신 거 봤어.", "That day pushing carts at the market, I saw a grandma slip you two candies."]],
    markerpanel: ["🧷", ["실습실에서 균주 A랑 B가 끝까지 안 갈려서 둘이 같이 머리 싸맸던 거 기억나?", "Remember strains A and B refusing to split, and us both holding our heads?"]],
    ineqgrid: ["🔺", ["과학관에서 아이들이 너를 선생님이라고 부르던 거, 나 아직도 웃겨.", "The kids at the science museum calling you teacher still makes me laugh."]],
    shipplan: ["🚛", ["실습실에서 운송비 표 붙잡고 있던 날, 네가 답 찾고 소리 지른 거 아직도 웃겨.", "That day stuck on the shipping table, you shouting when you found the answer still makes me laugh."]],
    passplan: ["🎫", ["노은역에서 학생들 표 골라 주던 날, 계산기 두드리는 네 손이 제일 빨랐어.", "That day at Noeun Station picking passes, your fingers on the calculator were the fastest."]],
    numbershade: ["⬛", ["기초과학동에서 엽서 퍼즐 풀던 날, 네가 동그라미 치는 속도에 감탄했어.", "That day solving postcard puzzles, I was amazed how fast you circled cells."]],
    stallmap: ["⛱️", ["유성 장터에서 젖은 지도 들여다보던 날, 너 연필 끝 씹는 버릇 처음 알았어.", "That day squinting at the soggy map in Yuseong, I learned you chew your pencil."]],
    labmove: ["🧲", ["유레카관에서 같이 장비 자리 정하던 날, 냉동고 밀다가 둘 다 웃음 터진 거 기억나.", "That day placing lab gear at Eureka Hall, we both cracked up pushing the freezer."]],
    expovan: ["🚐", ["엑스포에서 같이 배차표 짜던 날, 승합차 다 떠나고 둘이 하이파이브한 거 기억나.", "That day planning shuttles at the Expo, I remember our high five after every van left."]],
    dumplingrun: ["🥟", ["기숙사 층마다 만두 들고 뛰던 밤, 마지막에 식은 만두 나눠 먹은 게 제일 맛있었어.", "That night running dumplings up every dorm floor, the cold ones we shared at the end tasted best."]],
    blocktown: ["🏗️", ["도서관에서 아이들이랑 블록 도시 세우던 날, 네가 제일 진지했던 거 알아?", "That day rebuilding the block town with the kids, did you know you were the most serious one there?"]],
    droptest: ["🔩", ["시험실에서 시편 깨질 때마다 같이 움찔하던 거, 나만 그런 줄 알았어.", "Flinching together every time a specimen cracked in the lab. I thought it was just me."]],
    gardenhose: ["🚿", ["텃밭에서 같이 호스 깔던 날, 물 튼 순간 네가 제일 크게 웃었어.", "That day laying hose in the garden, you laughed loudest when the water came on."]],
    gpupack: ["🖥️", ["서버실에서 같이 작업 싣던 날, 2GB 하나 남았다고 같이 한숨 쉰 게 웃겨.", "That day loading jobs in the server room, sighing together over one leftover 2 GB job still makes me laugh."]],
    pegjump: ["🔘", ["경로당에서 같이 바둑알 넘기던 날, 할아버지보다 네가 더 신나 보였어.", "That day jumping pegs at the seniors' center, you looked even more excited than Grandpa."]],
    rnafold: ["🎗️", ["엇갈리지 않게 짝 짓던 그 가닥처럼, 우리도 잘 맞물려 있는 것 같아.", "Like that strand we paired without crossings, I think we fit together well."]],
    sandbag: ["🛡️", ["갑천에서 같이 모래주머니 나르던 날, 흙투성이 네 얼굴이 제일 든든했어.", "That day hauling sandbags at Gapcheon, your mud-covered face was the most reassuring thing."]],
    taassign: ["🗃️", ["배정표 짜던 날, 너는 늘 남이 덜 힘든 쪽을 먼저 보더라.", "Doing that TA sheet, you always looked first at who'd have it hardest."]],
    carevisit: ["🫓", ["어르신 댁 돌던 날, 너한테 귤 나눠 주던 할머니 웃음이 아직 생각나.", "I still remember the grandmother smiling as she shared tangerines with you."]],
    dicing: ["💠", ["클린룸 앞에서 같이 칩 자르던 날, 자투리 하나 없이 딱 맞았던 것처럼 우리도 잘 맞아.", "Like those chips we cut without a single scrap, we just fit."]],
    guardpost: ["🧑‍✈️", ["골목 지도 같이 보던 밤, 너랑 있으면 어디든 안심이 돼.", "That night over the alley map, I realized anywhere feels safe with you."]],
    bindery: ["📚", ["교양분관에서 같이 묶은 합본, 꺼낼 때마다 그날 풀 냄새가 나.", "Every time I pull out the volumes we bound, I smell that day's glue."]],
    muralwalk: ["🖼️", ["벽화 골목에서 같이 찍은 사진, 아직 배경화면이야.", "The photo we took in the mural alley is still my wallpaper."]],
    downlink: ["🛰️", ["지상국에서 같이 숫자 채우던 날, 위성보다 네가 더 반짝였어.", "That day filling digits at the ground station, you outshone the satellite."]],
    choirphoto: ["🎶", ["합창단 애들 줄 세우던 날, 네가 제일 신나 보였어.", "The day we lined up the choir kids, you looked the happiest of all."]],
    seqalign: ["🧬", ["어긋난 줄 사이에 빈칸 하나 넣으면 다 맞는다던 너, 사람 사이도 그렇더라.", "You said one gap lines everything up. Turns out that works for people too."]],
    stamproute: ["👣", ["축제 날 아이들이 우리가 짠 길대로 도장 찍는 거 보고 뿌듯했어.", "Watching kids stamp their way along the route we planned made me proud."]],
    proctorseat: ["👁️", ["학사팀에서 감독 자리 정하던 저녁, \"작은 구역부터!\" 하던 네 목소리가 아직 들려.", "That evening placing proctors, I can still hear you saying \"Small sections first!\""]],
    buscharge: ["🚎", ["새벽 차고지에서 같이 김밥 먹으며 충전표 짜던 거, 졸린데도 재밌었어.", "Eating gimbap at the dawn depot while planning charging. Sleepy, but fun."]],
    dueboard: ["📥", ["창업관에서 선배 일정표 같이 짜던 금요일, 너 진짜 사장님 같았어.", "That Friday planning a senior's schedule, you looked like a real CEO."]],
    stepbridge: ["🌉", ["습지에서 같이 놓은 데크, 지나갈 때마다 우리 생각 나.", "Every time I cross the decks we laid in that wetland, I think of us."]],
    bitgrid: ["🎛️", ["주말 아침 연구센터에서 0이랑 1만 보다가 둘이 동시에 \"아!\" 했던 거 기억나?", "Remember us staring at 0s and 1s on that weekend morning and both going \"Oh!\" at once?"]],
    outingguide: ["🦯", ["어르신 팔짱 끼고 버스 계단 같이 오르던 너, 그 모습이 오래 기억나.", "You helping a grandmother up the bus steps, arm in arm. I keep remembering that."]],
    doublepark: ["🅿️", ["주차장에서 열쇠 꾸러미 들고 \"이 차부터!\" 외치던 너, 꽤 믿음직했어.", "You holding the key ring and shouting \"This one first!\" in the lot. Very reassuring."]],
    alleylamp: ["🏮", ["갈마동 골목에 같이 등 달던 저녁, 불이 다 켜지던 순간 네가 제일 먼저 웃었어.", "That evening in Galma when the last lamp came on, you were the first to smile."]],
    inkflood: ["🎏", ["마블링 물판 앞에서 물감 묻은 손으로 다음 색을 가리키던 너, 그날 무늬 아직 갖고 있어.", "You pointing at the next color with paint on your hands. I still have that print."]],
    peermatch: ["🪢", ["문화의집에서 아이들 짝 지어 주던 날, 넌 누구 하나 서운하지 않게 끝까지 따져 보더라.", "At the youth center you kept checking until no kid would feel left out."]],
    toolbench: ["🧰", ["실습동에서 순서표 끝까지 읽어 보자던 너 덕분에 복도를 덜 걸었어.", "Thanks to you reading the job sheet to the end, we walked that hallway a lot less."]],
    ferrycross: ["🚣", ["대청호에서 네가 고양이를 도로 데려오자고 했을 때 다들 웃었는데, 그게 정답이었지.", "Everyone laughed when you said to row the cat back at the lake. You were right."]],
    fibernet: ["🧵", ["기계실에서 도면 펴 놓고 같이 선 긋던 아침, 가까운 데끼리 이으면 된다는 네 말이 오래 남아.", "That morning drawing lines on the plans at the plant, your line about linking neighbors stuck with me."]],
    mathkids: ["➗", ["아동센터에서 아이들이랑 숫자 카드 들고 웃던 너, 그 얼굴이 좋았어.", "You laughing with the kids over number cards at the center. I liked that look on you."]],
    courseplan: ["📑", ["새내기들한테 줄줄이 달린 과목부터 들으라고 설명하던 너, 진짜 좋은 선배 같았어.", "Explaining to the freshmen to take the long-chain courses first, you looked like a really good senior."]],
    flyerroute: ["🗞️", ["시장 골목에서 막다른 가게는 먼저 들르라던 네 말, 덕분에 식혜 얻어 마셨지. 다음에 또 가자.", "Your tip about hitting the dead-end shops first got us that sikhye. Let us go again."]],
    roombook: ["🛎️", ["예약표 앞에서 인원 수만 보지 말라던 네 말, 요즘 시간표 짤 때도 떠올라.", "Your line about not just looking at headcount comes back to me every time I plan my week."]],
    saltsort: ["🛁", ["유성 공방에서 받은 라벤더 소금, 아직 반 남았어. 쓸 때마다 그 토요일이 생각나.", "Half of the lavender salt from the Yuseong workshop is still left. I think of that Saturday every time I use it."]],
    huffzip: ["🗜️", ["동아리 방에서 비트 세던 목요일 밤, 네 말이 맞았어. 드문 건 깊이 묻어도 돼. 고마워.", "That Thursday night counting bits in the club room, you were right. Rare things can go deep. Thanks."]],
    tentplot: ["⛺", ["갑천에서 나무 그늘 세던 일요일 아침, 네가 박은 말뚝 하나로 다 풀렸잖아. 다음엔 우리가 텐트 치러 가자.", "That Sunday morning counting tree shade at Gapcheon, your one stake solved it all. Next time let us go pitch a tent ourselves."]],
    sweeproute: ["🚜", ["새벽에 청소차 옆자리에서 졸던 너, 그래도 길은 네가 다 골랐지. 그 새벽 공기 아직 기억나.", "You dozed in the passenger seat of the sweeper, but you picked every turn. I still remember that dawn air."]],
    boxpush: ["🗄️", ["창고에서 같이 상자 밀던 거, 팔은 아팠는데 재밌었어. 밀기 전에 한 번 멈추는 법은 너한테 배웠다.", "Pushing boxes with you in the warehouse hurt my arms but it was fun. You taught me to pause before every push."]],
    bazaarchange: ["🪙", ["바자회 계산대에서 뒷사람 몫까지 남겨 두던 너, 그런 마음이 좋더라.", "At the bazaar counter you saved some for the people behind. I like that about you."]],
    slidetoy: ["🪀", ["수리점에서 같이 퍼즐 밀던 거 생각나. 막히면 한 발 물러서는 너를 보고 많이 배웠어.", "I think of sliding puzzles with you at the shop. Watching you step back when stuck taught me a lot."]],
    pourlab: ["🧴", ["조교실에서 병 셋 들고 끙끙대던 거 기억나? 네가 말없이 한 번 부어 준 덕에 길이 보였어.", "Remember struggling with three bottles in the TA room? The one pour you did for me showed me the way."]],
    lightsout: ["🟡", ["과학관에서 아이들 앞에 같이 서 있던 거 생각나. 네가 설명하면 어려운 것도 놀이가 돼.", "I think of us standing in front of the kids at the museum. When you explain, hard things turn into a game."]],
    dotsbox: ["🔳", ["휴게실 이면지에 남은 우리 땅따먹기 판, 사진 찍어 뒀어. 다음 판은 내가 이긴다.", "I took a photo of our dots and boxes sheet from the lounge. I'm winning the next one."]],
    washrun: ["🫧", ["빨래방에서 건조기 돌아가는 거 보면서 한참 수다 떨었잖아. 그 시간이 제일 좋았어.", "We chatted forever watching the dryer spin. That was the best part."]],
    rampmap: ["♿", ["산성동 골목에서 같이 언덕 세던 거 기억나. 너는 남이 다닐 길까지 생각하는 사람이야.", "I remember counting hills with you in the Sanseong alleys. You think about the roads other people have to take."]],
    shelfsort: ["📗", ["도서관에서 네가 꽂아 준 책갈피, 그 책 빌려서 읽었어. 재밌더라.", "I borrowed the book you bookmarked at the library. It was good."]],
    oldsafe: ["🔒", ["금고 열리던 순간 할머니 눈 기억나? 너랑 같이라서 그 이야기를 들을 수 있었어.", "Remember grandma's eyes when the safe opened? I got to hear that story because you were there."]],
    sangaji: ["🀄", ["경로당에서 네가 귓속말해 준 그 한 수, 할아버지 표정 아직도 생각나. 우리 다음 주에 또 가자.", "That one move you whispered at the seniors' center. I still remember grandpa's face. Let's go again next week."]],
    centerslots: ["🏢", ["주민센터 어르신이 쥐여 준 사탕, 반 쪼개 먹었던 거 기억나? 너랑 하면 복잡한 일도 금방 풀려.", "Remember splitting that candy from the community center? Messy jobs untangle fast with you."]],
    boxnet: ["✂️", ["디자인센터에서 같이 오려 접던 상자, 아직 내 책상 위에 있어. 별 무늬가 위로 오게.", "The box we cut and folded at the Design Center is still on my desk. Star side up."]],
    kidshuttle: ["🚸", ["노란 차에서 애들한테 끝말잇기 져 주던 너, 진짜 좋은 어른 같았어.", "You losing word chain on purpose to the kids in the yellow van. You looked like a real good grown-up."]],
    banquet: ["🗒️", ["행사 끝나고 연회장 뒤에서 남은 떡 나눠 먹던 거 생각나. 너랑 짠 순서가 제일 재밌었어.", "I remember sharing leftover rice cakes behind the banquet hall. The order we planned together was the best one."]],
    wifiplan: ["📶", ["메타융합관 지날 때마다 우리가 놓은 공유기 생각나. 거기 와이파이 잘 터지는 거 우리 덕이야.", "Every time I pass Meta-Convergence Hall I think of the routers we placed. The good Wi-Fi there is our doing."]],
    truckload: ["🚚", ["새벽 물류센터에서 같이 마신 캔커피 맛 아직 기억나. 네가 순서표 읽어 줘서 버텼어.", "I still remember that canned coffee at the depot at dawn. I made it through because you read out the order sheet."]],
    hangshow: ["🪝", ["텅 빈 미술관에서 둘이 줄자 들고 서 있던 월요일. 다음 날 관람객들이 우리가 건 그림 앞에 서 있었대.", "That Monday in the empty museum, the two of us with a tape measure. The next day visitors stood in front of the paintings we hung."]],
    pcrprimer: ["🧫", ["젤에 띠 하나 딱 떴을 때 우리 둘 다 소리 질렀잖아. 너랑은 짝이 잘 맞아. 프라이머처럼.", "When that single band appeared on the gel, we both shouted. We pair up well. Like primers."]],
    foodbank: ["🥫", ["푸드뱅크에서 할머니 꾸러미에 사과를 슬쩍 하나 더 넣던 네 손, 기억해. 그런 마음이 좋아.", "I remember your hand slipping one more apple into grandma's box at the food bank. I love that about you."]],
    logicgate: ["🔀", ["실습실에서 LED 불 들어왔을 때 우리 하이파이브 한 거 기억나? 너랑 하면 어려운 것도 참이 돼.", "Remember our high five when the LEDs lit up in the lab? With you, even hard things evaluate to true."]],
    robotarm: ["🦾", ["로봇 팔 실습실에서 네가 \"팔꿈치를 반대로!\" 외친 거, 요즘 길 막힐 때마다 생각나. 돌아가는 길도 있다는 거.", "When you shouted \"bend the elbow the other way!\" in the robot lab, I think of it whenever I'm stuck. There's always another way around."]],
    quakefind: ["🌋", ["지진 관측소에서 우리 원 세 개가 딱 한 점에서 만났을 때, 괜히 마음이 맞은 것 같았어.", "When our three rings met at one point at the seismic station, it felt like we were in sync."]],
    rankvote: ["🗂️", ["개표하다 네가 \"이거 1등이 진다고?\" 하던 표정 아직 기억나. 그날 우리 둘 다 투표를 다시 배운 것 같아.", "I still remember your face when you said \"the front-runner loses?\" during the count. I think we both relearned voting that night."]],
    streambugs: ["🪲", ["대전천에서 쟁반 위 하루살이 유충 보고 같이 소리 질렀던 거 기억나? 냇가만 보면 그날 생각이 나.", "Remember us squealing at the mayfly nymph on the tray at Daejeoncheon? Every stream reminds me of that day."]],
    ciphernight: ["🏴", ["이 편지도 암호로 쓸까 하다 말았어. 너라면 금방 풀 테니까. 수요일 밤 FLAG 찾던 거 재밌었어.", "I almost wrote this letter in cipher, then didn't. You'd crack it in no time. Hunting flags on Wednesday nights was fun."]],
    groupslot: ["🕐", ["바쁜 와중에 꼭 다 같이 모이는 시간을 찾아 주던 너. 그 두 시간이 한 주에서 제일 좋았어.", "You always found a time when we could all meet, however busy we were. Those two hours were the best part of the week."]],
    thinning: ["🌲", ["보문산에서 나무 사이로 햇빛 들어오던 거 기억나? 우리가 끈 단 자리, 몇 해 지나면 같이 보러 가자.", "Remember the sunlight coming through the trees on Bomunsan? Let's go see the spots we ribboned in a few years."]],
    counterbal: ["🧠", ["fMRI 센터에서 둘이 머리 맞대고 순서표 채우던 거 생각나. 너랑은 생각하는 순서도 잘 맞았어.", "I think of us filling order tables head to head at the fMRI center. Even our trains of thought lined up."]],
    pvarray: ["☀️", ["토요일 아침 연구센터에서 같이 태양광 판 세던 거 기억나? 해가 쨍하면 가끔 그 숫자들이 떠올라.", "Remember counting solar panels together at the research center on a Saturday morning? Those numbers come back to me on sunny days."]],
    centrifuge: ["🎡", ["W16에서 원심기 웅웅 도는 소리 들으며 같이 균형추 달던 날, 기억나? 그 소리가 가끔 생각나.", "Remember hanging counterweights together at W16 while the centrifuge hummed? I think of that sound sometimes."]],
    abtest: ["📈", ["A/B 실험 알바에서 같이 표준오차 계산하던 거 기억나? 그날 이후로 \"사람 수는?\" 하고 묻는 게 버릇이 됐어.", "Remember working out the standard error together at the A/B job? Since then I always ask \"how many people?\""]],
    mediate: ["🕊️", ["가양동 조정 모임에서 네가 화난 할머니한테 \"봉지는 어떻게 돼 있어요?\" 하고 차분히 묻던 거 기억나. 그 뒤로 나도 싸우기 전에 한 번 더 물어봐.", "I remember you calmly asking the upset grandma \"what do the bags look like?\" at the Gayang mediation. Now I ask one more question before I argue."]],
    orienteer: ["🎽", ["호수공원에서 같이 깃발 찾던 일요일 아침 기억나? 숨차서 말도 못 하면서 지도는 끝까지 같이 봤잖아.", "Remember that Sunday morning hunting flags at the lake park? Too out of breath to talk, but we read the map together the whole way."]],
    linebalance: ["🧰", ["라인 밸런싱 실습에서 네가 \"잠깐, 무르자\" 했던 거 기억나. 그 한마디 덕에 한 자리 아꼈잖아. 요즘도 일 순서 정할 때 그 생각 해.", "Remember at the line balancing lab when you said \"wait, let's undo\"? That saved us a station. I still think of it when I plan my work."]],
    langbuddy: ["🛂", ["아마라 볼일 따라갔던 날, 네가 안내문을 쉬운 말로 바꿔 주는 거 보고 놀랐어. 나도 처음 듣는 설명이었거든.", "The day I tagged along on Amara's errand, I was amazed how you turned those notices into plain words. Even I learned something."]],
    scopebuild: ["🪐", ["N5 옥상에서 같이 토성 본 밤 기억나? 네가 접안렌즈 바꿔 끼우면서 \"이번엔 진짜 보인다\" 하던 목소리, 별보다 더 기억에 남아.", "Remember the night we saw Saturn on the N5 roof? Your voice saying \"this time it's really there\" as you swapped eyepieces stuck with me more than the stars."]],
    marketlunch: ["🥦", ["노은 시장에서 나눠 돌던 날, 네가 정육점 쪽 맡고 내가 반찬가게 맡았잖아. 그날 어르신들이 국 더 달라고 하신 거, 아직도 뿌듯해.", "That day at the Noeun market we split up, you took the butcher and I took the deli. The elders asking for more soup still makes me proud."]],
    chiptest: ["🔲", ["반도체동에서 칩 고장 찾던 날, 네가 \"이번엔 a만 켜 보자\" 할 때 다 풀리던 거 기억나. 그 뒤로 막히면 하나만 바꿔 보는 버릇이 생겼어.", "Remember the chip testing day, when you said \"let's just turn on a\" and it all clicked? Now when I'm stuck I change one thing at a time."]],
    turtlebug: ["🐢", ["전민동 코딩 교실에서 꼬마가 우리 둘 다 \"쌤\"이라고 부른 거, 아직도 생각나. 그날 네가 아이 눈높이로 앉아서 설명하던 모습이 좋았어.", "I still think about the kid at the Jeonmin coding class calling us both teacher. I liked how you crouched down to explain at their eye level."]],
    inknote: ["🖋️", ["냉장고 쪽지 잉크 펼치던 날 기억나? 그 뒤로 나도 고마운 일 있으면 쪽지 써. 이름은 꼭 쓰고.", "Remember spreading the ink from those fridge notes? Since then I write notes when I'm grateful too. With my name on them."]],
    journalclub: ["🧐", ["허점 찾기 모임에서 내가 보기 하나 지워 줬던 거 기억나? 요즘 기사 볼 때마다 네가 \"비교군은?\" 하던 목소리가 들려.", "Remember when I crossed out an option for you at the fact-check club? Every article I read now, I hear you asking \"where's the control group?\""]],
    anchovybox: ["🦐", ["중앙시장에서 멸치 상자 달던 날, 내가 셋으로 나누라고 했는데 네가 더 잘하더라. 그날 받은 멸치로 볶음 해 먹었어.", "That day weighing anchovy boxes at the market, I told you to split in threes and you did it better than me. I made stir-fried anchovies with the bag we got."]],
    maker3d: ["⚙️", ["메이커 스페이스에서 네가 뽑아 준 부품, 아직 책상에 붙어 있어. 눕히는 방향 하나로 그렇게 달라지는 줄 몰랐어.", "The part you printed at the makerspace is still on my desk. I never knew the angle you lay it down could change so much."]],
    folkgames: ["🪃", ["노은 놀이 마당에서 투호 하던 날, 둘 다 꼬마 대장한테 딱지로 탈탈 털렸잖아. 다 커서 그렇게 진지하게 논 거 오랜만이었어.", "That day of tuho at Noeun, the kid champ beat us both at ddakji. I hadn't played that seriously since I was little."]],
    lunchrush: ["🧾", ["김밥집 점심 러시 때 나는 계산대에서 허둥대는데 넌 주문서를 척척 넘기더라. 이모님이 싸 준 김밥, 버스에서 반 나눠 먹은 거 기억나?", "During the lunch rush I fumbled at the register while you flipped tickets like a pro. Remember splitting Auntie's gimbap on the bus home?"]],
    mineral: ["💎", ["광물 감정할 때 네가 동전으로 긁던 표정이 너무 진지해서 웃음 참느라 혼났어. 그날 받은 석영 조각, 아직 필통에 있어.", "When we did mineral ID, your face scratching with that coin was so serious I could barely hold in a laugh. I still keep that quartz chip in my pencil case."]],
    liargame: ["🤥", ["휴게실 라이어 게임에서 네가 라이어였을 때, 나만 눈치챘었어. 모르는 척해 준 거 이제야 말한다.", "In that lounge liar game, I was the only one who noticed you were the liar. I'm only now admitting I pretended not to."]],
    spectro: ["💫", ["분석센터에서 불꽃 색 보던 날, 겹친 칸 하나를 자세히 보자고 한 게 너였지. 숨은 선 찾았을 때 둘이 동시에 소리 질렀잖아.", "That day at the analysis center, you were the one who said to zoom into that crowded bin. We both yelled when we found the hidden line."]],
    janggi: ["♟️", ["공원 정자에서 내가 몰래 훈수 뒀다가 어르신한테 같이 혼났잖아. 그래도 네가 외통 찾았을 때 어르신 표정 기억나? 그날 보리차 진짜 맛있었어.", "Remember when I whispered a tip at the park pavilion and we both got scolded? But the old player's face when you found the mate! That barley tea was so good."]],
    pipefix: ["🪠", ["가양동 마당에서 수도관 이을 때, 모서리부터 보라던 내 말에 네가 금방 감을 잡았지. 할머니 수도꼭지에서 물 나오던 순간, 같이 있어서 좋았어.", "Fixing pipes in that Gayang yard, you caught on fast when I said start from the edges. I'm glad we were together when water finally came out of the grandmother's tap."]],
    flycross: ["🧬", ["초파리 마흔 마리 세던 금요일, \"열성끼리 붙여 봐\"라는 말에 네가 무릎을 쳤지. 그때 표정이 아직 생생해.", "That Friday counting forty fruit flies, when I said \"cross it with the recessive one\" and you slapped your knee. I can still see your face."]],
    stoneskip: ["🌊", ["갑천에서 물수제비 뜨던 저녁, 납작한 돌 찾는다고 둘이 쪼그려 앉아 한참 뒤졌잖아. 그 노을 아래서 한 얘기들 아직 기억해.", "The evening we skipped stones on the Gapcheon, crouching forever to find flat ones. I still remember what we talked about under that sunset."]],
    playlist: ["🎧", ["네가 골라 준 다섯 곡, 아직도 그 순서대로 들어. 셋째 곡 나올 때마다 그 주가 생각나.", "I still listen to your five songs in that exact order. Every time the third one plays, I remember that week."]],
    sikhye: ["🍶", ["송촌 시장에서 통 셋 들고 식혜 반반 나눴던 거, 할머니가 싸 주신 한 병을 둘이 나눠 마셨지. 그것도 딱 반반으로.", "Splitting sikhye with three jugs at Songchon market, then sharing the bottle the grandmother gave us. Exactly half each, of course."]],
    kenken: ["🧮", ["수학 카페에서 내가 한 칸 채워 주고 네가 나머지를 풀었지. 안 되는 걸 하나씩 지우던 네 연필 소리가 듣기 좋았어.", "At the math cafe I filled one square and you solved the rest. I liked the sound of your pencil crossing things out."]],
    samul: ["🪘", ["사물놀이 교실에서 나는 징, 너는 나머지 셋. 장단이 맞아떨어질 때 바닥이 울리는 것 같았어. 그 울림이 아직 가슴에 남아 있어.", "At samul nori class I took the jing and you took the rest. When the rhythm locked in, the floor seemed to shake. I can still feel it."]],
    lockercode: ["🔓", ["사물함 번호 날아갔던 날, 네가 불빛만 보고 하나씩 맞혀 갔잖아. 그 뒤로 번호를 바꿨어. 이번엔 너랑 처음 만난 날로.", "The day my locker code vanished, you worked it out from the little lights. I changed it after. This time it's the day we met."]],
    lasermaze: ["🪞", ["레이저 미로에서 내가 거울 하나 맞춰 두고 나머지는 너한테 맡겼던 날. 빛이 검출기에 닿을 때 네 얼굴이 더 환했어.", "The day I set one mirror in the laser maze and left the rest to you. When the beam hit the detector, your face lit up brighter."]],
    seatplan: ["🍽️", ["네가 연 원탁 저녁, 나 낯가리는 거 알고 네 옆자리 줬잖아. 그날 처음 본 사람들이랑 지금도 연락해.", "At your round-table dinner, you knew I was shy and sat me next to you. I still keep in touch with people I met that night."]],
    ledcanopy: ["🔆", ["은행동 천장에 우리가 켠 그림이 떴을 때, 둘이 한참 고개 들고 서 있었잖아. 숫자 몇 개로 그림이 되는 게 아직도 신기해.", "When our picture lit up on the Eunhaeng-dong canopy, we just stood there looking up. Still amazes me that a few numbers make a picture."]],
    geiger: ["📟", ["계수기 딸깍 소리가 빨라지던 칸 기억나? 멀리서 셋 재고 좁혀 가자던 네 말, 길 잃었을 때마다 떠올라.", "Remember the square where the clicks sped up? You said measure three far apart, then close in. I think of that every time I feel lost."]],
    waterfilter: ["🪣", ["페트병 거름통에서 처음 맑은 물이 떨어졌을 때 둘이 동시에 소리 질렀던 거 기억나? 굵은 것부터 걸러야 안 막힌다는 거, 요즘 다른 데서도 자주 생각해.", "Remember when the first clear drop came out of our bottle filter and we both yelled? Filter the coarse stuff first or it clogs. I think about that a lot lately, and not just about water."]],
    pancakesort: ["🔃", ["팬케이크 뒤집다가 \"위에서 다섯 장!\" 하고 외쳤던 거, 요즘도 뭐가 꼬이면 그 말이 떠올라. 한 번에 뒤집으면 되겠지 하고.", "Shouting \"top five!\" while flipping pancakes. Whenever things get tangled, I think of that. One good flip and it sorts itself out."]],
    titration: ["⚗️", ["뷰렛 앞에서 둘이 \"한 방울만, 한 방울만\" 하던 거. 요즘도 뭘 조금씩 더할 때 그 말이 나와.", "At the burette we kept saying \"just one more drop.\" I still say it whenever I add a little of anything."]],
    waterrocket: ["💦", ["물로켓 펌프질하다 둘 다 물벼락 맞은 거, 그날 운동장에서 제일 크게 웃은 사람 우리였을 거야.", "Both of us soaked from pumping the water rocket. We were the loudest laughers on that field."]],
    ledbadge: ["🔋", ["납땜의 밤에 네가 계산하는 동안 나는 색띠만 읽었잖아. 그 배지 아직 켜지지? 내 몫 불빛도 하나 있는 거다.", "At soldering night you did the math and I just read the color bands. Does that badge still light up? One of those lights is mine."]],
    paperbridge: ["🌉", ["종이 다리에 추 올릴 때 우리 둘 다 숨 참았던 거 기억나? 그때부터 너랑 뭘 만들면 안 무너질 것 같았어.", "Remember holding our breath as the weights went on the paper bridge? Since then, anything I build with you feels like it'll hold."]],
    eggdrop: ["🪂", ["과학공원에서 풍선 두 개랑 비닐봉지로 달걀 지키던 날, 우리 둘 다 초등학생보다 더 떨었잖아.", "The day we guarded an egg with two balloons and a plastic bag at the science park, we were more nervous than the kids."]],
    jegi: ["🎐", ["일요일 아침 공원에서 어르신들 사이에 끼어 제기 차던 거, 우리 둘만 종아리 붙잡고 내려왔잖아. 그 계단 아직도 웃겨.", "That Sunday we kicked jegi with the elders and then limped down the stairs holding our calves. Still makes me laugh."]],
    volleyscore: ["🔢", ["체육관에서 네가 기록지 들고 진지하게 서브 순서 세던 얼굴, 아직도 생각나면 웃겨. 손가락 신호는 내가 평생 해 줄게.", "Your serious face counting the serve order at the gym still makes me laugh. I'll do the finger signals for life."]],
    midpoint: ["📌", ["셋이 사는 데가 다 다른데 네가 늘 \"여기면 다들 이십 분\" 하고 딱 정해 줬잖아. 그거 은근 고마웠어.", "We all lived in different places, and you always said \"here it's twenty minutes for everyone.\" I quietly appreciated that."]],
    snowshovel: ["🪏", ["눈 오던 날 넉가래 들고 \"길은 같이 쓰면 덜 치워도 돼\" 하던 거, 그 말 요즘도 생각해.", "The snow day you held a shovel and said \"share a path and we shovel less\"... I still think about that."]],
    sweetpotato: ["🍠", ["네가 \"군고구마 왔어요오\" 외치던 목소리, 겨울만 되면 생각나.", "Every winter I remember you yelling \"Hot sweet potatoes heeere.\""]],
    friendpitch: ["📊", ["발표 전날 밤 네가 붙여 준 포스트잇, 아직 노트북에 붙어 있어.", "The sticky notes you gave me the night before my talk are still on my laptop."]],
    choir: ["🎵", ["합창단에서 네가 고개 저어 준 덕에 틀린 음 하나 피했잖아. 그 화음 아직 귀에 있어.", "You shook your head at choir and saved me from a wrong note. That chord is still in my ears."]],
    woodshop: ["🪚", ["목공 공방에서 네가 줄자 들고 \"이건 B야\" 하던 목소리, 그 책꽂이 볼 때마다 들려.", "Every time I see that shelf I hear you holding the tape: \"This one goes on B.\""]],
    jokgu: ["🦶", ["족구 때 네가 몸 날려서 살려 낸 공, 그거 아직도 학과에서 얘기해.", "That ball you dove to save at jokgu? The department still talks about it."]],
    water: ["🥤", ["급수대에서 네가 이온 음료 통 들고 뛰어다니던 거, 주자보다 네가 더 많이 뛴 것 같아.", "You ran around with that sports drink jug more than the runners did."]],
    magic: ["🃏", ["광장에서 바람잡이 하면서 진짜로 놀란 척 아니고 진짜 놀랐던 거 알지?", "Playing your shill at the plaza, I wasn't pretending to be amazed. I really was."]],
    drone: ["🚁", ["드론 날릴 때 내가 바람 불러 주던 거, 우리 꽤 손발 잘 맞았지?", "Me calling out the wind while you flew the drone, we made a good team, right?"]],
    briquette: ["🧱", ["연탄 줄에서 네가 옆에서 계속 떠들어 줘서 하나도 안 힘들었어. 코에 묻은 검댕은 아직 웃겨.", "You chatting beside me in the briquette line made it easy. The soot on your nose still cracks me up."]],
    prompter: ["🎭", ["무대에서 머리가 하얘졌을 때 막 뒤에서 들리던 네 목소리, 진짜 구명줄이었어.", "When my mind went blank on stage, your voice from the wings was a lifeline."]],
    repaircafe: ["🛠️", ["수리 카페에서 라디오 다시 켜졌을 때 할머니 우시던 거, 나 아직도 생각나.", "I still think about the grandma tearing up when that radio came back on at the repair café."]],
    clothswap: ["👕", ["장터에서 네가 골라 준 옷, 요즘 제일 자주 입어. 다들 어디서 샀냐고 물어봐.", "That piece you picked at the swap is my go-to now. Everyone asks where I got it."]],
    festmc: ["🎤", ["장기자랑 때 네가 우리 팀 소개해 준 말 덕분에 떨리던 게 싹 가라앉았어.", "The way you introduced our team at the talent show made my nerves vanish."]],
    seatsave: ["🪑", ["시험 전날 아침에 콘센트 자리 맡아 둔 거, 그날 노트북 안 꺼진 건 다 네 덕이야.", "You saved me an outlet seat the morning before the exam. My laptop survived thanks to you."]],
    grill: ["🥓", ["고깃집에서 내 접시에 딱 내 입맛대로 익힌 고기 올려 준 거, 그런 게 감동이야.", "At the BBQ place you put meat cooked exactly my way on my plate. That kind of thing gets me."]],
    bikepath: ["🚲", ["갑천 자전거길에서 네가 내 속도에 맞춰 준 거 다 알아. 덕분에 수다 떨면서 갔지.", "I noticed you matched my pace on the Gapcheon path. That's why we could talk the whole way."]],
    seniorgrad: ["💐", ["졸업식 날 그 자리로 데려가 준 거, 학사모보다 그 사진이 더 좋아.", "Taking me back to our spot on graduation day. I like that photo more than the cap."]],
    urpconf: ["🪧", ["학술대회에서 네가 심사 교수님 질문에 눈 반짝이며 대답하던 거, 사수로서 제일 뿌듯했어.", "Watching you light up answering the judge at the conference. Proudest moment as your mentor."]],
    archery: ["🏹", ["활터에서 네가 바람 보고 좌우 맞추던 진지한 얼굴, 그게 제일 웃겼어.", "Your dead-serious face reading the wind at the range. Funniest thing all day."]],
    gapyear: ["🤔", ["휴학 고민할 때 정답 대신 질문해 줘서 고마웠어. 그 질문 덕에 내 마음을 알았어.", "When I was thinking about a leave, you asked instead of answering. That question showed me what I wanted."]],
    stonetower: ["🪨", ["상소동에서 같이 쌓은 돌탑, 맨 위에 둔 작은 돌 내가 고른 거 기억해?", "The stone tower at Sangso, remember I picked the little one on top?"]],
    foodbooth: ["🍢", ["축제 부스에서 나 국물 자리 맡겨 준 거, 내가 잘하는 거 알아봐 줘서 고마웠어.", "At the festival booth you put me on soup. Thanks for noticing what I'm good at."]],
    jacket: ["🧥", ["네가 정해 준 과잠 치수, 소매 길이까지 딱이야. 어떻게 안 거야?", "The jacket size you picked for me is perfect, even the sleeves. How did you know?"]],
    drive: ["🚙", ["네가 운전하고 내가 길 안내하던 날, 나 지도 거꾸로 들고 있었던 거 이제 고백한다.", "The day you drove and I navigated: I confess now, I was holding the map upside down."]],
    mycold: ["🥣", ["나 감기 걸렸을 때 죽 들고 와 준 거, 그 죽 맛 아직 기억나.", "When I had that cold and you brought porridge. I still remember how it tasted."]],
    birding: ["🐦", ["쌍안경 하나로 둘이 번갈아 새 보던 아침, 나 그때 새보다 네 표정 보는 게 더 웃겼어.", "That morning we passed one pair of binoculars back and forth, your face was funnier than the birds."]],
    candle: ["🕯️", ["네가 만들어 준 향초, 아까워서 아직 한 번밖에 못 켰어.", "The candle you made me? Too precious. I've only lit it once."]],
    snowball: ["❄️", ["눈싸움 때 네 눈뭉치 바람 타고 휘어서 나한테 온 거, 아직도 억울해.", "Your snowball curving on the wind right into me? Still not over it."]],
    kayak: ["🛶", ["카약에서 네가 일부러 물 튀긴 거, 나 아직 안 잊었다.", "I haven't forgotten you splashing me on purpose in the kayak."]],
    hoops: ["🏀", ["농구장에서 네가 내 눈빛만 보고 패스 준 거, 아직도 신기해.", "You passed to me just from a look on the court. Still amazes me."]],
    gyeryong: ["🍁", ["삼불봉 철계단에서 네가 먼저 손 내밀어 준 거 기억해.", "I remember you reaching back for me on the Sambulbong stairs."]],
    whereami: ["📍", ["힌트 하나 보고 날 찾아왔을 때 진짜 소름 돋았어.", "When you found me from one clue, I actually got chills."]],
    ticket: ["🎸", ["그날 같이 광클해 준 거, 앙코르 때 네 목소리 제일 컸던 거 다 기억해.", "You speed-clicked with me, then shouted loudest at the encore. I remember."]],
    petsit: ["🐾", ["내가 집 비운 사이 우리 고양이 챙겨 준 거, 사진 받을 때마다 마음 놓였어.", "When you looked after my cat while I was away, every photo put me at ease."]],
    seehome: ["🌙", ["밤 버스 창가에서 네가 내 얘기 들어 준 거, 그날 많이 위로됐어.", "That night on the bus when you listened to me. It helped more than you know."]],
    wakecall: ["📞", ["시험날 아침 전화로 깨워 준 거, 그날 시험 네 덕에 봤어.", "That exam-morning wake-up call. I only made it because of you."]],
    sejong: ["🚌", ["세종 BRT 창가에서 네가 졸던 거, 사진 아직 있어.", "I still have the photo of you dozing by the BRT window to Sejong."]],
    yearparty: ["🥂", ["송년회에서 받은 올해의 상장, 냉장고에 붙여 놨어.", "The award you gave me at the year-end party is on my fridge."]],
    jangtae: ["🌲", ["장태산 출렁다리에서 발 맞춰 하나, 둘 세던 거, 그거 은근히 오래 기억나.", "Counting one, two in step on the Jangtaesan bridge. That one stuck with me."]],
    skypark: ["🌃", ["풍차 앞에서 저 불빛 뭐냐고 서로 맞히던 밤, 대전이 그렇게 넓은 줄 몰랐어.", "That night at the windmill guessing the lights, I never knew Daejeon was that big."]],
    picnic: ["🧺", ["소풍 도시락에 내가 좋아하는 것만 들어 있던 거, 그거 감동이었어.", "That picnic lunchbox full of only my favorites. I was touched."]],
    friendrace: ["⚖️", ["선거 때 네가 중간에서 고생한 거 알아. 덕분에 우리 둘 아직 친구야.", "I know how hard you worked in the middle during the election. Thanks to you, we're still friends."]],
    tramwork: ["🍡", ["네가 부탁한 떡집 글, 아직도 사진 보고 왔다는 사람 있대. 다음엔 같이 꿀떡 먹으러 가자.", "People still say they found that rice cake shop from the post you asked me to write. Let's go eat some together next time."]],
    exhibit: ["🖼️", ["네 사진전 갔던 날, 밤 버스 사진 앞에서 한참 서 있었어. 다음 전시도 꼭 갈게.", "At your photo show I stood in front of the night bus shot forever. I'll be at the next one."]],
    comic: ["📚", ["만화카페에서 네가 추천해 준 거, 결말 안 말해 줘서 진짜 고마웠어.", "Thanks for recommending that comic without spoiling the ending."]],
    billiards: ["🎱", ["당구장에서 진 사람이 짜장면 사기로 한 거, 다음엔 내가 이긴다.", "Loser buys the noodles at the billiards hall. Next time I win."]],
    citytour: ["🚌", ["시티투어 버스에서 이어폰 한쪽 나눠 낀 거, 그 노래 들으면 대청호가 생각나.", "Sharing earbuds on the City Tour bus. That song still brings back the lake."]],
    wedding: ["💐", ["사촌 형 결혼식에서 휴지 건네준 거, 형한테도 말했어. 좋은 친구 뒀다더라.", "I told my cousin about you handing me tissues at the wedding. He said I've got a good friend."]],
    badminton: ["🏸", ["둔치에서 네가 몸 날려 받아 준 그 공, 아직도 생각나.", "That shot you dove for on the riverside court, I still think about it."]],
    bath: ["♨️", ["목욕탕에서 등 밀어 준 거, 그날 이후로 너랑은 못 숨길 게 없어.", "After that bathhouse back scrub, there's nothing I can hide from you."]],
    tea: ["🍵", ["네가 우려 준 차, 그 향이 아직 생각나. 다음엔 내가 우려 볼게.", "I still remember the tea you brewed for me. Next time I'll brew one."]],
    museum: ["🔭", ["과학관에서 진자 앞에 한참 서 있던 거, 그날 설명 다 기억나.", "Standing at that pendulum forever at the museum, I still remember everything you explained."]],
    djbooth: ["🎙️", ["라디오에서 내 신청곡 틀어 준 밤, 이어폰 끼고 혼자 웃었어.", "The night you played my request on the radio, I grinned alone with my earbuds in."]],
    meetplan: ["📆", ["다들 바쁜데 셋 다 되는 시간 찾아 준 거, 너 아니면 못 만났을 거야.", "You found a time when all of us were free. We'd never have met otherwise."]],
    gym: ["🏋️", ["헬스장에서 보조해 준 날들, 덕분에 꾸준히 갔어.", "All those days you spotted me at the gym kept me going."]],
    climb: ["🧗", ["네가 아래서 나이스 외쳐 준 그 문제, 아직도 손이 기억해.", "That problem you cheered me up from below, my hands still remember it."]],
    zoo: ["🦒", ["동물원에서 같이 줄 서던 거, 그 긴 줄도 너랑이라 짧았어.", "Waiting in those zoo lines with you, even the long ones felt short."]],
    piano: ["🎹", ["시청역에서 네 피아노 들은 날, 그 노래가 하루 종일 맴돌았어.", "The day I heard you play at City Hall Station, that tune stuck with me all day."]],
    timecapsule: ["⏳", ["연못가에 같이 묻은 타임캡슐, 열 날 꼭 같이 가자.", "The time capsule we buried by the pond. Let's open it together."]],
    busphoto: ["📷", ["네가 보내 준 버스 창밖 사진, 휴대폰 배경으로 해 뒀어.", "I set the bus window photo you sent as my phone wallpaper."]],
    countdown: ["🎆", ["새해 0시에 너랑 같이 외친 거, 올해 첫 기억이 너라서 좋다.", "Shouting at midnight with you means my first memory of the year is you. I like that."]],
    course: ["🧭", ["너랑 버스 갈아타며 동네 세 곳 돈 날, 다리는 아팠는데 하나도 안 아까웠어.", "The day we hopped buses through three neighborhoods, my legs hurt but it was so worth it."]],
    bungeo: ["🐟", ["네가 준 붕어빵, 아직 따뜻해서 손난로처럼 쥐고 먹었어.", "The buns you gave me were still warm, so I held them like a hand warmer."]],
    abroad: ["✈️", ["공항버스 앞에서 손 흔들어 준 거, 비행기 안에서 계속 생각났어.", "You waving at the airport bus stayed on my mind the whole flight."]],
    xmaseve: ["🎄", ["이브에 같이 들은 캐럴, 아직도 귀에 맴돌아.", "The carol we heard on Christmas Eve is still stuck in my head."]],
    plog: ["🗑️", ["갑천에서 같이 줍깅한 아침, 너랑이면 쓰레기 줍는 것도 놀이 같았어.", "That plogging morning on the Gapcheon, even picking up litter felt like play with you."]],
    friendday: ["🎉", ["기념일에 네가 먼저 축하해 줘서 하루 종일 기분 좋았어.", "You celebrating our anniversary made my whole day."]],
    outfit: ["👗", ["탈의실 커튼 열 때마다 네 표정 보고 웃었던 거 생각나.", "I remember laughing at your face every time the fitting-room curtain opened."]],
    endline: ["🎲", ["종점에서 둘이 '여기가 끝이야?' 하던 거 생각나.", "I still think of us at the last stop going, 'This is the end?'"]],
    citysong: ["🎧", ["요즘도 버스 문 열리는 소리 들으면 그 노래 생각나.", "Every time bus doors hiss open, I think of that song."]],
    friendrun: ["🏃", ["갑천에서 숨 차게 뛰던 새벽들, 덕분에 나도 좀 튼튼해진 것 같아.", "All those breathless dawns on the Gapcheon path. I think I got stronger too."]],
    popup: ["☕", ["팝업 카페 문 닫고 남은 음료로 건배하던 거, 내 올해 최고의 날이야.", "Toasting with leftover drinks after the pop-up cafe closed was my best day this year."]],
    knit: ["🧣", ["네가 목도리 두르고 웃던 얼굴, 그거 보려고 밤마다 뜬 거야.", "I knit every night just to see you smile wearing that scarf."]],
    hotpot: ["🍲", ["기숙사에서 전골 끓이던 밤, 창문에 김 서린 거 기억나?", "Remember the hotpot night in the dorm, with the windows all steamed up?"]],
    sled: ["🛷", ["눈썰매장에서 소리 지르며 내려온 거, 어묵 국물까지 다 기억나.", "I remember us screaming down the sled hill, and the fish cake broth after."]],
    skate: ["⛸️", ["빙상장에서 서로 붙잡고 넘어진 거 생각하면 웃음 나.", "I laugh thinking about us grabbing each other and falling at the rink."]],
    football: ["⚽", ["경기장에서 같이 응원가 부른 거 최고였어.", "Singing the chants together at the stadium was the best."]],
    cheer: ["💐", ["무대 날 꽃다발 들고 응원 간 거, 나도 떨렸어.", "Bringing flowers to your big day, I was nervous too."]],
    photoBooth: ["📷", ["네 컷 사진 아직 지갑에 넣고 다녀.", "I still carry our photo-booth strip in my wallet."]],
    diceCafe: ["🎲", ["보드게임 카페에서 주사위 던지던 네 표정, 최고였어.", "Your face rolling dice at the board game cafe was priceless."]],
    observatory: ["🔭", ["천문대에서 같이 본 토성 고리, 진짜 신기했어.", "Saturn's rings at the observatory with you were unreal."]],
    arboretum: ["🌷", ["수목원에서 꽃 사진 찍어 준 거 고마워.", "Thanks for taking flower photos with me at the arboretum."]],
    kimjang: ["🥬", ["김장 품앗이 하고 손에서 고춧가루 냄새 났던 거 기억나?", "Remember our hands smelling of chili after helping with kimchi?"]],
    homeDinner: ["🍚", ["너희 집에서 먹은 저녁, 오랜만에 집밥 같았어.", "Dinner at your place felt like home cooking for the first time in ages."]],
    bakery: ["🥐", ["빵집 줄 같이 선 거, 그것도 추억이다.", "Even standing in the bakery line together is a memory now."]],
    seasonWalk: ["🌸", ["철마다 같이 걸었던 길, 다음 철에도 걷자.", "The seasonal walks we took, let's do the next one too."]],
    sickVisit: ["🤒", ["네가 아팠던 날 찾아갔던 거, 금방 나아서 다행이야.", "Glad you got better so fast after I visited when you were sick."]],
    bffTrip: ["🧳", ["둘이 떠난 하루 여행, 내 인생 사진 거기서 나왔어.", "Our day trip gave me the best photo of my life."]],
    birthday: ["🎂", ["네 생일 같이 축하할 수 있어서 좋았어.", "I was so glad to celebrate your birthday with you."]],
    surpriseParty: ["🎉", ["깜짝 파티 문 열었을 때 네 표정, 아직도 생각나.", "I still remember your face when you opened the door to that surprise party."]]
  };
  const TONES = { thanks: [["🙏 늘 고마워", "🙏 Thank you, always"], ["늘 고마워. 네가 있어서 학교가 덜 외로워.", "Thank you, always. School feels less lonely with you around."]], cheer: [["💪 응원할게", "💪 I'm rooting for you"], ["요즘 힘든 거 알아. 언제나 네 편이야.", "I know things are hard lately. I'm always on your side."]], again: [["🗓️ 다음에 또 보자", "🗓️ See you again soon"], ["다음엔 내가 먼저 연락할게. 또 놀자!", "Next time I'll reach out first. Let's hang out again!"]] };
  let S = { mem: {}, sent: {}, pending: [], n: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = Object.assign(S, o); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const favTone = id => Object.keys(TONES)[mix("tone:" + id) % 3];
    K.on("bondPts", e => { if (!e?.id || !(e.n > 0) || !MEM[e.why]) return; const m = S.mem[e.id] = S.mem[e.id] || []; if (!m.includes(e.why)) { m.push(e.why); save(); } });
    const memories = id => (S.mem[id] || []).filter(w => MEM[w]);
    const canWrite = id => friends().includes(id) && (S.sent[id] == null || d() - S.sent[id] >= AGAIN);
    function write(id, mems, tone) {
      if (!canWrite(id) || !TONES[tone]) return null;
      const known = memories(id); mems = [...new Set(mems || [])].filter(w => known.includes(w)).slice(0, 3);
      if (!mems.length) return null;
      S.sent[id] = d(); S.n++; S.pending.push({ id, mems, tone, at: d() + (FAST ? 0 : 2) }); save();
      K.rpg?.addXP?.(15, L("손편지", "Handwritten letter"));
      K.emit("letterSent", { id, mems, tone });
      if (FAST) deliver();
      return { ok: true };
    }
    function deliver() {
      const now = d(), keep = [];
      for (const p of S.pending) {
        if (p.at > now) { keep.push(p); continue; }
        const liked = favTone(p.id) === p.tone, n = p.mems.length * 2 + (liked ? 2 : 0);
        K.bonds?.add?.(p.id, n, "handletter");
        K.toast?.(`✉️ ${emo(p.id)} ${nm(p.id)}: ` + (liked ? L("\"편지 읽다가 울 뻔했잖아. 나도 답장 썼어, 직접 줄게.\"", "\"I almost cried reading your letter. I wrote back, I'll hand it to you.\"") : L("\"손편지 진짜 오랜만에 받아 봐. 고마워!\"", "\"I haven't gotten a handwritten letter in ages. Thank you!\"")), true);
        K.friendFeed?.post?.(p.id, "손편지 받았다. 요즘 이런 거 받으면 하루가 다름", "Got a handwritten letter. Makes the whole day different", "✉️");
        K.emit("letterReply", { id: p.id, n, liked });
      }
      if (keep.length !== S.pending.length) { S.pending = keep; save(); }
    }
    let lastT = -1;
    K.onFrame?.(() => { const t = d(); if (t === lastT) return; lastT = t; if (S.pending.length) deliver(); });

    let dialog = null, who = null, sel = [], toneSel = null;
    function open(id, last) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "handletter"; document.body.append(dialog); }
      if (id !== undefined) { who = id; sel = []; toneSel = null; }
      const parts = [el("h2", null, L("✉️ 손편지", "✉️ Handwritten letter"))];
      if (last) parts.push(last);
      else if (!who) {
        parts.push(el("p", null, L(`함께한 추억을 골라 친구에게 편지를 써요. 보낸 편지 ${S.n}통`, `Pick shared memories and write a friend a letter. Letters sent: ${S.n}`)));
        for (const f of friends()) { const ok = canWrite(f), m = memories(f).length; const b = btn(`${emo(f)} ${nm(f)}  ${ok ? (m ? L(`추억 ${m}`, `${m} memories`) : L("아직 쓸 추억이 없어요", "No memories yet")) : L("얼마 전에 보냄", "Sent recently")}`, () => { if (ok && m) open(f); }); b.dataset.to = f; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; if (!ok || !m) b.style.opacity = ".55"; parts.push(b); }
      } else {
        parts.push(el("p", "say", L(`${nm(who)}에게`, `To ${nm(who)}`)), el("p", "sub", L("넣을 추억(셋까지)", "Memories to include (up to three)")));
        for (const w of memories(who)) { const on = sel.includes(w); const b = btn(`${on ? "✅ " : ""}${MEM[w][0]} ${P(MEM[w][1])}`, () => { sel = on ? sel.filter(x => x !== w) : sel.length < 3 ? [...sel, w] : sel; open(); }); b.dataset.mem = w; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b); }
        if (sel.length) {
          parts.push(el("p", "sub", L("끝맺음", "Closing")));
          const w = el("div"); w.style.cssText = "display:flex;flex-wrap:wrap;gap:4px";
          for (const k of Object.keys(TONES)) { const b = btn(P(TONES[k][0]), () => { const r = write(who, sel, k); if (!r) return; const p = el("div"); p.id = "handletter-done"; for (const m of sel) p.append(el("p", "say", P(MEM[m][1]))); p.append(el("p", "say", P(TONES[k][1])), el("p", "sub", L("우체통에 넣었다. 이틀쯤 뒤에 닿을 거다.", "Dropped it in the mailbox. It should arrive in about two days."))); who = null; open(undefined, p); }); b.dataset.tone = k; w.append(b); }
          parts.push(w);
        }
      }
      const r = el("div", "row"); if (who && !last) r.append(btn(L("뒤로", "Back"), () => open(null))); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    K.handLetter = { open: id => open(id ?? null), write, memories, favTone, get state() { return S; } };
  });
})();
