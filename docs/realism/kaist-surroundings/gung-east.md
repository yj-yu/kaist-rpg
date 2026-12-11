# 궁동 동쪽(로데오거리 일대) 건물 입면 기록

코드: `realism-gung-east.js` (`KAIST_REALISM.gungEast`). 캠퍼스와 같은 입면 파이프라인(campus-realism.js)으로 건물마다 손으로 쓴 기록을 그린다.

## 방법

- 층수와 준공연도는 건축물대장 요약(heyzip.kr, 주소 코드는 map.json의 `addr-` 앞 19자리)에서 확인했다. 지도에는 3층(높이 10.9m) 기본값이 많았는데, 로데오거리 큰 건물은 실제로 5층에서 8층이었다.
- 벽색, 1층 간판 구간과 색은 `street-elevations.js`(2026-11 네이버 거리뷰 자동 판독)를 썼다. 장면 링크는 `https://map.naver.com/p?p=<장면>,<방향>,10,80,Float`.
- 상호와 위층 임차인은 map.json의 `shops`, `upper`(2025년 6월 기준 상가 자료).
- 거리뷰 사진을 직접 대조하지는 못했다(작업 중 `/mnt/project-files/streetview/img/`가 비어 있었다). 그래서 외장재 종류(석재 타일, 알루미늄 패널, 벽돌), 창 형식(띠창, 낱창, 커튼월), 점포 순서 일부, 옥탑 위치는 추정이다.
- 변 방향은 지도 방위(N, E, S, W)로 적는다. 입면 파이프라인의 `c.polygon`은 정면 기준 좌표라 kit의 변 번호가 지도 꼭짓점 번호와 어긋나서, 변의 바깥 방향을 지도 좌표로 바꿔 쓴다(`compass`).
- 가로 위치는 길에서 벽을 볼 때 왼쪽 0, 오른쪽 1 비율이다.

## 유형 함수

- `commercial`: 근린생활시설. 1층 점포(상자 간판, 알루미늄 틀, 깊이 2.4m의 가게 안: 진열대 또는 카운터와 식탁, 천장 조명 띠), 계단실 출입구와 건물명 판, 위층 띠창, 낱창, 커튼월, 위층 임차 간판(창 아래 띠 간판 또는 유리 시트 글자), 돌출 세로 간판, 맞벽, 뒷면 낱창과 실외기, 난간벽 두겁, 옥탑 계단실과 물탱크.
- `villa`: 다세대, 다가구. 필로티 주차, 계단실 현관과 차양, 계단참 창, 창 난간, 층 띠, 노란 도시가스 배관, 실외기, 옥탑.

## 건물별 근거

| osm | 건물 | 근거 |
| --- | --- | --- |
| addr-3020012200104090000011345 | 대학로151번길 46 | 지상 6층, 1992 (heyzip). 북쪽 1층 간판 색 판독 [EzlZ7SQghAuH5OuOZyXL6A,181.1](https://map.naver.com/p?p=EzlZ7SQghAuH5OuOZyXL6A,181.1,10,80,Float) 2026-11-11. 외장 추정 |
| addr-3020012200104090001009461 | 궁동로18번길 58 | 지상 7층, 1993 (heyzip). 동쪽 벽 청회색 판독 [1mUjwCWGCHnW3Kg0bKTbpQ,272.9](https://map.naver.com/p?p=1mUjwCWGCHnW3Kg0bKTbpQ,272.9,10,80,Float) 2026-11-11 |
| addr-3020012200104090007011396 | 성원빌딩, 대학로151번길 38 | 지상 6층, 1992 (heyzip). 벽색, 점포 순서 추정 |
| addr-3020012200104090006011430 | 대학로151번길 36 | 지상 6층, 1992 (heyzip, 지도는 5층). 외장 추정 |
| addr-3020012200104090008011549 | 대학로151번길 32 | 지상 5층, 1995 (heyzip, 지도는 3층). 외장 추정 |
| addr-3020012200104090009009071 | 진성빌딩, 대학로151번길 28 | 지상 5층, 1998 (heyzip). 벽색 판독 [02gOG9oiGkbgwOMwjATFYg,62.3](https://map.naver.com/p?p=02gOG9oiGkbgwOMwjATFYg,62.3,10,80,Float) |
| addr-3020012200104090005011637 | 홍일빌딩, 대학로151번길 26 | 지상 7층, 2014 (heyzip). 남쪽 1층 간판 세 색 판독 [J91R9mEfYhQyg-gvtTqpug,10.3](https://map.naver.com/p?p=J91R9mEfYhQyg-gvtTqpug,10.3,10,80,Float). 커튼월은 준공연도로 추정 |
| addr-3020012200104090003011421 | 대학로155번길 29 | 지상 8층, 1997 (heyzip, 지도는 6층). 동쪽 벽 회색 판독 [1a7yYH7fiIoW3wRxpfaLTQ,272.7](https://map.naver.com/p?p=1a7yYH7fiIoW3wRxpfaLTQ,272.7,10,80,Float) |
| addr-3020012200104090002011394 | 대학로155번길 37 | 지상 3층, 1994 (heyzip). 외장 추정 |
| addr-3020012200104100002011001 | 대학로151번길 39 | 지상 5층, 1994 (heyzip). 벽색, 간판 구간 판독 [ldzUNYrbNNM8ktjtjaDDAg,292.3](https://map.naver.com/p?p=ldzUNYrbNNM8ktjtjaDDAg,292.3,10,80,Float) |
| addr-3020012200103990009011185 | 대학로151번길 51 | 지상 4층 상가주택, 2017 (heyzip). 남쪽 어두운 점포 띠 판독 [hIdach65ussaBZyhgNGOFg,355.5](https://map.naver.com/p?p=hIdach65ussaBZyhgNGOFg,355.5,10,80,Float) |
| addr-3020012200103990008011154 | 대학로151번길 53 | 지상 4층 상가주택, 2017 (heyzip). 간판 색 판독 [QM1JGDUYdqZtB_BbWvGfFA,246.1](https://map.naver.com/p?p=QM1JGDUYdqZtB_BbWvGfFA,246.1,10,80,Float) |
| addr-3020012200104100012009070 | 대학로151번길 27 | 지상 4층, 1995 (heyzip). 간판 색 판독 [V8kk2u8n4LfgIadu85x3jQ,275.9](https://map.naver.com/p?p=V8kk2u8n4LfgIadu85x3jQ,275.9,10,80,Float) |
| addr-3020012200104100000011374 | 대학로145번길 36 | 지상 6층, 1991 (heyzip, 지도는 3층). 간판 색 판독 [Eowgm4XKhKPhXjliadxYwQ,97.3](https://map.naver.com/p?p=Eowgm4XKhKPhXjliadxYwQ,97.3,10,80,Float) |
| addr-3020012200104000004009432 | 궁동로18번길 53 | 지상 4층 상가주택, 2001 (heyzip). 1층 간판 세 칸 판독 [EzlZ7SQghAuH5OuOZyXL6A,5.4](https://map.naver.com/p?p=EzlZ7SQghAuH5OuOZyXL6A,5.4,10,80,Float) |
| 1530780651 | 탑마트, 궁동로18번길 95 | 흰 간판 띠, 청록 차양 판독 [AxEk7au1lpqrAhKDA4tixw,355.6](https://map.naver.com/p?p=AxEk7au1lpqrAhKDA4tixw,355.6,10,80,Float). 층수는 지도값 |
| 469361506 | 궁동빌라 | OSM 지상 4층. 청회색 벽 판독 [AGBOVLGGuuHKL1-ezhj2wg,66.5](https://map.naver.com/p?p=AGBOVLGGuuHKL1-ezhj2wg,66.5,10,80,Float) |
| 523193029 | 천주교궁동성당 | 크림색 벽, 3단 창 판독 [p3l21koOjRtXSRR7U7eadw,0.6](https://map.naver.com/p?p=p3l21koOjRtXSRR7U7eadw,0.6,10,80,Float). 높이, 세로창, 종탑과 십자가 위치는 추정 |
| 1530564042 | 시티팰리스9차, 궁동로 71 | 회색 벽, 1층 간판 띠 판독 [jaQP7kT6-T8t8fPWRgY-tg,347.9](https://map.naver.com/p?p=jaQP7kT6-T8t8fPWRgY-tg,347.9,10,80,Float). 층수는 지도값(추정) |

자동 표(코드 아래쪽 `auto`)에는 구역의 나머지 상가와 주택 372채의 판독값이 있다. 지금은 건축물대장으로 층수를 확인한 행만 그린다: 대학로145번길 34(4층), 30(4층), 24(5층, 2019), 22(4층), 궁동로18번길 44(3층), 대학로155번길 38(2층), 34(3층), 21(7층, 2013), 대학로 141(3층), 143(4층), 145(4층), 147(2층), 149(3층), 151(3층), 153(3층), 159(2층).

## 남은 차이와 다음에 볼 것

- 자동 표 전체를 켜면(`AUTO_ALL`) 하늘에서 본 지붕(난간벽, 옥탑)은 나아지지만, 거리 눈높이에서는 기존 렌더러의 사진 원화 점포와 간판이 더 풍부한 곳이 있어 켜지 않았다. 원룸촌은 실제로 4, 5층이 많아 보이는데 지도 층수가 대부분 기본값이라 근거 없이 올리지 않았다.
- 거리뷰로 확인할 것: 로데오 큰 건물들의 외장재(석재, 타일, 패널), 1층 점포 순서와 폭, 위층 간판의 실제 위치(창 아래 띠인지 유리 시트인지), 돌출 간판의 위치, 옥탑 모양, 성당 지붕과 종탑.
- 비용: 이 파일로 입면 메시 삼각형이 늘고, 캠퍼스 파이프라인이 165m 구역마다 메시를 나누므로 새 구역에서 벽, 창, 간판 메시가 생긴다.
