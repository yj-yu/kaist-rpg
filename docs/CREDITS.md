# 지도와 지면 그래픽 출처

| 게임 자료 | 제작자와 원본 | 게임에서 사용한 내용 |
| --- | --- | --- |
| 건물·길·보행로·경기장·수면 외곽 | © OpenStreetMap contributors, [ODbL 1.0](https://www.openstreetmap.org/copyright) | 게임 좌표로 변환한 중심선, 다각형, 교통·포장·식재 태그 |
| 근접 외벽의 벽돌과 석재 | Poly Haven, [Brick Wall 09](https://polyhaven.com/a/brick_wall_09) (Matterfield, Rob Tuytel) · [Granite Tile 03](https://polyhaven.com/a/granite_tile_03) (Charlotte Baglioni), [CC0](https://polyhaven.com/license) | 벽돌의 명도와 모르타르 분포, 화강석의 입자를 한 장의 512px 재질에 담았다. 건물별 외장색은 게임 모델에서 지정한다. |
| 기본 표고 | [Mapzen Terrain Tiles on AWS](https://registry.opendata.aws/terrain-tiles/) | 게임 범위의 표고 격자. 수면과 운동장을 수평으로 잡고 진입로 단면을 보정 |
| 대전 도심 표고 | [Copernicus DEM GLO-30](https://registry.opendata.aws/copernicus-dem/) © DLR e.V. 2010-2014, © Airbus Defence and Space GmbH 2014-2018, provided under COPERNICUS by the EU and ESA | 캠퍼스 밖 25 m 격자. 건물, 숲 높이를 걷어 낸 맨땅 추정(`tools/build_daejeon_ground.py`) |
| 대전 등고선 | 국토지리정보원 국가기본공간정보 등고선(NF_L_F01000, 1:5000, 2015), [국토정보플랫폼](https://map.ngii.go.kr/) 공공누리 제1유형(출처표시) | 산과 비탈의 높이를 등고선 면에 맞춤(`--contours`) |
| 토지 피복 | Zanaga et al. (2022), [ESA WorldCover 10 m 2021 v200](https://doi.org/10.5281/zenodo.7254221), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | N36E126 타일에서 지도 범위를 잘라 수목·초지·시가지를 재분류하고 경계를 완화한 `cover.png` |
| 수관 높이 | Meta and World Resources Institute (2026), [Version 2 High Resolution Canopy Height Maps](https://registry.opendata.aws/dataforgood-fb-forestsv2/), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Source imagery for CHM © 2016 Vantor. 2026-12-01 열람 | 게임 범위의 높이 분포에서 수관 꼭대기와 폭을 추정한 `canopy.js`. 게임 건물·차도와 겹치는 위치는 걸러낸다 |
| 차도 골재 | Charlotte Baglioni, [Asphalt 07](https://polyhaven.com/a/asphalt_07), [CC0](https://polyhaven.com/license) | 실측 2.5m 단위 포장 사진을 회색조로 변환하고 명암을 조정한 768 × 768 JPEG `asphalt.jpg`. 구간별 아스팔트 색에 입힌다 |
| 잔디 표면 | Charlotte Baglioni, [Grass Ground](https://polyhaven.com/a/grass_ground), [CC0](https://polyhaven.com/license) | 원본 색상 사진을 768 × 768 JPEG로 축소한 `grass.jpg`. 한 타일 약 2.51m |
| 흙·낙엽 표면 | eye-candy.xyz, [Forest Floor](https://polyhaven.com/a/forest_floor), [CC0](https://polyhaven.com/license) | 원본 색상 사진을 768 × 768 JPEG로 축소한 `soil.jpg`. 한 타일 약 2.14m |

© ESA WorldCover project 2021 / Contains modified Copernicus Sentinel data (2021) processed by ESA WorldCover consortium. [자료와 표기 안내](https://esa-worldcover.org/en/data-access)

원본 OSM에서 포장 자료를 추출하려면 `python3 tools/fetch_osm.py`, `python3 tools/build_road_data.py` 순서로 실행한다. Python에 rasterio, Pillow, NumPy를 설치하면 `tools/build_ground_cover.py`로 피복 이미지를, `tools/build_tree_canopy.py`로 수관 위치를 다시 만들 수 있다. 수관 생성에는 Node.js와 생성된 OSM 자료도 사용한다.

건물 외관, 동문, 도로와 식재 형태를 확인한 현장 사진의 출처는 [동측](realism-east.md), [북측](realism-north.md), [서측](realism-west.md), [부속동](realism-annex.md), [도로·지면](realism-ground.md)에 정리했다.

## 어은동·궁동

[2026년 11월 거리뷰 네 지점과 게임 화면 대조](realism/neighborhoods/README.md)

- 도로, 건물, 출입구 및 시설물은 © OpenStreetMap contributors, ODbL 1.0이다. 교내의 기존 OSM 지물은 원래 식별자를 유지했다. [OpenStreetMap](https://www.openstreetmap.org/copyright)
- 빠진 건물 외곽은 Overture Maps Foundation의 2026-11-18 buildings에서 가져왔다. 여러 타일에 걸친 같은 식별자의 형상을 합쳤으며 OSM 건물과 겹치면 기존 형상을 우선했다. 이 데이터에는 OpenStreetMap 및 Qian Shi 외 연구진의 동아시아 건물 벡터 자료(CC BY 4.0)가 포함된다. 가공한 지도 데이터는 ODbL 1.0으로 제공한다. [Overture 출처](https://docs.overturemaps.org/attribution/) · [동아시아 건물 벡터 자료](https://doi.org/10.5281/zenodo.8174931)
- 법정동 범위는 국가공간정보포털 경계를 WGS84로 변환·단순화한 자료를 사용했다. 주소와 상호는 소상공인시장진흥공단의 2025년 6월 대전 상가(상권)정보다. 표지 디자인과 현재 영업 여부는 조사 자료에 포함되지 않는다. [법정동 경계](https://github.com/KnellBalm/kr-admin-geojson) · [상가(상권)정보](https://www.data.go.kr/data/15083033/fileData.do)
- 한빛아파트, 유성구청, 궁동 로데오거리, 정심화국제문화회관은 지역·학교 사진을 참고해 게임 도형으로 그렸다. [한빛](https://daejeon.go.kr/drh/drhStoryDaejeonView.do?boardId=blog_0001&menuSeq=1628&ntatcSeq=1318264037&pageIndex=1) · [구청](https://www.welfarehello.com/community/hometownNews/30b671ee-cf7c-4816-b555-a8d44612667e) · [로데오거리](https://www.welfarehello.com/community/hometownNews/80fbf66a-fd7b-43f5-8fd0-d0007cd44b7a) · [정심화국제문화회관](https://plus.cnu.ac.kr/_prog/_board/?code=sub01_010802&mode=V&no=2492631&site_dvs_cd=kr)

`python tools/fetch_districts.py`, `python tools/build_districts.py`, `python tools/build_ground_cover.py --districts` 순서로 지도와 피복을 생성한다. 지형은 기존 캠퍼스 격자 간격과 표고를 보존해 확장한다. OSM의 높이·층수 태그를 우선하고, 정보가 없으면 용도와 확인된 영업층을 참고해 높이를 추정한다. 외곽 자료가 없고 사업장 건물 위치가 확인되는 곳은 주변 도로·기존 건물·공공 공간을 비운 작은 추정 외곽을 사용한다. `footprintSource: "address-estimate"`로 구분한다. 창 간격, 여닫이문, 지붕 마감, 간판 배치와 작은 시설물 치수는 게임 재현값이다.
