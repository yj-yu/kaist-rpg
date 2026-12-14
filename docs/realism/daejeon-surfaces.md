# 대전의 실외 재질과 하늘

[기준 화면 d88cd24e](https://github.com/yj-yu/kaist-rpg/tree/d88cd24edaf2a29ebf23b4973caba30fd274d8e8)에서 일반 이동과 권역 바로가기의 화면을 따로 조사했다. 두 진입 방식은 같은 지점에서도 높이와 건물 표현이 다르므로 같은 진입 방식끼리 비교했다.

![대흥동 일대, 대전역 일대, 둔산동 일대의 적용 전과 적용 후](daejeon-surface-review.webp)

## Tokyo Platform과 비교해 채택한 부분

| 항목 | Tokyo Platform | KAIST 기존 | 이번 변경 |
| --- | --- | --- | --- |
| 노면 | [미터 단위 투영과 PBR](https://github.com/norio/tokyo-platform/blob/77e10dba6e52ea762614c1d0130e032cb2667e5c/src/surface.ts) | 일반 이동은 계산한 무늬와 도로 색을 사용한다. 바로가기 도로는 단색이다. 학교 주변에는 별도의 도로 사진과 표시가 있다. | CC0 아스팔트와 콘크리트의 밝기, 노멀, 거칠기를 한 표면당 한 장으로 묶었다. 5.6 m와 7.63 m 두 방향으로 아스팔트를 투영하고 기존 차선과 점자블록을 구별한다. |
| 하늘 | [태양 방향과 맞춘 파노라마](https://github.com/norio/tokyo-platform/blob/77e10dba6e52ea762614c1d0130e032cb2667e5c/src/daylight.ts) | 궁동과 어은동 근처에 구름이 있고 그 밖은 배경색이다. | 공통 하늘에 Kloofendal 상반구를 사용했다. 광원 방향, 구름량, 안개와 시각을 반영하고 밤에는 기존 밤하늘을 유지한다. 원본 HDR의 밝기 범위는 SDR에 맞게 줄였다. |
| 창문 | [고정 장면의 반사와 조명](https://github.com/norio/tokyo-platform/blob/77e10dba6e52ea762614c1d0130e032cb2667e5c/src/illumination.ts) | 캠퍼스에는 반사 기능이 있다. 도심 건물은 창문 색과 밝기 변화 위주이고 바로가기는 작은 창문 아틀라스를 사용한다. | 도심 유리에 시선 각도와 하늘을 반영한다. 고품질은 카메라 주변 256 m 정사각형에 건물 윤곽과 높이를 기록해 반사 방향의 가림을 근사한다. 창문 마스크로 창틀을 분리했다. |
| 그늘 | [사전 계산한 간접광](https://github.com/norio/tokyo-platform/blob/77e10dba6e52ea762614c1d0130e032cb2667e5c/src/materials.ts) | 실시간 태양 그림자, 반구광, 일부 동네의 벽 밑 그늘이 있다. | 주변 건물 윤곽에서 접지 그림자를 근사했다. 기존 ACES와 시간대 조명을 유지하고 태양 그림자의 높이를 플레이어 고도에 맞췄다. |

첫 타일의 건물을 만들기 전에 외벽 아틀라스 번호를 초기화한다. 이전에는 먼저 내려받은 타일에서 여러 창문이 같은 첫 번째 무늬를 사용하기도 했다. 따라서 전후의 외벽 차이는 셰이더와 초기화 수정이 합쳐진 결과다. 창문 모양, 반사된 건물의 층 표현, 아스팔트 균열은 추정 표현이다.

## 범위와 비용

- 기본 도심은 500 m 지도 타일 3,533개를 참조한다. 바로가기는 배포용 3,462개 청크를 쓴다. 두 집합은 같은 대전을 서로 다른 방식으로 나눈다.
- 고품질은 근거리 가림을 계산하고, 중간 품질은 유리의 하늘 반사와 접지 그림자를 쓴다. 저품질은 새 하늘만 받고 표면 맵과 주변 건물 지도를 생략한다. 공통 외벽 초기화는 전 단계에 적용한다.
- 하늘 67,852바이트와 표면 2장 1,491,302바이트가 추가된다. 표면은 35 m부터 약해져 96 m에서 사라진다. 게임 틱마다 주변 건물을 다시 그리지 않도록 32 m 이동 또는 타일 변경 때만 주변 지도를 갱신한다.
- 역 한 곳에서 계산한 조명 데이터와 물 반사용 화면 공간 반사 패스는 가져오지 않았다. 창문의 근사 반사는 실제 거울상과 다르다. 실제 장비의 GPU 시간과 FPS는 측정하지 않았다.
- [재질 출처와 재생성](../../content/ground/city/README.md), [지도 자료와 이용 조건](../../content/daejeon/ATTRIBUTION.md)

## 재현과 검증

Chromium과 SwiftShader에서 게임 시각 15시, 맑음, 눈높이 1.8 m, 수직 화각 58도, 1280 × 720으로 18쌍을 비교했다. 일반 이동 12곳, 궁동과 어은동 2곳, 바로가기 2곳, 6월 가로수 레이어를 갱신한 2곳이다. 시점과 회전, 화각, 시간, 품질 설정은 쌍마다 일치했다. 카메라 테스트는 HUD와 주인공을 숨기고 시뮬레이션을 정지한다. 중간 품질의 별도 검사에서는 12개 출발지로 이동해 근거리 도로와 셰이더를 확인했다.

저장소에 들어 있는 파일만으로 대전역 바로가기를 재현할 수 있다. 모든 권역의 바로가기를 확인할 때는 Pages 빌드에서 검증한 manifest.json과 chunks 폴더가 있는 절대 경로를 DAEJEON_DATA에 지정한다. 캡처는 위치별로 브라우저를 다시 열면 메모리 사용량을 낮출 수 있다.

```sh
node --test tests/daejeon-*.test.*
node tests/run.js tests/daejeon-surface-tiers.js /tmp/daejeon-tiers
ONLY=station-entry node tests/run.js tests/daejeon-surface-views.js /tmp/daejeon-captures
ONLY=daeheung-street node tests/run.js tests/daejeon-surface-views.js /tmp/daejeon-captures
```
