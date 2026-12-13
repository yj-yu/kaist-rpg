/* campus-cityhub.js: 🚏 시내 놀거리 앱. 휴대폰(I)에서 시내 활동을 한눈에: 어디서, 몇 시에, 지금 열렸는지, 오늘 했는지.
   - 그 동네 260m 안이면 '열기'(그 활동 창), 아니면 '🚌 버스'(노선 창). 지금 열린 것을 위로 올린다.
   - 활동: 노래방, 빵집, 빵집 알바, 보문산, 플리마켓, 야구, 유성 장날, 원도심 야시장, 국밥집 이야기, 옛 필름 이야기(시작한 뒤).
   - 위쪽 칸: 전체 / 지금 할 수 있는 것만, 동네 고르기(가까운 동네 순). 같은 줄 안에서는 가까운 동네가 먼저.
   새 메시 없음. API: KRPG.cityHub = {open(), list(), filter(only, hood)}  끄기 ?cityhub=0 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]cityhub=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12, wd = () => K.clock?.calendar?.weekday ?? 1;
    const inH = (a, b) => { const x = h(); return a < b ? x >= a && x < b : x >= a || x < b; };
    const wkend = () => wd() === 0 || wd() === 6, wkday = () => !wkend();
    // [id, 아이콘, 이름, 동네, 시간 글, 지금 열림?, 오늘 함?, 창 열기, 보일까]
    const swk = () => { const k = K.seasonWalk?.now?.(); return k ? K.seasonWalk.WALKS[k] : null; };
    const ACTS = () => [
      ["seasonwalk", swk()?.ic || "🌸", swk()?.n || ["철 산책", "Seasonal walk"], swk()?.place || "yuseong-center", [`지금 철, ${swk()?.hours?.[0] ?? 0}~${swk()?.hours?.[1] ?? 0}시, 친구와`, `In season, ${swk()?.hours?.[0] ?? 0}:00-${swk()?.hours?.[1] ?? 0}:00, with a friend`], () => !!swk() && inH(swk().hours[0], swk().hours[1] % 24), () => false, () => K.seasonWalk?.open?.(), !!swk()],
      ["karaoke", "🎤", ["유성 코인 노래방", "Yuseong coin karaoke"], "yuseong-center", ["매일 18~03시, 친구와", "Daily 18:00-03:00, with friends"], () => inH(18, 3), () => K.karaoke?.state?.day === d(), () => K.karaoke?.open?.(), !!K.karaoke],
      ["bakery", "🥐", ["달빛제과 빵집", "Dalbit Bakery"], "daeheung-eunhaeng-seonhwa", ["매일 8~20시, 딸기 시루는 11시 전", "Daily 8:00-20:00, cake before 11"], () => inH(8, 20), () => K.bakery?.state?.day === d(), () => K.bakery?.open?.(), !!K.bakery],
      ["bakeryJob", "🧑‍🍳", ["달빛제과 아침 알바", "Bakery morning shift"], "daeheung-eunhaeng-seonhwa", ["평일 6~9시", "Weekdays 6:00-9:00"], () => wkday() && inH(6, 9), () => K.bakeryJob?.state?.day === d(), () => K.bakeryJob?.open?.(), !!K.bakeryJob],
      ["hike", "⛰️", ["보문산 산행", "Bomunsan hike"], "junggu-south", ["매일 5~15시 출발, 7시 전이면 일출", "Daily, start 5:00-15:00, sunrise before 7"], () => inH(5, 15), () => K.hike?.state?.day === d(), () => K.hike?.open?.(), !!K.hike],
      ["flea", "🧺", ["호수공원 플리마켓", "Lake park flea market"], "doan-gwanjeo", ["일요일 11~17시", "Sundays 11:00-17:00"], () => wd() === 0 && inH(11, 17), () => false, () => K.flea?.open?.(), !!K.flea],
      ["baseball", "⚾", ["야구 직관", "Ball game"], "daeheung-eunhaeng-seonhwa", ["금, 토 18~22시, 일 14~18시", "Fri, Sat 18:00-22:00, Sun 14:00-18:00"], () => !!K.baseball?.gameOn?.(), () => false, () => K.baseball?.open?.(), !!K.baseball],
      ["yuseong5", "🧺", ["유성 장날", "Yuseong market day"], "yuseong-center", ["4, 9로 끝나는 날 8~18시", "Dates ending in 4 or 9, 8:00-18:00"], () => !!K.markets?.isOn?.("yuseong5"), () => false, () => K.markets?.open?.("yuseong5"), !!K.markets],
      ["night", "🏮", ["원도심 야시장", "Old Town night market"], "daeheung-eunhaeng-seonhwa", ["금, 토 18~23시", "Fri, Sat 18:00-23:00"], () => !!K.markets?.isOn?.("night"), () => false, () => K.markets?.open?.("night"), !!K.markets],
      ["meteor", "☄️", ["유성우 보는 밤", "Meteor shower night"], "daedeok-songchon", ["8/12~13, 12/13~14, 1/3~4 밤 22~03시", "Nights of Aug 12-13, Dec 13-14, Jan 3-4, 22:00-03:00"], () => !!K.meteor?.shower?.() && inH(22, 3), () => !!K.meteor?.shower?.() && !!K.meteor.state.done[`${K.clock?.calendar?.year}:${K.meteor.shower()}`], () => K.meteor?.open?.(), !!K.meteor?.shower?.()],
      ["countdown", "🎆", ["새해 카운트다운", "New Year countdown"], "doryong-sinseong", ["12월 31일 22~24시", "December 31, 22:00-24:00"], () => K.clock?.calendar?.month === 12 && K.clock?.calendar?.date === 31 && inH(22, 24), () => K.countdown?.state?.year === K.clock?.calendar?.year, () => K.countdown?.open?.(), !!K.countdown && K.clock?.calendar?.month === 12 && (K.clock?.calendar?.date ?? 0) >= 25],
      ["fountain", "⛲", ["엑스포 음악분수", "Expo music fountain"], "doryong-sinseong", ["금, 토, 일 20시, 21시", "Fri to Sun, 20:00 and 21:00"], () => !!K.fountainShow?.on?.(), () => K.fountainShow?.state?.day === d(), () => K.fountainShow?.open?.(), !!K.fountainShow],
      ["dice", "🎲", ["월평 보드게임 카페", "Wolpyeong board game cafe"], "wolpyeong-galma", ["매일 12~24시, 친구와", "Daily 12:00-24:00, with friends"], () => inH(12, 24), () => K.diceCafe?.state?.day === d(), () => K.diceCafe?.open?.(), !!K.diceCafe],
      ["omok", "⚫", ["유성 족욕장 오목", "Yuseong foot-bath omok"], "yuseong-center", ["매일 10~18시, 하루 세 판", "Daily 10:00-18:00, three games"], () => inH(10, 18), () => K.omok?.state?.day === d() && K.omok.state.today >= 3, () => K.omok?.open?.(), !!K.omok],
      ["sundayfc", "⚽", ["관평 조기축구 승부차기", "Gwanpyeong Sunday football"], "gwanpyeong-jeonmin", ["일요일 6~10시", "Sundays 6:00-10:00"], () => wd() === 0 && inH(6, 10), () => K.sundayFC?.state?.day === d(), () => K.sundayFC?.open?.(), !!K.sundayFC],
      ["intern", "🤖", ["관평 로봇 회사 인턴", "Gwanpyeong robotics internship"], "gwanpyeong-jeonmin", ["평일 10~17시", "Weekdays 10:00-17:00"], () => wd() >= 1 && wd() <= 5 && inH(10, 17), () => !K.intern || K.intern.state.stage === 4 || K.intern.state.last === d(), () => K.intern?.open?.(), !!K.intern],
      ...(K.homeDinner?.cur ? [["homedinner", "🍚", [`${K.specials?.info?.(K.homeDinner.cur.id)?.name || ""}네 저녁`, `Dinner at ${K.specials?.info?.(K.homeDinner.cur.id)?.name || "a friend"}'s`], K.homeDinner.cur.place, ["토요일부터 사흘 18~21시", "3 days from Sat, 18:00-21:00"], () => d() >= K.homeDinner.cur.from && inH(18, 21), () => false, () => K.homeDinner.open(), true]] : []),
      ["breadfest", "🥐", ["대전 빵축제", "Daejeon bread festival"], "doryong-sinseong", ["10월 셋째 주말 10~20시", "3rd weekend of Oct, 10:00-20:00"], () => inH(10, 20), () => (K.breadFest?.state?.day === d() && K.breadFest.state.used >= 120), () => K.breadFest?.open?.(), !!K.breadFest && K.breadFest.isDay(K.clock?.calendar)],
      ["zerofest", "🕛", ["대전 0시 축제", "Daejeon Midnight Festival"], "station-market", ["8월 7~17일 18~24시", "Aug 7-17, 18:00-24:00"], () => h() >= 18, () => K.zeroFest?.state?.day === d(), () => K.zeroFest?.open?.(), !!K.zeroFest && K.zeroFest.active()],
      ["robo", "📦", ["송촌 로봇 시범 운행", "Songchon robot pilot"], "daedeok-songchon", ["매일 10~18시", "Daily 10:00-18:00"], () => inH(10, 18), () => !K.roboPilot || K.roboPilot.state.map >= 3 || (K.roboPilot.state.day === d() && K.roboPilot.state.okToday), () => K.roboPilot?.open?.(), !!K.roboPilot && !!K.intern?.state?.offer],
      ...(K.sciFest && (() => { const c = K.clock?.calendar; const v = c ? c.month * 100 + c.date : 0; return v >= 1014 && v <= 1018; })() ? [["scifest", "🧪", ["과학 축제 부스", "Science festival booth"], "doryong-sinseong", ["10월 14~18일 10~17시", "Oct 14-18, 10:00-17:00"], () => inH(10, 17), () => K.sciFest.state.last === d(), () => K.sciFest.open(), true]] : []),
      ["farm", "🥬", ["주말 텃밭", "Weekend garden"], "junggu-south", ["매일 7~19시, 하루 한 번 돌보기", "Daily 7:00-19:00, tend once a day"], () => inH(7, 19), () => !!K.farm?.state?.crop && !K.farm.ready() && K.farm.state.careDay === d(), () => K.farm?.open?.(), !!K.farm],
      ["arbo", "🌷", ["한밭수목원 꽃 사진", "Arboretum flower photos"], "dunsan-tanbang", ["매일 9~18시, 하루 두 장", "Daily 9:00-18:00, two shots a day"], () => inH(9, 18), () => K.arboretum?.state?.day === d() && K.arboretum.state.today >= 2, () => K.arboretum?.open?.(), !!K.arboretum],
      ["football", "⚽", ["축구 직관", "Football match"], "noeun", ["3~11월 토, 일 16~20시", "Sat, Sun 16:00-20:00, Mar-Nov"], () => !!K.football?.on?.(), () => K.football?.state?.day === d(), () => K.football?.open?.(), !!K.football],
      ["pottery", "🏺", ["가양 도자기 공방", "Gayang pottery studio"], "yongjeon-gayang", ["매일 10~19시", "Daily 10:00-19:00"], () => inH(10, 19), () => K.pottery?.state?.day === d() && !(K.pottery.state.kiln || []).some(p => d() >= p.ready), () => K.pottery?.open?.(), !!K.pottery],
      ["observatory", "🔭", ["시민천문대 관측", "Citizen observatory"], "doryong-sinseong", ["화~일 19~22시, 맑은 밤", "Tue-Sun 19:00-22:00, clear nights"], () => inH(19, 22) && (K.clock?.calendar?.weekday ?? 2) !== 1, () => K.observatory?.state?.day === d(), () => K.observatory?.open?.(), !!K.observatory],
      ["newyear", "🌅", ["새해 첫 해돋이", "New Year sunrise"], "daedeok-songchon", ["1월 1~3일 5~8시", "Jan 1-3, 5:00-8:00"], () => inH(5, 8) && (K.clock?.calendar?.month === 1 && K.clock.calendar.date <= 3), () => !!K.newYear?.state?.years?.[K.clock?.calendar?.year], () => K.newYear?.open?.(), !!K.newYear],
      ["mural", "🎨", ["골목 벽화 다시 칠하기", "Repainting the alley mural"], "station-market", ["10~18시, 칠하는 날은 주말", "10:00-18:00, painting on a weekend"], () => inH(10, 18), () => !!K.mural?.state?.done, () => K.mural?.open?.(), !!K.mural],
      ["docent", "🖼️", ["둔산 미술관 도슨트", "Dunsan museum docent"], "dunsan-tanbang", ["화~일 10~18시, 해설은 토요일 오후", "Tue-Sun 10:00-18:00, tour on a Saturday afternoon"], () => inH(10, 18) && (K.clock?.calendar?.weekday ?? 2) !== 1, () => !!K.docent?.state?.done, () => K.docent?.open?.(), !!K.docent],
      ["lakeconcert", "🎻", ["호숫가 이웃 음악회", "Lakeside neighbors' concert"], "doan-gwanjeo", ["10~20시, 공연은 토요일 저녁", "10:00-20:00, concert on a Saturday evening"], () => inH(10, 20) || inH(18, 21), () => !!K.lakeConcert?.state?.done, () => K.lakeConcert?.open?.(), !!K.lakeConcert],
      ["auction", "🍎", ["노은 새벽 경매 대신 서기", "Noeun dawn auction stand-in"], "noeun", ["9~19시, 경매는 새벽 5~8시", "9:00-19:00, auction 5:00-8:00 a.m."], () => inH(9, 19) || inH(5, 8), () => !!K.auction?.state?.done, () => K.auction?.open?.(), !!K.auction],
      ["recipebook", "📓", ["반찬가게 할머니의 공책", "Side-dish grandma's notebook"], "junggu-south", ["9~19시, 나눔은 일요일", "9:00-19:00, sharing on a Sunday"], () => inH(9, 19), () => !!K.recipeBook?.state?.done, () => K.recipeBook?.open?.(), !!K.recipeBook],
      ["heritage", "🏛️", ["원도심 근대 건축 산책", "Old downtown heritage walk"], "daeheung-eunhaeng-seonhwa", ["매일 9~18시, 도장 다섯", "Daily 9:00-18:00, five stamps"], () => inH(9, 18), () => !!K.heritageWalk?.state?.done, () => K.heritageWalk?.open?.(), !!K.heritageWalk],
      ["dogwalk", "🐕", ["호숫가 강아지 산책 알바", "Lakeside dog-walking gig"], "doan-gwanjeo", ["평일 17~20시", "Weekdays 17:00-20:00"], () => wkday() && inH(17, 20), () => K.dogWalk?.state?.day === d(), () => K.dogWalk?.open?.(), !!K.dogWalk],
      ["nightstore", "🏪", ["24시 편의점 밤 알바", "24-hour store night shift"], "wolpyeong-galma", ["매일 22~24시 시작", "Daily, start 22:00-24:00"], () => inH(22, 24), () => K.nightStore?.state?.day === d(), () => K.nightStore?.open?.(), !!K.nightStore],
      ["studyroom", "📐", ["꿈터 공부방", "Kkumteo study room"], "wolpyeong-galma", ["화, 목 16~19시", "Tue, Thu 16:00-19:00"], () => inH(16, 19) && (wd() === 2 || wd() === 4), () => !!K.studyRoom?.state?.done || K.studyRoom?.state?.day === d(), () => K.studyRoom?.open?.(), !!K.studyRoom],
      ["bowling", "🎳", ["용전 볼링장", "Yongjeon bowling"], "yongjeon-gayang", ["매일 12~24시, 친구와", "Daily 12:00-24:00, with friends"], () => inH(12, 24), () => K.bowling?.state?.day === d(), () => K.bowling?.open?.(), !!K.bowling],
      ["camping", "🏕️", ["호숫가 캠핑", "Lakeside camping"], "daedeok-songchon", ["봄, 가을 토요일 14~22시", "Spring and fall Saturdays 14:00-22:00"], () => inH(14, 22) && !!K.camping?.season?.() && K.clock?.calendar?.weekday === 6, () => (K.camping?.state?.last ?? -99) === Math.floor(((K.clock?.day ?? 0) + 1) / 7), () => K.camping?.open?.(), !!K.camping],
      ["boknal", "🍗", ["복날 삼계탕", "Boknal samgyetang"], "yuseong-center", ["초복, 중복, 말복 11~20시", "Boknal days 11:00-20:00"], () => inH(11, 20) && !!K.boknal?.which?.(), () => { const w = K.boknal?.which?.(); return !w || !!K.boknal?.state?.years?.[K.clock?.calendar?.year]?.[w]; }, () => K.boknal?.open?.(), !!K.boknal && !!K.boknal.which()],
      ["puffer", "🍿", ["유성 장날 뻥튀기 할아버지", "Puffed-rice grandpa, Yuseong market"], "yuseong-center", ["장날(4, 9로 끝나는 날) 8~18시", "Market days (ending in 4 or 9), 8:00-18:00"], () => inH(8, 18) && (K.clock?.calendar?.date ?? 0) % 5 === 4, () => !!K.puffer?.state?.done, () => K.puffer?.open?.(), !!K.puffer],
      ["sejong", "🚌", ["세종 BRT 당일치기", "Sejong BRT day trip"], "noeun", ["매일 9~13시 출발", "Daily, leave 9:00-13:00"], () => inH(9, 13), () => K.sejong?.state?.day === d(), () => K.sejong?.open?.(), !!K.sejong],
      ["jangtae", "🌲", ["장태산 숲 나들이", "Jangtaesan forest day"], "doan-gwanjeo", ["주말 9~16시, 비 오면 쉼, 친구와", "Weekends 9:00-16:00, not in rain, with a friend"], () => inH(9, 16) && [0, 6].includes(K.clock?.calendar?.weekday) && !/rain|snow/.test(K.weather?.kind || ""), () => K.jangtae?.state?.day === d(), () => K.jangtae?.open?.(), !!K.jangtae],
      ["skypark", "🌃", ["대동 하늘공원 야경", "Daedong Sky Park night view"], "station-market", ["매일 17~22시, 비 오면 쉼, 친구와", "Daily 17:00-22:00, not in rain, with a friend"], () => inH(17, 22) && !/rain|snow/.test(K.weather?.kind || ""), () => K.skyPark?.state?.day === d(), () => K.skyPark?.open?.(), !!K.skyPark],
      ["picnic", "🧺", ["엑스포 잔디 도시락 소풍", "Expo lawn lunchbox picnic"], "doryong-sinseong", ["매일 10~17시, 비 오면 쉼, 친구와", "Daily 10:00-17:00, not in rain, with a friend"], () => inH(10, 17) && !/rain|snow/.test(K.weather?.kind || ""), () => K.picnic?.state?.day === d(), () => K.picnic?.open?.(), !!K.picnic],
      ["comiccafe", "📚", ["은행동 만화카페", "Eunhaeng-dong comic cafe"], "daeheung-eunhaeng-seonhwa", ["매일 11~23시, 두 시간 6000원", "Daily 11:00-23:00, ₩6,000 for two hours"], () => inH(11, 23), () => K.comicCafe?.state?.day === d(), () => K.comicCafe?.open?.(), !!K.comicCafe],
      ["billiards", "🎱", ["노은 당구장", "Noeun billiards hall"], "noeun", ["매일 18~24시, 한 시간 8000원", "Daily 18:00-24:00, ₩8,000 an hour"], () => h() >= 18, () => K.billiards?.state?.day === d(), () => K.billiards?.open?.(), !!K.billiards],
      ["citytour", "🚌", ["주말 대전 시티투어", "Weekend Daejeon City Tour"], "station-market", ["토, 일 9~11시 출발, 5000원", "Sat and Sun, departs 09:00-11:00, ₩5,000"], () => (wd() === 0 || wd() === 6) && inH(9, 11), () => K.cityTour?.state?.day === d(), () => K.cityTour?.open?.(), !!K.cityTour],
      ["badminton", "🏸", ["갑천 둔치 배드민턴", "Gapcheon riverside badminton"], "doan-gwanjeo", ["매일 6~9시, 18~21시, 회비 3000원", "Daily 06:00-09:00, 18:00-21:00, ₩3,000"], () => inH(6, 9) || inH(18, 21), () => K.badminton?.state?.day === d(), () => K.badminton?.open?.(), !!K.badminton],
      ["clawgame", "🧸", ["유성 인형뽑기", "Yuseong claw machines"], "yuseong-center", ["매일 11~24시, 한 판 1000원", "Daily 11:00-24:00, ₩1,000 a play"], () => h() >= 11, () => K.clawGame?.state?.day === d() && K.clawGame.state.plays >= 10, () => K.clawGame?.open?.(), !!K.clawGame],
      ["bathhouse", "♨️", ["송촌 동네 목욕탕", "Songchon bathhouse"], "daedeok-songchon", ["매일 6~20시, 9000원", "Daily 06:00-20:00, ₩9,000"], () => inH(6, 20), () => K.bathHouse?.state?.day === d(), () => K.bathHouse?.open?.(), !!K.bathHouse],
      ["teahouse", "🍵", ["월평 찻집 우리기", "Wolpyeong tea house"], "wolpyeong-galma", ["매일 13~19시, 8000원", "Daily 13:00-19:00, ₩8,000"], () => inH(13, 19), () => K.teaHouse?.state?.day === d(), () => K.teaHouse?.open?.(), !!K.teaHouse],
      ["sciencemuseum", "🔭", ["도룡 과학관", "Doryong science museum"], "doryong-sinseong", ["10~17시, 월요일 휴관", "10:00-17:00, closed Mon"], () => wd() !== 1 && inH(10, 17), () => K.scienceMuseum?.state?.day === d(), () => K.scienceMuseum?.open?.(), !!K.scienceMuseum],
      ["climbing", "🧗", ["관평 실내 클라이밍장", "Gwanpyeong climbing gym"], "gwanpyeong-jeonmin", ["매일 12~23시, 15000원", "Daily 12:00-23:00, ₩15,000"], () => inH(12, 23), () => K.climbing?.state?.day === d(), () => K.climbing?.open?.(), !!K.climbing],
      ["rootpark", "🌳", ["뿌리공원 성씨 비석 찾기", "Ppuri Park surname stones"], "junggu-south", ["매일 10~17시, 무료", "Daily 10:00-17:00, free"], () => inH(10, 17), () => K.rootPark?.state?.day === d(), () => K.rootPark?.open?.(), !!K.rootPark],
      ["zooday", "🦒", ["동물원 겸 놀이공원", "Zoo and amusement park"], "junggu-south", ["매일 10~18시, 9000원", "Daily 10:00-18:00, ₩9,000"], () => inH(10, 18), () => K.zooDay?.state?.day === d(), () => K.zooDay?.open?.(), !!K.zooDay],
      ["stationpiano", "🎹", ["시청역 대합실 피아노", "City Hall Station piano"], "dunsan-tanbang", ["매일 7~22시", "Daily 07:00-22:00"], () => inH(7, 22), () => K.stationPiano?.state?.day === d(), () => K.stationPiano?.open?.(), !!K.stationPiano],
      ["undermall", "🧭", ["지하상가 길 안내", "Underground mall guide"], "daeheung-eunhaeng-seonhwa", ["매일 10~21시", "Daily 10:00-21:00"], () => inH(10, 21), () => K.underMall?.state?.day === d(), () => K.underMall?.open?.(), !!K.underMall],
      ["storytime", "🧸", ["작은도서관 그림책 시간", "Little library storytime"], "gwanpyeong-jeonmin", ["10~18시, 읽는 날은 토요일 오전", "10:00-18:00, reading on a Saturday morning"], () => inH(10, 18), () => !!K.storytime?.state?.done, () => K.storytime?.open?.(), !!K.storytime],
      ["otter", "🦦", ["갑천 수달 조사", "Gapcheon otter survey"], "wolpyeong-galma", ["새벽 6~9시, 저녁 17~20시", "6-9 a.m., 5-8 p.m."], () => inH(6, 9) || inH(17, 20), () => !!K.otter?.state?.done, () => K.otter?.open?.(), !!K.otter],
      ["friendcafe", "☕", ["친구 카페", "Friend's cafe"], K.dreamAfter?.spot?.() || "yuseong-center", ["매일 10~20시, 하루 한 잔", "Daily 10:00-20:00, one cup a day"], () => inH(10, 20), () => K.dreamAfter?.state?.cafeDay === d(), () => K.dreamAfter?.visit?.(), !!K.dreamAfter?.state?.ep?.popup],
      ["knit", "🧶", ["원도심 뜨개방", "Old-town knitting shop"], "daeheung-eunhaeng-seonhwa", ["11~2월 10~19시", "Nov to Feb, 10:00-19:00"], () => { const m = K.clock?.calendar?.month ?? 3; return (m >= 11 || m <= 2) && inH(10, 19); }, () => !!K.knit?.state?.cur, () => K.knit?.open?.(), !!K.knit],
      ["xmaseve", "🎄", ["크리스마스이브 원도심", "Christmas Eve downtown"], "daeheung-eunhaeng-seonhwa", ["12월 24일 17~23시", "December 24, 17:00-23:00"], () => K.clock?.calendar?.month === 12 && K.clock?.calendar?.date === 24 && inH(17, 23), () => K.xmasEve?.state?.year === K.clock?.calendar?.year, () => K.xmasEve?.open?.(), !!K.xmasEve && K.clock?.calendar?.month === 12 && (K.clock?.calendar?.date ?? 0) >= 17 && (K.clock?.calendar?.date ?? 0) <= 24],
      ["plog", "🗑️", ["갑천 줍깅", "Gapcheon plogging"], "wolpyeong-galma", ["토요일 7~11시", "Saturday 7:00-11:00"], () => wd() === 6 && inH(7, 11), () => K.plogging?.state?.week === Math.floor(d() / 7), () => K.plogging?.open?.(), !!K.plogging],
      ["sled", "🛷", ["겨울 눈썰매장", "Winter sled hill"], "daedeok-songchon", ["12/20~2/15 주말 10~17시", "Dec 20 to Feb 15, weekends 10:00-17:00"], () => !!K.sled?.season?.() && wkend() && inH(10, 17), () => K.sled?.state?.day === d(), () => K.sled?.open?.(), !!K.sled],
      ["skating", "⛸️", ["실내 빙상장", "Indoor ice rink"], "dunsan-tanbang", ["매일 10~20시", "Daily 10:00-20:00"], () => inH(10, 20), () => K.skating?.state?.day === d(), () => K.skating?.open?.(), !!K.skating],
      ["movie", "🎬", ["영화 보기", "Go to the movies"], "dunsan-tanbang", ["매일 10~24시", "Daily 10:00-24:00"], () => inH(10, 24), () => K.movie?.state?.day === d(), () => K.movie?.open?.(), !!K.movie],
      ["blood", "🩸", ["헌혈의 집", "Blood donation center"], "dunsan-tanbang", ["매일 9~18시", "Daily 9:00-18:00"], () => inH(9, 18), () => (K.blood?.wait?.() || 0) > 0, () => K.blood?.open?.(), !!K.blood],
      ["barefoot", "🦶", ["계족산 황톳길 맨발 걷기", "Barefoot clay trail walk"], "daedeok-songchon", ["매일 9~17시, 비 오면 쉼", "Daily 9:00-17:00, not in rain"], () => inH(9, 17), () => K.barefoot?.state?.day === d(), () => K.barefoot?.open?.(), !!K.barefoot],
      ...(K.tastes ? (() => { const T = K.tastes, nx = Object.keys(T.DISHES).find(k => !T.state.got[k] && T.DISHES[k][3] > 0); return nx ? [["taste", "🍲", [`대전의 맛: ${T.DISHES[nx][1][0]}`, `Taste of Daejeon: ${T.DISHES[nx][1][1]}`], T.DISHES[nx][2], ["매일 11~21시, 하루 한 그릇", "Daily 11:00-21:00, one bowl a day"], () => inH(11, 21), () => T.state.day === d(), () => T.open(), true]] : []; })() : []),
      ["uam", "🏯", ["가양 우암사적공원 해설", "Uam park volunteer guide"], "yongjeon-gayang", ["매일 9~17시", "Daily 9:00-17:00"], () => inH(9, 17), () => K.uam?.state?.day === d(), () => K.uam?.open?.(), !!K.uam],
      ["brush", "🖌️", ["송촌 붓글씨 교실", "Songchon calligraphy class"], "daedeok-songchon", ["토, 일 10~16시", "Sat and Sun 10:00-16:00"], () => (wd() === 0 || wd() === 6) && inH(10, 16), () => K.brush?.state?.day === d(), () => K.brush?.open?.(), !!K.brush],
      ["bookshop", "📚", ["은행동 헌책방 이야기", "Eunhaeng-dong bookshop story"], "daeheung-eunhaeng-seonhwa", ["매일 10~21시, 낭독의 밤 19~22시", "Daily 10:00-21:00, reading night 19:00-22:00"], () => inH(10, 22), () => false, () => K.bookshop?.open?.(), !!K.bookshop],
      ["kimjang", "🥬", ["노은 시장 김장 품앗이", "Noeun market kimchi help"], "noeun", ["토, 일 9~16시, 주 1회", "Sat and Sun 9:00-16:00, weekly"], () => (wd() === 0 || wd() === 6) && inH(9, 16), () => K.kimjang?.state?.wk === Math.floor(d() / 7), () => K.kimjang?.open?.(), !!K.kimjang],
      ["booth", "📷", ["둔산 네 컷 사진관", "Dunsan photo booth"], "dunsan-tanbang", ["매일 10~23시, 친구와", "Daily 10:00-23:00, with friends"], () => inH(10, 23), () => K.photoBooth?.state?.day === d(), () => K.photoBooth?.open?.(), !!K.photoBooth],
      ["gukbap", "🍲", ["역전 국밥집", "Station soup shop"], "station-market", ["레벨 3부터 이야기, 끝나면 하루 한 그릇", "Story from level 3, then a bowl a day"], () => true, () => false, () => K.gukbap?.open?.(), !!K.gukbap],
      ["film", "🎞️", ["옛 필름 이야기", "The old film"], "doryong-sinseong", ["낮, 도룡 동네 할머니", "Daytime, the woman in Doryong"], () => inH(9, 18), () => !!K.film?.state?.done, () => K.film?.open?.(), !!K.film && (K.film.state.step !== 0)]
    ].filter(a => a[8]);
    const near = id => { const q = (K.transit?.places?.() || []).find(p => p.id === id), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 260); };
    const list = () => ACTS().map(a => ({ id: a[0], open: !!a[5](), done: !!a[6](), near: near(a[3]), ic: a[1], n: a[2], place: a[3], hours: a[4], go: a[7] }));
    let dialog = null, only = "all", hood = "";
    const dist = id => { const q = (K.transit?.places?.() || []).find(p => p.id === id), p = K.player?.pos; return q && p ? Math.hypot(q.x - p.x, q.z - p.z) : 1e9; };
    function open() {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "cityhub"; document.body.append(dialog); }
      const all = ACTS().map(a => ({ a, open: !!a[5](), done: !!a[6](), far: dist(a[3]) }));
      // 지금 할 수 있는 것 먼저, 그 안에선 가까운 동네 먼저
      const acts = all.filter(x => (only !== "open" || (x.open && !x.done)) && (!hood || x.a[3] === hood)).sort((x, y) => ((y.open && !y.done) - (x.open && !x.done)) || (x.far - y.far));
      const parts = [el("h2", null, L("🚏 시내 놀거리", "🚏 City Fun")), el("p", "sub", L(`지금 ${Math.floor(h())}시. 열린 곳이 위에 있어요.`, `It's ${Math.floor(h())}:00. Open places are listed first.`))];
      const fr = el("div"); fr.id = "cityhub-filter"; fr.style.cssText = "display:flex;flex-wrap:wrap;gap:4px;align-items:center;margin:4px 0 8px";
      const chip = (key, t) => { const b = btn((only === key ? "● " : "") + t, () => { only = key; open(); }); b.dataset.only = key; return b; };
      fr.append(chip("all", L("전체", "All")), chip("open", L("🟢 지금 할 수 있는 것", "🟢 Doable now")));
      const sel = el("select"); sel.id = "cityhub-hood"; sel.style.cssText = "background:#1c2340;color:#eef2ff;border:1px solid #3a4470;border-radius:6px;padding:3px";
      const hoods = [...new Set(all.map(x => x.a[3]))].sort((a, b) => dist(a) - dist(b));
      [["", L("📍 모든 동네", "📍 All neighborhoods")], ...hoods.map(id => [id, `${K.transit?.nameOf?.(id) || id} (${all.filter(x => x.a[3] === id).length})`])].forEach(([v, t]) => { const o = el("option", null, t); o.value = v; if (v === hood) o.selected = true; sel.append(o); });
      sel.onchange = () => { hood = sel.value; open(); };
      fr.append(sel); parts.push(fr);
      if (!acts.length) parts.push(el("p", "sub", L("조건에 맞는 놀거리가 지금은 없어요.", "Nothing matches right now.")));
      if (K.parents?.state?.cur) parts.push(el("p", "sub", L("👪 부모님이 대전에 와 계세요. 대전역 동네에서 만나요.", "👪 Your parents are in Daejeon. Meet them around the station.")));
      if (K.citizen) { const n = K.citizen.stories().length; parts.push(el("p", "sub", K.citizen.state.done ? L("🏙️ 명예 대전 시민", "🏙️ Honorary Daejeon citizen") : L(`🏙️ 시내 이야기 ${n}/4 끝냄. 넷이면 대전역에서 잔치가 열려요.`, `🏙️ City stories ${n}/4 done. At four, the station throws you a party.`))); }
      for (const { a, open: on, done } of acts) {
        const box = el("div", "fact"); box.dataset.out = a[0]; box.style.cssText = "display:flex;justify-content:space-between;align-items:center;gap:8px" + (on && !done ? "" : ";opacity:.7");
        const t = el("div"); t.append(el("strong", null, `${a[1]} ${L(a[2][0], a[2][1])}`), el("div", "sub", `${K.transit?.nameOf?.(a[3]) || a[3]}${(K.hoods?.level?.(a[3]) || 0) >= 2 ? (K.hoods.level(a[3]) >= 3 ? " 🏠" : " 😊") : ""}, ${L(a[4][0], a[4][1])}`), el("div", "sub", done ? L("✅ 오늘 했어요", "✅ Done today") : on ? L("🟢 지금 열림", "🟢 Open now") : L("⚪ 지금은 닫힘", "⚪ Closed now")));
        const b = near(a[3]) ? btn(L("열기", "Open"), () => { dialog.close(); a[7](); }) : btn(L("🚌 버스", "🚌 Bus"), () => { dialog.close(); K.transit?.open?.(); });
        t.style.wordBreak = "keep-all"; b.style.whiteSpace = "nowrap"; b.style.flex = "0 0 auto"; box.append(t, b); parts.push(box);
      }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    K.cityHub = { open, list, filter(o, h) { only = o || "all"; hood = h || ""; } };
  });
})();
