/* campus-rollingpaper.js: 📜 학기말 롤링페이퍼. 한 학기 동안 친구와 함께한 일(우정이 오른 까닭)을 모아 두었다가, 종강(endTerm) 때 가장 많이 함께한 친구 여섯까지 한 줄씩 적어 준다.
   - 한 줄은 그 친구와 가장 많이 한 일에 맞춘다(맛집, 영화, 공방, 축구, 헌혈, 면접 연습, 다툼과 화해 등). 없으면 평범한 인사.
   - 휴대폰 📜 앱에서 지난 학기 롤링페이퍼를 다시 볼 수 있다.
   이벤트 rollingPaper {sem, n}
   API: KRPG.rollingPaper = {open(sem), make(sem), cur, state}  저장 "kaist.rollingpaper.v1"  끄기 ?rollingpaper=0 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]rollingpaper=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.rollingpaper.v1";
  // 까닭 → 한 줄
  const LINES = {
    taste: ["대전 맛집 도장 깨기 같이 한 거 최고였어. 다음 학기엔 남은 칸 다 채우자!", "Hunting Daejeon taste stamps with you was the best. Let's fill the rest next term!"],
    movie: ["영화보다 끝나고 떠든 게 더 재밌었던 거 알지? 팝콘은 다음에도 반반.", "You know the talks after the movies beat the movies, right? Half and half popcorn again."],
    pottery: ["공방에서 흙 묻히고 웃던 날 자주 생각나. 네가 만든 그릇 아직 잘 쓰고 있어.", "I think about the muddy days at the studio. Still using the piece you made."],
    football: ["서포터석에서 목 쉬도록 소리 지른 거 평생 기억할 듯.", "I'll remember yelling ourselves hoarse in the supporters' end forever."],
    barefoot: ["황톳길 맨발로 걸은 날, 발바닥보다 마음이 더 개운했어.", "That barefoot day on the clay trail cleared my head more than my feet."],
    friendday: ["우리 기념일 챙겨 준 거, 나 진짜 감동했어.", "I was so touched you remembered our anniversary."],
    umbrellawalk: ["비 오는 날마다 그 우산 생각나. 네 쪽으로 기울어 있던 거.", "Every rainy day I think of that umbrella. How it leaned toward me."],
    lostshift: ["열쇠 복사본 잘 갖고 있지? 그 상자, 이제 우리 둘 거야.", "Still have the key copy? That box belongs to both of us now."],
    goosetalk: ["거위말 할 줄 아는 사람이 나 말고 생겼어. 이제 거위들이 둘을 같이 불러.", "Someone besides me speaks goose now. The geese call us both."],
    returnslip: ["반납함 열 때마다 이제 혼자가 아니야. 네가 같이 단서를 읽어 줬으니까.", "Every time I open the book drop I'm not alone anymore. You read the clues with me."],
    talkrun: ["새벽에 혼자 뛰어도 이제 네 숨소리가 옆에 있는 것 같아.", "Even running alone at dawn, it feels like your breathing is beside me now."],
    menuprophecy: ["내 수첩에 네 글씨가 있어. 메뉴 볼 때마다 생각나.", "Your handwriting is in my notebook. I think of you every time I check the menu."],
    sleepplan: ["요즘 11시만 되면 네 목소리가 들려. \"자고 해.\" 고마워.", "These days at 11 p.m. I hear your voice: \"Sleep first.\" Thank you."],
    hometowndish: ["다음엔 네 고향 음식 알려 줘. 이번엔 내가 시장에서 재료 찾을게.", "Next time teach me a dish from your hometown. I'll hunt the ingredients at the market."],
    softghost: ["네가 뒤집어 준 문장들, 무서운 밤마다 꺼내 읽어.", "The lines you flipped: I read them on every scary night."],
    swimbreath: ["물속에서 네가 고개 돌려 숨 쉬는 거 보고 괜히 뿌듯했어. 다음엔 50m.", "Watching you turn your head and breathe underwater made me weirdly proud. Next time, 50 m."],
    notimetable: ["요즘도 배차표는 외워. 근데 주말엔 수첩을 집에 두고 나와. 네 덕분에.", "I still memorize timetables. But on weekends I leave the notebook home. Because of you."],
    favroute: ["새내기 안내할 때마다 그 길은 빼 둬. 너랑 걸은 길이라서.", "Whenever I guide freshmen, I leave that path out. It's the one I walked with you."],
    catcensus: ["명부 맨 끝 줄은 매년 옮겨 적어도 안 바뀔 거야. 고양이들도 알아.", "The last line of the roster won't change no matter how often I copy it. The cats know."],
    safetywalk: ["보안경 잘 쓰고 다녀. 네 눈은 하나뿐인 게 아니라 둘뿐이니까.", "Keep wearing those goggles. You don't have spare eyes, just the two."],
    paperplane: ["바람처럼 솔직하게 말해 줘서 고마워. 그 비행기, 아직 실험실 창가에 있어.", "Thanks for being honest like the wind. That plane is still on the lab windowsill."],
    nightround: ["방울 소리 나면 나라고 했지? 나는 복도에서 네 발소리를 알아들어.", "I said the bell is me, right? I know your footsteps in the hallway too."],
    stockday: ["내 목록 맨 위 그 줄, 내년 재고 조사 때도 그대로 옮겨 적을게.", "That top line on my list: I'll copy it over again at next year's stock check."],
    bughunt: ["다음 버그도 네가 먼저 보게 될 거야. 내 커밋 기록에 네 자리 있어.", "You'll spot the next bug first too. There's a place for you in my commit log."],
    cuesheet: ["조명실 옆자리 비워 둘게. 다음 공연 큐도 네 목소리로 듣고 싶어.", "I'll keep the seat beside me in the booth free. I want to hear the next show's cues in your voice."],
    firstpage: ["네가 그린 내 얼굴, 스케치북 첫 장에 그대로 있어. 다음 장부터는 내가 이어 갈게.", "The face you drew of me is still on the first page. I'll carry on from the next one."],
    shelfphoto: ["진열장 맨 앞 사진, 매일 아침 먼지 닦아. 굿즈보다 먼저.", "I dust the photo at the front of the shelf every morning. Before the merch."],
    festposter: ["포스터는 떼도 네 이름 자리는 내 마음에 그대로 남겨 둘게.", "Even when the poster comes down, your name's spot stays in my heart."],
    tacoffee: ["커피 사면서 내가 더 많이 배웠어. 도장판 잃어버리지 마.", "Buying you coffee, I learned more than you did. Don't lose the card."],
    pivot18: ["열여덟 번째는 네 이름이 명함에 있어서 안 바꿨어. 다음 것도 같이.", "I didn't pivot the eighteenth because your name was on the card. The next one too, together."],
    bigfish: ["갑천에서 같이 소리 지른 거 아직도 생각나. 다음 큰 놈도 같이.", "I still think about us yelling at the Gapcheon. The next big one, together too."],
    blend: ["원두 고를 때마다 네 블렌드부터 챙겨. 다음 학기에도 마셔 줘.", "Whenever I pick beans, your blend comes first. Keep drinking it next semester."],
    thirdstep: ["노천극장 세 번째 계단, 거기 앉아 있으면 노래가 더 잘 나와.", "When you're on the third step of the amphitheater, I sing better."],
    haramtour: ["선배랑 안내 연습한 날부터 저도 누군가의 선배가 될 수 있겠다 싶었어요.", "Since the day we practiced the tour, I've felt I could be someone's senior too."],
    filmroll: ["내 필름 롤에 제일 많이 찍힌 사람, 앞으로도 그 자리 비워 둘게.", "You're the one most often on my film rolls. I'll keep that spot open for you."],
    satpass: ["위성 지나갈 때마다 밖에서 봐 줘서, 관제실이 덜 외로웠어.", "You watched from outside every time the satellite passed, so the control room felt less lonely."],
    meteor: ["돗자리 펴고 같이 별똥별 센 밤, 내 소원 중 하나는 너랑 관련 있어.", "That night we counted shooting stars on a mat, one of my wishes was about you."],
    bucket: ["칠 년 동안 못 해 본 걸 너랑 다 해 봤어. 졸업해도 대전 오면 연락할게.", "I did everything I missed in seven years with you. I'll call whenever I'm back in Daejeon."],
    bikefix: ["끼긱거리던 내 자전거 고쳐 준 거 고마워. 이제 조용히 등교해.", "Thanks for fixing my squeaky bike. My commute is silent now."],
    matchfriends: ["네 덕에 친구가 하나 더 생겼어. 소개비는 밥으로 낼게.", "Thanks to you I have one more friend. I'll pay the matchmaking fee in meals."],
    stationquiz: ["다음 역 맞히기 리턴 매치 아직 안 끝났다. 노선도 외우는 중.", "Our next-station rematch isn't over. I'm memorizing the map."],
    rootpark: ["뿌리공원에서 네 비석 내가 먼저 찾은 거 잊지 마.", "Don't forget I found your stone first at Ppuri Park."],
    misread: ["혼자 삐졌을 때 먼저 와 줘서 고마웠어. 다음엔 내가 먼저 말할게.", "Thanks for coming to me when I was sulking. Next time I'll speak up first."],
    interview: ["학보에 내 이름 나온 거 캡처해서 엄마한테 보냈어. 엄마가 너 누구냐고 물어보더라.", "I screenshotted my name in the campus paper and sent it to my mom. She asked who you are."],
    podcast: ["우리 팟캐스트 청취자 1번은 사실 우리 엄마야. 그래도 계속하자.", "Our podcast's first listener is actually my mom. Let's keep going anyway."],
    plant: ["네가 준 화분 아직 살아 있어. 나 원래 화분 다 죽이는 사람인데.", "The plant you gave me is still alive. I usually kill every plant."],
    summer: ["열대야에 갑천 둑에 누워 한 이야기, 아직 아무한테도 안 했어.", "What we talked about lying on the Gapcheon bank that hot night. I haven't told anyone."],
    profilepic: ["내 프사 장인. 다음 사진도 부탁해.", "My profile pic pro. Count on you for the next one."],
    roomhunt: ["방 고를 때 같이 와 줘서 고마워. 지금 방 진짜 마음에 들어.", "Thanks for coming room hunting. I really love my place."],
    dano: ["단옷날 씨름, 다음엔 내가 이긴다. 각오해.", "Dano ssireum: I'm winning next time. Be ready."],
    cartsplit: ["누구 하나 늦게 남지 않게 짐을 나누는 사람.", "You split the load so nobody is left behind."],
    markerpanel: ["비슷해 보이는 것들 사이에서 다른 점을 꼭 찾아내는 사람.", "You always find what sets look-alikes apart."],
    ineqgrid: ["막힌 데서 실마리 하나를 먼저 찾아 주는 사람.", "You find the first loose thread when everyone is stuck."],
    shipplan: ["모두에게 골고루, 가장 덜 들게 나누는 사람.", "You share things out fairly, at the least cost to all."],
    passplan: ["남의 지갑까지 내 것처럼 아껴 주는 사람.", "You guard other people's wallets like your own."],
    numbershade: ["겹친 것 사이에서도 꼭 남길 것을 아는 사람.", "Among repeats, you know just what to keep."],
    stallmap: ["흐려진 것도 끝까지 다시 그려 내는 사람.", "You redraw even what has blurred away."],
    labmove: ["자주 만나야 할 것들을 가까이 두는 사람.", "You keep close what needs to meet often."],
    expovan: ["끝나는 곳과 시작하는 곳을 잘 이어 주는 사람.", "You connect where things end with where they begin."],
    dumplingrun: ["누가 얼마나 기다리는지 늘 먼저 헤아리는 사람.", "You always think first about who has been waiting and how long."],
    blocktown: ["작은 단서로 무너진 것도 다시 세워 주는 사람.", "You rebuild what fell from the smallest clues."],
    droptest: ["실패해도 다음 걸음을 꼼꼼히 재는 사람.", "Even after a miss, you measure the next step carefully."],
    gardenhose: ["멀리 있는 사람들까지 한 줄기로 이어 주는 사람.", "You link even faraway people into one line."],
    gpupack: ["남는 자리 없이 딱 맞춰 채워 주는 사람.", "You fit everything in with nothing wasted."],
    pegjump: ["한 수 앞을 보고 아무도 혼자 남겨 두지 않는 사람.", "You think a move ahead and never leave anyone stranded."],
    rnafold: ["엉킨 것도 차근차근 풀어 짝을 찾아 주는 사람.", "You patiently untangle things and find the pairs."],
    sandbag: ["필요한 곳만 딱 막아 주는 든든한 사람.", "You hold the line exactly where it matters."],
    taassign: ["모두에게 맞는 자리를 찾아 주는 사람.", "You find the right place for everyone."],
    carevisit: ["외로운 사람 문을 먼저 두드리는 사람.", "You knock first on lonely doors."],
    dicing: ["군더더기 없이 깔끔하게 나누는 사람.", "You divide things cleanly, no waste."],
    guardpost: ["모두가 무사히 집에 가길 챙기는 사람.", "You make sure everyone gets home safe."],
    bindery: ["흩어진 것을 차곡차곡 묶어 주는 사람.", "You gather loose pieces neatly together."],
    muralwalk: ["돌아가지 않고 좋은 것만 골라 보여 주는 사람.", "You show the best without the detours."],
    downlink: ["끊긴 말도 끝까지 이어 듣는 사람.", "You piece together even broken words."],
    choirphoto: ["누구 하나 가려지지 않게 챙기는 사람.", "You make sure no one gets hidden."],
    seqalign: ["어긋난 것도 차분히 맞춰 보는 사람.", "You patiently line up what seems out of step."],
    stamproute: ["누구도 두 번 헤매지 않게 길을 내는 사람.", "You lay paths so no one wanders twice."],
    proctorseat: ["모두에게 자리를 찾아 주는 사람.", "You find everyone a place."],
    buscharge: ["아낄 데와 쓸 데를 아는 사람.", "You know where to save and where to spend."],
    dueboard: ["할 일도 사람도 제때 챙기는 사람.", "You make time for tasks and people alike."],
    stepbridge: ["떨어진 사람들 사이에 다리를 놓는 사람.", "You build bridges between people."],
    bitgrid: ["복잡한 것도 반반 공평하게 나누는 사람.", "You split even complicated things fairly."],
    outingguide: ["남의 걸음에 맞춰 걸어 주는 사람.", "You walk at other people's pace."],
    doublepark: ["꽉 막힌 일도 거꾸로 풀어내는 사람.", "You untangle jams by working backward."],
    alleylamp: ["어두운 골목에 불을 켜 주는 사람.", "You light up dark alleys."],
    inkflood: ["한 방울로 판 전체를 물들이는 사람.", "One drop from you colors the whole room."],
    peermatch: ["사람 사이의 마음을 잘 묶어 주는 사람.", "You tie people together just right."],
    toolbench: ["앞을 내다보고 손을 비우는 사람.", "You look ahead and know what to put down."],
    ferrycross: ["돌아가는 길도 길이라는 걸 아는 사람.", "You know a step back can be a step forward."],
    fibernet: ["사람과 사람을 가장 짧게 잇는 사람.", "You connect people by the shortest path."],
    mathkids: ["어려운 것도 놀이로 바꿔 주는 사람.", "You turn hard things into games."],
    courseplan: ["후배 앞길을 먼저 내다봐 주는 사람.", "You look ahead for the people coming after you."],
    flyerroute: ["누구 하나 빠뜨리지 않는 사람.", "You never leave anyone out."],
    roombook: ["작은 모임 자리까지 챙겨 주는 사람.", "You make room for the small groups too."],
    saltsort: ["섞인 것도 차근차근 제자리로 돌려놓는 사람.", "You put mixed-up things back in place, one by one."],
    huffzip: ["작은 것부터 차근차근 묶을 줄 아는 사람.", "You know to start small and build up."],
    tentplot: ["누구에게나 그늘 한 자리씩 챙겨 주는 사람.", "You make sure everyone gets a spot in the shade."],
    sweeproute: ["남들 자는 새벽에도 길을 닦아 두는 사람.", "You clear the road while everyone else is still asleep."],
    boxpush: ["밀기 전에 한 번 더 보는 사람.", "You look once more before you push."],
    bazaarchange: ["뒷사람 몫까지 챙기는 사람.", "You always save some for the next person."],
    slidetoy: ["막히면 돌아갈 줄 아는 사람.", "You know when to go the long way around."],
    pourlab: ["어림짐작 대신 한 번 더 따져 보는 사람.", "You think it through once more instead of guessing."],
    lightsout: ["복잡한 판도 한 칸씩 차분히 끄는 사람.", "You calmly clear the messiest board one bulb at a time."],
    dotsbox: ["질 때도 웃으면서 한 판 더 하자는 사람.", "You smile and ask for another round even when you lose."],
    washrun: ["누구도 기다리게 두지 않게 일을 짜는 사람.", "You plan things so no one is left waiting."],
    rampmap: ["다른 사람 눈높이에서 길을 보는 사람.", "You see the road from someone else's eye level."],
    shelfsort: ["괜히 다 뒤엎지 않고 필요한 것만 고치는 사람.", "You fix only what needs fixing instead of tearing it all up."],
    oldsafe: ["작은 소리도 놓치지 않고 들어 주는 사람.", "You catch even the quietest sounds."],
    sangaji: ["한 수 앞을 조용히 내다보는 사람.", "You quietly see one move ahead."],
    centerslots: ["모두의 사정을 한 번에 들여다보는 사람.", "You see everyone's situation at once."],
    boxnet: ["겉만 보지 않고 한 번 더 뒤집어 보는 사람.", "You flip things over once more instead of judging the surface."],
    kidshuttle: ["누가 밖에서 오래 기다리지 않게 먼저 챙기는 사람.", "You make sure no one is left waiting outside."],
    banquet: ["모두가 지루하지 않게 흐름을 읽는 사람.", "You read the room so no one gets bored."],
    wifiplan: ["구석에 있는 사람까지 빠짐없이 챙기는 사람.", "You make sure no one in the corner gets left out."],
    truckload: ["다음 사람 수고까지 생각해서 쌓는 사람.", "You stack things with the next person in mind."],
    hangshow: ["빈 벽을 보면 뭐가 어울릴지 먼저 그려 보는 사람.", "You see what belongs on an empty wall before anyone else."],
    pcrprimer: ["작은 차이까지 꼼꼼히 맞춰 보는 사람.", "You check even the tiniest differences."],
    foodbank: ["모두가 굶지 않게 끝까지 챙기는 사람.", "You make sure no one goes without."],
    logicgate: ["복잡한 것도 참, 거짓으로 차분히 나눠 보는 사람.", "You calmly break even messy things into true and false."],
    robotarm: ["막히면 다른 각도로 돌아가는 사람.", "When blocked, you find another angle."],
    quakefind: ["흔들리는 와중에도 중심을 찾아내는 사람.", "You find the center even when everything shakes."],
    rankvote: ["한 표 한 표 끝까지 공정하게 세는 사람.", "You count every vote, fairly, to the end."],
    streambugs: ["작은 것도 허투루 보지 않는 사람.", "You never overlook the small things."],
    ciphernight: ["엉킨 것도 한 올씩 풀어내는 끈기 있는 사람.", "You untangle anything, one thread at a time."],
    groupslot: ["모두의 사정을 하나하나 챙기는 사람.", "You remember everyone's little constraints."],
    thinning: ["한발 물러서서 전체가 잘 자라게 하는 사람.", "You step back so everything around you can grow."],
    counterbal: ["모두에게 공평하게 돌아가게 끝까지 맞춰 보는 사람.", "You keep adjusting until it's fair for everyone."],
    pvarray: ["욕심내기 전에 한계부터 살피는 사람. 그래서 믿음이 가.", "You check the limits before you push. That's why people trust you."],
    centrifuge: ["무거운 일도 균형 잡아 차분히 해내는 사람.", "You keep things balanced even when they get heavy."],
    abtest: ["좋아 보이는 숫자 앞에서도 한 번 더 따져 보는 사람.", "You double-check even the numbers that look good."],
    mediate: ["누가 옳은지보다 왜 그런지를 먼저 듣는 사람.", "You listen for why before deciding who's right."],
    orienteer: ["돌아가는 길도 끝까지 같이 뛰어 주는 사람.", "You run the long way around with people, all the way."],
    linebalance: ["일의 순서를 한 번 더 따져 보는 사람.", "You think twice about the order of things."],
    langbuddy: ["낯선 사람이 덜 낯설게 느끼도록 옆에 서 주는 사람.", "You stand next to newcomers until things feel less strange."],
    scopebuild: ["같이 올려다보자고 먼저 말해 주는 사람.", "You're the one who says \"let's look up together.\""],
    marketlunch: ["남의 부탁을 자기 일처럼 꼼꼼히 챙기는 사람.", "You handle other people's requests as carefully as your own."],
    chiptest: ["막혀도 하나씩 바꿔 보며 끝까지 원인을 찾는 사람.", "You find the root cause by changing one thing at a time."],
    turtlebug: ["답을 바로 주지 않고 같이 찾아 주는 사람.", "You help people find the answer instead of just handing it over."],
    inknote: ["작은 고마움도 끝까지 찾아가 전해 주는 사람.", "You make sure even small thanks reach the right person."],
    journalclub: ["그럴듯한 말 앞에서 한 번 더 묻는 사람.", "You ask one more question when something sounds too neat."],
    anchovybox: ["헷갈릴 때 셋으로 나눠 차근차근 좁히는 사람.", "When things blur, you split them in three and narrow it down."],
    maker3d: ["어떻게 놓느냐로 결과가 바뀐다는 걸 아는 사람.", "You know the result depends on how you set things down."],
    folkgames: ["어른이 돼서도 놀 줄 아는 사람. 너랑 있으면 마당이 넓어져.", "Still knows how to play. Around you, any yard feels bigger."],
    lunchrush: ["정신없을 때 순서부터 정하는 사람. 너랑 있으면 줄이 줄어.", "In chaos, you sort out the order first. Lines get shorter around you."],
    mineral: ["겉만 보지 않고 속까지 긁어 보는 사람. 그래서 믿음이 가.", "You scratch past the surface. That's why I trust you."],
    liargame: ["거짓말은 서툰데 사람 마음은 잘 읽는 너.", "Bad at lying, great at reading people."],
    spectro: ["겹쳐 보이는 것도 꼭 한 번 더 들여다보는 사람.", "You always take a second, closer look at what seems to overlap."],
    janggi: ["한 수 앞을 보는 사람. 근데 나한텐 훈수 좀 덜 받아도 돼.", "You see one move ahead. You don't even need my coaching."],
    pipefix: ["끊긴 걸 하나씩 이어 주는 사람, 너랑 있으면 다 통했어.", "You reconnect what's broken, one piece at a time. With you, everything flowed."],
    flycross: ["겉으로 안 보이는 것까지 알아봐 준 사람, 너야.", "You saw what didn't show on the surface."],
    stoneskip: ["가라앉을 것 같은 날에도 너랑이면 한 번 더 튀어 올랐어.", "Even on sinking days, with you I bounced back one more time."],
    playlist: ["내 하루에 배경음악을 깔아 준 사람.", "You put a soundtrack under my days."],
    sikhye: ["좋은 건 늘 반으로 나눠 주던 너, 고마워.", "Thanks for always splitting the good stuff half and half."],
    kenken: ["복잡해 보여도 너랑 하나씩 지워 가면 답이 나왔어.", "However tangled it looked, crossing things out with you always led to the answer."],
    samul: ["너랑은 말 안 해도 장단이 맞았어.", "With you, we kept the rhythm without a word."],
    lockercode: ["내가 까먹은 것도 너는 같이 찾아 줬어.", "Even the things I forgot, you helped me find."],
    lasermaze: ["길이 막혀 보일 때도 너는 꼭 꺾어 갈 데를 찾더라.", "Even when the path looked blocked, you always found where to turn."],
    seatplan: ["어느 자리에 앉아도 네 옆이면 편했어.", "Wherever I sat, next to you was always comfortable."],
    ledcanopy: ["깜깜한 칸에 불 켜 주는 사람, 너는 늘 그랬어.", "You were always the one lighting up the dark squares."],
    geiger: ["어디 있는지 몰라 헤맬 때 네가 늘 방향을 짚어 줬어.", "Whenever I didn't know where to look, you pointed the way."],
    waterfilter: ["흐린 날 같은 마음도 너랑 있으면 한 층씩 맑아졌어.", "Even my murkiest days cleared up a layer at a time around you."],
    pancakesort: ["뒤죽박죽인 날에도 네가 한 번 뒤집어 주면 다 제자리였어.", "Even on jumbled days, one flip from you put everything back in place."],
    titration: ["너랑 있으면 딱 한 방울만큼 더 좋아져. 넘치지 않게.", "Every time with you is better by exactly one drop. Never overflowing."],
    waterrocket: ["물로켓처럼 네가 쏘아 올리면 나는 펌프 들고 따라갈게.", "Like that water rocket: you launch, I'll be right behind with the pump."],
    ledbadge: ["너는 딱 맞는 저항 같아. 넘치지도 모자라지도 않게 곁에 있어 줘.", "You're like the right resistor: never too much, never too little, just there."],
    paperbridge: ["가운데에 힘을 몰아 주던 다리처럼, 힘들 때 네가 가운데 있어 줬어.", "Like that bridge with its strength in the middle, you were there in the middle when things got heavy."],
    eggdrop: ["달걀 하나 지키려고 그렇게 진지했던 너라서, 나도 너한테 뭐든 맡길 수 있어.", "You were that serious about protecting one egg, so I'd trust you with anything."],
    jegi: ["제기 내기는 졌어도 같이 차던 아침은 내가 이긴 것 같았어.", "I may have lost the jegi bet, but those mornings felt like a win."],
    volleyscore: ["서브 순서 헷갈릴 때 옆에 있어 줘서 고마워. 너랑은 순서가 꼬여도 괜찮았어.", "Thanks for sitting beside me when the serve order got confusing. With you, a tangled order was fine."],
    midpoint: ["어디서 볼지 늘 공평하게 정해 줘서, 너랑 약속은 멀어도 안 멀었어.", "You always picked a fair place to meet, so plans with you never felt far."],
    snowshovel: ["눈길을 같이 내던 날처럼, 네가 있으면 길이 덜 미끄러웠어.", "Like the day we cleared the snow together, the road was always less slippery with you."],
    sweetpotato: ["드럼통 앞에서 손 녹이며 같이 웃던 겨울 저녁, 그게 제일 따뜻했어.", "Warming our hands at the drum and laughing on that winter evening, that was the warmest I've been."],
    friendpitch: ["내가 떨 때마다 솔직하게, 근데 아프지 않게 말해 줘서 고마웠어.", "Thanks for always being honest when I was nervous, without making it hurt."],
    choir: ["네 옆에서 노래하면 내 음도 제자리를 찾는 것 같았어.", "Singing next to you, my notes always seemed to find their place."],
    woodshop: ["같이 두 번 재고 한 번 자른 날처럼, 너랑은 서두르지 않아도 돼서 좋았어.", "Like that day we measured twice and cut once, I never had to rush with you."],
    jokgu: ["족구장에서 눈빛만 봐도 통하던 거, 졸업해도 안 잊을 거야.", "How we read each other with one look on the jokgu court, I won't forget it."],
    water: ["다음 마라톤은 우리가 뛰고, 급수대에서 서로 컵 건네주자.", "Next marathon, let's run it and hand each other cups."],
    magic: ["그 카드 마술 비밀, 언젠가는 알려 줄 거지?", "You'll tell me the secret of that card trick someday, right?"],
    drone: ["다음엔 네 드론으로 우리 둘 사진도 위에서 찍어 줘.", "Next time, shoot the two of us from above with your drone."],
    briquette: ["추운 날 새벽에 같이 연탄 나르던 거, 그게 제일 따뜻한 기억이야.", "Hauling briquettes together on that freezing morning is my warmest memory."],
    prompter: ["다음 공연도 막 뒤에 네가 있으면 좋겠어.", "I hope you're in the wings for the next show too."],
    repaircafe: ["너랑 공구 들고 있으면 못 고칠 게 없을 것 같아.", "With you and a toolbox, I feel like nothing's unfixable."],
    clothswap: ["옷 고르는 눈은 네가 최고야. 다음 장터도 같이 가자.", "You've got the best eye for clothes. Let's hit the next swap together."],
    festmc: ["축제 사회 볼 때 너 진짜 다른 사람 같았어. 멋있더라.", "You were like a different person MCing the festival. So cool."],
    seatsave: ["시험 전날 아침 일곱 시에 도서관 자리 맡아 준 거 평생 기억할게.", "I'll never forget you saving me a library seat at 7 a.m. before the exam."],
    grill: ["고깃집에서 늘 집게 잡아 줘서 고마워. 다음엔 내가 구울게. 아마도.", "Thanks for always taking the tongs at BBQ. Next time I'll grill. Probably."],
    bikepath: ["갑천 자전거길 또 가자. 이번엔 습지에서 오래 쉬자.", "Let's ride the Gapcheon path again. Longer break at the wetland this time."],
    seniorgrad: ["졸업식에 와 준 거, 꽃까지 딱 내 취향이라 놀랐어.", "You came to my graduation, and the flowers were exactly my taste. I was amazed."],
    urpconf: ["학술대회 포스터 앞에서 떨지 않고 설명하던 너, 진짜 연구자 같았어.", "At the conference poster you explained it all without shaking. You looked like a real researcher."],
    archery: ["활터에서 '활 배웁니다' 하던 네 목소리, 은근히 멋있었어.", "Your voice saying 'I'm here to learn the bow' at the range was kind of cool."],
    gapyear: ["내가 제일 흔들릴 때 옆에 있어 준 사람. 그게 너야.", "The one who stayed by me when I was shakiest. That's you."],
    stonetower: ["돌탑에 빈 소원, 아직 비밀이지만 너도 들어 있어.", "The wish I made on the stone tower is still a secret, but you're in it."],
    foodbooth: ["축제 부스 마감하고 남은 떡볶이 나눠 먹던 거, 그게 축제 제일 맛있는 순간.", "Splitting leftover tteokbokki after closing the booth. Best moment of the festival."],
    jacket: ["과잠 입을 때마다 네가 단톡에서 치수 물어보던 거 생각나.", "Every time I wear the jacket I remember you asking sizes in the group chat."],
    drive: ["조수석에서 본 너는 생각보다 진지하더라. 핸들 잡으면 사람이 바뀌어.", "From the passenger seat you looked so serious. Hands on the wheel, a different person."],
    mycold: ["아플 때 와 준 사람은 잊히지가 않더라.", "You never forget who showed up when you were sick."],
    birding: ["물가에서 새 보면서 소곤소곤 얘기하던 거, 그게 제일 조용한 수다였어.", "Whispering by the water while we watched birds. Quietest chat we ever had."],
    candle: ["향초 냄새 맡을 때마다 네 생각 나. 진짜로.", "Every time I smell that candle I think of you. Really."],
    snowball: ["눈 오면 또 연못에서 붙자. 이번엔 내가 이긴다.", "Next snow, pond rematch. I'm winning this time."],
    kayak: ["여름에 또 카약 타자. 이번엔 내가 앞자리.", "Kayak again next summer. I get the front seat."],
    hoops: ["농구 또 하자. 이번엔 내가 슛 쏠게.", "Let's run hoops again. I'm taking the shots this time."],
    gyeryong: ["내년 단풍철에도 계룡산 가자. 이번엔 더 일찍 나서고.", "Gyeryongsan again next fall. Earlier start this time."],
    whereami: ["'나 어디게' 또 하자. 이번엔 진짜 어려운 데 갈 거야.", "Let's play where-am-I again. I'm picking somewhere really hard."],
    ticket: ["8시 정각에 같이 좌석 잡던 거, 우리 둘 다 손 떨렸잖아.", "Grabbing seats at 8:00 sharp together, both our hands were shaking."],
    petsit: ["우리 고양이 사흘 밥 챙겨 준 거, 걔도 너 알아보더라.", "You fed my cat for three days. It recognizes you now."],
    seehome: ["늦은 밤에 우리 동네까지 같이 와 준 거 안 잊을게.", "I won't forget you riding all the way to my neighborhood that night."],
    wakecall: ["시험날 아침에 깨워 줘서 고마워. 그 목소리가 알람보다 셌어.", "Thanks for the exam-morning call. Your voice beat any alarm."],
    sejong: ["세종 옥상정원 해설 시간 맞춘 거 네 계획 덕분이야.", "We made the rooftop garden walk because of your plan."],
    yearparty: ["송년회 총무 고생했어. 상장 문구 네가 다 쓴 거 알아.", "Thanks for hosting the year-end party. I know you wrote every award yourself."],
    jangtae: ["장태산 숲에서 김밥 바꿔 먹은 거, 그리고 출렁다리. 너랑 가서 좋았어.", "Swapping gimbap in the Jangtaesan forest, and that bridge. Glad it was with you."],
    skypark: ["대동 언덕에서 벽화 보고 길 찾던 거, 고양이 그림 따라간 건 네 생각이었지. 정답이었어.", "Finding the way up Daedong hill by the murals. Following the painted cats was your idea. It worked."],
    picnic: ["엑스포 잔디에서 먹은 도시락, 사과 토끼 모양이 아직 생각나.", "That lunchbox on the Expo lawn. I still remember the apple bunnies."],
    friendrace: ["회장 선거 때 포스터 같이 붙여 준 거, 당선보다 그게 더 기억나.", "You helping me put up campaign posters. I remember that more than the result."],
    tramwork: ["떡집 소개 글 쓰라고 할 때는 귀찮았는데, 줄 선 거 보니까 뿌듯하더라.", "Writing that rice cake shop post felt like a chore, but seeing the line made me proud."],
    exhibit: ["네 사진전 방명록에 제일 크게 이름 쓴 사람, 나야.", "The biggest name in your photo show guestbook? Mine."],
    comic: ["만화카페 다락에 나란히 누워 각자 읽던 오후, 말 안 해도 편했어.", "That afternoon side by side in the comic cafe loft, reading our own books. Comfortable without words."],
    billiards: ["노은 당구장에서 각도 재느라 한참 서 있던 네 모습, 진지해서 웃겼어.", "You standing forever measuring angles at the Noeun hall. So serious, so funny."],
    citytour: ["시티투어 버스 2층 맨 앞자리, 우리 둘이 관광객 같았지.", "Front seats on the top deck of the tour bus. We looked like total tourists."],
    wedding: ["사촌 형 결혼식에 같이 와 준 거, 혼자였으면 진짜 어색했을 거야.", "Thanks for coming to my cousin's wedding. Alone it would've been so awkward."],
    badminton: ["갑천 둔치에서 같이 복식 친 새벽, 땀 식히며 본 강물이 기억나.", "That dawn doubles game by the Gapcheon, and the river while we cooled off."],
    bath: ["목욕탕 갔다 나와서 바나나우유 마시던 날, 그게 제일 대전 같았어.", "Banana milk after the bathhouse. That day felt the most Daejeon of all."],
    tea: ["찻집에서 나를 손님으로 불러 준 거 좋았어. 차 맛도 좋았고.", "Loved being your guest at the tea house. The tea was great too."],
    museum: ["과학관에서 퀴즈 다 맞히던 너, 옆에서 보는데 웃겼어.", "Watching you ace every museum quiz was hilarious."],
    djbooth: ["수요일 밤 라디오에서 내 신청곡 나온 거, 아직 녹음해 뒀어.", "I still have the recording of my request on your Wednesday night show."],
    meetplan: ["단톡방 약속은 늘 네가 잡아 줬지. 덕분에 주말이 덜 심심했어.", "You always set up our weekend plans. Weekends were way less boring thanks to you."],
    gym: ["운동 친구 해 줘서 고마워. 네가 나오는 요일엔 빠질 수가 없더라.", "Thanks for being my gym buddy. I couldn't skip on your days."],
    climb: ["클라이밍장에서 베타 알려 준 거 고마워. 다음 등급도 같이 깨자.", "Thanks for the beta at the climbing gym. Let's crack the next grade together."],
    zoo: ["동물원에서 내 취향 딱 맞춰 준 거 아직도 고마워. 다음엔 내가 코스 짤게.", "Thanks for planning that zoo day around what I like. Next time I'll plan."],
    piano: ["역에서 피아노 치던 사람이 너라니. 다음엔 내가 옆에서 넘겨 줄게.", "That was you on the station piano? Next time I'll turn the pages."],
    timecapsule: ["벚나무 아래 타임캡슐에 넣은 쪽지, 그때 뭐라고 썼는지 벌써 궁금해.", "I already wonder what I wrote in that note under the cherry tree."],
    busphoto: ["버스 창밖 사진 보내 준 거, 그 동네 지날 때마다 생각나.", "I think of the window photo you sent every time I pass that neighborhood."],
    countdown: ["새해를 너랑 같이 세서, 올해는 시작부터 든든했어.", "Counting in the new year with you made this year feel steady from the start."],
    course: ["네가 짠 나들이 코스, 내가 뭘 좋아하는지 다 알고 짠 것 같았어.", "The outing route you planned felt like you knew exactly what I like."],
    bungeo: ["추운 날 내 취향 붕어빵 사다 준 거, 그 봉지 아직 기억나.", "You brought me my favorite buns on a cold day. I still remember that paper bag."],
    abroad: ["멀리 있을 때 보내 준 엽서 답장, 다 모아 뒀어. 힘들 때마다 꺼내 봤어.", "I kept every postcard reply you sent while I was away. I read them whenever things got hard."],
    xmaseve: ["이브에 원도심 같이 걸은 거, 올해 제일 따뜻한 밤이었어.", "Walking downtown with you on Christmas Eve was the warmest night of the year."],
    plog: ["토요일 아침에 같이 쓰레기 주우면서 뛴 거, 이상하게 기분 좋더라.", "Jogging and picking up litter with you on Saturday morning felt oddly great."],
    outfit: ["네가 골라 준 옷, 아직도 중요한 날엔 그거 입어.", "I still wear the outfit you picked on big days."],
    endline: ["아무 버스나 타고 종점 간 날, 길 잃은 게 제일 재밌었어.", "The day we rode to the end of the line, getting lost was the best part."],
    citysong: ["버스 탈 때마다 녹음기 들어 준 거 알아. 그 노래 반은 네 거야.", "I know you held up that recorder on every ride. Half that song is yours."],
    friendrun: ["새벽에 같이 뛰어 준 거, 결승선에서 네 목소리 들은 거 잊지 못해.", "I won't forget you running with me at dawn, or hearing your voice at the finish line."],
    popup: ["내 팝업 카페 같이 열어 준 거, 그날 컵 아직도 써. 진짜 고마워.", "Thanks for opening my pop-up cafe with me. I still use the cup from that day."],
    knit: ["네가 떠 준 목도리, 올겨울 내내 하고 다녔어. 진짜 따뜻했어.", "I wore the scarf you knit all winter. It was so warm."],
    hotpot: ["그날 전골 진짜 맛있었어. 내 취향 재료 넣어 준 거 다 알아.", "That hotpot was so good. I know you added my favorite on purpose."],
    sled: ["눈썰매 시합 또 하자. 다음엔 어묵 내가 살 일 없을 거야.", "Let's race sleds again. Next time I won't be the one buying fish cakes."],
    skate: ["빙상장에서 손 꼭 잡아 준 거 고마워. 넘어질 때도 같이였지.", "Thanks for holding my hand at the ice rink. We even fell together."],
    observatory: ["천문대에서 같이 본 별 기억나? 너 초점 진짜 잘 맞추더라.", "Remember the stars at the observatory? You're great with that focus knob."],
    hoodMeet: ["우리 동네에서 너 마주칠 때마다 반가웠어. 단골집 또 가자.", "Always happy to bump into you in my neighborhood. Let's hit my spot again."],
    dongji: ["동지에 사 준 팥죽 진짜 따뜻했어. 새알심 세던 거 생각난다.", "That solstice porridge was so warming. I still remember us counting rice balls."],
    peaks: ["정상에서 네가 찍어 준 사진, 아직도 프로필이야.", "The summit photo you took of me is still my profile picture."],
    typhoon: ["태풍 날 정전됐을 때 네가 한 이야기, 무서워서 아직도 생각나.", "The story you told during the typhoon blackout still creeps me out."],
    candy: ["3월에 받은 사탕 꾸러미, 그때 우리 아직 어색했는데 고마웠어.", "That candy pack in March, back when we barely knew each other. It meant a lot."],
    sticks: ["11월 11일에 준 간식 아직 하나 남겨 뒀어. 아까워서.", "I still have one of those Nov 11 snacks. Too precious to eat."],
    handletter: ["네 손편지 책상 앞에 붙여 놨어. 시험 기간마다 읽어.", "Your letter is taped above my desk. I read it every exam period."],
    busfriend: ["버스에서 마주쳤을 때 같이 걸어 줘서 고마워. 그날 기분 꿀꿀했는데 나아졌어.", "Thanks for walking with me when we ran into each other on the bus. I was feeling down that day."],
    suneung: ["새벽 수능 응원 같이 가 줘서 고마워. 추웠는데 이상하게 뿌듯했어.", "Thanks for coming to the dawn exam cheer. It was cold, but weirdly satisfying."],
    missyou: ["바빠도 약속 지켜 줘서 고마워. 그날 밥 진짜 맛있었다.", "Thanks for keeping our meal promise even when you were busy. That meal was great."],
    friendpet: ["고양이 입양 같이 가 준 거 평생 기억할게. 걔도 너 좋아해.", "I'll never forget you coming with me to adopt. The cat likes you too."],
    weekendvote: ["단톡방 투표에서 내 편 들어 줘서 고마워. 그 주말 진짜 재밌었다.", "Thanks for backing my pick in the group poll. That weekend was great."],
    bowling: ["볼링 같이 쳐 줘서 고마워. 네 공 휘는 거 아직도 신기해.", "Thanks for bowling with me. Still amazed how your ball curves."],
    camping: ["캠핑 데려가 줘서 고마워. 그날 모닥불 앞에서 한 얘기 아직 기억해.", "Thanks for taking me camping. I still remember what we talked about by the fire."],
    boknal: ["복날 삼계탕 사 준 거 고마워. 그 집 줄 진짜 길었는데.", "Thanks for the boknal samgyetang. That line was so long."],
    daeboreum: ["대보름에 더위 판 거 아직 안 잊었다. 올여름 진짜 더웠어.", "I haven't forgotten you selling me your heat on Daeboreum. This summer WAS hot."],
    parentsDay: ["어버이날에 같이 선물 골라 준 거, 우리 엄마도 고맙대.", "My mom says thanks too, for helping me pick that Parents' Day gift."],
    docent: ["미술관에서 너 해설할 때 맨 앞줄에 있었던 거, 내가 제일 자랑스러웠어.", "Standing in the front row at your museum tour, I was the proudest one there."],
    concert: ["호숫가 돗자리에서 같이 들은 음악회, 그 저녁 바람까지 기억나.", "That concert on the lakeside mat, I even remember the evening breeze."],
    auction: ["노은 시장 수레 같이 끈 날 기억나? 사과 하나씩 들고 걸었잖아.", "Remember hauling that cart at Noeun market? We walked off each holding an apple."],
    recipe: ["반찬 나눔 날 같이 골목 돈 거 좋았어. 그 할머니 손 따뜻했지.", "I loved walking the alley with you on sharing day. That grandma's hands were so warm."],
    puffer: ["장날에 다 같이 뻥이요 외친 거, 귀는 멍했지만 최고였어.", "Shouting \"Pop coming!\" together on market day. Ears ringing, but the best."],
    familyShop: ["우리 가게 도와준 날 엄마가 아직도 네 얘기 해. 다음에 또 오래.", "My mom still talks about the day you helped at our shop. She says come again."],
    diary: ["교환일기 마지막 쪽 아직도 가끔 펴 봐. 네 글씨 알아보는 사람은 나밖에 없을걸.", "I still open the last page of our exchange diary sometimes. I'm probably the only one who can read your handwriting."],
    storytime: ["도서관에서 부엉이 소리 같이 낸 거 잊지 마. 아이들이 아직도 따라 한대.", "Don't forget us hooting together at the library. The kids still do it, apparently."],
    cheer: ["그날 응원 와 준 거 아직도 생각나. 객석에서 네 얼굴 찾았어.", "I still think about you coming to cheer that day. I looked for your face in the crowd."],
    mockInterview: ["면접 연습 도와준 거 진짜 고마워. 네 조언 아직 메모장에 있어.", "Thanks for the interview practice. Your advice is still in my notes."],
    interviewResult: ["면접 연습 도와준 거 진짜 고마워. 네 조언 아직 메모장에 있어.", "Thanks for the interview practice. Your advice is still in my notes."],
    sciFest: ["과학 축제 부스에서 애들한테 둘러싸인 너, 진짜 선생님 같았어.", "Surrounded by kids at the festival booth, you looked like a real teacher."],
    blood: ["같이 헌혈하고 주스 마신 거, 이상하게 좋은 추억이야.", "Giving blood and sharing juice is a strangely good memory."],
    invite: ["놀자고 하면 늘 와 줘서 고마워. 다음 학기도 부를게!", "Thanks for always showing up when I asked. I'll keep inviting you!"],
    bagGift: ["네가 준 선물 아직 책상 위에 있어. 고마워.", "The gift you gave me is still on my desk. Thank you."],
    gift: ["네가 준 선물 아직 책상 위에 있어. 고마워.", "The gift you gave me is still on my desk. Thank you."],
    spat: ["한 번 투닥거렸지만 그래서 더 친해진 것 같아.", "We had our spat, but I think it made us closer."],
    reconcile: ["한 번 투닥거렸지만 그래서 더 친해진 것 같아.", "We had our spat, but I think it made us closer."],
    team: ["팀플 밤샘 같이 버텨 줘서 고마워. 너 없었으면 못 냈어.", "Thanks for surviving the team project all-nighters with me. Couldn't have done it without you."],
    study: ["같이 공부한 덕에 시험 버텼다. 다음 학기도 스터디 콜?", "Studying together got me through exams. Study group again next term?"],
    pickup: ["막차 놓친 날 데리러 와 준 거 절대 안 잊어.", "I'll never forget you coming to get me when I missed the last bus."],
    homeDinner: ["우리 부모님이 너 또 오래. 반찬 싸 둔대.", "My parents want you back. They're packing side dishes already."],
    surpriseParty: ["깜짝 파티 준비한 거 들켰지만 그래도 감동이었어.", "I saw the surprise party coming, but I was still moved."],
    running: ["같이 뛴 저녁들 덕에 이번 학기 버텼어.", "Our evening runs got me through this term."],
    doubleBook: ["셋이 같이 놀았던 그날 저녁, 의외로 최고였지?", "That evening the three of us hung out turned out to be the best, right?"]
  };
  const GENERIC = [["이번 학기도 고마웠어. 다음 학기에도 잘 부탁해!", "Thanks for this term. Here's to the next one!"], ["복도에서 마주칠 때마다 반가웠어. 밥 한번 더 먹자.", "Always nice running into you in the hall. Let's grab another meal."], ["너 덕분에 학교 다닐 맛이 났어.", "You made school worth showing up for."]];
  let S = { cur: {}, papers: {}, unread: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { cur: o.cur || {}, papers: o.papers || {}, unread: o.unread ?? null }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };

  K.onBuilt(() => {
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    K.on("bondPts", e => {
      if (!e?.id || !(e.n > 0)) return;
      const f = S.cur[e.id] = S.cur[e.id] || {}, w = e.why || "etc";
      f[w] = (f[w] || 0) + e.n; save();
    });
    function make(sem) {
      const rows = Object.entries(S.cur).map(([id, f]) => {
        const tot = Object.values(f).reduce((a, b) => a + b, 0);
        const top = Object.entries(f).filter(([w]) => LINES[w]).sort((a, b) => b[1] - a[1])[0];
        return { id, tot, key: top ? top[0] : null };
      }).filter(r => r.tot > 0).sort((a, b) => b.tot - a.tot).slice(0, 6);
      S.cur = {};
      if (!rows.length) { save(); return null; }
      S.papers[sem] = rows.map((r, i) => [r.id, r.key, i]); S.unread = sem; save();
      K.toast?.(L("📜 친구들이 쓴 학기말 롤링페이퍼가 도착했어요. 휴대폰 📜에서 봐요.", "📜 Your friends' end-of-term rolling paper arrived. Check 📜 on your phone."), true);
      K.emit("rollingPaper", { sem, n: rows.length });
      return S.papers[sem];
    }
    K.on("endTerm", e => make(e?.sem ?? Object.keys(S.papers).length));
    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "rollingpaper"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(sem) {
      const sems = Object.keys(S.papers).map(Number).sort((a, b) => b - a);
      sem = sem ?? sems[0];
      const parts = [el("h2", null, L("📜 학기말 롤링페이퍼", "📜 End-of-term rolling paper"))];
      if (!sems.length) parts.push(el("p", null, L("종강하면 친구들이 한 줄씩 적어 줘요. 이번 학기에 함께한 일이 쌓이는 중!", "At the end of term your friends each write a line. This term's memories are piling up!")));
      else {
        if (S.unread === sem) { S.unread = null; save(); }
        if (sems.length > 1) { const tabs = el("div"); tabs.style.cssText = "display:flex;flex-wrap:wrap;gap:4px"; for (const s of sems) { const b = btn(`${s === sem ? "✅ " : ""}${L(`${s + 1}학기`, `Term ${s + 1}`)}`, () => open(s)); b.dataset.sem = s; tabs.append(b); } parts.push(tabs); }
        const box = el("div"); box.style.cssText = "background:#f7f1e3;color:#3b3024;border-radius:10px;padding:10px;margin-top:6px";
        for (const [id, key, i] of S.papers[sem] || []) {
          const line = key && LINES[key] ? LINES[key] : GENERIC[(i + id.length) % GENERIC.length];
          const p = el("p", null, `${emo(id)} ${P(line)}`); p.style.cssText = `margin:6px 0;transform:rotate(${(i % 2 ? 1 : -1) * 0.6}deg)`; p.dataset.from = id;
          const sig = el("div", null, `- ${nm(id)}`); sig.style.cssText = "text-align:right;font-size:12px;color:#7a6a55";
          box.append(p, sig);
        }
        parts.push(box);
      }
      frame(parts);
    }
    K.rollingPaper = { open, make, get cur() { return S.cur; }, get state() { return S; } };
  });
})();
