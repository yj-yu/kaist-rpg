# 대전 지형 고도

대전역, 시청, 유성온천과 주변 도시 청크에 쓰는 지표면이다. 공개된 Mapzen Terrain Tiles on AWS의 대전 지역 Terrarium PNG 25장에서 높이를 읽었다. 게임 시작 시 자동으로 읽지 않으며 도시 확장을 여는 쪽에서 `KaistCityTerrain.load()`를 호출한다.

## 좌표와 단위

원점은 KAIST의 기존 `[127.361, 36.37]` (경도, 위도)다. x는 동쪽, z는 남쪽이며 단위는 m다. 기존 KAIST 데이터와 동일하게 경도 1도는 `111320*cos(36.37°)` m, 위도 1도는 110574m로 변환한다. 이 지역 평면 좌표 변환에 따른 거리 오차가 있다.

원본은 EPSG:3857 z12 타일이며 대전 위도에서 타일 픽셀 간격은 약 31m다. 타일 가장자리에서도 이웃 픽셀 중심을 포함해 이중선형 보간한 뒤 48m 간격의 665×789 격자에 기록했다. 각 값은 해발고도 m를 0.1m로 반올림한 것으로, 기록 정밀도와 실제 지형의 정확도는 다르다. 원본 모자이크에는 픽셀별 수직 기준 메타데이터가 없다. 전 지구 SRTM 제품의 수직 기준은 EGM96이며 이 파생 데이터는 제공된 해발 값을 그대로 보관한다. 한국 국가 수준원점에 맞춘 별도 보정은 적용하지 않았다.

게임 y는 원본 해발고도에서 기존 월드의 `K.BASE`를 뺀 값이다. 기존 캠퍼스와 궁동, 어은동 내부에서는 이전 높이 함수가 값을 결정한다. 바깥쪽 이음부의 한 격자 폭에서 두 고도장을 연결하며, 지면과 보행은 동일한 삼각면을 사용한다. 원본에서 유래한 음수 격자점 2개가 외곽에 있다. 국지적 이상치일 수 있어 정밀 지형이나 지하 시설로 해석하면 안 된다. 좌표 범위 밖에서는 고도를 제공하지 않는다.

## 출처와 재현

Mapzen Terrain Tiles on AWS. Global GMTED2010 and SRTM terrain data courtesy of the U.S. Geological Survey. 원본의 지형 공급자별 배포 조건을 따르며, 전 지구 USGS SRTM과 GMTED2010의 공개 데이터 출처를 명시한다. [AWS 공개 데이터](https://registry.opendata.aws/terrain-tiles/), [Mapzen 공급자별 귀속과 공개 조건](https://github.com/tilezen/joerd/blob/master/docs/attribution.md), [Terrarium 인코딩](https://github.com/tilezen/joerd/blob/master/docs/formats.md), [USGS SRTM 1 Arc-Second Global](https://www.usgs.gov/centers/eros/science/usgs-eros-archive-digital-elevation-shuttle-radar-topography-mission-srtm-1)

원본 25개 PNG의 SHA-256, 격자 범위와 해시가 `daejeon-dem-sources.json`에 있다. 대전 청크의 원천 경위도 범위는 동경 127.22°~127.56°, 북위 36.18°~36.51°이며, DEM은 가장자리 청크까지 담기 위해 동서남북으로 최소 550m 여유를 두고, 북쪽과 서쪽은 소유 타일 밖으로 뻗은 원본 도로 끝점까지 포함한다.

```sh
python tools/build_daejeon_dem.py --cache /tmp/daejeon-terrarium
python tools/build_daejeon_dem.py --cache /tmp/daejeon-terrarium --offline --output /tmp/dem-rebuild
node tests/daejeon-terrain.test.cjs
```

브라우저가 읽는 파일은 gzip된 리틀엔디언 바이트열이다. 36바이트 헤더에는 `KDEM`, uint16 버전(1), 열 수, 행 수, 격자 간격, int32 원점 x와 z, float64 기준 경도와 위도를 담는다. 이후 북쪽 행부터 서쪽에서 동쪽으로 int16 데시미터 해발고도가 이어진다.
