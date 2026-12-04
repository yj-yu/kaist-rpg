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

## campus.json 스키마 (관악 RPG와 같음)
`origin [lon,lat]`, `bounds [x0,z0,x1,z1]`, `hm {n, v}`(북서에서 동쪽으로, 줄은 남쪽으로), `b` 건물 `{n,en,d,fl,h,hs,p,c,k,in,mat,col,rcol,osm}`, `r` 길 `{t,n,p,tu}`, `a` 면 `{t,n,p}`, `poi {t,n,en,c}`, `campus` 경계 다각형, `attr`.
저장 파일은 건물 번호(`d`)나 `osm` id로 건물을 가리킨다(배열 순서에 기대지 않기).

## 다음 할 일 (관악 RPG에서 효과 본 것 순서대로)
1. 그래픽: 랜드마크 전용 모델(본관 E14, 학술문화관 E9, 오리연못, 정문), 외벽 텍스처, 밤 창문, 하늘과 해 위치(대전 36.37N) — 그래픽 담당
2. 오리연못 거위, 오리 NPC와 "거위에게 길 비켜 주기" 같은 가벼운 이벤트
3. 셔틀(캠퍼스 순환), 식당 메뉴, 수업 시간표(공개 자료만)
4. 역할 고르기(학생, 대학원생, 교직원, 방문객)와 역할별 퀘스트
5. PWA(sw.js, manifest), 첫 화면 용량 예산 검사(tools/loadsize.js) — 관악 RPG에서 가져오기

## 2026-12-03 UI 및 시간대 이벤트
- 관악 원본 패널 모듈을 유지하며 KAIST 입력 해제, 이동 중 변환, 취소 복구를 연결. 기본 목표는 미니맵 아래, 대화 카드가 열리면 다른 HUD는 숨김. 위치 저장 키는 변경하지 않음.
- `campus-events.js`: 게임 시계 08–12시 커피, 12–18시 연구 노트, 18–24시 도서관 창작 이벤트. 실제 건물 방문 E로 시간대별 XP 지급. `kaist.campus-events.v1`에 보상 기록. 목표/퀘스트 메뉴 및 목적지 지도에 통합, 새 상시 패널 없음.
- 검증: 모듈 구문 및 이벤트 시간대/목적지/중복/일자/저장 모의 검증. 실제 WebGL 및 모바일 배치 검증은 별도 환경 필요. 다음: PR #40의 테스트 이관 후 중복 정리, #12와 #6 기반 콘텐츠의 충돌 확인.

- PR #40의 시계 테스트와 CI를 최신 main 규격에 맞춰 이관. 기존 그래픽의 `K.liveEnvironment`는 `campus-clock.js`가 제공하는 독립 시계 호환 API이며 실제 날씨를 요청하지 않음. 추가 `tests/campus-events.test.cjs`는 실제 시계 API 및 이벤트 보상의 저장 복원을 검사.

## 딸기파티 통합 (PR #12)
- 4단계 배달과 15초 딸기왕 타이밍 게임을 최신 관악식 목표/퀘스트/지도 메뉴에 연결. 기존 `kaist.strawberry.v1` 숫자 저장, 완료/챔피언 ID와 120/60 XP 유지. 3개 건물 실제 방문 및 잔디밭 근접 검증. 상시 패널과 신규 그래픽은 추가하지 않음.
- 기존 로어 `strawberry`의 실제 축제와 별개로 배달/미니게임은 창작. PR의 추가 역사 문장과 피크닉 소품은 이번 통합 범위에서 제외(별도 출처/그래픽 검토). 모의 회귀 테스트 17개 통과, CI 추가. 실제 WebGL/터치 테스트는 아직 필요.

## 넙죽이 공동연구
- `nupzuki-research.js`: 동료 넙죽이 선택 후 게임 날짜별 두 학과 건물 방문 및 연구 기록 퀴즈. 75 XP, 하루 한 번. 모든 연구 내용은 창작이며 실제 학과 활동을 주장하지 않음. 기존 지도와 퀘스트 UI 재사용, 상시 패널 추가 없음.
- 진행은 `kaist.nupzuki-research.v1`, 보상 날짜는 기존 RPG done에 추가되어 XP와 함께 저장됨. 동료 변경, 다른 건물, 차량, 사망, 거위 모드, 거리 및 날짜를 검사. 회귀 26 research checks passed.. 실제 브라우저 테스트 필요.
- 관악 최신 main 0f8ea669 기준 원본 ui-panels.js blob 568fbae0은 기존 이식 원본과 동일. #6은 waterbirds/player 및 로어 변경이 있어 최신 코드와 별도 통합 검사 필요.

- 2026-12-03: 지도 검색에 영어 이름 및 건물 번호 지원, 목표가 남아 있는데 탐험 완료 문구가 뜨던 조건 수정. 짧은 가로 터치 화면에서 상태판/목표 목록의 높이 제한 및 스크롤 추가. `tests/gwanak-goal-map.test.cjs`로 검색/빈 상태 분기 검사. 실제 화면 겹침은 브라우저 검증 필요.

## 2026-12-03 QUACKIST 회귀 수정 및 연구실
- main 4a5d2a6의 브라우저 CI 46977025945는 모션 줄이기에서도 시네마가 재생되는 동안 E를 눌러 임무가 시작되지 않은 테스트 순서 오류로 실패. 시네마 입력 격리, 건너뛰기 포커스, Esc 취소 및 재시작 브라우저 검사 추가. 실패 검사를 삭제하지 않음.
- 연구실(lab) 점령은 창작 군집 실험 결과 보고 퀴즈로 진행. 모든 결과와 조건 기록이 정답이며 기존 40 XP와 건물 ID 저장 유지. #36의 방향을 최신 main에 맞게 구현하되 원본 PR 전체를 병합한 것은 아님.
- 다음: 새 브라우저 CI 결과 확인, #30 보급과 도감, #28/#31 실제 입력 검증 이관. 지도/그래픽 미변경.

## 2026-12-03 군단 보급 (#30 부분 이관)
- 첫 3마리 무료, 4~5번째 동료 모집에 가상 보급 1개씩 사용. 식당 인증 후 8m 안 E로 최대 3개 충전, 반복 XP 없음. 인간 복귀/새로고침 때 보급 초기화, 기존 인증 저장 유지. 실제 야생 조류 먹이주기와 무관한 창작 규칙. 기존 hint에 보급 수만 추가. 지도/그래픽 미변경.
- 기존 임무 및 보급 모의 검사 73개 통과(커넥터 JS 실행, Node assert 호환 모의). #30의 추가 도감/그래픽은 별도 검토. 브라우저 CI 확인 필요.

## 2026-12-03 거위 탐색 안내
- 최근 main cdf1f813의 12m 수평 거리 수정 위에 기존 hint에서 빙의 가능 안내(데스크톱 G, 터치 거위 버튼), QUACKIST 메뉴에서 가장 가까운 빙의 가능 거위의 현재 위치 지도 표시. 이동하는 거위의 위치는 스냅샷이며 추적 마커 아님. 기존 건물 안내 유지, 새 패널 및 3D 그래픽 없음. 점프 중 키 입력도 실패 이유 안내. 기존 저장 변경 없음.
- 거리 경계, 오리 제외 및 회복/온라인/차량/점프 등 상태 회귀 검사 추가. 다음: #28/#31 실제 조이스틱과 평화 협정 테스트를 최신 UI에 맞춰 이관하고 CI 검증. #32 안내는 최신 main에 포함된 기능과 중복.

## 에타버스 공개 사진
- P 또는 카메라 버튼으로 현재 렌더링 화면을 촬영하고 확인 창의 올리기 버튼으로 공용 갤러리 `/photos`에 school=kaist로 전송한다. 닉네임과 설명은 선택, 삭제 토큰은 `univ.myphotos`에 보관한다. 기존 KAIST 서버와 별개이며 자동 업로드하지 않는다. `node tests/etaverse-photo.test.cjs`는 공용 규격 검사다.

## 캠퍼스 스토리 확장 (2026-12-04)
- `campus-stories.js`와 `content/campus-stories.json`: 90개 연계 퀘스트, 190단계, 지도상 번호 있는 교내 건물 95채 전부 연결. 기존 건물 E 카드와 목표/퀘스트 메뉴, 목적지 지도 사용. 한 번에 한 퀘스트 추적. 한/영, 선행조건, 선택지, 거리 확인, 저장 복구, XP 중복 방지. 렌더링과 프레임 루프 변경 없음.
- `kaist.campus-stories.v1`에 활성 ID와 단계 저장, 완료 표시는 기존 RPG done의 campus-story: 접두사로 XP와 같은 저장에 기록. 지도 W6 중복 번호는 OSM ID로 구별.
- `tests/campus-stories.test.cjs`: 실제 데이터의 모든 단계 1,623개 모의 검사 통과. 실제 브라우저 UI 시험은 별도 필요.

## 캠퍼스 모험 및 실내 오락실 (2026-12-04)
- 기존 90개 ID/단계를 유지하고 40개 3단계 스토리를 추가(총 130개, 310단계). 추리 10개, 모험 17개, 미니게임 연계 13개. 7개 모험에서 두 선택 모두 진행 가능하며 결정에 따른 대화 결과를 저장한다. 창작 범위를 명시한다.
- `campus-arcade-rules.js`: 13종의 순수 게임 규칙. 8개 기존 실내 로비에 `campus-arcade.js` UI 연결. 실제 roomAt과 실내 자산 ready 확인 뒤 E 또는 미니게임 메뉴로 시작한다. 입구 지도는 해당 room의 실제 개구부 좌표를 사용한다. 기존 3D 실내 모델 변경 없음.
- 규칙: 최초 12~18 XP, 이후 3~5 XP. 게임당 하루 2회, 전체 하루 반복 XP 30 한도. 첫 성공은 반복 보상 한도와 별개다. RPG done의 campus-arcade:v1에 날짜, 완료 횟수와 보상 기록을 XP와 같이 저장. 실패, 중단, 장소 이탈에는 XP 없음. 게임은 싱글 클라이언트 처리이며 서버 리더보드는 추가하지 않는다.
- `arcadeWin` 이벤트는 실제 실내의 게임 승리 시 발생. 스토리 엔진은 활성 단계의 게임/장소/room 일치 검증 후 다음 단계로 진행한다. `tests/campus-arcade.test.cjs` 2,266개 및 `tests/campus-stories.test.cjs` 2,544개 모의 검사 통과. 실제 브라우저 검사는 새 CI `campus-arcade.yml`에서 수행.

## 멀티플레이 입력 및 접속 안정화
- 접속 중 이름 칸을 비활성화하던 동작을 수정했다. 온라인에서 이름 변경 적용 버튼은 기존 방의 resume 토큰으로 다시 연결한다. 차량 탑승, 승하차, 쓰러짐 중에는 이름 변경을 제한한다. 이름은 공용 채팅과 여권에 맞춰 최대 12자로 정리한다. 자동 접속이 방 코드, 모달, 연결 재시도와 경합하지 않도록 보호하고 접속 취소 시 자동 접속을 끈다. 이미 동일한 방/이름/서버로 연결 중이면 중복 연결하지 않는다. 한글 IME 조합 중 Enter는 시작 선택을 실행하지 않는다. 오래된 소켓의 이벤트는 무시한다. 게임 그래픽, 이동 물리와 저장 형식은 변경하지 않았다. 테스트: tests/playtest.js (로컬 서버, 실제 브라우저 필요).

- 2026-12-04: 친구 방 자동 초대 복사를 해당 방의 접속 성공에만 연결. 잘못된 폼/접속 취소/실패 후 다른 방 링크가 복사되는 문제와 200ms 지연 경합 수정. `node tests/multiplayer-invite.test.cjs` (실제 메뉴 코드, 모의 DOM/연결 8개 검사). 실제 브라우저 클립보드 및 두 클라이언트 검사는 환경 제약으로 미실행.

- 2026-12-04: 공용 채팅 소켓이 연결되는 중 방 입장, 이름 변경, 방 이동 또는 퇴장을 하면 기존 hello가 유실되어 이전 방/이름이 남는 문제를 KAIST 연결 모듈의 chatOpen 재동기화로 수정. 공용 모듈 및 서버 변경 없음. `node tests/chat-room-sync.test.cjs`: 기존 실패 재현, 실제 채팅 및 연결 모듈의 모의 소켓 7개 검사 통과(커넥터 JS 실행). 실제 브라우저 및 두 클라이언트 검사 미실행.

- 2026-12-04: 멀티플레이 이름 칸의 IME Enter가 조합 종료 직후 기본 폼 제출로 이어질 수 있는 경로를 차단했다. isComposing, 229, 조합 상태를 확인하고 blur/close에서 남은 조합 상태를 해제한다. 기존 초대 검사에 9개 모의 DOM 검사를 추가(총 17개 통과, 이전 코드 실패 재현). 실제 OS 한글 IME와 모바일 브라우저는 미검증. 기존 저장 및 서버 규격 유지.
