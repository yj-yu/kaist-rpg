/* campus-citizen.js: 🏙️ 명예 대전 시민. 시내 이야기를 넷 이상 끝내면(국밥집, 콩이 찾기, 옛 필름, 버스 기사님, 다리 밑 편지, 헌책방, 빵집 알바 다섯 번 가운데)
   대전역 동네 사장님들이 고맙다며 잔치를 연다. 대전역 동네(station-market, 260m) 18~21시.
   - 친구 셋까지 데려가면 각각 우정 +5. 그동안 도운 사람들이 한마디씩 한다(끝낸 이야기만).
   - 끝나면 XP 200, 칭호, 가방에 '명예 대전 시민증'(카드 칸: 버스 요금 -30%). 한 번뿐.
   이벤트 citizenParty {ids, stories}
   API: KRPG.citizen = {stories(), ready(), party(ids), open(), state}  저장 "kaist.citizen.v1"  끄기 ?citizen=0, 시험 ?citizenany=1(자리, 시각 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]citizen=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => Array.isArray(a) ? L(a[0], a[1]) : a;
  const KEY = "kaist.citizen.v1", ANY = /[?&]citizenany=1\b/.test(location.search), PLACE = "station-market", NEED = 4;
  let S = { done: 0, told: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  // [id, 끝냈나, 한마디]
  const STORIES = () => [
    ["gukbap", K.gukbap?.state?.step === 5, ["🍲 국밥집 사장님: \"학생 아니었으면 그 솥 진작 내려놨어. 오늘 국밥은 무한 리필이야.\"", "🍲 Soup shop owner: \"Without you I'd have retired that pot. Refills are on the house tonight.\""]],
    ["lostdog", K.lostDog?.state?.step === 5, ["🐕 노은 이모와 콩이: 콩이가 꼬리를 흔들며 무릎에 뛰어오른다. \"얘가 너는 안 잊었네.\"", "🐕 The Noeun aunt and Kong-i: Kong-i leaps into your lap, tail wagging. \"He hasn't forgotten you.\""]],
    ["film", !!K.film?.state?.done, ["🎞️ 도룡동 할머니: 경로당 친구들까지 데려와 앨범을 돌려 본다. \"이 학생이 그 학생이야.\"", "🎞️ The Doryong grandma: She's brought her seniors' center friends to pass the album around. \"This is the student I told you about.\""]],
    ["driver", !!K.busDriver?.state?.done, ["🚌 오 기사님: 사복 차림이 낯설다. \"이제 손님으로 버스 타 보니까 학생 마음 알겠더라.\"", "🚌 Driver Oh: Strange to see him out of uniform. \"Riding as a passenger now, I finally get how students feel.\""]],
    ["letters", !!K.bridgeLetters?.state?.done, ["✉️ 편지 쓴 선생님: 졸업생들 단톡방에 초대받았다며 휴대폰을 흔든다. \"서른 명이 다 들어왔어요.\"", "✉️ The letter-writing teacher waves a phone. \"My old class added me to their group chat. All thirty of them.\""]],
    ["buddy", !!K.busBuddy?.state?.done && (K.busBuddy.state.warm || 0) >= 4, ["🚌 버스에서 만난 윤서: 합격 떡을 한 상자 들고 왔다. \"버스 과외 선생님 덕분이에요.\"", "🚌 Yunseo from the bus brings a box of celebration rice cakes. \"All thanks to my bus tutor.\""]],
    ["mural", !!K.mural?.state?.done, ["🎨 언덕 골목 오 할머니: 벽화 앞에서 찍은 사진을 액자에 넣어 왔다. \"골목에 사람이 다시 다녀. 학생 덕이야.\"", "🎨 Grandma Oh from the hillside alley brings a framed photo of the mural. \"People walk our alley again. That's thanks to you.\""]],
    ["cellist", !!K.cellist?.state?.went, ["🎻 지하철 첼로 한결: 첼로 케이스를 메고 왔다. \"잔치에 배경 음악 하나 깔아 드릴게요.\"", "🎻 Hangyeol the subway cellist arrives with the cello case. \"Let me play some background music for the party.\""]],
    ["kitemaker", !!K.kiteMaker?.state?.done, ["🪁 유등천 박 영감님: 꼬마들 몫까지 방패연을 한 아름 들고 왔다. \"잔치엔 하늘도 꾸며야지.\"", "🪁 Old Mr. Park from the Yudeungcheon brings an armful of shield kites for the kids. \"A party needs a decorated sky too.\""]],
    ["nightguard", !!K.nightGuard?.state?.done, ["📷 탄방동 문 선생님: 비번 날 카메라를 메고 왔다. \"오늘은 내가 잔치 사진사예요.\"", "📷 Mr. Moon from Tanbang-dong, camera on his day off. \"Today I'm the party photographer.\""]],
    ["recital", !!K.recital?.state?.done, ["🎹 갈마동 서준과 원장 선생님: 서준이 잔치 마당 구석 낡은 피아노에 앉는다. \"사람 많아도 이제 괜찮아요.\"", "🎹 Seojun and his teacher from Galma-dong. Seojun sits at an old piano in the corner. \"Crowds are okay now.\""]],
    ["lastroute", !!K.lastRoute?.state?.done, ["📮 은퇴한 강 반장님: 빨간 오토바이 대신 자전거를 타고 왔다. \"이제 편지는 내가 쓰는 쪽이에요.\"", "📮 Retired carrier Kang arrives by bicycle instead of the red motorbike. \"Now I'm the one writing letters.\""]],
    ["pingclub", !!K.pingClub?.state?.done, ["🏓 송촌 옥순 할머니: 탁구 라켓 두 개를 들고 왔다. \"잔치 끝나고 한 판, 짝꿍.\"", "🏓 Oksun from Songchon brings two paddles. \"One game after the party, partner.\""]],
    ["oldseeds", !!K.oldSeeds?.state?.done, ["🫘 신성동 은퇴 연구원 할아버지: 딸네서 버스 타고 왔다. 보라색 논둑꽃 화분을 잔치 마당에 놓는다.", "🫘 The retired Sinseong-dong researcher came by bus from his daughter's, and set a pot of purple dike flowers at the party."]],
    ["bookbus", !!K.bookBus?.state?.done, ["🚐 관저동 책 버스 기사님: 새 버스를 잔치 마당에 세웠다. 아이들이 줄을 서서 책을 빌린다.", "🚐 The Gwanjeo-dong book bus driver parked the new bus at the party. Kids line up to borrow books."]],
    ["blinklight", !!K.blinkLight?.state?.done, ["🪔 갈마동 아이와 할머니: 손전등 둘을 들고 왔다. 잔치 마당 한가운데서 동그라미를 그린다.", "🪔 The Galma-dong kid and Grandma came with two flashlights and draw circles in the middle of the party."]],
    ["footbath", !!K.footBath?.state?.done, ["🩴 유성 족욕장 할아버지와 손녀: 완주 메달을 목에 걸고 왔다. \"잔치 끝나면 다 같이 족욕하러 가세.\"", "🩴 The Yuseong foot bath grandpa and his granddaughter came wearing finisher medals. \"After the party, everyone to the foot bath.\""]],
    ["cinemasign", !!K.cinemaSign?.state?.done, ["🪜 은행동 간판 화가 할아버지: 잔치 마당 현수막을 손으로 그려 왔다. 구석에 또 사다리 잡은 학생이 있다.", "🪜 The Eunhaeng-dong sign painter hand-painted the party banner. In the corner, again, a student holding a ladder."]],
    ["canteen", !!K.canteen?.state?.done, ["🍛 관평 공단 식당 사장님과 새 직원: 모두의 반찬을 큰 통에 담아 왔다. \"잔치에도 모두의 반찬은 있어야지.\"", "🍛 The Gwanpyeong canteen owner and the new worker bring a big tub of everyone's side dish. \"A party needs one too.\""]],
    ["watchshop", !!K.watchShop?.state?.done, ["🕰️ 지하상가 시계방 할아버지와 제자: 둘이 잔치 마당 시계를 맞춘다. \"이제 다 같은 시각에 건배해요.\"", "🕰️ The arcade watchmaker and the apprentice set the party clock together. \"Now everyone toasts at the same moment.\""]],
    ["morningclub", !!K.morningClub?.state?.done, ["🤸 약수터 회장 할아버지와 할머니: 둘이 번갈아 구령을 붙인다. \"잔치 끝나면 다 같이 체조 한 번!\"", "🤸 The spring club's president and the grandma take turns counting. \"After the party, everyone does one round!\""]],
    ["rooftopbees", !!K.rooftopBees?.state?.done, ["🐝 노은 꽃집 사장님과 학원 원장님: 꿀 병을 나란히 들고 왔다. \"이제 둘이 같이 정원 당번이에요.\"", "🐝 The Noeun florist and the academy director arrive with honey jars side by side. \"We take garden duty together now.\""]],
    ["laundrysuit", !!K.laundrySuit?.state?.done, ["👔 가양동 세탁소 사장님: 창에 붙은 종이가 \"면접 정장 빌려 드립니다\"에서 \"두 벌\"로 바뀌었다.", "👔 The Gayang laundry owner: the sign in the window now says \"Interview suits to lend: two.\""]],
    ["oilmill", !!K.oilMill?.state?.done, ["🫙 송촌 방앗간 손녀: 참기름 병 두 개를 들고 왔다. \"할아버지가 잔치엔 꼭 우리 기름으로 전 부치래요.\"", "🫙 The Songchon mill's granddaughter brings two bottles of sesame oil. \"Grandpa says the party pancakes must be fried in our oil.\""]],
    ["shoebooth", !!K.shoeBooth?.state?.done, ["👞 시청역 구두 수선 사장님: 새 부스 유리에 붙인 단골 신발 사진을 가리킨다. \"학생 운동화 자리도 비워 놨어.\"", "👞 The City Hall shoe repairman points to the regulars' shoe photos on his new booth. \"Saved a spot for your sneakers.\""]],
    ["postcards", !!K.postcards?.state?.done, ["✉️ 신성동 문방구 할머니와 민호 연구원: \"은지한테 답장이 왔어요! 잔치에 같이 오재요.\"", "✉️ The Sinseong-dong shop owner and researcher Minho: \"Eunji wrote back! She wants to come to the party too.\""]],
    ["expopass", !!K.expoPass?.state?.done, ["🎫 한빛탑의 윤 할머니와 도윤: 새 여권을 들고 왔다. \"잔치 도장은 도윤이가 그려 줄 거예요.\"", "🎫 Grandma Yoon and Doyun from Hanbit Tower bring the new passport. \"Doyun will draw the party stamps.\""]],
    ["alleyplate", !!K.alleyPlate?.state?.done, ["🟥 번지가 뛰는 골목: 잔치 마당 길목마다 손바닥만 한 색 화살표를 붙이고, 솔비가 손님들에게 귤색 화살표만 따라 음식 자리를 찾는 놀이를 연다.", "🟥 The Alley Where Numbers Jump puts palm-sized colored arrows at every path of the party, and Solbi runs a game where guests find the food by following only the tangerine arrows."]],
    ["budgetstop", !!K.budgetStop?.state?.done, ["🧃 그늘 없는 정류장: 잔치 마당 한쪽에 제안서 칸을 그린 큰 종이를 붙이고, 손님이 동네에 필요한 것을 한 줄씩 적으면 유건이 \"필요한 까닭\"을 같이 물어 준다.", "🧃 The Stop With No Shade puts up a big sheet drawn like a proposal form, and as guests write one line each about what the neighborhood needs, Yugeon asks them the \"why\" together."]],
    ["failnight", !!K.failNight?.state?.done, ["⚡ 망한 실험의 밤: 잔치 마당 구석에 작은 칠판을 세우고, 손님이 오 분 동안 망한 이야기를 하면 모두가 \"망했다!\" 외치며 박수를 친다.", "⚡ The Night of Failed Experiments puts up a small board in a corner of the party, and when a guest tells a five-minute failure story, everyone shouts \"Failed!\" and claps."]],
    ["kidclinic", !!K.kidClinic?.state?.done, ["🩺 그림 문진표: 잔치 마당에 네 가지 말 그림 문진표를 걸고, 손님이 그림만 보고 칸을 맞히면 바투가 스티커를 하나 붙여 준다.", "🩺 The Picture Intake Form hangs at the party in four languages, and when guests match the boxes from pictures alone, Batu gives them a sticker."]],
    ["memoryshop", !!K.memoryShop?.state?.done, ["💓 기억 지킴이 가게: 잔치 마당에 창가 의자와 보온병을 놓고, 손님이 어르신 이야기에 맞장구치는 법 세 줄을 읽으면 수경 사장님이 연보라 스티커를 준다.", "💓 Memory Keeper Shops set out a window chair and thermos at the party, and guests who read the three lines on going along with elders' stories get a pale purple sticker from Sugyeong."]],
    ["guiderun", !!K.guideRun?.state?.done, ["🌬️ 끈 하나의 달리기: 잔치 마당에 짧은 트랙을 그리고, 손님이 눈을 가리고 끈 고리를 잡아 신호 말만 듣고 한 바퀴 걸으면 명재가 박수를 친다.", "🌬️ Running on One Tether draws a short track at the party, and when guests walk a lap blindfolded holding a tether and following only the cues, Myeongjae applauds."]],
    ["roomcheck", !!K.roomCheck?.state?.done, ["🍀 운 말고 확인: 잔치 마당에 가짜 등기부 세 장을 펼쳐 두고, 손님이 이상한 한 장을 찾아내면 복희 할머니가 네잎 클로버 책갈피를 준다.", "🍀 Check, Don't Trust Luck lays out three mock property registers at the party, and guests who spot the odd one get a four-leaf clover bookmark from Grandma Bokhui."]],
    ["smellmap", !!K.smellMap?.state?.done, ["👃 냄새 일기: 잔치 마당에 준오의 색칠 배치도를 걸고, 손님이 맨홀 자리를 맞히면 혜원과 석진 주임이 같이 스티커를 준다.", "👃 The Smell Diary hangs Juno's colored site plan at the party, and guests who find the manhole get a sticker from Hyewon and Officer Seokjin together."]],
    ["firstpedal", !!K.firstPedal?.state?.done, ["🪽 예순여덟의 두발자전거: 잔치 마당에 분필 두 줄을 긋고 페달 없는 자전거를 두면, 손님이 발을 떼고 몇 초 가는지 여울이 센다.", "🪽 Two Wheels at Sixty-Eight chalks two lines at the party and sets out a pedal-less bike, and Yeoul counts how many seconds guests glide with their feet up."]],
    ["roofcoat", !!K.roofCoat?.state?.done, ["🏚️ 여덟 집의 옥상: 잔치 마당에 견적서 세 장을 펼쳐 두고, 손님이 빠진 칸을 찾아내면 옥분 할머니가 수박 한 조각을 준다.", "🏚️ The Roof of Eight Homes lays out three quotes at the party, and guests who spot what's missing get a slice of watermelon from Grandma Okbun."]],
    ["solotrain", !!K.soloTrain?.state?.done, ["🚄 열세 살의 첫 기차: 잔치 마당에 손바닥 그림판을 세우고, 손님이 가짜 전광판에서 타는 곳을 찾아 손바닥에 적으면 유찬이 떡 하나를 준다.", "🚄 First Train at Thirteen sets up a palm board at the party, and when guests find the platform on a mock departure board and write it on their palm, Yuchan hands them a rice cake."]],
    ["aedmap", !!K.aedMap?.state?.done, ["🫀 육 분의 지도: 잔치 마당 구석에 연습용 인형을 두고, 손님이 박자에 맞춰 서른 번 누르면 윤희 약사가 자동심장충격기 지도 카드를 준다.", "🫀 The Six-Minute Map sets a practice manikin in a corner of the party, and guests who do thirty compressions on the beat get a defibrillator map card from Pharmacist Yunhui."]],
    ["twighut", !!K.twigHut?.state?.done, ["🪹 숲 유치원 나뭇가지 집: 잔치 마당 구석에 떨어진 가지로 세발 뼈대를 세우고, 손님이 칡넝쿨을 엇갈려 묶어 보면 도담이 \"선다!\" 하고 외친다.", "🪹 The Forest Kindergarten Twig House stands a fallen-branch tripod in a corner of the party, and when a guest lashes the vine, Dodam shouts, \"It stands!\""]],
    ["firstcontract", !!K.firstContract?.state?.done, ["🍡 열일곱의 첫 계약서: 잔치 마당에 쉬운 말 계약서 쪽지판을 세우고, 손님이 빈칸 퀴즈를 맞히면 경태 사장님이 떡꼬치를 하나 준다.", "🍡 A First Contract at Seventeen sets up a board of plain-language contract notes at the party, and guests who ace the fill-in-the-blank quiz get a rice-cake skewer from Manager Gyeongtae."]],
    ["hillroute", !!K.hillRoute?.state?.done, ["🛑 언덕 위 정류장: 잔치 마당에 단우의 막대그래프와 손그림 지도를 걸고, 손님이 자기 동네 정류장 이름을 적어 붙이면 해경 할머니가 하나하나 읽어 준다.", "🛑 The Stop at the Top of the Hill hangs Danu's bar chart and map at the party, and when guests post their own stop names, Grandma Haegyeong reads each one aloud."]],
    ["toollib", !!K.toolLib?.state?.done, ["🔧 경비실 옆 공구 도서관: 잔치 마당에 공구 모양을 그린 합판을 세우고, 손님이 맞는 자리에 공구를 걸면 보미가 대출 카드를 찍어 준다.", "🔧 The Tool Library sets up its outlined plywood board at the party, and when guests hang a tool in the right spot, Bomi stamps them a loan card."]],
    ["dayshop", !!K.dayShop?.state?.done, ["🏬 빈 가게 일주일: 잔치 마당에 나무 옷걸이 진열대를 세우고, 학생 동아리들이 만든 컵받침과 엽서를 팔며 골목 도장을 찍어 준다.", "🏬 The One-Week Shop sets up a wooden-hanger display at the party, selling student-made coasters and postcards and stamping alley cards."]],
    ["hanjidoor", !!K.hanjiDoor?.state?.done, ["🌿 잎 넣은 창호지 문: 잔치 마당에 작은 문살 틀을 놓고, 손님이 잎 하나를 넣어 바르면 덕만 할아버지가 햇빛에 비춰 보여 준다.", "🌿 The Leaf-Pressed Paper Doors set a small lattice frame at the party, and when guests press in a leaf, Grandpa Deokman holds it up to the sun."]],
    ["sortboard", !!K.sortBoard?.state?.done, ["♻️ 골목 분리수거 그림판: 잔치 마당 쓰레기통 옆에 그림판을 세우고, 손님이 바퀴를 돌려 맞는 통에 넣으면 마리암이 박수를 친다.", "♻️ The Alley Sorting Board stands by the party bins, and when guests spin the wheel and pick the right bin, Maryam claps."]],
    ["toadpond", !!K.toadPond?.state?.done, ["💚 공사장 옆 맹꽁이 웅덩이: 잔치 마당 구석에 맹꽁이 합창 녹음을 틀어 두고, 손님들이 일 분에 몇 번인지 맞히면 이결이 손수 그린 맹꽁이 스티커를 준다.", "💚 The Toad Pond plays its chorus recording in a corner of the party, and guests who guess the calls per minute get one of Igyeol's hand-drawn toad stickers."]],
    ["scamtext", !!K.scamText?.state?.done, ["🎣 송촌 수상한 문자 상담소: 잔치 마당에 문자 모음판을 세우고, 손님들이 진짜와 가짜 문자를 맞히면 빨간 펜을 하나씩 준다.", "🎣 The Songchon Suspicious Text Clinic sets up its gallery board at the party, and guests who spot the real and fake texts get a red pen."]],
    ["longrope", !!K.longRope?.state?.done, ["🤾 노은 5학년 2반과 봉자 할머니: 잔치 마당에 긴 줄을 돌리고, 손님들이 \"탁, 하나\" 구령에 맞춰 하나씩 들어와 뛰게 한다.", "🤾 Class 5-2 and Grandma Bongja turn a long rope at the party, and guests jump in one at a time to the \"slap, one\" count."]],
    ["puppywalk", !!K.puppyWalk?.state?.done, ["🐕‍🦺 은행동 퍼피워커 카페 사람들: 잔치 마당에 \"조끼 입은 개를 만나면\" 그림 카드를 나눠 주고, 손님들과 손 흔들어 인사하는 연습을 한다.", "🐕‍🦺 The Eunhaeng puppy-raiser café crew hand out \"When you meet a dog in a vest\" cards at the party and practice waving hello with guests."]],
    ["hearingaid", !!K.hearingAid?.state?.done, ["🦻 가양동 경로당 노래 교실: 잔치 마당 피아노 옆자리를 비워 두고, 덕순 할머니가 첫 소절을 부르면 다 같이 따라 부른다.", "🦻 The Gayang singing class keep the seat by the piano open at the party; when Grandma Deoksun sings the first line, everyone joins in."]],
    ["steppingstone", !!K.steppingStone?.state?.done, ["🦶 유성천 징검다리 사람들: 잔치 마당 바닥에 사십 센티 간격으로 판자 열두 장을 놓고, 손님들이 1학년 보폭으로 건너 보게 한다.", "🦶 The Yuseong Stream stepping stone crew lay twelve boards forty centimeters apart at the party and have guests cross at a first-grader's stride."]],
    ["liftpause", !!K.liftPause?.state?.done, ["🔼 관저 107동 2라인 사람들: 잔치 마당 한쪽에 접이식 의자 셋을 계단처럼 놓고, 손님들과 손에서 손으로 짐 넘기기 놀이를 한다.", "🔼 The Gwanjeo Building 107 crew set three folding chairs like stair landings at the party and play hand-to-hand relay with guests."]],
    ["stairpulley", !!K.stairPulley?.state?.done, ["🧗 중구 남쪽 백열두 계단 사람들: 잔치 마당에 작은 도르래 틀을 세워 두고, 손님들이 움직도르래 하나로 쌀 포대가 얼마나 가벼워지는지 당겨 보게 한다.", "🧗 The 112-step folks set up a small pulley rig at the party and let guests feel how much lighter a rice bag gets with one movable pulley."]],
    ["streetmag", !!K.streetMag?.state?.done, ["📕 동광장 빨간 조끼 판매원들: 잔치 마당에 큰 글씨 판을 세우고 이번 호를 팔며, 판매원 수기 한 쪽을 소리 내어 읽는다.", "📕 The east plaza red-vest vendors set up their big-letter board at the party, sell this issue, and read a page of the vendor essay aloud."]],
    ["wingcount", !!K.wingCount?.state?.done, ["🦋 신성동 나비 세기 탐험대: 잔치 마당 한쪽에 날개 비교 카드와 수첩을 두고, 손님들과 \"상자 안에 들어온 것만 세기\" 놀이를 한다.", "🦋 The Sinseong butterfly expedition set out wing cards and notebooks at the party and play \"only count what enters the box\" with guests."]],
    ["oldworkbook", !!K.oldWorkbook?.state?.done, ["📘 갈마 참고서 물림 장터 사람들: 잔치 마당에 상자 하나를 두고, 손님마다 아끼던 책에 응원 쪽지 한 장씩 끼워 주고 가게 한다.", "📘 The Galma workbook market crew set out a box at the party and ask each guest to tuck a note of encouragement into a favorite book."]],
    ["jurybox", !!K.juryBox?.state?.done, ["🧑‍⚖️ 둔산 배심원 셋: 잔치 마당에 작은 책상 하나를 두고, 손님에게 흐린 사진 한 장을 보여 주며 \"본 것만 적기\" 놀이를 연다.", "🧑‍⚖️ The three Dunsan jurors set up a small desk at the party, show guests a blurry photo, and run a game of \"write only what you see.\""]],
    ["boardtable", !!K.boardTable?.state?.done, ["🍱 궁동 하숙집 저녁상 사람들: 잔치 마당에 스무 인분 밥솥을 내놓고, 이름표 붙은 반찬과 쁠롭 한 냄비를 같이 나눈다.", "🍱 The Gung-dong boarding-house dinner crew bring the twenty-serving rice cooker to the party and share labeled side dishes alongside a pot of plov."]],
    ["playdesign", !!K.playDesign?.state?.done, ["📏 관평 아이들이 그린 놀이터 사람들: 잔치 마당에 휠체어 높이 모래 책상 하나를 놓고, 아이와 어르신이 같이 모래성을 쌓는다.", "📏 The Gwanpyeong playground crew set a wheelchair-height sand table at the party, where kids and elders build sandcastles together."]],
    ["seedlib", !!K.seedLib?.state?.done, ["🧄 노은 씨앗 도서관 사람들: 잔치 마당에 옛 카드 목록함을 들고 와 갑수 마늘 쪽을 봉투에 나눠 주고, 빌린 사람 이름을 장부에 받는다.", "🧄 The Noeun seed library crew bring the old card catalog to the party, hand out Gapsu Garlic cloves in envelopes, and log each borrower in the ledger."]],
    ["sharefridge", !!K.shareFridge?.state?.done, ["🥚 송촌 나눔 냉장고 사람들: 잔치 마당에 작은 냉장고 하나를 끌고 와 날짜 스티커를 붙인 반찬을 나누고, 쪽지 공책에 한 줄씩 받는다.", "🥚 The Songchon share fridge crew wheel a small fridge to the party, share date-stickered side dishes, and collect a line from each guest in the notebook."]],
    ["meterquilt", !!K.meterQuilt?.state?.done, ["🛌 선화동 계량기 이불 골목: 잔치 마당 한쪽에 자투리 솜 자루와 분필을 두고, 계량기 자리 찾는 법과 수도꼭지 똑똑 틀기를 알려 준다.", "🛌 The Seonhwa meter blanket alley sets out cotton scrap sacks and chalk at the party, teaching how to find your meter and leave a tap dripping."]],
    ["stewbattle", !!K.stewBattle?.state?.done, ["🥘 가양동 찌개 대결 두 팀: 잔치 마당에 큰 솥 하나를 걸고, 경로당 묵은지와 청년 팀 멸치 육수로 끓인 가양 찌개를 한 그릇씩 나눈다.", "🥘 Both Gayang stew battle teams hang one big pot at the party and serve bowls of Gayang Stew: seniors' aged kimchi, youth team's anchovy broth."]],
    ["swinggift", !!K.swingGift?.state?.done, ["🕵️ 관저동 그네 탐정단: 잔치 마당 한쪽에 나무 동물을 숨겨 두고, 손님들에게 단서 쪽지를 주며 보물찾기를 연다.", "🕵️ The Gwanjeo Swing Detectives hide wooden animals around one end of the party and run a treasure hunt with clue slips for guests."]],
    ["plantclinic", !!K.plantClinic?.state?.done, ["🌵 도룡동 화분 병원 사람들: 잔치 마당 한쪽에 탁자를 펴고 손님 화분 흙에 손가락 두 마디 검사를 해 주며 나무젓가락을 나눈다.", "🌵 The Doryong plant clinic sets up a table at one end of the party, doing two-knuckle soil tests on guests' pots and handing out wooden chopsticks."]],
    ["nightroute", !!K.nightRoute?.state?.done, ["🚏 관평 공단 밤 버스 사람들: 잔치 마당 입구에 노란 버튼 모형을 세우고, 누르면 \"예약됐습니다\" 하고 불이 켜지는 놀이로 손님을 맞는다.", "🚏 The Gwanpyeong night-bus crew sets up a model yellow button at the party gate. Press it and it lights up: \"Booked.\""]],
    ["guardrest", !!K.guardRest?.state?.done, ["📺 월평동 아파트 사람들: 잔치 마당 한쪽에 작은 소파를 놓고 \"쉿, 휴게 중\" 팻말을 건 다음, 오래 서서 일하는 손님에게 십 분 앉았다 가라고 권한다.", "📺 The Wolpyeong apartment residents set a small sofa at one end of the party under a \"Shh, on break\" sign and invite guests who've been on their feet all day to sit for ten minutes."]],
    ["berryfarm", !!K.berryFarm?.state?.done, ["🫐 보문산 같이 농장 사람들: 잔치 마당 한쪽에서 우진이 손님들에게 블루베리 고르는 법을 가르치고, 작은 알로 만든 잼을 나눈다.", "🫐 The Together Farm crew from Bomunsan sets up at one end of the party, where Ujin teaches guests how to sort blueberries and shares jam made from the small ones."]],
    ["plazasax", !!K.plazaSax?.state?.done, ["🎷 대전역 광장 용수와 하랑: 잔치 마당 한쪽에서 색소폰과 기타로 손님 신청곡을 귀로 듣고 바로 연주한다.", "🎷 Yongsu and Harang from the station plaza take guests' requests at one end of the party and play them on sax and guitar by ear."]],
    ["uniformswap", !!K.uniformSwap?.state?.done, ["👕 탄방동 치수 바꾸는 옷장: 잔치 마당 한쪽에 옷걸이 봉을 세우고, 은숙이 손님 팔 길이를 재 주며 옛 교복 이야기를 들려준다.", "👕 The Tanbang size-swap closet sets up a hanging rail at one end of the party, where Eunsuk measures guests' arm lengths and tells old uniform stories."]],
    ["cornstall", !!K.cornStall?.state?.done, ["🌽 노은역 거리 가게 1호: 잔치 마당 입구에 옥수수 솥을 걸고, 신문지에 싼 찐 옥수수를 손님마다 반쪽씩 나눠 준다.", "🌽 Noeun Street Stall No. 1 sets up the corn pot at the party gate and hands every guest half an ear of steamed corn wrapped in newspaper."]],
    ["alleyfire", !!K.alleyFire?.state?.done, ["🧯 은행동 골목 상인들: 잔치 마당 한쪽에 연습용 불판을 놓고, 손님마다 소화기 쓰는 법을 차례로 알려 준다.", "🧯 The Eunhaeng alley merchants set up a practice fire tray at one end of the party and teach every guest how to use an extinguisher."]],
    ["rollernight", !!K.rollerNight?.state?.done, ["🛼 송촌 지하 롤러장 사람들: 잔치 마당에 무선 헤드폰을 나눠 주고, 바퀴 달린 신발로 손님들과 조용한 기차 줄을 만든다.", "🛼 The Songchon basement rink crew hands out wireless headphones at the party and forms a silent skate train with guests."]],
    ["lakeduck", !!K.lakeDuck?.state?.done, ["🦆 도안 호수공원 흰 오리 사람들: 잔치 마당 한쪽에 처음이와 다음이 사진을 걸고, \"반려동물을 버리지 마세요\" 스티커를 손님들과 함께 그린다.", "🦆 The Doan Lake Park duck crew hangs photos of First and Next at one end of the party and draws \"Please don't abandon pets\" stickers with guests."]],
    ["morningcart", !!K.morningCart?.state?.done, ["🥪 가양동 아침 수레 사람들: 잔치 마당 입구에 수레를 세우고, 손님마다 달걀 샌드위치 반쪽과 우유 한 팩을 건넨다.", "🥪 The Gayang morning cart crew parks the cart at the party gate and hands each guest half an egg sandwich and a carton of milk."]],
    ["woodboat", !!K.woodBoat?.state?.done, ["⛵ 갈마호 사람들: 잔치 마당 한가운데 작은 나무배를 세워 두고, 손님마다 구리못 하나씩 박아 보게 한다.", "⛵ The Galma boat crew sets the little wooden boat in the middle of the party and lets every guest drive in one copper nail."]],
    ["deerpath", !!K.deerPath?.state?.done, ["🦌 신성동 고라니 길 사람들: 잔치 마당 한쪽에 하온의 지도와 무인 카메라 영상을 띄우고, 숲에서 갑천까지 이어진 길을 손님들과 손가락으로 따라간다.", "🦌 The Sinseong deer path crew puts up Haon's map and the trail-camera footage at one end of the party and traces the route from woods to Gapcheon with guests."]],
    ["wheelhoop", !!K.wheelHoop?.state?.done, ["🦽 중구 휠체어 농구팀 보문 바퀴: 잔치 마당 한쪽에 낮은 골대를 세우고, 손님을 휠체어에 앉혀 골밑 슛을 던지게 한다.", "🦽 The Bomun Wheels wheelchair basketball team sets up a low hoop at one end of the party and has guests take shots from a wheelchair."]],
    ["dawnline", !!K.dawnLine?.state?.done, ["🍵 대전역 새벽 쉼터 사람들: 잔치 마당 입구에 각목 긴 의자를 놓고 보리차를 끓여 손님마다 한 잔씩 건넨다.", "🍵 The Daejeon Station dawn shelter folks set lumber benches at the party gate and hand every guest a cup of barley tea."]],
    ["parkpuzzle", !!K.parkPuzzle?.state?.done, ["🧩 둔산 공원 퍼즐 모임: 잔치 마당 한쪽에 커다란 퍼즐판을 펼치고, 지나가는 손님마다 한 조각씩 끼우게 한다.", "🧩 The Dunsan park puzzle group spreads a huge puzzle at one end of the party and has every passing guest place a piece."]],
    ["kestrelnest", !!K.kestrelNest?.state?.done, ["🪺 전민동 영순 할머니와 수빈: 잔치 마당 한쪽에서 황조롱이 둥지 영상을 틀고, 관찰 약속 세 줄을 아이들과 소리 내어 읽는다.", "🪺 Grandma Yeongsun and Subin from Jeonmin play the kestrel nest video at one end of the party and read the three watching promises aloud with the kids."]],
    ["brassband", !!K.brassBand?.state?.done, ["🎺 노은 동네 금관 합주단: 잔치 마당 입구에서 행진곡을 불며 손님을 맞는다. 튜바 소리에 아이들이 따라 걷는다.", "🎺 The Noeun Neighborhood Brass greets guests at the party gate with a march. Kids fall in step behind the tuba."]],
    ["skatelot", !!K.skateLot?.state?.done, ["🛹 유성 주말 보드장 아이들: 잔치 마당 한쪽에 고무 매트를 깔고, 헬멧 쓴 손님에게 보드 위에서 균형 잡는 법을 가르쳐 준다.", "🛹 The Yuseong skate-lot kids lay rubber mats at one end of the party and teach helmeted guests to balance on a board."]],
    ["grancafe", !!K.granCafe?.state?.done, ["👵 선화동 어르신 카페: 잔치 마당에 작은 커피 수레를 끌고 와서, 금 할머니가 손님마다 은행잎 라테를 내리고 칠판에 오늘의 한 줄을 적는다.", "👵 The Seonhwa-dong seniors' café rolls a small coffee cart to the party, where Grandma Geum pours ginkgo lattes and writes the day's saying on a chalkboard."]],
    ["sockseat", !!K.sockSeat?.state?.done, ["🧦 관저 양말목 뜨개 모임: 잔치 마당 의자마다 방석을 깔고, 손님들에게 손가락 베틀로 양말목 엮는 법을 가르쳐 준다.", "🧦 The Gwanjeo sock-loop circle puts a cushion on every chair at the party and teaches guests to weave loops on a finger loom."]],
    ["pepperroof", !!K.pepperRoof?.state?.done, ["🌶️ 송촌 옥상 고추밭 할머니들: 잔치 마당 한쪽에 건조망을 펼치고, 손님마다 볕에 비춰 씨가 보이는 태양초를 골라 보게 한다.", "🌶️ The Songchon rooftop pepper grandmas spread a drying rack at the party and let every guest hold a sun-dried pepper to the light until the seeds show."]],
    ["cherrymove", !!K.cherryMove?.state?.done, ["🌸 갈마동 벚나무 이웃들: 잔치 마당에 벚꽃잎 책갈피 만들기 판을 펴고, 손님마다 꽃잎 하나씩 눌러 가게 한다.", "🌸 The Galma-dong cherry neighbors set up a petal-pressing table at the party, and every guest presses one petal to take home."]],
    ["banhmi", !!K.banhMi?.state?.done, ["🥖 가양 시장 반미 가게와 빵집: 잔치 마당에 바게트 바구니를 들고 와서, 손님마다 한입 크기 반미를 두 나라 말로 소개하며 나눠 준다.", "🥖 The Gayang banh mi shop and bakery bring a basket of baguettes to the party and hand out bite-sized banh mi, introducing them in two languages."]],
    ["alleychair", !!K.alleyChair?.state?.done, ["🛋️ 유성 골목 의자 사람들: 잔치 마당 둘레에 이름표 단 의자를 놓고, 손님 누구나 쉬어 가며 의자 이름 맞히기를 한다.", "🛋️ The Yuseong alley-chair crew rings the party with name-tagged chairs, and guests rest while guessing each chair's name."]],
    ["nightcare", !!K.nightCare?.state?.done, ["🍳 관평 저녁 돌봄방 사람들: 잔치 마당에 된장국 솥과 바둑판을 놓고, 어르신과 아이가 짝을 지어 손님을 맞는다.", "🍳 The Gwanpyeong evening care room crew sets out a pot of doenjang soup and go boards at the party, with elders and kids greeting guests in pairs."]],
    ["liftboard", !!K.liftBoard?.state?.done, ["💬 노은 엘리베이터 질문판 이웃들: 잔치 마당 입구에 질문판을 세우고, 오는 손님마다 포스트잇에 \"오늘 저녁 뭐 드세요?\" 답을 쓰게 한다.", "💬 The Noeun elevator-board neighbors stand a question board at the party entrance and have every guest answer \"What's for dinner tonight?\" on a sticky note."]],
    ["puppetshow", !!K.puppetShow?.state?.done, ["🎎 대흥동 다락방 인형극단: 잔치 마당에 바퀴 달린 작은 무대를 끌고 와, 어흥이와 반쪽귀가 손님 아이들 손을 잡아 준다.", "🎎 The Daeheung-dong attic troupe rolls its little stage into the party, and Eoheung and Half-Ear shake hands with every young guest."]],
    ["rainwatch", !!K.rainWatch?.state?.done, ["⛈️ 중구 남쪽 반지하 골목 이웃들: 잔치 마당에 물막이판 하나를 세워 두고, 손님마다 호루라기 세 번 신호를 배워 가게 한다.", "⛈️ The southern Jung-gu basement alley neighbors stand a flood barrier at the party and teach every guest the three-whistle signal."]],
    ["doorname", !!K.doorName?.state?.done, ["🪟 대전역 쪽방 골목 이웃들: 잔치 마당에 작은 활판 틀을 들고 와서, 손님마다 원하는 이름 한 줄을 찍어 준다.", "🪟 The neighbors from the alley behind Daejeon Station bring a small letterpress frame to the party and print one line, any name you like, for each guest."]],
    ["darkhour", !!K.darkHour?.state?.done, ["🌌 신성동 별 보는 이웃들: 잔치 마당 한쪽 불을 줄이고 망원경 세 대를 세워, 손님마다 달과 토성을 한 번씩 보게 한다.", "🌌 The Sinseong stargazing neighbors dim one corner of the party, set up three telescopes, and give every guest a look at the moon and Saturn."]],
    ["grannote", !!K.granNote?.state?.done, ["🫶 관저 손주 키우는 어르신 모임: 잔치 마당에 바둑알 수학 판을 펼치고, 아이 손님들에게 가르기, 모으기를 가르쳐 준다.", "🫶 The Gwanjeo grandparents' group sets up a go-stone math board at the party and teaches kid guests splitting and gathering."]],
    ["lakevillage", !!K.lakeVillage?.state?.done, ["💧 송촌 실향민 모임: 잔치 마당에 천 지도를 펼쳐 두고, 손님들이 지도 위를 걸으며 QR로 어르신 목소리를 듣게 한다.", "💧 The Songchon displaced villagers spread the cloth map at the party and let guests walk across it, listening to the elders' voices through the QR codes."]],
    ["firstroom", !!K.firstRoom?.state?.done, ["🥄 갈마 원룸 이웃들: 잔치 마당 한쪽에 미역국 냄비를 놓고, 숟가락 열쇠고리를 단 하늬가 손님마다 한 그릇씩 떠 준다.", "🥄 The Galma studio neighbors set out a pot of seaweed soup, and Hanui, spoon keyring and all, serves every guest a bowl."]],
    ["lifephoto", !!K.lifePhoto?.state?.done, ["🧓 유성 사진관 사람들: 잔치 마당 한쪽에 배경 천과 조명을 세우고, 어르신 손님부터 한 장씩 인생 사진을 찍어 준다.", "🧓 The Yuseong studio crew sets up a backdrop and lights at the party and takes a best-ever portrait of every guest, elders first."]],
    ["lastclass", !!K.lastClass?.state?.done, ["🧑‍🏫 가양 언덕 학교 졸업생들: 잔치 마당에 낡은 학교 종을 걸고, 손님 누구나 한 번씩 쳐 보게 한다. 옆에선 박 터뜨리기 판이 열린다.", "🧑‍🏫 The Gayang hilltop school alumni hang the old school bell at the party and let any guest ring it. A basket-bursting game runs alongside."]],
    ["jangdok", !!K.jangDok?.state?.done, ["🧂 노은 장독대 이웃들: 잔치 마당에 장독 하나를 들고 와서, 오는 손님마다 된장 한 숟갈 떠 넣은 국을 나눈다.", "🧂 The Noeun jar-stand neighbors bring one jar to the party and hand out soup with a spoonful of doenjang for every guest."]],
    ["cricketfield", !!K.cricketField?.state?.done, ["🏏 관평 일요일 크리켓 사람들: 잔치 마당 끝에 막대 세 개를 세우고, 지나가는 손님에게 테이프 공을 한 번씩 던져 보게 한다.", "🏏 The Gwanpyeong Sunday cricket crowd sets up three stumps at the edge of the party and lets passing guests bowl a taped ball."]],
    ["tugrope", !!K.tugRope?.state?.done, ["🥁 은행동 골목 사람들: 잔치 마당 한가운데에 짚 줄을 깔고, 손님 누구나 북 장단에 맞춰 한 번씩 당겨 보게 한다.", "🥁 The Eunhaeng-dong alley folks lay a straw rope across the middle of the party and let any guest give it a pull to the drumbeat."]],
    ["owlbus", !!K.owlBus?.state?.done, ["🦉 유성 올빼미 버스 사람들: 잔치 마당 끝에 올빼미 스티커를 붙인 의자 줄을 놓고, 늦게 오는 손님을 위해 \"막차 아직 있어요\" 팻말을 단다.", "🦉 The Yuseong owl bus crew lines up chairs with owl stickers at the far end of the party, with a sign for latecomers: \"There's still a bus.\""]],
    ["jobcard", !!K.jobCard?.state?.done, ["📇 노은 요양원 어르신들: 잔치 마당 입구에서 옛 직업 명함을 한 장씩 건네며 인사한다. \"시내버스 102번, 삼십 년 무사고.\"", "📇 The Noeun care home residents greet guests at the party entrance with their old job cards. \"Route 102, thirty years accident-free.\""]],
    ["riderrest", !!K.riderRest?.state?.done, ["🪖 둔산 라이더 쉼터 사람들: 잔치 마당 한쪽에 난로와 충전기를 놓고, 오가는 배달 라이더들이 잠깐 앉아 가게 한다.", "🪖 The Dunsan rider rest stop crew sets up a heater and chargers at the party so passing delivery riders can sit a minute."]],
    ["flowergate", !!K.flowerGate?.state?.done, ["🌷 대전역 뒤 골목 꽃밭 이웃들: 잔치 마당 입구에 이름표 달린 화분을 줄지어 놓고, 가져가고 싶은 사람은 이름을 적게 한다.", "🌷 The garden neighbors from behind Daejeon Station line the party entrance with tagged pots; anyone who wants one writes their name on it."]],
    ["alleysound", !!K.alleySound?.state?.done, ["👂 중구 골목 소리 지도 사람들: 잔치 마당 벽에 지도를 걸고, 핀을 누르면 옛 골목 대문 소리가 나게 해 둔다.", "👂 The south Jung-gu sound-map crew hangs the map on a party wall; tap a pin and an old alley gate creaks."]],
    ["longgreen", !!K.longGreen?.state?.done, ["🚦 용전 건널목 봉사단: 잔치 마당 입구에 노란 깃발 통을 세우고, 길 건너 들어오는 손님마다 깃발을 하나씩 들려 준다.", "🚦 The Yongjeon crossing volunteers set yellow flag bins at the party entrance and hand every guest crossing the street a flag."]],
    ["gateball", !!K.gateBall?.state?.done, ["🏑 관평 \"새벽\"과 \"방과 후\" 팀: 잔치 마당 한쪽에 작은 문 셋과 골대를 세워 누구나 한 번씩 굴리고 차게 한다.", "🏑 Gwanpyeong's \"Dawn\" and \"After School\" teams set up three little gates and a goal at the party for anyone to roll and kick."]],
    ["poemwall", !!K.poemWall?.state?.done, ["✒️ 탄방동 한글 교실 어르신들: 잔치 마당 한쪽 벽에 시 열두 편을 다시 걸고, 겹받침 노래를 다 같이 부른다.", "✒️ The Tanbang literacy class elders rehang their twelve poems on a party wall and sing the double-consonant song together."]],
    ["sidegate", !!K.sideGate?.state?.done, ["🎒 도안 두 단지 이웃들: 잔치 마당에 작은 나무 문을 세워 두고, 지나는 사람마다 양쪽 기둥에 손도장을 찍게 한다.", "🎒 The two Doan complexes set up a small wooden gate at the party and invite everyone to press handprints on both posts."]],
    ["newstop", !!K.newStop?.state?.done, ["🌳 송촌 느티나무 정류장 사람들: 잔치 마당 입구에 \"이번 정류장은 잔치 마당입니다\" 팻말을 세우고 안내 방송 흉내를 낸다.", "🌳 The Songchon Zelkova stop crew puts up a sign at the party entrance, \"This stop is the party,\" and imitates the bus announcement."]],
    ["scrollgift", !!K.scrollGift?.state?.done, ["㊗️ 갈마동 표구사 아이들: 잔치 마당에 화선지를 펼쳐 놓고 손님마다 한 글자씩 써 축하 족자를 만든다.", "㊗️ The Galma-dong framing shop kids spread rice paper at the party and have every guest add one character to a celebration scroll."]],
    ["boxstop", !!K.boxStop?.state?.done, ["🦺 은행동 박스 정거장 가게들: 잔치 마당 입구에 접은 박스 자리를 만들고, 구 씨 어르신의 반짝이는 리어카를 세워 둔다.", "🦺 The Eunhaeng-dong box-stop shops set a folded-box corner at the party entrance, with Gu's glowing cart parked beside it."]],
    ["knifegrind", !!K.knifeGrind?.state?.done, ["🔪 유성 장날 칼갈이 두 사람: 잔치 마당 한쪽에서 종이 한 장을 소리 없이 가르는 칼 시범을 보인다.", "🔪 The two Yuseong market sharpeners demonstrate a blade slicing paper without a sound in a corner of the party."]],
    ["pricetag", !!K.priceTag?.state?.done, ["🍐 중앙시장 칠판 가게들: 잔치 상 앞에 작은 칠판을 세우고 \"오늘 잔치 과일, 한 알씩 드세요\"라고 적는다.", "🍐 The Jungang Market chalkboard stalls set a small board by the party table: \"Today's party fruit, take one each.\""]],
    ["openfactory", !!K.openFactory?.state?.done, ["🏭 관평 열린 공장 사람들: 잔치 마당에 나사 열쇠고리 바구니를 놓고 \"어긋난 것도 쓸 데가 있어요\" 팻말을 단다.", "🏭 The Gwanpyeong open factory crew sets out a basket of screw key rings with a sign: \"Misfits have a use too.\""]],
    ["braillepath", !!K.braillePath?.state?.done, ["🫱 탄방동 노란 길 모임: 잔치 마당 입구부터 자리까지 노란 테이프로 길을 내고, 그 위에 아무것도 두지 않는다.", "🫱 The Tanbang yellow line group tapes a yellow path from the party entrance to the seats, and keeps it completely clear."]],
    ["whybox", !!K.whyBox?.state?.done, ["❔ 도룡동 왜요 우체통 아이들: 잔치 마당에 작은 질문함을 놓고 \"어른도 넣어도 돼요\" 팻말을 단다.", "❔ The Why? Mailbox kids from Doryong-dong set up a small question box at the party with a sign: \"Grown-ups can ask too.\""]],
    ["villagecast", !!K.villageCast?.state?.done, ["📢 도안 아파트 방송실 사람들: 잔치 마당에 휴대용 스피커를 놓고 딩동댕 신호음과 함께 \"오늘 잔치 소식\"을 짧게 전한다.", "📢 The Doan complex broadcast crew sets up a portable speaker at the party and announces \"today's party news\" after the chime."]],
    ["harmonica", !!K.harmonica?.state?.done, ["🪗 보문산 하모니카 동호회 여덟 명: 잔치 마당 담벼락 앞에 반원으로 서서 축하곡을 분다. 박자가 딱 맞는다.", "🪗 The eight-member Bomunsan harmonica club stands in a half circle by the party wall and plays a celebration song, perfectly in time."]],
    ["rooftopfilm", !!K.rooftopFilm?.state?.done, ["📽️ 송촌동 남궁 과장님: 빔 프로젝터를 들고 와 잔치 마당 끝 하얀 벽에 옛날 영화를 띄운다.", "📽️ Manager Namgung from Songchon brings the projector and puts an old film up on a white wall at the edge of the party."]],
    ["phonebooth", !!K.phoneBooth?.state?.done, ["☎️ 갈마동 엄 주무관: 부스 책방에서 이름 칸이 꽉 찬 책 한 권을 들고 와 잔치 손님들에게 돌려 읽게 한다.", "☎️ Officer Eom from Galma brings a booth book with a full name page and passes it around the party."]],
    ["terminalpiano", !!K.terminalPiano?.state?.done, ["🎼 복합터미널 변 할아버지: 잔치 마당 구석 낡은 피아노를 보자마자 앞판을 떼고 조율부터 한다. \"잔치 피아노가 틀리면 안 되지.\"", "🎼 Mr. Byun from the terminal spots the old piano at the party and starts tuning it straight away. \"A party piano can't be out of tune.\""]],
    ["ginkgo", !!K.ginkgo?.state?.done, ["🍂 선화동 경로당 구 회장님: 구운 은행을 종이컵에 열 알씩 담아 나눠 준다. \"열 알만. 많이 먹으면 탈 나.\"", "🍂 Chair Koo from the Seonhwa senior center hands out paper cups of roasted ginkgo, ten each. \"Just ten. Too many and you'll get sick.\""]],
    ["umbrellabin", !!K.umbrellaBin?.state?.done, ["🌂 노은역 앞 함 약사님: 꼬리표 단 우산 한 묶음을 잔치 입구에 세워 둔다. \"비 오면 쓰고, 아무 약국에나 돌려줘요.\"", "🌂 Pharmacist Ham sets a bundle of tagged umbrellas at the party entrance. \"Use one if it rains, return it to any pharmacy.\""]],
    ["dictation", !!K.dictation?.state?.done, ["🐔 도룡동 니나와 지우: 그림 카드 묶음을 들고 와 잔치 손님들에게 받아쓰기 문제를 낸다. \"닭이!\"", "🐔 Nina and Jiwoo from Doryong bring their picture cards and quiz the party guests. \"Dalgi!\""]],
    ["nightexam", !!K.nightExam?.state?.done, ["🧾 터미널 편의점 준서: 합격증 사진을 휴대폰 배경으로 해 놓고 와서 잔치 음료를 나른다. \"오늘은 내가 알바 아니고 손님이에요.\"", "🧾 Junseo from the terminal store arrives with the pass certificate as phone wallpaper and carries drinks. \"Today I'm a guest, not staff.\""]],
    ["firstswim", !!K.firstSwim?.state?.done, ["🛟 도안동 임 할머니와 손녀: 바다에서 주워 온 조개껍데기를 한 줌씩 나눠 준다. \"25미터 기념이야.\"", "🛟 Grandma Im and her granddaughter hand out seashells from the beach. \"For my twenty-five meters.\""]],
    ["kidpaper", !!K.kidPaper?.state?.done, ["🖍️ 관평 어린이 신문 아이 셋: 잔치 특별호를 나눠 준다. 1면 사진은 잔치 마당이다.", "🖍️ The three Gwanpyeong kid reporters hand out a party special edition. The front-page photo is the party itself."]],
    ["cottonquilt", !!K.cottonQuilt?.state?.done, ["☁️ 중앙시장 솜틀집 탁 사장님: 솜방석 한 아름을 들고 왔다. \"잔치 자리 딱딱하면 안 되지.\"", "☁️ Mr. Tak from the cotton shop arrives with an armful of cotton cushions. \"Can't have hard seats at a party.\""]],
    ["touchbook", !!K.touchBook?.state?.done, ["🐰 중구 작은 도서관 여 사서님과 소리: 손으로 읽는 그림책을 잔치 탁자에 펼친다. 어른들이 눈을 감고 토끼 귀를 만져 본다.", "🐰 Librarian Yeo and Sori open the touch book on the party table. Grown-ups close their eyes to feel the rabbit ears."]],
    ["bansang", !!K.bansang?.state?.done, ["🔉 탄방동 민 통장님과 704호 아이: 아이가 잔치 마당에서 줄넘기 시범을 보인다. 이번엔 매트 위에서, 해 지기 전에.", "🔉 Rep Min and the kid from 704: the kid shows off jump rope at the party, on a mat, before sunset."]],
    ["bojagi", !!K.bojagi?.state?.done, ["🪡 유성 수선집 곽 할머니: 보자기 한 보따리를 풀어 잔치 음식을 싸 가라고 하나씩 나눠 준다.", "🪡 Grandma Kwak from the Yuseong tailor unties a bundle and hands out bojagi so everyone can wrap up leftovers."]],
    ["sharebike", !!K.shareBike?.state?.done, ["🚵 갈마 자전거포 배 사장님: 나눔 자전거를 탄 아이들이 줄지어 잔치 마당으로 들어온다. 종소리가 한꺼번에 울린다.", "🚵 Mr. Bae from the Galma bike shop: kids on the shared bikes ride into the party in a line, all ringing their bells at once."]],
    ["poomsae", !!K.poomsae?.state?.done, ["🥋 송촌 태권도장 관장님과 하람: 하람이 새 띠를 매고 잔치 마당에서 품새 시범을 보인다. 기합이 마당 끝까지 울린다.", "🥋 The Songchon instructor and Haram: Haram, in a new belt, demonstrates a form at the party. The kiai reaches the far end of the yard."]],
    ["handtalk", !!K.handTalk?.state?.done, ["🤟 노은 포장마차 윤 사장님: 떡볶이 큰 통을 들고 왔다. 그림 메뉴판도 잔치 탁자에 세운다. \"번호로 받아요!\"", "🤟 The Noeun stall owner brings a big pot of tteokbokki and props the picture menu on the party table. \"Orders by number!\""]],
    ["recordshop", !!K.recordShop?.state?.done, ["📀 은행동 레코드 가게 남 사장님: 판 상자 하나를 들고 왔다. \"잔치 음악은 신청곡으로 받을게요. 쪽지 돌려요!\"", "📀 Mr. Nam from the Eunhaeng-dong record shop arrives with a crate of records. \"Party music is by request. Pass the slips around!\""]],
    ["oldradio", !!K.oldRadio?.state?.done, ["📻 전민동 정 박사님과 하은: 고친 라디오를 들고 왔다. \"잔치 음악은 우리 라디오가 맡을게요.\"", "📻 Dr. Jeong and Haeun from Jeonmin-dong bring the fixed radio. \"Our radio will handle the party music.\""]],
    ["tramwork", !!K.tramwork?.state?.done, ["🍡 솔떡방 명순 사장님: 떡 상자를 들고 왔다. \"공사 가림막 화살표 선생님 덕에 줄 서는 가게 됐어요.\"", "🍡 Myeongsun from the rice cake shop brings a box. \"Thanks to my arrow teacher, people line up at my shop now.\""]],
    ["docent", !!K.docent?.state?.done, ["🖼️ 시립미술관 한 해설사님: 관람객 엽서 묶음을 건넨다. \"'초록 강 설명해 준 언니 또 와요' 이런 게 열 장도 넘어요.\"", "🖼️ Guide Han from the city art museum hands you a stack of visitor postcards. \"More than ten say 'Please bring back the one who explained the green river.'\""]],
    ["concert", !!K.lakeConcert?.state?.done, ["🎻 도안 호숫가 단지 윤 소장님: 엘리베이터 거울에 붙은 쪽지를 보여 준다. \"704호입니다, 첼로 소리 잘 들었어요.\" \"요즘은 이런 쪽지가 매일 붙어요.\"", "🎻 Manager Yoon of the Doan lakeside complex shows you a note stuck to the elevator mirror: \"From 704, loved the cello.\" \"Notes like this go up every day now.\""]],
    ["auction", !!K.auction?.state?.done, ["🍎 노은 과일가게 정 사장님: 깁스를 풀고 경매장에서 손을 번쩍 든다. \"학생한테 배운 대로 기다리기도 해 봤어. 싸게 샀다!\"", "🍎 Mr. Jeong of the Noeun fruit stall, cast off, raises a hand high at the auction. \"I tried your 'wait one more call' trick. Got a bargain!\""]],
    ["recipe", !!K.recipeBook?.state?.done, ["📓 반찬가게 최 할머니: 손주가 처음 혼자 무친 시금치나물을 맛보라고 내민다. \"공책대로 했대. 고소하지?\"", "📓 Grandma Choi at the side-dish shop offers a taste of the spinach her grandchild made alone for the first time. \"Followed the notebook exactly. Nutty, isn't it?\""]],
    ["puffer", !!K.puffer?.state?.done, ["🍿 유성 장터 떡집 막내딸: 장갑 낀 손으로 뻥튀기 한 봉지를 건넨다. \"할아버지가 그러는데, 학생이 소리 제일 잘 들었대요.\"", "🍿 The rice-cake shop's daughter at Yuseong market hands you a bag with gloved hands. \"Grandpa says you were the best at hearing the right moment.\""]],
    ["storytime", !!K.storytime?.state?.done, ["🧸 관평 작은도서관 서 사서: 게시판 사진을 보여 준다. 아이들이 거북 흉내를 내며 줄을 서 있다. \"요즘 토요일이 제일 북적여요.\"", "🧸 Librarian Seo at the Gwanpyeong little library shows you a photo from the board: kids lined up doing turtle impressions. \"Saturdays are our busiest days now.\""]],
    ["otter", !!K.otter?.state?.done, ["🦦 생태 해설사 강 선생님: 휴대폰 영상을 틀어 준다. 바닥 조명 옆을 수달 셋이 지나간다. \"이 장면, 학생 덕분에 찍힌 거예요.\"", "🦦 Ms. Kang the ecology guide plays a clip. Three otters pass by the new ground lights. \"This shot exists because of you.\""]],
    ["studio", !!K.studioShow?.state?.done, ["🏺 가양 공방 한 선생님: 작은 접시를 하나씩 나눠 준다. \"전시회 뒤로 수강생이 두 배가 됐어요. 다 학생 덕분이에요.\"", "🏺 Ms. Han from the Gayang studio hands out little plates. \"Twice the students since the show. All thanks to you.\""]],
    ["bookshop", !!K.bookshop?.state?.done, ["📚 헌책방 윤 사장님: 도장 찍힌 책을 한 아름 안고 왔다. \"잔치에 책 선물이 빠지면 쓰나.\"", "📚 Mr. Yoon from the bookshop arrives with an armful of stamped books. \"Can't have a party without books.\""]],
    ["robot", !!K.roboPilot?.state?.done, ["🤖 작은별 로보틱스 팀장: 로봇 송이가 뒤따라 들어온다. 송이 머리 위에 꽃다발이 얹혀 있다. \"송촌 주민들이 보냈어요.\"", "🤖 The Small Star Robotics lead walks in with Songi the robot behind, a bouquet balanced on its head. \"From the Songchon residents.\""]],
    ["taste", Object.keys(K.tastes?.state?.got || {}).length >= 8, ["🍲 중앙시장 칼국숫집 사장님: 커다란 냄비째 들고 왔다. \"도장 여덟 개 다 찍은 학생 있다길래. 오늘은 공짜!\"", "🍲 The Jungang market kalguksu owner arrives carrying a whole pot. \"Heard someone got all eight stamps. On the house today!\""]],
    ["blood", (K.blood?.state?.n || 0) >= 3, ["🩸 헌혈의 집 간호사: 주스 한 상자를 내려놓는다. \"세 번이나 와 준 학생이죠? 덕분에 누군가 수술을 받았어요.\"", "🩸 A nurse from the blood center sets down a box of juice. \"You came three times, right? Someone got their surgery thanks to people like you.\""]],
    ["uam", (K.uam?.state?.good || 0) >= 3, ["🏯 우암사적공원 관리 선생님: 공원 안내 책자를 한 묶음 들고 왔다. \"다음 판에는 해설 봉사자 이름도 넣을까 해요.\"", "🏯 The Uam park caretaker brings a stack of park brochures. \"We might print the volunteer guides' names in the next edition.\""]],
    ["bakery", (K.bakeryJob?.state?.shifts || 0) >= 5, ["🥐 달빛제과 사장님: 딸기 시루를 통째로 들고 왔다. \"우리 집 식구 잔치에 이게 빠지면 안 되지.\"", "🥐 Dalbit Bakery owner: Brings a whole strawberry cake. \"Can't have a family party without this.\""]]
  ];
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };

  K.onBuilt(() => {
    const h = () => K.clock?.hour ?? 19;
    const place = () => (K.transit?.places?.() || []).find(p => p.id === PLACE);
    const pname = () => K.transit?.nameOf?.(PLACE) || PLACE;
    const near = () => { if (ANY) return true; const q = place(), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 260); };
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const stories = () => STORIES().filter(s => s[1]);
    const ready = () => !S.done && stories().length >= NEED;
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.citizen) K.bag.ITEMS.citizen = { ic: "🏙️", n: ["명예 대전 시민증", "Honorary Daejeon citizen card"], price: 0, slot: "card", fx: { fare: 0.3 }, d: ["카드 칸: 버스 요금 -30%. 대전역 사장님들이 만들어 준 카드", "Card: -30% bus fare. Made by the station shop owners"] }; };
    setTimeout(reg, 0);
    function party(ids) {
      if (!ready() || !near() || (!ANY && (h() < 18 || h() >= 21))) return null;
      ids = [...new Set(ids || [])].filter(id => friends().includes(id)).slice(0, 3);
      const st = stories().map(s => s[0]);
      S.done = 1; save(); reg();
      K.rpg?.addXP?.(200, L("명예 대전 시민", "Honorary Daejeon citizen"));
      for (const id of ids) K.bonds?.add?.(id, 5, "citizenParty");
      const B = K.bag?.state; if (B) { B.inv.citizen = 1; try { localStorage.setItem("kaist.bag.v1", JSON.stringify(B)); } catch (e) {} }
      K.life?.add?.("fun", 30); K.life?.add?.("social", 40); K.clock?.advance?.(120);
      K.emit("citizenParty", { ids, stories: st });
      return { ids, stories: st };
    }
    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "citizen"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    const title = () => el("h2", null, L("🏙️ 대전역 앞 고마움 잔치", "🏙️ The Station Thank-You Party"));
    function open() {
      const parts = [title()];
      if (S.done) { parts.push(el("p", null, L("명예 대전 시민증은 가방 카드 칸에 있어요.", "Your honorary citizen card is in your bag's card slot."))); return frame(parts); }
      const st = stories();
      if (st.length < NEED) { parts.push(el("p", null, L(`시내 이야기를 ${NEED}개 끝내면 대전역 사장님들이 잔치를 열어 줘요. 지금 ${st.length}/${NEED}.`, `Finish ${NEED} city stories and the station shop owners will throw you a party. ${st.length}/${NEED} so far.`))); return frame(parts); }
      if (!near() || (!ANY && (h() < 18 || h() >= 21))) { parts.push(el("p", null, L(`${pname()} 동네에서 저녁 6시부터 9시 사이에 열려요. 친구를 데려가도 돼요.`, `It's in ${pname()}, 6 to 9 p.m. Bring friends.`))); return frame(parts); }
      parts.push(el("p", null, L("국밥집 앞 골목에 상이 길게 놓였다. 누구를 데려왔지?", "Tables stretch down the alley outside the soup shop. Who did you bring?")));
      const pick = new Set(), box = el("div"); box.style.cssText = "display:flex;flex-wrap:wrap;gap:4px";
      for (const id of friends().slice(0, 10)) { const b = btn(`${emo(id)} ${nm(id)}`, () => { if (pick.has(id)) pick.delete(id); else if (pick.size < 3) pick.add(id); b.style.outline = pick.has(id) ? "2px solid #f2cc8f" : ""; }); b.dataset.mate = id; box.append(b); }
      const go = btn(L("🎉 잔치 자리에 앉기", "🎉 Take a seat"), () => { const r = party([...pick]); if (r) endView(r); }); go.id = "citizen-go"; go.style.marginTop = "8px";
      parts.push(box, go); frame(parts);
    }
    function endView(r) {
      const h3 = el("h3", null, L("🏙️ 명예 대전 시민", "🏙️ Honorary Daejeon Citizen")); h3.id = "citizen-done";
      const parts = [title()];
      for (const s of STORIES()) if (r.stories.includes(s[0])) parts.push(el("p", null, P(s[2])));
      if (r.ids.length) parts.push(el("p", null, L(`${r.ids.map(nm).join(", ")}: "너 대전에서 이런 일을 다 하고 다닌 거야?" 우정 +5`, `${r.ids.map(nm).join(", ")}: "You did all this around Daejeon?" +5 friendship`)));
      parts.push(h3, el("p", null, L("국밥집 사장님이 코팅한 카드를 내민다. 사장님들 서명이 빼곡하다. \"이걸로 버스 타면 기사님들이 알아봐.\"", "The soup shop owner hands you a laminated card covered in signatures. \"Show this on the bus. The drivers will know.\"")), el("p", "sub", L("XP +200, 가방에 🏙️ 명예 대전 시민증(카드 칸: 버스 요금 -30%)", "+200 XP, 🏙️ honorary citizen card in your bag (card slot: -30% bus fare)")));
      frame(parts);
    }
    let acc = 0;
    K.onFrame(() => { const now = performance.now(); if (now - acc < 5000) return; acc = now; if (ready() && !S.told) { S.told = 1; save(); K.toast?.(L("🏙️ 대전역 사장님들이 연락을 보냈다. \"학생, 저녁에 대전역 앞으로 와. 잔치 열었어!\"", "🏙️ A message from the station shop owners: \"Come to the station this evening. We're throwing a party!\""), true); } });
    (K.goalHooks = K.goalHooks || []).push(() => { if (!ready()) return null; const q = place(), here = near(); return { ic: "🏙️", color: "#d0a040", t: L("대전역 고마움 잔치", "Station thank-you party"), m: L(`${pname()}, 18~21시`, `${pname()}, 18:00-21:00`), ...(here || !q ? { go: () => open() } : { x: q.x, z: q.z, place: pname() }) }; });
    K.citizen = { stories: () => stories().map(s => s[0]), ready, party, open, get state() { return S; } };
  });
})();
