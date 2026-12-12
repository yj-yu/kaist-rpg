# 어은동과 궁동 야간 조명

대전광역시 가로등 현황의 2022-12-01 기준 좌표 176곳과 거리뷰에서 판독한 등주 29곳을 사용했다. 시 자료의 위경도를 게임의 미터 좌표로 변환한 뒤 동네 건물과 가까운 범위로 잘랐다. 같은 위치의 중복 기록과 게임 건물 안에 들어간 기록은 제외했다. 이 구간에서 시 자료의 높이와 암 길이는 미분류이므로 도로 유형에 맞는 대표 치수를 사용했다.

거리뷰 관찰 지점은 카메라 위치와 등주 밑동의 방향 및 하향각으로 추정했다. 높이, 등주 위치, 각도에는 오차가 있으며 조도는 게임에서 조정한 값이다. 게임은 거리뷰 이미지를 내려받지 않는다. 아래 순서는 district-lamps.js 앞부분의 배치 순서와 같다.

[대전광역시 가로등 현황, 공공데이터포털](https://www.data.go.kr/data/15110054/fileData.do)

| 거리 | 촬영일 | 게임 좌표 (동, 남 m) | 거리뷰 |
|---|---|---|---|
| 어은로51번길 | 2026-11-11 | -541.4, 862.9 | [보기](https://map.naver.com/p?p=kjl_GSMQ0CroKkqQp8LyJQ,69,0,80,Float) |
| 어은로51번길 | 2026-11-11 | -519.8, 854.6 | [보기](https://map.naver.com/p?p=OjnmvIsiZA7hDw2tKW1WjQ,67,0,80,Float) |
| 어은로51번길 | 2026-11-11 | -395.9, 791.3 | [보기](https://map.naver.com/p?p=Zpyfc-Ps7vdjAPeq5MHk7A,56,0,80,Float) |
| 농대로2번길 | 2026-11-11 | -648.1, 925.0 | [보기](https://map.naver.com/p?p=W8oEpCXr6pUieS-j57J1WA,156,0,80,Float) |
| 어은로51번길 | 2026-11-11 | -613.2, 890.9 | [보기](https://map.naver.com/p?p=YPBaKRTZ1vsD6ZCsUhReiQ,249,0,80,Float) |
| 어은로51번길 | 2026-11-11 | -586.2, 879.0 | [보기](https://map.naver.com/p?p=WH2GSPjZGhQ3RGeUnhfBsA,249,0,80,Float) |
| 어은로51번길 | 2026-11-11 | -564.0, 871.9 | [보기](https://map.naver.com/p?p=cF-D_PODvovxr-cKGl2HNA,249,0,80,Float) |
| 어은로51번길 | 2026-11-11 | -478.8, 836.9 | [보기](https://map.naver.com/p?p=uGNLipQf_Da2L5nrjgcybA,245,0,80,Float) |
| 어은로51번길 | 2026-11-11 | -436.0, 815.5 | [보기](https://map.naver.com/p?p=8qdtuycGBlAH25EVY0wITA,241,0,80,Float) |
| 어은로51번길 | 2026-11-11 | -463.7, 827.8 | [보기](https://map.naver.com/p?p=uGNLipQf_Da2L5nrjgcybA,65,0,80,Float) |
| 어은로51번길 | 2026-11-11 | -500.6, 844.5 | [보기](https://map.naver.com/p?p=ClcDpdepJEmfZDhcN3jXTQ,245,0,80,Float) |
| 대학로145번길 | 2026-11-11 | -1014.6, 733.7 | [보기](https://map.naver.com/p?p=JqpeZU7MHanJA5vgtRQBBA,181,0,80,Float) |
| 대학로151번길 | 2026-11-11 | -976.3, 953.3 | [보기](https://map.naver.com/p?p=cH5UPAiQkYkNrKVP-1kffQ,180,0,80,Float) |
| 대학로151번길 | 2026-11-11 | -977.3, 929.1 | [보기](https://map.naver.com/p?p=iBqV1iVlhkgzBPwcMCd0lQ,180,0,80,Float) |
| 농대로 | 2026-11-11 | -742.4, 581.6 | [보기](https://map.naver.com/p?p=rnL3X1fTZm7D7MH0vQzCdw,156,0,80,Float) |
| 어은로52번길 | 2026-11-11 | -260.9, 700.0 | [보기](https://map.naver.com/p?p=FWPamooioCcEVXvrqPbC3Q,24,0,80,Float) |
| 어은로48번길 | 2026-11-11 | -242.2, 750.6 | [보기](https://map.naver.com/p?p=vDXRa6CtjGzT5pMPtldzMg,190,0,80,Float) |
| 어은로58번길 | 2026-11-11 | -176.0, 702.3 | [보기](https://map.naver.com/p?p=WfxMlOm7ArZGDyb5xaPe3A,206,0,80,Float) |
| 어은로58번길 | 2026-11-11 | -377.8, 722.8 | [보기](https://map.naver.com/p?p=L_hDxAe4j4dNmvHWiNKbbw,42,0,80,Float) |
| 어은로48번길 | 2026-11-11 | -339.3, 728.2 | [보기](https://map.naver.com/p?p=tU4K2sdPRM1jH4RDt3FFIg,121,0,80,Float) |
| 대학로163번길 | 2026-11-11 | -842.6, 778.2 | [보기](https://map.naver.com/p?p=42IQDIrjnuMeBJI-sJcE9Q,164,0,80,Float) |
| 대학로145번길 | 2026-11-11 | -1015.4, 779.8 | [보기](https://map.naver.com/p?p=7zx9coAq9L3s-CJUadq5ZA,218,0,80,Float) |
| 대학로151번길 | 2026-11-11 | -975.9, 742.9 | [보기](https://map.naver.com/p?p=Llb61MlMXkfkvVOyUYYvwA,221,0,80,Float) |
| 대학로145번길 | 2026-11-11 | -1015.7, 705.3 | [보기](https://map.naver.com/p?p=oULmitq4i8up_rA3DnHa-w,336,0,80,Float) |
| 궁동로2번길 | 2026-11-11 | -902.7, 1027.5 | [보기](https://map.naver.com/p?p=TRYsaqVS03nCeFYLVofNsA,150,0,80,Float) |
| 궁동로 | 2026-11-11 | -1090.4, 720.2 | [보기](https://map.naver.com/p?p=5zHMXUnUrzWduJB0oAImDA,190,0,80,Float) |
| 궁동로 | 2026-11-11 | -1218.8, 833.7 | [보기](https://map.naver.com/p?p=3m6oRaOZLWGmuPn9pySrYA,236,0,80,Float) |
| 대학로159번길 | 2026-04-22 | -884.2, 738.6 | [보기](https://map.naver.com/p?p=nD2kPALZ08Vw2rRiapbzLw,164,0,80,Float) |
| 대학로159번길 | 2026-04-22 | -883.7, 704.1 | [보기](https://map.naver.com/p?p=MVy6qj9QE1uYs3WkP9ruCA,44,0,80,Float) |

## 게임 화면 비교

같은 지도와 보행 입력으로 맑은 날 한국시간 22시 10분 장면을 캡처했다. 위는 궁동로18번길, 아래는 어은로51번길이다.

![두 거리의 패치 전후 게임 화면](night-comparison.webp)
