# 둔산 건물 수작업 모델

`daejeon-models.js`는 대전 도시 건물 덮어쓰기 공용 등록부이고, `daejeon-dunsan.js`는 그 위에 얹은 둔산 구역 파일이다.

## 구역 파일 만드는 법
```js
// index.html에서 daejeon-models.js 뒤, daejeon-buildings.js 앞(또는 아무 때나 대기열로)
window.KaistDaejeonModels.register({
  models: {"kr:..": {name, en, at:[위도,경도], minHeight, floors, height, build(c) { ... return 꼭대기높이; }}},
  heights: {"kr:..": {name, at, floors?, height?, appearance?: {wallColor, roofColor}}}  // 빠진 값은 지도값 그대로
});
// 등록부보다 먼저 실행될 수 있으면: (window.KaistCityOverrides ||= []).push({models, heights});
```
- `build(c)`: `c.p`(외곽선), `c.frame(ox,oz,각도)`로 지역 좌표틀을 얻어 `box`, `panel`, `grid`, `quad`, `sides`로 그린다. `KaistDaejeonModels.fit(p)`는 외곽선에 맞는 사각형(중심, 각도, 폭, 깊이).
- 별칭: `window.KaistCityModels`, `window.KaistDunsan`은 같은 객체.

## 둔산 구역
`daejeon-dunsan.js`는 둔산 도심의 주요 건물을 캠퍼스 `realism-*.js`처럼 건물마다 손으로 적은 모델로 바꾼다. 스트리밍 타일의 외곽선(보행 충돌)은 그대로 두고 그 위에 덩어리, 층, 창 리듬, 옥상을 그린다.

- 찾는 법: 지도 id(`kr:71:269:71` 등)로 먼저 찾고, 지도를 다시 만들어 id가 바뀌면 `at`(실제 위도, 경도)이 들어가는 외곽선을 찾는다. `minHeight`보다 낮은 외곽선은 건너뛴다. 그래서 대전 전체를 koreaworld 방식으로 다시 만들어도 같은 덮어쓰기가 그대로 붙는다.
- `models`: 모양까지 그리는 건물. `heights`: 기본 렌더러 모양에 높이와 층수만 실제 값으로 고치는 건물.
- 1층 높이: 도시 DEM에 지붕, 수목 높이가 섞여 큰 외곽선 밑에 둔덕이 생긴다. 모델 건물은 외곽선 둘레 표본의 하위 25% 높이에 1층을 둔다(캠퍼스와 같은 생각).
- 모델 건물에는 상가 간판 자동 배치(`daejeon-storefronts.js`)를 붙이지 않는다. 간판은 모델이 직접 그린다.
- 같은 시점 게임 화면: `node tests/run.js tests/dunsan-views.js /tmp/out [views.json]` (views.json은 `{name,lat,lon,heading,pitch,eye,fov}` 목록).

## 건물별 근거

| 건물 | 게임 이전 | 고친 값 | 근거 | 거리뷰 대조 |
| --- | --- | --- | --- | --- |
| 대전광역시청 | 36.5 m, 10층, 한 덩어리 | 지상 21층(21층 기계실), 쌍둥이 탑, 유리 코어, 톱니 기둥 저층부, 약 93 m | [대전시 건립개요](https://www.daejeon.go.kr/drh/DrhContentsHtmlView.do?menuSeq=1847), [층별 안내](https://www.daejeon.go.kr/drh/DrhContentsHtmlView.do?menuSeq=1848), [1999 한국일보](https://www.hankookilbo.com/news/article/199912090039096124) 화강석, 복층유리. 탑 평면은 Codex PR #114 판독값 | dunsan-01(2026-11-11, 36.349067,127.385330, 방위 350), dunsan-02(2026-11-11, 36.350412,127.386685, 방위 270) |
| 대전광역시의회 | 36.5 m, 10층 | 지상 4층, 19.5 m | 대전시 건립개요(의회동 4층) | 대기 |
| 정부대전청사 1~4동 | 95 m, 27층, 상가 모양 | 20층, 91.9 m, 층고 4.2 m(1층 5.4 m), 2x2 배치, 회색 | [위키백과](https://ko.wikipedia.org/wiki/정부대전청사), [1993 서울신문](https://www.seoul.co.kr/news/1993/09/08/19930908006003) | dunsan-03b(2026-11-10, 36.359693,127.385576, 방위 0): 베이지 석재, 면마다 작은 창 약 14칸, 모서리 홈, 꼭대기 깊은 세로 틈 |
| 캠코캐피탈타워 | 110 m, 31층, 상가 모양 | 21층, 109.05 m, 서쪽만 세 번 들인 단, 남쪽 3층 저층부와 유리 아케이드 지붕, 회백색 석재와 흰 틀 세로창, 퍼골라 왕관 | [나무위키](https://namu.wiki/w/캠코캐피탈타워), [정림건축](https://junglim.com/en/chungcheong-bank-hq/) | dunsan-06(2026-11-10, 36.357660,127.387397, 방위 0, 330). 자료의 서쪽 곡면 청색 유리는 거리뷰에서 옆 건물(kr:72:267:22 원통형 유리 탑)로 확인해 뺌 |
| 대전을지대학교병원 | 73 m, 21층, 단지 전체 한 덩어리 | 16층: 4층 저층부(청록 창틀), 동쪽 응급의료센터 차양, 회색 판넬 탑과 청록 띠, 양 끝 유리 계단실 | [데일리팜](https://m.dailypharm.com/user/news/286277) | dunsan-09(2026-11-11, 36.355295,127.382922, 방위 270). 탑 위치와 크기는 어림값 |
| 삼성생명 대전둔산빌딩 | 100 m, 29층 | 24층(높이만) | [건물 정보](https://safehomes.kr/risk-map/대전광역시/서구/둔산동/기타/building/삼성생명대전둔산빌딩/10731100201651) | 대기 |
| 사학연금 대전둔산회관 | 95 m, 27층 | 20층, 88 m(높이만) | [건물 정보](https://safehomes.kr/risk-map/대전광역시/서구/둔산동/기타/building/사학연금대전둔산회관/1073123298) | 대기 |
| 대전무역회관 | 79 m, 23층 | 18층(높이만) | [건물 정보](https://safehomes.kr/risk-map/대전광역시/서구/월평동/기타/building/대전무역회관/10731100197947) | 대기 |
| 갤러리아 타임월드 | 68.5 m, 20층, 창 있는 상가 모양 | 12층, 68 m, 은백색 꽃잎 외피(마름모 두 겹), 위쪽 가운데 성긴 격자, 짙은 회색 왕관 띠, 어두운 1층 | [나무위키](https://namu.wiki/w/갤러리아백화점 타임월드점), [CA PLAN 소개](https://parametric-architecture.com/urban-bloom-daejeon-galleria-department-store-by-ca-plan/) | dunsan-08(2026-11-11, 36.350910,127.378110, 방위 0) |

창 간격, 단 높이, 들임 폭, 색은 아직 공개 글 자료에서 추정한 임시값이다. 거리뷰 캡처는 저장소에 넣지 않고 촬영 지점과 날짜만 적는다. 같은 시점 게임 화면은 `tests/dunsan-views.js`로 찍는다(시야각은 거리뷰처럼 수평 90도).

## 다음 할 일
- 시청 남쪽 광장, 캠코타워 앞 등 큰 외곽선 둘레 DEM 둔덕(최대 약 10 m)이 저층부를 가린다. 지면 담당 작업에서 평탄화 필요.
- 아직 이름을 못 찾은 높은 건물: kr:70:267:79, kr:71:270:34, kr:72:270:27, kr:72:270:53, kr:72:268:10, kr:72:267:22.
- 법원종합청사, 검찰청, 대전경찰청, 서구청, 교육청: 위치만 확인, 층수와 모양은 거리뷰로.
