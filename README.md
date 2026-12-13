# KAIST RPG

> **게임을 플레이하는 모든 사람이, 그 세계를 만드는 사람이 된다.**  
> *Everyone who plays can help build the world.*

## 우리가 함께 만드는 세계

누구에게나 자신만의 캠퍼스가 있습니다. 좋아하는 벤치, 밤늦게까지 불이 켜져 있던 연구실, 친구와 걷던 길, 그리고 현실에서는 이루지 못했던 작은 상상들.

KAIST RPG는 그 기억과 상상을 모아 살아 있는 온라인 세계로 만드는 공개 개발 프로젝트입니다. 완성된 게임을 일방적으로 제공하는 대신, 플레이어 모두에게 세계를 함께 만들어 갈 기회를 열어 두고자 합니다.

코드를 몰라도 괜찮습니다. **프롬프트 한 줄, 좋아하는 장소의 사진 한 장, 이런 일이 일어났으면 좋겠다는 작은 소망도 개발의 출발점**이 될 수 있습니다. 오리연못의 거위가 왕이 되었으면 좋겠다는 상상도, 추억이 담긴 공간을 다시 만나고 싶다는 바람도 환영합니다.

AI는 이 세계의 공동 개발자이자 관리자가 됩니다. 제안을 읽고 서로 어울리는 아이디어를 연결하며, 구현할 기능과 Pull Request의 우선순위를 검토하고, 기존 세계와 조화를 이루도록 코드를 만들고 테스트합니다. 변경 이유와 결과는 공개하고, 사람들의 피드백과 관리자의 검토를 통해 세계를 계속 가꾸어 나갑니다.

모든 소망이 그대로 실현되는 것은 아닙니다. 다른 플레이어의 자유, 안전과 개인정보, 저작권, 게임의 균형과 성능을 존중하면서 가능한 형태를 찾아갑니다. 중요한 것은 누가 코드를 쓸 줄 아느냐가 아니라, 누가 이 세계에 어떤 이야기를 더하고 싶어 하느냐입니다.

### 당신의 첫 번째 기여

- [건의함에 소망 남기기](https://github.com/yj-yu/kaist-rpg/issues/new): 장소, 원하는 변화, 관련 사진이나 프롬프트를 자유롭게 남겨 주세요. 현재 게임 속 건의함은 공개 GitHub Issues로 연결됩니다. 사진은 직접 촬영했거나 공유 권한이 있는 것만 사용하고, 얼굴과 개인정보는 가려 주세요.
- [다른 사람들의 상상 읽기](https://github.com/yj-yu/kaist-rpg/issues): 공감하는 아이디어에 의견을 남기고 함께 발전시켜 주세요.
- [코드로 기여하기](https://github.com/yj-yu/kaist-rpg/pulls): 버그 수정, 새로운 퀘스트, 그래픽 개선 등 Pull Request를 환영합니다.

**오늘 당신이 남긴 한 문장이 내일 누군가의 모험이 될 수 있습니다.**

## A world built by everyone

KAIST RPG is a publicly developed online world shaped by the people who play it. A favorite place, a photograph you have permission to share, a one-line prompt, or a small wish can become the starting point of a new adventure. No coding experience is required.

Our vision is for AI to act as a co-developer and steward: connecting ideas, prioritizing features and reviewing pull requests, implementing and testing changes, and keeping the shared world coherent. Decisions should be transparent and open to community feedback and maintainer review. Not every suggestion can be implemented; privacy, rights, safety, balance and performance matter.

[Share a wish](https://github.com/yj-yu/kaist-rpg/issues/new), [join the conversation](https://github.com/yj-yu/kaist-rpg/issues), or [contribute code](https://github.com/yj-yu/kaist-rpg/pulls). A sentence you leave today could become someone else's adventure tomorrow.

This is our development vision, not a promise of automatic implementation for every submission. The repository is public; reuse is subject to applicable licenses and third-party asset terms.

## 플레이 안내

KAIST 대전 본원을 걸어 다니는 3D 캠퍼스 RPG입니다. 건물을 하나씩 찾아가며 경험치를 모으고, 탐험 퀘스트를 깨서 칭호를 올려 보세요.

An open-world 3D RPG on KAIST's Daejeon campus. Walk around, discover buildings, clear exploration quests and level up. (English: add `?lang=en`)

- 플레이: https://yj-yu.github.io/kaist-rpg/
- [입장 가능한 대전 권역 목록](https://yj-yu.github.io/kaist-rpg/daejeon.html). 게임의 큰 지도에서도 열 수 있습니다.
- [대전역과 중앙시장 주변 걷기](https://yj-yu.github.io/kaist-rpg/?city=daejeon-station&server=off). 대전역에서 시작해 실제 도로 중심선과 건물 윤곽을 따라 걷습니다. 공개 지도는 대전과 인근 지역의 500m 원본 타일 3,462개에서 주변 타일을 불러옵니다. 게임 안의 ‘캠퍼스로 돌아가기’를 누르면 기존 캠퍼스 저장을 이어갈 수 있습니다. 건물 색상과 일부 높이는 추정 표현입니다.
- 친구와 함께하려면 같은 게임 서버에서 **멀티**를 누르고 같은 방 코드로 입장하세요. 미니맵의 보라색 점이 다른 플레이어입니다. 이름표를 보고 다가가 F 또는 주먹 버튼으로 대결할 수 있습니다. 방당 최대 16명입니다.
- 💬 채팅(T)은 모든 캠퍼스 RPG가 함께 씁니다. 🙌 감정표현(V)으로 인사하고, 같은 방 사람을 찾아가거나 📍 여기로 모이자고 부를 수 있습니다. 친구 코드로 친구를 더하면 친구가 어느 캠퍼스에 있는지 보이고 쪽지도 보낼 수 있습니다. 🧭 캠퍼스 여행으로 다른 학교 RPG에 놀러 가면 여권에 도장이 찍힙니다.
- **초대 링크 복사**로 방 코드를 공유할 수 있습니다. 같은 Wi-Fi에서 사용할 게임 서버는 Node.js 20 이상으로 `npm ci --prefix server`, `npm start --prefix server`를 차례로 실행하면 열립니다. 인터넷에서 따로 운영하는 서버가 있다면 멀티 창의 **서버 주소**에 입력하세요. [서버 실행 안내](server/README.md)
- WASD 또는 방향키로 걷고 Shift로 달립니다. 마우스를 끌어 시점을 바꾸고 건물 옆에서 E로 건물 카드를 엽니다.
- 지도에서 **실내 입장**을 누르면 들어갈 수 있는 건물 여덟 곳이 나옵니다. 건물을 선택하면 현관 위치에 핀이 찍힙니다. 유리문을 밀고 들어가 스포츠컴플렉스의 농구 코트, 카이마루의 배식대, 학술문화관의 서가까지 걸어갈 수 있습니다. 나올 때는 같은 문을 안에서 밀면 됩니다. [건물별 실내 사진과 출입구](docs/interiors/README.md)
- 건물이나 연못, 정문 같은 자리에는 로어가 숨어 있습니다. 건물 카드를 열거나 그 자리를 지나가면 발견하고 15 XP를 받습니다. 찾은 이야기는 L 키나 건물 카드의 **로어 수첩** 버튼으로 다시 볼 수 있습니다. 출처가 있는 실화, 캠퍼스에 도는 이야기, 지어낸 이야기는 따로 표시됩니다.
- **Q → 캠퍼스 스토리**에서 대학생활, 수업, 연구, 동아리, 축제, 역사, 괴담, 모험, 미니게임 연계 등 525개의 창작 연계 퀘스트를 즐길 수 있습니다. 수락한 뒤 목표 패널의 ▶로 지도를 열고, 목적지 건물 옆에서 E를 눌러 대화와 선택지를 진행하세요. 선행 이야기를 완료하면 후속 이야기가 열립니다. 건물 카드에서도 이야기를 시작할 수 있습니다. 한 번에 한 이야기를 추적하며 진행은 브라우저에 저장됩니다.
- Q의 캠퍼스 스토리에서 NPC 이름, 이야기 제목, 건물 이름이나 번호로 검색할 수 있습니다. 스토리를 수락하면 미니맵에 다음 목적지의 방향과 거리가 표시됩니다. M 지도에서 건물을 검색하고 **여기로 안내**를 누르거나 OLEV 노선도에서 정류장을 선택해 따로 표시할 수도 있습니다. 지도에서 **지정 해제**를 누르면 진행 중인 스토리 안내로 돌아갑니다.
- **🎮 미니게임** 메뉴에서 기존 29종 게임의 장소를 지도에서 찾으세요. 동아리 메뉴에 64종을 추가하여 전체 93종입니다. 실내 게임 21종은 기존 8개 로비 안에서 E를 누르면 실행됩니다. 야외 챌린지 8종은 KI빌딩, 인공위성연구센터, 항공우주공학과, 정보전자공학동, IT융합 빌딩, 신학관, 나노종합기술원, 산디동 옆 E 건물 카드에서 시작합니다. 첫 성공 12~18 XP, 반복 성공 3~5 XP(게임당 하루 2회, 게임 날짜 기준 총 반복 30 XP 제한). 창작 게임이며 실제 학교 시설의 운영 프로그램은 아닙니다.
- 추리, 괴담, 모험 퀘스트에서는 여러 장소의 단서를 모으고 선택할 수 있습니다. 93개 연계 스토리는 특정 미니게임 성공이 필요합니다.
- F 또는 왼쪽 클릭으로 바라보는 방향에 주먹을 휘두릅니다. 보행자는 맞으면 반격하고 오리는 주변 무리를 부릅니다. 주먹으로 상대를 쓰러뜨리면 10 XP를 받습니다. 내 HP가 0이 되면 화면이 회색으로 바뀌고 ‘과로’가 뜹니다. 잠시 뒤 본관 앞에서 체력을 회복합니다.
- 아반떼, 레이, 봉고 탑차, PCX, 탐사 로봇 등 캠퍼스 차량 옆에서 E를 눌러 탑승합니다. W/S로 가속하거나 후진하고 A/D로 조향합니다. 스페이스로 제동하고 E로 내립니다. 미니맵에서 파란 버스는 셔틀, 작은 회색 표시는 운행 중인 승용차입니다.
- 로드스터 Rocket은 스페이스를 누르는 동안 상승하고 놓으면 하강합니다. Ctrl을 누르면 부스트가 켜집니다. AMG SL 63은 R로 지붕을 여닫습니다. 휴대폰에서는 해당 차량에 타면 전용 버튼이 나타납니다. 무인 사이버캡은 E로 승객석에 타면 알아서 주행하며 E로 내릴 수 있습니다.
- 북측 학생식당(카이마루) 정류장 표지에서 E를 눌러 OLEV 셔틀 운전 알바를 시작합니다. 미니맵을 따라 운전하고 각 정류장에 차문을 맞춰 세운 뒤 E로 승하차합니다. 학생 한 명을 목적지에 내려 줄 때마다 10 XP를 받고, 학생식당으로 돌아오면 한 바퀴가 끝납니다. 셔틀 안내창의 **노선도** 버튼에서 전체 경로와 다음 정류장을 볼 수 있습니다.
- OLEV 정차 순서는 학생식당 → 스포츠컴플렉스 → 창의학습관 → 의과학연구센터 → 클리닉 → 나노종합기술원(NNFC) → 정문 → 신소재공학동 → KISTI → 희망·다솜관 → 외국인교수아파트 → 학생식당입니다. [KAIST 공식 노선도](https://www.kaist.ac.kr/kr/html/kaist/01140203.html)
- 오리연못 앞 도로를 자유주행하면 횡단보도에서 어미와 새끼 세 마리를 만날 수 있습니다. 셔틀을 세워 마지막 새끼까지 보내 주면 5 XP를 받습니다. 오리를 치면 근처 무리가 달려와 부리로 들이받고 물러났다가 다시 돌진합니다. 빠르게 달리는 차에는 성체가 날아와 내려꽂습니다. 충돌하면 오리가 튕기고 차량도 조금 밀립니다. 같은 충격을 받아도 무거운 셔틀은 경차보다 덜 움직입니다.
- 도보에서는 Shift로 달리면 지상 돌진(최고 27.4km/h)을 따돌릴 수 있습니다. 운전 중 성체의 비행 추격 속도는 46.8km/h이고, 가까이서 급강하할 때는 잠깐 64.8km/h까지 냅니다. 셔틀도 직선에서 속도를 유지하면 뒤따라오는 무리와 거리가 벌어집니다.
- 태울관(N13) 옆 택시 승강장에는 지붕에 노란 등을 단 택시 두 대가 서 있습니다. 다른 승용차처럼 E로 타고 몰 수 있습니다.
- 주행 중 E를 누르면 문을 열고 뛰어내립니다. 빈 차는 관성으로 계속 굴러갑니다. 계기판 기준 12km/h까지는 하차 피해가 없고, 50km/h에서는 19 HP, 100km/h 이상에서는 최대 HP 전부를 잃습니다.
- 차에 타면 HP 아래에 남은 내구도가 퍼센트로 표시됩니다. 최대 내구도는 경차, 세단, SUV, 순찰차가 300이고 셔틀은 600입니다. 차량끼리 충돌하면 질량과 상대속도에 따라 각자 최대 내구도의 일정 비율을 잃습니다. 주먹과 성체 오리의 공격은 한 번에 5, 새끼 오리의 공격은 2를 깎습니다.
- 내구도가 35% 이하로 떨어지면 연기가 나고, 0%가 되면 차가 폭발합니다. 폭발할 때 타고 있으면 HP가 0이 됩니다. 미리 뛰어내려도 차와 가까우면 피해를 입습니다.
- 차를 빼앗거나, 보행자를 때리거나, 운전 중 보행자나 남의 차와 충돌하면 신고가 들어올 수 있습니다. 오른쪽 아래 별은 수배 단계이고 미니맵의 붉은 점은 출동한 경찰입니다. 경찰 시야에서 벗어나면 수색이 시작되고, 끝까지 발견되지 않으면 수배가 풀립니다.
- 수배 중에 운전하면 순찰차가 들이받아 차량 내구도를 깎습니다. 차에서 내려 달아나면 순경도 내려서 쫓아와 주먹을 휘두릅니다. 순경을 향해 반격해서 쓰러뜨릴 수 있습니다. 순찰차 문 옆에서 E(휴대폰은 E 버튼)를 누르면 운전석을 빼앗거나 빈 순찰차에 탈 수 있습니다. 수배를 따돌린 뒤에도 계속 운전할 수 있습니다.
- 휴대폰에서는 왼쪽 막대로 걷거나 운전하고 화면을 끌어서 시점을 돌립니다. 오른쪽 주먹 버튼은 운전 중 제동 버튼으로 바뀝니다.
- 그래픽이 무거우면 주소 끝에 `?gfx=low`.

비공식 팬 프로젝트입니다. KAIST와 관련이 없습니다.
Unofficial fan project, not affiliated with KAIST.

지도: © OpenStreetMap contributors (ODbL 1.0). 고도: Mapzen Terrain Tiles on AWS, Copernicus DEM GLO-30 (© DLR e.V., © Airbus Defence and Space GmbH, provided under COPERNICUS by the European Union and ESA), 국토지리정보원 국가기본공간정보 등고선.
지면에는 ESA WorldCover와 WRI·Meta 수관 높이 자료를 사용했습니다. [지도와 그래픽 출처](docs/CREDITS.md)

### 동아리 체험

게임 메뉴의 **🏠 동아리** 탭에서 46개 동아리와 학생단체별 게임 2종과 연계 스토리 2편을 선택하세요. 공개 호실/층/건물 자료, 학생 위키 기록, 실제 방 미확인 가상 부스를 구분합니다. 해당 건물 앞에서 E를 눌러 동아리 선택 및 미니게임을 시작할 수 있습니다. 실제 동아리방 내부의 3D 모델과 층별 평면도는 없으므로, 공개된 호실 번호는 안내 정보이며 체험 장소는 건물 외부 가상 부스입니다. [위치 자료 출처](docs/CONTENT.md#동아리-체험-위치-자료)

### 연구실 탐험 도감

메뉴의 **🧪 연구실** 탭에서 19개 학과와 대학원 261개 연구실을 학과/분야/건물로 검색하세요. 공개 위치 자료 216개와 학과 안내 거점 45개를 구분합니다. 해당 건물 앞 E 카드에서 각 연구실의 가상 퀘스트와 미니게임을 실행하며, 이전 연구 스토리와 넙죽이 공동연구도 그대로 플레이할 수 있습니다. 교수 이름이나 개인 연락처는 게임에서 표시하지 않습니다. [연구실별 출처 및 위치](docs/RESEARCH_LABS.md)

### 캠퍼스 생활과 사람들

건물 카드(E)와 휴대폰(I), 목표판에서 이어지는 학교생활 RPG입니다. 진행은 브라우저에 저장됩니다.

- **사람들**: 캠퍼스 곳곳의 특수 인물 32명과 말을 걸고 친해지세요. 선물, 약속, 같이 걷기, 스터디, 방 초대로 우정이 오르고, 친해진 사람은 먼저 찾아오거나 함께 한 일을 기억해 말합니다. 서로 다툰 두 사람을 중재하거나, 둘을 이어 줄 수도 있습니다. 친구가 노트나 우산을 빌려 달라고 하면 빌려줄지 정하고, 깜빡하고 안 돌려주는 친구에겐 어떻게 말할지 골라요. 새내기 후배들이 "선배님 밥 사 주세요" 문자를 보내오면 문자 속 입맛에 맞는 식당을 골라 밥약을 해 주세요. 며칠 뒤엔 후배가 커피로 갚아요. 아주 친해진 후배는 게임 대회 결승, 연극 첫 무대, 풋살 경기 같은 자기 큰날에 선배를 불러요(몇 주 뒤엔 그 후배의 근황 문자가 와요). 캠퍼스와 대전에서 이름이 알려지면 학생 신문 기자가 인터뷰를 청하는데, 어떤 말투로 답하고 누구에게 고마움을 전하느냐에 따라 다음 날 실리는 기사 제목이 달라져요.
- **학교생활**: 강의와 시험(중간, 기말 보스전), 학기 끝 무렵 📱 수강신청(장바구니 순서를 잘 짜고 서버 시계가 10시가 되는 순간 누르기)과 다음 학기 첫날 처음 가 보는 강의실 찾아가기, 학기마다 한 번 울리는 화재 대피 훈련(계단으로 90초 안에 초록 대피 장소 표지까지), 도서관 책 빌려 읽기(두 주마다 노은 동네 책방 독서 모임에서 그 책 문장이 몇 장이었는지 맞혀 보기), 팀 프로젝트, 학부연구생(URP), 동아리, 알바, 학생회관 지하 방탈출 미궁. 수요일 밤엔 학생회관 방송국 부스에서 친구 신청곡과 사연으로 한 시간 라디오를 꾸리고, 주말엔 기숙사 자전거 수리 동아리방에서 증상만 듣고 고장을 맞혀 고쳐 주고, 스포츠 컴플렉스 헬스장에선 부위를 돌려 가며 한 주 세 번 운동하고, 요일마다 나오는 운동 친구가 보조해 줘요. 기숙사 카드에서 내 방을 꾸미고, 밤마다 옆방에서 새어 나오는 피아노 소리에 어떻게 말할지 고르다 보면 작곡 공모전을 준비하는 이웃과 가까워지고, 밤엔 단톡방 친구들과 야식을 같이 시켜 출입구 선반에서 받아 먹고, 세탁실에서 빨래를 돌리다 보면 남의 빨래, 빈 세제 통, 짝 잃은 양말 같은 작은 일이 생겨요. 가을 학기 첫 사흘엔 호실이 다른 관으로 바뀌어서, 짐을 상자 하나에 빈틈없이 맞춰 넣고 수레를 밀어 옮겨요. 휴게실 나눔 선반에서 데려온 화분은 날을 맞춰 물을 줘야 자라고, 무성해지면 줄기를 잘라 친구에게 나눠 줄 수 있어요. 한 주에 한 번 룸메이트와 방 청소를 나누는데, 서로 좋아하는 일을 알아 갈수록 사이가 편해져요. 일요일 저녁엔 엄마한테서 전화가 와요. 그 주에 실제로 한 일을 이야기해 드리고, 라면으로 버틴다고 털어놓으면 이틀 뒤 반찬 택배가 와요. 가끔은 동생이 대전에 놀러 오는데, 그 주에 온 문자로 요즘 빠진 걸 짐작해 대전역에서 맞이하고 하루 코스를 짜 주세요. 다녀간 뒤로는 수요일 밤마다 숙제 문자가 오고, 풀이를 같이 따라가 주면 모의고사 등급이 올라요. 4월엔 엄마 생일이 있어요. 지우와 선물을 정하고 돈을 나눠 우체국에서 부치는데, 엄마 전화에서 엄마 이야기를 귀담아들었다면 더 좋은 선물을 고를 수 있어요. 3월 14일엔 새로 만난 사람들에게 사탕 꾸러미를 나눠요. 요 며칠 들은 말을 떠올려 달콤, 짭짤, 반반 가운데 맞게 골라 주세요. 12월엔 친구들 송년회 총무를 맡아요. 단톡방 답장을 보고 가장 많이 올 수 있는 날과 다들 바라는 장소를 고르고, 그날 친구마다 한 해 동안 가장 많이 같이 한 일로 "올해의 상"을 줘요. 📱 가족 단톡방엔 집안 소식이 쌓이고, 한 주에 한 번 버스 창밖 사진을 올리면 가족이 답해요. 놓친 알림은 📱 🔔 알림 기록에서 날짜별로 다시 볼 수 있고, 조용히 모드를 켜면 화면엔 큰 소식만 뜨고 나머지는 기록에만 쌓여요. 📱 📝 어학 시험을 신청하면 일요일 아침 시내 고사장까지 9시 20분 입실 마감 전에 가야 해요(학생증 꼭 챙기기). 📱 🗂️ 놀거리 도감엔 지금까지 해 본 놀거리가 모이고, 아직 안 해 본 것도 흐린 이름으로 보여서 다음에 뭘 해 볼지 찾을 수 있어요.
- **대전으로**: 캠퍼스 정류장에서 시내버스, 도시철도, 공영자전거 타슈로 대전 동네에 갑니다. 동네 이웃, 나들이 이야기, 하루 한 번 대중교통 랠리, 마일리지가 있습니다. 추석과 설엔 2주 전 귀성 버스 예매가 열려요. 이른 차부터 팔리니 서둘러 잡고, 연휴 전날 터미널에서 타고 집에 다녀오면 엄마 반찬통을 들고 돌아와요.
- **주말과 함께하는 일**: 토요일 학과 리그(동측 운동장), 일요일에 놀러 오는 고향 친구 마중, 학기마다 친구들과 MT, 시내 봉사 활동, 야구 직관. 친구가 셋 넘으면 단톡방에 주말 약속 얘기가 올라와요. 셋 다 되는 시간과 모두에게 가까운 동네를 찾아 약속을 잡아 보세요.
- **시내 이야기**: 동네 세 곳을 돌며 단서를 모으는 시내 사건 수첩, 휴대폰 중고 장터 직거래, 시험 성적에 따른 장학금.
- **밤과 놀이**: 목요일 밤 골든벨 퀴즈, 친구 셋과 밴드 결성과 금요일 공연, 기숙사 공용 주방 요리(조합 11가지), 밤 야식 사다리, 정문 경비실 야간 순찰 알바, 스포츠 컴플렉스(N3)에서 출발하는 러닝 코스(화, 목 저녁 러닝 크루).
- **더 깊은 우정**: 친구 고민 상담(친구마다 바라는 대답이 달라요), 깜짝 생일 파티, 이사 돕기와 집들이, 토요일 해커톤, 일요일 호수공원 플리마켓, 대전역 앞 국밥집 살리기 이야기. 오리연못 벚나무 아래에 친구들과 타임캡슐을 묻고 60일 뒤에 열어 그때 바라던 내가 되었는지 확인해요. 가끔 친구 답장이 짧아지면 내가 모르는 사이 서운하게 한 일이 있다는 뜻이에요. 무엇 때문인지 알아보고 알맞게 풀어 주면 더 가까워져요.
- **대전 나들이**: 시내에서 할 일은 아래 "대전에서 보내는 날들"에 모아 두었어요. 휴대폰의 🚏 시내 놀거리 앱에서 지금 열린 곳을 볼 수 있습니다.
- **날씨와 철**: 날마다 대전 날씨(맑음, 흐림, 비, 눈)가 바뀌고 시계 옆에 기온이 보여요. 휴대폰 날씨 앱에서는 지금 진짜 유성구 날씨와 미세먼지도 볼 수 있어요. 비 오는 날엔 친구가 시장 전을 먹자고 하거나 우산 없이 건물 앞에 갇혔다며 데리러 와 달라고 하고, 눈이 쌓이면 오리연못에 눈사람을 세웁니다. 10월 셋째 주말엔 도룡에서 대전 빵축제가 열려 두 시간 안에 어느 줄에 설지 머리를 굴리고, 9월 셋째 금요일과 토요일엔 원정 온 학교와 일곱 종목을 겨루는 학생대제전이 열려 퀴즈, 인공지능, 해킹 문제를 같이 풀고 운동 경기를 응원해요. 그해 첫눈이 오면 가장 친한 친구가 만나자고 연락하고, 비 갠 낮엔 동쪽 하늘에 무지개가 떠요. 철마다 친구와 걷는 산책길(봄 벚꽃길, 여름 호숫가, 가을 단풍길, 겨울 빛 거리)과 스승의 날, 추석 송편, 크리스마스 마니또도 있어요. 가방의 빵, 요리, 사진은 친구에게 건넬 수 있습니다. 봄엔 미세먼지 나쁜 날이 잦아요. 편의점이나 약국에서 마스크를 챙겨 두면 시내에 나갈 때 목이 편해요. 한여름엔 폭염 주의보, 경보가 뜨는 날이 있어요. 낮에 시내에 나갈 땐 생수를 챙기고, 친해진 동네 이웃께 시원한 물을 갖다 드리며 안부를 물어요. 한겨울엔 한파 주의보, 경보가 내려요. 아침저녁 시내에 나갈 땐 핫팩을 챙기고, 넉넉하면 만난 친구 손에 하나 쥐여 주거나 동네 이웃께 건네며 안부를 여쭤요. 늦여름엔 태풍이 지나가는 날도 있어요. 그날 저녁엔 기숙사 휴게실에 친구들을 불러 버티는데, 정전이 되면 기숙사에서 촛불은 안 된다는 걸 기억하세요.
- **기록과 엔딩**: 지난주 돌아보기, 학기 성적표와 종강 파티, 칭호와 학기 도장판. 졸업 요건 여덟 가지를 채우면 대강당(E15)에서 졸업식을 하고 갈 길을 고릅니다. 졸업 뒤에도 계속 놀 수 있습니다.

### 대전에서 보내는 날들

- **친구와 시내 놀거리**
  - 게임과 놀이: 유성 코인 노래방(박자 게임), 월평 보드게임 카페(주사위 족보), 유성 오락실 인형뽑기(오늘 집게 힘 좋은 기계를 찾아 인형 여섯 가지 모으기), 노은 당구장 사구(각도와 힘을 골라 빨간 공 둘 맞히기, 진 사람이 짜장면), 은행동 만화카페(여섯 편을 이어 읽고, 친구에게 결말 말하지 않고 소개하기), 둔산 네 컷 사진관, 친구와 영화 본 뒤 수다. 용전 볼링장에선 옆 레인 공이 휘는 걸 보고 겨냥을 정해 내기를 해요.
  - 몸 쓰기: 보문산 산행, 관평 실내 클라이밍장(홀드 모양마다 맞는 동작을 익혀 V0부터 V5까지), 갑천 둔치 배드민턴 동호회 복식(상대 몸짓을 읽어 클리어, 스매시, 드롭, 헤어핀 받기). 계족산, 식장산, 구봉산, 수통골 도덕봉, 우산봉에선 들머리 안내판이 알려 준 리본 색을 따라 갈림길을 골라 정상 도장을 모아요(보문산까지 여섯). 주말엔 관저에서 버스를 갈아타고 장태산 메타세쿼이아 숲에 가요. 스카이웨이와 출렁다리에선 친구가 높은 곳을 좋아하는지 출발할 때 한 말을 떠올려 걷는 법을 골라요. 탄방 실내 빙상장에선 친구 손을 잡고 뒤로 타기까지 익히고, 토요일 아침엔 월평 갑천 산책로에서 달리며 쓰레기를 줍고 분리배출 통을 맞혀 봐요.
  - 먹고 쉬기: 은행동 빵집 줄 서기, 송촌 동네 목욕탕(온탕, 열탕, 냉탕을 오가며 개운함 채우고 바나나우유), 월평 골목 찻집(차마다 물 온도와 우리는 시간 맞히기), 엑스포 잔디 도시락 소풍(친구 입맛을 떠올리며 여섯 칸 채우기). 역전시장에서 장을 봐 와 기숙사에서 전골을 끓일 수도 있고(친구마다 좋아하는 재료가 달라요), 봄, 가을 토요일엔 대덕 물가 캠핑장에서 모닥불 이야기를 나눠요(짐을 잘못 챙기면 소동이 생겨요).
  - 보고 배우기: 보문산 아래 동물원 겸 놀이공원(친구가 좋아하는 걸 맞혀 코스 짜기), 도룡 과학관(전시를 해 보고 맞혀 도장 여섯), 맑은 밤 시민천문대에서 토성 고리 보기, 뿌리공원에서 친구와 서로의 성씨 비석 찾기. 저녁엔 대전역에서 한 정거장 가서 대동 언덕 벽화 골목을 실마리 따라 올라, 풍차 앞에서 친구와 저 불빛이 뭔지 맞혀 봐요.
- **동네 맛과 발걸음**: 동네마다 칼국수, 두부두루치기 같은 맛 도장을 모으고, 계족산 황톳길을 맨발로 걷고(주말엔 숲속 음악회), 헌혈의 집이나 헌혈 버스에서 헌혈해요. 은행동과 대전역 뒤 원도심에선 옛 도청사, 관사촌 같은 근대 건축 다섯 곳에 도장을 찍으며 걷고, 한밭수목원에선 철마다 피는 꽃 열두 가지를 찍어요. 자주 가는 동네는 단골 동네가 되어 할인도 받아요. 동네 이웃과 이야기하다 들은 충청 말("괜찮아유", "개갈 안 나" 같은)은 📱 수첩에 적어 두고 뜻을 맞혀 익혀요. 몇 마디 익히면 이웃이 먼저 알아봐요.
- **동네 사람들과 시내 이야기**: 동네 이웃과 가까워지면 이번엔 이웃이 버스를 타고 캠퍼스에 놀러 와요. 정문 정류장에서 맞아 궁금해하던 두 곳을 걸어서 보여 주세요. 지하철에서 자꾸 마주치는 첼로 멘 회사원의 오디션 도전과 첫 연주회, 도안대로 트램 공사 가림막에 가려진 떡집 되살리기, 전민동 놀이터에서 은퇴한 연구원 할아버지와 사십 년 된 라디오 고치기, 한빛탑 광장에서 1993년 엑스포 안내 봉사를 했던 할머니와 손자의 새 여권 만들기, 송촌 어르신 탁구 동호회 회장 할머니와 구 대회 복식 나가기, 유성 족욕장 옆에서 만난 정년 앞둔 집배원의 마지막 배달 함께하기, 갈마동 피아노 학원에서 무대가 무서운 아이의 발표회 돕기, 탄방동 빌딩 경비원이 옥상에서 십 년 동안 찍은 밤 사진으로 공모전 나가기, 유등천 둔치에서 연 할아버지와 방패연 만들어 띄우기(이야기가 끝나고 열흘쯤 지나면 그 사람들의 뒷소식이 와요), 도룡동 할머니의 옛 필름 사진 자리 찾기, 잃어버린 강아지 찾기, 다리 밑 편지 찾기, 단골 버스 기사님 이야기, 은행동 헌책방을 낭독의 밤으로 살리기, 손님이 줄어든 가양동 도자기 공방을 작은 전시회로 살리기. 대전역 뒤 언덕 골목에선 주민들과 벽화를 다시 칠하고, 관평 작은도서관에선 토요일 아침 그림책을 읽어 주고, 은행동 지하상가에선 길 잃은 사람을 출구까지 데려다줘요. 유성 장날엔 뻥튀기 할아버지의 기계를 이을 사람을 찾고, 중구 반찬가게 할머니의 젖은 요리 공책을 맛으로 되살리고, 노은 새벽 경매에서 손짓으로 사과를 받아 오고, 도안 호숫가 이웃들로 사중주를 꾸리고, 둔산 미술관에서 그림 해설을 맡아요. 월평 갑천 습지에선 해설사와 수달 가족을 세어 산책로 불빛을 지켜요. 시내 이야기를 넷 끝내면 대전역에서 명예 시민 잔치가 열리고, 🗺️ 이야기 지도 앱에서 동네별 이야기를 한눈에 볼 수 있어요.
- **일과 배움**: 은행동 빵집 아침 알바, 월평 24시 편의점 밤 알바, 평일 저녁 도안 호숫가 강아지 산책 알바. 가양동 우암사적공원에서 해설 봉사를 하고, 관평 로봇 스타트업에서 면접을 보고 인턴으로 일한 뒤 데모데이에 서 볼 수 있어요(제안을 받으면 송촌 아파트 단지에서 배송 로봇의 길을 짜 줍니다). 월요일과 수요일 저녁엔 과외 문자로 맡은 중학생 집 동네까지 가서 숙제 오답이 왜 틀렸는지 짚어 주고(늦으면 아이가 문 앞에서 기다려요), 화요일과 목요일엔 월평 동네 공부방에서 수학을 무서워하는 4학년 하준이를 가르치고, 주말엔 노은 시장 김장 품앗이, 송촌 붓글씨 교실, 일요일 새벽 관평 조기축구 승부차기, 유성 족욕장 할아버지와 오목이 있어요. 보문산 아래 주말 텃밭에서 기른 채소는 친구에게 나눠 주거나 기숙사 주방 요리 재료가 돼요.
- **친구가 먼저 찾아올 때**: 친구가 먼저 놀자고 연락하기도 하고, 한동안 얼굴을 못 본 친구는 먼저 안부를 물어요(밥 약속을 잡았다면 꼭 지켜 주세요). 친한 친구는 집으로 저녁을 먹으러 오라고 부르고, 주말엔 친구 부모님 가게 일을 거들기도 해요. 친한 친구 둘이 같은 동아리 회장 선거에 나가면 한쪽을 도울지 둘 사이에서 말을 전할지 골라야 해요. 아주 친한 친구가 사촌 형 결혼식에 같이 가 달라고 하면 옷과 축의금부터 고민이 시작돼요. 두 친구와 약속이 겹치면 셋이 같이 놀 수도 있고, 시험 전날 밤엔 밤새는 친구에게 야식을 갖다주고, 알람 못 들을까 걱정하는 친구는 시험날 아침 정한 시각에 전화로 깨워요. 친구들과 놀고 계산을 먼저 했다면 N빵 정산도 해요. 음료를 안 마신 친구까지 따져 딱 맞게 나누고, 깜박한 친구는 그 친구에게 통하는 말투로 콕 찔러요. 친구가 프로필 사진을 부탁하면 원하는 분위기(연못 노을, 수목원 초록, 다리 야경)에 맞는 자리와 시각에 가서, 삼등분 선 위에서 눈 뜬 순간을 노려 셔터를 눌러요. 기숙사를 나가려는 친구와 주말에 시내 방을 보러 다니며 월세, 통학 시간, 벽 너머 소음을 따져 꼭 맞는 방을 권해 주세요. 밤늦게 만난 친구가 자기 동네 정류장까지 같이 가 달라고 하면 버스에서 꺼내는 걱정을 들어 주세요. 친구마다 듣고 싶은 대답이 달라요. 고향 가는 친구는 터미널에서 배웅하고, 막차 놓친 친구는 한밤에 데리러 가요. 면접이나 공연을 앞둔 친구가 옷을 골라 달라고 하면 원도심 지하상가에서 만나고, 친한 친구의 면접 연습을 도와 합격 소식을 기다리고, 친구가 무대에 서는 날엔 꽃다발을 들고 응원하러 가요. 단짝 친구가 고양이를 입양하겠다고 하면 관평 쉼터에 같이 가서 성격에 맞는 아이를 골라 주세요. 그 친구가 본가에 가는 주말엔 친구 집에 들러 숨은 고양이를 찾아 밥을 챙겨 줘요. 평일 밤엔 친구가 문자로 스무고개를 걸어 와요(예, 아니오 질문을 잘 고르면 넷 안에 맞힐 수 있어요). 주말 낮엔 친구가 "나 어디게?" 하고 냄새, 소리, 풍경 실마리를 보내요. 동네를 맞혀 찾아가면 간식을 사 줘요. 친구가 좋아하는 밴드 공연 표가 열리는 날엔 저녁 8시 정각에 📱 🎟️ 좌석판에서 붙은 두 자리를 잡아 주고, 공연 날 앙코르 때 친구 최애곡을 외쳐 보세요. 학기마다 대전에 오시는 부모님 안내, 라이벌 한결과의 시내 도착 경주도 있어요.
- **친구 스토리 뒤의 약속**: 아주 친해진 친구는 스토리에 남긴 말을 둘만의 놀거리로 이어 가요. 그때 받은 물건은 기숙사 방 추억 상자에 모이고, 그 친구를 방에 부르면 알아봐요.
  - 캠퍼스 일 거들기: 분실물 창구 하루 당번, 반납된 책 속 물건의 주인 찾기, 실험실 안전 점검, 비에 번진 고양이 명부 다시 맞추기, 중앙창고 재고 조사, 기숙사 밤 복도 돌기, 토요일 대강당 연극 조명 큐 부르기.
  - 같이 배우고 만들기: 거위말 첫걸음, 학식 메뉴 예언, 시험 주간 사흘 밤 잠 계획, 안 무서운 괴담 써서 읽기, 박자 맞춰 숨 쉬며 수영 25m, 풍동에서 고친 종이비행기, 밤에 버그 줄 짚기, 열여덟 번째 창업 아이디어로 금요일 발표, 축제 포스터에 숨은 내 이름, 내 입맛 블렌드 이름 짓기, 새 스케치북 첫 장에 선배 그리기(지우개 없음), 굿즈 진열장 맨 앞 사진.
  - 함께 걷고 달리기: 새벽 이야기 5km(숨을 아껴야 얘기를 들어요), 해 질 녘 선배가 좋아하는 길, 배차표 없이 아무 버스로 세 동네, 갑천 둑 대물 잉어, 위성이 캠퍼스 위를 지나는 그 분, 필름 서른여섯 장 채워 원도심에서 인화, 역전시장 고향 국수 장보기, 노천극장 계단에서 듣는 새 곡, 이번엔 조교 선배가 사는 커피, 새내기 하람의 견학 안내 지켜보기.
- **친구의 꿈과 큰일**: 아주 친한 친구는 하루짜리 팝업 카페를 여는 꿈을 털어놓기도 해요(자리 보기부터 전단 붙이기, 여는 날 손님맞이까지). 10km 대회에 나가고 싶은 친구와 갑천에서 새벽 연습을 하고, 음악 하는 친구를 위해 버스, 지하철, 타슈를 타며 대전 소리를 녹음해 주면 원도심 거리에서 첫 공연이 열려요. 친한 친구가 교환학생을 떠나면 유성에서 공항버스를 배웅하고, 엽서에 답장하다가 돌아오는 날 마중 나가요. 언어 교환을 하던 핀란드 친구 엘리가 고향에 돌아간 뒤엔 시차(여름 6시간, 겨울 7시간)를 따져 영상 통화 시각을 잡아요. 통화가 이어지면 엘리가 다시 대전에 와서, 대전역 마중부터 족욕, 호숫가, 학생식당까지 하루를 같이 보내요. 칠 년 만에 졸업하는 선배와는 대전에 살며 못 해 본 네 가지를 함께하고 학위복 사진을 찍어요. 절친이 된 친구와는 하루 여행을 떠나요.
- **버스와 지하철에서**: 시내를 자주 다니다 보면 학생증을 어딘가에 떨어뜨리기도 해요. 최근 내린 동네를 되짚어 물어보며 찾아요. 추운 날 버스 창에 김이 서리면 손가락으로 그림을 남겨 두세요. 며칠 뒤 같은 동네 가는 버스에서 모르는 누군가가 옆에 답을 그려 놓았을지도 몰라요. 지하철 같은 칸에서 친구를 만나면 다음 역 맞히기를 하며 1호선 역 순서를 외워요. 친구가 "거기 뭐 타고 가?" 하고 물으면 시간, 날씨, 지갑 사정에 맞춰 버스, 도시철도, 타슈, 택시 중 하나를 골라 알려 줘요. 창밖 사진이 여덟 장 넘게 모이면 원도심 골목 갤러리에 주제를 정해 다섯 장을 걸고 여는 날 친구들을 맞아요. 자주 내리는 정류장에 의자가 없으면 같이 기다리는 사람들에게 서명을 받아 시청 민원 창구에 낼 수 있어요. 주말 아침엔 대전역 앞에서 시티투어 버스를 타고 한빛탑, 장태산, 대청호 같은 곳 가운데 하루 시간 안에 골라 내리며 해설 퀴즈와 도장을 모아요. 도시철도를 타면 지나간 역마다 1호선 역 도장이 찍혀요(버스 창의 역 동네에서 노선도를 볼 수 있어요). 둔산 시청역 대합실엔 누구나 치는 피아노가 있어서, 건반 불빛을 따라 그날의 동요를 쳐 볼 수 있어요. 막차를 놓치면 찜질방이나 친구 집에서 하룻밤을 보낼 수 있어요. 새벽 5~7시 첫차에서만 만나는 사람들이 있고, 시내버스 옆자리에서 주운 지갑은 영수증 같은 단서로 주인 동네를 짐작해 직접 돌려줄 수 있어요. 눈 오는 날 시내버스에서는 눈길에서만 볼 수 있는 장면이 기다리고, 버스 창의 🎲 종점 여행으로 친구와 어디로 갈지 모르는 버스를 타 볼 수도 있어요. 주말엔 친구들이 오늘 바라는 것(맛집, 자연, 구경, 쇼핑)을 듣고 동네 세 곳 나들이 코스를 짠 뒤, 그 순서대로 직접 버스와 지하철을 타고 돌아요. 시내버스나 지하철로 동네에 내릴 때마다 📷 창밖 사진첩에 낮과 밤 풍경이 한 장씩 쌓이고(모두 스물네 장), 마음에 드는 사진은 친구에게 보낼 수 있어요. 월요일마다 📱 🗓️ 교통 미션 셋(버스, 지하철, 타슈, 환승, 새 동네)이 새로 나와요. 버스를 자주 타면 시청이 시민 버스 노선 공모전을 열어요. 내가 실제로 자주 오간 구간과 지하철이 안 닿는 동네를 이어 노선을 짜면, 대상을 받을 땐 그 노선 버스가 진짜로 생겨요. 한 달에 버스와 지하철을 열다섯 번 넘게 타면 다음 달 첫날 교통비 30%를 돌려받아요. 동네 역에 내리면 유모차, 휠체어, 큰 캐리어와 함께인 사람이 엘리베이터 출구를 묻기도 해요. 역 안내판을 읽고, 엘리베이터가 점검 중이면 같은 쪽 다른 출구를 알려 주세요. 노은 반석역 쪽에서는 세종 가는 광역 BRT를 타고 당일치기를 할 수 있어요. 호수공원, 국립세종도서관(월요일 쉼), 정부청사 옥상정원(해설 시각이 정해져 있어요)을 도는 순서를 잘 짜야 기다리지 않고 다 봐요.
- **철따라**: 7월 중순부터 열대야엔 기숙사 옥상에서 수박 씨를 멀리 뱉거나 갑천 둔치에 누워 바람을 쐬요. 설에는 친구와 윷놀이, 어린이날엔 도룡동 광장 잔치에서 길 잃은 아이의 부모 찾기, 8월엔 대전역 중앙로 0시 축제, 10월엔 대전 과학 축제 부스에서 아이들 질문에 쉬운 말로 답하기, 수능 날 아침엔 노은 고등학교 앞 수험생 응원. 8월, 12월, 1월의 큰 유성우 밤엔 대덕 물가에 누워 친구들과 별똥별을 세요(별 보는 동아리원이 먼저 부를지도 몰라요). 주말엔 노은 경기장 서포터석에서 응원 순서를 외워 따라 해요. 겨울엔 날마다 자리를 옮기는 붕어빵 노점을 소문만 듣고 찾아가 친구 취향 맛으로 한 봉지 건네고, 원도심 뜨개방에서 털실을 사 저녁마다 한 단씩 떠 목도리를 선물하고, 한겨울 주말엔 대덕 송촌 눈썰매장에서 시합해 진 사람이 어묵을 사요. 연말엔 버스로 동네를 돌며 이웃에게 연말 카드를 전하고, 크리스마스 앞 주엔 용전 가양 아동센터 아이들 소원 편지를 받아 예산 안에서 선물을 고르고 24일 저녁 산타가 되어 나눠 주며, 이브 밤엔 원도심 불빛 아래를 친구들과 걸으며 트리에 소원 쪽지를 걸어요. 한 해 마지막 밤엔 도룡 엑스포 다리 앞에서 친구들과 카운트다운을 하고, 새해 첫날엔 계족산 해돋이와 새해 다짐이 기다려요. 종강하면 한 학기 함께한 친구들이 📜 롤링페이퍼를 써 줘요. 삼일절과 광복절엔 기숙사 창문에 태극기를 달고, 현충일 오전 10시 사이렌이 울리면 멈춰 서서 묵념해요.
- **휴대폰으로**: 📸 친구 스토리엔 함께한 일이 친구 글로 올라오고, 🎯 오늘 뭐 하지는 지금 할 만한 것을 골라 줘요. 🆚 밸런스 게임에선 날마다 단톡방 친구들과 둘 중 하나를 고르며 서로 취향을 알아 가요. 🎙️ 팟캐스트는 친한 친구와 한 주에 한 편씩 녹음해요. 진행자가 좋아하는 흐름을 맞추면 청취자가 늘고, 다섯 번째 편부터는 사연도 들어와요. 🔗 친구 이어 주기로 서로 모르는 친구 둘을 소개하면, 좋아하는 게 겹칠 때 둘이 친구가 되고 나중에 서로 이야기를 꺼내요. 📒 가계부는 이번 주에 교통, 밥, 놀거리에 쓴 돈을 나눠 보여 주고, 주 예산을 지키면 알뜰 주간이 이어져요. 같이 놀며 알게 된 친구 취향은 📒 취향 노트에, 친구마다 함께한 일은 📖 우정 연대기에 쌓여요. 친한 친구와는 📔 교환일기를 주고받고, ✉️ 손편지 앱에선 함께한 추억을 골라 편지를 보내요. 목, 금요일엔 친구들 단톡방에 주말 투표가 올라오고 마지막 한 표는 내가 던져요.

Campus life RPG: befriend 32 characters, take exams, read library books, do team projects and undergrad research, decorate your dorm room, ride buses, the metro and Tashu bikes into Daejeon, and meet eight graduation requirements for the ending. Nights and weekends add a golden-bell quiz, a band, dorm cooking, night patrols, running routes, hackathons, a lake park flea market, surprise parties, helping friends move, heart-to-heart talks and a story about saving a station soup shop. In the city you can sing at a Yuseong coin karaoke, line up at a bakery, hike Bomunsan, trace the spots in an old roll of film, and spend a missed-last-bus night at a jjimjilbang. There is also a Dunsan photo booth, a dice game at a board game cafe, a bakery morning shift, city races against your rival, a bus driver's story, a hunt for old letters, and a day trip with each best friend. Weekends add kimchi-making at Noeun market, a Songchon calligraphy class and a Sunday dawn football shootout, and a grandpa at the Yuseong foot bath plays omok. You can save a used bookshop with a reading night, show your visiting parents around, and see friends off at the bus terminal. Volunteer as a guide at Uam Historic Park, or interview at a Gwanpyeong robotics startup, work four shifts and pitch at its demo day, then plan a delivery robot's routes through a Songchon apartment complex. August brings the Daejeon Midnight Festival on Jungang-ro, close friends invite you home for dinner, double-booked evenings can turn into a trio, and on exam eves you bring snacks to friends pulling all-nighters. The 📸 Stories phone app shows friends posting about what you did together, and 🎯 Today suggests what to do right now. Play yut with a friend at Lunar New Year, fetch a friend who missed the last bus at midnight, collect Daejeon taste stamps like kalguksu and spicy tofu stir-fry, walk the Gyejoksan red clay trail barefoot (forest concerts on weekends), give blood at a donation center or the campus blood bus, catch a movie and talk it over with a friend, and on clear nights focus the citizen observatory telescope on Saturn's rings. At the Gayang pottery studio you throw pieces on the wheel, pick them up from the kiln two days later and gift them to friends, and you can save the struggling studio with a little show. On weekends you memorize chants in the supporters' end at the Noeun stadium, and getting off in a city neighborhood sometimes means bumping into a friend who lives there. What you learn about friends piles up in the 📒 Taste notes phone app. Swap a 📔 exchange diary with a close friend, or help out at their parents' shop on a weekend. In October you staff a science festival booth answering kids' questions in plain words, and you can coach a close friend for a job interview and wait for the news. At Hanbat Arboretum you photograph twelve seasonal plants by picking the right framing, and in a weekend garden below Bomunsan you grow vegetables to share. At the end of each term, the friends you spent it with write you a 📜 rolling paper. Skate hand in hand at the Tanbang ice rink until you can glide backward, count an otter family with a guide at the Gapcheon wetland to protect their path, and cook your garden vegetables in the dorm kitchen. Repaint a faded mural with the neighbors in the hillside alley behind Daejeon Station, read picture books to kids on Saturday mornings at a little library in Gwanpyeong, guide lost shoppers to the right exit in the Eunhaeng-dong underground mall, find a successor for the puffed-rice grandpa at the Yuseong market, rebuild a side-dish grandma's rain-soaked recipe notebook by taste, bid for apples with hand signs at the Noeun dawn auction, form a quartet from lakeside neighbors in Doan, guide a gallery tour at the Dunsan museum, bring flowers when a close friend has a big day, and watch your favorite districts become your regular haunts with discounts. On New Year's Day, catch the first sunrise on Gyejoksan and make a resolution. Finish four city stories and the station throws you an honorary citizen party, and the 🗺️ Story map app shows every story by district. Daily Daejeon weather brings rain and snow: rainy-day pancakes with a friend, snowmen by the duck pond, a first-snow promise with your closest friend, rainbows after the rain, seasonal walks, Teachers' Day, Chuseok songpyeon and a Christmas secret santa. You can also hand friends bread, dishes and photos from your bag. The 🚏 City fun phone app shows what is open now. Weekends also bring a department sports league, a hometown friend's visits, MT trips, volunteering, city mystery cases and a secondhand market.
