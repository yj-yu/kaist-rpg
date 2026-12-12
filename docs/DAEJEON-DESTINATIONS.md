# 대전 권역별 도보 구간

`content/daejeon/destinations.json`의 12개 장소는 해당 생활권 안에서 실제 도로 중심선을 따라 이웃 데이터 타일까지 걸어볼 수 있는 게임 진입점이다. 장소마다 첫 법정동 내부 대표점 근처를 찾았다. 대전역은 먼저 공개된 시범 진입점과 세 도로 꼭짓점을 유지했다. `station-market`은 권역 ID, 기존 `daejeon-station`은 시범 입장의 ID다.

| 권역 | 진입 타일 → 마지막 타일 | 구간 길이 |
| --- | --- | ---: |
| 유성 도심 | 64,269 → 64,268 | 195.2m |
| 노은 | 60,265 → 60,266 | 247.8m |
| 도룡/신성 | 71,262 → 70,262 | 181.4m |
| 관평/전민 | 72,253 → 73,253 | 101.8m |
| 둔산/탄방 | 72,269 → 73,269 | 448.9m |
| 월평/갈마 | 66,270 → 65,270 | 102.9m |
| 도안/관저 | 65,276 → 65,275 | 607.5m |
| 대흥/은행/선화 | 78,276 → 78,275 | 267.5m |
| 대전역/중앙시장 | 80,273 → 80,274 | 279.4m |
| 용전/가양 | 80,269 → 80,268 | 217.8m |
| 대덕/송촌 | 82,267 → 82,266 → 81,266 | 232.9m |
| 중구 남부/외곽 | 72,279 → 73,279 | 409.4m |

각 구간은 지정 법정동 경계 내부에 있고 원본 도로의 연속된 꼭짓점을 사용한다. 지도에서 빈 타일이나 모서리 하나만 맞닿는 타일 구간을 제외했다. 엔진의 캠퍼스·궁동·어은동 보호 마스크, 지역 지형과 기존 지형의 이음부, 원본 건물 폴리곤까지의 거리도 검사했다. 도로 폭 3m 이상, sourceFlags 0, 고속도로 제외, 건물 이격 2m 이상, 2m 이하 간격으로 샘플링한 게임 지형 경사 25% 이하를 게임 진입점 기준으로 적용했다. 연구 자료의 단순화와 수록 한계가 있어 현장의 보도·횡단보도·교통 안전성은 별도 확인이 필요하다.

`x`, `z` 및 `route.points`는 게임 미터 좌표다. `roadId`는 출발점이 실린 도로이고 `route.roadIds[i]`는 i번째 선분의 원본 도로다. `route.tiles`는 도로 선분이 통과한 데이터 타일 순서다. 도로가 들어 있는 파일과 실제 선분이 통과한 타일은 다를 수 있다. `clearanceAtLeastM`는 전체 가져오기 자료의 건물 외곽선에 대한 보수적 하한(계산 상한 30m)이다. `groundMinM`, `groundMaxM`는 지형의 기준 해발 높이, `maxSampledGrade`는 높이 변화량을 수평 길이로 나눈 값이다.

이 12개 구간은 각각 해당 권역에서 출발한다. 서로 다른 권역을 잇는 두 구간의 검증은 아래에 별도로 기록했다.

## 재현

Python GDAL/GEOS와 Node.js가 필요하다. KoreaWorld 원본 리비전은 `1bead1e4679fa0e8941d913acea26faf318873a3`이다. 가져오기를 마친 디렉터리와 고정한 권역 경계 GeoJSON을 입력한다. 빌드 시에만 읽는 도구와 원본 지도 파일은 게임 로딩 시 요청되지 않는다.

```sh
python3 tools/build_daejeon_destinations.py /path/to/full-city /path/to/priority-regions.geojson /tmp/destinations.json
diff -u content/daejeon/destinations.json /tmp/destinations.json
DAEJEON_CITY_DATA=/path/to/full-city node tests/run.js tests/daejeon-destination-walks.js
```

- 도로 중심선 출처는 행정안전부 도로명주소 전자지도(KOGL 제1유형), 건물·지도는 KoreaWorld의 출처 고지를 따른다. [KoreaWorld 고정판](https://github.com/yj-yu/koreaworld-rpg/tree/1bead1e4679fa0e8941d913acea26faf318873a3/public/korea) / [게임 지도 고지](../content/daejeon/ATTRIBUTION.md)
- 우선권역 법정동은 국가공간정보포털(V-World), 공공데이터포털, KnellBalm/kr-admin-geojson 경계의 프로젝트 합성본이다. [사용한 경계](https://github.com/yj-yu/kaist-rpg/blob/6562513bbedccfcce41a6e560d0110f11fb2dee3/data/daejeon/priority-regions.geojson) / [출처와 가공 방식](https://github.com/yj-yu/kaist-rpg/blob/6562513bbedccfcce41a6e560d0110f11fb2dee3/data/daejeon/priority-sources.md)
- 지역 지형은 게임에 배포되는 DEM과 런타임의 삼각 보간을 사용했다. [DEM 제작 과정 및 고지](../content/city/daejeon-dem.md)

## 권역 간 도보 구간

`content/daejeon/cross-area-walks.json`은 별도로 확인한 네 구간이다. 출발과 도착은 서로 다른 제작 권역의 법정동 안에 있다. 도시 선택 화면의 **권역 간 도보 구간**에서 출발할 수 있다. 구간에 필요한 청크를 모두 제공하는 빌드에서만 표시한다.

| 출발 권역 → 도착 권역 | 게임 보행 거리 | 양끝의 권역 경계 안쪽 거리 | 양끝에서 해당 권역 기본 입장점까지의 직선 거리 |
| --- | ---: | --- | --- |
| 노은 → 유성 도심 | 347.5m | 135.7m / 138.1m | 726.8m / 1,859.7m |
| 둔산/탄방 → 월평/갈마 | 569.6m | 306.9m / 225.4m | 1,093.4m / 2,009.3m |
| 대덕/송촌 → 용전/가양 | 487.6m | 290.6m / 157.7m | 1,092.2m / 452.0m |
| 대전역/중앙시장 → 대흥/은행/선화 | 579.4m | 259.7m / 268.2m | 373.2m / 665.3m |

원본 도로의 이웃 꼭짓점을 이어서 걸었고, 다른 도로로 넘어가는 곳은 원본 0.1m 좌표가 정확히 일치했다. 노은에서 유성 도심까지는 세 청크의 15개 도로 꼭짓점을 지난다. 이 구간의 도로 최소 폭은 3.4m이고, 가장 가까운 건물 외벽까지 4.3m 이상 떨어져 있다. 둔산과 대덕 출발 구간의 도로 최소 폭은 각각 26.0m와 17.3m, 건물까지의 최소 이격 하한은 24.1m와 13.9m였다. 지형·보호 구역 검사는 권역 내 경로와 동일하다. 앞의 세 구간은 스트리밍 자료 전체에서 플래그가 있는 교량 도로의 차도 반폭에 1m를 더한 범위를 피했다. 원천 자료의 교량 플래그는 교량 위치로부터 추정한다. 원천에 터널이나 모든 입체교차의 실제 층 데이터가 있는지는 확인할 수 없다. [원천 도로 생성기](https://github.com/yj-yu/koreaworld-rpg/blob/1bead1e4679fa0e8941d913acea26faf318873a3/scripts/build-korea-roads.mjs#L269-L272)

대전역 출발 구간은 원본 도로 3개와 청크 3개를 지난다. 도로 중심선에서 건물까지는 2.6m 이상이고 최소 도로 폭은 10.8m다. 중간의 45.4m 구간에는 원천의 교량 추정 플래그가 있다. 진입과 이탈은 도로 양끝의 동일 좌표에서만 일어나며, 도면에서 교차하는 두 도로로 갈아타지 않는다. 보행 높이는 게임 DEM에 따르고, 교량 상판과 교차 도로 사이의 실제 높이 차이는 미측정이다.

```sh
python3 tools/build_daejeon_cross_area_walks.py /path/to/full-city /path/to/priority-regions.geojson /tmp/cross-area-walks.json
diff -u content/daejeon/cross-area-walks.json /tmp/cross-area-walks.json
DAEJEON_CITY_DATA=/path/to/full-city node tests/run.js tests/daejeon-cross-area-walks.js
```
