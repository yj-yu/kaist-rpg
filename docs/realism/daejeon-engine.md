# KAIST와 대전 공통 렌더러와 이동

KAIST 본원과 기존 주변 지역, 500 m 타일로 이어지는 대전 지도, 권역 선택 화면을 통한 진입 모두 같은 `KRPG.renderWorld(camera)`를 사용한다. 사진 촬영도 이 경로를 지난다. 게임은 기존처럼 정적 파일로 실행한다. 첫 화면은 데스크톱에서 중간, 모바일에서 낮음 설정이다.

## 품질 선택

| URL 옵션 | 렌더링 |
| --- | --- |
| `?gfx=high` | 선형 HDR, 3단계 블룸, 깊이 기반 근접 음영, 햇빛 산란, 화면 공간 반사, 지역별 조명과 근거리 모델 |
| `?gfx=mid` | 선형 HDR과 블룸, 작은 근거리 모델 묶음, 기존 건물과 하늘 반사 |
| `?gfx=low` | 화면에 직접 출력, 기존 저사양 그림자와 텍스처 정책 유지 |

`EXT_color_buffer_float` 또는 `EXT_color_buffer_half_float`가 없으면 화면에 직접 그린다. 고품질에서는 `EXT_clip_control` 지원 시 깊이 순서를 뒤집어 먼 거리의 정밀도를 높인다. `&depth=standard`, `&ssr=off`, `&optics=off`로 깊이 처리, 화면 공간 반사, 후처리를 각각 비교할 수 있다.

## 이식 범위

[norio의 Tokyo Platform 고정 버전](https://github.com/norio/tokyo-platform/tree/77e10dba6e52ea762614c1d0130e032cb2667e5c/src)에서 필요한 계산을 대전의 좌표와 동적 지도 로딩 방식에 맞췄다. [MIT 고지](../../TOKYO-PLATFORM-LICENSE.txt)와 [표면 텍스처 출처](../../content/ground/city/README.md)를 함께 유지한다.

| 원본 | KAIST RPG에서의 처리 |
| --- | --- |
| `optics.ts`, `water.ts` | `world-optics.js`에서 색과 깊이를 읽고 반사 광선을 추적한다. 화면 경계와 깊이 단절에서는 원래 재질 반사를 유지한다. 오리연못은 수면 아래를 잘라내는 거울 카메라도 사용한다. |
| `illumination.ts` | `daejeon-light-field.js`가 주변 건물 외곽선과 높이를 48 × 48 × 10개의 4방향 차폐 표본으로 변환한다. 인접 표본을 보간해 가려진 하늘과 벽에서 반사되는 빛을 근사한다. 하늘과 주변 건물로 만든 64 px 큐브맵을 PMREM으로 필터링한다. |
| `batch.ts` | `city-hardware.js`가 실외기, 난간, 차양 부품을 인덱스 메시로 합친다. 법선과 색, 거칠기와 금속성을 정점에 저장하고 같은 형상은 인스턴스로 그린다. `daejeon-street-detail.js`에서 거리에 따라 간략화한다. |
| `visibility.ts` | `city-visibility.js`에서 정적 건물과 거리 소품, 옥상 설비의 인덱스를 구간별로 모은다. 구간과 카메라의 시야가 겹치는 부분만 선택하고 렌더링 후에는 충돌과 광선 검사를 위해 전체 범위를 복원한다. 캠퍼스의 작은 부착물은 700 m 밖에서만 생략한다. `&ranges=off`로 비교할 수 있다. |
| `foliage.ts` | `campus-planting.js`에서 잎의 색과 두께로 역광 투과량을 계산한다. 플레이어 근처의 수관만 골라 잔가지를 그린다. |
| `walk.ts` | `city-motion.js`에서 1인칭 가속과 감속을 시간에 따라 적분하고 실제로 이동한 거리로 시점 흔들림을 계산한다. 원형 몸체와 건물 외곽선을 대조해 벽을 따라 움직이고 오목한 모서리에서는 여러 면에 동시에 걸리도록 한다. |

도쿄 역사의 모델, 오디오, 고정 조명 데이터는 포함하지 않았다. 유리창에 비친 건물이나 창 안쪽과 부착물 일부는 추정 표현이다. 이 방식은 지역별로 빛의 차폐와 반사를 근사하므로 다중 반사를 정밀하게 계산하는 오프라인 광선 추적과 차이가 있다.

## 대전 권역 바로가기

권역 바로가기는 일반 이동 지도와 지형 및 도로 자료가 다르다. 중간 및 고품질에서는 먼 건물의 수직면에 창문을 투영하고 가까운 외벽과 점진적으로 섞는다. 가로수의 수관과 잎 재질은 캠퍼스에서 사용하는 메시와 텍스처를 공유한다.

`daejeon-city-paint.js`는 지상 도로의 중심선, 폭, 교차 각도를 바탕으로 차선과 횡단보도, 정지선을 추정한다. 가까운 160 m 사각형만 1024 픽셀 텍스처 한 장으로 갱신한다. 도로 표면의 셰이더가 이 값을 읽어 지형 경사와 비에 따른 반사를 그대로 유지한다. 교량은 기존 전용 모델을 유지한다. 이 표시는 게임 화면용이며 실제 차로 수나 통행 규칙을 확정하지 않는다.

## 조작과 물리

- 걷는 동안 휠을 가까이 당겨 1인칭에 들어간다. 초당 1.69 m로 걷고 Shift를 누르면 초당 3.12 m로 뛴다. 3인칭 속도는 유지한다. OS의 동작 줄이기나 `&bob=off`는 시점 흔들림을 끈다.
- 보행 충돌 반경은 0.248 m다. 이동을 최대 0.12 m씩 나눠 검사한다. 출입구와 실내에서는 기존 문과 계단 규칙을 우선한다.
- 기본 학생의 다리 높이는 신발 밑창의 실제 경계로 맞춘다. 536번 부속동 진입로에서는 계단 보정과 겹쳐 경사가 급해지던 부분을 완화했다.
- Tokyo Platform의 보행 코드는 자동차를 시뮬레이션하지 않는다. `vehicles.js`의 기존 차축 기반 조향에 속도와 노면 수분에 따른 곡률 제한, 제동력, 차체 쏠림과 충돌 직전 위치 탐색을 추가했다. 기준값은 게임 조작용이다.
- 활성 차량은 회전할 때 모서리가 이동하는 거리까지 고려한다. 구역을 아직 읽지 못한 경우와 도로 경계는 원래 권역 진입 규칙을 따른다.

## 재생성과 검사

저장소 밖의 빈 디렉터리에 다음 의존성을 설치한다. Node.js 22 환경에서 저장소 루트를 기준으로 실행한다.

```sh
npm install --prefix ../three-build --no-save three@0.187.0 esbuild@0.25.11
node tools/build-three.cjs ../three-build
node --test tests/city-*.test.cjs tests/player-*.test.cjs tests/daejeon-*.test.* tests/pond-promenade-grade.js
node tests/run.js tests/world-optics.js
node tests/run.js tests/daejeon-surface-tiers.js
node tests/run.js tests/realism.js
node tests/avatar-contact.cjs
node tests/run.js tests/pedestrian-camera.js
node tests/run.js tests/daejeon-city-driving.js
node tests/run.js tests/daejeon-district-bridge-drive.js
```

브라우저 검사는 Playwright와 Chromium을 사용한다. `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH`에 설치된 Chrome 경로를 지정할 수 있다. 대전 전체를 검사하려면 `DAEJEON_DATA`에 배포용 `manifest.json`과 `chunks` 디렉터리가 있는 경로를 지정한다. 두 지도는 겹치는 지역이 있어 건물 수를 합산하지 않는다.

```sh
DAEJEON_DATA=../map STREET=1 ENGINE_VIEWS=1 node tests/run.js tests/daejeon-surface-views.js ../captures
```

`tests/daejeon-surface-views.js`는 고정 난수와 시각으로 렌더링한 원본 PNG와 카메라 메타데이터를 저장한다. `ENGINE_VIEWS=1`은 캠퍼스 연못, 궁동 근접, 물기가 있는 주간과 야간 도로를 추가한다. 물기는 게임의 건조 전 상태로 고정한다. 사진은 실제 보행 중 프레임 속도를 측정하는 용도가 아니다.
