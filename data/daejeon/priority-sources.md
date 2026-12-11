# 대전 시경계와 우선 제작 권역

게임 제작 순서를 정하기 위해 대전의 법정동을 12개 권역으로 묶었다. 권역 이름과 동 목록은 프로젝트에서 정했다. 각 권역의 정확한 대상 동과 법정동 코드는 `priority-regions.geojson`의 `members`에 있다. 생활권 명칭으로 지칭한 대전역/중앙시장의 경우 인근 정동, 원동, 중동을 사용했다. 나머지 시역도 도시 감사 대상에 포함된다.

## 자료와 이용 조건

- **시경계**는 통계청 통계지리정보서비스(SGIS) 행정동 경계, vuski/admdongkor의 2026-10-01 버전에서 대전({sido=30}) 행정동 82개를 추출해 합성했다. 원자료는 공공누리 제1유형(출처표시), vuski의 보정 자료는 CC BY 4.0이다. SGIS와 vuski의 출처표시를 함께 유지한다. [원자료 기관](https://sgis.kostat.go.kr) / [입력 파일](https://github.com/vuski/admdongkor/blob/078ef4ac13b8bfeb215d2eabace49f4fdea71d5e/ver20261001/HangJeongDong_ver20261001.geojson) / [가공 자료 이용 조건](https://github.com/vuski/admdongkor/blob/078ef4ac13b8bfeb215d2eabace49f4fdea71d5e/LICENSE-DATA) / [공공누리 제1유형](https://www.kogl.or.kr/info/licenseType1.do) / [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)
- **법정동 경계** 출처는 국가공간정보포털(V-World), 공공데이터포털, KnellBalm/kr-admin-geojson이다. 2023-07-29 배포 경계를 후자가 WGS84로 변환하고 0.0005도 허용오차로 단순화했다. 배포 조건은 원자료와 가공 자료의 출처표시다. 이 프로젝트는 대전에서 선정한 법정동을 추출하고 권역별로 합성했다. [입력 파일](https://github.com/KnellBalm/kr-admin-geojson/blob/3a859f2a45be8acf8237d9eefd9565f99cc603da/emd.geojson) / [출처와 이용 조건](https://github.com/KnellBalm/kr-admin-geojson/blob/3a859f2a45be8acf8237d9eefd9565f99cc603da/README.md)
- 합성은 EPSG:5179에서 수행했고 결과는 WGS84 경도와 위도 순으로 소수점 7자리까지 기록했다. 통계용 시경계와 법정동 경계는 측정 시점과 단순화 정밀도가 달라 가장자리에서 차이가 생길 수 있다. 지적 측량 및 출입구 위치 판단에는 원자료 확인이 필요하다.

## 재생성

위의 고정 버전 전국 GeoJSON 두 개를 내려받고 GDAL/GEOS의 Python 바인딩이 있는 환경에서 실행한다. 스크립트는 입력 파일의 SHA-256을 확인한다.

```sh
python3 tools/build_daejeon_priority_regions.py emd.geojson HangJeongDong_ver20261001.geojson data/daejeon/priority-regions.geojson
```

첫 피처는 시경계이다. 나머지 피처의 `centroid`는 투영 평면의 면적 가중 무게중심이다. 오목하거나 떨어진 폴리곤에서는 외부에 놓일 수 있다. 각 `members[].point`는 해당 법정동 내부의 기하학적 대표점이다. 권역의 첫 법정동 대표점을 대표 타일 선정에 사용한다.
