# 캐릭터 꾸미기와 캐릭터 묶음 (campus-avatar.js)

## 왜 바꿨나 (2026-12-05)
- 첫 판(RIG-005)은 플레이어 한 명만 새 모델을 입었고 멀티 상대, 보행자 160명, 경찰, 셔틀 승객은 모두 `K.makeStudent` 옛 관절 인형으로 그려졌다. 그래서 "새 캐릭터로 바꿨는데 옛 캐릭터가 보인다".
- 옷 한 벌이 통짜 1.6MB GLB(동작 24개 포함)라 옷을 늘리기 어려웠다.

## 구조
- `avatar-assets/manifest.json`: `bodies`(남성 m, 여성 f: 뼈대 + 동작 파일 `anims-*.glb`), `parts`(헤어, 상의, 하의, 신발 부품 76개, `parts/*.glb`), `presets`(추천 조합), `everyday`(보행자가 입는 평상복), `unlocks`(옷 이름 -> 열리는 레벨), `clips`.
- 부품은 같은 체형 뼈대(Quaternius 62관절)에 다시 묶는다. 처음 내려받는 양은 동작 약 0.3MB + 부품 넷 약 0.4MB.
- 새 옷: `tools/avatar_pack.mjs`의 OUTFITS에 한 줄 더하고 다시 돌린다(원본은 저장소에 넣지 않고 고정 리비전에서 받음). parts 순서는 멀티 전송 번호라 새 부품은 뒤에 붙는다.
- 학교 전용: `SCHOOL.avatar = {parts, presets, unlocks}` 또는 `K.avatar.register({...})`.

## 동작
- 처음 온 사람은 안내 카드를 닫으면 꾸미기 창이 먼저 열린다(자동 검사 브라우저는 `?avatarintro=1`일 때만). 고른 모습은 `localStorage etaverse.avatar.v1`(v2 형식, v1 outfit 값도 읽음).
- 꾸미기 창: 추천 조합, 성별, 부품 넷 넘기기, 부위별 색(견본 8개 + 원래 색 + 직접), 무작위, 취소(원래대로), 이 모습으로. 고르는 동안 카메라가 앞으로 돌고 바로 입어 본다.
- 특별한 옷(우주복, SF, 중세, 마녀, 왕)은 레벨로 열린다. `?avatarall=1`은 모두 열기(검사용).
- 멀티: 내 모양을 `look` 칸 두 개(`av…`, `aw…`)로 보낸다. 서버 수정 없음(univ-world가 look을 이미 중계, 셋까지).
- 다른 사람: 카메라에서 가까운 순서로 예산 안에서만 입힌다. 데스크톱 상대 10, 기타 리그 6, 보행자 7 / 휴대폰 4, 2, 3. 보행자는 `combat.js renderPerson`이 `K.avatarCrowd(person)`을 물어 입힌 사람의 인스턴스 칸을 비운다. 보행자 수와 순서는 그대로(멀티 동기화).
- 앉은 리그(차, 셔틀)는 허벅지와 무릎을 접어 앉힌다. 원본에 앉기, 점프 동작이 없어 근사다.
- 고정 인물(특수 인물, 동네 이웃, 라이벌): `K.avatar.track(group)` + `userData {figure, legL, avatarSeed, avatarTop}`이면 가까이서 입히고 seed로 늘 같은 모습. `userData.avatarWave = 끝나는 performance.now()`면 손 인사.
- 작은 동작: `inst.lookAt`(월드 좌표)으로 머리 뼈를 돌려 서로 바라본다(내 캐릭터 5m, 인물 6m, 보행자 3.5m), 오래 서 있으면 두리번, 뛰며 돌면 기울기(최대 .14 rad), 공중에선 달리기 .2/.6초에서 멈춘 도약 자세, 인물이 제자리에서 빨리 돌면 느린 걸음.
- `?avatar=classic`이면 예전 모습. 불러오기 실패도 예전 모습으로 남는다.

## 검사
- `node tests/run.js tests/avatar-browser.js /tmp/av`: 실제 부팅, 걷기/달리기, 여성으로 바꾸고 헤어 넘기고 색 고른 뒤 저장, 새로고침 뒤 유지, look 인코딩 왕복, 가까운 보행자가 새 캐릭터인지.
- 2026-12-05 헤드리스 측정(소프트웨어 GL이라 fps는 의미 없음): 그리기 호출 휴대폰 170 -> 156, 데스크톱 282 -> 267(입힌 보행자의 옛 인스턴스 칸이 빠짐), 삼각형 약 +4천.
- `node tests/run.js tests/avatar-stride.js /tmp/av`: 보폭 늘리기. 이 리그의 FootL/R은 Root에 바로 붙은 목표점이라 허벅지만 돌리면 정강이와 발이 떨어진다. 그래서 `stride()`는 발 목표를 엉덩이 기준 앞뒤로 늘리고(`gaitRate`가 정한 배율), 닿지 않으면 Body를 조금 내리고, 허벅지와 정강이를 두 뼈 IK로 맞춘다. 다음 프레임 전에 `restoreStride()`로 되돌린다. 플레이어와 멀티 친구에만 쓴다.

## 출처
- Quaternius Ultimate Modular Men/Women (CC0), Ducz.CharacterCreator fcd215b58eec5c9ed97d0ba5f696d0e7dc085e08의 GLB에서 모델 데이터만. 로더는 three.js r160 GLTFLoader(MIT).
