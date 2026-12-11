# 궁동 동쪽(로데오거리 일대) 건물 입면 기록

코드: `realism-gung-east.js` (`KAIST_REALISM.gungEast`). 캠퍼스와 같은 입면 파이프라인(campus-realism.js)으로 건물마다 손으로 쓴 기록을 그린다.

## 방법

- 층수와 준공연도는 건축물대장 요약(heyzip.kr, 주소 코드는 map.json의 `addr-` 앞 19자리)에서 확인했다. 지도에는 3층(높이 10.9m) 기본값이 많았는데, 로데오거리 큰 건물은 실제로 5층에서 8층이었다.
- 벽색, 1층 간판 구간과 색은 `street-elevations.js`(2026-11 네이버 거리뷰 자동 판독)를 썼다. 장면 링크는 `https://map.naver.com/p?p=<장면>,<방향>,10,80,Float`.
- 상호와 위층 임차인은 map.json의 `shops`, `upper`(2025년 6월 기준 상가 자료).
- 2회차에 같은 시점의 거리뷰 사진과 게임 화면을 나란히 놓고 외장, 간판 글자와 색, 점포 순서를 맞췄다. 사진에 안 보이는 면(뒷면, 옥상)은 1회차 추정 그대로다.
- 2회차 도구: `band`(가로 띠 간판), `vtext`(세로 글자), `posters`(유리 시트), `glassAt`, `masts`, `gatePost`(교차로 화살표 기둥), commercial의 `floorBy`(층별 창 형식), `signs`(면별 간판 목록), `extra`(건물별 덧붙임).
- 변 방향은 지도 방위(N, E, S, W)로 적는다. 입면 파이프라인의 `c.polygon`은 정면 기준 좌표라 kit의 변 번호가 지도 꼭짓점 번호와 어긋나서, 변의 바깥 방향을 지도 좌표로 바꿔 쓴다(`compass`).
- 가로 위치는 길에서 벽을 볼 때 왼쪽 0, 오른쪽 1 비율이다.

## 유형 함수

- `commercial`: 근린생활시설. 1층 점포(상자 간판, 알루미늄 틀, 깊이 2.4m의 가게 안: 진열대 또는 카운터와 식탁, 천장 조명 띠), 계단실 출입구와 건물명 판, 위층 띠창, 낱창, 커튼월, 위층 임차 간판(창 아래 띠 간판 또는 유리 시트 글자), 돌출 세로 간판, 맞벽, 뒷면 낱창과 실외기, 난간벽 두겁, 옥탑 계단실과 물탱크.
- `villa`: 다세대, 다가구. 필로티 주차, 계단실 현관과 차양, 계단참 창, 창 난간, 층 띠, 노란 도시가스 배관, 실외기, 옥탑.

## 건물별 근거(2회차: 네이버 거리뷰 사진 대조)

캡처는 `/mnt/project-files/streetview/kaist-surroundings/`(저장소에 넣지 않음). 모두 2026-11 촬영. 층수와 준공연도는 1회차대로 heyzip 건축물대장 요약.

| osm | 건물 | 캡처 | panoId, 촬영일 | 사진에서 옮긴 것 |
| --- | --- | --- | --- | --- |
| addr-3020012200104090000011345 | 대학로151번길 46 (로데오 교차로 남동) | ks-rd-01_105/140/175.jpg, ks-ge-01_180.jpg | [dJAus5aLSK5rU4dYbs0KUw](https://map.naver.com/p?p=dJAus5aLSK5rU4dYbs0KUw,0,10,80,Float) 2026-11-11 | 회베이지 석재 판 낱창, 북쪽 면 3층 아래 검은 띠 청년테라스, 4층 아래 남보라 띠 더 홀릭 보드게임카페, 북서 모서리 세로 간판 셋(보드게임카페, 청년테라스, COIN), 2층 모서리를 감싼 나무 판자 술집(별빛맥주, 청회색 작은 차양), 1층 검은 칠판 외장 안경점(분홍 원 포스터), 옥상 통신 안테나. 교차로 화살표 기둥 둘(궁동로데오거리, RODEO STREET)도 이 기록에서 그린다 |
| addr-3020012200104000004009432 | 궁동로18번길 53 (교차로 북동) | ks-ge-15_0.jpg, ks-rd-01_105.jpg | [EzlZ7SQghAuH5OuOZyXL6A](https://map.naver.com/p?p=EzlZ7SQghAuH5OuOZyXL6A,0,10,80,Float) 2026-11-11 | 석재 판과 거친 돌 띠, 2층 큰 창, 서쪽 모서리 주황 외장 MALA IN THE CUP(크림 간판, 청록 차양), 노란 와플대학(파란 차양), 빈 점포, 2층 위 빨간 최애마라, 동쪽 2층 음식 사진 시트 |
| addr-3020012200104090001009461 | 궁동로18번길 58 | ks-ge-02_270.jpg | [iHR_5Zety8zGsr_QAt0_ew](https://map.naver.com/p?p=iHR_5Zety8zGsr_QAt0_ew,0,10,80,Float) 2026-11-11 | 밝은 외장 띠창, 층마다 가로 간판(24시간 공간커피, Xin chao, PC CAFE), 1층 emart24 |
| addr-3020012200104090007011396 | 성원빌딩, 대학로151번길 38 | ks-ge-03_90.jpg | [ldzUNYrbNNM8ktjtjaDDAg](https://map.naver.com/p?p=ldzUNYrbNNM8ktjtjaDDAg,0,10,80,Float) 2026-11-11 | 컴포즈커피(노란 차양), 계단 통로 위 하루해 현수 간판, BLACK BASKET, 2층 짙은 틀 띠창, 3층 아래 보라 띠 Room Hof Soju |
| addr-3020012200104090006011430 | 대학로151번길 36 | ks-ge-04_90.jpg | [PJRjk7WW92Aqu2jlx1uyYQ](https://map.naver.com/p?p=PJRjk7WW92Aqu2jlx1uyYQ,0,10,80,Float) 2026-11-11 | 1층 위 1.7m 짙은 간판 역전할머니맥주 1982, 북쪽 흰 세로 간판, 2층 유리와 붉은 띠 |
| addr-3020012200104090008011549 | 대학로151번길 32 | ks-ge-05_90.jpg | [DXlh3kVWqVj7lAvR_1wduQ](https://map.naver.com/p?p=DXlh3kVWqVj7lAvR_1wduQ,0,10,80,Float) 2026-11-11 | HOANG SA 검은 상자 간판, 5F Room Cafe, DOG HUNTER 사격장(노란 차양), 2층 반사 유리 |
| addr-3020012200104090009009071 | 진성빌딩, 대학로151번길 28 | ks-ge-06_90.jpg | [V8kk2u8n4LfgIadu85x3jQ](https://map.naver.com/p?p=V8kk2u8n4LfgIadu85x3jQ,0,10,80,Float) 2026-11-11 | 산호색 상자 차양 grab KING, 2층 흰 띠 민취, 3층 큰 창 |
| addr-3020012200104090005011637 | 홍일빌딩, 대학로151번길 26 | ks-ge-07_0.jpg | [J91R9mEfYhQyg-gvtTqpug](https://map.naver.com/p?p=J91R9mEfYhQyg-gvtTqpug,0,10,80,Float) 2026-11-11 | 아임일리터 궁동점(살구색), TRANG BÌNH(빨강), 위층 통유리 |
| addr-3020012200104090003011421 | 대학로155번길 29 | ks-ge-08_270.jpg | [4Wkiby2rqF5Flac_fenrKw](https://map.naver.com/p?p=4Wkiby2rqF5Flac_fenrKw,0,10,80,Float) 2026-11-11 | 짙은 회색 판, いっとり, RICOTACO, 2층 실외기 무리, CY MUSIC 싸이뮤직 |
| addr-3020012200104090002011394 | 대학로155번길 37 | ks-ge-09_270.jpg | [dwgLV9u6fva6IWFIHLGCyg](https://map.naver.com/p?p=dwgLV9u6fva6IWFIHLGCyg,0,10,80,Float) 2026-11-11 | 파란 칠 벽돌 4층(사진 기준, 건축물대장 요약 3층과 다름), 청록 유리 계단실, GRAZIE, 한라맥주, 아재곱창, 곱창 세로 간판. 점포 순서를 1회차와 반대로 고침 |
| addr-3020012200104100002011001 | 대학로151번길 39 | ks-ge-10_270.jpg | [EwfmvuElBzPjqui2liyUWQ](https://map.naver.com/p?p=EwfmvuElBzPjqui2liyUWQ,0,10,80,Float) 2026-11-11 | 흰 광택 판, 가운데 유리, 오늘도탁구 포켓볼, FOMO, 주황 세로 간판 |
| addr-3020012200103990009011185 | 대학로151번길 51 | ks-ge-11_0.jpg | [hIdach65ussaBZyhgNGOFg](https://map.naver.com/p?p=hIdach65ussaBZyhgNGOFg,0,10,80,Float) 2026-11-11 | 상호가 닭섬에서 탕화쿵푸 마라탕으로 바뀜(2026-11), 회백 판, 2층 큰 창 |
| addr-3020012200103990008011154 | 대학로151번길 53 | ks-ge-12_270.jpg | [QM1JGDUYdqZtB_BbWvGfFA](https://map.naver.com/p?p=QM1JGDUYdqZtB_BbWvGfFA,0,10,80,Float) 2026-11-11 | 1층 검은 화강석, 빈 점포, 2층 띠창, 천미 마라탕 2F |
| addr-3020012200104100012009070 | 대학로151번길 27 | ks-ge-13_270.jpg | [O0QTonEiuZ2fV_ve_4oW_A](https://map.naver.com/p?p=O0QTonEiuZ2fV_ve_4oW_A,0,10,80,Float) 2026-11-11 | Baskin Robbins, 자미&타로, MONOVINO |
| addr-3020012200104100000011374 | 대학로145번길 36 | ks-ge-14_90.jpg | [Eowgm4XKhKPhXjliadxYwQ](https://map.naver.com/p?p=Eowgm4XKhKPhXjliadxYwQ,0,10,80,Float) 2026-11-11 | 북쪽 유리문 계단실, 남쪽 Pasta Buono(노란 문), 2층 아치 창 둘 |
| 1530780651 | 탑마트 | ks-ge-16_0.jpg | [AxEk7au1lpqrAhKDA4tixw](https://map.naver.com/p?p=AxEk7au1lpqrAhKDA4tixw,0,10,80,Float) 2026-11-11 | 2층, 위층은 창 없는 은회색 골함석과 빨간 큰 글자, 청록 차양 |
| 523193029 | 천주교궁동성당 | ks-ge-18_1.jpg | [p3l21koOjRtXSRR7U7eadw](https://map.naver.com/p?p=p3l21koOjRtXSRR7U7eadw,0,10,80,Float) 2026-11-11 | 노출 콘크리트, 세로 지느러미 사이 좁은 색유리 창, 가운데 전체 높이 유리 계단탑, 세로 이름판. 종탑 위치는 추정 |
| 1530564042 | 시티팰리스9차 | ks-ge-19_0.jpg | [jaQP7kT6-T8t8fPWRgY-tg](https://map.naver.com/p?p=jaQP7kT6-T8t8fPWRgY-tg,0,10,80,Float) 2026-11-11 | 1, 2층 짙은 화강석과 그릴, 동쪽 주차장 통로, 위층 흰 벽. 1층 점포 없음. 6층은 사진으로 추정 |
| 469361506 | 궁동빌라 | ks-ge-17_83.jpg | [BUehNYwmzenoW4NuMCyOmQ](https://map.naver.com/p?p=BUehNYwmzenoW4NuMCyOmQ,0,10,80,Float) 2026-11-11 | 옆 골목 장면이라 정면을 확인하지 못해 1회차 그대로 |
| addr-3020012200104100008011073 | 정통집 건물(145번길 교차로 남동) | extra kaistside-035_90/180.jpg | [gZYwYw7iu3Dcsj1suJr5Rg](https://map.naver.com/p?p=gZYwYw7iu3Dcsj1suJr5Rg,0,10,80,Float) 2026-11-11 | 흰 큰 간판 정통집, OLENS, 2층 유리, 빨간 띠 마라탕 |
| addr-3020012200103990012011192 | EZ.KONG 건물(교차로 북동) | extra kaistside-035_0/90.jpg | [gZYwYw7iu3Dcsj1suJr5Rg](https://map.naver.com/p?p=gZYwYw7iu3Dcsj1suJr5Rg,0,10,80,Float) 2026-11-11 | 1층 흰 외장 EZ.KONG, 위층 노란 골함석 |
| 4b82c99f-f3ac-4ac1-bae2-4ea9eb9a3b9d | Photo Outlet 건물(교차로 북서) | extra kaistside-035_270/0.jpg | [gZYwYw7iu3Dcsj1suJr5Rg](https://map.naver.com/p?p=gZYwYw7iu3Dcsj1suJr5Rg,0,10,80,Float) 2026-11-11 | 빨간 상자(노란 테), 위층 회색 금속판 |
| 4691681f-9175-4716-81a3-17b89ce696e9 | 샤브샤브 건물(교차로 남서) | extra kaistside-035_270/180.jpg | [gZYwYw7iu3Dcsj1suJr5Rg](https://map.naver.com/p?p=gZYwYw7iu3Dcsj1suJr5Rg,0,10,80,Float) 2026-11-11 | 1층 주황 상자 가게, 2층 흰 간판 최진엽 샤브샤브 Since 2003, 위층 남색 판 |
| addr-3020012200104240001010761 | 대학로151번길 남쪽 끝 동편 | extra kaistside-022_180.jpg | [BP6_61-FDWKrgcKQndcW0w](https://map.naver.com/p?p=BP6_61-FDWKrgcKQndcW0w,0,10,80,Float) 2026-11-11 | 회색 타일, DAEJEON MOBILE, 낭만뽑기, 2층 청록 창 |
| addr-3020012200103950015011186 | 궁동로18번길 서쪽 끝 모서리(emart24) | extra kaistside-031_0/90.jpg | [_N8Cu5Qz1GSN5htXFVYIZg](https://map.naver.com/p?p=_N8Cu5Qz1GSN5htXFVYIZg,0,10,80,Float) 2026-11-11 | 3회차. 남쪽, 서쪽 면 1층 검은 띠 emart24, 서쪽 파란 차양과 노란 세로 24, 회색 석재 기둥, 위층 은회색 금속판과 타공판. 사진 기준 4층 |
| addr-3020012200104130001009457 | 건너편 남서 모서리(폰케이스) | extra kaistside-031_180.jpg | [_N8Cu5Qz1GSN5htXFVYIZg](https://map.naver.com/p?p=_N8Cu5Qz1GSN5htXFVYIZg,180,10,80,Float) 2026-11-11 | 3회차. 노란 띠 폰케이스, 파란 차양과 기둥, 짙은 회색 판, 2층 검은 유리 띠. 북쪽 면 카페요아정은 map.json |
| addr-3020012200103950014011210 | 스터디카페 건물(4층) | extra kaistside-032_0/270.jpg | [ZzpQ2a61a6fqRjG4IphhHg](https://map.naver.com/p?p=ZzpQ2a61a6fqRjG4IphhHg,0,10,80,Float) 2026-11-11 | 3회차. 흰 타일, 1층 검은 띠 간판, 3층 흰 상자 24시 스터디카페, 세로 간판. 1층 상호는 map.json |
| 0adf9271-2b52-4120-b460-d6bd5be01c21 | SUBWAY, MAD BURGER, Gong cha 건물 | extra kaistside-032_180/90/270.jpg | [ZzpQ2a61a6fqRjG4IphhHg](https://map.naver.com/p?p=ZzpQ2a61a6fqRjG4IphhHg,180,10,80,Float) 2026-11-11 | 3회차. 동쪽부터 SUBWAY(짙은 회녹, 계단과 난간), MAD BURGER(연어색 띠, 빨간 의자), Gong cha(흰 띠, 빨간 차양), 2층 음식 사진 판, 짙은 석재 기둥, 흰 타일 위층 |
| 1345114350 | zeroSTORE 건물 | extra kaistside-033_0.jpg | [nIRWuR9w99yQP8BR1k7UJg](https://map.naver.com/p?p=nIRWuR9w99yQP8BR1k7UJg,0,10,80,Float) 2026-11-11 | 3회차. 흰 상자 간판 zeroSTORE, 짙은 회색 벽돌과 판, 작은 낱창 |
| 820a1d07-45fa-4901-8907-789fba83525e | 으뜸안경 건물 | extra kaistside-033_90/0.jpg | [nIRWuR9w99yQP8BR1k7UJg](https://map.naver.com/p?p=nIRWuR9w99yQP8BR1k7UJg,90,10,80,Float) 2026-11-11 | 3회차. 분홍 띠 으뜸안경, 갈색 화강석 기둥, 크림 벽 나무틀 창. 서쪽 면 붉은 벽돌과 2층 음식 사진 판 |
| fb33bb7e-1070-4f6a-8359-0815369cc38f | MEGA COFFEE | extra kaistside-034_270/0.jpg | [e7eSny8AJFsssVYaSOVzmQ](https://map.naver.com/p?p=e7eSny8AJFsssVYaSOVzmQ,270,10,80,Float) 2026-11-11 | 3회차. 2층, 노란 차양과 노란 테 띠, 동쪽 면 노란 M 판, 2층 창 흰 시트 |
| af12be7a-0512-4727-b7c6-23715a8b2bfc | 안경나라 | extra kaistside-034_0.jpg | [e7eSny8AJFsssVYaSOVzmQ](https://map.naver.com/p?p=e7eSny8AJFsssVYaSOVzmQ,0,10,80,Float) 2026-11-11 | 3회차. 빨간 띠 안경나라, 빨간 세로 간판, 유리 포스터, 붉은 벽돌과 2층 나무틀 돌출 창. map.json 상호(헤이마오차이)는 사진과 달라 사진을 따름 |
| 0127e5ec-c097-4cef-b451-91f563a57d64 | 헤르메스(DAESUL) | extra kaistside-033_180.jpg | [nIRWuR9w99yQP8BR1k7UJg](https://map.naver.com/p?p=nIRWuR9w99yQP8BR1k7UJg,180,10,80,Float) 2026-11-11 | 3회차. 사진 기준 4층, 1층 짙은 회색과 청록 띠 DAESUL, 2, 3층 짙은 틀 큰 유리, 4층 갈색 벽돌 |
| c7185b5f-e720-47a2-b9f0-1a170a1ef213 | WE VAPE, 최가동 건물 | extra kaistside-034_180/270.jpg | [e7eSny8AJFsssVYaSOVzmQ](https://map.naver.com/p?p=e7eSny8AJFsssVYaSOVzmQ,180,10,80,Float) 2026-11-11 | 3회차. 짙은 회색 판, 1층 검은 띠 WE VAPE, 2층 모서리 유리와 흰 글자 최가동 |
| addr-3020012200104110001009452 | SOS 건물 | extra kaistside-034_180.jpg | [e7eSny8AJFsssVYaSOVzmQ](https://map.naver.com/p?p=e7eSny8AJFsssVYaSOVzmQ,180,10,80,Float) 2026-11-11 | 3회차. 노란 테 간판 줄과 노란 기둥, 2층 유리, 3층 흰 벽. 읽히는 상호는 SOS뿐이라 나머지 상호는 map.json |

자동 표(코드 아래쪽 `auto`)는 건축물대장으로 층수를 확인한 행만 그리고, 손으로 쓴 기록이 있는 건물은 건너뛴다.

## 남은 차이와 다음에 볼 것

- 비교 시트: `/tmp/shots/round2/gung-east-final.jpg`(1회차 게임, 2회차 게임, 사진). 거리뷰 촬영 좌표와 지도 윤곽이 어긋나 로데오 줄 시점은 카메라를 길 쪽으로 물려(정면에서 6.5m) 찍었다.
- 사진의 상표 그림(얼굴 로고, 꼬치 사진, 만화)은 그리지 않고 글자와 색만 옮겼다. 일본어, 베트남어 상호는 글꼴에 따라 일부 글자가 빠질 수 있다.
- 로데오 동쪽 줄 3층 위, 서쪽 줄 위층, 뒷면은 사진 범위 밖이라 1회차 추정 그대로다. 궁동빌라는 정면 사진이 없다.
- 대학로155번길 37 층수(사진 4층, 대장 요약 3층), 시티팰리스9차 층수(사진 추정 6층)는 다음에 정면 전체가 보이는 장면으로 확인한다.
- 궁동로18번길 서쪽(3회차, kaistside-031~034): 지도 윤곽과 촬영 좌표가 어긋나 033_0, 033_90, 034_0, 034_270 시점에서는 으뜸안경, 안경나라, MEGA COFFEE가 사진보다 멀거나 다른 면으로 보인다. 한솥 건물(addr-…3011208)은 기존 사진 원화 점포가 더 가까워 그대로 둔다. 비교 시트 `/tmp/shots/round2/gung18-eoeun-r3-final.jpg`(1회차 게임, 3회차 게임, 사진).
- 자동 표 전체(`AUTO_ALL`)는 여전히 끈다. 사진으로 확인한 건물부터 손으로 쓴 기록으로 옮긴다.
