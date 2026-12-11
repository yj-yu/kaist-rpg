# 대전 시내 거리뷰 대조

캠퍼스 밖 대전 시내를 실제와 맞추려고 네이버 거리뷰를 근거로 쓴다. 사진 파일은 공개 저장소에 넣지 않는다. 저장소에는 도구, 관측값, 그리고 각 관측의 panoId와 촬영일만 둔다.

## 자료
- `content/daejeon/streetview-observations.json`: 둔산, 궁동/어은동, 유성 건물 201곳의 외관 관측. `at`은 게임 x,z(OSM 외곽선 중심점)이고, 기반 건물 외곽선이 이 점을 품으면 같은 건물로 본다. 건물 id가 지도 재구축 때 바뀌어도 쓸 수 있게 위치로 맞춘다.
  - 필드: `floors`, `kind`, `wall{hex,material}`, `glass{hex,share}`, `windows`(curtain_wall, ribbon, punched_grid, vertical_fins, balcony), `accent`, `groundFloor`(shops, lobby_glass, pilotis, parking_entry, solid), `roof`, `signage`, `street`(앞 보도, 가로수, 소품), `confidence`(clear, partial), `source{panoId,photodate,pan,cameraGame}`.
  - 대부분 2026-11-10~11 촬영(가을, 은행나무 단풍). 일부 지점은 2020년이나 2026-04 사진이다.
- `content/daejeon/streetview-streets.json`: 도로 255곳(쓸 수 있는 것) 관측. `at`은 카메라 게임 x,z. 차로 수, 중앙분리, 노면 표시, 보도 폭과 포장, 연석, 가로수 종과 간격과 높이, 식수대, 가로등, 전봇대, 소품, 길가 건물, 주차. 요약: 큰길 차로 중앙값 primary 8, secondary 5, tertiary 4, 보도 약 4m(골목 3m), 연석 대부분 화강석, 가로수 간격 약 8m(큰길 은행나무와 느티나무, tertiary는 메타세쿼이아가 많음).
- 원본 캡처, 같은 시점 게임 화면, 나란히 비교판은 프로젝트 공유 폴더 `streetview/`에 있다(저장소 밖).

## 도구 (`tools/streetview/`)
- `pano.html`: Maps JS API v3 Panorama 뷰어. 네이버 콘솔에 등록된 서비스 URL이 `http://localhost`라서 80번 포트로 띄운다. Client ID는 주소 인자(`?id=`)로만 넘기고 파일에 쓰지 않는다. Client Secret은 쓰지 않는다.
- `capture.cjs`: `NID=<client id> node tools/streetview/capture.cjs targets.json out 4`. 지정 시점, 건물 정면, 도로 4방향을 찍고 `index.jsonl`에 panoId, 실제 촬영 좌표, 게임 x,z, 촬영일, pan(북 0, 시계방향), tilt, fov(수평)를 남긴다.
- `targets.py`: OSM API에서 권역 주변을 받아 건물 정면 대상(도로 위 시점 자동 선택)과 도로 표본을 만든다.
- `gameshot.cjs`: 같은 좌표와 방향으로 게임 화면을 찍는다. 저장소 폴더를 8090번으로 서빙하고, 평소 모드에서 `K.daejeon.prepare(x,z)` 뒤 지면 +2.5m 카메라로 `K.scene`을 그린다.
- `board.py`: 거리뷰와 게임 화면을 나란히 붙인 비교판(`index.html`).

## 주의
- 클라우드 프록시는 평문 http를 막는다. `capture.cjs`는 페이지가 요청하는 http 주소를 https로 바꿔 보낸다.
- 네이버는 가장 가까운 파노라마를 고르므로 지하차도 안 화면이 걸릴 수 있다(둔산지하차도 등). 위쪽이 어두운 화면은 40m쯤 옮겨 다시 찍는다.
- 거리뷰는 텍스처와 모델링 근거로 쓸 수 있다(CLAUDE.md). 쓸 때 panoId와 촬영일을 남긴다.

## 첫 비교에서 본 공통 차이 (2026-12-11)
- 시내 길에 가로수가 없다. 실제 둔산 큰길은 은행나무, 메타세쿼이아, 느티나무 가로수와 보도 화단이 이어진다.
- 보도와 차도 사이 지형이 볼록 솟아 건물 1층을 가린다.
- 백화점(갤러리아 타임월드의 흰 삼각 패널 외피)처럼 창이 없는 외벽도 창 격자로 그려진다.
- 시청, 정부청사처럼 높은 관청 건물의 밝은 석재 외벽, 세로 창 띠가 회색 상자로 단순화돼 있다.
- 버스 쉼터, 가로등, 보행 울타리, 1층 간판 같은 길가 요소가 거의 없다.

## 새 기반(PR 136) 대조에서 본 것 (2026-12-11, 게임 11월)
- 가로수 수관이 낮고 넓어 보행자 시야를 막는다. 실제는 3.5~4m 아래가 비고, 은행나무와 메타세쿼이아는 좁은 원뿔형이다.
- 12월 잎 진 수관은 사각 점 discard가 가까이서 화면 노이즈처럼 보인다.
- 상가 건물 저층의 큰 색 간판, 관청과 아파트 앞 후퇴 공간(생울타리, 벽돌 기둥 울타리, 소나무 줄)이 없다.
- 큰 상업 건물이 맨 상자로 나온다. 외벽 색과 재질은 `streetview-observations.json`으로 맞출 수 있다.
