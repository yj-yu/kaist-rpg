# 대전 시내 지도

기존 KAIST, 어은동, 궁동의 정밀 지도를 기준으로 바깥을 확장한다. 같은 좌표계에서 대전 시내로 걸어가거나 차량을 운전할 수 있다. 처음 이동하는 쪽의 500m 타일부터 읽고, 멀어진 타일의 메시를 해제한다. 현재 표시 범위는 대전시가 공표한 동서남북 끝점을 포함하는 사각형이다. 인접 시군의 일부가 함께 보인다. [대전광역시 위치](https://www.daejeon.go.kr/drh/DrhContentsHtmlView.do?menuSeq=2033)

- 기본 게임용 타일에는 건물 145,953동과 원본 도로 레코드 24,933개를 담았다. 보강 후 집계는 공개 데이터의 index.json에 기록한다. 타일 경계에서 나뉜 도로 조각은 36,970개다. 타일을 나누기 전과 후의 도로 개수는 집계 기준이 다르다.
- KoreaWorld의 실제 건물 외곽선, 높이, 도로 중심선, 폭을 사용한다. 관악 RPG의 창문 띠, 상가 저층부, 도로 차선과 보도 표현을 참고해 대전용 외관을 구성했다.
- 지형은 25m 간격 높이 격자와 ESA 토지피복 색으로 생성한다. 기존 정밀 지도 경계의 외부 90m에서 높이를 연결한다. 미니맵도 현재 불러온 대전 타일의 도로와 외곽선을 그린다.
- 12개 동네의 실제 위치 25곳을 독립적으로 확인해서 원본 길과 건물의 400m 이내 기하를 자동 검사한다. 위치 확인은 주변 기하의 존재와 좌표를 점검한다.

## 재생성

Git, Python 3, Pillow가 필요하다. KoreaWorld 체크아웃은 브랜치마다 달라지는 원본을 고정하기 위해 지정 커밋을 사용한다. 다음 명령에서 작업용 경로는 필요에 따라 바꿀 수 있다.

```sh
git clone --filter=blob:none --no-checkout https://github.com/yj-yu/koreaworld-rpg.git ../koreaworld-reference
git -C ../koreaworld-reference fetch --depth=1 origin 1bead1e4679fa0e8941d913acea26faf318873a3
git -C ../koreaworld-reference checkout --detach FETCH_HEAD
python tools/import_daejeon_chunks.py ../koreaworld-reference --workers 12 --output ../daejeon-staging
python tools/audit_daejeon_chunks.py ../daejeon-staging
python tools/check_daejeon_neighborhoods.py ../daejeon-staging
python tools/build_daejeon_terrain.py ../daejeon-terrain --cache ../daejeon-dem-cache
python tools/build_daejeon_landcover.py ../koreaworld-reference ../daejeon-terrain/terrain.json ../daejeon-landcover
python tools/pack_daejeon_map.py ../daejeon-staging ../daejeon-terrain ../daejeon-landcover content/daejeon
```

GitHub Actions의 Daejeon source audit는 건물과 도로 매크로 18개만 희소 체크아웃한다. 위 명령은 이해하기 쉽도록 전체 고정 리비전을 체크아웃한다. 저장 위치나 충돌 회귀를 확인할 때 기존 지도만 보려면 `?city=off`를 사용한다.

## 빠진 건물과 상점 간판

대전 행정경계 안에서 Geofabrik의 OpenStreetMap과 Overture 외곽선을 기본 지도와 대조한다. 기존 건물과 차도에 겹치는 후보는 제외한다. 확인된 건물 재료, 외벽색과 지붕 모양은 건물 외관에 반영한다. 높이 기록이 없는 추가 건물은 층수나 기본 높이로 그린다. [Geofabrik 대한민국 자료](https://download.geofabrik.de/asia/south-korea/) [Overture 건물 안내](https://docs.overturemaps.org/guides/buildings/)

소상공인시장진흥공단 상가 정보의 상호와 좌표에서, 건물과 도로를 함께 찾을 수 있는 기록을 도로 쪽 벽에 배치한다. 간판의 글자는 기록된 상호이며, 높이·바탕색·벽에서의 위치는 추정한다. 실제 로고나 거리 사진은 사용하지 않았다. [소상공인시장진흥공단 상가 정보](https://www.data.go.kr/data/15083033/fileData.do)

기본 타일을 생성한 뒤 다음 명령으로 보강한다. Python에 osmium, Shapely, fonttools, Brotli가 필요하다. 간판용 폰트와 라이선스는 Google Fonts 저장소의 Noto Sans KR 디렉터리에서 가져온다. 생성물의 index.json에 원본 추출물의 SHA-256과 실제 집계를 기록한다. [Noto Sans KR](https://github.com/google/fonts/tree/main/ofl/notosanskr)

```sh
curl -fLO https://download.geofabrik.de/asia/south-korea/south-korea-261210.osm.pbf
overturemaps download --release 2026-11-18.0 --bbox=127.215,36.174,127.563,36.515 -f geojsonseq --type=building -o overture-daejeon.geojsonseq
python tools/fill_daejeon_buildings.py south-korea-261210.osm.pbf --overture overture-daejeon.geojsonseq --release 2026-11-18.0
python tools/build_daejeon_storefronts.py ../daejeon-staging
python tools/build_daejeon_sign_font.py 'NotoSansKR[wght].ttf' OFL.txt
python tools/audit_daejeon_storefronts.py
```

## 낡은 외곽선 바꾸기

채우기 단계는 빈 자리에만 건물을 더하므로 재개발된 터의 옛 건물과 공사 중에 측량된 낮은 층수가 남는다. 채우기와 간판 배치 뒤에 `tools/refresh_daejeon_footprints.py`를 돌려 OSM 출처 Overture 외곽선으로 바꾼다. 옛 작은 건물 여럿을 덮는 새 건물, 이름 있는 증축 건물, 여러 동으로 나뉜 건물, 같은 외곽선에서 층수가 훨씬 높은 건물만 고치고, 낮은 새 외곽선 안에 높은 옛 동이 있으면 저층부만 더한다. 거리뷰로 보고된 곳(도안 센트럴 아이파크, 대전 아이파크시티 1, 2단지, 갑천2 트리풀시티 엘리프, 대전 이스포츠경기장)은 도구 안의 `CURATED` 목록에 출처와 함께 고친다. 갑천2 트리풀시티 엘리프는 외곽선 자료가 없어 공고의 동 수와 층수로 단지 경계 안에 추정 배치했다(`est:` id). 바뀐 건물의 간판은 새 벽으로 옮기고, 건물 용도 단서는 다시 만든다.

```sh
python tools/build_daejeon_building_meta.py fetch 2026-11-18.0 ../daejeon-overture
python tools/refresh_daejeon_footprints.py --buildings ../daejeon-overture/buildings.parquet --land-use ../daejeon-overture/land_use.parquet --release 2026-11-18.0 --report ../refresh.json
python tools/build_daejeon_building_meta.py build ../daejeon-overture
python tools/audit_daejeon_storefronts.py
```

## 브라우저 검증

`node tests/run.js tests/daejeon-browser.js <출력폴더>`로 대전시청 데스크톱과 대전역 모바일 화면을 검사한다. 저장 좌표 복원, 실제 위치의 건물 충돌, 인근 도로와 고도, 대전시청 차량 승차 및 주행, 새 건물의 충돌과 상호 간판의 한글 표시를 확인한다. 데스크톱 PC에서 모바일 뷰포트를 에뮬레이션한다.

## 원본 및 정밀도

- 건물은 국토교통부 VWorld와 Overture Maps, 도로는 행정안전부 주소정보 데이터를 포함한다. 원본 자료의 KOGL Type 1, ODbL-1.0 및 CDLA-Permissive-2.0 표기는 상류 문서에서 확인할 수 있다. [KoreaWorld 원본 및 라이선스](https://github.com/yj-yu/koreaworld-rpg/blob/1bead1e4679fa0e8941d913acea26faf318873a3/docs/ASSETS.md)
- 가져오기 코드가 참고한 KoreaWorld 디코더의 저작권은 Youngjae Yu and SeoulWorld RPG Contributors에 있다. [MIT 라이선스](https://github.com/yj-yu/koreaworld-rpg/blob/1bead1e4679fa0e8941d913acea26faf318873a3/LICENSE)
- 지도 고도는 AWS Terrain Tiles의 Terrarium을 리샘플링한 값이다. 토지피복은 © ESA WorldCover project 2021이며, ESA WorldCover 컨소시엄이 처리한 수정 Copernicus Sentinel 2021 데이터를 포함한다. [AWS Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) [ESA 데이터](https://esa-worldcover.org/en/data-access) [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)

원본 건물 한도 440동에 도달한 타일은 최소 65개다. 건물 일부 높이와 외관, 차선·보도 배치, 교량 높이는 추정값이다. 하천과 호수의 토지피복은 지표 색상에 반영된다. 세밀한 물가 충돌, 도로명과 교통 AI 노선은 후속 작업이다. 지도 원본에 모두 빠진 건물, 개별 점포의 실측 입면과 간판 형태는 별도 자료가 필요하다.
