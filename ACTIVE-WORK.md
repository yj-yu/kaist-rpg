# ETAVERSE avatar pilot
- P0 RIG-005: actual authored skeleton and wardrobe. KAIST first; existing movement, collision, saves and simulation unchanged.
- CC0 Quaternius Ultimate Modular Men/Women converted GLBs imported at exact upstream blobs from Ducz.CharacterCreator fcd215b58eec5c9ed97d0ba5f696d0e7dc085e08. Only CC0 model data reused, not creator source code (no separate code license confirmed). Existing WORLD r160 GLTFLoader copied with MIT notice. See avatar-assets/manifest.json.
- Three complete casual presets, five color fields, versioned shared local appearance profile. Authored Idle/Walk/Run blended; source clip Body translation is in-place, jump/vehicle/combat use approximations (no original sit/jump clip); actual gameplay speed unchanged, foot sliding remains possible at accelerated travel speeds.
- Local player's render shell only. Original logical rig remains for interactions; classic fallback on load error, ?avatar=classic. NPC/remote avatars, separate modular hair/head/clothing combinations and period-specific presets are not implemented. Test actual visual snapshots, mobile performance and vehicle/gameplay behavior before rollout.
- Next: check Pages browser gate and artifacts, correct any failures, inspect motion/wardrobe captures. Promote exact verified adapter to university template, then compatibility review for each game family. Keep independent saves and local identity.

- CI 47483988363 failed before browser start: Playwright 1.51.1 unsupported on ubuntu26.04-x64. Pin existing verified Ubuntu 24.04 runner; keep actual avatar browser gate. No avatar visual result yet.

- 2026-12-05 캐릭터 묶음 v3: 부품식(성별 2, 옷 19벌 76부품), 처음 시작 때 꾸미기, 멀티 상대/보행자/경찰/셔틀 승객도 새 캐릭터(거리, 개수 예산), 레벨로 여는 특별한 옷. docs/AVATAR.md. 다음: 공용 템플릿 이식 후 학교 30곳 sync.

- 2026-12-05 RIG-005: main 046fe4ea의 Pages 47487943073 성공, 실제 Chromium 데스크톱 걷기/달리기, 모바일 터치 이동, 여성 헤어/색 저장과 재로드, 근거리 보행자 확인 로그 및 avatar-qa 15919740737의 실제 캡처 검토. 확인한 보행 프레임에서 골반/허벅지의 큰 분리 없음. 전체 모션 주기, 다른 부품 조합, 실제 휴대폰 FPS, 승하차/점프/두 클라이언트는 별도 검증 필요. 옷장 색상 선택 후 스크롤된 미리보기 상단은 잘릴 수 있음. 같은 체형의 다른 슬롯 ID를 복원/멀티 look 디코드에 넣으면 머리/상의가 잘못 조립되는 오류를 실제 normalize/encode/decode와 manifest 84부품/8프리셋으로 재현. 슬롯과 체형을 모두 검증해 해당 부위만 복원한다. 정상 색/얼굴/다른 부위 및 저장/서버 규격 유지. 모의 데이터 32630개 검증과 변경 JS 구문 통과(커넥터 JS 실행), 실제 브라우저 회귀에 잘못된 look 및 손상 저장 복원 추가. 신규 배포 검증은 별도 확인. 관악/공용 템플릿의 동일 모듈은 조회 404, 다른 저장소 미변경.
