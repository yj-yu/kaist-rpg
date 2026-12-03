# 밀어서 들어가는 캠퍼스 로비

지도에서 **실내 입장**을 누르고 건물을 고르면 실제로 열리는 현관에 핀이 찍힌다. 문까지 걸어가 그대로 밀면 들어갈 수 있다. 여덟 곳 중 다솜관과 카이마루에는 양개문이 두 쌍씩 있다.

## 건물별 입장층

현관이 있는 층의 외벽을 따라 실내 바닥과 천장, 보행 경계를 맞췄다. 여덟 건물에서 현관과 연결된 보행 면적은 **1,933㎡에서 16,448㎡**로 늘었다.

![여덟 건물에서 같은 축척으로 비교한 현관과 연결된 이전 보행 영역과 새 보행 영역](floor-coverage.webp)

| 건물 | 걸어서 갈 수 있는 곳 | 이전 보행 면적 | 현재 보행 면적 |
| --- | --- | ---: | ---: |
| E9 학술문화관 | 안내대에서 긴 열람동을 가로질러 자료 서가, 그룹 열람석, 연못 쪽 창가 | 184㎡ | 3,265㎡ |
| W2-1 인터내셔널센터 | 접수대에서 양쪽 날개로 이어지는 서측 방문자 서비스 공간과 동측 국제회의실, 카페 잇 | 78㎡ | 1,984㎡ |
| N3 류근철스포츠컴플렉스 | 농구 코트에서 탁구장, 무예실, 관중석 뒤 회랑 | 824㎡ | 3,064㎡ |
| N11 카이마루 | 안쪽 배식대에서 서측 식당 홀과 뒤쪽 퇴식 통로 | 322㎡ | 2,376㎡ |
| W2 서측 학생회관 | 서맛골에서 동쪽 배식 홀과 서쪽 은행, 여행사 창구 | 133㎡ | 2,464㎡ |
| W4-3 다솜관 | 공동 현관에서 매점, 택배 보관 공간, 안쪽 공용 열람석 | 111㎡ | 1,270㎡ |
| E14 본관 | 방문객 로비에서 양쪽 업무동의 상담석과 회의 공간 | 128㎡ | 1,270㎡ |
| E9-1 KAIST 미술관 | 첫 전시실에서 판화와 조각 전시 공간을 지나 후면 전시실 | 152㎡ | 755㎡ |

직전 PR 버전 `867b80c`와 현재 게임에서 같은 위치에 20cm 격자를 놓고, 현관에서 걸어서 이어지는 칸만 합산했다. 벽과 가구가 차지한 자리는 제외했다. 건물별 면적은 반올림했다. [보행 면적 검사](../../tests/enterable-floor-area.js)

학술문화관은 도로 쪽 현관이 닿는 층의 유리 외벽, 체육관은 야외 처마 아래로 들어간 실내 외벽, 미술관은 낮은 층의 꺾인 벽을 기준으로 삼았다. 공개 시설 안내와 사진을 참고했고, 실내 칸막이와 가구 배치는 게임에 맞춰 구성했다. [KAIST 도서관 층별 안내](https://library.kaist.ac.kr/libGuidance/libUse/fcltyGuidance.do) / [학술문화관 설계사 사진](https://www.gansam.com/works/work.php?idx=2499&ptype=view) / [카페 잇 시설 안내와 사진](https://www.kaist.ac.kr/kr/html/campus/053305.html) / [류근철스포츠컴플렉스 시설 사진](https://sports.kaist.ac.kr/pages/sub/sub_0201)

현관에서 안쪽까지 걸어가는 장면을 게임에서 촬영했다. [학술문화관 창가 열람석](library-entry.gif) / [인터내셔널센터 카페 잇](international-center-entry.gif) / [카이마루 배식대](kaimaru-entry.gif)

## 이전 로비 확장 단계의 게임 화면

아래 이미지는 `a8c3b50`에서 촬영했다.

![여덟 건물 안쪽의 확장 공간을 게임에서 본 모습](walkable-interiors.webp)

왼쪽과 가운데는 직전 버전과 확장 후 동일한 눈높이와 위치에서 찍었다. 오른쪽은 학교가 공개한 실제 시설 사진이며 촬영 방향은 다르다. [N3 주경기장](https://sports.kaist.ac.kr/resources/wis-layout/images/sub/02/md_img_01.png) / [N11 카이마루](https://www.kaist.ac.kr/kr/img/content/sub05/sub0503_img09.jpg) / [W2 서맛골](https://www.kaist.ac.kr/kr/img/content/sub05/sub0503_img02.jpg)

![주경기장, 카이마루, 서맛골의 실내 확장 전과 후 및 실제 사진](interior-depth-comparison.webp)

![체육관 현관에서 관람 난간 옆을 돌아 농구 코트 중앙으로 걸어가는 게임 장면](court-walk.gif)

## 현관을 처음 열었던 버전의 비교

| 건물 | 현관에서 들어서면 보이는 공간 | 참고 자료 |
| --- | --- | --- |
| E14 본관 | 파란 테두리와 흰 차양 아래의 현관, 방문객 안내대, 대기 의자와 부서 안내판 | [공식 현관 사진](https://www.kaist.ac.kr/site/map/index.html?mng_no=13) |
| E9 학술문화관 | 타공 외벽 아래 유리 현관, 책이 놓인 공동 열람 테이블과 정보서비스 안내대 | [설계사 사진](https://www.gansam.com/works/work.php?idx=2499&ptype=view) · [도서관 시설 안내](https://library.kaist.ac.kr/libGuidance/libUse/fcltyGuidance.do) |
| N3 류근철스포츠컴플렉스 | 기둥 아래 현관에서 관람 난간까지 걸으면 목재 코트와 색이 나뉜 좌석이 보인다 | [체육시설 안내](https://sports.kaist.ac.kr/pages/sub/sub_0201) · [설계사 실내 사진](https://gansam.com/admin/data/bbs/works/2105111051038_6.jpg) |
| N11 카이마루 | 낮은 계단 끝의 두 쌍문, 메뉴판과 배식대, 색깔 의자를 둔 식사 공간 | [공식 현관 사진](https://www.kaist.ac.kr/site/map/index.html?mng_no=26) · [공식 실내 사진](https://www.kaist.ac.kr/kr/img/content/sub05/sub0503_img09.jpg) |
| W2 학생회관 | 서맛골의 흰 식탁, 빨강·초록 의자와 천장 격자 | [공식 건물 사진](https://www.kaist.ac.kr/site/map/index.html?mng_no=31) · [서맛골 실내 사진](https://www.kaist.ac.kr/kr/img/content/sub05/sub0503_img02.jpg) |
| W2-1 인터내셔널센터 | 국제협력팀과 국제교원및학생지원팀을 표시한 영문·한글 안내판과 방문객 대기 공간 | [공식 건물 사진](https://www.kaist.ac.kr/site/map/index.html?mng_no=250) · [국제처 사무실 안내](https://io.kaist.ac.kr/about/contact.do) |

![새로 들어갈 수 있는 여섯 곳의 게임 실내](campus-rooms.webp)

두 비교표의 왼쪽과 가운데는 `f4026d5`와 여섯 현관을 열었던 `9f59d6b`를 같은 위치에서 찍은 게임 화면이다. 가운데는 문을 직접 밀었을 때의 모습이다. 오른쪽은 KAIST 캠퍼스맵의 실제 외관 사진으로 촬영 거리와 방향은 제각각이다. 실내는 공개 사진과 시설 안내를 참고했고, 확인하기 어려운 가구 위치와 보행 공간의 치수는 게임에 맞췄다.

![본관·학술문화관·스포츠컴플렉스의 수정 전, 수정 후, 실제 사진](campus-entrances-1.webp)

![카이마루·학생회관·인터내셔널센터의 수정 전, 수정 후, 실제 사진](campus-entrances-2.webp)

## 다솜관과 미술관 현관

다솜관은 서쪽 공동 현관의 유리문 두 쌍, KAIST 미술관은 남동쪽 보행로 끝의 유리문 한 쌍으로 들어간다. 도보로 문에 다가가 계속 걸으면 몸이 닿은 쪽으로 문짝이 돌아간다. 물러나면 문이 닫히고, 문 사이에 서 있는 동안은 몸에 닿아 멈춘다.

![다솜관 현관과 미술관 현관의 변경 전후 게임 화면과 실제 사진](entrances.webp)

왼쪽은 외관 PR의 `f9e4214`, 가운데는 로비가 준비된 뒤 같은 카메라에서 본 닫힌 문, 오른쪽은 실제 현관이다. 실제 사진과 게임 화면은 촬영 위치가 다르다. [다솜관 서쪽 거리뷰](https://map.naver.com/p?p=l_uguTq2UTwU4emDD3UhvQ,69.9,12,70,Float) / [KAIST 캠퍼스맵 미술관 사진](https://www.kaist.ac.kr/site/map/index.html?mng_no=621)

## 다솜관

서쪽 마당에서 유리문을 밀면 생활관 게시판과 벤치, ATM이 있는 공용 로비가 보인다. 학교 시설 안내에서 매점과 ATM을 확인했다. 가구의 위치와 실내 치수는 게임용으로 구성했다. [KAIST 매점 안내](https://www.kaist.ac.kr/kr/html/campus/053302.html) / [KAIST ATM 안내](https://www.kaist.ac.kr/kr/html/campus/053304.html)

![다솜관 유리문을 밀고 게시판 앞까지 걷는 장면](dasom.gif)

## KAIST 미술관

전시실 사진에서 보이는 흰 벽, 짙은 조명 레일, 회색 바닥과 낮은 전시대를 참고했다. 판화 두 점과 금속 조형물은 게임을 위해 만들었다. [대전광역시 정문술홀 현장 사진](https://blog.naver.com/storydaejeon/223813172177) / [KAIST 미술관 소개](https://art.kaist.ac.kr/mission/ko/about.do)

![미술관으로 들어가 작품을 둘러보고 같은 문으로 나오는 장면](museum.gif)
