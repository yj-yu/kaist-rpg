# 둔산 건물 수작업 모델

`daejeon-dunsan.js`는 둔산 도심의 주요 건물을 캠퍼스 `realism-*.js`처럼 건물마다 손으로 적은 모델로 바꾼다. 스트리밍 타일의 외곽선(보행 충돌)은 그대로 두고 그 위에 덩어리, 층, 창 리듬, 옥상을 그린다.

- 찾는 법: 지도 id(`kr:71:269:71` 등)로 먼저 찾고, 지도를 다시 만들어 id가 바뀌면 `at`(실제 위도, 경도)이 들어가는 외곽선을 찾는다. `minHeight`보다 낮은 외곽선은 건너뛴다. 그래서 대전 전체를 koreaworld 방식으로 다시 만들어도 같은 덮어쓰기가 그대로 붙는다.
- `models`: 모양까지 그리는 건물. `heights`: 기본 렌더러 모양에 높이와 층수만 실제 값으로 고치는 건물.
- 1층 높이: 도시 DEM에 지붕, 수목 높이가 섞여 큰 외곽선 밑에 둔덕이 생긴다. 모델 건물은 외곽선 둘레 표본의 하위 25% 높이에 1층을 둔다(캠퍼스와 같은 생각).
- 모델 건물에는 상가 간판 자동 배치(`daejeon-storefronts.js`)를 붙이지 않는다. 간판은 모델이 직접 그린다.
- 같은 시점 게임 화면: `node tests/run.js tests/dunsan-views.js /tmp/out [views.json]` (views.json은 `{name,lat,lon,heading,pitch,eye,fov}` 목록).

## 건물별 근거

| 건물 | 게임 이전 | 고친 값 | 근거 | 거리뷰 대조 |
| --- | --- | --- | --- | --- |
| 대전광역시청 | 36.5 m, 10층, 한 덩어리 | 지상 21층(21층 기계실), 쌍둥이 탑 + 5층 저층부, 약 93 m | [대전시 건립개요](https://www.daejeon.go.kr/drh/DrhContentsHtmlView.do?menuSeq=1847), [층별 안내](https://www.daejeon.go.kr/drh/DrhContentsHtmlView.do?menuSeq=1848), [1999 한국일보](https://www.hankookilbo.com/news/article/199912090039096124) 화강석, 복층유리. 탑 평면은 Codex PR #114 판독값 | 대기 |
| 대전광역시의회 | 36.5 m, 10층 | 지상 4층, 19.5 m | 대전시 건립개요(의회동 4층) | 대기 |
| 정부대전청사 1~4동 | 95 m, 27층, 상가 모양 | 20층, 91.9 m, 층고 4.2 m(1층 5.4 m), 2x2 배치, 회색 | [위키백과](https://ko.wikipedia.org/wiki/정부대전청사), [1993 서울신문](https://www.seoul.co.kr/news/1993/09/08/19930908006003) | 대기 |
| 캠코캐피탈타워 | 110 m, 31층, 상가 모양 | 21층, 109.05 m, 세 번 들인 단, 퍼골라 왕관, 서쪽 곡면 청색 유리, 화강석과 촘촘한 세로창 | [나무위키](https://namu.wiki/w/캠코캐피탈타워), [정림건축](https://junglim.com/en/chungcheong-bank-hq/) | 대기 |
| 대전을지대학교병원 | 73 m, 21층 | 16층, 70 m(높이만) | [데일리팜](https://m.dailypharm.com/user/news/286277) | 대기, 외곽선이 단지 전체라 모양 작업 필요 |
| 삼성생명 대전둔산빌딩 | 100 m, 29층 | 24층(높이만) | [건물 정보](https://safehomes.kr/risk-map/대전광역시/서구/둔산동/기타/building/삼성생명대전둔산빌딩/10731100201651) | 대기 |
| 사학연금 대전둔산회관 | 95 m, 27층 | 20층, 88 m(높이만) | [건물 정보](https://safehomes.kr/risk-map/대전광역시/서구/둔산동/기타/building/사학연금대전둔산회관/1073123298) | 대기 |
| 대전무역회관 | 79 m, 23층 | 18층(높이만) | [건물 정보](https://safehomes.kr/risk-map/대전광역시/서구/월평동/기타/building/대전무역회관/10731100197947) | 대기 |
| 갤러리아 타임월드 | 68.5 m, 20층 | 12층, 70 m(높이만). 2020년 꽃잎 철판 외피 약 5,750개는 거리뷰 대조 뒤 | [나무위키](https://namu.wiki/w/갤러리아백화점 타임월드점), [CA PLAN 소개](https://parametric-architecture.com/urban-bloom-daejeon-galleria-department-store-by-ca-plan/) | 대기 |

창 간격, 단 높이, 들임 폭, 색은 아직 공개 글 자료에서 추정한 임시값이다. 거리뷰 캡처(`/mnt/project-files/streetview/`)가 오면 같은 시점 게임 화면과 나란히 놓고 고친다.

## 다음 할 일
- 시청 남쪽 광장, 캠코타워 앞 등 큰 외곽선 둘레 DEM 둔덕(최대 약 10 m)이 저층부를 가린다. 지면 담당 작업에서 평탄화 필요.
- 아직 이름을 못 찾은 높은 건물: kr:70:267:79, kr:71:270:34, kr:72:270:27, kr:72:270:53, kr:72:268:10, kr:72:267:22.
- 법원종합청사, 검찰청, 대전경찰청, 서구청, 교육청: 위치만 확인, 층수와 모양은 거리뷰로.
