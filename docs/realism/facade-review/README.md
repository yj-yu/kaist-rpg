# KAIST 캠퍼스 외관 비교

게임에서 교내 건물과 부속 시설 171곳을 동서남북과 위에서 보고 보행자 높이까지 접근했다. KAIST 건물 사진, 학과 자료, 현장 거리뷰에서 확인한 면을 기준으로 전경 방향을 골랐다. 같은 카메라와 조명으로 `main`의 `cdaf06f`와 수정본을 촬영했다. [비교표 카메라 위치](cameras.json)

## 실제 사진과 같은 면에서 본 다섯 곳

각 행은 두 버전에서 카메라와 조명을 같게 두었다. 다솜관은 실제 게임에서 주변 건물과 도로를 포함해 촬영했고, 다른 네 곳은 건물을 단독으로 촬영했다. 오른쪽 열에서 학교 원본 사진이나 같은 방향의 거리뷰를 열 수 있다.

| 건물 | main 기준 | PR 브랜치 | 실제 사진 |
|---|---|---|---|
| **KAIST 미술관**<br>주차장 쪽에서 보이는 큰 창의 위치, 오른쪽의 작은 창 두 개와 1층 기둥열 | <a href="samples/513-main.webp"><img src="samples/513-main.webp" width="280" alt="KAIST 미술관 수정 전"></a> | <a href="samples/513-branch.webp"><img src="samples/513-branch.webp" width="280" alt="KAIST 미술관 수정 후"></a> | <a href="https://www.kaist.ac.kr/news/html/news/?mng_no=42510&amp;mode=V"><img src="https://www.kaist.ac.kr/_prog/download/?editor_image=/images/000087/photo1_4.jpg" width="280" alt="KAIST 미술관 KAIST 공식 사진"></a> |
| **카이스트약국**<br>약사발 표지, 처마 안으로 물린 출입문, 흰 기둥과 하부 환기창 | <a href="samples/500-main.webp"><img src="samples/500-main.webp" width="280" alt="카이스트약국 수정 전"></a> | <a href="samples/500-branch.webp"><img src="samples/500-branch.webp" width="280" alt="카이스트약국 수정 후"></a> | <a href="https://www.kaist.ac.kr/site/map/index.html?mng_no=240"><img src="https://www.kaist.ac.kr/_prog/download/?site_dvs_cd=kr&amp;func_gbn_cd=locate&amp;atch=atch_img&amp;mng_no=240" width="280" alt="카이스트약국 KAIST 공식 사진"></a> |
| **E7 의과학연구센터**<br>왼쪽 파란 계단띠와 건물 번호, 다섯 줄의 쌍창과 들여놓은 최상층 | <a href="samples/55-main.webp"><img src="samples/55-main.webp" width="280" alt="E7 의과학연구센터 수정 전"></a> | <a href="samples/55-branch.webp"><img src="samples/55-branch.webp" width="280" alt="E7 의과학연구센터 수정 후"></a> | <a href="https://www.kaist.ac.kr/site/map/index.html?mng_no=64"><img src="https://www.kaist.ac.kr/_prog/download/?site_dvs_cd=kr&amp;func_gbn_cd=locate&amp;atch=atch_img&amp;mng_no=64" width="280" alt="E7 의과학연구센터 KAIST 공식 사진"></a> |
| **E9 학술문화관 도로면** | <a href="samples/466-main.webp"><img src="samples/466-main.webp" width="280" alt="E9 학술문화관 도로면 main"></a> | <a href="samples/466-branch.webp"><img src="samples/466-branch.webp" width="280" alt="E9 학술문화관 도로면 수정 후"></a> | <a href="https://www.kaist.ac.kr/site/map/index.html?mng_no=65"><img src="https://www.kaist.ac.kr/_prog/download/?site_dvs_cd=kr&amp;func_gbn_cd=locate&amp;atch=atch_img&amp;mng_no=65" width="280" alt="KAIST 공식 사진에서 보이는 학술문화관 타공벽과 큰 창 세 개"></a> |
| **W4-3 다솜관 서쪽 도로** | <a href="samples/w4-3-road-main.webp"><img src="samples/w4-3-road-main.webp" width="280" alt="W4-3 다솜관 서쪽 도로 main"></a> | <a href="samples/w4-3-road-branch.webp"><img src="samples/w4-3-road-branch.webp" width="280" alt="W4-3 다솜관 서쪽 도로 수정 후"></a> | [서쪽에서 바라본 실제 로비와 생활동 · 2026년 11월](https://map.naver.com/p?p=l_uguTq2UTwU4emDD3UhvQ,69.9,12,70,Float) |

## 다른 방향에서 다시 대조한 결과

동측 44곳은 건물마다 여섯 방향의 게임 화면을 확인하고, E4·E9는 설계사 사진 열 장을 더 대조했다. 북측 40곳은 69개 촬영 위치의 거리뷰 79장, 서측 34곳은 73개 위치의 거리뷰 93장을 게임에서 같은 위치와 방향으로 다시 촬영했다. 부속 시설 53곳은 기존 거리뷰 176장과 추가로 확보한 20장을 대조했다. 파노라마의 카메라 높이는 노면에서 2.25~2.6m로 추정했다.

이 대조에서 동측 10곳, 북측 7곳, 서측 9곳, 부속 시설 12곳의 외관을 바꿨다. E9은 흰 타공벽에서 폭이 서로 다른 큰 창 세 개가 보이는 위치를, N15는 서쪽 끝벽의 작은 창 두 개를 실제 사진에 맞췄다. W1-2는 회색 지상층 위로 벽돌층 세 개와 무창 파라펫을 쌓았고, 다솜관은 두 높은 날개 사이의 낮은 유리 로비를 복원했다. 화물 반입동은 하역대 안쪽 셔터, 아래 통풍구, 포장 마당의 높이를 맞췄다.

## 건물별 실제 사진과 회전 영상

구역별 표에서 해당 건물의 사진과 GIF를 열 수 있다. 영상은 건물 주위를 한 바퀴 돈 뒤 지붕과 중정을 내려다보고, 마지막에 가까운 거리에서 입면을 비스듬히 훑는다.

| 구역 | 외곽선 | 주요 입면 확인 | 일부 면 확인 | 항공 윤곽 확인 | 사진과 GIF |
| --- | ---: | ---: | ---: | ---: | --- |
| 동측 | 44 | 39 | 5 | 0 | [동측 44곳](east-audit.md) |
| 북측 | 40 | 36 | 4 | 0 | [북측 40곳](north-audit.md) |
| 서측 | 34 | 29 | 5 | 0 | [서측 34곳](west-audit.md) |
| 부속 시설 | 53 | 31 | 20 | 2 | [부속 시설 53곳](annex-audit.md) |

W3 북쪽의 긴 부속동(OSM 1526677023)과 푸른 지붕 옆 좁은 부속동(OSM 1527734615)은 지상 사진에서 창과 출입문을 판독하기 어렵다. 다른 건물도 촬영 시기와 가림 정도가 달라 후면, 지붕 설비, 창 깊이의 근거 범위를 각 행에 기록했다. 반복창의 세부 단면 치수와 블라인드 위치는 게임용 추정값이다.

## 보행 시점의 창호와 외장

E8의 십자 창살, E14의 세 칸 창은 비스듬히 볼 때 창살 옆면과 유리 사이가 보인다. 반복창은 폭에 관계없이 약 46mm의 알루미늄 단면을 유지하고, 유리는 벽에서 약 15cm 안으로 들어간다. 건물별로 직접 만든 회랑, 발코니, 박공 현관과 커튼월에는 별도 치수를 썼다.

![세종관과 본관 창호를 실제 게임에서 같은 거리와 각도로 비교](window-detail.webp)

![디자인센터와 W16의 전경, 연구동 현관과 박공지붕 창고의 실제 게임 화면](walk.webp)

여울관 필로티는 출입문 앞 주차장 높이를 조정하고 보행면을 검사했다. [여울관 주차장과 입구](yeoul-parking.webp)

## 렌더링과 검증

| 구분 | main | PR |
| --- | ---: | ---: |
| 교내 외관 메시 | 78 | 77 |
| 반복창 수 | 16,643 | 16,490 |
| 근접 시점에서 그린 외관 삼각형의 중앙값 | 86,368 | 115,231 |
| 같은 측정의 90백분위 | 222,747 | 300,726 |

저사양 모드, 768×472픽셀에서 171곳의 같은 근접 카메라로 교내 외관만 집계했다. 거리별로 반복창 하나에 26개, 14개, 2개의 삼각형을 사용한다. 수치는 형상의 복잡도를 나타낸다. 기기별 프레임 속도는 별도로 측정해야 한다. 이 문서의 이미지는 게임 배포에서 제외된다.

데스크톱과 모바일 부팅, 여울관 지면 높이, W10 셔터, 창틀의 거리별 전환, 외관 관측자료 검사가 통과했다. 기존 전체 외관 검사는 학생 발바닥이 지면보다 약 1.4cm 낮아 두 버전에서 같은 위치에서 멈췄다. 해당 항목만 제외한 별도 실행에서 양쪽 모두 건물 연결, 출입구, 중정, 계단, 창틀 검사를 통과했다.

## 건물별 비교표

각 표의 열은 전경 main, 전경 PR, 근접 main, 근접 PR 순이다.

### 동측

- [E1 KAIST 정문 경비실 ~ E3-5 크래프톤SoC빌딩](east-1.webp)
- [E3 북측 연결부 ~ E6-3 생명과학과](east-2.webp)
- [E6-4 화학과 ~ E12 중앙기계실](east-3.webp)
- [E13 인공위성연구센터 ~ E22 기초과학연구원 KAIST 캠퍼스](east-4.webp)
- [KAIST 미술관 ~ 폐기물 처리장 및 냉각가스 보관소](east-5.webp)

### 북측

- [N0 동문 경비실 ~ N7-2 항공우주공학과](north-1.webp)
- [N7-3 기계공학과 ~ N13-1 장영신 학생회관](north-2.webp)
- [N14 사랑관 ~ N23 fMRI 센터](north-3.webp)
- [N24 LG세미콘홀 ~ 카이라운지](north-4.webp)

### 서측

- [W1 응용공학동 ~ W4-1 여울관](west-1.webp)
- [W4-2 나들관 ~ W6 나래관](west-2.webp)
- [W6 미르관·나래관 공용동 ~ W13 메타융합관](west-3.webp)
- [W15 스마트도시공학센터 ~ 물탱크](west-4.webp)

### 부속 시설

- [주차장 옆 셔터동 ~ 부속 시설 1524542411](annex-1.webp)
- [E3-1 전산학부 현관 차양 ~ 붉은 창틀의 공학동 별관](annex-2.webp)
- [부속 시설 1526677023 ~ 낮은 유리 채광창](annex-3.webp)
- [부속 시설 1527207788 ~ 부속 시설 1527898785](annex-4.webp)
- [부속 시설 1528041913 ~ 부속 시설 1533770046](annex-5.webp)
- [부속 시설 1533770047 ~ 돔형 시설](annex-6.webp)
