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
