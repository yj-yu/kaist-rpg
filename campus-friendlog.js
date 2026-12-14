/* campus-friendlog.js: 📖 우정 연대기(휴대폰 앱). 친구마다 한 장: 처음 가까워진 날, 단계가 오른 날, 함께한 일 횟수(많은 순), 마지막으로 직접 본 날, 그 밖의 인연(고양이, 손편지).
   - 기록은 이 모듈이 켜진 뒤부터 쌓인다(bondPts, bondLevel). 함께한 일 이름은 손편지(campus-handletter.js) MEM과 아래 NAMES에서 찾고, 없으면 "그 밖의 일"로 묶는다.
   이벤트 없음. API: KRPG.friendLog = {open(id), entry(id), state}  저장 "kaist.friendlog.v1"  끄기 ?friendlog=0 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]friendlog=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.friendlog.v1";
  const REMOTE = new Set(["text", "feed", "diary", "textHelp", "missyou"]);
  const NAMES = {
    camping: ["🏕️", ["캠핑", "Camping"]], bowling: ["🎳", ["볼링", "Bowling"]], boknal: ["🍗", ["복날 삼계탕", "Boknal samgyetang"]], karaoke: ["🎤", ["노래방", "Karaoke"]], movie: ["🎬", ["영화", "Movies"]],
    taste: ["🍲", ["맛집", "Eateries"]], hike: ["⛰️", ["산행", "Hiking"]], friendpet: ["🐈", ["고양이", "The cat"]], suneung: ["📣", ["수능 응원", "Exam-day cheer"]], weekendvote: ["🗳️", ["주말 모임", "Weekend plans"]],
    busfriend: ["🚌", ["버스에서 마주침", "Bus run-ins"]], heritage: ["🏛️", ["원도심 산책", "Heritage walk"]], gift: ["🎁", ["선물", "Gifts"]], invite: ["📨", ["놀자는 연락", "Invites"]], pottery: ["🏺", ["공방", "Pottery"]],
    nbbang: ["💸", ["N빵 정산", "Bill split"]], profilepic: ["📸", ["프로필 사진", "Profile pic"]], roomhunt: ["🏠", ["방 보러 가기", "Room hunting"]], dano: ["🪭", ["단옷날", "Dano Day"]], seehome: ["🌙", ["바래다주기", "Saw them home"]], petsit: ["🐾", ["고양이 돌봐 주기", "Cat-sitting"]], ticket: ["🎸", ["티켓팅과 공연", "Tickets and a concert"]], whereami: ["📍", ["나 어디게", "Where am I"]], twentyq: ["❓", ["스무고개", "Twenty questions"]], hotpack: ["🔥", ["핫팩 나눔", "Shared hand warmer"]], gyeryong: ["🍁", ["계룡산 단풍 산행", "Gyeryongsan hike"]], hoops: ["🏀", ["3대3 농구", "3-on-3 basketball"]], kayak: ["🛶", ["2인승 카약", "Tandem kayak"]], snowball: ["❄️", ["눈싸움", "Snowball fight"]], candle: ["🕯️", ["손수 만든 향초", "Handmade candle"]], birding: ["🐦", ["하천 탐조", "Birdwatching"]], mycold: ["🥣", ["감기 병문안 와 줌", "Came by when I was sick"]], drive: ["🚙", ["주말 드라이브", "Weekend drive"]], jacket: ["🧥", ["같은 과잠", "Matching jackets"]], foodbooth: ["🍢", ["축제 부스", "Festival booth"]], stonetower: ["🪨", ["돌탑 쌓기", "Stone tower"]], gapyear: ["🤔", ["휴학 고민 들어 줌", "Heard out about a leave"]], archery: ["🏹", ["활터", "Archery range"]], urpconf: ["🪧", ["학술대회 포스터", "Conference poster"]], seniorgrad: ["💐", ["졸업식 사진", "Graduation photos"]], bikepath: ["🚲", ["갑천 자전거길", "Gapcheon bike path"]], grill: ["🥓", ["고깃집", "BBQ night"]], seatsave: ["🪑", ["도서관 자리", "Saved library seat"]], festmc: ["🎤", ["장기자랑 무대 소개", "Talent show intro"]], clothswap: ["👕", ["옷 바꿔 입기", "Clothing swap"]], repaircafe: ["🛠️", ["수리 카페", "Repair café"]], prompter: ["🎭", ["동네 연극 무대", "Community play"]], briquette: ["🧱", ["연탄 나눔", "Briquette delivery"]], drone: ["🚁", ["드론 바람 보기", "Drone spotting"]], magic: ["🃏", ["마술 바람잡이", "Magic show shill"]], water: ["🥤", ["마라톤 급수대", "Marathon water table"]], jokgu: ["🦶", ["족구 한 팀", "Jokgu teammates"]], woodshop: ["🪚", ["목공 공방", "Woodshop"]], choir: ["🎵", ["동네 합창단", "Neighborhood choir"]], friendpitch: ["📊", ["발표 연습 들어 주기", "Practice talk"]], sweetpotato: ["🍠", ["군고구마 노점", "Sweet potato stall"]], waterfilter: ["🪣", ["물 거르기 실습", "Water filter lab"]], pancakesort: ["🔃", ["팬케이크 정렬의 밤", "Pancake sorting night"]], titration: ["⚗️", ["화학과 열린 실험실", "Chemistry open lab"]], waterrocket: ["💦", ["물로켓 대회", "Water rocket contest"]], ledbadge: ["🔋", ["납땜의 밤", "Soldering night"]], paperbridge: ["🌉", ["종이 다리 대회", "Paper bridge contest"]], eggdrop: ["🪂", ["달걀 낙하 대회", "Egg drop contest"]], jegi: ["🎐", ["공원 제기차기", "Jegi in the park"]], volleyscore: ["🔢", ["배구 기록 돕기", "Volleyball scoring"]], midpoint: ["📌", ["중간에서 만남", "Meeting in the middle"]], snowshovel: ["🪏", ["눈 치우기 봉사", "Snow clearing"]], wakecall: ["📞", ["모닝콜", "Wake-up call"]], peaks: ["🏔️", ["산 도장", "Summit stamps"]], firstclass: ["🚪", ["첫 수업 자리", "First-class seat"]], sugang: ["🖱️", ["같은 수업", "Same class"]], typhoon: ["🌀", ["태풍 밤", "Typhoon night"]], candy: ["🍬", ["사탕 나누는 날", "Candy day"]], sejong: ["🚌", ["세종 당일치기", "Sejong day trip"]], yearparty: ["🥂", ["송년회", "Year-end party"]], jangtae: ["🌲", ["장태산 숲", "Jangtaesan forest"]], skate: ["⛸️", ["빙상장", "Ice rink"]], sled: ["🛷", ["눈썰매", "Sledding"]], hotpot: ["🍲", ["전골 모임", "Hotpot night"]], knit: ["🧣", ["손뜨개 목도리", "Hand-knit scarf"]], popup: ["☕", ["팝업 카페", "Pop-up cafe"]], friendrun: ["🏃", ["달리기 연습", "Running practice"]], citysong: ["🎧", ["도시 노래", "City song"]], endline: ["🎲", ["종점 여행", "End-of-the-line trips"]], outfit: ["👗", ["옷 골라 주기", "Outfit help"]], friendday: ["🎉", ["기념일", "Anniversaries"]], plog: ["🗑️", ["갑천 줍깅", "Plogging"]], xmaseve: ["🎄", ["크리스마스이브", "Christmas Eve"]], bikefix: ["🔧", ["자전거 수리", "Bike repair"]], bath: ["♨️", ["목욕탕 등 밀기", "Bathhouse back scrub"]], badminton: ["🏸", ["둔치 배드민턴 복식", "Riverside doubles"]], wedding: ["💐", ["사촌 형 결혼식 동행", "Cousin's wedding together"]], citytour: ["🚌", ["시티투어 버스", "City Tour bus"]], billiards: ["🎱", ["당구 한 게임", "A game of billiards"]], petition: ["🪑", ["정류장 의자 서명", "Bench petition signature"]], comic: ["📚", ["만화카페", "Comic cafe"]], exhibit: ["🖼️", ["내 사진전 여는 날", "My photo show opening"]], friendrace: ["⚖️", ["동아리 회장 선거", "Club president race"]], picnic: ["🧺", ["도시락 소풍", "Lunchbox picnic"]], skypark: ["🌃", ["하늘공원 야경", "Sky park night view"]], lend: ["🤲", ["빌려주고 돌려받기", "Lending and getting things back"]], summer: ["🍉", ["열대야", "Tropical night"]], matchfriends: ["🔗", ["친구 소개", "Introduced to a friend"]], routeadvice: ["🗺️", ["길 알려 주기", "Directions"]], stationquiz: ["🚇", ["다음 역 맞히기", "Next-station quiz"]], rootpark: ["🌳", ["뿌리공원 비석 찾기", "Ppuri Park stones"]], misread: ["🫶", ["오해 풀기", "Clearing the air"]], podcast: ["🎙️", ["팟캐스트 녹음", "Podcast recording"]], interview: ["📰", ["학보 기사에 고마운 사람으로", "Thanked in the campus paper"]], plant: ["🌱", ["화분 꺾꽂이", "Plant cutting"]], tramwork: ["🍡", ["떡집 소개 글", "Rice cake shop post"]], balance: ["🆚", ["밸런스 게임 같은 편", "Same side in the balance game"]], tea: ["🍵", ["찻집", "Tea house"]], museum: ["🔭", ["과학관", "Science museum"]], djbooth: ["🎙️", ["라디오 신청곡", "Radio request"]], meetplan: ["📆", ["주말 약속", "Weekend meetups"]], gym: ["🏋️", ["운동 친구", "Gym buddy"]], climb: ["🧗", ["클라이밍", "Climbing"]], zoo: ["🦒", ["동물원 나들이", "Zoo day"]], piano: ["🎹", ["역 피아노", "Station piano"]], timecapsule: ["⏳", ["타임캡슐", "Time capsule"]], nightorder: ["🍗", ["기숙사 야식", "Dorm snack"]], umbrellawalk: ["☂️", ["우산 같이 쓰기", "Shared umbrella"]], lostshift: ["🧺", ["분실물 창구", "Lost-and-found counter"]], goosetalk: ["🪿", ["거위말", "Goose-speak"]], returnslip: ["📮", ["책 속 물건", "Left in books"]], talkrun: ["👟", ["이야기 5km", "Talking 5K"]], menuprophecy: ["🔮", ["메뉴 예언", "Menu prophecy"]], sleepplan: ["🌙", ["잠 계획", "Sleep plan"]], hometowndish: ["🍜", ["고향 국수", "Hometown noodles"]], softghost: ["👻", ["안 무서운 괴담", "Soft ghost story"]], swimbreath: ["🏊", ["숨쉬기 수업", "Breathing lesson"]], notimetable: ["🚌", ["배차표 없는 날", "No-timetable day"]], favroute: ["🚩", ["좋아하는 길", "Favorite path"]], catcensus: ["📜", ["고양이 명부", "Cat roster"]], safetywalk: ["🥽", ["안전 점검", "Safety walk"]], paperplane: ["✈️", ["풍동 종이비행기", "Paper plane"]], nightround: ["🔑", ["밤 순찰", "Night round"]], stockday: ["📋", ["창고 재고 조사", "Stock check"]], bughunt: ["🐞", ["버그 사냥", "Bug hunt"]], cuesheet: ["🎭", ["조명 큐 시트", "Cue sheet"]], firstpage: ["✏️", ["스케치북 첫 장", "First page"]], shelfphoto: ["🖼️", ["진열장 사진", "Shelf photo"]], festposter: ["🎪", ["포스터 속 이름", "Poster name"]], tacoffee: ["🎫", ["조교 선배 커피", "TA coffee"]], pivot18: ["💡", ["열여덟 번째 피벗", "Pivot eighteen"]], bigfish: ["🐟", ["갑천 큰 놈", "The big one"]], blend: ["☕", ["내 이름 블렌드", "My blend"]], thirdstep: ["🎸", ["세 번째 계단 첫 무대", "Third Step premiere"]], haramtour: ["🐣", ["안내 연습", "Tour practice"]], filmroll: ["🎞️", ["필름 산책과 인화", "Film walks and prints"]], satpass: ["🛰️", ["위성 패스", "Satellite passes"]], meteor: ["☄️", ["유성우", "Meteor showers"]], bucket: ["🎓", ["졸업 버킷리스트", "Graduation bucket list"]], busphoto: ["📷", ["창밖 사진 보내기", "Window photos"]], countdown: ["🎆", ["새해 카운트다운", "New Year countdown"]], course: ["🧭", ["나들이 코스", "Outing routes"]], bungeo: ["🐟", ["붕어빵 나눠 먹기", "Shared buns"]], abroad: ["✈️", ["교환학생 배웅과 엽서", "Exchange send-off and postcards"]], football: ["⚽", ["축구", "Football"]], cheer: ["💐", ["무대 응원", "Stage cheer"]], photoBooth: ["📷", ["네 컷 사진", "Photo booth"]], diceCafe: ["🎲", ["보드게임", "Board games"]],
    observatory: ["🔭", ["천문대", "Observatory"]], arboretum: ["🌷", ["수목원", "Arboretum"]], kimjang: ["🥬", ["김장", "Kimjang"]], homeDinner: ["🍚", ["집밥", "Home dinner"]], bakery: ["🥐", ["빵집", "Bakery"]],
    seasonWalk: ["🌸", ["철 산책", "Seasonal walks"]], sickVisit: ["🤒", ["병문안", "Sick visits"]], bffTrip: ["🧳", ["하루 여행", "Day trip"]], birthday: ["🎂", ["생일", "Birthdays"]], surpriseParty: ["🎉", ["깜짝 파티", "Surprise party"]],
    handletter: ["✉️", ["손편지", "Letters"]], gathering: ["🍻", ["모임", "Get-togethers"]], hangout: ["🙌", ["같이 놀기", "Hanging out"]], studio: ["🖼️", ["전시회", "Exhibition"]], volunteer: ["🤲", ["봉사", "Volunteering"]]
  };
  let S = { f: {} };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { f: o.f || {} }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const cal = k => { const t = new Date(2026, 2, 2 + k); return L(`${t.getFullYear()}년 ${t.getMonth() + 1}월 ${t.getDate()}일`, `${t.getFullYear()}-${t.getMonth() + 1}-${t.getDate()}`); };
    const F = id => (S.f[id] = S.f[id] || { first: d(), lv: {}, w: {}, seen: null });
    K.on("bondPts", e => { if (!e?.id || !(e.n > 0)) return; const f = F(e.id); if (!REMOTE.has(e.why)) { const w = NAMES[e.why] ? e.why : "etc"; f.w[w] = (f.w[w] || 0) + 1; f.seen = d(); } save(); });
    K.on("bondLevel", e => { if (!e?.id) return; F(e.id).lv[e.lv] = d(); save(); });
    const LV = [["아는 사이", "Acquaintance"], ["친한 사이", "Close friend"], ["단짝", "Best buddy"], ["절친", "Best friend"]];
    function entry(id) {
      const f = S.f[id]; if (!f) return null;
      const acts = Object.entries(f.w).sort((a, b) => b[1] - a[1]);
      return { first: f.first, lv: f.lv, acts, seen: f.seen };
    }
    let dialog = null;
    function open(id) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "friendlog"; document.body.append(dialog); }
      const parts = [el("h2", null, L("📖 우정 연대기", "📖 Friendship log"))];
      if (!id) {
        const ids = Object.keys(S.f).filter(i => K.specials?.state?.met?.[i]).sort((a, b) => (K.bonds?.score?.(b) || 0) - (K.bonds?.score?.(a) || 0));
        if (!ids.length) parts.push(el("p", null, L("친구와 함께한 일이 생기면 여기 쌓여요.", "Your time with friends will be recorded here.")));
        for (const i of ids) { const lv = K.bonds?.level?.(i) || 0; const b = btn(`${emo(i)} ${nm(i)}  ${P(LV[lv] || LV[0])}`, () => open(i)); b.dataset.friend = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b); }
      } else {
        const e = entry(id) || { first: d(), lv: {}, acts: [], seen: null };
        parts.push(el("p", "say", `${emo(id)} ${nm(id)}`));
        parts.push(el("p", "sub", L(`기록 시작: ${cal(e.first)}`, `Since: ${cal(e.first)}`)));
        for (const k of Object.keys(e.lv).sort()) parts.push(el("p", "sub", `🔼 ${cal(+e.lv[k])} ${P(LV[k] || LV[0])}`));
        if (e.seen != null) parts.push(el("p", "sub", L(`마지막으로 같이 한 날: ${d() - e.seen === 0 ? "오늘" : `${d() - e.seen}일 전`}`, `Last time together: ${d() - e.seen === 0 ? "today" : `${d() - e.seen} day(s) ago`}`)));
        const list = el("div"); list.id = "friendlog-acts";
        for (const [w, n] of e.acts.slice(0, 12)) { const nmw = NAMES[w]; list.append(el("p", null, `${nmw ? nmw[0] : "✨"} ${nmw ? P(nmw[1]) : L("그 밖의 일", "Other times")}  ×${n}`)); }
        if (!e.acts.length) list.append(el("p", null, L("아직 함께한 일이 없어요.", "Nothing together yet.")));
        parts.push(list);
        const pet = K.friendPet?.state, pn = pet?.id === id ? K.friendPet?.NAMES?.[pet.name] : null; if (pn) parts.push(el("p", "sub", L(`🐈 같이 고른 고양이: ${pn[0]}`, `🐈 The cat we picked: ${pn[1]}`)));
        const dreams = [[K.popupCafe?.state, "☕", ["하루 팝업 카페", "One-day pop-up cafe"]], [K.friendRun?.state, "🏅", ["10km 도전", "10K challenge"]], [K.citySong?.state, "🎧", ["도시 노래", "City song"]]];
        for (const [st, ic, nmx] of dreams) if (st?.id === id && st.step > 0) parts.push(el("p", "sub", L(`${ic} 같이 이룬 꿈: ${nmx[0]}${st.done ? "" : " (진행 중)"}`, `${ic} A dream we chased: ${nmx[1]}${st.done ? "" : " (in progress)"}`)));
        const hl = K.handLetter?.state; if (hl?.sent?.[id] != null) parts.push(el("p", "sub", L(`✉️ 마지막 손편지: ${cal(hl.sent[id])}`, `✉️ Last letter: ${cal(hl.sent[id])}`)));
      }
      const r = el("div", "row"); if (id) r.append(btn(L("뒤로", "Back"), () => open())); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    K.friendLog = { open, entry, NAMES, get state() { return S; } };
  });
})();
