# 대전 공통 표면과 하늘

Poly Haven의 [CC0 원본](https://polyhaven.com/license)을 [norio/tokyo-platform의 고정 버전](https://github.com/norio/tokyo-platform/tree/77e10dba6e52ea762614c1d0130e032cb2667e5c/texture-sources)에서 가져왔다. 그림과 무관한 오디오, 역 모델, 로고, 게임 전용 리소스는 포함하지 않았다.

| 파일 | 원본 | 제작자 |
| --- | --- | --- |
| asphalt.webp | [Asphalt 02](https://polyhaven.com/a/asphalt_02) | Rob Tuytel |
| concrete.webp | [Concrete Floor](https://polyhaven.com/a/concrete_floor) | eye-candy.xyz |
| daylight.webp | [Kloofendal 48d Partly Cloudy](https://polyhaven.com/a/kloofendal_48d_partly_cloudy_puresky) | Greg Zaal, Jarod Guest |

두 표면 맵은 R에 밝기, GB에 OpenGL 노멀 XY, A에 거칠기를 저장한다. 하늘은 HDR 원본에서 상반구를 추출해 SDR로 변환했다. 대전에서 촬영한 자료는 아니다. ImageMagick 7로 재생성할 때는 위 버전을 체크아웃하고 저장소 루트에서 다음 명령을 쓴다.

```sh
bash tools/pack-city-surfaces.sh ../tokyo-platform
```

구현 참고 자료는 norio의 [surface.ts](https://github.com/norio/tokyo-platform/blob/77e10dba6e52ea762614c1d0130e032cb2667e5c/src/surface.ts), [daylight.ts](https://github.com/norio/tokyo-platform/blob/77e10dba6e52ea762614c1d0130e032cb2667e5c/src/daylight.ts), [illumination.ts](https://github.com/norio/tokyo-platform/blob/77e10dba6e52ea762614c1d0130e032cb2667e5c/src/illumination.ts)다. 월드 좌표의 미터 단위 투영과 태양 방향을 기준으로 잡는 파노라마 정렬을 대전 엔진에 맞췄다. 원작 코드에 대한 [MIT 고지](TOKYO-LICENSE.txt)를 함께 제공한다.
