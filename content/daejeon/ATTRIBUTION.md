# Daejeon city map data

The downloadable JSON in this directory is an extract of [KoreaWorld RPG, revision 1bead1e](https://github.com/yj-yu/koreaworld-rpg/tree/1bead1e4679fa0e8941d913acea26faf318873a3/public/korea). It has been decompressed, reprojected to KAIST-local metres, and divided into files for the game. The first release contains nine adjacent tiles around Daejeon Station. Each file is available at the relative path in [manifest.json](manifest.json). The full district is available as versioned 500 m tiles linked from [index.json](index.json). The full district uses Copernicus DEM GLO-30 for elevation and ESA WorldCover for land cover, as described below.

| Records | Source and terms recorded by KoreaWorld |
|---|---|
| Building footprints and floors | Ministry of Land, Infrastructure and Transport, VWorld GIS building data and Building HUB. [Korea Open Government License Type 1](https://www.kogl.or.kr/info/licenseType1.do) |
| Open map contributions | © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), Overture Maps Foundation. [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) and [CDLA-Permissive-2.0](https://cdla.dev/permissive-2-0/) for applicable non-OSM Overture sources |
| Road geometry | Ministry of the Interior and Safety, road-name address map. [Korea Open Government License Type 1](https://www.kogl.or.kr/info/licenseType1.do) |
| Commercial names and positions | Small Enterprise and Market Service (소상공인시장진흥공단), commercial district data. [Korea Open Government License Type 1](https://www.kogl.or.kr/info/licenseType1.do) |

The derived database is offered under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/), retaining the source notices above. KoreaWorld documents the source terms in its [asset register](https://github.com/yj-yu/koreaworld-rpg/blob/1bead1e4679fa0e8941d913acea26faf318873a3/docs/ASSETS.md) and [license](https://github.com/yj-yu/koreaworld-rpg/blob/1bead1e4679fa0e8941d913acea26faf318873a3/LICENSE).

Source footprints are simplified and dense source tiles have record limits. Heights mix source measurements with estimates. Facade design has no street-level verification in this extract. Commercial records indicate names at recorded positions and may have changed. Source road lines can extend into adjacent tiles. No street-view images are included.

근거리 외벽의 창문, 진열창, 출입구와 환기구는 제공된 용도 분류와 높이에서 환산한 층수를 바탕으로 게임이 그리는 추정 외관이다. 원본에서 측정한 개별 창이나 상점 입면 자료는 사용하지 않았다.

## Elevation and land cover

[Copernicus DEM GLO-30](https://registry.opendata.aws/copernicus-dem/) is the elevation source (© DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved). It is a surface model, so `tools/build_daejeon_ground.py` resamples it to the 25 m grid and estimates bare ground: building footprints are removed, built-up areas take a low percentile of open ground around a local trend, and wide forests subtract a 7.5 m canopy. Within Daejeon, hills and slopes near contour lines follow the 1:5000 contours (5 m interval, 2015) of the National Geographic Information Institute (NGII, 국토지리정보원) National Base Spatial Information (국가기본공간정보, NF_L_F01000) from the [NGII map platform](https://map.ngii.go.kr/), KOGL Type 1 (공공누리 제1유형, attribution); flat areas keep the GLO-30 estimate, shifted to the contour level at a 300 m scale. Earlier versions used [AWS Terrain Tiles](https://registry.opendata.aws/terrain-tiles/). The land-cover layer is © ESA WorldCover project 2021, containing modified Copernicus Sentinel data (2021) processed by the ESA WorldCover consortium. The source layer was simplified in KoreaWorld RPG and resampled for this tile set. [Data access](https://esa-worldcover.org/en/data-access) and [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).


## Building and shop additions

Additional footprints and observed appearance tags use © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) (Geofabrik South Korea extract of December 10, 2026, ODbL) and [Overture Maps](https://docs.overturemaps.org/attribution/) buildings release 2026-11-18.0. The tiling process retains the existing geometries and skips overlaps with the existing map and mapped carriageways. Supplementary heights without an observed height or levels are estimates.

Business names come from the September 2026 [SEMAS commercial district snapshot](https://www.data.go.kr/data/15083033/fileData.do) packaged in KoreaWorld RPG. The game estimates the visible position of the name on a road-facing wall. The local sign font is a renamed subset of Noto Sans KR under the [SIL Open Font License 1.1](storefront-font-OFL.txt).

District road records `kr:r:79:272:36`, `kr:r:79:274:8`, `kr:r:79:274:10` and `kr:r:79:274:12` carry a bridge flag, a centreline and a width. The last two are 8.6 m wide and share source vertices with ground approaches 9, 11 and 13 in the same tile. The deck profile is estimated from the DEM at the source endpoints and the intervening terrain. Deck heights and lane paint have no field survey in this extract.

## Roof colours

The per-building roof colours in `roofs/` were measured from [Esri World Imagery](https://www.arcgis.com/home/item.html?id=10df2279f9684e4a9f6a7f08febac2a9) (Source: Esri, Maxar, Earthstar Geographics, and the GIS User Community) by `tools/build_daejeon_roof_colors.py`. Only one quantised colour per building is stored; no imagery is redistributed.

## 가게 간판 전체판 (shops/)
- 소상공인시장진흥공단 상가(상권)정보 대전 2026-09-30 기준, 공공데이터포털 https://www.data.go.kr/data/15083033/fileData.do (이용허락범위 제한 없음).
- `tools/build_daejeon_shops.py`로 상호, 업종 대분류, 층, 좌표를 건물 길 쪽 벽에 맞췄다. 1층 4.1만, 2~8층 1만 곳.
## 대전시 거리 시설 공공데이터 (street/ pt, pl, pg, px, pb, pc)
- 공공데이터포털 대전광역시 파일 자료(이용허락범위 제한 없음): 가로수 현황 15110072(2022-12), 가로등 현황 15110054(2022-12), 신호등 설치 현황 15077621(2021-03), 횡단보도 위치현황 15111036(2020-12), 시내버스 기반정보 15081730(2025-04), 무인교통단속카메라 현황 15110455(2022-12).
- `tools/merge_daejeon_public_street.py`로 좌표만 타일에 나눠 넣었다. 가로수 수종은 자료에 없어 길 수종 규칙을 따른다.

## Street life

`life/footfall.json` holds mean hourly boardings and alightings per Line 1 station on weekdays and weekends, derived by `tools/build_daejeon_footfall.py` from the Daejeon Transit Corporation [hourly ridership file](https://www.data.go.kr/data/15060591/fileData.do) (January to November 2026, KOGL Type 1). The game uses it for the time-of-day pedestrian curve and station crowds; neighbourhood differences are estimated from shop records, bus stops and land use.

## 시내버스 노선

`bus/routes.json`은 [대전광역시_노선정보조회](https://www.data.go.kr/data/15157896/openapi.do)(공공데이터포털, 이용허락범위 제한 없음)의 노선 141개, 정류소 순서와 좌표, 배차 간격, 첫차와 막차 시각을 2026-12-12에 받아 `tools/build_daejeon_bus.py`로 타일 도로망에 맞춰 만든 경로다. 게임 속 버스 위치는 이 시간표로 계산한 것이고 실시간 위치가 아니다.

## 도시철도 시각표, 안내판, 단지 표지석 (metro.json, placesigns.json)
- 도시철도 1호선: 대전교통공사_열차시각표(data.go.kr 15000960, 2025-08-31 기준, 평일과 휴일, 상하선), 대전교통공사_시간대별 승하차인원(15060591, 2026-01~11 평균). `tools/build_daejeon_metro.py`.
- 관광명소: 대전광역시_관광명소(15075891). 문화재: 대전광역시_문화재 현황(15062640) 가운데 유적건조물, 기념물. 원본에 주소만 있어 같은 주소 상가정보(15083033) 가게 좌표나 [Overture places](https://docs.overturemaps.org/attribution/) 2026-11-18.0 이름으로 자리를 찾고, 300 m 안 길가에 안내판을 둔다(입구 자리는 추정). 영문 이름은 로마자 표기법 기본 규칙으로 옮겼다.
- 아파트 단지: 단지 이름은 기존 건물 이름(Overture, © OpenStreetMap contributors), 동 수, 세대수, 사용승인 연도는 국토교통부 건축HUB 건축물대장 표제부(이름이 대전에서 한 법정동에만 있는 단지만). 표지석 자리는 단지 건물에서 가장 가까운 길가(추정). `tools/build_daejeon_place_signs.py`.

## 소화전, 도로표지, 타슈, 공영주차장

`street/<타일>.json`의 `ph`(소화전, [15097779](https://www.data.go.kr/data/15097779/fileData.do)), `ps`(도로표지판 종류와 지주 형식, [15110451](https://www.data.go.kr/data/15110451/fileData.do)), `pu`(타슈 대여소, [15137219](https://www.data.go.kr/data/15137219/fileData.do) 2026년 8~10월 대여이력에서 대여소 좌표만 뽑음), `pk`(공영, 노외, 노상 주차장, [15109854](https://www.data.go.kr/data/15109854/fileData.do))는 공공데이터포털 파일데이터(이용허락범위 제한 없음)를 `tools/merge_daejeon_public_street.py`로 타일에 나눈 것이다. 대여이력의 개인 단위 기록(자전거 번호, 시각)은 저장소에 넣지 않았다.

## 바닥 정사영상

`ortho/<tx>_<tz>.jpg`는 국토지리정보원 정사영상(2020년 촬영, 도엽 36710056, 0.51 m)을 게임 타일 500 m마다 512 px로 다시 뜬 것이다. 출처: 국토교통부 국토지리정보원, 국토정보플랫폼(map.ngii.go.kr), 공공데이터포털 15059919(이용허락범위 제한 없음). 만든 도구: `tools/build_daejeon_ortho.py`. 원본 tif는 저장소에 넣지 않는다.

## 큰 지도 바탕 그림과 검색

`map/0`, `map/1`의 JPEG 칸과 `map/search.json`은 `tools/build_daejeon_mapraster.py`가 이 폴더의 자료(타일 도로와 건물, green 면: Overture Maps, © OpenStreetMap contributors (ODbL); 피복: ESA WorldCover 2021 (CC BY 4.0); 음영: Copernicus DEM GLO-30; 검색 이름: 위의 버스 정류장, 명소, 건축물대장, 상가 자료)로 만든 것이다. 지도 화면 오른쪽 아래에 출처를 쓴다.
