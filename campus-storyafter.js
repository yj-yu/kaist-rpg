/* campus-storyafter.js: 📬 그 뒤 소식. 끝낸 시내 이야기의 인물이 열흘쯤 뒤 짧은 소식을 보낸다(알림 한 번, 기록장 한 줄). 이야기가 끝나도 동네 사람들의 삶은 이어진다.
   - 이야기 모듈의 끝 이벤트(done)를 받으면 그날을 적어 두고, 10일 뒤 9~21시에 한 번 알림.
   - 대상: 대전역 쪽방 골목 이름 문패(doorName), 신성 별 보는 한 시간(darkHour), 관저 할머니의 알림장(granNote), 송촌 물 밑의 마을 지도(lakeVillage), 갈마 열여덟의 첫 방(firstRoom), 유성 인생 사진 찍는 날(lifePhoto), 가양 마지막 운동회(lastClass), 노은 열두 장독(jangDok), 관평 일요일 크리켓(cricketField), 은행동 대보름 줄다리기(tugRope), 유성 올빼미 버스(owlBus), 노은 다시 찍는 명함(jobCard), 둔산 라이더 쉼터(riderRest), 대전역 빈집 앞 꽃밭(flowerGate), 중구 골목 소리 지도(alleySound), 용전 초록불 서른두 초(longGreen), 관평 공원 시간표(gateBall), 탄방 늦게 배운 글씨(poemWall), 도안 담장 쪽문(sideGate), 송촌 정류장 새 이름(newStop), 갈마 한 글자씩 족자(scrollGift), 은행동 박스 정거장(boxStop), 유성 장날 칼갈이(knifeGrind), 중앙시장 칠판 가격표(priceTag), 관평 열린 공장(openFactory), 탄방 노란 길(braillePath), 도룡 왜요 우체통(whyBox), 도안 단지 방송(villageCast), 보문산 하모니카(harmonica), 송촌 옥상 영화(rooftopFilm), 갈마 부스 책방(phoneBooth), 터미널 대합실(terminalPiano), 선화 은행나무 골목(ginkgo), 노은역 약국(umbrellaBin), 도룡 놀이터(dictation), 터미널 편의점(nightExam), 도안 체육센터(firstSwim), 관평 어린이 신문(kidPaper), 중앙시장 솜틀집(cottonQuilt), 중구 작은 도서관(touchBook), 탄방 아파트(bansang), 유성 수선집(bojagi), 갈마 자전거포(shareBike), 송촌 태권도장(poomsae), 노은 포장마차(handTalk), 레코드 가게(recordShop), 떡집(tramwork), 라디오(oldRadio), 엽서(postcards), 구두 부스(shoeBooth), 방앗간(oilMill), 세탁소(laundrySuit), 옥상 꿀벌(rooftopBees), 약수터(morningClub), 시계방(watchShop), 공단 식당(canteen), 극장 간판(cinemaSign), 족욕장(footBath), 불빛 신호(blinkLight), 책 버스(bookBus), 씨앗(oldSeeds), 탁구(pingClub), 집배원(lastRoute), 발표회(recital), 경비원님(nightGuard), 연(kiteMaker), 첼로(cellist, 연주회에 갔을 때).
   이벤트 storyAfter {id}
   API: KRPG.storyAfter = {due(), deliver(id), NEWS, state}  저장 "kaist.storyafter.v1"  끄기 ?storyafter=0, 시험 ?storyafterday=n(기다릴 날) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]storyafter=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), P = a => L(a[0], a[1]);
  const KEY = "kaist.storyafter.v1", WAIT = +((location.search.match(/[?&]storyafterday=(\d+)/) || [])[1] ?? 10);
  // [이벤트, 끝 판정, 이모지, 소식]
  const NEWS = {
    tramwork: ["tramwork", e => e?.done, "🍡", ["솔떡방 명순 사장님: \"가림막에 붙인 박스 안내판, 구청에서 사진 찍어 갔어요. 공사장 옆 가게 안내 본보기래요.\"", "Myeongsun from the rice cake shop: \"The district office photographed our cardboard sign. They're using it as an example for shops near construction.\""]],
    oldseeds: ["oldSeeds", e => e?.done, "🫘", ["씨앗 할아버지 문자: \"텃밭 아이들이 씨앗을 또 받았대. 이제 서른 해 안 기다려도 돼.\"", "Text from the seed grandpa: \"The garden kids saved seeds again. Nobody has to wait thirty years now.\""]],
    bookbus: ["bookBus", e => e?.done, "🚐", ["책 버스 기사님: \"십 년 늦은 반납이 또 왔어. 이번엔 쪽지에 '책 버스 이름 보고 용기 냈어요'래.\"", "The book bus driver: \"Another ten-year-late return. This note says 'The bus's new name gave me courage.'\""]],
    blinklight: ["blinkLight", e => e?.done, "🪔", ["갈마동 아이: \"대학생 쌤! 할머니가 신호 새로 만들었어요. 동그라미 두 번은 '쌤 보고 싶다'래요.\"", "The Galma-dong kid: \"College teacher! Grandma made a new signal. Two circles means 'miss the teacher'.\""]],
    footbath: ["footBath", e => e?.done, "🩴", ["족욕장 할아버지: \"손녀가 이번엔 자기가 대회 나간대. 나는 응원단장이야.\"", "The foot bath grandpa: \"My granddaughter is entering a race herself now. I'm head of the cheer squad.\""]],
    cinemasign: ["cinemaSign", e => e?.done, "🪜", ["간판 화가 할아버지: \"붓 놓는다더니 동네 떡볶이집 간판을 또 그렸어. 손이 심심해서.\"", "The sign painter: \"Said I'd put the brush down, but I painted the tteokbokki shop's sign. Idle hands.\""]],
    canteen: ["canteen", e => e?.done, "🍛", ["공단 식당 사장님: \"모두의 반찬이 제육보다 먼저 떨어져. 반장님이 제일 많이 먹어.\"", "The canteen owner: \"Everyone's side dish runs out before the spicy pork now. The foreman eats the most.\""]],
    watchshop: ["watchShop", e => e?.done, "🕰️", ["시계방 할아버지: \"제자가 이제 나보다 빨라. 나는 커피 담당이야. 들르면 한 잔 줄게.\"", "The watchmaker: \"The apprentice is faster than me now. I'm on coffee duty. Stop by for a cup.\""]],
    morningclub: ["morningClub", e => e?.done, "🤸", ["약수터 회장 할아버지: \"요즘 출석 수첩이 모자라. 새로 한 권 샀어. 학생 이름 맨 앞에 적어 놨다.\"", "The spring club president: \"The attendance book ran out. Bought a new one. Your name's on the first line.\""]],
    rooftopbees: ["rooftopBees", e => e?.done, "🐝", ["노은 꽃집 사장님: \"학원 애들이 이제 벌 이름을 지어 줘요. 여왕벌은 원장님 이름이래.\"", "The Noeun florist: \"The academy kids name the bees now. The queen is named after the director.\""]],
    laundrysuit: ["laundrySuit", e => e?.done, "👔", ["가양동 세탁소 사장님: \"정장 빌려 간 학생이 붙었대. 떨어져도 웃으랬더니 붙어서 웃더라.\"", "The Gayang laundry owner: \"The student who borrowed the suit got in. Told them to smile if they failed, they came back smiling anyway.\""]],
    oilmill: ["oilMill", e => e?.done, "🫙", ["송촌 방앗간 손녀: \"할아버지가 매일 출근해요. 은퇴하신 거 맞나 몰라. 학생 병, 비면 들고 와요.\"", "The Songchon mill's granddaughter: \"Grandpa still comes in every day. Not sure he really retired. Bring your bottle when it's empty.\""]],
    shoebooth: ["shoeBooth", e => e?.done, "👞", ["시청역 구두 수선 사장님: \"새 부스에 손님이 두 배야. 구청 직원도 구두 고치러 왔어. 학생 운동화는 아직 멀쩡해?\"", "The City Hall shoe repairman: \"Twice the customers at the new booth. Even the district clerk came in. Your sneakers holding up?\""]],
    postcards: ["postcards", e => e?.done, "✉️", ["신성동 문방구 할머니: \"은지가 답장을 보냈대. 다음 달에 셋이 과학 공원 열차 탄다네. 학생 엽서는 부쳤어?\"", "The Sinseong-dong shop owner: \"Eunji wrote back. The three of them are riding the science park train next month. Did you mail your card yet?\""]],
    expopass: ["expoPass", e => e?.done, "🎫", ["도룡 도윤: \"제 여권 열 칸 채웠어요! 할머니가 다음엔 같이 과학관 가재요.\" 사진 속 수첩이 그림으로 빼곡하다.", "Doyun from Doryong: \"I filled ten pages in my passport! Grandma says next time we all go to the science museum.\" The notebook in the photo is packed with drawings."]],
    doorname: ["doorName", e => e?.done, "🪟", ["대전역 뒤 공 선생님: \"번호로 남겠다던 칸 중에 넷이 문패를 더 주문했어. 제자가 기계를 다시 돌린대. 동네 결혼식 청첩장도 찍기로 했고.\"", "Gong from behind Daejeon Station: \"Four of the ones who kept their numbers ordered nameplates after all. My apprentice is running the press again, and we're printing a neighborhood wedding invitation too.\""]],
    darkhour: ["darkHour", e => e?.done, "🌌", ["신성동 은솔이: \"옆 단지도 별 보는 시간 한대요. 선생님이 제 별자리 숙제를 교실 뒤에 붙였어요. 김밥자리 때문에요.\"", "Eunsol in Sinseong: \"The next complex is doing a stargazing hour too. My teacher pinned my constellation homework on the back wall. Because of the Gimbap constellation.\""]],
    grannote: ["granNote", e => e?.done, "🫶", ["관저 예솔이 할머니: \"손주 키우는 사람 모임이 아홉이 됐어. 이번 학기엔 내가 단체방 반장이야.\"", "Yesol's grandma in Gwanjeo: \"The grandparents' group is up to nine. This term I'm the one running the group chat.\""]],
    lakevillage: ["lakeVillage", e => e?.done, "💧", ["송촌 탁 할아버지: \"청주 사는 옛 이웃이 지도를 보고 찾아왔어. 마흔여섯 해 만이야. 우물이 둘이었던 게 맞대.\"", "Grandpa Tak in Songchon: \"An old neighbor from Cheongju saw the map and came to find me. Forty-six years. They say there really were two wells.\""]],
    firstroom: ["firstRoom", e => e?.done, "🥄", ["갈마 하늬: \"반찬가게에서 주말 알바 시작했어요. 이번엔 계약서부터 썼어요. 보육원 동생이 다음 달에 나오는데, 제가 전구 갈아 주기로 했어요.\"", "Hanui from Galma: \"I started weekend shifts at the side-dish shop. Contract first, this time. A kid from the home is moving out next month, and I'm going to change their light bulb.\""]],
    lifephoto: ["lifePhoto", e => e?.done, "🧓", ["유성 사진관 하 사장님: \"봄에 닫으려다 한 해 더 하기로 했어. 인생 사진 날 신청이 마흔 명 밀렸거든.\"", "Ha from the Yuseong studio: \"I was going to close in spring, but I'm staying one more year. Forty people are waiting for Best Photo Day.\""]],
    lastclass: ["lastClass", e => e?.done, "🧑‍🏫", ["가양 언덕 학교 표 교장 선생님: \"투표에서 마을 도서관이 이겼어. 3학년 2반 교실이 어린이 열람실이 된대. 1기 할머니가 첫 대출자야.\"", "Principal Pyo from the Gayang hilltop school: \"The village library won the vote. Grade three, room two becomes the kids' reading room. The grandma from class one is the first borrower.\""]],
    jangdok: ["jangDok", e => e?.done, "🧂", ["노은 옥 할머니: \"옆 동 사람이 장독 뚜껑을 나보다 먼저 열어. 올해 된장은 열다섯 집이 나눠 먹었어.\"", "Grandma Ok in Noeun: \"The neighbor from the next building opens the lids before I do now. Fifteen households shared this year's doenjang.\""]],
    cricketfield: ["cricketField", e => e?.done, "🏏", ["관평 공단 비카스 씨: \"야구 동호회랑 섞어서 리그를 만들었어요. 오 사장님이 제일 잘 쳐요. 팔은 아직 접지만.\"", "Bikash from the Gwanpyeong factories: \"We started a mixed league with the baseball club. O is our best hitter, though they still bend their elbow.\""]],
    tugrope: ["tugRope", e => e?.done, "🥁", ["은행동 한복집 방 사장님: \"차 없는 토요일 해 보니 신발 가게 손님도 줄지 않았대. 내년 줄은 아이들이 꼰대.\"", "Bang from the Eunhaeng-dong hanbok shop: \"Car-free Saturdays didn't hurt the shoe shop after all. The kids are twisting next year's rope.\""]],
    owlbus: ["owlBus", e => e?.done, "🦉", ["유성 대리운전 추 기사님: \"올빼미 1에 하루 쉰 명이 타요. 둔산 쪽 올빼미 2도 시범 운행 들어간대요.\"", "Driver Chu from Yuseong: \"Fifty people a day ride Owl 1 now. An Owl 2 trial is starting on the Dunsan side.\""]],
    jobcard: ["jobCard", e => e?.done, "📇", ["노은 요양원 여 선생님: \"102번 기사님들이 한 달에 한 번 와서 왕 반장님께 노선 이야기를 듣고 가요. 명함은 벌써 다시 찍었어요.\"", "Social worker Yeo of the Noeun care home: \"The 102 drivers come once a month to hear Chief Wang talk about the route. We've already reprinted the cards.\""]],
    riderrest: ["riderRest", e => e?.done, "🪖", ["둔산 라이더 하진 씨: \"쉼터 지도에 빨간 점이 스무 개가 됐어요. 구청에서 그 지도 보고 내리막에 모래함을 놨대요.\"", "Hajin, a Dunsan rider: \"The rest stop map has twenty red dots now. The district saw it and put sand bins on the icy downhill.\""]],
    flowergate: ["flowerGate", e => e?.done, "🌷", ["대전역 뒤 골목 용 통장님: \"집주인이 설에 내려와서 마당 평상에 같이 앉았어요. 옆 골목 빈집 두 곳도 꽃밭 하겠대요.\"", "Rep Yong from the alley behind Daejeon Station: \"The owner came down for Lunar New Year and sat on the bench with us. Two empty houses in the next alley want gardens too.\""]],
    alleysound: ["alleySound", e => e?.done, "👂", ["중구 청소년 기록 동아리 윤재: \"도서관 기록실에서 골목 소리 지도를 틀어 놓는 날이 생겼어요. 끝집 할아버지가 매번 와서 마지막 핀을 눌러요.\"", "Yunjae of the Jung-gu youth archive club: \"The library archive now has days when it plays the alley sound map. The grandfather from the last house comes every time to tap the final pin.\""]],
    longgreen: ["longGreen", e => e?.done, "🚦", ["용전 교통 봉사 조 반장님: \"가양동 사거리도 표 들고 가서 초록불이 늘었대요. 이제 깃발 통은 동네 중학생들이 채워요.\"", "Supervisor Jo of the Yongjeon traffic volunteers: \"Gayang took the chart to the police too and got a longer green. Middle schoolers refill the flag bins now.\""]],
    gateball: ["gateBall", e => e?.done, "🏑", ["관평 게이트볼 남 회장님: \"토요일 같이 하는 판에 중학생이 열 명으로 늘었어요. 우리 팀 막내가 이제 열다섯 살이에요.\"", "Chairperson Nam of the Gwanpyeong gateball club: \"Saturday mixed games are up to ten middle schoolers. Our team's youngest is fifteen now.\""]],
    poemwall: ["poemWall", e => e?.done, "✒️", ["탄방동 한글 교실 현 선생님: \"봉순 씨가 이제 손주한테 편지를 한 달에 두 번 써요. 받침 틀린 데는 손주가 고쳐서 답장한대요.\"", "Teacher Hyeon of the Tanbang literacy class: \"Bongsun writes to the grandkids twice a month now. The grandkids correct the spelling in their replies.\""]],
    sidegate: ["sideGate", e => e?.done, "🎒", ["도안 기 회장님: \"놀이터 바꾸기 날이 화요일에서 화목으로 늘었어요. 두 단지 경비원님들은 이제 점심도 같이 드세요.\"", "Chairperson Gi from Doan: \"Playground swap went from Tuesdays to Tuesdays and Thursdays. The two complexes' guards eat lunch together now.\""]],
    newstop: ["newStop", e => e?.done, "🌳", ["송촌 주민자치회 채 위원님: \"옆 동네에서도 없어진 가게 이름 정류장을 바꾸겠다고 물어 왔어요. 우리 서명지 양식을 빌려 줬죠.\"", "Committee member Chae of the Songchon residents' council: \"The next neighborhood asked about renaming their own dead-shop stop. We lent them our petition form.\""]],
    scrollgift: ["scrollGift", e => e?.done, "㊗️", ["갈마동 표구사 변 사장님: \"옆 학교 5학년이 벌써 내년 족자 예약했어요. 이번엔 학교 보안관님께 드린대요.\"", "Owner Byeon of the Galma-dong framing shop: \"Next year's fifth graders already booked a scroll. This one's for the school security officer.\""]],
    boxstop: ["boxStop", e => e?.done, "🦺", ["은행동 구 씨 어르신: \"박스 정거장이 열두 곳이 됐어요. 고물상 사장님은 이제 다른 사람 무게도 크게 불러 줘요.\"", "Gu from Eunhaeng-dong: \"There are twelve box stops now. The scrapyard owner calls out everyone's weight loud these days.\""]],
    knifegrind: ["knifeGrind", e => e?.done, "🔪", ["유성 장터 칼갈이 석 씨: \"요리사 친구가 이제 혼자 반나절을 맡아요. 나는 받침대 덕에 허리 펴고 칼을 갈고요.\"", "Seok, the Yuseong market knife sharpener: \"The young cook runs half the day alone now. And thanks to the stand, I sharpen with a straight back.\""]],
    pricetag: ["priceTag", e => e?.done, "🍐", ["중앙시장 과일 가게 명 사장님: \"골목 가게 열두 곳이 칠판을 달았어요. 한 주 꾸러미는 이제 우리 가게 대표 상품이에요.\"", "Owner Myeong of the Jungang Market fruit stall: \"Twelve stalls in the alley have boards now. The week bundle is our best seller.\""]],
    openfactory: ["openFactory", e => e?.done, "🏭", ["관평 나사 공장 도 사장님: \"옆 공장 셋이 봄에 같이 문을 열기로 했어요. 그날 귀를 막았던 아이가 이제 쿵 소리를 제일 먼저 세요.\"", "Owner Do of the Gwanpyeong screw factory: \"Three neighboring factories will open with us in spring. The kid who covered their ears now counts the thuds first.\""]],
    braillepath: ["braillePath", e => e?.done, "🫱", ["탄방동 연 씨: \"공유 지도에 이제 다른 동네 사람들도 사진을 올려요. 빵집 옆 가게 둘도 간판을 벽에 달았어요.\"", "Yeon from Tanbang: \"People from other neighborhoods post on the shared map now. Two shops next to the bakery hung their signs on the wall too.\""]],
    whybox: ["whyBox", e => e?.done, "❔", ["도룡동 하 박사님: \"지호가 지렁이 관찰 일지를 열 장 채웠어요. 이제 지호가 동생들 질문에 답장을 써요.\"", "Dr. Ha of Doryong-dong: \"Jiho filled ten pages of worm observations. Now Jiho writes replies to the younger kids.\""]],
    villagecast: ["villageCast", e => e?.done, "📢", ["도안 아파트 관리사무소 우 주임님: \"금요일 주민 방송 신청이 석 달 치 밀렸어요. 105동 가족이 몽골어 인사로 한 번 열었고요.\"", "Manager Woo of the Doan complex office: \"Friday resident broadcasts are booked three months out. The family in 105 opened one with a Mongolian greeting.\""]],
    harmonica: ["harmonica", e => e?.done, "🪗", ["보문산 하모니카 동호회 예 선생님: \"숲속 음악회 보고 들어온 회원이 둘이에요. 손 씨가 이제 신입 화음 담당이에요.\"", "Teacher Ye from the Bomunsan harmonica club: \"Two new members joined after the forest concert. Son now teaches the harmony part.\""]],
    rooftopfilm: ["rooftopFilm", e => e?.done, "📽️", ["송촌동 남궁 과장님: \"두 번째 옥상 영화는 주민 투표로 골랐어요. 702호랑 703호가 같이 팝콘을 튀겨 왔더라고요.\"", "Manager Namgung from Songchon: \"Residents voted on the second rooftop movie. 702 and 703 made popcorn together.\""]],
    phonebooth: ["phoneBooth", e => e?.done, "☎️", ["갈마동 주민센터 엄 주무관: \"월평 정류장에도 부스 책방이 생겼어요. 두 부스 사이로 책이 오가요. 이름 칸이 꽉 찬 책도 있어요.\"", "Officer Eom from the Galma center: \"Wolpyeong stop has a booth library now too. Books travel between them. Some have full name pages.\""]],
    terminalpiano: ["terminalPiano", e => e?.done, "🎼", ["복합터미널 변 할아버지: \"매달 첫 월요일에 조율하러 가는데, 요즘은 대합실 사람들이 줄 서서 기다려. 지난번엔 버스 기사님이 쳤어.\"", "Mr. Byun from the terminal: \"I go tune it every first Monday, and now people line up to play. Last time a bus driver played.\""]],
    ginkgo: ["ginkgo", e => e?.done, "🍂", ["선화동 구 회장님: \"옆 동네에서도 줍기 모임 표를 가져갔어. 올해 민원은 한 건도 없대.\"", "Chair Koo from Seonhwa: \"The next neighborhood copied our pickup chart. Not a single complaint this year.\""]],
    umbrellabin: ["umbrellaBin", e => e?.done, "🌂", ["노은역 앞 함 약사님: \"이번 장마 끝나고 세어 보니 백 개 중 여든두 개가 돌아왔어요. 단톡방 약국이 열한 곳이 됐어요.\"", "Pharmacist Ham at Noeun Station: \"After the rainy season, 82 of 100 came back. Eleven pharmacies are in the group chat now.\""]],
    dictation: ["dictation", e => e?.done, "🐔", ["도룡동 니나 아빠: \"니나가 이번 주 받아쓰기 백 점이에요. 요즘은 저한테 숨은 받침을 가르쳐요.\"", "Nina's father from Doryong: \"Nina got a perfect dictation score this week. Now she teaches me hidden final consonants.\""]],
    nightexam: ["nightExam", e => e?.done, "🧾", ["터미널 편의점 준서: \"수능 모의고사 수학 3등급 나왔어요. 사장님이 새벽 두 시는 계속 공부 시간 하래요.\"", "Junseo from the terminal store: \"Got a 3rd grade on the college mock exam in math. The owner says 2 a.m. stays study time.\""]],
    firstswim: ["firstSwim", e => e?.done, "🛟", ["도안동 임 할머니: 바다 사진이 왔다. 손녀와 둘이 튜브 없이 물 위에 둥둥 떠서 하늘을 보고 있다. \"하늘이 보이네!\"", "Grandma Im from Doan sent a photo from the sea: she and her granddaughter floating without tubes, looking at the sky. \"I can see the sky!\""]],
    kidpaper: ["kidPaper", e => e?.done, "🖍️", ["관평 어린이 신문 편집장 지아: \"2호 1면은 붕어빵 사장님 새벽 다섯 시 이야기예요. 사장님이 신문을 가게에 붙여 놨어요!\"", "Jia, editor of the Gwanpyeong Kids' News: \"Issue 2's front page is the fish-bread owner's 5 a.m. story. The owner put it up in the stand!\""]],
    cottonquilt: ["cottonQuilt", e => e?.done, "☁️", ["중앙시장 솜틀집 탁 사장님: \"그 부부가 소문을 냈는지 할머니 이불 다시 틀러 오는 손님이 늘었어. 기계가 쉴 틈이 없다.\"", "Mr. Tak from the cotton shop: \"That couple must have spread the word. More people are bringing their grandmothers' quilts. The machine never rests.\""]],
    touchbook: ["touchBook", e => e?.done, "🐰", ["중구 작은 도서관 여 사서님: \"소리 반 친구들이 점자 동아리를 만들었대요. 다음 책은 아이들이 직접 붙인대요.\"", "Librarian Yeo from south Jung-gu: \"Sori's classmates started a braille club. They're doing the next book themselves.\""]],
    bansang: ["bansang", e => e?.done, "🔉", ["탄방동 민 통장님: \"옆 동에서도 반상회 하는 법 물으러 왔어요. 학생 그래프를 복사해서 가져갔지.\"", "Rep Min from Tanbang: \"The next building came asking how to run a meeting. They copied your chart.\""]],
    bojagi: ["bojagi", e => e?.done, "🪡", ["유성 수선집 곽 할머니: \"떡집 사장님이 보자기 손님한테 덤 주는 걸 아예 가게 규칙으로 정했대. 요즘은 젊은 사람도 들고 와.\"", "Grandma Kwak from the Yuseong tailor: \"The rice cake shop made the bojagi bonus an official rule. Even young people bring them now.\""]],
    sharebike: ["shareBike", e => e?.done, "🚵", ["갈마 자전거포 배 사장님: \"지난번 자전거 받은 애가 학원 끝나고 와서 체인 닦는 거 도와줘요. 이제 정비사가 둘이야.\" 사진 속 작업대에 작은 장갑이 놓여 있다.", "Mr. Bae from the Galma bike shop: \"One of the kids who got a bike comes by after school to help clean chains. Now there are two mechanics.\" In the photo, a small pair of gloves sits on the workbench."]],
    poomsae: ["poomsae", e => e?.done, "🥋", ["송촌 태권도장 권 관장님: \"하람이가 이번엔 동생들 품새 순서 노래를 만들어 줬어요. 막고, 지르고, 돌고, 차고.\" 사진 속 하람이 맨 앞줄에 서 있다.", "Instructor Kwon in Songchon: \"Haram made up a form song for the little ones this time. Block, punch, turn, kick.\" In the photo, Haram stands in the front row."]],
    handtalk: ["handTalk", e => e?.done, "🤟", ["노은 포장마차 윤 사장님: \"복지관 수어 반 선생님이 그림 메뉴판 사진을 가져가서 다른 가게에도 나눠 줬대요.\" 사진 속 분식집 벽에 같은 번호 메뉴판이 붙어 있다.", "The Noeun stall owner: \"The sign class teacher took a photo of our picture menu and shared it with other shops.\" In the photo, a snack bar wall has the same numbered menu."]],
    recordshop: ["recordShop", e => e?.done, "📀", ["은행동 남 사장님: \"칼국숫집 2층에서 토요일마다 판을 틀어요. 그 토요일 손님이 피아노도 쳐 줬어요.\" 사진 속 2층 창가에 턴테이블이 놓여 있다.", "Mr. Nam from Eunhaeng-dong: \"I play records every Saturday upstairs at the noodle shop. The Saturday customer even played piano.\" In the photo, a turntable sits by the upstairs window."]],
    oldradio: ["oldRadio", e => e?.done, "📻", ["전민동 하은: \"할아버지가 라디오 하나 더 고쳤어요. 이번엔 제가 납땜했어요!\" 사진 속 납땜 자리가 조금 울퉁불퉁하다.", "Haeun from Jeonmin-dong: \"Grandpa fixed another radio. I did the soldering this time!\" The joint in the photo is a little lumpy."]],
    pingclub: ["pingClub", e => e?.done, "🏓", ["송촌 옥순 할머니: \"동호회에 대학생이 둘 더 들어왔어. 네가 소문냈지? 수요일에 와서 막내들 좀 가르쳐.\"", "Oksun from Songchon: \"Two more college kids joined the club. You spread the word, didn't you? Come Wednesday and coach the newbies.\""]],
    lastroute: ["lastRoute", e => e?.done, "📮", ["강 반장님: 손으로 쓴 엽서가 왔다. \"은퇴하고 처음 받아 보는 편지가 내가 쓴 거라니. 잘 지내요.\" 반장님이 준 우표가 붙어 있다.", "Retired carrier Kang: a handwritten postcard. \"Funny, the first letter I've sent in retirement. Take care.\" It has his stamp on it."]],
    recital: ["recital", e => e?.done, "🎹", ["갈마동 원장 선생님: \"서준이가 학교 학예회에서 자장가를 쳤어요. 무대에서 귀를 두 번 만지더래요.\"", "The Galma-dong piano teacher: \"Seojun played his lullaby at the school talent show. Apparently he touched his ear twice on stage.\""]],
    nightguard: ["nightGuard", e => e?.done, "📷", ["탄방동 문 선생님: \"구청에서 내년 달력에 내 사진 쓰고 싶대요. 공동 작가 이름도 넣을까요?\"", "Mr. Moon from Tanbang: \"The district wants my photo for next year's calendar. Should I credit my co-photographer?\""]],
    kitemaker: ["kiteMaker", e => e?.done, "🪁", ["유등천 박 영감님: 꼬마들이 대신 보낸 사진. 정자에 방패연이 열 개 넘게 걸려 있다. \"할아버지가 연 교실 열었어요!\"", "From the Yudeungcheon kids: a photo of over ten shield kites hanging in the pavilion. \"Grandpa started a kite class!\""]],
    cellist: ["cellist", e => e?.done && e.went, "🎻", ["한결: \"오케스트라 두 번째 연주회 날짜 나왔어요. 이번엔 첼로 파트 막내가 아니에요. 한 명 더 들어왔거든요.\"", "Hangyeol: \"Our second concert's scheduled. I'm not the youngest cellist anymore, someone new joined.\""]]
  };
  let S = { at: {}, sent: {} };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { at: o.at || {}, sent: o.sent || {} }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12;
    for (const [id, n] of Object.entries(NEWS)) K.on(n[0], e => { if (n[1](e) && S.at[id] == null) { S.at[id] = d(); save(); } });
    const due = () => Object.keys(S.at).filter(id => S.sent[id] == null && d() - S.at[id] >= WAIT);
    function deliver(id) {
      const n = NEWS[id]; if (!n || S.sent[id] != null || S.at[id] == null) return null;
      S.sent[id] = d(); save();
      K.toast?.(`📬 ${n[2]} ` + P(n[3]), true);
      K.rpg?.addXP?.(10, L("그 뒤 소식", "News from afterward"));
      K.emit("storyAfter", { id });
      return { id };
    }
    let tick = 0;
    K.onFrame(dt => {
      tick += dt; if (tick < 6) return; tick = 0;
      if (h() < 9 || h() >= 21) return;
      const id = due()[0]; if (id) deliver(id);
    });
    K.storyAfter = { due, deliver, NEWS, get state() { return S; } };
  });
})();
