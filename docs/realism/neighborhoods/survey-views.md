# 궁동과 어은동의 거리 화면 검증

왼쪽은 기존 게임(0648e62), 오른쪽은 수정한 게임이다. 같은 카메라 위치, 방향, 수직 화각 51도, 지면 위 1.75m에서 촬영했다. 네이버 지도 사진은 포함하지 않았다. 플레이 중 나타나는 인물이나 소품은 촬영 시점에 따라 달라질 수 있다.

![위에서부터 대학로151번길, 궁동로, 어은로51번길, 어은로57번길의 게임 화면](survey-views.webp)

| 시점 | 확인할 곳 | 거리 관측 기록 |
|---|---|---|
| gung-01 | 화살촉 밑면과 양옆, 오른쪽 안경점 유리의 분홍 원형 시트 | [대학로151번길](https://map.naver.com/p?p=wE4zfzwTEaWU4npYzQEPxg,0.2,0,80,Float) |
| gung-06 | 나무 외곽과 건물 아래 그늘 | [궁동로](https://map.naver.com/p?p=F-b4_4kXZkAzG7H-rz0k_Q,77.4,0,80,Float) |
| eoeun-01 | 왼쪽 점포의 출입문 하단, 손잡이, 보도 경계 | [어은로51번길](https://map.naver.com/p?p=O_nuqu3LACNVXN_dI28CyA,61.1,0,80,Float) |
| eoeun-05 | 오른쪽 상점의 유리 반사, 간판과 점포 앞 포장 | [어은로57번길](https://map.naver.com/p?p=FA44-gOdSBrcaV05XKV4Uw,65.9,0,80,Float) |

## 어떤 정보가 실제 관측에 근거하는가

- [궁동 기록](../kaist-surroundings/gung-east.md)의 대학로151번길 46 항목에서 화살표 기둥과 안경점 시트 형태를 참고했다. 조형물 두께, 안경 진열대, 매장 내부는 추정 표현이다.
- [어은동 기록](../kaist-surroundings/eoeun.md)의 일반 건물에 저장된 층수와 거리 판독 층수가 일치하면 층별 창 구간과 높이를 읽는다. 가려졌거나 계단실과 겹치는 구간은 걸러낸다. 쓸 만한 창 구간이 없으면 기존 배치를 유지한다.
- 두 동네의 점포 앞 보도는 건물 원래 변을 따라 기록된 다섯 지점의 깊이로 만든다. 차도 판정이 가능한 곳은 차도 앞에서 줄인다. 보도 재질, 접지 음영, 유리 반사와 잎의 모양은 게임 렌더링 효과다.
- 촬영 검사는 화면 생성, 자바스크립트 오류, 카메라의 건물 내부 진입을 확인한다. 실제 사진과의 유사도를 채점하지 않는다.

## 실행

저장소 루트에서 Playwright와 Chromium이 있는 환경으로 실행한다. 결과 폴더에 시점별 JPEG와 카메라 위치, 촬영 방향, 원본 장면 ID, 삼각형 수, 그리기 호출 수를 담은 summary.json이 생긴다.

```sh
node --test tests/district-frontages.test.cjs
GFX=low node tests/run.js tests/district-survey-views.js /tmp/district-all
ONLY=gung-01,gung-06,eoeun-01,eoeun-05 node tests/run.js tests/district-survey-views.js /tmp/district-high
```
