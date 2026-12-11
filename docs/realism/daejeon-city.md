# 대전 시내 지도

기존 KAIST, 어은동, 궁동의 정밀 지도를 기준으로 바깥을 확장한다. 같은 좌표계에서 대전 시내로 걸어가거나 차량을 운전할 수 있다. 처음 이동하는 쪽의 500m 타일부터 읽고, 멀어진 타일의 메시를 해제한다. 현재 표시 범위는 대전시가 공표한 동서남북 끝점을 포함하는 사각형이다. 인접 시군의 일부가 함께 보인다. [대전광역시 위치](https://www.daejeon.go.kr/drh/DrhContentsHtmlView.do?menuSeq=2033)

- 게임용 타일 3,533개에 건물 145,953동과 원본 도로 레코드 24,933개를 담았다. 타일 경계에서 나뉜 도로 조각은 36,970개다. 타일을 나누기 전과 후의 도로 개수는 집계 기준이 다르다.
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

## 브라우저 검증

`node tests/run.js tests/daejeon-browser.js <출력폴더>`로 대전시청 데스크톱과 대전역 모바일 화면을 검사한다. 저장 좌표 복원, 실제 위치의 건물 충돌, 인근 도로와 고도, 대전시청 차량 승차 및 주행을 확인한다. 데스크톱 PC에서 모바일 뷰포트를 에뮬레이션한다.

## 원본 및 정밀도

- 건물은 국토교통부 VWorld와 Overture Maps, 도로는 행정안전부 주소정보 데이터를 포함한다. 원본 자료의 KOGL Type 1, ODbL-1.0 및 CDLA-Permissive-2.0 표기는 상류 문서에서 확인할 수 있다. [KoreaWorld 원본 및 라이선스](https://github.com/yj-yu/koreaworld-rpg/blob/1bead1e4679fa0e8941d913acea26faf318873a3/docs/ASSETS.md)
- 가져오기 코드가 참고한 KoreaWorld 디코더의 저작권은 Youngjae Yu and SeoulWorld RPG Contributors에 있다. [MIT 라이선스](https://github.com/yj-yu/koreaworld-rpg/blob/1bead1e4679fa0e8941d913acea26faf318873a3/LICENSE)
- 지도 고도는 AWS Terrain Tiles의 Terrarium을 리샘플링한 값이다. 토지피복은 © ESA WorldCover project 2021이며, ESA WorldCover 컨소시엄이 처리한 수정 Copernicus Sentinel 2021 데이터를 포함한다. [AWS Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) [ESA 데이터](https://esa-worldcover.org/en/data-access) [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)

원본 건물 한도 440동에 도달한 타일은 최소 65개다. 건물 일부 높이와 외관, 차선·보도 배치, 교량 높이는 추정값이다. 하천과 호수의 토지피복은 지표 색상에 반영된다. 세밀한 물가 충돌, 도로명, 교통 AI 노선, 상점별 간판과 실측 입면은 후속 작업이다.
