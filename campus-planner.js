/* campus-planner.js: 📅 일정. 앞으로 게임 7일 동안의 약속과 행사를 한 화면에 모은다(휴대폰 I의 📅 앱).
   모으는 것: 동아리 모임(campus-clubs), 중간, 기말고사(campus-exams), 아는 사람 생일(campus-birthdays), 장날과 야시장(campus-markets),
   주말 시내 만남(campus-weekend), 잡아 둔 약속(campus-hangouts), 학기 마지막 날(28일 주기).
   게임 하루가 바뀌고 7시가 넘으면 오늘 일정을 토스트로 한 번 알려 준다.
   API KRPG.planner = {open(), day(k) -> [{ic, t}], today()}  끄기 ?planner=0 */
(function () {
  const K = window.KRPG; if (!K) return;
  if (/[?&]planner=0/.test(location.search)) return;
  const L = (a, b) => I18N.L(a, b), P = a => L(a[0], a[1]);
  const WD = [["일", "Sun"], ["월", "Mon"], ["화", "Tue"], ["수", "Wed"], ["목", "Thu"], ["금", "Fri"], ["토", "Sat"]];

  K.onBuilt(() => {
    const day = () => K.clock?.day ?? 0;
    const calAt = k => { const c = K.clock?.calendar; if (!c) return null; const d = new Date(c.year, c.month - 1, c.date + k); return { year: d.getFullYear(), month: d.getMonth() + 1, date: d.getDate(), weekday: d.getDay() }; };
    const nm = id => K.specials?.info?.(id)?.name || id;
    function items(k) {
      const c = calAt(k); if (!c) return [];
      const d = day() + k, out = [];
      // 동아리
      const cs = K.clubs?.state?.in || {};
      for (const id of Object.keys(cs)) { const cl = K.clubs.list().find(x => x.id === id); if (cl && cl.wd === c.weekday) out.push({ ic: cl.ic, t: L(`${cl.n} 모임 ${cl.h}시, ${cl.b}`, `${cl.en} meeting ${cl.h}:00, ${cl.b}`), h: cl.h }); }
      // 시험
      const sd = d % 28;
      if (K.exams && (sd === 12 || sd === 13)) out.push({ ic: "📄", t: L("중간고사 기간", "Midterm exams"), h: 9 });
      if (K.exams && (sd === 25 || sd === 26)) out.push({ ic: "📜", t: L("기말고사 기간", "Final exams"), h: 9 });
      if (sd === 27) out.push({ ic: "🎫", t: L("학기 마지막 날", "Last day of the term"), h: 0 });
      // 생일
      if (K.birthdays) for (const n of K.specials?.list?.() || []) if (n.met && K.birthdays.dayOf(n.id) === d % 28) out.push({ ic: "🎂", t: L(`${nm(n.id)} 생일`, `${nm(n.id)}'s birthday`), h: 0 });
      if (K.myBirthday?.is?.(c)) out.push({ ic: "🎂", t: L("내 생일!", "My birthday!"), h: 0 });
      { const cf = K.cityFest?.now?.(k); if (cf) out.push({ ic: cf[1], t: L(`${cf[2][0]} 11~20시`, `${cf[2][1]} 11:00-20:00`), h: 11 }); }
      { const kl = (K.pottery?.state?.kiln || []).filter(p => p.ready === d); if (kl.length) out.push({ ic: "🏺", t: L("가양 공방 그릇 찾는 날 10~19시", "Pottery pickup at Gayang 10:00-19:00"), h: 10 }); }
      { const C = K.cheer?.state?.cur; if (C && C.day === d) { const k = K.cheer.KINDS[C.kind]; out.push({ ic: k[0], t: L(`${nm(C.id)}의 ${k[1][0]} ${k[3]}~${k[4]}시`, `${nm(C.id)}'s ${k[1][1]} ${k[3]}:00-${k[4]}:00`), h: k[3] }); } }
      { const P2 = K.hoodParty?.state; for (const [id, day] of Object.entries(P2?.due || {})) if (day === d && !P2.done[id]) out.push({ ic: "🏮", t: L(`${K.transit?.nameOf?.(id) || id} 동네 잔치 16~20시`, `${K.transit?.nameOf?.(id) || id} block party 16:00-20:00`), h: 16 }); }
      if (K.arborDay && c.month === 4 && c.date === 5) out.push({ ic: "🌱", t: L("식목일 나무 심기, 노천극장 9~17시", "Arbor Day planting, amphitheater 9:00-17:00"), h: 9 });
      if (K.yearEnd && c.month === 12 && c.date >= 30) out.push({ ic: "📅", t: L("한 해 돌아보기", "Year in review"), h: 0 });
      if (K.studyRoom && !K.studyRoom.state.done && (c.weekday === 2 || c.weekday === 4)) out.push({ ic: "📐", t: L("꿈터 공부방 하준이 수학, 월평 16~19시", "Hajun's math at the study room, Wolpyeong 16:00-19:00"), h: 16 });
      { const pc = K.popupCafe?.state; if (pc?.step === 4 && c.weekday === 6 && d > (pc.openDay ?? -1)) out.push({ ic: "☕", t: L(`${nm(pc.id)}의 팝업 카페 여는 날, 11~17시`, `${nm(pc.id)}'s pop-up cafe opens, 11:00-17:00`), h: 11 }); }
      { const cs = K.citySong?.state; if (cs?.step === 3 && c.weekday === 5 && d > cs.arrDay) out.push({ ic: "🎤", t: L(`${nm(cs.id)}의 첫 공연, 원도심 19~22시`, `${nm(cs.id)}'s first show, old town 19:00-22:00`), h: 19 }); }
      { const fr = K.friendRun?.state; if (fr?.step === 2 && c.weekday === 0 && d > fr.trainDay) out.push({ ic: "🏅", t: L(`${nm(fr.id)}의 10km 대회, 도안 8~11시`, `${nm(fr.id)}'s 10K race, Doan 8:00-11:00`), h: 8 }); }
      if (K.abroad?.state?.id && !K.abroad.state.done && d === K.abroad.state.dep) out.push({ ic: "✈️", t: L("친구 출국, 유성 공항버스 6~11시", "Friend flies out, Yuseong airport bus 6:00-11:00"), h: 6 });
      if (K.abroad?.state?.id && !K.abroad.state.done && d === K.abroad.state.dep + 28) out.push({ ic: "🛬", t: L("친구 귀국, 유성 마중 15~21시", "Friend returns, meet in Yuseong 15:00-21:00"), h: 15 });
      if (K.meteor && Object.values(K.meteor.SHOWERS).some(s => c.month === s[0] && c.date === s[1])) out.push({ ic: "☄️", t: L("유성우 밤, 대덕 물가 22시부터", "Meteor shower night, Daedeok waterside from 22:00"), h: 22 });
      if (K.countdown && c.month === 12 && c.date === 31 && K.countdown.state.year !== c.year) out.push({ ic: "🎆", t: L("새해 카운트다운, 도룡 22~24시", "New Year countdown, Doryong 22:00-24:00"), h: 22 });
      if (K.xmasEve && c.month === 12 && c.date === 24 && K.xmasEve.state.year !== c.year) out.push({ ic: "🎄", t: L("크리스마스이브, 원도심 17~23시", "Christmas Eve, downtown 17:00-23:00"), h: 17 });
      if (K.plogging && c.weekday === 6 && K.plogging.state.week !== Math.floor(d / 7)) out.push({ ic: "🗑️", t: L("갑천 줍깅, 월평 7~11시", "Gapcheon plogging, Wolpyeong 7:00-11:00"), h: 7 });
      if (K.sled && ((c.month === 12 && c.date >= 20) || c.month === 1 || (c.month === 2 && c.date <= 15)) && (c.weekday === 0 || c.weekday === 6) && K.sled.state.day !== d) out.push({ ic: "🛷", t: L("눈썰매장, 대덕 10~17시", "Sled hill, Daedeok 10:00-17:00"), h: 10 });
      if (K.jangtae && c.weekday === 0 && K.jangtae.state.day !== d) out.push({ ic: "🌲", t: L("장태산 숲 나들이, 관저 9~16시", "Jangtaesan forest day, Gwanjeo 9:00-16:00"), h: 9 });
      if (K.camping && ((c.month >= 4 && c.month <= 6) || c.month === 9 || c.month === 10) && c.weekday === 6 && (K.camping.state.last ?? -99) !== Math.floor((d + 1) / 7)) out.push({ ic: "🏕️", t: L("호숫가 캠핑, 대덕 14~22시", "Lakeside camping, Daedeok 14:00-22:00"), h: 14 });
      if (K.dano) { const w = K.dano.DATES[c.year]; if (w && c.month === w[0] && c.date === w[1]) out.push({ ic: "🪭", t: L("단옷날: 아침 창포물, 부채 선물, 오후 노천극장 씨름", "Dano: iris-water hair wash, fan gifts, ssireum in the afternoon"), h: 6 }); }
      if (K.childrensDay && c.month === 5 && c.date === 5) out.push({ ic: "🎈", t: L("어린이날 광장 잔치, 도룡 10~17시", "Children's Day plaza festival, Doryong 10:00-17:00"), h: 10 });
      if (K.suneung) { const t = K.suneung.date(c.year); if (c.month === t[0] && c.date === t[1]) out.push({ ic: "📣", t: L("수능 아침 응원, 노은 6~8시", "Exam-day cheer, Noeun 6:00-8:00"), h: 6 }); }
      if (k === 0 && K.boknal?.which?.()) out.push({ ic: "🍗", t: L("복날 삼계탕, 유성 11~20시", "Boknal samgyetang, Yuseong 11:00-20:00"), h: 11 });
      if (K.daeboreum?.today?.()) out.push({ ic: "🌕", t: L("정월대보름: 아침 부럼과 더위팔기, 저녁 달맞이", "Daeboreum: nuts and heat-selling in the morning, moon at night"), h: 7 });
      if (K.parentsDay && c.month === 5 && (c.date === 7 || c.date === 8)) out.push({ ic: "💐", t: L("어버이날, 집에 안부 전하기", "Parents' Day: send love home"), h: 9 });
      if (K.dongji && c.month === 12 && (c.date === 21 || c.date === 22)) out.push({ ic: "🥣", t: L("동짓날 팥죽, 학생식당 11~20시", "Solstice porridge, cafeteria 11:00-20:00"), h: 11 });
      if (K.breadFest?.isDay?.(c)) out.push({ ic: "🥐", t: L("대전 빵축제, 도룡 10~20시", "Daejeon bread festival, Doryong 10:00-20:00"), h: 10 });
      if (K.scienceWar?.isDay?.(c)) out.push({ ic: "🏆", t: c.weekday === 5 ? L("학생대제전 첫날: 퀴즈, 인공지능, 해킹", "Science War day 1: quiz, AI, hacking") : L("학생대제전 둘째 날: 축구, 농구, 야구, e스포츠", "Science War day 2: soccer, basketball, baseball, esports"), h: c.weekday === 5 ? 13 : 10 });
      if (K.halloween && c.month === 10 && c.date === 31) out.push({ ic: "🎃", t: L("핼러윈 분장 밤, 장영신 학생회관 18~23시", "Halloween costume night, Student Center 18:00-23:00"), h: 18 });
      if (K.hangeul && c.month === 10 && c.date === 9) out.push({ ic: "🔤", t: L("한글날 우리말 겨루기, 도서관 9~18시", "Hangeul Day word contest, library 9:00-18:00"), h: 9 });
      if (K.memorialDay && ((c.month === 3 && c.date === 1) || (c.month === 8 && c.date === 15))) out.push({ ic: "🇰🇷", t: c.month === 3 ? L("삼일절, 기숙사 창문에 태극기", "Independence Movement Day: flag in the dorm window") : L("광복절, 기숙사 창문에 태극기", "Liberation Day: flag in the dorm window"), h: 6 });
      if (K.memorialDay && c.month === 6 && c.date === 6) out.push({ ic: "🕯️", t: L("현충일, 오전 10시 사이렌 묵념", "Memorial Day: siren and silence at 10:00"), h: 10 });
      if (K.chores && c.weekday === 0) { const wk = Math.floor(d / 7); if (K.chores.state.week !== wk) out.push({ ic: "🧹", t: L("이번 주 방 청소 나누기(기숙사)", "Split this week's cleaning (dorm)"), h: 0 }); }
      if (K.candyDay && c.month === 3 && c.date === 14) out.push({ ic: "🍬", t: L("사탕 나누는 날", "Candy day"), h: 0 });
      if (K.sticks && c.month === 11 && c.date === 11) out.push({ ic: "🥢", t: L("막대과자와 가래떡의 날", "Stick snack day"), h: 0 });
      if (K.cityTour && (c.weekday === 0 || c.weekday === 6) && K.cityTour.state.day !== d) out.push({ ic: "🚌", t: L("시티투어 버스, 대전역 9~11시 출발", "City Tour bus, departs Daejeon Station 9:00-11:00"), h: 9 });
      { const J = K.juniorDay; if (J) for (const id in J.state.plan) if (J.state.plan[id] === d && !J.state.done[id] && J.EVENTS[id]) { const E = J.EVENTS[id]; out.push({ ic: "🎟️", t: P(E[3]).replace(/^\S+ /, "") + L(` ${E[1]}~${E[2]}시`, ` ${E[1]}:00-${E[2]}:00`), h: E[1] }); } }
      if (K.siblingTutor && (K.siblingVisit?.state?.n || 0) > 0 && c.weekday === 3 && K.siblingTutor.state.wk !== Math.floor(d / 7)) out.push({ ic: "✏️", t: L("수요일 밤 지우 숙제 문자 (20~23시)", "Jiwoo's homework text, Wednesday night (20:00-23:00)"), h: 20 });
      if (K.santa && c.month === 12 && c.date === 24 && K.santa.state.step === "deliver") out.push({ ic: "🎅", t: L("산타 봉사 선물 나누기, 용전 가양 17~20시", "Santa gift handout, Yongjeon Gayang 17:00-20:00"), h: 17 });
      { const tx = K.ticketing?.state?.cur; if (tx?.step === "wait" && tx.day === d) out.push({ ic: "🎟️", t: L("티켓팅 저녁 8시 정각", "Ticketing at 8:00 p.m. sharp"), h: 20 }); if (tx?.step === "show" && tx.show === d) out.push({ ic: "🎸", t: L("공연, 도룡 18:00~19:30 입장", "Concert, Doryong doors 18:00-19:30"), h: 18 }); }
      { const ps = K.petSit?.state?.cur; if (ps && d >= ps.start && d <= ps.start + 2 && !ps.seen[d]) out.push({ ic: "🐾", t: L(`친구 고양이 밥, ${K.transit?.nameOf?.(K.friendHome?.(ps.id)) || ""} 8~22시`, `Feed friend's cat, ${K.transit?.nameOf?.(K.friendHome?.(ps.id)) || ""} 8:00-22:00`), h: 10 }); }
      if (K.bookClub && c.weekday === 6 && d % 14 >= 7 && !K.bookClub.state.met[Math.floor(d / 14)] && (K.bookClub.state.n || K.books?.state?.total)) out.push({ ic: "📖", t: L("독서 모임, 노은 책방 14~17시", "Book club, Noeun bookshop 14:00-17:00"), h: 14 });
      { const ht = K.homeTutor?.state?.cur; if (ht && ht.res == null && (c.weekday === 1 || c.weekday === 3)) out.push({ ic: "✏️", t: L(`과외, ${K.transit?.nameOf?.(ht.hood) || ht.hood} 19:15까지`, `Tutoring, ${K.transit?.nameOf?.(ht.hood) || ht.hood} by 19:15`), h: 19 }); }
      { const lt = K.langTest?.state?.cur; if (lt?.step === "wait") { if (lt.day === d) out.push({ ic: "📝", t: L(`어학 시험, ${K.transit?.nameOf?.(lt.hood) || lt.hood} 9:20 입실 마감`, `Language test, ${K.transit?.nameOf?.(lt.hood) || lt.hood}, entry closes 9:20`), h: 8 }); else if (lt.day === d + 1) out.push({ ic: "🪪", t: L("내일 어학 시험: 신분증 챙기고 일찍 자기", "Test tomorrow: pack your ID, sleep early"), h: 21 }); } }
      { const pc = K.profilePic?.cur?.(); if (pc && d >= pc.day && d <= pc.day + 2) { const V = K.profilePic.VIBES[pc.vibe]; out.push({ ic: "📸", t: L(`${K.specials?.info?.(pc.id)?.name || pc.id} 프로필 사진, ${V[0][0]}`, `${K.specials?.info?.(pc.id)?.name || pc.id}'s profile pic, ${V[0][1]}`), h: V[2][0] }); } }
      { const q = K.wakeCall?.cur?.(); if (q && q.day === d) out.push({ ic: "📞", t: L(`${K.specials?.info?.(q.id)?.name || q.id} 모닝콜 ${Math.floor(q.at / 60)}:${String(q.at % 60).padStart(2, "0")}`, `Wake-up call for ${K.specials?.info?.(q.id)?.name || q.id} at ${Math.floor(q.at / 60)}:${String(q.at % 60).padStart(2, "0")}`), h: Math.floor(q.at / 60) }); }
      if (K.booksDown && d % 28 === 22) out.push({ ic: "📚", t: L("학기 책 정리, 후배에게 물려주기(25일째까지)", "Sort this term's books and pass them down (through day 25)"), h: 12 });
      if (K.sugang && d % 28 === 26) out.push({ ic: "🖱️", t: L("다음 학기 수강신청 열림(27일째까지)", "Registration for next term opens (through day 27)"), h: 10 });
      if (K.typhoon && k <= 3 && K.typhoon.isDay(d)) out.push({ ic: "🌀", t: L("태풍 예보, 창문 단속", "Typhoon forecast. Secure windows"), h: 7 });
      if (K.seniorGrad && c.month === 2 && c.date === 20 && K.seniorGrad.who()) out.push({ ic: "💐", t: L("선배 졸업식 10~15시, 대강당", "Senior's graduation 10:00-15:00, auditorium"), h: 10 });
      if (K.routeHearing?.state?.cur && c.weekday >= 1 && c.weekday <= 5 && (K.clock.day + k) - K.routeHearing.state.cur.from >= 5 && (K.clock.day + k) - K.routeHearing.state.cur.from <= 12) out.push({ ic: "🚏", t: L("노선 공청회 14~17시, 둔산 시청", "Route hearing 14:00-17:00, Dunsan City Hall"), h: 14 });
      if (K.kioskClass && (c.weekday === 2 || c.weekday === 4) && k > 0 && K.kioskClass.state.n > 0 && K.kioskClass.state.grads < 5) out.push({ ic: "📲", t: L("복지관 키오스크 교실 14~17시, 월평", "Kiosk class 14:00-17:00, Wolpyeong"), h: 14 });
      if (K.cupGrid && c.weekday === 6) out.push({ ic: "🧁", t: L("환영회 탁자 14~17시", "Party tables 14:00-17:00"), h: 14 });
      if (K.diceBox && c.weekday === 5) out.push({ ic: "⚅", t: L("경로당 숫자판 14~17시", "Number box 14:00-17:00"), h: 14 });
      if (K.signShift && c.weekday === 5) out.push({ ic: "🔠", t: L("축제 글자판 15~18시", "Festival sign 15:00-18:00"), h: 15 });
      if (K.botDock && c.weekday === 0) out.push({ ic: "🕹️", t: L("과학관 로봇 체험 10~13시", "Museum robot demo 10:00-13:00"), h: 10 });
      if (K.crateClear && c.weekday === 1) out.push({ ic: "🧋", t: L("창고 정리 14~17시", "Storeroom 14:00-17:00"), h: 14 });
      if (K.stallPlan && c.weekday === 3) out.push({ ic: "🍤", t: L("야시장 매대 18~21시", "Night market stalls 18:00-21:00"), h: 18 });
      if (K.lightBox && c.weekday === 2) out.push({ ic: "🧿", t: L("과학 놀이 부스 15~18시", "Science booth 15:00-18:00"), h: 15 });
      if (K.toyTurn && c.weekday === 4) out.push({ ic: "🎠", t: L("장난감 도서관 15~18시", "Toy library 15:00-18:00"), h: 15 });
      if (K.pebblePath && c.weekday === 0) out.push({ ic: "⚪", t: L("자갈 정원 10~13시", "Pebble garden 10:00-13:00"), h: 10 });
      if (K.petVan && c.weekday === 6) out.push({ ic: "🦮", t: L("입양 행사 승합차 14~17시", "Adoption fair van 14:00-17:00"), h: 14 });
      if (K.targetNum && c.weekday === 5) out.push({ ic: "🔟", t: L("보드게임 밤 19~22시", "Board game night 19:00-22:00"), h: 19 });
      if (K.patchQuilt && c.weekday === 2) out.push({ ic: "🔶", t: L("조각보 교실 10~13시", "Patchwork class 10:00-13:00"), h: 10 });
      if (K.lockCipher && c.weekday === 1) out.push({ ic: "🔣", t: L("사물함 비밀번호 19~22시", "Locker codes 19:00-22:00"), h: 19 });
      if (K.spongeCube && c.weekday === 2) out.push({ ic: "🧽", t: L("물감 놀이터 14~17시", "Paint playground 14:00-17:00"), h: 14 });
      if (K.mirrorHouse && c.weekday === 4) out.push({ ic: "🧛", t: L("거울방 19~22시", "Mirror room 19:00-22:00"), h: 19 });
      if (K.horsePath && c.weekday === 3) out.push({ ic: "🐴", t: L("마 길 번호표 10~13시", "Horse path 10:00-13:00"), h: 10 });
      if (K.cableDuct && c.weekday === 1) out.push({ ic: "🩻", t: L("케이블 덕트 14~17시", "Cable ducts 14:00-17:00"), h: 14 });
      if (K.lanternPost && c.weekday === 2) out.push({ ic: "↗️", t: L("등불 행렬 길 18~21시", "Lantern route 18:00-21:00"), h: 18 });
      if (K.duesBook && c.weekday === 2) out.push({ ic: "🖊️", t: L("회비 장부 19~22시", "Dues book 19:00-22:00"), h: 19 });
      if (K.fruitStall && c.weekday === 6) out.push({ ic: "🍏", t: L("과일 좌판 10~13시", "Fruit stall 10:00-13:00"), h: 10 });
      if (K.starCeiling && c.weekday === 2) out.push({ ic: "⭐", t: L("천장 별 조명 10~13시", "Ceiling stars 10:00-13:00"), h: 10 });
      if (K.shutterDots && c.weekday === 3) out.push({ ic: "🔵", t: L("셔터 그림 14~17시", "Shutter art 14:00-17:00"), h: 14 });
      if (K.coralTank && c.weekday === 4) out.push({ ic: "🪸", t: L("산호 수조 10~13시", "Coral tanks 10:00-13:00"), h: 10 });
      if (K.medalCase && c.weekday === 5) out.push({ ic: "🥇", t: L("메달 봉사 10~13시", "Medal case 10:00-13:00"), h: 10 });
      if (K.bulbMap && c.weekday === 5) out.push({ ic: "🧅", t: L("구근 지도 14~17시", "Bulb map 14:00-17:00"), h: 14 });
      if (K.blockTray && c.weekday === 1) out.push({ ic: "🟨", t: L("블록 봉사 10~13시", "Block trays 10:00-13:00"), h: 10 });
      if (K.mouseMaze && c.weekday === 2) out.push({ ic: "🐭", t: L("생쥐 터널 14~17시", "Mouse tunnels 14:00-17:00"), h: 14 });
      if (K.parkDeck && c.weekday === 4) out.push({ ic: "🏞️", t: L("공원 평상 봉사 10~13시", "Park platforms 10:00-13:00"), h: 10 });
      if (K.scooterCourse && c.weekday === 0) out.push({ ic: "🛴", t: L("킥보드 교실 14~17시", "Scooter class 14:00-17:00"), h: 14 });
      if (K.gardenRope && c.weekday === 3) out.push({ ic: "🏵️", t: L("정원 울타리 15~18시", "Garden fence 15:00-18:00"), h: 15 });
      if (K.playMat && c.weekday === 1) out.push({ ic: "🛝", t: L("놀이터 봉사 16~19시", "Playground mats 16:00-19:00"), h: 16 });
      if (K.spinTile && c.weekday === 1) out.push({ ic: "☯️", t: L("타일 알바 15~18시", "Tile shift 15:00-18:00"), h: 15 });
      if (K.fleaMat && c.weekday === 2) out.push({ ic: "🪆", t: L("벼룩시장 봉사 15~18시", "Flea market 15:00-18:00"), h: 15 });
      if (K.soilCreek && c.weekday === 6) out.push({ ic: "🏜️", t: L("지반 모형 알바 13~16시", "Soil model shift 13:00-16:00"), h: 13 });
      if (K.lilyRipple && c.weekday === 1) out.push({ ic: "🐸", t: L("연못 봉사 10~13시", "Pond lilies 10:00-13:00"), h: 10 });
      if (K.gutterSlant && c.weekday === 3) out.push({ ic: "🌧️", t: L("홈통 알바 14~17시", "Gutter shift 14:00-17:00"), h: 14 });
      if (K.magnetBox && c.weekday === 4) out.push({ ic: "🔴", t: L("자석 교실 봉사 14~17시", "Magnet class 14:00-17:00"), h: 14 });
      if (K.sortNet && c.weekday === 5) out.push({ ic: "⏬", t: L("회로 알바 10~13시", "Circuit shift 10:00-13:00"), h: 10 });
      if (K.truckGlow && c.weekday === 2) out.push({ ic: "🌯", t: L("야시장 봉사 18~21시", "Night market 18:00-21:00"), h: 18 });
      if (K.bitMend && c.weekday === 2) out.push({ ic: "📠", t: L("모뎀 알바 10~13시", "Modem shift 10:00-13:00"), h: 10 });
      if (K.fieldDitch && c.weekday === 3) out.push({ ic: "🥒", t: L("물길 봉사 9~12시", "Allotment ditches 9:00-12:00"), h: 9 });
      if (K.gearBox && c.weekday === 4) out.push({ ic: "🏎️", t: L("감속기 알바 14~17시", "Gearbox shift 14:00-17:00"), h: 14 });
      if (K.bloomPlot && c.weekday === 6) out.push({ ic: "🪻", t: L("꽃밭 봉사 14~17시", "Flower beds 14:00-17:00"), h: 14 });
      if (K.roomRoster && c.weekday === 1) out.push({ ic: "🏡", t: L("택배 명단 18~21시", "Parcel roster 18:00-21:00"), h: 18 });
      if (K.stickMath && c.weekday === 4) out.push({ ic: "➕", t: L("막대 셈 봉사 15~18시", "Stick math 15:00-18:00"), h: 15 });
      if (K.feedCart && c.weekday === 6) out.push({ ic: "🐁", t: L("사료 보급 9~12시", "Feed shift 9:00-12:00"), h: 9 });
      if (K.mobileHang && c.weekday === 5) out.push({ ic: "🐋", t: L("모빌 봉사 10~13시", "Mobile volunteering 10:00-13:00"), h: 10 });
      if (K.truthCard && c.weekday === 4) out.push({ ic: "😇", t: L("층 모임 진행 20~23시", "Floor game night 20:00-23:00"), h: 20 });
      if (K.puckSlide && c.weekday === 0) out.push({ ic: "🏒", t: L("하키 교실 봉사 13~16시", "Hockey class 13:00-16:00"), h: 13 });
      if (K.dominoBox && c.weekday === 3) out.push({ ic: "🎴", t: L("대여함 정리 19~22시", "Locker shift 19:00-22:00"), h: 19 });
      if (K.waffleBite && c.weekday === 5) out.push({ ic: "🧇", t: L("와플 놀이 봉사 15~18시", "Waffle game 15:00-18:00"), h: 15 });
      if (K.untangle && c.weekday === 2) out.push({ ic: "🕸️", t: L("케이블 알바 14~17시", "Cable shift 14:00-17:00"), h: 14 });
      if (K.spinShelf && c.weekday === 6) out.push({ ic: "🍑", t: L("장터 진열 9~12시", "Market display 9:00-12:00"), h: 9 });
      if (K.ringLock && c.weekday === 0) out.push({ ic: "➰", t: L("사물함 알바 15~18시", "Locker shift 15:00-18:00"), h: 15 });
      if (K.mealRun && c.weekday === 5) out.push({ ic: "⏲️", t: L("도시락 배달 11~14시", "Meal delivery 11:00-14:00"), h: 11 });
      if (K.potBot && c.weekday === 1) out.push({ ic: "🌼", t: L("화단 로봇 9~12시", "Garden robot 9:00-12:00"), h: 9 });
      if (K.tteokEnds && c.weekday === 3) out.push({ ic: "🥮", t: L("경로당 봉사 13~16시", "Senior center 13:00-16:00"), h: 13 });
      if (K.heavySwap && c.weekday === 5) out.push({ ic: "💪", t: L("보관실 알바 14~17시", "Storage shift 14:00-17:00"), h: 14 });
      if (K.snowLink && c.weekday === 1) out.push({ ic: "🛣️", t: L("골목 샛길 봉사 10~13시", "Alley shortcuts 10:00-13:00"), h: 10 });
      if (K.sampleTray && c.weekday === 4) out.push({ ic: "🥼", t: L("시료 라벨 13~16시", "Sample labeling 13:00-16:00"), h: 13 });
      if (K.bookStack && c.weekday === 6) out.push({ ic: "📙", t: L("도서관 봉사 10~13시", "Library volunteering 10:00-13:00"), h: 10 });
      if (K.pieCut && c.weekday === 3) out.push({ ic: "🥧", t: L("파이 나누기 15~18시", "Pie cutting 15:00-18:00"), h: 15 });
      if (K.darkExit && c.weekday === 5) out.push({ ic: "🪫", t: L("정전 대피 봉사 19~22시", "Blackout evacuation 19:00-22:00"), h: 19 });
      if (K.dormLeague && c.weekday === 2) out.push({ ic: "🥅", t: L("리그 일정 19~22시", "League scheduling 19:00-22:00"), h: 19 });
      if (K.lightStrand && c.weekday === 4) out.push({ ic: "🎇", t: L("전구 봉사 16~19시", "Light stringing 16:00-19:00"), h: 16 });
      if (K.carpetTile && c.weekday === 3) out.push({ ic: "🟧", t: L("카펫 깔기 10~13시", "Carpet tiling 10:00-13:00"), h: 10 });
      if (K.shuntYard && c.weekday === 0) out.push({ ic: "🚃", t: L("철도 체험 봉사 13~16시", "Rail open day 13:00-16:00"), h: 13 });
      if (K.eqBalance && c.weekday === 1) out.push({ ic: "⚛️", t: L("화학 채점 13~16시", "Chem grading 13:00-16:00"), h: 13 });
      if (K.debateSplit && c.weekday === 4) out.push({ ic: "🆚", t: L("토론 대회 봉사 15~18시", "Debate 15:00-18:00"), h: 15 });
      if (K.stageCheck && c.weekday === 6) out.push({ ic: "🔊", t: L("음향 점검 13~16시", "Sound check 13:00-16:00"), h: 13 });
      if (K.winterCamp && c.weekday === 1) out.push({ ic: "🏫", t: L("아동센터 봉사 14~17시", "Kids' center 14:00-17:00"), h: 14 });
      if (K.wireBond && c.weekday === 5) out.push({ ic: "〰️", t: L("금선 본딩 10~13시", "Wire bonding 10:00-13:00"), h: 10 });
      if (K.fairBooths && c.weekday === 0) out.push({ ic: "🛖", t: L("나눔 장터 봉사 10~13시", "Charity fair 10:00-13:00"), h: 10 });
      if (K.deadLock && c.weekday === 4) out.push({ ic: "⛓️", t: L("실습 조교 14~17시", "Lab TA 14:00-17:00"), h: 14 });
      if (K.thermoRoom && c.weekday === 3) out.push({ ic: "🌡️", t: L("경로당 봉사 10~13시", "Senior center 10:00-13:00"), h: 10 });
      if (K.railLight && c.weekday === 2) out.push({ ic: "🎑", t: L("졸업 전시 조명 15~18시", "Grad show lighting 15:00-18:00"), h: 15 });
      if (K.fireLane && c.weekday === 4) out.push({ ic: "🚒", t: L("의용소방대 봉사 14~17시", "Fire brigade 14:00-17:00"), h: 14 });
      if (K.jointStage && c.weekday === 5) out.push({ ic: "🫂", t: L("합동 무대 알바 17~20시", "Joint stage 17:00-20:00"), h: 17 });
      if (K.trailSplit && c.weekday === 6) out.push({ ic: "🚮", t: L("관평천 정화 9~12시", "Stream cleanup 9:00-12:00"), h: 9 });
      if (K.lockerSpot && c.weekday === 4) out.push({ ic: "📫", t: L("택배 보관함 알바 19~22시", "Locker shift 19:00-22:00"), h: 19 });
      if (K.seatLedger && c.weekday === 3) out.push({ ic: "🎦", t: L("소극장 장부 봉사 14~17시", "Theater ledger 14:00-17:00"), h: 14 });
      if (K.kmapCover && c.weekday === 3) out.push({ ic: "🟪", t: L("논리 회로 실습 조교 9~12시", "Logic lab 9:00-12:00"), h: 9 });
      if (K.plotSplit && c.weekday === 2) out.push({ ic: "🫛", t: L("텃밭 나누기 봉사 14~17시", "Garden plots 14:00-17:00"), h: 14 });
      if (K.readMerge && c.weekday === 1) out.push({ ic: "🔗", t: L("유전체 실습 조교 14~17시", "Genomics lab 14:00-17:00"), h: 14 });
      if (K.cartSplit && c.weekday === 0) out.push({ ic: "🛞", t: L("장터 배달 봉사 10~13시", "Market delivery 10:00-13:00"), h: 10 });
      if (K.markerPanel && c.weekday === 2) out.push({ ic: "🧷", t: L("미생물 실습 조교 9~12시", "Microbiology lab 9:00-12:00"), h: 9 });
      if (K.ineqGrid && c.weekday === 5) out.push({ ic: "🔺", t: L("과학관 퍼즐 봉사 15~18시", "Museum puzzles 15:00-18:00"), h: 15 });
      if (K.shipPlan && c.weekday === 3) out.push({ ic: "🚛", t: L("물류 실습 조교 15~18시", "Logistics lab 15:00-18:00"), h: 15 });
      if (K.passPlan && c.weekday === 2) out.push({ ic: "🎫", t: L("노은역 교통 상담 15~18시", "Transit desk 15:00-18:00"), h: 15 });
      if (K.numberShade && c.weekday === 5) out.push({ ic: "⬛", t: L("퍼즐 엽서 검수 14~17시", "Puzzle check 14:00-17:00"), h: 14 });
      if (K.stallMap && c.weekday === 4) out.push({ ic: "⛱️", t: L("장터 천막 지도 9~12시", "Tent map 09:00-12:00"), h: 9 });
      if (K.labMove && c.weekday === 1) out.push({ ic: "🧲", t: L("연구실 장비 배치 9~12시", "Lab layout 09:00-12:00"), h: 9 });
      if (K.expoVan && c.weekday === 6) out.push({ ic: "🚐", t: L("엑스포 셔틀 배차 8~11시", "Expo dispatch 08:00-11:00"), h: 8 });
      if (K.dumplingRun && c.weekday === 2) out.push({ ic: "🥟", t: L("기말 야식 나눔 20~23시", "Snack run 20:00-23:00"), h: 20 });
      if (K.blockTown && c.weekday === 4) out.push({ ic: "🏗️", t: L("블록 도시 봉사 16~19시", "Block town 16:00-19:00"), h: 16 });
      if (K.dropTest && c.weekday === 5) out.push({ ic: "🔩", t: L("시편 낙하 시험 9~12시", "Drop test 09:00-12:00"), h: 9 });
      if (K.gardenHose && c.weekday === 1) out.push({ ic: "🚿", t: L("텃밭 호스 봉사 15~18시", "Garden hose 15:00-18:00"), h: 15 });
      if (K.gpuPack && c.weekday === 4) out.push({ ic: "🖥️", t: L("GPU 서버 배치 9~12시", "GPU packing 09:00-12:00"), h: 9 });
      if (K.pegJump && c.weekday === 3) out.push({ ic: "🔘", t: L("바둑알 놀이 봉사 10~13시", "Peg game 10:00-13:00"), h: 10 });
      if (K.rnaFold && c.weekday === 3) out.push({ ic: "🎗️", t: L("RNA 접힘 분석 9~12시", "RNA folding 09:00-12:00"), h: 9 });
      if (K.sandBag && c.weekday === 2) out.push({ ic: "🛡️", t: L("모래주머니 봉사 9~12시", "Sandbags 09:00-12:00"), h: 9 });
      if (K.taAssign && c.weekday === 1) out.push({ ic: "🗃️", t: L("조교 배정 13~16시", "TA assignment 13:00-16:00"), h: 13 });
      if (K.careVisit && c.weekday === 4) out.push({ ic: "🫓", t: L("안부 방문 봉사 10~13시", "Check-in visits 10:00-13:00"), h: 10 });
      if (K.dicing && c.weekday === 4) out.push({ ic: "💠", t: L("웨이퍼 다이싱 14~17시", "Wafer dicing 14:00-17:00"), h: 14 });
      if (K.guardPost && c.weekday === 1) out.push({ ic: "🧑‍✈️", t: L("안심 귀갓길 봉사 19~22시", "Safe-walk 19:00-22:00"), h: 19 });
      if (K.bindery && c.weekday === 5) out.push({ ic: "📎", t: L("잡지 합본 제본 13~16시", "Magazine binding 13:00-16:00"), h: 13 });
      if (K.muralWalk && c.weekday === 2) out.push({ ic: "🛤️", t: L("벽화 골목 봉사 15~18시", "Mural walk 15:00-18:00"), h: 15 });
      if (K.downLink && c.weekday === 2) out.push({ ic: "📼", t: L("위성 교신 복구 10~13시", "Satellite downlink 10:00-13:00"), h: 10 });
      if (K.choirPhoto && c.weekday === 3) out.push({ ic: "🎶", t: L("합창단 사진 봉사 15~18시", "Choir photo 15:00-18:00"), h: 15 });
      if (K.seqAlign && c.weekday === 3) out.push({ ic: "🔡", t: L("서열 정렬 알바 13~16시", "Gene alignment 13:00-16:00"), h: 13 });
      if (K.stampRoute && c.weekday === 5) out.push({ ic: "👣", t: L("스탬프 투어 봉사 14~17시", "Stamp tour 14:00-17:00"), h: 14 });
      if (K.proctorSeat && c.weekday === 1) out.push({ ic: "👁️", t: L("감독 자리 배치 18~21시", "Proctor seating 18:00-21:00"), h: 18 });
      if (K.busCharge && c.weekday === 4) out.push({ ic: "🚎", t: L("마을버스 충전 계획 6~9시", "Shuttle charging 06:00-09:00"), h: 6 });
      if (K.dueBoard && c.weekday === 5) out.push({ ic: "📥", t: L("외주 접수 9~12시", "Job intake 09:00-12:00"), h: 9 });
      if (K.stepBridge && c.weekday === 6) out.push({ ic: "🌉", t: L("습지 데크 봉사 9~12시", "Wetland decks 09:00-12:00"), h: 9 });
      if (K.bitGrid && c.weekday === 6) out.push({ ic: "🎛️", t: L("메모리 시험 패턴 10~13시", "Memory patterns 10:00-13:00"), h: 10 });
      if (K.outingGuide && c.weekday === 1) out.push({ ic: "🦯", t: L("어르신 나들이 10~13시", "Seniors' outing 10:00-13:00"), h: 10 });
      if (K.doublePark && c.weekday === 3) out.push({ ic: "🅿️", t: L("교직원회관 주차 알바 8~11시", "Faculty club parking 08:00-11:00"), h: 8 });
      if (K.alleyLamp && c.weekday === 4) out.push({ ic: "🏮", t: L("골목 정원등 18~21시", "Alley lamps 18:00-21:00"), h: 18 });
      if (K.inkFlood && c.weekday === 1) out.push({ ic: "🎏", t: L("마블링 체험 조교 10~13시", "Marbling TA 10:00-13:00"), h: 10 });
      if (K.peerMatch && c.weekday === 5) out.push({ ic: "🪢", t: L("멘토링 짝짓기 16~19시", "Mentoring match 16:00-19:00"), h: 16 });
      if (K.toolBench && c.weekday === 2) out.push({ ic: "🧰", t: L("실습동 공구실 13~17시", "Machine shop desk 13:00-17:00"), h: 13 });
      if (K.ferryCross && c.weekday === 0) out.push({ ic: "🚣", t: L("대청호 나룻배 봉사 13~17시", "Lake ferry 13:00-17:00"), h: 13 });
      if (K.fiberNet && c.weekday === 4) out.push({ ic: "🧵", t: L("광케이블 도면 9~12시", "Fiber plans 09:00-12:00"), h: 9 });
      if (K.mathKids && c.weekday === 3) out.push({ ic: "➗", t: L("아동센터 수학 놀이 16~19시", "Kids' math play 16:00-19:00"), h: 16 });
      if (K.coursePlan && c.weekday === 5) out.push({ ic: "📑", t: L("학사 상담 도우미 13~16시", "Advising helper 13:00-16:00"), h: 13 });
      if (K.flyerRoute && c.weekday === 2) out.push({ ic: "🗞️", t: L("중앙시장 전단지 15~19시", "Market flyers 15:00-19:00"), h: 15 });
      if (K.roomBook && c.weekday === 3) out.push({ ic: "🛎️", t: L("세미나실 예약표 10~13시", "Room schedule 10:00-13:00"), h: 10 });
      if (K.saltSort && c.weekday === 6) out.push({ ic: "🛁", t: L("입욕 소금 공방 13~17시", "Bath salt workshop 13:00-17:00"), h: 13 });
      if (K.huffZip && c.weekday === 4) out.push({ ic: "🗜️", t: L("동아리 압축 챌린지 19~22시", "Compression challenge 19:00-22:00"), h: 19 });
      if (K.tentPlot && c.weekday === 0) out.push({ ic: "⛺", t: L("캠핑장 텐트 배정 9~13시", "Campsite plots 09:00-13:00"), h: 9 });
      if (K.sweepRoute && c.weekday === 2) out.push({ ic: "🚜", t: L("시설팀 새벽 청소 6~9시", "Dawn sweep 06:00-09:00"), h: 6 });
      if (K.boxPush && c.weekday === 3) out.push({ ic: "🗄️", t: L("이삿짐 창고 15~19시", "Moving warehouse 15:00-19:00"), h: 15 });
      if (K.bazaarChange && c.weekday === 5) out.push({ ic: "🪙", t: L("나눔 바자회 11~14시", "Charity bazaar 11:00-14:00"), h: 11 });
      if (K.slideToy && c.weekday === 6) out.push({ ic: "🪀", t: L("장난감 수리점 퍼즐 14~18시", "Toy shop puzzles 14:00-18:00"), h: 14 });
      if (K.pourLab && c.weekday === 4) out.push({ ic: "🧴", t: L("화학과 용액 준비 10~13시", "Chemistry prep 10:00-13:00"), h: 10 });
      if (K.lightsOut && c.weekday === 0) out.push({ ic: "🟡", t: L("과학관 체험 부스 13~17시", "Science booth 13:00-17:00"), h: 13 });
      if (K.dotsBox && (c.weekday === 2 || c.weekday === 3)) out.push({ ic: "🔳", t: L("휴게실 땅따먹기 21시~", "Lounge dots and boxes from 21:00"), h: 21 });
      if (K.washRun && c.weekday === 0) out.push({ ic: "🫧", t: L("빨래방 대행 9~13시", "Laundromat run 9:00-13:00"), h: 9 });
      if (K.rampMap && c.weekday === 6) out.push({ ic: "♿", t: L("무장애 길 지도 13~17시", "Barrier-free map 13:00-17:00"), h: 13 });
      if (K.shelfSort && c.weekday === 0) out.push({ ic: "📗", t: L("도서관 서가 정리 10~14시", "Library shelving 10:00-14:00"), h: 10 });
      if (K.oldSafe && c.weekday === 6) out.push({ ic: "🔒", t: L("철물점 옛 금고 10~14시", "The old safe 10:00-14:00"), h: 10 });
      if (K.sangaji && c.weekday === 4) out.push({ ic: "🀄", t: L("경로당 산가지 14~17시", "Sangaji 14:00-17:00"), h: 14 });
      if (K.centerSlots && c.weekday === 1) out.push({ ic: "🏢", t: L("주민센터 동아리 요일 14~17시", "Community center clubs 14:00-17:00"), h: 14 });
      if (K.boxNet && c.weekday === 4) out.push({ ic: "✂️", t: L("상자 전개도 검수 14~18시", "Box net check 14:00-18:00"), h: 14 });
      if (K.kidShuttle && c.weekday === 3) out.push({ ic: "🚸", t: L("학원 차 동승 14~18시", "Academy van escort 14:00-18:00"), h: 14 });
      if (K.banquetOrder && c.weekday === 5) out.push({ ic: "🗒️", t: L("연회장 큐시트 16~20시", "Banquet cue sheet 16:00-20:00"), h: 16 });
      if (K.wifiPlan && c.weekday === 2) out.push({ ic: "📶", t: L("와이파이 자리 잡기 13~17시", "Wi-Fi planning 13:00-17:00"), h: 13 });
      if (K.truckLoad && c.weekday === 5) out.push({ ic: "🚚", t: L("택배 상차 20시부터", "Parcel loading from 20:00"), h: 20 });
      if (K.hangShow && c.weekday === 1) out.push({ ic: "🪝", t: L("미술관 그림 걸기 10~16시", "Gallery hanging 10:00-16:00"), h: 10 });
      if (K.pcrPrimer && c.weekday === 4) out.push({ ic: "🧫", t: L("PCR 프라이머 고르기 9~12시", "PCR primer picking 9:00-12:00"), h: 9 });
      if (K.foodBank && c.weekday === 3) out.push({ ic: "🥫", t: L("노은 푸드뱅크 봉사 10~13시", "Noeun food bank 10:00-13:00"), h: 10 });
      if (K.logicGate && c.weekday === 1) out.push({ ic: "🔀", t: L("논리 회로 실습 15~18시", "Logic circuit lab 15:00-18:00"), h: 15 });
      if (K.robotArm && c.weekday === 5) out.push({ ic: "🦾", t: L("로봇 팔 실습 조교 14~18시", "Robot arm lab 14:00-18:00"), h: 14 });
      if (K.quakeFind && c.weekday === 2) out.push({ ic: "🌋", t: L("관평 지진 관측소 시민 교실 14~17시", "Seismic station class, Gwanpyeong 14:00-17:00"), h: 14 });
      if (K.rankVote && c.weekday === 4) out.push({ ic: "🗂️", t: L("학생회관 순위 투표 개표 18~21시", "Ranked-vote count at the student center 18:00-21:00"), h: 18 });
      if (K.streamBugs && c.weekday === 6) out.push({ ic: "🪲", t: L("대전천 물속 생물 조사 9~12시", "Daejeoncheon stream survey 9:00-12:00"), h: 9 });
      if (K.cipherNight && c.weekday === 3) out.push({ ic: "🏴", t: L("보안 동아리 암호 입문 밤 19~22시", "Security club cipher night 19:00-22:00"), h: 19 });
      if (K.groupSlot && c.weekday === 0) out.push({ ic: "🕐", t: L("단톡방 모임 시간 잡기 19~23시", "Group chat scheduling 19:00-23:00"), h: 19 });
      if (K.thinning && c.weekday === 0) out.push({ ic: "🌲", t: L("보문산 숲 가꾸기 조사 13~17시", "Bomunsan forest survey 13:00-17:00"), h: 13 });
      if (K.counterBal && c.weekday === 5) out.push({ ic: "🧠", t: L("fMRI 실험 순서 짜기 10~13시", "fMRI order design 10:00-13:00"), h: 10 });
      if (K.pvArray && c.weekday === 6) out.push({ ic: "☀️", t: L("N28 옥상 태양광 배선 10~14시", "N28 rooftop solar wiring 10:00-14:00"), h: 10 });
      if (K.centrifuge && c.weekday === 1) out.push({ ic: "🎡", t: L("원심 실험 보조 13~17시", "Centrifuge lab job 13:00-17:00"), h: 13 });
      if (K.abTest && c.weekday === 2) out.push({ ic: "📈", t: L("A/B 실험 읽기 알바 10~13시", "A/B test job 10:00-13:00"), h: 10 });
      if (K.mediate && c.weekday === 4) out.push({ ic: "🕊️", t: L("가양동 이웃 조정 모임 18~21시", "Gayang mediation 18:00-21:00"), h: 18 });
      if (K.orienteer && c.weekday === 0) out.push({ ic: "🎽", t: L("호수공원 러닝 크루 7~10시", "Lake park running crew 7:00-10:00"), h: 7 });
      if (K.lineBalance && c.weekday === 3) out.push({ ic: "🧰", t: L("라인 밸런싱 실습 15~18시", "Line balancing lab 15:00-18:00"), h: 15 });
      if (K.scopeBuild && c.weekday === 5) out.push({ ic: "🪐", t: L("천문 동아리 관측 20~23시", "Astronomy club 20:00-23:00"), h: 20 });
      if (K.marketLunch && c.weekday === 2) out.push({ ic: "🥦", t: L("노은 시장 점심 장보기 9~12시", "Noeun market lunch shopping 9:00-12:00"), h: 9 });
      if (K.chipTest && c.weekday === 4) out.push({ ic: "🔲", t: L("칩 검사 알바 14~18시", "Chip testing job 14:00-18:00"), h: 14 });
      if (K.turtleBug && c.weekday === 6) out.push({ ic: "🐢", t: L("전민동 코딩 교실 10~12시", "Jeonmin coding class 10:00-12:00"), h: 10 });
      if (K.inkNote && c.weekday === 3) out.push({ ic: "🖋️", t: L("냉장고 쪽지 주인 찾기 13~17시", "Fridge note detective 13:00-17:00"), h: 13 });
      if (K.journalClub && c.weekday === 1) out.push({ ic: "🧐", t: L("허점 찾기 모임 18~20시", "Fact-check club 18:00-20:00"), h: 18 });
      if (K.anchovyBox && c.weekday === 5) out.push({ ic: "🦐", t: L("중앙시장 건어물 가게 9~12시", "Market fish shop 9:00-12:00"), h: 9 });
      if (K.maker3d && c.weekday === 6) out.push({ ic: "⚙️", t: L("메이커 스페이스 당번 13~17시", "Makerspace shift 13:00-17:00"), h: 13 });
      if (K.folkGames && c.weekday === 0) out.push({ ic: "🪃", t: L("노은 전통 놀이 마당 13~17시", "Noeun folk games 13:00-17:00"), h: 13 });
      if (K.lunchRush && [1, 4].includes(c.weekday)) out.push({ ic: "🧾", t: L("김밥집 점심 알바 11~14시", "Gimbap lunch shift 11:00-14:00"), h: 11 });
      if (K.malbeot && c.weekday === 3) out.push({ ic: "🫖", t: L("송촌 말벗 봉사 14~17시", "Songchon companion visit 14:00-17:00"), h: 14 });
      if (K.mineral && c.weekday === 4) out.push({ ic: "💎", t: L("광물 감정 10~13시", "Mineral ID 10:00-13:00"), h: 10 });
      if (K.liarGame && c.weekday === 5) out.push({ ic: "🤥", t: L("휴게실 라이어 게임 21시~", "Lounge liar game from 21:00"), h: 21 });
      if (K.spectro && c.weekday === 2) out.push({ ic: "💫", t: L("분광 맞히기 15~18시", "Spectrum ID 15:00-18:00"), h: 15 });
      if (K.florist && [1, 5].includes(c.weekday)) out.push({ ic: "🌹", t: L("가양동 꽃집 알바 15~19시", "Gayang flower shop 15:00-19:00"), h: 15 });
      if (K.janggi && [2, 4, 6].includes(c.weekday)) out.push({ ic: "♟️", t: L("공원 박보 장기 14~17시", "Park janggi puzzles 14:00-17:00"), h: 14 });
      if (K.pipeFix && c.weekday === 0) out.push({ ic: "🪠", t: L("가양동 집수리 봉사 9~13시", "Gayang home repair 9:00-13:00"), h: 9 });
      if (K.flyCross && c.weekday === 5) out.push({ ic: "🧬", t: L("초파리 교배 실험 10~13시", "Fruit fly lab 10:00-13:00"), h: 10 });
      if (K.sikhye && c.weekday === 6) out.push({ ic: "🍶", t: L("송촌 시장 식혜 나누기 10~14시", "Songchon market sikhye 10:00-14:00"), h: 10 });
      if (K.kenken && c.weekday === 1) out.push({ ic: "🧮", t: L("수학 카페 14~17시", "Math cafe 14:00-17:00"), h: 14 });
      if (K.samul && c.weekday === 3) out.push({ ic: "🪘", t: L("사물놀이 교실 19~21시", "Samul nori class 19:00-21:00"), h: 19 });
      if (K.terminalDesk && (c.weekday === 0 || c.weekday === 6)) out.push({ ic: "🚍", t: L("터미널 안내 창구 알바 10~16시", "Terminal info desk 10:00-16:00"), h: 10 });
      if (K.laserMaze && c.weekday === 4) out.push({ ic: "🪞", t: L("레이저 거울 미로 13~16시", "Laser mirror maze 13:00-16:00"), h: 13 });
      if (K.seatPlan && c.weekday === 0) out.push({ ic: "🍽️", t: L("원탁 저녁 열기 17~21시", "Round-table dinner 17:00-21:00"), h: 17 });
      if (K.ledCanopy && (c.weekday === 5 || c.weekday === 6)) out.push({ ic: "🔆", t: L("은행동 LED 천장 거리 일손 18~22시", "Eunhaeng-dong LED canopy gig 18:00-22:00"), h: 18 });
      if (K.geiger && c.weekday === 2) out.push({ ic: "📟", t: L("계수기 실습 10~13시", "Geiger counter lab 10:00-13:00"), h: 10 });
      if (K.waterFilter && c.weekday === 5) out.push({ ic: "🪣", t: L("물 거르기 실습 14~17시", "Water filter lab 14:00-17:00"), h: 14 });
      if (K.pancakeSort && c.weekday === 1) out.push({ ic: "🔃", t: L("팬케이크 정렬의 밤 18~21시", "Pancake sorting night 18:00-21:00"), h: 18 });
      if (K.titration && c.weekday === 3) out.push({ ic: "⚗️", t: L("화학과 열린 실험실 15~18시", "Chemistry open lab 15:00-18:00"), h: 15 });
      if (K.waterRocket && c.weekday === 6) out.push({ ic: "💦", t: L("물로켓 과녁 대회 10~13시", "Water rocket contest 10:00-13:00"), h: 10 });
      if (K.ledBadge && c.weekday === 2) out.push({ ic: "🔋", t: L("정보전자공학동 납땜의 밤 19~22시", "Soldering night, EE building 19:00-22:00"), h: 19 });
      if (K.paperBridge && c.weekday === 4) out.push({ ic: "🌉", t: L("기계공학동 종이 다리 대회 16~19시", "Paper bridge contest, Mech. Eng. 16:00-19:00"), h: 16 });
      if (K.eggDrop && c.month === 4 && c.date === 18) out.push({ ic: "🪂", t: L("과학의 달 달걀 낙하 대회(24일까지) 10~17시", "Science Month egg drop (through the 24th) 10:00-17:00"), h: 10 });
      if (K.tashuFix && c.weekday === 1) out.push({ ic: "🛻", t: L("둔산 타슈 재배치 알바 평일 6~9시", "Dunsan bike rebalancing, weekdays 6:00-9:00"), h: 6 });
      if (K.jegi && c.weekday === 0) out.push({ ic: "🎐", t: L("둔산 공원 제기차기 9~12시", "Dunsan park jegi 9:00-12:00"), h: 9 });
      if (K.volleyScore && c.weekday === 6) out.push({ ic: "🔢", t: L("중구 시민 체육관 배구 기록원 10~16시", "Jung-gu civic gym volleyball scorer 10:00-16:00"), h: 10 });
      if (K.sweetPotato && [0, 6].includes(c.weekday) && [12, 1, 2].includes(c.month)) out.push({ ic: "🍠", t: L("유성 군고구마 노점 17~21시", "Yuseong sweet potato stall 17:00-21:00"), h: 17 });
      if (K.choir && c.weekday === 4) out.push({ ic: "🎵", t: (K.choir.state.n >= 3 || K.choir.state.cur?.concert) ? L("갈마 합창단 정기 공연 19~21시", "Galma choir concert 19:00-21:00") : L("갈마 동네 합창단 19~21시", "Galma neighborhood choir 19:00-21:00"), h: 19 });
      if (K.woodshop && c.weekday === 6) out.push({ ic: "🪚", t: L("도안 목공 공방 13~17시", "Doan woodshop 13:00-17:00"), h: 13 });
      if (K.jokgu && c.weekday === 3) out.push({ ic: "🦶", t: L("학과 족구 16~19시, 체육관(N3)", "Department jokgu 16:00-19:00, gym (N3)"), h: 16 });
      if (K.waterStation && [4, 10].includes(c.month) && c.weekday === 0 && c.date >= 8 && c.date <= 14) out.push({ ic: "🥤", t: L("갑천 마라톤 급수대 8~11시", "Gapcheon marathon water station 8:00-11:00"), h: 8 });
      if (K.magic && c.weekday === 5) out.push({ ic: "🃏", t: L("노은역 광장 카드 마술 19~22시", "Noeun plaza card magic 19:00-22:00"), h: 19 });
      if (K.drone && c.weekday === 0) out.push({ ic: "🚁", t: L("도안 갑천 드론 사진 10~16시", "Doan Gapcheon drone photos 10:00-16:00"), h: 10 });
      if (K.briquette && c.weekday === 6 && [12, 1, 2].includes(c.month)) out.push({ ic: "🧱", t: L("대동 연탄 나눔 9~13시", "Daedong briquette delivery 9:00-13:00"), h: 9 });
      if (K.prompter && c.weekday === 6) out.push({ ic: "🎭", t: L("둔산 동네 극단 프롬프터 18~21시", "Dunsan theater prompter 18:00-21:00"), h: 18 });
      if (K.repairCafe && c.weekday === 0 && c.date >= 8 && c.date <= 14) out.push({ ic: "🛠️", t: L("관평 수리 카페 13~17시", "Gwanpyeong repair café 13:00-17:00"), h: 13 });
      if (K.clothSwap && c.weekday === 6 && c.date <= 7) out.push({ ic: "👕", t: L("은행동 옷 바꿔 입기 장터 13~17시", "Eunhaeng-dong clothing swap 13:00-17:00"), h: 13 });
      if (K.festMC && ((c.month === 5 && c.date === 21) || (c.month === 10 && c.date === 8))) out.push({ ic: "🎤", t: L("축제 장기자랑 사회 19~21시, 대강당", "Festival talent show MC 19:00-21:00, auditorium"), h: 19 });
      if (K.seatSave && [11, 24].includes((K.clock.day + k) % 28) && K.specials?.list?.().some(s => s.met)) out.push({ ic: "🪑", t: L("시험 전날, 친구들 도서관 자리 부탁이 올지도(7~9시)", "Exam eve: friends may ask you to save library seats (7:00-9:00)"), h: 7 });
      if (K.grill && c.weekday === 5 && k > 0 && K.grill.state.n > 0) out.push({ ic: "🥓", t: L("금요일 유성 고깃집 18~22시", "Friday BBQ in Yuseong 18:00-22:00"), h: 18 });
      if (K.campusTour && c.weekday === 3 && k > 0 && K.campusTour.state.n > 0) out.push({ ic: "🚩", t: L("고등학생 캠퍼스 안내 10~12시, 본관", "High school tour 10:00-12:00, Main Bldg"), h: 10 });
      if (K.bikePath && c.weekday === 6 && k > 0 && K.bikePath.state.n > 0) out.push({ ic: "🚲", t: L("토요일 갑천 자전거길 9~18시, 엑스포", "Saturday Gapcheon bike path 9:00-18:00, Expo"), h: 9 });
      if (K.archery && c.weekday === 0 && k > 0 && K.archery.state.n > 0) out.push({ ic: "🏹", t: L("일요일 활터 10~17시, 용전 가양", "Sunday archery 10:00-17:00, Yongjeon-Gayang"), h: 10 });
      if (K.clubRecruit && c.month === 3 && c.date >= 3 && c.date <= 13 && c.weekday >= 1 && c.weekday <= 5 && Object.values(K.clubs?.state?.in || {}).some(m => (m.rank || 0) >= 1)) out.push({ ic: "📣", t: L("동아리 박람회 천막 당번 10~17시", "Club fair tent duty 10:00-17:00"), h: 10 });
      if (K.foodBooth && c.month === 5 && c.date >= 20 && c.date <= 22) out.push({ ic: "🍢", t: L("봄 축제 학과 부스 17~22시", "Spring festival booth 17:00-22:00"), h: 17 });
      if (K.drive && K.license?.state?.road != null && c.weekday === 6 && k > 0 && K.drive.state.week !== Math.floor((d) / 7)) out.push({ ic: "🚙", t: L("주말 드라이브 가능, 나눔카 9~17시 출발", "Weekend drive possible, car share leaves 9:00-17:00"), h: 9 });
      if (K.haircut?.state?.n && c.weekday !== 1 && (d - K.haircut.state.day === 12 || (d - K.haircut.state.day === 13 && c.weekday === 2))) out.push({ ic: "💇", t: L("머리 자를 때, 유성 동네 미용실 10~20시", "Haircut time, Yuseong salon 10:00-20:00"), h: 10 });
      if (K.birding && c.weekday === 0 && c.month >= 3 && c.month <= 11 && k > 0) out.push({ ic: "🐦", t: L("일요일 아침 탐조, 관평천이나 갑천 6~9시", "Sunday morning birdwatching, Gwanpyeongcheon or Gapcheon 6:00-9:00"), h: 6 });
      if (K.officeHours && (c.weekday === 2 || c.weekday === 4) && K.officeHours.state.week !== Math.floor(d / 7)) { const B = K.officeHours.hall(); if (B) out.push({ ic: "🚪", t: L(`교수님 면담 15~17시, ${B.b.n}`, `Office hours 15:00-17:00, ${B.b.en || B.b.n}`), h: 15 }); }
      if (K.kayak && (c.weekday === 0 || c.weekday === 6) && c.month >= 6 && c.month <= 9 && k > 0) out.push({ ic: "🛶", t: L("갑천 카약, 도안 둔치 10~17시", "Gapcheon kayak, Doan riverbank 10:00-17:00"), h: 10 });
      if (K.baekiljang?.isDay?.(c) && K.baekiljang.state.year !== c.year) out.push({ ic: "✍️", t: L("시민 백일장, 둔산 수목원 10~13시", "Citizens' writing contest, Dunsan arboretum 10:00-13:00"), h: 10 });
      if (K.gyeryong?.season && (c.weekday === 0 || c.weekday === 6) && ((c.month === 10 && c.date >= 20) || (c.month === 11 && c.date <= 15))) out.push({ ic: "🍁", t: L("계룡산 단풍 산행, 유성 7~11시 출발", "Gyeryongsan foliage hike, leave Yuseong 7:00-11:00"), h: 7 });
      if (K.snowShovel && k >= 1 && k <= 3 && [8, 11, 14].some(hh => K.weather?.at?.(d, hh) === "snow")) out.push({ ic: "🪏", t: L("눈 예보, 대전역 뒤 비탈 마을 눈 치우기 8~16시", "Snow forecast. Clear the hillside alleys behind Daejeon Station, 8:00-16:00"), h: 8 });
      if (K.cold && k <= 3) { const g = K.cold.grade(d); if (g >= 1) out.push({ ic: K.cold.GRADES[g][0], t: L(`${K.cold.GRADES[g][1][0]} 예보, 핫팩 챙기기`, `${K.cold.GRADES[g][1][1]} forecast. Pack hand warmers`), h: 7 }); }
      if (K.heat && k <= 3) { const g = K.heat.grade(d); if (g >= 1) out.push({ ic: K.heat.GRADES[g][0], t: L(`${K.heat.GRADES[g][1][0]} 예보, 생수 챙기기`, `${K.heat.GRADES[g][1][1]} forecast. Pack water`), h: 11 }); }
      if (K.dust && k <= 3) { const g = K.dust.grade(d); if (g >= 2) out.push({ ic: K.dust.GRADES[g][0], t: L(`미세먼지 ${K.dust.GRADES[g][1][0]} 예보, 마스크 챙기기`, `Fine dust forecast: ${K.dust.GRADES[g][1][1].toLowerCase()}. Pack a mask`), h: 7 }); }
      { const rc = K.routeContest?.state; if (rc && rc.open >= 0 && rc.sent < 0 && rc.open + 14 === d) out.push({ ic: "🗺️", t: L("버스 노선 공모전 마감", "Bus route contest deadline"), h: 0 }); if (rc && rc.sent >= 0 && !rc.prize && rc.sent + 7 === d) out.push({ ic: "🗺️", t: L("노선 공모전 결과 발표", "Route contest results"), h: 0 }); }
      if (K.momGift && c.month === 4 && c.date === 17) out.push({ ic: "🎂", t: L("엄마 생일, 저녁에 전화", "Mom's birthday, call in the evening"), h: 19 });
      if (K.momGift?.state?.stage === "plan" && c.month === 4 && c.date === 15) out.push({ ic: "📮", t: L("엄마 선물 부치는 마지막 날 (우체국)", "Last day to mail Mom's gift (post office)"), h: 9 });
      { const v = K.siblingVisit?.state; if (v?.stage === "told" && v.day === d) out.push({ ic: "🧳", t: L("동생 지우 마중, 대전역 10~17시", "Meet my sibling Jiwoo, Daejeon Station 10:00-17:00"), h: 10 }); }
      { const w = K.wedding?.state; if (w?.mate && !w.done && w.day === d) out.push({ ic: "💐", t: L(`${nm(w.mate)}의 사촌 형 결혼식, 둔산 11~14시`, `${nm(w.mate)}'s cousin's wedding, Dunsan 11:00-14:00`), h: 11 }); }
      { const r = K.friendRace?.state; if (r?.step === "run" && r.day + 3 === d) out.push({ ic: "⚖️", t: L("동아리 회장 투표, 장영신 학생회관 18~21시", "Club president vote, Student Center 18:00-21:00"), h: 18 }); }
      { const x = K.exhibit?.state?.show; if (x && x.day === d) out.push({ ic: "🖼️", t: L("내 사진전 여는 날, 원도심 14~18시", "My photo show opening, downtown 14:00-18:00"), h: 14 }); }
      { const sp = K.stopPetition?.state; if (sp?.step === "wait" && sp.buildDay === d) out.push({ ic: "🪑", t: L("정류장 의자 놓이는 날", "Bus stop bench goes in"), h: 0 }); }
      if (K.newYear && c.month === 1 && c.date <= 3) out.push({ ic: "🌅", t: L("새해 첫 해돋이, 계족산 쪽 5~8시", "First sunrise of the year, Gyejoksan 5:00-8:00"), h: 5 });
      { const F = K.familyShop?.state?.cur; if (F && d >= F.from && d <= F.to) out.push({ ic: "🏪", t: L(`${K.specials?.info?.(F.id)?.name || F.id}네 가게 돕기 10~17시`, `Help at ${K.specials?.info?.(F.id)?.name || F.id}'s family shop 10:00-17:00`), h: 10 }); }
      { const V = K.docent?.state; if (V?.ch === 3 && V.tourDay === d) out.push({ ic: "🖼️", t: L("미술관 도슨트의 날, 둔산 14~17시", "Museum docent day, Dunsan 14:00-17:00"), h: 14 }); }
      { const C = K.lakeConcert?.state; if (C?.ch === 3 && C.showDay === d) out.push({ ic: "🎻", t: L("호숫가 음악회, 도안 18~21시", "Lakeside concert, Doan 18:00-21:00"), h: 18 }); }
      { const R = K.recipeBook?.state; if (R?.ch === 3 && R.shareDay === d) out.push({ ic: "📓", t: L("반찬 나눔 날, 중구 남쪽 11~15시", "Side-dish sharing day, south Jung-gu 11:00-15:00"), h: 11 }); }
      { const T = K.storytime?.state; if (T?.ch === 3 && T.readDay === d) out.push({ ic: "🧸", t: L("작은도서관 그림책 시간, 관평 10~13시", "Little library storytime, Gwanpyeong 10:00-13:00"), h: 10 }); }
      { const O = K.otter?.state; if (O?.ch === 3 && O.camAt + 2 === d) out.push({ ic: "🦦", t: L("갑천 수달 카메라 영상 보는 날, 월평 6~9시", "Otter camera footage day, Wolpyeong 6:00-9:00"), h: 6 }); }
      { const F = K.farm?.state; if (F?.crop && K.farm.CROPS[F.crop] && F.at + K.farm.CROPS[F.crop][3] === d) out.push({ ic: "🥬", t: L("텃밭 수확 날, 중구 남쪽", "Garden harvest day, south Jung-gu"), h: 7 }); }
      if (K.sciFest && c.month === 10 && c.date >= 14 && c.date <= 18) out.push({ ic: "🧪", t: L("대전 과학 축제 10~17시, 엑스포 쪽", "Daejeon Science Festival 10:00-17:00, Expo park"), h: 10 });
      if (K.football && (c.weekday === 0 || c.weekday === 6) && c.month >= 3 && c.month <= 11) out.push({ ic: "⚽", t: L("한밭 유나이티드 홈경기 16~20시, 노은", "Hanbat United home match 16:00-20:00, Noeun"), h: 16 });
      if (K.blood?.busOn?.(d)) out.push({ ic: "🩸", t: L("헌혈 버스 10~17시, 학생회관 #1 앞", "Blood bus 10:00-17:00, Student Union #1"), h: 10 });
      if (K.barefoot && (c.weekday === 0 || c.weekday === 6) && c.month >= 4 && c.month <= 10) out.push({ ic: "🎻", t: L("계족산 숲속 음악회 14~17시, 송촌", "Gyejoksan forest concert 14:00-17:00, Songchon"), h: 14 });
      if (K.zeroFest && c.month === 8 && c.date >= 7 && c.date <= 17) out.push({ ic: "🕛", t: L("대전 0시 축제 18~24시, 대전역, 은행동", "Daejeon Midnight Festival 18:00-24:00, Daejeon Stn, Eunhaeng"), h: 18 });
      // 장
      for (const m of K.markets?.MARKETS || []) if (m.on(c)) out.push({ ic: m.ic, t: `${P(m.n)} ${m.hours[0]}~${m.hours[1]}` + L("시", ":00"), h: m.hours[0] });
      // 주말
      if (K.weekend && (c.weekday === 0 || c.weekday === 6)) out.push({ ic: "🌤️", t: L("아는 사람들이 시내에 나와 있어요", "People you know are out in town"), h: 10 });
      // 약속
      const hc = K.hangouts?.cur?.();
      if (hc && Math.floor(hc.from / 1440) === d) { const mm = hc.from % 1440; out.push({ ic: "🤝", t: L(`${nm(hc.id)}와 약속 ${Math.floor(mm / 60)}:${String(mm % 60).padStart(2, "0")}`, `Plans with ${nm(hc.id)} ${Math.floor(mm / 60)}:${String(mm % 60).padStart(2, "0")}`), h: mm / 60 }); }
      // 주간 활동(campus-baseball 금~일만, sportsday, hometown, mt, langex 시작한 뒤, volunteer 오늘 내일만)
      if (K.baseball && (c.weekday === 0 || c.weekday >= 5)) out.push({ ic: "⚾", t: c.weekday === 0 ? L("야구 경기 14~18시, 대흥 쪽", "Ball game 14:00-18:00 near Daeheung") : L("야구 경기 18~22시, 대흥 쪽", "Ball game 18:00-22:00 near Daeheung"), h: c.weekday === 0 ? 14 : 18 });
      if (K.sportsDay && c.weekday === 6) out.push({ ic: "🏅", t: L("학과 리그 10~17시, 동측 운동장", "Department league 10:00-17:00, East Field"), h: 10 });
      if (K.band?.state?.ids && K.band.state.practices >= 3 && c.weekday === 5) out.push({ ic: "🎤", t: L("밴드 공연 19~22시, N12", "Band gig 19:00-22:00, N12"), h: 19 });
      if (K.running && (c.weekday === 2 || c.weekday === 4)) out.push({ ic: "🏃", t: L("러닝 크루 19~21시, N3", "Running crew 19:00-21:00, N3"), h: 19 });
      if (K.bookshop?.state?.ch === 3 && !K.bookshop.state.done && (K.clock?.day ?? 0) > K.bookshop.state.day) out.push({ ic: "📚", t: L("헌책방 낭독의 밤 19~22시, 은행동", "Bookshop reading night 19:00-22:00, Eunhaeng-dong"), h: 19 });
      { const hd = K.holidays?.today?.(); if (hd) out.push({ ic: { teacher: "💐", chuseok: "🌕", xmas: "🎄" }[hd], t: { teacher: L("스승의 날, 감사 카드", "Teachers' Day card"), chuseok: L("추석, 기숙사 송편", "Chuseok songpyeon at the dorm"), xmas: L("크리스마스 마니또", "Christmas secret santa") }[hd], h: 9 }); }
      { const sk = K.seasonWalk?.now?.(); if (sk) { const w = K.seasonWalk.WALKS[sk]; out.push({ ic: w.ic, t: L(`철 산책: ${w.n[0]} ${w.hours[0]}~${w.hours[1]}시`, `Seasonal walk: ${w.n[1]} ${w.hours[0]}:00-${w.hours[1]}:00`), h: w.hours[0] }); } }
      { const hd = K.homeDinner?.cur; const dd = (K.clock?.day ?? 0) + k; if (hd && dd >= hd.from && dd <= hd.to) out.push({ ic: "🍚", t: L(`친구네 저녁 18~21시, ${K.transit?.nameOf?.(hd.place) || hd.place}`, `Dinner at a friend's 18:00-21:00, ${K.transit?.nameOf?.(hd.place) || hd.place}`), h: 18 }); }
      if (K.terminal?.state?.cur) out.push({ ic: "🧳", t: L("터미널 배웅 17~21시, 용전", "Terminal send-off 17:00-21:00, Yongjeon"), h: 17 });
      if (K.sundayFC && c.weekday === 0) out.push({ ic: "⚽", t: L("관평 조기축구 6~10시", "Gwanpyeong Sunday football 6:00-10:00"), h: 6 });
      { const it = K.intern?.state; if (it && it.stage >= 1 && it.stage <= 3 && c.weekday >= 1 && c.weekday <= 5) out.push({ ic: "🤖", t: [null, L("로봇 회사 면접 10~17시, 관평", "Robotics interview 10:00-17:00, Gwanpyeong"), L("로봇 회사 출근 10~17시, 관평", "Robotics shift 10:00-17:00, Gwanpyeong"), L("로봇 회사 데모데이, 관평", "Robotics demo day, Gwanpyeong")][it.stage], h: 10 }); }
      if (K.brush && (c.weekday === 0 || c.weekday === 6)) out.push({ ic: "🖌️", t: L("송촌 붓글씨 교실 10~16시", "Songchon calligraphy class 10:00-16:00"), h: 10 });
      if (K.kimjang && (c.weekday === 0 || c.weekday === 6) && K.kimjang.state.wk !== Math.floor((K.clock?.day ?? 0) / 7)) out.push({ ic: "🥬", t: L("노은 시장 김장 품앗이 9~16시", "Kimchi help at Noeun market 9:00-16:00"), h: 9 });
      if (K.hackathon && c.weekday === 6 && (K.rpg?.level?.() ?? 1) >= 3) out.push({ ic: "💻", t: L("주말 해커톤 접수 9~13시, N1", "Hackathon sign-up 9:00-13:00, N1"), h: 9 });
      if (K.goldenBell && c.weekday === 4) out.push({ ic: "🔔", t: L("캠퍼스 골든벨 19~22시, E15", "Campus Golden Bell 19:00-22:00, E15"), h: 19 });
      if (K.hometown && c.weekday === 0) out.push({ ic: "🚆", t: L("도윤이가 대전역에 와요 10~21시", "Doyun arrives at Daejeon Station 10:00-21:00"), h: 10 });
      if (K.mt && (c.weekday === 5 || c.weekday === 6) && K.mt.state.sem !== Math.floor(d / 28)) out.push({ ic: "🏕️", t: L("MT 떠날 수 있는 날 15~21시", "MT trip possible 15:00-21:00"), h: 15 });
      { const lx = K.langEx?.state; if (lx && !lx.done && lx.n > 0 && lx.n < 8 && d - lx.day >= 2 && (d - lx.day) % 2 === 0) out.push({ ic: "🌍", t: L("엘리와 언어 교환 17~21시, N11", "Language exchange with Elli 17:00-21:00, N11"), h: 17 }); }
      { const v = k <= 1 && K.volunteer?.siteOn?.(d); if (v) out.push({ ic: v.ic, t: L(`봉사: ${v.n[0]}`, `Volunteer: ${v.n[1]}`), h: 9 }); }
      if (K.flea && c.weekday === 0) out.push({ ic: "🧺", t: L("호수공원 플리마켓 11~17시, 도안", "Lake park flea market 11:00-17:00, Doan"), h: 11 });
      if (K.bakery && c.weekday === 6) out.push({ ic: "🥐", t: L("달빛제과 딸기 시루는 11시 전에, 은행동", "Dalbit Bakery strawberry cake before 11:00, Eunhaeng-dong"), h: 8 });
      if (K.hike && c.weekday === 0) out.push({ ic: "⛰️", t: L("보문산 산행 5~15시 출발(새벽이면 일출), 중구 남쪽", "Bomunsan hike, start 5:00-15:00 (sunrise if early), south Jung-gu"), h: 7 });
      if (K.parents?.state?.cur) { const c = K.parents.state.cur; out.push({ ic: "👪", t: c.phase === "meet" ? L("부모님 마중, 대전역 10~18시", "Meet your parents at Daejeon Station, 10:00 to 18:00") : c.phase === "home" ? L("부모님 배웅, 대전역", "See your parents off at the station") : L(`부모님 나들이 ${c.i}/3 안내 중`, `Guiding your parents, ${c.i}/3`), h: 10 }); }
      if (K.fountainShow && (c.weekday === 5 || c.weekday === 6 || c.weekday === 0)) out.push({ ic: "⛲", t: L("엑스포 음악분수 20시, 21시, 도룡", "Expo music fountain 20:00 and 21:00, Doryong"), h: 20 });
      if (K.karaoke && c.weekday === 5) out.push({ ic: "🎤", t: L("불금 코인 노래방 18시부터, 유성", "Friday-night karaoke from 18:00, Yuseong"), h: 18 });
      { const hw = K.housewarm?.state?.pend; if (hw && hw.day === d) out.push({ ic: "🏠", t: L(`${nm(hw.id)} 집들이 18~22시`, `${nm(hw.id)}'s housewarming 18:00-22:00`), h: 18 }); }
      { const cp = K.cupid?.state?.cur; if (cp && cp.step === 3 && (cp.date === d || cp.date + 1 === d)) out.push({ ic: "💘", t: L(`${nm(cp.a)}, ${nm(cp.b)} 약속 19~22시`, `${nm(cp.a)} and ${nm(cp.b)} meet 19:00-22:00`), h: 19 }); }
      return out.sort((a, b) => a.h - b.h);
    }
    // 창
    const css = document.createElement("style");
    css.textContent = "#planner{width:min(440px,94vw);max-height:86vh;overflow:auto;border:0;border-radius:16px;padding:14px;background:#f7f8fb;color:#1d2330}" +
      "#planner h3{margin:0 0 8px}#planner .d{background:#fff;border-radius:12px;padding:8px 11px;margin:6px 0;box-shadow:0 1px 3px #0002}" +
      "#planner .d b{display:block;font-size:14px;margin-bottom:3px}#planner .d.today{outline:2px solid #4a90d9}#planner .i{font-size:13px;margin:2px 0}#planner .e{font-size:13px;color:#99a}" +
      "#planner button{font:inherit;color:#1d2330!important;padding:6px 12px;border-radius:9px;border:1px solid #bbb;background:#fff;cursor:pointer;margin-top:6px}";
    document.head.append(css);
    const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
    let dlg = null;
    function open() {
      if (!dlg) { dlg = el("dialog"); dlg.id = "planner"; document.body.append(dlg); }
      dlg.textContent = ""; dlg.append(el("h3", null, L("📅 이번 주 일정", "📅 This week")));
      for (let k = 0; k < 7; k++) {
        const c = calAt(k); if (!c) break;
        const box = el("div", "d" + (k === 0 ? " today" : ""));
        box.append(el("b", null, (k === 0 ? L("오늘 ", "Today ") : k === 1 ? L("내일 ", "Tomorrow ") : "") + L(`${c.month}월 ${c.date}일 ${WD[c.weekday][0]}`, `${WD[c.weekday][1]} ${c.month}/${c.date}`)));
        if (K.weather?.at) { const ic = { clear: "☀️", cloudy: "☁️", rain: "🌧️", snow: "🌨️" }, f = [9, 15, 21].map(h => ic[K.weather.at(day() + k, h)] || ""); box.firstChild.append(el("span", "wx", " " + f.join(" "))); }
        const it = items(k);
        if (!it.length) box.append(el("div", "e", L("비어 있어요", "Nothing planned")));
        for (const x of it) box.append(el("div", "i", `${x.ic} ${x.t}`));
        dlg.append(box);
      }
      const c = el("button", null, L("닫기", "Close")); c.onclick = () => dlg.close(); dlg.append(c);
      if (!dlg.open) dlg.showModal();
    }
    // 아침 알림
    let told = -1, acc = 0;
    try { told = +localStorage.getItem("kaist.planner.told") || -1; } catch (_) {}
    K.onFrame(() => {
      const now = performance.now(); if (now - acc < 2000) return; acc = now;
      if (!K.clock || told === day() || K.clock.hour < 7) return;
      told = day(); try { localStorage.setItem("kaist.planner.told", told); } catch (_) {}
      const it = items(0); if (!it.length) return;
      K.toast?.("📅 " + L("오늘: ", "Today: ") + it.slice(0, 3).map(x => `${x.ic} ${x.t}`).join(", "));
    });
    K.planner = { open, day: items, today: () => items(0) };
  });
})();
