# 대전 간선도로 단면

- 노선 단면: `content/daejeon/corridors.json`. 2026-12-11 네이버 거리뷰(Maps JS API v3 Panorama)로 노선마다 2~3지점, 두 방향을 보고 적었다. 항목마다 `evidence`에 파노라마 id, 촬영일, 게임 좌표가 있다. 값은 노선에서 가장 흔한 단면이라 구간마다 다를 수 있다(다음 할 일: 구간별 덮어쓰기).
- 타일 도로 매칭: `python3 tools/build_daejeon_corridors.py`. 입력 `data/raw/daejeon-major-roads.json`은 Overpass(motorway~tertiary, tags와 geom)로 받는다(© OpenStreetMap contributors, ODbL). 깃에 올리지 않는다.
- 캡처 원본은 저장소에 넣지 않는다(프로젝트 공유 폴더 streetview/roads).

## 아는 차이 (공용 도로 코드 쪽)
- 타일 도로 폭이 28m에서 잘려 한밭대로(편도 5차로 + 분리대, 실제 약 40m 차도) 같은 큰길이 좁다.
- 둔산지하차도 같은 지하차도와 옆 차로 구분이 없다.
- 가을 거리뷰 기준 수종: 계룡로 은행, 한밭대로 메타세쿼이아, 대덕대로 남쪽 버즘나무와 느티.
