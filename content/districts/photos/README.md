# 궁동과 어은동 건물 사진 출처

각 WebP는 아래 원사진을 원근 보정하고 건물별 부재를 잘라 배치한 파생 이미지입니다. 각 행의 라이선스로 배포합니다. 촬영자와 시설은 이 게임을 보증하거나 후원하지 않습니다.

|게임 파일 / 원본 저장명|Wikimedia Commons 원본|촬영자|촬영일|라이선스|
|---|---|---|---|---|
|office.webp / office.jpg|[Yuseong-gu office.JPG](https://commons.wikimedia.org/wiki/File:Yuseong-gu_office.JPG)|hyolee2|2017-08-10|[CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)|
|law.webp / 14.jpg|[Chungnam National University Law School Building N12.jpg](https://commons.wikimedia.org/wiki/File:Chungnam_National_University_Law_School_Building_N12.jpg)|Deuterium 001|2007-06-26|[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)|
|middle.webp / 53.jpg|[대전어은중학교3.jpg](https://commons.wikimedia.org/wiki/File:대전어은중학교3.jpg)|UniCon|2022-09-08|[CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/)|
|primary.webp / 54.jpg|[대전어은초등학교2.jpg](https://commons.wikimedia.org/wiki/File:대전어은초등학교2.jpg)|UniCon|2022-09-08|[CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/)|

## 재생성

표의 원본 파일을 각각 지정한 이름으로 한 폴더에 저장하고 저장소 루트에서 ImageMagick의 convert와 Node.js로 실행합니다.

```sh
node tools/build-district-photos.cjs /path/to/originals
```

원본 사진의 네 점을 기준으로 벽면의 원근을 펴고 유성구청은 역광을 보정했습니다. 가로 800단위의 좌표로 지정한 부재를 district-photos.js에서 실제 지도 윤곽과 건물 높이에 맞춰 배치합니다. 가려진 창, 학교 양쪽 교실, N12의 안뜰 측면은 같은 건물의 다른 구간을 반복해 추정했습니다. 내부와 후면은 촬영 자료로 검증하지 않았습니다. 지붕 돌출부와 차양은 시각용이며 충돌 판정은 기존 건물 윤곽을 따릅니다.

## 거리에서 공유하는 재질

- clouds.webp는 hyolee2의 [유성구청 사진](https://commons.wikimedia.org/wiki/File:Yuseong-gu_office.JPG)에서 하늘을 잘라 명암을 조정한 구름 마스크입니다. [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)으로 제공합니다. 게임 속 날짜의 실제 하늘이나 HDR 촬영 자료를 나타내지 않습니다.
- panes.webp는 Deuterium 001의 [N12 사진](https://commons.wikimedia.org/wiki/File:Chungnam_National_University_Law_School_Building_N12.jpg)에서 네 구간의 창을 잘라 만든 재질입니다. [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)으로 제공합니다. 다른 건물의 창에 섞는 부분은 추정 표현입니다.

### 대학로 153-1 / 155 (궁동)

[AhmedAlElq, Daejeon, October 2019 13.jpg, 2019-10-04](https://commons.wikimedia.org/wiki/File:Daejeon,_October_2019_13.jpg).
The modified atlas daehak.webp and comparison daehak-shops.webp are shared under
[CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
Rebuild with node tools/build-daehak-shops.cjs ORIGINAL.jpg. Eight selected patches
were perspective corrected, cropped and resampled, then repeated on modeled bays.
The address plates identify two fronts within one map footprint. Four floors
per [153-1](https://heyzip.kr/building/3020012200104240003) and
[155](https://heyzip.kr/building/3020012200104240004). The 54/46 split, hidden
areas, storefront layout, signage and interiors are estimates. This historical
view does not establish current tenants or the side and rear elevations.
