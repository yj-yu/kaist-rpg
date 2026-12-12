# 궁동 로데오거리 200m 검증

대학로151번길과 궁동로18번길 교차로에서 남쪽으로 200m를 첫 구간으로 잡았다. 아래 여섯 장은 고화질 게임 화면이다. 차례로 04, 08, 11, 13, 17, 21번 시점이다.

![로데오거리 보행로와 교차로, 건물 정면](rodeo-high.webp)

[30개 시점 비교 페이지](rodeo.html)를 내려받아 브라우저로 열면 위치와 방향을 바꾸고 거리뷰 링크를 열 수 있다. 사진은 파일 선택으로 대조하며 외부로 전송하지 않는다. 사진이 없는 상태에서는 게임 화면만 보인다.

## 증거의 범위

- 본선 14곳 및 교차로 2곳의 파노라마 ID로 도로 16시점, 외벽 12시점, 반대 방향 2시점을 구성했다. 관측 지점은 마지막 179.8m 지점까지 있다. 반대 방향은 추가 확인용이며 실사진 평가 대상에서 제외한다.
- 게임 좌표를 위도와 경도로 역산했다. 눈높이 2.5m는 추정치이며 수평 화각 80도는 뷰어 설정을 사용했다. 촬영 시각과 날씨는 미확인이다. 아직 이 구간의 실사진 파일을 대조하지 않았다.
- [기존 판독 기록](../kaist-surroundings/gung-east.md)에 맞춰 대학로151번길 46의 2층 목재 외장 모서리와 가려진 창 5개, 51의 남측 창 개수, 궁동로18번길 53의 원형 시트를 수정했다. 남쪽 교차로의 원형 포장은 게임 도로망의 교점으로 4.6m 이동했다. 현장 측량과의 오차는 알 수 없다.
- 별도 구간에서 유성구청, 충남대 N12, 어은초와 어은중의 실사진을 사용했다. [사진 출처 및 추정 영역](../../../content/districts/photos/README.md)과 [새로운 외벽 정면화 절차](rectify-street.md)를 참조한다. 기타 건물에 섞은 창호 샘플은 개별 건물의 실사 자료로 집계하지 않는다.
- 궁동 지도 항목 761건 중 644건, 어은동 447건 중 211건에 거리 입면 기록이 연결된다. 한 면의 일부 정보만 있어도 포함되는 수치다.

## 반복 검증

저장소 루트에서 Node.js와 Playwright로 실행한다. 아래 예시는 Bash 기준이다. 첫 줄은 로데오 구간, 둘째 줄은 두 동네의 기존 30시점을 생성한다. STILL은 일반 프레임 진행을 멈추므로 성능 측정에 사용하지 않는다.

```sh
RODEO=1 STILL=1 GFX=high node tests/run.js tests/district-survey-views.js /tmp/rodeo
STILL=1 GFX=low node tests/run.js tests/district-survey-views.js /tmp/town
node tests/run.js tests/district-photo-views.js /tmp/landmarks
node tools/rodeo-board.cjs /tmp/rodeo docs/realism/neighborhoods/rodeo.html
node tests/run.js tests/rodeo-board.js /tmp/board
node --test tests/rodeo-road-audit.cjs tests/district-frontages.test.cjs tests/facade-observations.test.cjs
python tests/test_compare_rodeo.py
python tools/compare-rodeo.py /tmp/rodeo /path/to/authorized-photos --strict > comparison.json
```

비교 페이지 생성에는 ImageMagick convert, 사진 분석에는 Pillow와 NumPy가 필요하다. 사진 폴더에 rodeo-01.jpg 형식의 파일과 별도로 확인한 summary.json을 둔다. shots 배열에 name, pano, bearing, pitch, eye, fov를 넣는다. 단위는 각도와 미터이며 fov는 수직 화각이다. 게임 카메라 정보를 복사하면 실제 촬영 조건을 검증할 수 없다.

분석기는 480픽셀 너비로 맞춘 뒤 밝기 경계의 양방향 누락 비율과 sRGB 평균 절대 오차를 기록한다. 결과에서 실사진 경계 누락이 큰 장면부터 확인한다. 계절, 시간, 차량, 카메라 오차도 경계 차이를 만들 수 있어 수치만으로 형상을 바꾸지 않는다. 사진, 카메라 정보나 종횡비가 맞지 않으면 검증이 통과하지 않는다. 객체별 누락, 도로 폭과 높이의 미터 단위 오차는 아직 측정하지 않는다.

## 성능

데스크톱 RTX 5080에서 게임 서버를 실행한 다음 아래 명령으로 실제 GPU를 사용하는 Chromium 창을 띄운다. 측정 중에는 화면을 맨 앞에 유지한다.

```sh
node tests/rodeo-fps.js http://localhost:8080/ ./rodeo-results
```

고화질, 1920×1080, 최소 5초 및 10프레임 준비 후 30초 주행으로 설정했다. 결과 파일 rodeo-fps.json에 렌더러, 실제 버퍼 크기, FPS, 프레임 시간과 이동 거리가 남는다. 명령 성공은 측정 코드가 실행됐다는 의미다. 목표 판정은 summary.target에서 확인한다. 소프트웨어 렌더러에서는 unverified로 남는다.

350m 이상 먼 수목의 형상을 단순화하고 같은 여섯 시점에서 삼각형 합계를 13,624,048개에서 9,275,908개로 줄였다. 각 화면의 8비트 RGB 평균 절대 차이는 0~0.19였다. 이 비교는 최적화 전후 게임 화면의 차이이며 실사진 유사도나 FPS 개선율과 별개다.

## 실사진을 적용한 별도 건물 검증

왼쪽은 6b99834, 오른쪽은 42684a6에서 동일한 카메라로 촬영한 게임 화면이다. 위부터 유성구청, 충남대 법학전문대학원, 어은초, 어은중 순이다. 실제 사진과의 직접 비교 자료로 사용하지 않는다. [원본과 사진별 라이선스](../../../content/districts/photos/README.md)를 함께 확인한다.

![네 건물의 게임 내 전후 화면](photo-fronts.webp)

## 이번 실행의 한계

실사 레퍼런스가 없는 상태에서 비교 도구가 30시점 중 2개를 제외하고 나머지 28개를 미비로 처리하는지 확인했다. 실제 이미지 비교 완료 건수는 0건이다. 소프트웨어 렌더러 SwiftShader에서 FHD 실행 시 3개 프레임 간격만 기록됐고, 남북 방향 기록 범위가 약 10.5m에 그쳐 200m 주행 성능 비교에 사용할 수 없다. RTX 5080에서의 60 FPS 달성은 미검증이다.
