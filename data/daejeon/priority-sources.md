# 대전 시경계와 우선 제작 권역

게임 제작 순서를 정하기 위해 대전의 법정동을 12개 권역으로 묶었다. 권역 이름과 동 목록은 프로젝트에서 정했다. 각 권역의 정확한 대상 동과 법정동 코드는 `priority-regions.geojson`의 `members`에 있다. 생활권 명칭으로 지칭한 대전역/중앙시장의 경우 인근 정동, 원동, 중동을 사용했다. 나머지 시역도 도시 감사 대상에 포함된다.

## 자료와 이용 조건

- **시경계**는 통계청 통계지리정보서비스(SGIS) 행정동 경계, vuski/admdongkor의 2026-10-01 버전에서 대전(시도 코드 30) 행정동 82개를 추출해 합성했다. 원자료는 공공누리 제1유형(출처표시), vuski의 보정 자료는 CC BY 4.0이다. SGIS와 vuski의 출처표시를 함께 유지한다. [원자료 기관](https://sgis.kostat.go.kr) / [입력 파일](https://github.com/vuski/admdongkor/blob/078ef4ac13b8bfeb215d2eabace49f4fdea71d5e/ver20261001/HangJeongDong_ver20261001.geojson) / [가공 자료 이용 조건](https://github.com/vuski/admdongkor/blob/078ef4ac13b8bfeb215d2eabace49f4fdea71d5e/LICENSE-DATA) / [공공누리 제1유형](https://www.kogl.or.kr/info/licenseType1.do) / [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)
- **법정동 경계** 출처는 국가공간정보포털(V-World), 공공데이터포털, KnellBalm/kr-admin-geojson이다. 2023-07-29 배포 경계를 후자가 WGS84로 변환하고 0.0005도 허용오차로 단순화했다. 배포 조건은 원자료와 가공 자료의 출처표시다. 이 프로젝트는 대전에서 선정한 법정동을 추출하고 권역별로 합성했다. [입력 파일](https://github.com/KnellBalm/kr-admin-geojson/blob/3a859f2a45be8acf8237d9eefd9565f99cc603da/emd.geojson) / [출처와 이용 조건](https://github.com/KnellBalm/kr-admin-geojson/blob/3a859f2a45be8acf8237d9eefd9565f99cc603da/README.md)
- 합성은 EPSG:5179에서 수행했고 결과는 WGS84 경도와 위도 순으로 소수점 7자리까지 기록했다. 통계용 시경계와 법정동 경계는 측정 시점과 단순화 정밀도가 달라 가장자리에서 차이가 생길 수 있다. 지적 측량 및 출입구 위치 판단에는 원자료 확인이 필요하다.

시경계 자료 배포자가 요청한 한국어 및 영어 출처 문구를 함께 보존한다.

> 본 데이터는 통계청 통계지리정보서비스(SGIS, https://sgis.kostat.go.kr)에서 공공누리 제1유형으로 개방한 행정동 경계를 가공한 것이며(가공: vuski/admdongkor, https://github.com/vuski/admdongkor), CC BY 4.0으로 배포됩니다.
>
> This data is derived from administrative-dong boundaries released by Statistics Korea SGIS (https://sgis.kostat.go.kr) under KOGL Type 1, modified by vuski/admdongkor (https://github.com/vuski/admdongkor), distributed under CC BY 4.0.

## 재생성

위의 고정 버전 전국 GeoJSON 두 개를 내려받고 GDAL/GEOS의 Python 바인딩이 있는 환경에서 실행한다. 스크립트는 입력 파일의 SHA-256을 확인한다.

```sh
python3 tools/build_daejeon_priority_regions.py emd.geojson HangJeongDong_ver20261001.geojson data/daejeon/priority-regions.geojson
```

첫 피처는 시경계이다. 나머지 피처의 `centroid`는 투영 평면의 면적 가중 무게중심이다. 오목하거나 떨어진 폴리곤에서는 외부에 놓일 수 있다. 각 `members[].point`는 해당 법정동 내부의 기하학적 대표점이다. 권역의 첫 법정동 대표점을 대표 타일 선정에 사용한다.

## 가져오기 결과 대조

`priority-audit.json`은 고정된 KoreaWorld 리비전의 대전 사각 범위를 모두 가져온 결과다. 다음 명령으로 별도 지리 라이브러리 없이 다시 계산하고 비교할 수 있다.

```sh
python3 tools/import_daejeon_chunks.py /path/to/koreaworld-rpg --output /tmp/daejeon-import
python3 tools/audit_daejeon_priority.py /tmp/daejeon-import/manifest.json --output /tmp/priority-audit.json
diff -u data/daejeon/priority-audit.json /tmp/priority-audit.json
python3 -m unittest discover -s tools -p 'test_audit_daejeon_priority.py'
```

- `cityTileGeometry`는 시경계 선분과 해당 500m 닫힌 사각형이 한 점이라도 닿으면 `boundary`로, 나머지는 전체 내부(`interior`) 또는 전체 외부(`exterior`)로 집계한다. 현재 남단 36.18도까지 가져온 3,462개 파일 중 전체 내부 1,622개, 경계 접촉 183개, 전체 외부 1,657개다. 이 격자에는 시경계와 접하는 타일이 모두 포함되며, 그중 327개 내부 타일과 162개 경계 타일에는 데이터 행이 없다. 초기 남단 36.20도 격자에는 시경계와 접하는 타일 10개가 빠져 있었다. [초기 3,277개 파일 감사 결과](https://github.com/yj-yu/kaist-rpg/blob/678f88b9f89d8d718f2c7857e8d165a62299e229/data/daejeon/priority-audit.json)
- `cityTileCenters`와 각 권역의 `tileCenters`는 중심점이 경계 안에 드는 셀을 센다. 대전시 안에 중심점이 있는 타일 2,118개 중 선정한 12개 권역에 속한 것은 428개, 나머지는 1,690개다. 12개 권역 간 중복 중심점은 없었다. 428개 중 370개는 manifest에 실려 있고 58개에는 행이 없었다. 권역 폴리곤 자체는 중심점 집계 결과보다 세밀하다.
- `present`는 manifest에 행이 있음을, `absent`는 가져오기 격자 안에 있지만 행이 없음을, `outsideImportGrid`는 가져오기 대상에서 벗어났음을 뜻한다. `missingSourceMacros`는 원본 매크로 파일 누락을 구분한다. 실제 파일에는 경계를 넘어가는 도로가 있을 수 있으며, 중심점 집계만으로 개별 건물 수록 여부나 주행 가능성을 판단할 수 없다.
- 각 법정동 및 권역 무게중심에는 WGS84 좌표, 게임 미터 좌표, 원본 500m 타일, 권역 및 시경계 포함 여부를 기록했다. `importJob`은 4×3 작업 분할 ID다. 여러 권역이 같은 작업 분할을 공유할 수 있다. 도시의 12개 권역 이름을 조회하려면 `areas[].id`를 사용한다.
