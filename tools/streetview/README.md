# 궁동과 어은동 거리뷰 비교

## 기존 52채 외 건물의 촬영과 외벽 후보 검토

이전 사진 목록은 기본적으로 `data/raw/wide/summary.json`이다. 다른 목록은 FRONTAGE_MANIFEST로 지정한다. 원본이 남아 있는 건물만 이미 촬영한 것으로 취급한다. 두 동네의 목록을 교대로 처리하고 기존 index.jsonl을 읽어 재개한다.

```sh
node tools/streetview/cap.js remaining data/raw/rest --plan
WORKERS=4 node tools/streetview/cap.js remaining data/raw/rest
node tools/streetview/review-batch.cjs data/raw/rest
```

remaining 수집기는 시작 시 기존 촬영분을 확인하고, 새 사진이 저장될 때마다 해당 건물의 투영과 가림 검사를 수행해 두 목록을 갱신한다. 마지막 명령은 수집 종료 후 목록을 다시 만들 때 사용한다. review-status.json에는 건물별 촬영 대기, 투영 실패, 가림 확인 필요, 검토 후보 상태를 담는다. 지도에서 외벽으로 향하는 11개 선 중 8개 이상이 다른 외곽선을 통과하지 않는 경우에만 private-review/manifest.json에 포함한다. 높이, 차량과 수목, 촬영 지점 오차, 건물 식별은 별도 확인이 필요하다. 원근 보정 결과는 로컬 검토 전용이며 게임 자산으로 배포하지 않는다.

Node.js, Playwright Chromium, ImageMagick convert, Python NumPy와 Pillow가 필요하다.
NCP에 http://localhost:80 을 등록하고 실행 환경에 NAVER_CLIENT_ID를 설정한다.
키와 원본은 커밋하지 않는다. Playwright가 localhost 뷰어 요청에 직접 응답하므로 80번 포트를 열 필요가 없다.
프록시 환경에서는 Chromium이 신뢰하는 인증서와 HTTPS_PROXY를 설정한다.

```sh
node tests/streetview-calibration.cjs
node tools/streetview/cap.js shops data/raw/shops --plan
WORKERS=2 node tools/streetview/cap.js shops data/raw/shops
node tools/streetview/project.cjs data/raw/shops
node tools/rectify-street.cjs data/raw/shops/jobs.json data/raw/review
NAVER_VIEWS=data/raw/shops/summary.json REVIEW_WALLS=data/raw/review STILL=1 node tests/run.js tests/district-survey-views.js data/raw/preview
WORKERS=2 node tools/streetview/cap.js rodeo data/raw/rodeo
NAVER_VIEWS=data/raw/rodeo/summary.json STILL=1 node tests/run.js tests/district-survey-views.js data/raw/game
python tools/compare-rodeo.py data/raw/game data/raw/rodeo --strict
```

- shops 대신 gung 또는 eoeun을 지정할 수 있다. LIMIT는 추가 촬영 수, ONLY는 쉼표로 구분한 카메라 이름이다. 재실행 시 같은 폴더에 기록과 사진이 모두 있는 대상은 건너뛴다. 새 조사에는 새 폴더를 사용한다.
- 촬영 후 index.jsonl에 파노라마 ID, 실제 좌표, 촬영일과 SDK 시야각을 기록한다. 1280 x 720, FOV 80도에서 pan을 15도 바꾸면 중앙 피사체가 약 204 px 이동했다. 따라서 수평 80도를 Three.js 세로 50.534도로 바꿔 summary.json에 기록한다. 카메라 높이 2.5 m는 추정이다.
- 타일 응답과 pano_changed를 확인한 뒤 기다린다. 상단 25%의 평균 밝기가 14% 미만이면 횡방향으로 40 m 옮겨 한 번 더 시도한다. expectedPano와 panoId, requested.shift를 대조한다. 촬영 위치가 바뀌면 건물 중심 방향도 다시 계산한다.
- 외벽 끝점과 추정 높이를 투영한다. 외벽 좌표를 40등분한 격자에서 좌우로 이동하며 사진 안에 들어가는 가장 넓은 직사각형을 찾는다. 폭 40%, 높이 20%, 면적 25% 이상을 유지한다. 잘린 부분은 채우지 않는다. 미리보기 후보는 벽 전체와 선택 영역에서 각각 지도상 시선 11개 중 8개 이상이 통과해야 한다. review-status.json의 rays와 cropRays는 이 두 통과 수다. 가림, 경사, 건물 높이 오차, 하늘이나 차량 혼입을 자동 판별하지 않는다. jobs.json에서 꼭짓점과 제외 영역을 고친 후 새 출력 폴더에 정면화한다.
- REVIEW_WALLS는 로컬 테스트에만 적용된다. 같은 사진을 투영하고 비교한 수치는 독립 검증에 사용할 수 없다. 사진 사용 조건과 식별 정보 처리를 확인하기 전에는 원본, 파생 텍스처, 검토용 렌더를 공개하지 않는다.

### 창문과 간판 위치 측정

원본 화면에서 선택한 점을 왼쪽 모서리로부터의 수평 거리와 지면 기준 높이로 바꾼다.
1280 x 720 사진 왼쪽 위에서 시작하는 픽셀 좌표를 쌍으로 입력한다.

```sh
node tools/streetview/wall-point.cjs data/raw/shops eoeun-476612796 395 430 735 437 916 425
```

offset과 height의 단위는 m이다. inside는 추정 벽 범위 안에 드는지 표시한다.
카메라 뒤쪽이거나 평행한 광선이면 null을 반환한다. 카메라 높이와 건물 윤곽은 오차가 있어
현장 실측으로 취급하지 않는다. 돌출 간판이나 차양은 깊이 차이도 고려한다.

### 동일 시점 13곳 재검사

저장소 루트에서 다음 명령으로 촬영 자료의 상태를 조회한다. wide와 rest의 summary.json에 수집기가 먼저 저장한 index.jsonl의 누락 기록을 합친다. 비어 있지 않은 JPEG와 파노라마 기록이 있는 OSM ID만 합집합에 넣는다. null은 두 목록이 모두 없는 경우다. 기본 wide 목록이 없으면 remaining은 전체 건물부터 시작해 rest에서 이미 확보한 ID를 건너뛴다. FRONTAGE_MANIFEST를 따로 지정했다면 잘못된 경로를 무시하지 않는다. 기존 사진 경로에 빈 파일이나 기록 없는 파일이 남으면 원본 보호를 위해 덮어쓰지 않고 점검을 요청한다. 수량만으로 파일의 디코딩, 가림 검토, 개별 복원 또는 검증 성공을 판단하지 않는다.

```sh
node tools/streetview/paired-views.cjs > /tmp/paired-cameras.json
```

원본이 빠졌거나 카메라가 중복되면 명령이 실패한다. 성공한 경우에만 NAVER_VIEWS에 출력 파일 경로를 지정한다. 변경 전후 같은 파일을 사용하고 기존 원본과 대조한다. 측정 자료가 없는 환경에서 화면 회귀만 확인하려면 별도 경로에 다음과 같이 저장한다.

```sh
node tools/streetview/paired-views.cjs --estimate > /tmp/estimated-cameras.json
GFX=high STILL=1 NAVER_VIEWS=/tmp/estimated-cameras.json node tests/run.js tests/district-survey-views.js /tmp/map-before
```

추정 화면은 지도 촬영 지점이나 건물 정면의 대체 좌표, 추정 눈높이 2.5m와 수평 화각 100도를 사용한다. 사진 오차를 계산할 수 없도록 이름과 평가 대상 여부를 구분한다. 출력 경로에는 기존 원본이나 이전 비교 파일을 사용하지 않는다.

wide와 rest에 실제 원본이 나뉘어 있을 때는 같은 paired-cameras.json으로 변경 전후를 각각 high, STILL=1로 렌더링한 다음 아래 명령을 실행한다.

```sh
node tools/streetview/paired-views.cjs --compare /tmp/photo-before /tmp/photo-after
```

13개 원본을 임시 디렉터리의 심볼릭 링크로 묶어 기존 compare-district-runs.py에 전달한다. 심볼릭 링크를 만들 수 있고 Python에 Pillow와 NumPy가 설치된 환경이 필요하다. 원본은 복사하거나 수정하지 않는다. 시점 누락, 중복, 추정 카메라, 다른 해상도(게임 기준 960×540), 카메라 불일치가 있으면 전체 비교를 실패 처리한다. 출력의 views에는 시점마다 before, after, changes와 증가한 지표 목록 worse가 있다. 서로 다른 단위의 세 지표는 합산하지 않는다. 카메라 일치는 촬영 높이의 정확성이나 가림 검토를 보증하지 않는다.

문턱과 노면을 확인할 때는 다음 명령으로 기존 추정 시점 13개 뒤에 보행 시점 6개를 붙인다. 보행 시점은 눈높이 1.62m, 상하 각도 -9도이며 별도 집계한다. 이 19개 모두 게임 화면 간 회귀 검사 전용이다.

```sh
node tools/streetview/paired-views.cjs --estimate --walk > /tmp/street-walk.json
GFX=high STILL=1 NAVER_VIEWS=/tmp/street-walk.json node tests/run.js tests/district-survey-views.js /tmp/street-walk-before
```

### 부분 가림이 있는 외벽

remaining 수집기는 기본 투영 영역에 대한 지도 시선 11개 중 하나라도 막히면 보조 영역을 찾는다. 벽을 가로 40칸으로 나누고 각 칸 너비의 1/4과 3/4 지점에서 지도상 시선을 검사한다. 연속으로 통과한 칸 안에서 기존 면적, 폭, 높이와 모서리 기준을 만족하는 사각형을 찾고 별도 시선 11개가 모두 통과해야 한다.

보조 결과는 private-review/sections에 저장한다. 기존 원본과 기본 투영을 그대로 두며, 보조 영역은 자동 미리보기와 사진 평가에 들어가지 않는다. manualReviewOnly가 참이고 occlusionChecked와 approved가 모두 거짓이다. 나무, 차량, 보행자와 공사 가림은 사람이 원본을 대조해야 한다. 기본 결과의 원본 해시 또는 파노라마 ID가 다르면 check-source로 표시하고 미리보기에서 보류한다.

`node tools/streetview/project.cjs --estimate`는 사진 없이 모든 예정 지점에서 자동 화각을 계산해 JSON을 출력한다. primary와 manualSection은 벽 기준 정규화 좌표다. rays와 cropRays는 전체 벽과 기본 투영의 지도상 시선 통과 개수다. 파노라마에 실제로 연결된 위치는 달라질 수 있다. 이 결과를 복원이나 사진 검증 완료 기록으로 사용하지 않는다.

### 기존 촬영분의 로컬 복구

`node tools/streetview/cap.js review-existing data/raw`는 네트워크 요청 없이 wide와 rest의 summary.json 및 index.jsonl에서 원본을 확인하고 누락된 검토용 정면화를 생성한다. 원본, 수집 기록, 실시간 미리보기 목록은 덮어쓰지 않는다. 수집 중에는 한 건물이 두 번 처리되지 않도록 기존 remaining 수집기가 담당하는 폴더에서 이 명령을 동시에 실행하지 않는다.

표준 출력은 전체 대상별 OSM ID와 촬영 폴더, 투영 상태를 담는다. 같은 ID의 두 폴더 사진을 각각 처리해도 합집합에는 한 번만 센다. captures가 비어 있으면 해당 환경에서 확인한 원본이 없다. projected는 정면화 결과가 있다는 뜻이며 가림 검토, 개별 모델 반영, 사진 검증은 별도다. no-projection은 유효 영역이 없고 check-source는 원본과 기록 또는 생성 결과를 점검해야 한다는 뜻이다.

### 검사선 사이의 좁은 가림

기존 11개 시선 점수와 기본 정면화, sections 결과는 유지한다. 지도 외곽선의 각 변을 카메라와 대상 벽 사이에서 잘라 가리는 가로 구간을 구한다. 이전 검토 영역에 이 구간이 겹치고 최소 폭, 높이, 면적을 만족하는 대체 영역이 있을 때만 private-review/detail-sections 아래에 추가로 정면화한다. 원본이나 앞선 결과를 대체하지 않는다. 이 파일은 자동 미리보기와 평가 표본에서 제외된 수동 검토용이다.

`node tools/streetview/project.cjs --estimate`의 detailSection은 지도 카메라로 추정한 [왼쪽, 아래, 오른쪽, 위] 비율이다. 값이 없으면 추가 영역을 만들지 못했다는 뜻이다. 실제 사진 존재 여부나 가림 검토 완료를 나타내지 않는다. 건물 높이와 차량, 수목 등은 사진에서 따로 확인한다.

### 사진 오차 기록

고정 표본 대조 시 각 방향의 before와 after 아래 counts에 [분자, 분모]를 보존한다. RGB는 크기 정규화 후 채널별 절대 차이의 합과 전체 채널 값 개수, 경계선은 각각 미대응 경계 픽셀 수와 해당 방향의 전체 경계 픽셀 수다. 분모가 0인 경계선은 정의되지 않으며 대조가 실패한다. 기존 단일 지표의 출력 정밀도는 유지한다. changes와 개선 및 악화 판정은 정수 비율끼리 비교한 차이를 사용하므로 표시값의 차이와 다를 수 있다. 고정 표본의 일치는 전체 거리 검증과 별개다.

### 별도 전체 건물 검사

기존 13개 표본은 계속 기본 명령으로 검사한다. 1,208채의 원본이 모두 준비되면 별도 목록을 생성한다. 첫 13개는 기존 순서, 나머지는 ID 문자열 순서다. 이 파일과 원본, 결과 JSON은 공개하지 않는다. 전후 버전에서 동일한 목록을 사용해 서로 다른 새 디렉터리에 각각 렌더한다.

```sh
set -e
work=$(mktemp -d)
node tools/streetview/paired-views.cjs --all > "$work/views.json"
# 수정 전
GFX=high STILL=1 NAVER_VIEWS="$work/views.json" node tests/run.js tests/district-survey-views.js "$work/before"
# 같은 카메라 목록으로 수정 후
GFX=high STILL=1 NAVER_VIEWS="$work/views.json" node tests/run.js tests/district-survey-views.js "$work/after"
node tools/streetview/paired-views.cjs --all --compare "$work/before" "$work/after" > "$work/results.json"
```

대상별 원본 한 장을 요구하며 중복이나 누락을 자동 선택으로 해결하지 않는다. 원본 SHA-256, OSM ID, 카메라, 원본 1280×720과 렌더 960×540 해상도를 검사한다. 13개만 있는 경우 전체 결과는 발행하지 않는다. 건물당 한 시점의 수치이며 건물 전체 면의 관측, 가림 검토, 개별 모델링 완료를 보장하지 않는다.

### 별도 재촬영 후보 탐색

`node tools/streetview/project.cjs --estimate --alternates`는 기본 투영에 실패하거나 전체 또는 잘린 외벽의 지도 시선이 8개 미만이면 alternate를 계산한다. 기존 위치와 1m 넘게 떨어지고 외벽 중앙에서 45m 이내인 조사 지점 중 가까운 8곳까지 검사한다. 11개 시선이 모두 통과하고 지도상 다른 건물과 겹치는 구간이 없으며 외벽 면적 절반 이상이 들어오는 후보 중 보이는 면적이 가장 큰 지점을 제안한다. 동률이면 가까운 위치를 우선한다.

road와 index는 district-road-survey.js의 도로명과 0부터 시작하는 위치 번호다. null이면 이 조건을 만족하는 후보가 없다. 추정값이므로 실제 촬영 위치와 화각은 현장에서 확인해야 한다. 촬영 대기열 및 고정 평가 시점에는 반영하지 않는다.

### 이웃 건물 사진의 가장자리에서 외벽 찾기

`node tools/streetview/cross-views.cjs --estimate`는 기존 촬영 계획의 카메라로 이웃 외벽이 얼마나 더 보일지 모의 검사한다. 사진이 있는 환경에서는 `node tools/streetview/cross-views.cjs --recover data/raw`로 wide와 rest에 이미 저장된 사진을 대조한다. 네트워크를 사용하지 않는다.

- 외벽 중앙에서 45m 이내인 이웃 사진의 실제 위치, 방위, 상하 각도, 눈높이와 화각을 유지하고 투영 대상 벽만 바꾼다. 새 위치로 이동하거나 사진을 회전해 보이지 않던 부분을 채우지 않는다.
- 기존 정면화 기준과 지도 가림 검사를 통과한 직사각형을 40×40 격자에서 비교한다. directCells는 직접 촬영 후보 영역의 합집합, extraCells는 그 밖에서 이웃 사진 한 장으로 추가할 수 있는 최대 칸 수다. 지도상 가시 면적이며 실제 사진에 나타나는 사람, 나무, 차량, 촬영 시차는 검토하지 못한다.
- 결과는 원본 폴더의 private-review/cross-views 아래에 촬영명별로 분리한다. 기존 파일의 원본 해시, 투영 기록 또는 결과 해시가 다르면 check-source를 반환하고 덮어쓰지 않는다. 직접 촬영 합집합, 기본 미리보기, 검증용 원본 및 평가 표본은 그대로 둔다. projected와 existing 모두 수동 검토 대상으로 남는다.
- 첫 이웃 후보의 sourceOsm과 extraCells를 유지한다. 그다음에는 앞서 선택한 모든 직사각형을 제외하고 새로 보이는 칸이 가장 많은 카메라를 차례로 선택한다. views의 newCells는 각 단계에서 추가된 칸 수다. unionCells는 directCells에 모든 newCells를 더한 지도 추정치다. 같은 칸은 한 번만 센다.
- 사진별로 별도 검토하며 합성하지 않는다. views 중 하나라도 check-source라면 해당 건물에도 check-source를 표시한다. unionCells에는 파일 검사가 실패한 후보도 포함될 수 있어 실측 면적이나 복원 완료율로 사용할 수 없다.

### 겹치는 사진에서 세부 묘사 후보 찾기

같은 명령의 detail은 추가 면적이 없는 이웃 시점도 검사한다. 정면화 전 사각형의 네 꼭짓점에서 평면 투영 변환을 구하고, 40×40 격자 중심마다 외벽 1m가 영상에서 차지하는 픽셀 수를 추정한다. 가로와 세로가 비스듬하게 겹치는 경우를 고려해 변환 미분 행렬의 작은 특잇값을 사용하고, 저장할 미리보기의 가로와 세로 픽셀 밀도 중 낮은 값으로 상한을 둔다.

직접 시점과 선택한 모든 이웃 시점 중 해당 칸의 가장 높은 밀도보다 1.5배 이상인 칸이 80개 이상이면 그 칸이 가장 많은 후보 하나를 남긴다. 두 기준은 검토 순서를 위한 추정값이다. detail.spans의 각 항목은 아래에서 센 행, 왼쪽에서 센 시작 열, 끝 열(미포함) 순이고 0부터 센다. detail.improvedCells는 이 구간의 칸 수다. unionCells에는 더하지 않는다. 흔들림, 반사, 실제 가림을 사진에서 검토하기 전에는 선명도 향상을 보장할 수 없다.

--recover는 후보를 원본 폴더의 private-review/cross-detail 아래에 분리한다. 기존 사진, 기본 정면화, 면적 추가 후보, 평가 카메라와 표본은 바꾸지 않는다. 원본이나 미리보기의 해시가 달라지면 해당 건물은 check-source가 된다.

### 같은 외벽을 두 시점에서 대조하기

- `node tools/streetview/overlap.cjs --estimate --entries`는 기존 계획상의 카메라가 같은 외벽을 얼마나 함께 보는지 추정한다. 직접 시점과 이웃 시점의 거리가 2m 이상이고 이웃 시점이 대상 외벽 중심에서 45m 이내여야 한다. 기존 정면화와 지도 가림 검사를 통과한 두 사각형의 교집합이 40×40칸 중 최소 80칸이며 두 축 각각 4칸 이상인 쌍 중 가장 넓은 쌍을 남긴다.
- entry는 **새 촬영**을 위한 별도 제안이다. 기존 시점과 2m 이상 떨어진 도로 조사점에서 외벽 하단 3.2m를 향한다. 거리 3~30m, 벽 정면에서 60도 이내, 폭 70% 이상, 하단 누락 30cm 이하로 제한한다. 추정 폭 비율과 하단 최저 픽셀 밀도를 곱해 선택한다. 실제 파노라마가 다른 위치에 붙을 수 있다. 원본의 각도, 촬영 대기열, 평가 표본을 변경하지 않는다.
- `node tools/streetview/overlap.cjs --review data/raw`는 wide와 rest의 보정된 원본만 읽는다. 동일 파노라마, 해시가 같은 사진 또는 잘못된 해상도는 대조하지 않는다. 선택한 쌍의 각 격자 중심을 양쪽 원본에 투영하고 3×3 평균 RGB를 비교한다. 채널별 차이의 중앙값을 뺀 뒤 세 채널 절댓값의 평균이 40을 넘는 칸을 spans로 기록한다. 아래에서 센 행, 왼쪽에서 센 시작 열과 끝 열(미포함) 순이고 0부터 센다.
- 이 기준은 가림 검토를 돕기 위한 추정이다. 반사, 시차, 간판 변경, 정합 오차도 차이를 만들 수 있으며 가림 판정이나 게임 평가 지표로 쓰지 않는다. 차이가 없어도 needs-review로 남는다. 결과는 표준 출력에만 나오며 해시를 포함하는 실제 사진 검토 결과는 비공개로 관리한다.

### 기존 사진에서 출입구 하단을 추가로 정면화하기

- `node tools/streetview/entrances.cjs --estimate`는 기존 촬영 계획으로 모의 검사한다. `node tools/streetview/entrances.cjs --recover data/raw`는 wide와 rest의 보정된 원본만 읽어 촬영 각도와 화각을 그대로 사용한다. 네트워크를 쓰지 않는다.
- 건물 전체를 대상으로 찾은 가장 큰 직사각형에서 입구 하단이 잘릴 수 있다. 외벽의 아래 3.2m를 별도 평면 범위로 잡아 다시 투영한다. 하단에서 30cm 이내로 시작하고 2.1m 이상까지 보이는 영역을 찾는다. 이보다 낮은 건물은 실제 모델 높이에서 자른다. 문이 있다는 판정은 아니다.
- 가림이 있는 기본 미리보기를 포함해 기존 직접 시점, 이웃 시점, 세부 시점 중 하나라도 일부를 덮는 칸은 제외하고 새 칸이 가장 많이 남는 후보 하나를 고른다. newBandCells와 spans는 하단 범위 안의 40×40 격자다. 전체 외벽 기준의 unionCells와 합산하지 않는다. bandRect는 하단 범위 기준, rect는 전체 외벽 기준이다.
- 원본 폴더의 private-review/entrances 아래에 촬영명별로 분리한다. projected와 existing 모두 수동 검토 대상이다. 원본이나 결과 해시가 바뀌면 check-source로 반환하고 덮어쓰지 않는다. 사진 가림 검토, 모델링 완료, 동일 시점 평가에 자동 반영하지 않는다.

### 두 이웃 시점으로 가림 검토 보완

`node tools/streetview/overlap.cjs --estimate --indirect`로 추가 후보를 찾고, 원본이 있으면 `node tools/streetview/overlap.cjs --review data/raw --indirect`로 대조한다. 기존 직접 시점 쌍을 우선 유지한다. 기존 쌍이 없는 대상에 한해 두 이웃 촬영의 교집합을 같은 거리와 면적 기준으로 검사한다. `indirect: true`인 행은 `firstSourceOsm`과 `sourceOsm`이 양쪽 출처다. 대상 건물의 촬영 실적이나 사진 평가 표본에 합산하지 않는다. 불일치 영역은 사람이 확인해야 하며 원본, 정면화 결과, 게임 재질에 자동으로 반영되지 않는다.

`node tools/streetview/overlap.cjs --review data/raw --indirect --align`은 검토할 두 사진에서 동일한 외벽 교집합만 같은 크기로 정면화한다. 각 원본 폴더의 `private-review/overlap/<격자 경계>/<촬영 이름>/`에 비공개 미리보기와 메타데이터를 둔다. 두 원본의 해시와 카메라별 원근 변환을 유지한다. 한 축이 16픽셀 미만이면 생성하지 않는다. 기존 결과와 충돌하거나 원본이 바뀌면 덮어쓰지 않고 `check-source`로 기록한다. 결과는 미승인 상태로 유지하며 저장소에 올리지 않는다.

### 세 시점으로 가림 후보 구분

`node tools/streetview/overlap.cjs --estimate --indirect --third`는 기존 두 시점을 그대로 두고 각각에서 2m 이상 떨어진 세 번째 시점을 찾는다. 대상 중심 45m 이내에서 세 사진의 공통 범위가 40×40 격자 중 최소 80칸, 각 축 4칸 이상이어야 한다.

`node tools/streetview/overlap.cjs --review data/raw --indirect --third --align`은 원본이 있을 때 세 시점의 같은 부분을 각 원본 폴더 아래 private-review/three-views에 정면화한다. 파노라마 ID, 위치, 원본 해시 중 하나라도 중복되면 독립된 세 시점으로 쓰지 않는다. 각 사진 쌍의 공통 영역에서 노출 차이를 보정한 RGB 차이를 계산한다. 두 시점이 일치하고 남은 한 장만 두 장 모두와 다르면 해당 사진의 suspectByView에 기록한다. 그 밖의 불일치는 ambiguous에 따로 센다. 가림, 조명, 반사, 시차를 수동 검토하기 위한 단서이며 자동으로 사진을 합치거나 평가에서 제외하지 않는다.

### 세 시점 대조를 위한 추가 조사점

`node tools/streetview/overlap.cjs --estimate --indirect --survey`는 세 시점이 겹치지 않는 대상에서 원래 계획 시점과 별개인 조사점 두 곳을 제안한다. 기존 도로 조사점에서 외벽 중심까지 3~30m, 정면에서 60도 이내, 각 시점 간 2m 이상이면서 세 시점의 지도상 공통 영역이 가장 넓은 조합을 사용한다. survey의 두 카메라는 새로 촬영해야 한다. index는 도로별 0부터 시작하며 horizontalFov는 수평 화각이다. 파노라마가 실제로 붙은 좌표에서 재투영한 뒤 독립성과 가림을 다시 확인한다. 원본 집계나 고정 평가 표본에는 넣지 않는다.

### 보조 시점 수집과 원본 분리

- `node tools/streetview/supplement.cjs --plan`은 촬영하지 않고 후보를 출력한다. 세 시점이 이미 겹치는 계획은 건너뛴다. 나머지 대상은 기존 조사점 두 곳에서 외벽 전체를 볼 수 있으면 두 곳을, 그렇지 않으면 입구 관찰 후보가 있는 경우에만 한 곳을 제안한다.
- `node tools/streetview/cap.js supplement data/raw --plan`은 wide와 rest에서 보정된 직접 원본이 하나인 대상만 고른다. 여기서 경로 인자는 두 원본 폴더의 상위 디렉터리다. 기본 수집과 별개이며 보조 촬영은 기본 수집이 끝난 후 실행한다.
- `node tools/streetview/cap.js supplement data/raw`는 NAVER_CLIENT_ID 환경변수를 사용한다. 결과는 data/raw/supplement에만 저장한다. 원래 건물 높이는 유지하고 입구 촬영에서만 아래 3.2m를 향한다. 실제 파노라마와 화각으로 다시 투영하고 각 저장 직후 해당 건물만 대조한다. 파일명과 메타데이터가 충돌하면 원본을 덮어쓰지 않는다.
- `node tools/streetview/supplement.cjs --review data/raw --align`은 별도 수집 없이 대조를 재실행한다. 같은 파노라마나 2m 이내로 붙은 중복은 독립 시점으로 쓰지 않는다. 검토용 결과는 private-review 안에만 저장한다. 보조 사진은 원본 ID 합집합, 고정 카메라 평가, 가림 검토 완료 집계에 포함하지 않는다.
