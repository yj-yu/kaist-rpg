/* campus-sitcom.js: 캠퍼스 시트콤. 관악 RPG sitcom.js를 KAIST에 맞게 새 캐스트와 새 에피소드로 다시 썼다.
   - 길을 걷다 보면 가끔(실제 3~5분에 한 번, 하루 6편까지) "저쪽이 시끌시끌하다"가 뜬다. 40초 안에 E로 구경한다.
   - 가상 고정 캐스트 여섯 명. 에피소드 20편(연작 '세탁기 전쟁', '축제 부스 대작전' 각 3부 + 단편 14편). 장면마다 선택 2~3개, 고르는 대로 다른 결말.
   - 가까운 건물 종류(기숙사, 식당, 도서관, 연구동, 강의동, 동아리)에 맞는 에피소드가 먼저 나온다. 연작은 차례대로.
   - 새 결말마다 20 XP(하루 120까지), 결말 도감에서 본 에피소드를 다시 보고 다른 결말을 찾을 수 있다. 결말마다 캐스트 한 명 호감 +1.
   저장 localStorage "kaist.sitcom.v1" {seen:{ep:1}, ends:{"ep:i":1}, aff:{}, day, today, xp}
   API: KRPG.sitcom = {open, play(id), choose(id,i), trigger(force), place(), EPS, state}  끄기: ?sitcom=0 */
(function () {
  "use strict";
  if (/[?&]sitcom=0\b/.test(location.search)) return;
  const K = window.KRPG, L = (a, b) => I18N.L(a, b), P = a => L(a[0], a[1]);
  const KEY = "kaist.sitcom.v1", DAILY = 6, XP = 20, XP_CAP = 120, WINDOW = 40;
  const CAST = {
    mj: { ic: "🤖", n: ["민재", "Minjae"], d: ["3학년. 귀찮은 일은 전부 스크립트로 만든다. 스크립트 만드는 일이 제일 귀찮다.", "Junior. Automates every chore. Writing the scripts is the biggest chore of all."] },
    hn: { ic: "🐣", n: ["하늘", "Haneul"], d: ["새내기. 넙죽이 굿즈를 모은다. 캠퍼스 소문은 일단 믿고 직접 확인하러 간다.", "Freshman. Collects Neopjuki goods. Believes every campus rumor, then goes to check."] },
    sj: { ic: "☕", n: ["서진", "Seojin"], d: ["대학원생. 실험실에서 산다. 문장이 짧다.", "Grad student. Lives in the lab. Speaks in short sentences."] },
    yn: { ic: "🎨", n: ["유나", "Yuna"], d: ["2학년. 무엇이든 보면 일단 고칠 점 세 가지를 말한다. 칭찬도 세 가지 한다.", "Sophomore. Gives three notes on anything in sight. Also three compliments."] },
    dy: { ic: "📣", n: ["도윤", "Doyun"], d: ["동아리 회장. 행사 계획표가 A3 세 장이다. 계획에 없는 일이 생기면 계획표를 한 장 더 뽑는다.", "Club president. Event plans run three A3 pages. Surprises get a fourth page."] },
    pf: { ic: "🎓", n: ["물리 교수님", "The physics professor"], d: ["교양 물리 담당. 강의는 명강, 일상은 허당. 학생들 이름을 다 외운다.", "Teaches intro physics. Brilliant lecturer, clumsy human. Knows every student's name."] }
  };
  // ep: id, arc(연작 이름 또는 null), at(장소 종류 또는 any), t, lines [[누가|null, 대사]], q, c [[고르기, 결말, 호감 캐스트]]
  const EPS = [];
  const ep = (id, arc, at, t, lines, q, c) => EPS.push({ id, arc, at, t, lines, q, c });
  const W = ["세탁기 전쟁", "The Laundry War"];
  ep("w1", W, "dorm", ["세탁기 전쟁 1부: 예약 스크립트", "Laundry War, Part 1: The Booking Script"], [
    [null, ["일요일 밤 기숙사 세탁실. 세탁기 여섯 대 화면에 모두 '민재 예약'이 떠 있다.", "Sunday night, dorm laundry room. All six washers display 'Reserved: Minjae'."]],
    ["mj", ["예약 앱이 열리는 순간 0.2초 만에 잡게 했어. 테스트로 돌렸는데 다 잡혀 버렸네.", "I made it book the moment the app opens, in 0.2 seconds. It was a test run. It booked everything."]],
    ["dy", ["우리 동아리 단체복 빨래가 오늘 밤 계획표 2쪽에 있었는데.", "Our club uniforms were on page 2 of tonight's plan."]]],
    ["빨래 바구니를 든 사람들이 줄을 선다.", "People with laundry baskets start to line up."], [
    [["'다섯 대는 풀어 줘'", "'Release five of them'"], ["민재는 예약 다섯 개를 풀었다. 그런데 스크립트가 풀린 예약을 0.2초 만에 다시 잡았다. 결국 플러그를 뽑았다.", "Minjae released five bookings. The script re-booked them in 0.2 seconds. Minjae ended up unplugging the laptop."], "mj"],
    [["도윤에게 '계획표에 세탁 줄 서기를 넣어요'", "Tell Doyun 'Add queueing to the plan'"], ["도윤은 그 자리에서 계획표 2쪽 아래에 '세탁 대기(예비)'를 손글씨로 적었다. 기다리는 동안 단체복 접는 법 연습까지 했다.", "Doyun handwrote 'Laundry queue (backup)' at the bottom of page 2. While waiting, the club practiced folding uniforms."], "dy"],
    [["내 빨래는 내일 하기로 한다", "Do your laundry tomorrow"], ["다음 날 아침 세탁실은 텅 비어 있었다. 세탁기 여섯 대가 모두 '민재 예약'으로 밤새 돌았기 때문이다. 민재의 양말 한 켤레만.", "Next morning the room was empty, because all six washers ran overnight under Minjae's name. With one pair of Minjae's socks inside."], "hn"]]);
  ep("w2", W, "dorm", ["세탁기 전쟁 2부: 실험복", "Laundry War, Part 2: The Lab Coat"], [
    [null, ["밤 11시. 서진이 실험복을 들고 세탁실에 서 있다. 소매에 정체 모를 얼룩.", "11 p.m. Seojin stands in the laundry room holding a lab coat. Mystery stain on the sleeve."]],
    ["sj", ["이거. 오늘. 빨아야 함.", "This. Today. Must wash."]],
    ["mj", ["스크립트 고쳤어. 이제 공정하게 1인 1대야. 근데 서진 선배는 앱에 가입을 안 했잖아.", "Fixed the script. One washer per person now. But you never signed up for the app."]]],
    ["서진이 휴대폰을 꺼낸다. 비밀번호를 기억하지 못한다.", "Seojin pulls out a phone. Can't remember the password."], [
    [["가입을 도와준다", "Help with sign-up"], ["가입은 3분, 이메일 인증은 40분 걸렸다. 그동안 서진은 세탁실 벽에 기대 선 채로 잠들었다. 빨래는 자정에 시작됐다.", "Sign-up took three minutes, email verification forty. Seojin fell asleep standing against the wall. The wash started at midnight."], "sj"],
    [["'손빨래 어때요?'", "'How about hand washing?'"], ["서진은 세면대에서 실험복을 빨면서 세제 농도와 거품 높이를 기록했다. 다음 주 랩미팅 자료에 한 장이 들어갔다.", "Seojin hand-washed it while recording detergent concentration and foam height. One slide made it into next week's lab meeting."], "sj"],
    [["민재에게 '서진 선배 것도 넣어 줘'", "Ask Minjae to book one for Seojin"], ["민재는 스크립트에 '서진 선배 예외' 한 줄을 넣었다. 그 줄이 버그를 일으켜 그날 밤 세탁기는 서진 이름으로만 돌았다. 공정해졌다.", "Minjae added one line: 'exception for Seojin'. It caused a bug and every washer ran under Seojin's name that night. Justice, sort of."], "mj"]]);
  ep("w3", W, "dorm", ["세탁기 전쟁 3부: 세탁실 축제", "Laundry War, Part 3: Laundry Fest"], [
    [null, ["세탁실 앞에 '제1회 세탁실 축제' 현수막. 도윤이 계획표 네 장을 들고 있다.", "A banner outside the laundry room: 'The First Laundry Fest'. Doyun holds four pages of plans."]],
    ["dy", ["예약 싸움을 없애려면 다 같이 한 번에 빨면 돼. 순서는 제비뽑기.", "To end the booking wars, we wash together. Order by lottery."]],
    ["yn", ["제비뽑기 종이 글씨가 너무 작아. 고칠 점 세 개. 그래도 현수막 색은 좋다. 칭찬 세 개.", "Lottery slips are too small. Three notes. The banner color is nice, though. Three compliments."]],
    ["hn", ["축제면 굿즈 있어요?", "If it's a fest, is there merch?"]]],
    ["세탁기 여섯 대가 동시에 돌기 시작한다. 탈수 소리가 박자를 맞춘다.", "All six washers start at once. The spin cycles fall into rhythm."], [
    [["탈수 박자에 맞춰 박수를 친다", "Clap along to the spin cycle"], ["박수가 번져 세탁실이 공연장이 됐다. 마지막 탈수가 멈출 때 다 같이 환호했다. 민재는 다음 주에 스크립트를 지웠다.", "The clapping spread and the room became a concert hall. Everyone cheered when the last spin stopped. Minjae deleted the script the next week."], "dy"],
    [["하늘에게 '굿즈는 빨래집게'", "Tell Haneul 'The merch is clothespins'"], ["하늘은 빨래집게에 넙죽이 얼굴을 그렸다. 다음 날 기숙사 빨래 건조대마다 넙죽이가 매달려 있었다.", "Haneul drew Neopjuki faces on clothespins. Next day, every drying rack in the dorm had a Neopjuki hanging on it."], "hn"]]);
  ep("s1", null, "food", ["식판 리뷰", "The Tray Review"], [
    [null, ["점심시간 학생식당. 유나가 식판을 들고 한참을 서 있다.", "Lunchtime at the cafeteria. Yuna has been standing, tray in hand, for a while."]],
    ["yn", ["밥 칸이 국 칸보다 커. 국물이 넘치는 구조야. 고칠 점 세 개.", "The rice slot is bigger than the soup slot. Built to spill. Three notes."]],
    ["sj", ["줄. 밀림.", "Line. Moving."]]],
    ["뒤에 선 사람들이 고개를 내민다.", "People behind lean out to look."], [
    [["'칭찬 세 개도 해 줘'", "'Give it three compliments too'"], ["유나는 식판의 무게, 쌓기 편한 모양, 반찬 칸 깊이를 칭찬했다. 배식하시는 분이 웃으며 국을 한 국자 더 주셨다.", "Yuna praised the tray's weight, how well it stacks, and the side dish depth. The server laughed and gave Yuna an extra ladle of soup."], "yn"],
    [["서진 대신 먼저 줄을 당긴다", "Move the line along for Seojin"], ["서진은 고개만 끄덕였다. 식사 내내 아무 말이 없다가 나가면서 '고마움.' 한마디를 했다. 최고의 칭찬이다.", "Seojin just nodded. Silent the whole meal, then on the way out: 'Thanks.' Highest praise."], "sj"]]);
  ep("s2", null, "library", ["자리 맡기의 전설", "The Seat-Saving Legend"], [
    [null, ["학술문화관 열람실. 빈자리마다 넙죽이 인형이 앉아 있다.", "The library reading room. A Neopjuki plush sits in every empty seat."]],
    ["hn", ["넙죽이를 두면 자리가 안 뺏긴다는 소문이 있어서요. 열두 개 가져왔어요.", "There's a rumor a Neopjuki saves your seat. I brought twelve."]],
    ["yn", ["열두 자리를 혼자 쓸 거야?", "You're using twelve seats alone?"]]],
    ["사서 선생님이 다가온다.", "The librarian walks over."], [
    [["'친구들 자리예요' 하고 대신 변명한다", "Cover for Haneul: 'They're for friends'"], ["사서 선생님은 넙죽이 열두 개를 하나하나 보더니 '친구가 다 똑같이 생겼네' 하셨다. 하늘은 열한 개를 가방에 넣었다.", "The librarian looked at each plush and said, 'Your friends all look alike.' Haneul put eleven back in the bag."], "hn"],
    [["넙죽이 하나를 빌려 내 자리에 둔다", "Borrow one for your own seat"], ["화장실 다녀오니 내 자리 넙죽이 옆에 누가 쪽지를 두었다. '귀여워서 안 앉았어요.' 소문은 사실이었다.", "Back from the restroom, someone had left a note by your plush: 'Too cute to take.' The rumor was true."], "hn"],
    [["사서 선생님께 먼저 인사한다", "Greet the librarian first"], ["사서 선생님은 '반납 안 된 책보다 낫네' 하며 넙죽이 하나를 대출 데스크 마스코트로 데려가셨다. 지금도 거기 있다.", "The librarian said 'Better than overdue books' and adopted one as the loan desk mascot. It's still there."], "pf"]]);
  ep("s3", null, "any", ["거위와 계획표", "The Goose and the Plan"], [
    [null, ["도윤이 행사 계획표를 들고 걷는다. 거위 한 마리가 따라온다.", "Doyun walks with the event plan. A goose follows."]],
    ["dy", ["따라오지 마. 계획에 없어.", "Stop following me. You're not in the plan."]],
    [null, ["거위가 계획표 3쪽을 물고 달아난다.", "The goose grabs page 3 and runs."]]],
    ["도윤이 얼어붙었다.", "Doyun freezes."], [
    [["거위를 쫓아간다", "Chase the goose"], ["거위를 따라 연못을 두 바퀴 돌았다. 계획표 3쪽은 둥지 바닥에 깔려 있었다. 도윤은 4쪽을 새로 뽑으며 '둥지 보수'를 적었다.", "Two laps around the pond. Page 3 was lining a nest. Doyun printed a new page 4 and added 'nest repair'."], "dy"],
    [["'3쪽은 원래 필요 없었던 거 아냐?'", "'Did you even need page 3?'"], ["도윤은 오래 생각했다. 행사는 계획표 두 장으로 열렸고 역대 가장 매끄러웠다. 거위는 행사 감사패를 받지 못했다.", "Doyun thought for a long time. The event ran on two pages and was the smoothest ever. The goose did not get a thank-you plaque."], "dy"]]);
  ep("s4", null, "lab", ["모니터링 봇", "The Monitoring Bot"], [
    [null, ["밤 10시 연구동 복도. 서진의 실험이 열두 시간째 돌고 있다.", "10 p.m., lab building hallway. Seojin's experiment is on hour twelve."]],
    ["mj", ["선배, 실험 끝나면 알려 주는 봇 만들어 왔어.", "I made you a bot that pings when it's done."]],
    [null, ["1분 뒤 서진의 휴대폰: '아직 안 끝남.' 1분 뒤: '아직 안 끝남.'", "One minute later on Seojin's phone: 'Not done yet.' Another minute: 'Not done yet.'"]]],
    ["서진의 눈 밑이 떨린다.", "Seojin's eye twitches."], [
    [["'끝날 때만 보내게 고쳐'", "'Make it ping only when done'"], ["민재는 고쳤다. 다음 날 새벽 '끝남' 알림이 왔고, 서진은 그 알림 소리를 듣고 처음으로 활짝 웃었다. 사진은 남지 않았다.", "Minjae fixed it. At dawn the 'Done' ping arrived, and Seojin smiled widely for the first time. No photo exists."], "sj"],
    [["알림에 응원 문구를 넣자고 한다", "Suggest adding encouragement"], ["'아직 안 끝남. 그래도 넌 잘하고 있음.' 서진은 그 알림을 720번 받았다. 마지막 몇 번은 조금 위로가 됐다고 한다.", "'Not done yet. You're doing great though.' Seojin got it 720 times. The last few actually helped a little."], "mj"]]);
  ep("s5", null, "lecture", ["리모컨", "The Remote"], [
    [null, ["교양 물리 강의실. 교수님이 리모컨으로 슬라이드를 넘기려 한다.", "Intro physics lecture. The professor tries to advance a slide with a remote."]],
    ["pf", ["자, 다음 장에서 운동량 보존을...", "Now, on the next slide, conservation of momentum..."]],
    [null, ["에어컨이 켜진다. 다시 누르니 블라인드가 내려온다.", "The air conditioner turns on. Another click lowers the blinds."]]],
    ["학생들이 숨을 죽인다.", "The class holds its breath."], [
    [["'교수님, 그거 강의실 리모컨이에요'", "'Professor, that's the room remote'"], ["교수님은 리모컨을 들여다보시더니 '그럼 이 버튼은?' 하고 하나 더 누르셨다. 프로젝터가 꺼졌다. 그날 수업은 칠판으로 했고 역대 최고였다.", "The professor examined it, said 'Then what's this one?' and pressed another. The projector shut off. The chalkboard lecture that followed was legendary."], "pf"],
    [["가만히 보며 다음 버튼을 기대한다", "Watch and wait for the next button"], ["다섯 번째 버튼에서 슬라이드가 넘어갔다. 교수님은 '실험은 반복이 중요하죠' 하셨다. 다 같이 박수를 쳤다.", "On the fifth button, the slide advanced. 'Experiments need repetition,' said the professor. Everyone applauded."], "pf"]]);
  ep("s6", null, "any", ["지하 통로 소문", "The Tunnel Rumor"], [
    [null, ["하늘이 손전등을 들고 건물 뒤편을 살핀다.", "Haneul checks behind a building with a flashlight."]],
    ["hn", ["캠퍼스 건물들이 지하로 다 이어져 있대요. 겨울에 밖에 안 나가도 된대요.", "They say every building connects underground. You never have to go outside in winter."]],
    ["yn", ["그 지도 내가 그려 줄까? 고칠 점부터 말하자면...", "Want me to draw the map? Starting with three notes..."]]],
    ["철문 하나가 보인다. '관계자 외 출입 금지'.", "There's a steel door. 'Authorized personnel only.'"], [
    [["표지판을 읽고 돌아선다", "Read the sign and turn back"], ["돌아가는 길에 하늘은 지하 통로 대신 건물 사이 지름길 세 개를 찾았다. 유나가 그걸 지도로 그렸고, 그 지도가 새내기 단톡방에서 돌았다.", "On the way back Haneul found three shortcuts between buildings. Yuna mapped them, and the map spread through the freshman chat."], "yn"],
    [["시설팀 직원께 여쭤본다", "Ask the facilities staff"], ["시설팀 직원은 웃으며 '통로는 있는데 배관만 다녀'라고 하셨다. 하늘은 수첩에 '배관은 따뜻하게 다닌다'고 적었다. 반은 맞은 소문이었다.", "The staff member laughed: 'There are tunnels, but only pipes use them.' Haneul wrote 'the pipes travel warm' in a notebook. Half true."], "hn"]]);
  ep("s7", null, "club", ["신입 모집 포스터", "The Recruiting Poster"], [
    [null, ["동아리방 앞. 도윤이 직접 만든 모집 포스터를 붙이려 한다.", "Outside the club room. Doyun is about to put up a homemade recruiting poster."]],
    ["yn", ["글자가 열두 종류야. 고칠 점 세 개, 아니 열두 개.", "There are twelve fonts. Three notes. No, twelve."]],
    ["dy", ["계획표에는 '포스터 제작 30분'이라고 돼 있어.", "The plan says 'poster: 30 minutes'."]]],
    ["포스터 마감까지 10분.", "Ten minutes to the poster deadline."], [
    [["유나에게 10분만 맡긴다", "Give Yuna the ten minutes"], ["10분 뒤 포스터에는 글자 하나와 큰 넙죽이 그림 하나만 남았다. 그 주 신입이 열두 명 왔다. 글자 수만큼.", "Ten minutes later the poster had one line of text and a big Neopjuki. Twelve newcomers showed up that week. One per font."], "yn"],
    [["그냥 붙이자고 한다", "Say just put it up"], ["포스터는 붙었고, 사람들이 열두 가지 글자를 하나씩 읽으려고 오래 서 있었다. 오래 서 있던 사람 몇이 결국 가입했다.", "It went up, and people stood a long time reading all twelve fonts. A few who stood longest joined."], "dy"]]);
  ep("s8", null, "dorm", ["야식 주소", "The Late-Night Address"], [
    [null, ["자정, 기숙사 앞. 민재가 배달 기사님과 통화 중이다.", "Midnight, outside the dorm. Minjae is on the phone with a delivery driver."]],
    ["mj", ["네, 주소요? '거위 있는 연못 지나서 불 켜진 건물'이요.", "Address? 'Past the pond with the geese, the building with the lights on.'"]],
    [null, ["캠퍼스의 모든 건물에 불이 켜져 있다.", "Every building on campus has its lights on."]]],
    ["기사님이 한숨을 쉰다.", "The driver sighs."], [
    [["휴대폰을 받아 건물 번호를 알려 준다", "Take the phone and give the building number"], ["3분 만에 치킨이 왔다. 민재는 '건물 번호 자동 입력 스크립트'를 만들겠다고 했지만 그날 밤은 먹고 잤다.", "Chicken arrived in three minutes. Minjae vowed to script building-number autofill, but that night just ate and slept."], "mj"],
    [["다 같이 휴대폰 불빛을 흔든다", "Everyone waves phone lights"], ["기사님은 흔들리는 불빛 수십 개를 보고 '공연장인 줄 알았네' 하며 오셨다. 덤으로 콜라 한 병을 주셨다.", "The driver saw dozens of waving lights and said 'Thought it was a concert.' Threw in a free cola."], "dy"]]);
  ep("s9", null, "lecture", ["출석 QR", "Attendance QR"], [
    [null, ["교수님이 출석을 QR 코드로 바꾸셨다. 다들 휴대폰을 든다.", "The professor switched attendance to a QR code. Phones go up."]],
    ["hn", ["어? 찍으니까 교수님 셀카가 나와요.", "Huh? Scanning it opens a selfie of the professor."]],
    ["pf", ["...그건 지난 학회 사진인데. 잘 나왔죠?", "...That's from last conference. Good one, right?"]]],
    ["강의실이 웃음으로 술렁인다.", "The room ripples with laughter."], [
    [["'잘 나왔어요!'", "'Great photo!'"], ["교수님은 수줍게 웃으시고 그날 출석을 모두 인정해 주셨다. 그 셀카는 학기 말 강의 평가에 세 번 언급됐다.", "The professor smiled shyly and marked everyone present. The selfie got three mentions in the end-of-term reviews."], "pf"],
    [["민재에게 QR을 고쳐 달라고 한다", "Ask Minjae to fix the QR"], ["민재가 2분 만에 고쳤다. 대신 출석 페이지 배경이 그 셀카가 됐다. 교수님은 만족하셨다.", "Minjae fixed it in two minutes. The selfie became the attendance page background. The professor approved."], "mj"]]);
  ep("s10", null, "any", ["셔틀 예측 앱", "The Shuttle Predictor"], [
    [null, ["셔틀 정류장. 민재가 직접 만든 '셔틀 도착 예측 앱'을 자랑한다.", "Shuttle stop. Minjae shows off a homemade arrival predictor."]],
    ["mj", ["앱에 따르면 4분 뒤 도착. 오차 10초.", "The app says four minutes. Ten seconds margin."]],
    [null, ["셔틀이 지금 도착해서 지금 떠난다.", "The shuttle arrives now. And leaves now."]]],
    ["민재가 화면과 떠나는 셔틀을 번갈아 본다.", "Minjae looks between the screen and the departing shuttle."], [
    [["'다음 셔틀로 검증하자'", "'Let's validate with the next one'"], ["다음 셔틀은 앱 예측보다 정확히 4분 늦게 왔다. 민재는 '항상 4분 틀린다면 그건 정확한 거야'라고 했다. 맞는 말 같기도 하다.", "The next shuttle came exactly four minutes after the prediction. Minjae said 'If it's always four minutes off, it's accurate.' Hard to argue."], "mj"],
    [["다 같이 걷는다", "Walk together"], ["걸으니 12분이었다. 가는 길에 하늘이 고양이를, 서진이 자판기를, 유나가 예쁜 벤치를 찾았다. 셔틀보다 좋았다는 결론.", "Twelve minutes on foot. Haneul found a cat, Seojin a vending machine, Yuna a nice bench. Better than the shuttle, they agreed."], "hn"]]);
  ep("s11", null, "food", ["커피 다섯 잔", "Five Coffees"], [
    [null, ["카페 앞. 서진이 오늘 다섯 번째 커피를 주문한다.", "Outside the cafe. Seojin orders the fifth coffee of the day."]],
    ["hn", ["선배, 그거 다 마시면 잠은 언제 자요?", "If you drink all that, when do you sleep?"]],
    ["sj", ["잠. 다음 학기.", "Sleep. Next semester."]]],
    ["바리스타가 컵을 든 채 망설인다.", "The barista hesitates, cup in hand."], [
    [["'디카페인으로 바꿔 주세요'", "'Make it decaf, please'"], ["서진은 디카페인인 줄 모르고 마셨고, 그날 밤 열 시에 처음으로 연구실 소파에서 잠들었다. 다음 날 실험 결과가 제일 깔끔했다.", "Seojin drank it unaware and, at 10 p.m., fell asleep on the lab couch for the first time. Next day's results were the cleanest yet."], "sj"],
    [["하늘과 같이 산책을 권한다", "Suggest a walk with Haneul"], ["셋이 연못을 한 바퀴 돌았다. 서진은 커피를 반만 마셨고, 거위에게 인사했다. 거위는 인사를 받아 주지 않았다.", "The three of you circled the pond. Seojin drank half the coffee and greeted a goose. The goose did not return the greeting."], "hn"]]);
  const F = ["축제 부스 대작전", "The Festival Booth Plan"];
  ep("f1", F, "club", ["축제 부스 대작전 1부: 메뉴 회의", "Booth Plan, Part 1: The Menu Meeting"], [
    [null, ["동아리방. 화이트보드에 '축제 부스 메뉴'라고만 적혀 있다. 회의 시작 40분째.", "The club room. The whiteboard just says 'Festival booth menu'. Forty minutes into the meeting."]],
    ["dy", ["계획표 1쪽: 메뉴는 오늘 정한다. 2쪽: 못 정하면 내일 정한다.", "Plan, page 1: we decide the menu today. Page 2: if not, tomorrow."]],
    ["mj", ["주문을 자동으로 받는 키오스크를 만들면 메뉴는 아무거나 돼.", "If I build a self-order kiosk, the menu can be anything."]],
    ["hn", ["넙죽이 모양 붕어빵이요! 틀은 없지만 마음은 있어요.", "Neopjuki-shaped fish bread! No mold yet, but the spirit's there."]]],
    ["모두가 당신을 본다. 결정권이 넘어왔다.", "Everyone turns to you. The deciding vote is yours."], [
    [["넙죽이 붕어빵", "Neopjuki fish bread"], ["유나가 그 자리에서 틀 도안을 그렸다. 고칠 점 세 개를 스스로 말하고 스스로 고쳤다. 회의는 3분 만에 끝났다.", "Yuna sketched a mold on the spot, gave the sketch three notes, and fixed them. The meeting ended in three minutes."], "hn"],
    [["키오스크부터 만들자", "Build the kiosk first"], ["민재는 밤새 키오스크를 만들었다. 첫 화면은 '메뉴를 정해 주세요'였다. 다들 웃다가 결국 붕어빵으로 정했다.", "Minjae built the kiosk overnight. Its first screen read 'Please choose a menu.' Everyone laughed, then picked fish bread."], "mj"]]);
  ep("f2", F, "food", ["축제 부스 대작전 2부: 반죽", "Booth Plan, Part 2: The Batter"], [
    [null, ["학생식당 뒤 공용 조리실. 서진이 반죽 비율을 실험 노트에 적고 있다.", "The shared kitchen behind the cafeteria. Seojin is recording batter ratios in a lab notebook."]],
    ["sj", ["밀가루 대 우유. 1 대 1.2. 대조군 셋.", "Flour to milk. 1 to 1.2. Three control groups."]],
    ["hn", ["선배, 시식은 제가 할게요. 대조군 전부요.", "I'll handle the tasting. All the control groups."]]],
    ["반죽 그릇이 열두 개로 늘었다.", "There are now twelve bowls of batter."], [
    [["'가장 맛있는 것 하나만 남겨요'", "'Keep only the tastiest one'"], ["하늘이 열두 개를 다 먹어 보고 7번을 골랐다. 서진은 7번 비율에 '하늘 상수'라는 이름을 붙였다.", "Haneul tasted all twelve and picked number 7. Seojin named its ratio 'the Haneul constant'."], "sj"],
    [["남은 반죽으로 팬케이크를 굽는다", "Make pancakes with the leftovers"], ["조리실 앞에 줄이 생겼다. 축제 전날인데 벌써 매진이라는 소문이 돌았다. 도윤은 계획표 5쪽을 뽑았다.", "A line formed outside the kitchen. Rumor said they'd sold out before the festival even began. Doyun printed page 5."], "dy"]]);
  ep("f3", F, "any", ["축제 부스 대작전 3부: 개장", "Booth Plan, Part 3: Opening"], [
    [null, ["축제 날. 부스 앞 줄이 연못까지 이어졌다. 틀은 하나, 손님은 끝이 없다.", "Festival day. The line stretches to the pond. One mold, endless customers."]],
    ["dy", ["계획표에 따르면 지금 한 시간에 40개를 구워야 해.", "Per the plan we need forty an hour."]],
    ["pf", ["안녕하세요. 열역학 관점에서 틀을 미리 데우면 시간이 줄어요. 하나 주세요.", "Hello. Thermodynamically, preheating the mold saves time. One, please."]]],
    ["교수님이 줄 맨 뒤에 서 계신다.", "The professor is at the very back of the line."], [
    [["교수님 조언대로 틀을 데운다", "Preheat the mold as advised"], ["굽는 시간이 반으로 줄었다. 교수님은 붕어빵을 받으며 '이것도 실험이죠' 하셨다. 부스는 해 지기 전에 다 팔렸다.", "Cooking time halved. Taking a fish bread, the professor said 'This is an experiment too.' The booth sold out before sunset."], "pf"],
    [["줄 선 사람들에게 하나씩 굽기 체험을 시킨다", "Let people in line try baking one"], ["모양은 제각각이었지만 다들 자기가 구운 걸 사 갔다. 넙죽이가 마흔 가지 표정으로 팔려 나갔다.", "The shapes were all over the place, but everyone bought the one they baked. Neopjuki sold out in forty different expressions."], "yn"]]);
  ep("s12", null, "library", ["반납 마감", "The Return Deadline"], [
    [null, ["자정 5분 전. 하늘이 책 일곱 권을 안고 반납함으로 달린다.", "Five to midnight. Haneul runs toward the book drop hugging seven books."]],
    ["hn", ["연체되면 한 달 동안 못 빌려요! 다음 주 시험 책인데!", "If they're late I can't borrow for a month! I need them for next week's exam!"]],
    [null, ["반납함 입구가 책 두 권 너비다.", "The book drop slot is two books wide."]]],
    ["시계가 11시 57분을 가리킨다.", "The clock reads 11:57."], [
    [["두 권씩 나눠 넣는다", "Feed them in two at a time"], ["마지막 한 권이 자정에 딱 맞춰 떨어졌다. 하늘은 반납함에 대고 '고마워'라고 했다. 반납함이 '덜컹'으로 대답했다.", "The last book dropped right at midnight. Haneul said 'thank you' to the book drop. It answered with a clunk."], "hn"],
    [["'그 책들 다음 주에 다시 빌릴 거잖아'", "'You'll borrow them again next week anyway'"], ["하늘은 잠시 생각하더니 다섯 권을 다시 품에 안았다. 두 권만 반납하고 나머지는 연장 신청을 했다. 연장 버튼이 있었다.", "Haneul thought, then hugged five back. Returned two and renewed the rest. There was a renew button all along."], "yn"]]);
  ep("s13", null, "lab", ["연구실 화분", "The Lab Plant"], [
    [null, ["연구실 창가의 화분이 시들었다. 서진이 화분 앞에 측정 장비를 세 개 놓았다.", "The plant by the lab window is wilting. Seojin has set three instruments in front of it."]],
    ["sj", ["광량 부족. 습도 부족. 관심 부족.", "Low light. Low humidity. Low attention."]],
    ["mj", ["물 주는 로봇 만들까? 아두이노 있어.", "Want me to build a watering robot? I have an Arduino."]]],
    ["화분이 더 시들어 보인다.", "The plant seems to wilt further."], [
    [["그냥 물을 준다", "Just water it"], ["물을 주자 이틀 만에 잎이 섰다. 서진은 실험 노트에 '대조군: 그냥 물'이라고 적었다. 가장 좋은 결과였다.", "Two days after watering, the leaves stood up. Seojin wrote 'control: just water' in the lab notebook. Best result yet."], "sj"],
    [["로봇을 만든다", "Build the robot"], ["로봇은 완벽하게 작동했다. 화분 대신 서진의 키보드에 물을 줬다는 점만 빼면. 화분은 그 소동 중에 누가 준 물로 살아났다.", "The robot worked perfectly, except it watered Seojin's keyboard instead. In the chaos someone watered the plant, and it recovered."], "mj"]]);
  ep("s14", null, "any", ["거위 횡단보도", "The Goose Crossing"], [
    [null, ["횡단보도 앞. 거위 일곱 마리가 한 줄로 건너고 있다. 아주 천천히.", "At the crosswalk, seven geese are crossing in single file. Very slowly."]],
    ["dy", ["수업 3분 전인데. 계획표에 거위는 없었어.", "Class starts in three minutes. Geese weren't in the plan."]],
    ["yn", ["줄 간격이 완벽해. 칭찬 세 개.", "Perfect spacing. Three compliments."]]],
    ["마지막 거위가 길 한가운데서 멈춰 이쪽을 본다.", "The last goose stops mid-road and stares at you."], [
    [["가만히 기다린다", "Wait quietly"], ["거위는 30초 동안 눈을 맞추더니 고개를 한 번 끄덕이고 건너갔다. 도윤은 지각했지만 출석 체크 때 거위 이야기를 하자 교수님이 봐주셨다.", "The goose held eye contact for thirty seconds, nodded once, and crossed. Doyun was late, but the professor let it slide after hearing about the geese."], "dy"],
    [["거위에게 정중히 인사한다", "Bow politely to the goose"], ["거위도 고개를 숙였다. 지나가던 사람들이 따라서 인사했다. 그날 이후 그 횡단보도에서 인사하는 게 작은 전통이 됐다.", "The goose bowed back. Passersby joined in. Since then, bowing at that crosswalk has become a small tradition."], "yn"]]);
  // 장소 종류 → 에피소드 at
  const PLACE = { dorm: "dorm", food: "food", library: "library", lab: "lab", lecture: "lecture", club: "club" };
  let S = { seen: {}, ends: {}, aff: {}, day: "", today: 0, xp: 0 };
  try { const s = JSON.parse(localStorage.getItem(KEY) || "null"); if (s && s.seen) S = { ...S, ...s }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const syncDay = () => { const d = new Date().toDateString(); if (S.day !== d) { S.day = d; S.today = 0; S.xp = 0; save(); } };

  K.onBuilt(function () {
    function place() {
      const pp = K.player?.pos; if (!pp || !K.buildings) return "any";
      let best = 60, kind = "any";
      for (const B of K.buildings) { const d = Math.hypot(B.c[0] - pp.x, B.c[1] - pp.z); if (d < best && PLACE[B.b.k]) { best = d; kind = PLACE[B.b.k]; } }
      return kind;
    }
    // 연작은 앞 편을 봐야 다음 편
    const unlocked = e => !e.arc || EPS.filter(x => x.arc === e.arc && EPS.indexOf(x) < EPS.indexOf(e)).every(x => S.seen[x.id]);
    function pickEp() {
      const at = place(), fresh = EPS.filter(e => !S.seen[e.id] && unlocked(e));
      const here = fresh.filter(e => e.at === at), any = fresh.filter(e => e.at === "any");
      const pool = here.length ? here : any.length ? any : fresh.length ? fresh : EPS.filter(e => e.at === at || e.at === "any");
      return pool.length ? pool[Math.floor(Math.random() * pool.length)] : EPS[0];
    }
    let pending = null, pendT = 0, nextIn = 150 + Math.random() * 150;
    function trigger(force) {
      syncDay();
      if (!force && (S.today >= DAILY || K.inside || K.vehicles?.active || document.querySelector("dialog[open]"))) return null;
      pending = pickEp(); pendT = WINDOW;
      K.toast?.("🎬 " + L("저쪽이 시끌시끌하다. E로 구경하기", "Something's going on over there. Press E to watch"));
      return pending.id;
    }
    K.onFrame(dt => {
      if (pending) { pendT -= dt; if (pendT <= 0) pending = null; return; }
      if (document.hidden) return;
      nextIn -= dt; if (nextIn <= 0) { nextIn = 180 + Math.random() * 120; trigger(false); }
    });
    (K.interactors = K.interactors || []).push({ priority: 0.5,
      prompt: () => (pending ? "🎬 " + L("시끌시끌한 쪽 구경하기", "Watch the commotion") : null),
      interact: () => { if (!pending) return false; const e = pending; pending = null; play(e.id); return true; }
    });
    function choose(id, i) {
      const e = EPS.find(x => x.id === id); if (!e || !e.c[i]) return null;
      syncDay();
      const key = id + ":" + i, fresh = !S.ends[key];
      S.ends[key] = 1; S.seen[id] = 1; const who = e.c[i][2]; S.aff[who] = (S.aff[who] || 0) + 1;
      let xp = 0;
      if (fresh && S.xp < XP_CAP) { xp = Math.min(XP, XP_CAP - S.xp); S.xp += xp; K.rpg?.addXP?.(xp, L("시트콤 새 결말", "New sitcom ending")); }
      save(); K.emit("sitcomEnd", { id, i, fresh });
      return { end: P(e.c[i][1]), who, xp, fresh };
    }
    // 창
    let dialog = null;
    const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
    const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; return b; };
    const css = document.createElement("style");
    css.textContent = "#sitcom .ln{background:#0f1724;border-radius:10px;padding:8px 12px;margin:6px 0;line-height:1.55;font-size:14px}#sitcom .ln.nar{background:none;color:#9fb3c8;font-style:italic;padding:4px 2px}#sitcom .ln b{color:#f6c453;margin-right:6px}#sitcom .sub{color:#9fb3c8;font-size:13px;margin:4px 0}#sitcom .opts{display:flex;flex-direction:column;gap:6px;margin-top:8px}#sitcom .opts button{text-align:left}#sitcom .end{background:#1d2a3e;border-left:3px solid #f6c453;border-radius:10px;padding:10px 12px;margin:8px 0;line-height:1.55}#sitcom ul{list-style:none;padding:0;margin:6px 0}#sitcom li{display:flex;justify-content:space-between;gap:8px;align-items:center;padding:6px 10px;margin:0 0 5px;border-radius:10px;background:#1d2a3e;font-size:14px}#sitcom li.no{opacity:.55}";
    document.head.append(css);
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "sitcom"; dialog.setAttribute("aria-labelledby", "sitcom-title"); dialog.addEventListener("click", ev => { if (ev.target === dialog) dialog.close(); }); document.body.append(dialog); }
      const row = el("div", "row"); row.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(row);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function play(id, res) {
      const e = EPS.find(x => x.id === id); if (!e) return;
      if (!res && !S.seen[id]) { syncDay(); S.today++; save(); }
      const h = el("h2", null, "🎬 " + P(e.t)); h.id = "sitcom-title";
      const parts = [h]; if (e.arc) parts.push(el("p", "sub", L("연작: ", "Series: ") + P(e.arc)));
      for (const [who, s] of e.lines) {
        const d = el("p", who ? "ln" : "ln nar");
        if (who) d.append(el("b", null, CAST[who].ic + " " + P(CAST[who].n)));
        d.append(document.createTextNode(P(s))); parts.push(d);
      }
      parts.push(el("p", "ln nar", P(e.q)));
      if (res) {
        const end = el("p", "end", res.end); parts.push(end);
        parts.push(el("p", "sub", (res.xp ? `+${res.xp} XP. ` : "") + L(`${P(CAST[res.who].n)} 호감 +1. 이 에피소드 결말 ${e.c.filter((_, i) => S.ends[id + ":" + i]).length}/${e.c.length}`, `${P(CAST[res.who].n)} +1. Endings found ${e.c.filter((_, i) => S.ends[id + ":" + i]).length}/${e.c.length}`)));
        const o = el("div", "opts"); o.append(btn(L("📖 결말 도감", "📖 Endings book"), () => open())); parts.push(o);
      } else {
        const o = el("div", "opts");
        e.c.forEach((c, i) => o.append(btn((S.ends[id + ":" + i] ? "✔️ " : "👉 ") + P(c[0]), () => play(id, choose(id, i)))));
        parts.push(o);
      }
      frame(parts);
    }
    function open() {
      syncDay();
      const h = el("h2", null, "🎬 " + L("캠퍼스 시트콤 결말 도감", "Campus Sitcom Endings")); h.id = "sitcom-title";
      const total = EPS.reduce((a, e) => a + e.c.length, 0), got = Object.keys(S.ends).length;
      const parts = [h, el("p", "sub", L(`결말 ${got}/${total}. 밖을 걷다 보면 가끔 장면이 벌어져요(오늘 ${S.today}/${DAILY}편). 본 에피소드는 다시 볼 수 있어요.`, `Endings ${got}/${total}. Scenes pop up while you walk outside (today ${S.today}/${DAILY}). Rewatch any episode you've seen.`))];
      const cast = el("p", "sub", Object.entries(CAST).map(([k, c]) => `${c.ic} ${P(c.n)} ${"♥".repeat(Math.min(5, S.aff[k] | 0)) || "-"}`).join("   "));
      parts.push(cast);
      const ul = el("ul");
      for (const e of EPS) {
        const n = e.c.filter((_, i) => S.ends[e.id + ":" + i]).length, li = el("li", S.seen[e.id] ? "" : "no");
        li.append(el("span", null, (S.seen[e.id] ? P(e.t) : "❔ " + L("아직 못 본 장면", "Not seen yet")) + ` (${n}/${e.c.length})`));
        if (S.seen[e.id]) li.append(btn(L("다시 보기", "Rewatch"), () => play(e.id)));
        ul.append(li);
      }
      parts.push(ul); frame(parts);
    }
    if (K.addButton) K.addButton("sitcom", "🎬", L("시트콤", "Sitcom"), () => open());
    try { K.dock?.assign?.("sitcom", "me"); } catch (e) {}
    K.sitcom = { open: () => open(), play: id => play(id), choose, trigger, place, EPS: EPS.map(e => e.id), get pending() { return pending && pending.id; }, get state() { return S; } };
  });
})();
