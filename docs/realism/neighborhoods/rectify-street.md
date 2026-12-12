# 사진에서 건물 한 면을 정면으로 펴기

사진을 사용할 권한과 출처를 확인한 뒤 로컬에서 실행한다. Node.js 18 이상과 WebP를 지원하는 ImageMagick의 `convert`가 필요하다. 도구는 외부 서버에 사진을 보내지 않는다.

## 충남대 법학전문대학원 N12 예제

[Deuterium 001의 원본 사진](https://commons.wikimedia.org/wiki/File:Chungnam_National_University_Law_School_Building_N12.jpg)을 `14.jpg`로 저장한다. 같은 디렉터리에 다음 내용을 `jobs.json`으로 저장한다.

```json
[
  {
    "osm": 585935651,
    "edge": [8, 7],
    "source": {
      "file": "14.jpg",
      "credit": "Deuterium 001",
      "origin": "https://commons.wikimedia.org/wiki/File:Chungnam_National_University_Law_School_Building_N12.jpg",
      "license": "https://creativecommons.org/licenses/by/4.0/",
      "captured": "2007-06-26",
      "sha256": "c592a17c9ffc9acc35cd3132aa03e2345996c0b0166da25171a77297ad4fc5ab"
    },
    "referenceWidth": 800,
    "corners": [[104,122],[530,207],[530,358],[104,402]],
    "size": [1536,680],
    "exclude": [],
    "observed": {"finish": "red brick", "centralGlazing": true},
    "estimated": {"heightMetres": 24}
  }
]
```

저장소 루트에서 실행한다. 출력 경로의 상위 폴더는 미리 존재해야 한다.

```sh
node tools/rectify-street.cjs /path/to/photos/jobs.json /path/to/photos/review
```

결과는 `585935651-8-7.webp`와 `manifest.json`이다. N12의 기존 제작 도구와 같은 기준점으로 원근만 보정한다. 옥탑과 안뜰 쪽 창 분할은 별도 단계다.

## 여러 상가에 적용하기

- 건물마다 배열에 항목을 추가한다. `osm`은 `content/districts/map.json`의 건물 ID다. 문자열 ID도 가능하다. `edge`는 해당 건물의 원래 `p` 배열에서 사진 왼쪽과 오른쪽의 꼭짓점 번호다. 0부터 시작하고 두 꼭짓점은 서로 인접해야 한다.
- `referenceWidth`는 네 점을 찍은 이미지의 가로 픽셀 수다. 원본 비율을 유지한다. EXIF 회전을 자동으로 적용하지 않으므로 실제 파일의 픽셀 방향과 주석 방향을 맞춘다. `corners`는 좌상단, 우상단, 우하단, 좌하단 순서다. 한 평면의 모서리를 고른다.
- `size`는 정면화된 가로와 세로 픽셀 수다. 각 변은 16~4096이고, 실제 벽의 비율과 맞춘다. 원근 보정만으로 실제 높이나 가려진 부분을 알아낼 수 없다.
- `exclude`에 가려진 구간을 결과 좌표 `[left, top, right, bottom]`으로 적으면 검게 덮고 목록에 남긴다. 오른쪽과 아래쪽 경계는 제외한다. 공개 전에는 민감한 내용과 마스킹 결과를 따로 확인한다.
- `observed`에는 직접 확인한 특성만, `estimated`에는 추정한 특성만 기입한다. 확인하지 않은 값은 비워 둔다. 같은 키를 양쪽에 쓰면 실행을 중단한다. 도구는 이 값을 자동으로 판독하지 않는다.
- 출처, 저작자와 사용 조건은 필수다. `sha256`을 적으면 원본의 변경 여부를 확인한다. 결과에는 원본과 결과 파일의 SHA-256, 건물 좌표와 편집 정보가 남는다. 사진 파일 경로와 EXIF는 내보내지 않는다.
- 같은 건물의 같은 방향 벽을 두 번 입력하거나 유효하지 않은 주석이 있으면 전체 출력을 중단한다. 여러 각도에서 촬영한 같은 벽은 별도 폴더에 각각 생성해 비교한다.

모든 후보는 `approved: false`로 생성한다. 결과를 검토한 뒤 재배포가 허용된 경우에만 출처, 라이선스, 수정 내역과 함께 게임에 연결한다. 이 단계에서는 게임 파일이나 데이터베이스를 변경하지 않는다.
