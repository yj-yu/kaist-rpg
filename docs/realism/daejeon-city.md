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

## koreaworld 기반 층(지붕 색, 높이, 층 띠, 가로)

KoreaWorld RPG의 서울 처리 방식(fill-building-heights, sample-rooftop-colors, 1층 상가 띠)을 대전 전체(KAIST 본원 제외)에 적용한 기반 층이다. 구역 스레드의 건물별 덮어쓰기(daejeon-models.js 등록부)가 언제나 먼저다.

- 지붕 색: `tools/build_daejeon_roof_colors.py`가 Esri World Imagery z17 타일(약 1 m/px)에서 건물마다 외곽선 1 px 안쪽 화소를 모아 그림자와 반사를 뺀 중앙값을 잡는다. 정사 보정이 안 된 사진이라 높은 건물은 지붕이 밀려 있어서, 약 4 km 구역마다 지붕 안 색이 가장 고른 기울기를 찾아 건물 높이만큼 옮겨 표본을 뜬다. 결과는 `content/daejeon/roofs/<타일>.json`(건물 id별 16진수 세 자리)이고 사진은 저장소에 넣지 않는다. 지도 태그의 지붕 색이 있으면 그것이 먼저다. `?roofs=off`로 끌 수 있다.
- 높이: 원본 높이는 VWorld 층수 기반 실측이다. 빈틈 보강으로 더한 OSM, Overture 건물 가운데 높이 자료가 없던 것만 `tools/fill_daejeon_heights.py`가 같은 용도, 같은 넓이 구간의 반경 80 m 실측 건물 중앙값(없으면 대전 전체 중앙값)으로 바꾸고 heightSource에 추정임을 남긴다. 도로명주소 건물 층수(juso)는 이 작업 환경에서 받을 수 없어 쓰지 않았다.
- 층 띠: 상가, 사무, 관공서의 1층은 4.2 m 띠(가게 천장고 + 간판 띠)이고 위층이 남은 높이를 나눈다. 앞면 1층은 약 6 m 가게 칸마다 색 간판 띠, 일부는 흔한 업종 간판. 실제 상호 간판은 소상공인 자료에서 가까운 것부터 데스크톱 64개, 휴대폰 16개.
- 가로수(거리뷰 조사): 은행, 벚, 이팝, 메타세쿼이아의 수관 아래를 3.5~4 m 비우고 은행과 메타세쿼이아를 좁은 원뿔꼴로. 이름 없는 길의 수종 비율은 은행, 느티 위주.
- 후퇴 공간(`daejeon-setbacks.js`): 아파트 단지와 학교 면이 보도 뒤에 붙는 곳은 벽돌 기둥 + 철제 살 울타리, 관청, 사무, 학교 건물의 길 쪽 앞마당은 회양목 생울타리. 가까운 타일만, 타일당 그리기 호출 둘. `?setbacks=off`로 끌 수 있다.

```sh
# z17 타일 목록을 만들어 /tmp/esri/17/{x}/{y}.jpg로 내려받은 뒤
python3 tools/build_daejeon_roof_colors.py --imagery /tmp/esri
python3 tools/fill_daejeon_heights.py   # 타일을 고치고 index.version을 다시 계산한다
```

## 거리의 차와 보행자

`daejeon-street-life.js`가 플레이어 둘레(데스크톱 220 m, 휴대폰 140 m)에 차와 보행자를 둔다. 대전 전체 유동인구 원자료는 공개된 것이 없어서(공공데이터포털에는 서구 행정동별 성별, 연령 비율뿐) 다음으로 대신한다.

- 시간대: 대전교통공사 1호선 역별 시간대별 승하차 인원(2026년 1~11월)의 평일, 주말 평균 곡선. 역 300 m 안은 그 역의 승하차 인원에 비례해 더 붐빈다. `python3 tools/build_daejeon_footfall.py <내려받은 csv>`로 `content/daejeon/life/footfall.json`을 만든다.
- 동네: 타일의 상가 수, 버스 정류장 수, 보도 뒤 땅 쓰임(광장, 공원, 주거, 공업).
- 차: 도로 등급별 방향당 첨두 교통량(추정)을 속도로 나눈 밀도. 교통량 파일(`footfall.json`의 `traffic` 항목이 가리키는 파일, 도로 id별 시간대 교통량과 속도)이 있으면 그것을 쓴다. 앞차 간격을 지키고 플레이어 앞에서 선다. 신호는 아직 따르지 않는다.
- 그리기 호출 2(사람, 차 InstancedMesh). `?life=off`로 끈다.
## 골목과 가게 앞 살림살이

`daejeon-street-clutter.js`(koreaworld sidewalk-boards, alley-pots, roof-life에 해당): 상가정보 가게 앞 보도의 A자 입간판, 좁은 길에 붙은 단독, 다세대 주택 벽 앞 화분과 스티로폼 텃밭, 평지붕 주택 옥상의 빨래 건조대와 장독대, 폭 5 m 넘는 주거 도로 한쪽의 골목 주차. 개수와 자리는 추정이고 가까운 타일만 타일당 그리기 호출 하나. `?clutter=off`로 끈다. 옥상 자리는 `daejeon-buildings.js`가 건물에 남기는 `roof`, `roofY`, `frame`을 읽는다.
## 먼 풍경

`daejeon-overview.js`가 아직 불러오지 않은 타일 자리에 높이 15 m 넘는 건물(휴대폰은 25 m)을 돌린 상자로 그린다(InstancedMesh 하나, 지붕은 항공사진 표본 색). 자료는 `python3 tools/build_daejeon_overview.py`가 타일과 지붕 색에서 만드는 `content/daejeon/overview.bin`(약 230 KB, 시내에 처음 들어갈 때 받음). 큰길(고속도로, 간선, 보조간선, 폭 7 m 넘는 tertiary)도 `tools/build_daejeon_overview_roads.py`가 만드는 `overview-roads.bin`(약 150 KB)으로 같은 자리에 바닥 띠로 그려 먼 곳이 비어 보이지 않게 한다. 다리는 양 끝을 잇는 띠 하나뿐이고 다리 모델은 `daejeon-roads.js` 몫. 타일이나 지붕 색을 다시 만들면 둘 다 다시 만든다. `?overview=off`로 끈다.

## 하천 둔치

`daejeon-rivers.js`가 Overture water 면(`content/daejeon/green`) 둘레 가운데 타일 경계가 아닌 변을 따라 돌 호안 둑(물가에서 3.2 m, 0.9 m 높이, 바깥 풀 비탈), 물가 9 m 바깥 둔치의 붉은 자전거길과 흰 점선, 물가 안쪽 갈대 무리(데스크톱, 철 따라 색)를 얹는다. 8000 m² 넘는 물 면만 하천으로 보고 작은 못은 1.5 m 돌띠만 두른다. 대청호 쪽(x > 9 km)은 건너뛴다. 물 면 셰이더(daejeon-ground-layer.js)는 물결이 흐르고 반짝이며, 거친 정도를 올려 비스듬히 볼 때 하늘색으로 하얗게 뜨지 않게 했다. 다리 상판과 교각은 `daejeon-roads.js` 몫이다. 캠퍼스의 먼 들판 판(world.js, y = -2)은 시내에 있는 동안 -60으로 내려 낮은 하천 골짜기를 덮지 않게 한다. `?rivers=off`로 끈다.
## 실제 상호 전부(글자 아틀라스)

가까운 128곳(휴대폰 24곳)은 `daejeon-storefronts.js`가 간판마다 캔버스에 그리고, 그 밖의 상가정보 간판은 `daejeon-sign-atlas.js`가 글자 조각으로 짓는다. 상호에 쓰인 글자가 1400자 남짓이라 1024 px 캔버스 하나(26 px 칸)에 처음 보는 글자부터 그려 넣고, 상세 타일마다 간판 바탕과 글자 사각형을 메시 하나로 묶는다. 벽에서 15 cm라 18 cm인 캔버스 간판이 바로 앞을 덮는다. 휴대폰은 1층 간판만. `?signatlas=off`로 끈다.

## 바닥 정사영상

`daejeon-ortho.js`는 `content/daejeon/ortho/index.json`에 있는 타일의 지형 바닥(daejeon-ground)에 국토지리정보원 정사영상을 입히고, 그 타일의 그림 바닥 면(daejeon-ground-layer.js)은 감춘다. 사진은 `python3 tools/build_daejeon_ortho.py 도엽.tif ...`로 타일마다 512 px JPEG(약 80 KB)로 만든다. 지금은 둔산, 엑스포 일대 도엽 하나(20타일)만 있다. 사진 속 나무와 높은 건물의 기운 모습이 바닥에 남는 것이 한계. `?ortho=off`로 끈다.
