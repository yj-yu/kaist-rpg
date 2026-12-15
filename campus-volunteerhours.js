/* campus-volunteerhours.js: 🤲 다른 봉사 놀거리도 봉사 시간으로 친다. 볼일은 K.volunteer.addHours에 맡긴다.
   - 수리 카페 3시간(물건 하나라도 고쳤을 때), 키오스크 교실 2시간, 플로깅 2시간, 그림책 시간 2시간, 마라톤 급수대 3시간. 연탄 나눔은 자기 모듈이 직접 더한다.
   - 더할 때마다 짧은 알림. 졸업 요건(봉사 10시간)과 인증서(10, 30, 60시간)에 같이 반영된다.
   API: KRPG.volunteerHours = {RULES}  끄기 ?volhours=0 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]volhours=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  // [이벤트, 시간, 셈할지, 이름]
  const RULES = [
    ["diceBox", 2, () => true, ["중구 경로당 숫자판 놀이", "Jung-gu senior center number box"]],
    ["botDock", 2, () => true, ["도룡 과학관 로봇 체험", "Doryong museum robot demo"]],
    ["stallPlan", 2, () => true, ["중앙시장 야시장 매대", "Central market night stalls"]],
    ["toyTurn", 2, () => true, ["용전 장난감 도서관", "Yongjeon toy library"]],
    ["petVan", 2, () => true, ["둔산 입양 행사 승합차", "Dunsan adoption fair van"]],
    ["patchQuilt", 2, () => true, ["송촌 조각보 교실", "Songchon patchwork class"]],
    ["spongeCube", 2, () => true, ["갈마 물감 놀이터", "Galma paint playground"]],
    ["horsePath", 2, () => true, ["경로당 마 길 번호표", "Senior center horse path sheet"]],
    ["lanternPost", 2, () => true, ["유성 등불 행렬 길", "Yuseong lantern parade route"]],
    ["fruitStall", 2, () => true, ["노은 시장 과일 좌판", "Noeun market fruit stall"]],
    ["shutterDots", 2, () => true, ["중앙시장 셔터 그림", "Central market shutter art"]],
    ["medalCase", 2, () => true, ["관평 전민 메달 진열장", "Gwanpyeong Jeonmin medal case"]],
    ["blockTray", 2, () => true, ["도안 관저 어린이집 블록", "Doan Gwanjeo daycare blocks"]],
    ["parkDeck", 2, () => true, ["송촌동 공원 평상", "Songchon park platforms"]],
    ["scooterCourse", 2, () => true, ["대흥동 킥보드 교실", "Daeheung scooter class"]],
    ["playMat", 2, () => true, ["갈마동 놀이터 매트", "Galma playground mats"]],
    ["fleaMat", 2, () => true, ["유등천 벼룩시장 자리", "Yudeungcheon flea market"]],
    ["lilyRipple", 2, () => true, ["가양동 연못 수련", "Gayang pond lilies"]],
    ["magnetBox", 2, () => true, ["노은 도서관 자석 교실", "Noeun library magnet class"]],
    ["truckGlow", 2, () => true, ["관평동 푸드트럭 야시장", "Gwanpyeong food truck market"]],
    ["fieldDitch", 2, () => true, ["유성천 주말농장 물길", "Yuseongcheon allotment ditches"]],
    ["bloomPlot", 2, () => true, ["송촌 단지 꽃밭 심기", "Songchon flower beds"]],
    ["stickMath", 2, () => true, ["대흥동 도서관 막대 셈", "Daeheung library stick math"]],
    ["mobileHang", 2, () => true, ["관저 나눔터 아기 모빌", "Gwanjeo baby mobile"]],
    ["puckSlide", 2, () => true, ["관평 빙상장 하키 교실", "Gwanpyeong rink hockey class"]],
    ["waffleBite", 2, () => true, ["노은 나눔터 와플 놀이", "Noeun waffle game"]],
    ["spinShelf", 2, () => true, ["중앙시장 나눔 장터 진열", "Central Market sharing display"]],
    ["mealRun", 2, () => true, ["둔산 탄방 도시락 배달", "Dunsan-Tanbang meal delivery"]],
    ["tteokEnds", 2, () => true, ["송촌 경로당 말벗", "Songchon senior center visit"]],
    ["snowLink", 2, () => true, ["유성 골목 눈길 샛길", "Yuseong snowy alley shortcuts"]],
    ["bookStack", 2, () => true, ["갈마 작은도서관 책 수레", "Galma library book carts"]],
    ["darkExit", 2, () => true, ["원도심 정전 대피 안내", "Downtown blackout evacuation"]],
    ["lightStrand", 2, () => true, ["도안 호수공원 겨울 전구", "Doan Lake Park winter lights"]],
    ["shuntYard", 2, () => true, ["대전조차장 철도 체험의 날", "Daejeon rail yard open day"]],
    ["debateSplit", 2, () => true, ["엑스포 과학공원 청소년 토론 대회", "Expo Science Park youth debate"]],
    ["winterCamp", 2, () => true, ["노은 지역아동센터 겨울 교실", "Noeun kids' center winter classes"]],
    ["fairBooths", 2, () => true, ["중앙시장 연말 나눔 장터", "Central Market year-end charity fair"]],
    ["thermoRoom", 2, () => true, ["가양동 경로당 난방 기록", "Gayang senior center heating log"]],
    ["fireLane", 2, () => true, ["보문산 의용소방대 훈련", "Bomunsan volunteer fire drill"]],
    ["trailSplit", 2, () => true, ["관평천 둘레길 정화", "Gwanpyeong stream trail cleanup"]],
    ["seatLedger", 2, () => true, ["대흥동 소극장 예매 장부", "Daeheung-dong theater ledger"]],
    ["plotSplit", 2, () => true, ["탄방동 주민 텃밭 나누기", "Tanbang community garden plots"]],
    ["cartSplit", 2, () => true, ["유성 장터 장바구니 배달", "Yuseong market basket delivery"]],
    ["ineqGrid", 2, () => true, ["도룡 과학관 어린이 탐구 교실", "Doryong science museum kids' lab"]],
    ["passPlan", 2, () => true, ["노은역 청소년 교통 상담", "Noeun Station youth transit desk"]],
    ["stallMap", 2, () => true, ["유성 장터 천막 지도", "Yuseong market tent map"]],
    ["blockTown", 2, () => true, ["노은 작은도서관 블록 놀이", "Noeun little library block play"]],
    ["gardenHose", 2, () => true, ["관평 전민 마을 텃밭 호스", "Gwanpyeong-Jeonmin garden hoses"]],
    ["pegJump", 2, () => true, ["월평 갈마 경로당 바둑알 놀이", "Wolpyeong-Galma seniors' peg game"]],
    ["sandBag", 2, () => true, ["도안 갑천 물길 모래주머니", "Doan Gapcheon sandbags"]],
    ["careVisit", 2, () => true, ["대덕 송촌 어르신 안부 방문", "Daedeok-Songchon senior check-ins"]],
    ["guardPost", 2, () => true, ["중구 남쪽 안심 귀갓길", "South Jung-gu safe-walk"]],
    ["muralWalk", 2, () => true, ["용전 가양 벽화 골목 지도", "Yongjeon-Gayang mural walk map"]],
    ["choirPhoto", 2, () => true, ["도룡동 어린이 합창단 사진", "Doryong kids' choir photo"]],
    ["stampRoute", 2, () => true, ["관평동 마을 축제 스탬프 투어", "Gwanpyeong festival stamp tour"]],
    ["stepBridge", 2, () => true, ["도안 호수공원 습지 데크", "Doan lake park wetland decks"]],
    ["outingGuide", 2, () => true, ["대전역 경로당 어르신 나들이", "Station senior hall outing"]],
    ["alleyLamp", 2, () => true, ["갈마동 골목 정원등 달기", "Galma alley lamps"]],
    ["peerMatch", 2, () => true, ["중구 청소년 문화의집 멘토링 짝짓기", "Jung-gu youth center mentoring match"]],
    ["ferryCross", 2, () => true, ["대청호 나루 체험장 나룻배", "Daecheong Lake ferry experience"]],
    ["mathKids", 2, () => true, ["관평동 아동센터 수학 놀이", "Gwanpyeong kids' math play"]],
    ["bazaarChange", 2, () => true, ["인터내셔널센터 나눔 바자회", "International Center charity bazaar"]],
    ["lightsOut", 2, () => true, ["도룡동 과학관 체험 부스", "Doryong science museum booth"]],
    ["rampMap", 2, () => true, ["산성동 무장애 길 지도", "Sanseong barrier-free map"]],
    ["shelfSort", 2, () => true, ["노은 도서관 서가 정리", "Noeun library shelving"]],
    ["foodBank", 2, () => true, ["푸드뱅크 꾸러미 나누기", "Food bank packing"]],
    ["streamBugs", 2, () => true, ["대전천 물속 생물 조사", "Daejeoncheon stream survey"]],
    ["thinning", 2, () => true, ["보문산 숲 가꾸기 조사", "Bomunsan forest survey"]],
    ["mediate", 2, () => true, ["이웃 조정 모임", "Neighbor mediation"]],
    ["langBuddy", 1, () => true, ["유학생 생활 도우미", "International student buddy"]],
    ["marketLunch", 2, () => true, ["경로당 점심 장보기", "Senior center lunch shopping"]],
    ["turtleBug", 2, () => true, ["어린이 코딩 교실", "Kids' coding class"]],
    ["malbeot", 2, () => true, ["말벗 봉사", "Companion visit"]],
    ["pipeFix", 3, () => true, ["집수리 봉사", "Home repair volunteering"]],
    ["repairCafe", 3, e => (e?.fixed || 0) >= 1, ["수리 카페", "Repair café"]],
    ["kioskClass", 2, () => true, ["키오스크 교실", "Kiosk class"]],
    ["plog", 2, () => true, ["플로깅", "Plogging"]],
    ["storytimeDone", 2, () => true, ["그림책 시간", "Story time"]],
    ["waterStation", 3, () => true, ["마라톤 급수대", "Marathon water station"]]
  ];
  K.onBuilt(() => {
    for (const [ev, h, ok, n] of RULES) K.on(ev, e => {
      if (!ok(e)) return;
      const r = K.volunteer?.addHours?.(h, ev); if (!r) return;
      setTimeout(() => K.toast?.("🤲 " + L(`${n[0]} 봉사 ${h}시간 (모두 ${r.total}시간)`, `${n[1]}: ${h} volunteer hours (${r.total} total)`)), 2200);
    });
    K.volunteerHours = { RULES };
  });
})();
