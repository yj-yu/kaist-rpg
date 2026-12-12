# 모바일 도시의 전체 프레임 시간

대전역의 외벽 텍스처가 화면에 보이는 시점에서 낮은 그래픽 설정의 3D 버퍼 크기를 비교했다. 실제 게임의 같은 카메라, 시뮬레이션 훅과 전체 장면을 사용했다. 프레임마다 WebGL 픽셀 하나를 읽어 GPU 작업 완료까지 기다렸다. 표시 비율 0.7, 0.6, 0.6, 0.7 순으로 번갈아 실행하고 각 구간에서 첫 5프레임을 버린 뒤 15프레임씩 측정했다.

| Chromium SwiftShader 화면 | 기존 비율 0.7 중앙값 | 시험 비율 0.6 중앙값 | 목표 이내 프레임 전 → 후 | 그리기 호출 / 삼각형 |
|---|---:|---:|---:|---:|
| PC 800×500, 16.67ms 목표 | 31.50ms | 30.85ms | 0/30 → 0/30 | 59 / 59,029 |
| 터치 390×700, 33.33ms 목표 | 46.15ms | 29.75ms | 7/30 → 17/30 | 57 / 58,074 |

게임은 저사양 모바일 **도시**에서 지속적인 과부하가 발생할 때만 추가 단계를 사용한다. 모바일의 3D 버퍼는 273×489에서 234×420이 된다. HUD와 입력은 390×700 CSS 좌표를 유지한다. 정상화되면 기존 적응 규칙에 따라 원래 해상도로 복구한다. PC에는 추가 단계를 적용하지 않는다. 터치 측정에서도 30번 중 13프레임은 목표를 넘겼다. 실기기 수치는 별도로 측정해야 한다.

실행에는 게임을 부팅할 수 있는 Playwright Chromium이 필요하다. 결과 폴더에 두 척도의 PNG와 프레임별 JSON을 내보낸다.

```sh
FRAME_LAYOUT=touch node tests/run.js tests/daejeon-full-frame-profile.js /tmp/daejeon-frame
FRAME_LAYOUT=pc node tests/run.js tests/daejeon-full-frame-profile.js /tmp/daejeon-frame
node tests/run.js tests/mobile-city-resolution.js /tmp/daejeon-resolution
```
