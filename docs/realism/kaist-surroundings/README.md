# KAIST 주변 동네 건물(궁동, 어은동)

캠퍼스 밖 궁동과 어은동 건물 일부를 캠퍼스 건물과 같은 입면 파이프라인(campus-realism.js)으로 옮겼다. 구역 파일이 `KAIST_REALISM.<구역>["osm:<id>"]`에 기록을 넣으면 world.js가 그 건물을 기존 동네 렌더러(district-buildings.js) 대신 캠퍼스 방식으로 그린다. 기록이 없는 건물은 예전 그대로다.

| 파일 | 범위 | 근거와 비교 |
| --- | --- | --- |
| `realism-hanbit.js` | 한빛아파트 34개 동(지도 조각 64개), Hanbit Plaza | [hanbit.md](hanbit.md) |
| `realism-eoeun.js` | 어은동 이름 있는 건물 7채, 상가와 다세대 338채(유형 함수) | [eoeun.md](eoeun.md) |
| `realism-gung-east.js` | 궁동 로데오거리와 대학로151번길 상가 19채, 층수 확인한 16채 | [gung-east.md](gung-east.md) |
| `realism-gung-west.js` | 궁동 서쪽 대학로 상가 빌딩 16채, 상가 74채, 다세대 104채 | [gung-west.md](gung-west.md) |

- 공용 도구: `realism-district-kit.js`(변 도구, 층별 입면, 1층 상가, 발코니, 평지붕). campus-realism.js의 `c.glazing`은 캠퍼스와 같은 창 인스턴스 메시에 창을 더한다.
- 근거: 층수와 준공연도는 건축물대장 요약 사이트, 벽색과 점포 구간은 `street-elevations.js`(2026-11 네이버 거리뷰 자동 판독), 상호는 상가 정보. 거리뷰 사진과 직접 대조하지 못한 외장재, 창 형식, 위층 간판, 옥탑은 추정이며 각 문서에 표시했다.
- 비교 화면: `tests/district-views.js`. 시점 파일에 `{"osm":"<id>","name":"이름"}`을 넣으면 그 건물을 N, E, S, W, 위에서 찍고 1.75m 기준 인물을 세운다.
  `VIEWS=views.json AREA=gung node tests/run.js tests/district-views.js <출력폴더>`
- 성능: 캠퍼스 파이프라인이 165m 칸마다 벽과 창 메시를 만들어 동네 쪽 그리기 호출이 시점에 따라 수 개에서 수십 개 늘었다. 거리별 단순화(LOD)는 아직 없다.
- 다음: 대전 전체 기본 지도를 새로 만든 뒤 공용 건물별 덮어쓰기 등록(KaistDaejeonModels)으로 옮기고, 거리뷰 캡처와 같은 시점 비교로 건물마다 맞춘다.
