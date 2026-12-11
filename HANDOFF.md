# HANDOFF: KAIST RPG

KAIST 대전 본원 3D 오픈월드 RPG. 관악 RPG(yj-yu/gwanak-rpg, 서울대)와 같은 방법(OSM + 고도 타일 → campus.json → three.js)으로 2026-11-30에 시작했다. 지금은 뼈대와 초기 작업 단계. 그래픽은 그래픽 담당이 Astra로 맡는다(`docs/GRAPHICS.md`).

## 지금 상태
- 공개 주소: https://yj-yu.github.io/kaist-rpg/ (main push → `.github/workflows/pages.yml` 배포)
- three.js r160 UMD(`three.min.js`), 빌드 도구 없음, 모듈은 `<script>`로 붙는 순수 JS.
- 들어 있는 것: 지형(고도 161x161), 바닥 그림(OSM 면, 길), 건물 675채(캠퍼스 안 171, 번호 97), 나무 InstancedMesh, 걷기/달리기/충돌, 3인칭 카메라, 휴대폰 막대, 건물 카드(E), 경험치와 레벨, 칭호, 탐험 퀘스트 10개, 알쓸신잡, 미니맵, 영어판(`?lang=en`), 품질 단계(`?gfx=low|mid|high`). 그리기 호출 약 12번.

## 파일
| 파일 | 내용 |
| --- | --- |
| `index.html` | 껍데기. 스크립트 순서: three, config, i18n, world, player, rpg, ui, main |
| `world.js` | `KRPG.buildWorld(D)`: 렌더러, 지형, 바닥 캔버스, 건물(벽 메시 1 + 지붕 메시 1), 나무, 빛, 건물 찾기 격자 |
| `player.js` | 캐릭터, 입력(키보드, 마우스, 터치), 충돌, 카메라, 위치 저장 `kaist.pos`, 이벤트 버스 `KRPG.on/emit` |
| `rpg.js` | XP, 레벨 곡선, 칭호, 퀘스트(건물 자료에서 자동 생성), 방문 처리. 저장 `kaist.rpg.v1` |
| `ui.js` | HUD, 퀘스트 칸, 미니맵, 알림, 건물 카드, 도움말 |
| `main.js` | 부팅 순서. 끝나면 `window.__g = KRPG` |
| `i18n.js` | `I18N.L(ko,en)`, `I18N.data(obj)` |
| `content/facts.json` | 학교 이야기와 건물 종류별 장면(ko + en) |
| `lore.js` | 장소에 붙은 로어. 건물 카드에 덧붙이고, 건물이 아닌 자리는 가까이 가면 발견. 로어 수첩(L). 저장 `kaist.lore.v1` |
| `poster-wall.js` | 신학관과 스포츠 컴플렉스 사이 내리막길의 벽과 동아리 포스터(제보받은 동아리 이름 4개와 지어낸 포스터 4개). 그리기 호출 2번, 보행 충돌은 `K.buildingAt` 보행 판정에 덧붙임 |
| `design-chairs.js` | 산업디자인학과동(N25) 앞 나무 의자 여섯 개(지어낸 모양). 그리기 호출 1번, 자리는 남쪽 벽 앞 LOTTE-KAIST 디자인센터 쪽 끝 |
| `n10-forecourt.js` | 교양분관(N10) 남쪽 앞마당(신학관에서 오는 쪽) 소품: 출입문, 벤치, 책상, 가로등, 관목, 벽돌 화단, 자전거 거치대, 그리고 실습동(N9)까지 보도를 덮는 지붕. 그리기 호출 1번 |
| `campus-props-kit.js` | 소품 공용 도구 `window.KaistProps`: 정점색 조각 합치기, 캠퍼스 안 판정, 카메라 주변만 InstancedMesh에 채우는 `near()`, 순백 정점색에만 인스턴스 색을 묻히는 `tintMaterial()`, 보행 충돌 상자 `solid()` |
| `campus-bike-parking.js` | OSM 자전거 주차 면과 점에 거치대와 세워 둔 자전거. 그리기 호출 3번(거치대, 가까운 자전거, 65m 밖 싼 모양), 카메라 주변(휴대폰 110m, 그 밖 190m)만 채움. 충돌 없음 |
| `campus-street-furniture.js` | 보행로 벤치(55m 간격, 휴대폰 85m)와 휴지통, OSM recycling 자리 분리수거함 네 통, OSM smoking_area 표지와 재떨이. 그리기 호출 3번 |
| `campus-bus-shelters.js` | OLEV 셔틀 정류장 표지 옆과 캠퍼스 안 OSM bus_stop에 쉼터(지붕, 유리벽, 의자). 첫 프레임에 셔틀 노선을 읽어 만든다. 그리기 호출 2번 |
| `campus-road-fixtures.js` | 캠퍼스 차도 가 소화전(약 110m 간격, 지어낸 값)과 OSM crossing 양쪽 볼라드. 그리기 호출 2번 |
| `campus-signposts.js` | 보행로 갈림길 방향 안내 기둥 최대 28개, 판마다 가까운 번호 건물과 거리. 글자 캔버스 한 장, 그리기 호출 1번 |
| `campus-cafe-terraces.js` | OSM 카페, 빵집, 편의점 점 앞 파라솔 탁자와 자판기, outdoor_seating 면의 탁자. 그리기 호출 2번 |
| `campus-prop-actions.js` | 소품 E 행동(KRPG.interactors): 자판기 음료(체력 25, 하루 첫 잔 5 XP), 분리수거(자리마다 하루 한 번 8 XP), 안내 기둥 길 안내 지정(`K.wayfinding.pin`), 안내도 게시판에서 큰 지도 열기. 저장 `kaist.propActions.v1`, 이벤트 `propAction` |
| `campus-bench-sit.js` | "잠깐 앉아 쉬기" 때 가장 가까운 벤치, 광장 화단 테, 카페 테라스 의자로 옮겨 실제로 걸터앉힘(`K.avatar.perch={y}`, campus-avatar.js가 다리를 접고 골반 높이를 맞춤). 움직이거나 20초 지나면 일어남 |
| `campus-prop-night.js` | 밤(`K.liveEnvironment.night`)에만 자판기 진열창, 쉼터 등줄과 안내판 뒷불, 바닥 불빛. 빛 안 받는 재질이라 광원 추가 없음, 밤에만 그리기 호출 3번 |
| `campus-entrance-planters.js` | 교내 건물 출입구(K.interiors 입구, 보행로가 벽에서 끝나는 점) 양옆 화분 약 290개. 꽃 색은 게임 달의 계절, 겨울은 관목만. 그리기 호출 1번 |
| `campus-map-boards.js` | campus.json으로 그린 캠퍼스 안내도 게시판 17곳(버스 쉼터 옆, E14, E9, N11, W2 앞), 판마다 현 위치 점. 캔버스 한 장, 그리기 호출 1번 |
| `campus-scooters-parcels.js` | 자전거 주차 점 옆과 출입구 근처 공유 킥보드 62대(지어낸 색, 상표 없음), 기숙사 출입구 옆 택배 상자 더미. 그리기 호출 2번 |
| `campus-festival-dressing.js` | 축제 기간(`K.festival.active()`)에만 축제 자리 둘레 천막 셋, 깃발 줄, 축제별 덧붙임(눈사람, 간식 상자, 수박). 끝나면 치움. 그리기 호출 1번 |
| `campus-flagpoles.js` | 본관(E14) 앞 게양대 셋(가운데 태극기, 양옆 KAIST 깃발). 깃발은 150m 안에서 K.wind 따라 물결. 그리기 호출 2번 |
| `district-street-props.js` | 캠퍼스 밖 동네길 전봇대 약 470개(넷에 하나 변압기)와 전깃줄, OSM 가게 점 앞 A자 입간판 71개. 코리아월드 street-poles, sidewalk-boards 규칙 참고. 그리기 호출 4번, 전봇대만 보행 충돌 |
| `district-alley-props.js` | 동네 골목 생활 소품: 전봇대 발치 쓰레기 봉투 더미(154), 담장 쪽 고무 대야 텃밭(111), 동네길 만나는 곳 볼록거울(145). `K.districtAlleyProps`, 그리기 호출 3번(KaistProps.near) |
| `district-shopfronts.js` | 동네 식당 앞 배달 오토바이(42, 상표 없음), 술집과 식당 앞 플라스틱 탁자(17, 게임 18시~1시만). 입간판 자리 기준. `K.districtShopfronts` |
| `district-guard-fences.js` | 캠퍼스 밖 큰길 횡단보도 양옆 보도의 보행자 방호울타리 2m 판 526장(휴대폰은 줄임). 그리기 호출 1번, 판마다 보행 충돌. `K.guardFences` |
| `campus-lamp-banners.js` | 캠퍼스 찻길 가로등(K.nightLights.sites) 둘에 하나꼴로 세로 배너: 학교 이름, 게임 달력 계절 문구(ko/en). 캔버스 한 장, 그리기 호출 2번. `K.lampBanners` |
| `campus-parking-gates.js` | OSM parking_entrance 15곳 주차 차단기. 플레이어나 차(K.vehicles.fleet)가 10m 안이면 막대가 올라간다. 그리기 호출 2번, 기둥만 보행 충돌. `K.parkingGates` |
| `campus-monuments.js` | OSM 점 기념물과 작은 시설: 장영실상, 석림의 종(모양은 지어낸 것, E로 안내문 +5 XP), 게임 시계를 따르는 기둥 시계, 택시 승강장 표지, 자전거 정비대. `K.monuments` |
| `campus-wheel-stops.js` | 주차 칸(content/ground/parking-rows.json) 막힌 선 0.8m 앞 차바퀴 멈춤턱 3117쌍. 그리기 호출 1번(KaistProps.near), 충돌 없음 |
| `campus-kiosks.js` | 건물 밖 OSM atm, toilets 점에 ATM 부스(상표 없음), 공원 화장실(남녀 표지). 그리기 호출 3번, 보행 충돌. `K.kiosks` |
| `campus-safety-poles.js` | 보행로 약 170m마다 방범 CCTV 기둥과 안심 비상벨 138개, 밤에 파란 표시등 깜빡임. 그리기 호출 낮 1번, 밤 2번. `K.safetyPoles` |
| `campus-bench-poems.js` | 명소 8곳 벤치에서 E로 시 세 줄 고르기(관악 bench-poem 생각을 새로 씀). 자리마다 처음 +20 XP. 시첩 localStorage kaist.benchPoems.v1, `K.benchPoems` |
| `campus-garden-flowers.js` | OSM garden 면에 계절 꽃 무더기 약 2200개(색 띠 화단, 겨울은 회양목). 관악 flowerbeds 생각. 그리기 호출 1번. `K.gardenFlowers` |
| `campus-fireflies.js` | 여름밤(게임 6~8월, 20시~2시) 가까운 연못가 반딧불이 Points 하나(5, 9월엔 몇 마리). 관악 night-gimmicks 생각. 시험 `?fireflies=on`, `K.fireflies` |
| `campus-stair-rails.js` | OSM steps 53곳 양쪽 스테인리스 난간(계단 디딤판은 campus-roads.js 그대로). 160m 칸 나눠 그리기, 충돌 없음. `K.stairRails` |
| `campus-leaf-litter.js` | 나무(K.trees.points) 밑 낙엽과 꽃잎: 게임 4월 벚꽃잎, 10~11월 은행잎과 단풍, 그 밖엔 안 그림. 그리기 호출 1번. `K.leafLitter` |
| `campus-notice-boards.js` | 학생회관, 식당, 학술문화관 등 9개 건물 출입구 옆 야외 게시판(지어낸 포스터 8장, ko/en 캔버스). E로 읽기, 하루 첫 번 +3 XP. `K.noticeBoards` |
| `campus-outdoor-gym.js` | 공원, 마당 면 보행로 옆 야외 운동 기구 줄(허리 돌리기, 하늘 걷기, 철봉, 어깨 바퀴) 54개. E로 운동 체력 +6, 하루 첫 번 +4 XP. 칸 나눠 그리기. `K.outdoorGym` |
| `campus-picnic-lawn.js` | 게임 4월 중앙도서관 앞 잔디밭(딸기파티 자리)에 돗자리 24장과 딸기 상자. 4월 밖엔 숨김, 시험 `?picnic=on`. `K.picnicLawn` |
| `campus-welcome-banners.js` | 게임 3월 1~14일 정문, 대강당, 학생식당, 학생회관 근처 보행로를 가로지르는 입학 환영 현수막(ko/en 캔버스). 시험 `?welcome=on`. `K.welcomeBanners` |
| `campus-plaza-planters.js` | 넓은 보행 광장 가운데 화단 의자 36개(돌 화단, 나무 걸터앉기, 작은 나무). 화단 몸통 충돌, 네 변에서 E로 쉬기(`K.plazaPlanters.seats`) |
| `campus-court-fences.js` | 캠퍼스 테니스장, 농구장, 풋살장 16곳 둘레 철망 울타리(가장 긴 변 가운데 출입구). 칸 나눠 그리기 2벌, 충돌 없음. `K.courtFences` |
| `campus-lawn-signs.js` | 교내 보행로 옆 큰 잔디밭 가장자리 "잔디 보호" 팻말 103개(약 45m 간격, 길을 바라봄). E로 팻말마다 다른 짧은 문구. 그리기 호출 2번, 충돌 없음. `K.lawnSigns` |
| `campus-bike-share.js` | OSM 공공자전거 대여소(교내는 다솜관 앞 1곳)에 거치대 8칸, 결제 기둥, 자전거. 남은 대수는 게임 시각을 따름(아침에 줄고 밤에 참). 주차 칸(parking-rows.json)과 주차장, 운동장은 피함. E로 남은 대수. `K.bikeShare` |
| `campus-olev-lane.js` | OSM 교내 무선 충전소 옆 찻길에 OLEV 무선 충전 구간(파란 띠, 번개 무늬), 길가 전력 함과 안내 기둥. 차가 띠 위를 지나면 띠가 밝아짐. E 설명, 처음 +10XP. 그리기 호출 2번. `K.olevLane` |
| `campus-delivery-pickup.js` | 기숙사 출입구(K.entrancePlanters.doorList, k=dorm) 옆 배달 음식 받는 선반 19곳. 18~1시 봉투, 20~24시 더 많이, 19~23시 배달 오토바이(절반). E로 짧은 문구. 90m 안에서만 그림. `K.deliveryPickup` |
| `campus-deicing-boxes.js` | 교내 비탈(지형 경사 7% 넘는 길 10m 표본) 길가 노란 제설함 79개(90m 간격). 겨울(게임 12~2월) 넉가래. E 문구. 그리기 호출 3번. `K.deicingBoxes` |
| `campus-foundation-shrubs.js` | 교내 건물 벽 밑 잔디에 줄지은 낮은 덤불 약 6500포기(1.15m 간격, 3포기 넘는 줄만, 출입구 4m 밖). 4~5월엔 일부가 철쭉 꽃색. 그리기 호출 1번(휴대폰 70m). `K.foundationShrubs` |
| `campus-downspouts.js` | 교내 건물 바깥 모서리와 25m 넘는 벽(약 18m마다)에 빗물 홈통 약 1300개, 바닥(y0)에서 옥상(top)까지. 높이 1 관을 세로로 늘린 InstancedMesh 1개(170m, 휴대폰 90m). `K.downspouts` |
| `campus-assembly-points.js` | 4층 넘거나 1500m² 넘는 교내 건물마다 18~45m 안 잔디에 초록 비상 대피 장소 표지 55개(서로 35m 넘게). E 문구. 그리기 호출 2번. `K.assemblyPoints` |
| `campus-cat-stations.js` | 벽 밑 덤불 줄 옆 길고양이 급식소 14곳(120m 넘게 떨어짐), 게임 2시간 칸마다 고양이가 있다 없다(아침, 저녁 75%). 털색 4가지. E 쓰다듬기, 하루 +3XP. 그리기 호출 2번. `K.catStations` |
| `campus-food-trucks.js` | 학생회관(W2)과 식당 건물(k=food) 근처, 찻길 12m 안 빈 땅에 푸드트럭 4대. 게임 평일 11~14시, 17~20시만. E 사 먹기(체력 +20, 10분, 15초 쉼, 하루 +3XP). 충돌 없음(사라지므로). ?foodtruck=on. `K.foodTrucks` |
| `campus-winter-lights.js` | 게임 12~1월 밤(17~1시) E14, W2, N11 둘레 나무 39그루에 나선 전구 점(깜박임). Points 1개, 260m 안만. ?lights=on. `K.winterLights` |
| `campus-graduation.js` | 게임 2월 15~28일, 8월 20~31일 대강당(E15) 출입구 앞 졸업 사진 틀, 꽃다발 좌판 2, 풍선. E 기념사진(철마다 처음 +10XP), 좌판 구경. 그리기 호출 4번(그 철에만). ?graduation=on. `K.graduation` |
| `campus-goose-crossing.js` | 오리연못 테두리 6~40m 안 길가에 노란 마름모 거위 건너는 길 표지 6개(35m 넘게). E 문구. 그리기 호출 2번. K.nature는 env-bridge가 나중에 만들어서 기다렸다가 짓는다. `K.gooseCrossing` |
| `campus-club-fair.js` | 게임 3월 3~13일 평일 10~17시 학생회관(W2) 80m 안 보행로 옆 동아리 박람회 천막 8동(갈래 이름만 쓴 지어낸 동아리, 나무 2.5m 피함). 합친 천막 메시 1 + 현수막 아틀라스 1. E 홍보 한마디, 하루 +3XP. ?clubfair=on. `K.clubFair` |
| `campus-sprinklers.js` | 게임 6~9월 5시반~7시반, 18~19시 큰 교내 잔디(1500m² 넘음) 12곳(휴대폰 6) 스프링클러 머리와 도는 물줄기 Points. 그리기 호출 2번, 120m 안만. ?sprinkler=on. `K.sprinklers` |
| `campus-waste-yards.js` | 교내 식당, 기숙사 26곳 뒤 찻길 쪽 벽(출입구 8m 밖)에 바퀴 달린 큰 쓰레기통 79개(초록, 파랑, 음식물 노랑). 그리기 호출 1번, 충돌 있음. `K.wasteYards` |
| `campus-facade-banners.js` | 강의동, 연구동, 도서관 36곳 출입구 옆 벽(문에서 5.4m 옆, 바닥에서 5m)에 지어낸 학과 소식 가로 현수막(8가지). 아틀라스 합친 메시 1개, 250m 안만. `K.facadeBanners` |
| `campus-gas-cages.js` | 연구동 뒤 찻길 쪽 벽(출입구 8m 밖) 고압가스 용기 철망 칸(색 관례: 산소 초록, 질소 아르곤 회색, CO2 파랑, 수소 주황). E 안내. 그리기 호출 1번, 충돌 있음. `K.gasCages` |
| `campus-sports-gear.js` | OSM pitch 면의 종목(KaistRoadData.forArea)에 맞춘 축구, 풋살 골대, 농구 골대, 테니스, 배드민턴, 배구 네트. 한 코트로 보이는 면만(campus-ground 코트 선과 같은 기준). 메시 1개, 기둥만 보행 충돌 |
| `campus-playgrounds.js` | OSM playground 면 16곳에 미끄럼틀 놀이대, 그네, 시소, 스프링 말(지어낸 구성) 80개. 메시 1개, 기구 바닥만 보행 충돌 |
| `campus-prop-collision.js` | 단단한 소품(벤치, 통, 자판기, 탁자, 소화전, 볼라드, 기둥, 안내도, 쉼터 벽, 택배) 약 1300개를 `KaistProps.solid`로 보행 판정에만 더함. 자전거, 킥보드, 천막, 출입구 화분은 제외(보행자 길과 겹침) |
| `rooftop-kit.js` | 평지붕 옥상 설비(계단실, 물탱크, 실외기, 환기구). 교내와 구역 건물, 1km 칸 메시. 공용 도형 도구 `window.KaistBuildKit`(writer, rng, inPoly, edgeDist, rgb). `?roofkit=0` |
| `facade-kit.js` | 구역 주택, 상가 옆벽 실외기와 가스관. 250m 칸, 380m 밖 숨김, low 단계 끔. `?facadekit=0` |
| `road-covers.js` | 차도 가장자리 빗물받이(30m)와 맨홀(60m). InstancedMesh 2개. `?roadcovers=0` |
| `roof-beacons.js` | 45m 넘는 건물 옥상 항공장애등(밤에만 깜박임). `?beacons=0` |
| `building-plates.js` | 정면 간판(campus-signs)이 없는 교내 번호 건물에 번호, 이름 판. 광선으로 실제 벽 확인, 창 피함. `?plates=0` |
| `construction-sites.js` | OSM 공사 현장 6곳 울타리, 컨테이너, 안내판, 넓은 곳 타워크레인. 울타리는 보행 충돌(물새 산책길 제외). `?sites=0` |
| `bleachers.js` | OSM 관람석 면을 계단 스탠드로. `?bleachers=0` |
| `traffic-lights.js` | OSM 신호 횡단보도, 신호 교차로 66곳 신호등(차량 3구, 보행 신호, 주기), 정지선, 기둥 보행 충돌. `?signals=0` |
| `road-name-signs.js` | 이름 있는 찻길 교차점 파란 도로명판 153개(같은 이름 150m에 하나), 기둥 보행 충돌. `?roadsigns=0` |
| `crossing-signs.js` | 신호 없는 표시 횡단보도 양쪽에 횡단보도 표지 370개(다가오는 차 쪽, 신호등과 4m 띄움), 기둥 보행 충돌. `?crosssigns=0` |
| `apartment-names.js` | 이름 있는 아파트 단지(한빛 제외, 한빛은 district-buildings 끝벽 글씨) 25m 넘는 동 꼭대기 벽에 단지 이름, OSM 이름에 있으면 동 번호. 그리기 1번. `?aptnames=0` |
| `school-zones.js` | 초등학교, 유치원 둘레 200m 어린이 보호구역: 들어가는 차로에 붉은 칠과 "어린이 보호구역" 글씨, 길가 30 표지. 그리기 2번. `?schoolzones=0` |
| `campus-slow-gates.js` | 차도가 캠퍼스 경계 안으로 들어가는 6곳: 들어가는 차로에 "천천히" 글씨, 길가 서행 표지. 그리기 2번. `?slowgates=0` |
| `campus-parking-signs.js` | 교내 주차장(300m² 넘는 곳) 72곳 차 드나드는 쪽에 파란 "P 주차장" 표지 기둥. 그리기 2번. 물새 산책길 근처는 충돌 뺌. `?parksigns=0` |
| `campus-place-title.js` | 미니맵 제목을 지금 있는 곳으로: 교내 번호 건물 30m 안이면 "E14 본관", 이름 있는 운동장, 연못, 공원, 캠퍼스, 어은동, 궁동, 대전 순. `?placetitle=0` |
| `daejeon-metro.js` | 대전 도시철도 1호선 실제 시각표(`content/daejeon/metro.json`, `tools/build_daejeon_metro.py`): 역 110 m 안에서 다음 열차 안내판, 승차 시간은 대기 + 시각표 운행 시간(`K.metroTimes.trip`), 시간대 승하차 `crowd(i)`. `?metro=0` |
| `daejeon-place-signs.js` | 관광명소, 문화재 갈색 안내판과 아파트 단지 표지석(`content/daejeon/placesigns.json`, `tools/build_daejeon_place_signs.py`, 대장 동 수, 세대수, 연도). 다가가면 설명. `?placesigns=0` |
| `daejeon-corridors.js` | 대전 간선도로 40개 노선 단면(`content/daejeon/corridors.json`, 네이버 거리뷰로 확인)과 타일 도로 매칭(`corridor-roads.json`, `tools/build_daejeon_corridors.py`, OSM). `window.KaistDaejeonCorridors.forRoad(id)`를 공용 단면이 읽는다. 중앙분리대 시설물(가드레일, 울타리, 탄성봉, 공사 방호벽)을 그리고, 공용 가로수/가로등 모듈이 없으면 가로수와 가로등도. `?corridors=0` |
| `content/lore.json` | 로어 자료. `true`(출처 있는 사실)와 `tale`(지어낸 이야기), 건물 번호 `d` 또는 좌표 `c`에 붙인다. 출처 정리는 `docs/CONTENT.md` |
| `campus.json` | 지도 자료(tools/build_campus.py 생성물, 손으로 고치지 않음) |
| `tools/site.json` | 학교 설정: 원점, 범위(bbox), 캠퍼스 경계 OSM id |
| `tools/fetch_osm.py` | OSM API /map 타일 + Terrarium z15 고도 타일 받기 → data/raw(깃에 안 올림) |
| `tools/build_campus.py` | campus.json 만들기(건물 이름에서 "(E3)" 번호 분리, 종류 정규식, 고도 튀는 값 보정) |
| `tests/run.js`, `tests/boot.js` | Playwright 스모크(데스크톱, 휴대폰 영어판) |

## 멀티플레이

Node 서버는 게임 파일과 `/ws`를 같은 주소에서 제공합니다. GitHub Pages에서 별도 서버를 기본값으로 연결하려면 저장소의 Actions 변수 `KAIST_SERVER`에 공개 WSS 주소를 지정하고 Pages를 배포합니다. [서버 실행과 검증](server/README.md)

`net.js`는 원격 플레이어, 방 접속과 재접속, 주먹 타격과 체력을 처리합니다. `campus-session.js`는 보행자, 주변 차량, 오리의 상태를 방에 전달합니다. 방을 맡은 브라우저가 주변 AI를 진행하고 운전 중인 차량은 운전자가 조작합니다. 경험치, 퀘스트, 수배와 알바 진행은 각 플레이어의 게임에서 관리합니다.

### 누르면 바로 들어가기 (2026-12-03)
- 공개 서버: `config.js`의 `KAIST_SERVER`를 모든 캠퍼스 RPG가 같이 쓰는 월드 서버 univ-world(저장소 yj-yu/univ-rpg-template의 `server/`, Cloudflare 자동 배포)로 둔다. 여러 학교가 쓰므로 `net.js`가 방 코드 앞에 `kaist-`를 붙인다. 이 서버는 현관 문 표본(`door`)을 넘기지 않아 문은 각자 화면에서 다시 그린다(net.js 옛 서버 대비 코드).
- `campus-play.js`(템플릿과 같은 파일): 불러오기가 끝나면 "👥 함께하기 / 🚶 혼자 하기". 함께하기는 광장(plaza) 방에 바로. 세션마다 한 번, 고른 것은 `univ.online`에 기억. webdriver, ?room, ?server=off, ?play=off면 안 묻고 시험은 ?play=ask.
- `multiplayer-menu.js`(템플릿과 같은 파일, UNIV_SERVER→KAIST_SERVER): 광장 들어가기, 친구끼리 새 방(f-xxxxx, 초대 링크 복사), 접은 방 코드. 🌐(#hx-online)에 방과 사람 수. 시험 `node tests/playtest.js`(server에서 `npm ci` 먼저).

### 공용 소셜 모듈 (2026-12-04)
- 템플릿의 `campus-travel.js`(🧭 캠퍼스 여행, 여권), `campus-chat.js`(💬 모든 캠퍼스 채팅, ❤️, 숨기기, 신고), `campus-social.js`(🙌 감정표현, 여기로 모여, 찾아가기, 하이파이브, 손님 맞이, 다 같이 인사), `campus-friends.js`(친구 코드, 쪽지)를 **그대로 복사**해 쓴다. 고칠 때는 템플릿에서 고치고 이 저장소로 다시 복사한다.
- `kaist-campus-link.js`가 그 모듈들이 기대하는 `window.SCHOOL`(id kaist), `window.UNIV_SERVER`(=KAIST_SERVER), `K.addButton`, `K.audio.blip`만 채운다. KAIST에는 꾸미기(`K.style`), 사진첩(`K.photo`)이 없어 소품 보이기와 단체 사진은 저절로 꺼진다.
- `net.js`에 `social`, `look` 보내기와 `netSocial` 받기를 더했다(템플릿 net.js와 같은 줄).
- `campus-notes.js`(📝 캠퍼스 쪽지), `campus-tag.js`(🏃 술래잡기), `campus-dash.js`(🚩 깃발 경주)도 템플릿 그대로. 시험 `node tests/notestest.js`, `node tests/tagtest.js`, `node tests/dashtest.js`. 미니맵 표시는 ui.js drawMini의 `K.miniHooks` 고리(템플릿과 같은 한 줄).
- 시험: `node tests/socialtest.js`. KAIST `server/`는 옛 방 서버라 채팅이 없어서, 옆 폴더 `../univ-rpg-template/server/index.js`를 `STATIC_ROOT`로 이 폴더를 서빙하게 띄운다(`UNIV_SERVER_JS`로 바꿀 수 있음).

### 퀘스트, NPC 묶음 (2026-12-11)
관악 모듈을 KRPG API로 다시 만든 것. 모두 새 파일, 저장은 각자 localStorage, `?이름=0`으로 끈다. 시험은 `tests/<이름>.js`.
- `KRPG.interactors`(ui.js): `{prompt(), interact(), priority}`를 넣으면 E 안내와 상호작용에 붙는다. priority 큰 것 먼저(특수 인물 2, 길 묻기 1.5, 보행자 1, 시트콤 0.5, 기본 0, 괴담 -1). 오늘의 KAIST 시험은 `?dailyTasks=id,id,id`로 과제를 고정한다(묶음이 늘면 날짜별 뽑기가 바뀜).
- `campus-daily.js` 오늘의 챌린지, `campus-specials.js` + `content/special-npcs.json` 특수 인물 25명(시간대 출몰, 친밀도, 부탁 종류 visit/quiz/fish/legend/photo/lost/askway/busk/lecture, 주간 작은 부탁, 엽서 `K.specials.gift`), `campus-cluehunt.js` 주간 보물찾기, `campus-festival.js` 실제 날짜 축제 달력, `campus-chatter.js` 보행자 말 걸기(combat.js `person.chat` 멈춤), `campus-role.js` 역할 고르기와 역할별 이야기, `campus-stargaze.js` 노천극장 별보기, `campus-minimarks.js` 미니맵 표시, `campus-firststeps.js` 첫걸음 안내, `campus-news.js` 오늘의 소식, `campus-fishing.js` 연못 낚시(E, 도감), `campus-legends.js` + `content/legends.json` 캠퍼스 괴담 24개(건물 둘레 40m, 시각 조건), `campus-photocontest.js` 주간 사진 공모전(카메라 화면 채점), `campus-bingo.js` 주간 빙고(놀거리 이벤트 3x3), `campus-lostfound.js` 하루 분실물 셋(줍고 주인 건물에 돌려주기), `campus-journal.js` 나의 KAIST 기록(진행 모아 보기), `campus-askway.js` 길 묻는 보행자(8방위 맞히기), `campus-quirks.js` 딴짓 도감(숨은 행동 기록 18가지), `campus-mystery.js` 이번 주 캠퍼스 사건(특수 인물 대화로 단서 셋, `K.specials.info`), `campus-radio.js` 캠퍼스 라디오(시간대 자막, 사연), `campus-sitcom.js` 길에서 마주치는 시트콤 20편, `campus-semester.js` 학기 도장판(게임 28일, 이벤트 점수, 칭호), `campus-lectures.js` + `content/lectures.json` 강의 듣기(과목 건물 카드 단추, 지연 로드), `campus-busker.js` 명당 버스킹(박자 놀이, 보행자 관객), `campus-worldev.js` 월드 이벤트(실제 시각 :10 :40), `campus-titles.js` 칭호 도감(`K.rpg.titleOf`를 감싸 HUD에 단다), `campus-chosung.js` 건물 초성 퀴즈, `campus-rally.js` 스탬프 랠리 코스 다섯(visit 이벤트로 도장, 시간 기록), `campus-gigs.js` 캠퍼스 알바 넷(배식, 서가 정리, 과외, 배달; 번 돈은 기록, 보상 XP, 이벤트 gig), `campus-labgames.js` 연구실 놀이 다섯(연구동 카드, 도장 3 석사 5 박사, 이벤트 labGame), `campus-wallet.js` 지갑(`K.wallet`, 용돈 3만 원 + 알바 - 쓴 돈), `campus-transit.js` 시내버스(캠퍼스 정류장에서 destinations.json 동네 12곳으로, `K.daejeon.prepare` 뒤 내려 줌, 30분 무료 환승, 이벤트 busRide, 시험은 ?busfast), `campus-subway.js` 🚇 도시철도 1호선(역 있는 동네 여섯 사이, `K.transitHooks`로 버스 창에 칸, `K.transit.ride(id, {mode:"subway"})`), `campus-busarrive.js` 탈 때 시내버스가 정류장에 들어오고 내린 뒤 떠남(OLEV 모형을 초록으로 칠해 재사용), `campus-outings.js` + `content/outings.json` 나들이 이야기 16개(특수 인물 부탁으로 버스 타고 동네 다녀오기, 걸음 go/home/talk/visit, 이벤트 outingDone, bond), `campus-bonds.js` + `content/bonds.json` 인맥(우정 점수 = 특수 인물 aff x4 + 선물, 나들이, 장면; 인물끼리 관계 30줄, 소개, 셋이 함께 장면, 라이벌 편들기; 이벤트 bondLevel), `campus-bag.js` 가방과 가게(먹을 것 회복과 XP 버프, 장비 칸 셋 `K.bag.bonus(xp|gig|bond|fare)`, 식당 카드 매점, 동네 기념품 12종; K.rpg.addXP를 감싼다), `campus-regulars.js` 단골 얼굴과 📱 동기 단톡방(보행자 번호별 지어낸 인물, pedTalk idx로 친숙도, chatter가 `K.regulars.line(idx)`를 먼저 물음, 밥 약속), `campus-mainstory.js` + `content/mainstory.json` 🌟 메인 이야기 "학기를 건너온 편지"(레벨로 여는 여섯 장, 캠퍼스와 시내, 걸음 talk/visit/go/home/ev, 이벤트 storyChapter), `campus-board.js` 📋 의뢰 게시판(날마다 의뢰 넷, 배달, 심부름, 사진, 마중; 이벤트 boardDone), `campus-skills.js` 능력치 넷(이벤트로 자람)과 스킬 12개(레벨업 포인트, `K.skills.bonus`를 `K.bag.bonus`가 더함), `campus-busscenes.js` 🚌 버스에서 생긴 일 12장면(버스에서 내릴 때 10번에 4번, 능력치 🎲 판정 선택지, ?busfast면 안 뜸, ?busscene=1 늘 뜸), `campus-trips.js` 🧳 수단별 이동 거리와 🎟️ 교통 패스(버스, 지하철, 택시, 자전거, 운전, OLEV 셔틀 중 다섯), `campus-search.js` 🔎 장소 검색(/ 또는 Ctrl+K, 건물, 가게, 정류장, 동네, 전망, 만난 인물; 한글 초성; 먼 곳은 🚕), `campus-markets.js` 🧺 유성 장날(4, 9일 8~18시)과 🏮 원도심 야시장(게임 속 금토 18~23시), 천막, 흥정(매력 단계), 가방에 넣음(`K.bag.add`), `campus-tours.js` 🎫 시티 투어 코스 다섯과 🍲 맛 지도(동네마다 지어낸 메뉴 하나, 하차 지점 150m 안 E; 투어 정류장은 동네 id나 view:전망 id), `campus-views.js` 🏔️ 전망 명소 도장(대전 산과 전망대 8곳 + 캠퍼스 꼭대기, 산은 둘레 지형 최고점을 정상으로, 정상에서 카메라를 270도 돌리면 도장; 택시 목적지에도 들어감), `campus-taxi.js` 🚕 택시(승강장 E나 📱 앱, 캠퍼스 건물과 동네 12곳, 예시 요금; 운전 중엔 콜 받아 손님 태우는 알바, 이벤트 taxiRide/taxiJob, 동네 도착 땐 busRide mode taxi도 냄), `campus-phone.js` 📱 휴대폰(I 키, 위젯과 앱 칸, 앱은 기능 API가 있을 때만), `campus-life.js` 🙂 나의 생활(욕구 다섯이 게임 시각으로 줄고 이벤트로 참, 기분이 XP ±10%로 K.rpg.addXP를 감쌈, 기숙사 E로 잠, 자동 일기, HUD #stat 아래 기분 줄; ?life=0 끄기), `campus-bikeride.js` 🚲 공공자전거 빌려 타기(대여소 E, K.speedMul 1.6, 60분 1,000원 뒤 30분 500원, 버스나 차 타면 자동 반납), `campus-shops.js` 🏪 걸어 들어가는 동네 가게(campus.json OSM 점의 편의점, 카페, 빵집, 약국, 식당, 미용실, 빨래방, 복사집, 우체국, ATM 앞에서 E, 게임 시각 영업시간, 가방 품목 넷 추가; koreaworld city-interact 참고), `campus-birthdays.js` 🎂 특수 인물 생일(게임 28일 중 하루, 당일 선물이면 우정 +20 더, 목표판 알림), `campus-rival.js` 😼 라이벌 동기 한결(레벨 2부터 하루 한 번 건물 들를 때 나타남, 달리기와 방향 퀴즈 대결, 5판 3승이면 친구; 이벤트 rivalDuel), `campus-townfolk.js` + `content/townfolk.json` 🏘️ 대전 동네 이웃 열둘(하차 지점 길가에 한 명씩, 첫 만남에 캠퍼스 부탁, 해결하고 돌아가면 마음과 XP, 하루 수다; 가까운 한 명만 모형을 만든다), `campus-hangouts.js` 📅 약속 잡기(단짝 특수 인물과 30분 뒤 동네에서 만나기, 버스로 도착하면 우정 +15, 늦으면 -5, `K.bonds.likes`로 장소 고름), `campus-pwa.js` + `sw.js` 홈 화면 앱(네트워크 먼저).
- 🎯 목표판(gwanak-ui-adapter.js)은 `K.goalHooks`에 `() => ({ic,t,m,x,z}) 또는 null`을 넣으면 줄을 더한다. 다시 그리기는 `K.refreshGoals()`. 예: `campus-goals.js`.
- 길 안내는 `K.gwanakUI.guideToStop({x,z,name,en})`.
- 실내 여부는 `K.inside`(campus-inside.js, 읽기 전용). 놀거리 이벤트: fishCatch, fishMiss, legend, photoContest, lostReturn, askWay, quirk, festivalPlay, stargaze, pedTalk, specialTalk, specialQuest, roleStory, cluehunt, mysteryClue, mysterySolved, sitcomEnd, radioRead, lecture, semesterTier, busk, worldEvent, chosung, chosungRight, titleGet. 새 활동은 이벤트를 내고 `campus-semester.js` KINDS에 한 줄 더하면 도장판 점수가 된다. 빙고와 오늘의 KAIST 과제는 이 이벤트로 센다(`ok(e)`로 거름).

## campus.json 스키마 (관악 RPG와 같음)
`origin [lon,lat]`, `bounds [x0,z0,x1,z1]`, `hm {n, v}`(북서에서 동쪽으로, 줄은 남쪽으로), `b` 건물 `{n,en,d,fl,h,hs,p,c,k,in,mat,col,rcol,osm}`, `r` 길 `{t,n,p,tu}`, `a` 면 `{t,n,p}`, `poi {t,n,en,c}`, `campus` 경계 다각형, `attr`.
저장 파일은 건물 번호(`d`)나 `osm` id로 건물을 가리킨다(배열 순서에 기대지 않기).

## 다음 할 일 (관악 RPG에서 효과 본 것 순서대로)
1. 그래픽: 랜드마크 전용 모델(본관 E14, 학술문화관 E9, 오리연못, 정문), 외벽 텍스처, 밤 창문, 하늘과 해 위치(대전 36.37N) — 그래픽 담당
2. 오리연못 거위, 오리 NPC와 "거위에게 길 비켜 주기" 같은 가벼운 이벤트
3. 셔틀(캠퍼스 순환), 식당 메뉴, 수업 시간표(공개 자료만)
4. (완료 2026-12-11, `campus-role.js` 역할마다 3장)
5. (PWA 완료 2026-12-11) 첫 화면 용량 예산 검사(tools/loadsize.js) — 관악 RPG에서 가져오기

## 보관한 절
`docs/archive/HANDOFF-2026-12.md`에 옮긴 절(필요할 때만 그 절을 찾아 읽는다): 2026-12-03 UI 및 시간대 이벤트, 딸기파티 통합 (PR #12), 넙죽이 공동연구, 2026-12-03 QUACKIST 회귀 수정 및 연구실, 2026-12-03 군단 보급 (#30 부분 이관), 2026-12-03 거위 탐색 안내, 에타버스 공개 사진, 캠퍼스 스토리 확장 (2026-12-04), 캠퍼스 모험 및 실내 오락실 (2026-12-04), 멀티플레이 입력 및 접속 안정화, 실내·야외 캠퍼스 챌린지 2차 확장 (2026-12-04), 동아리 전용 챌린지 (2026-12-04), 연구실 탐험 도감 (2026-12-04), 2026-12-05 연구실 및 학생단체 확장, RIG-005 shared authored avatar pilot, W13/N29 연구실 위치와 조작형 시뮬레이션 (2026-12-05).
