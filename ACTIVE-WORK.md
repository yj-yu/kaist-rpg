# ETAVERSE avatar pilot
- P0 RIG-005: actual authored skeleton and wardrobe. KAIST first; existing movement, collision, saves and simulation unchanged.
- CC0 Quaternius Ultimate Modular Men/Women converted GLBs imported at exact upstream blobs from Ducz.CharacterCreator fcd215b58eec5c9ed97d0ba5f696d0e7dc085e08. Only CC0 model data reused, not creator source code (no separate code license confirmed). Existing WORLD r160 GLTFLoader copied with MIT notice. See avatar-assets/manifest.json.
- Three complete casual presets, five color fields, versioned shared local appearance profile. Authored Idle/Walk/Run blended; source clip Body translation is in-place, jump/vehicle/combat use approximations (no original sit/jump clip); actual gameplay speed unchanged, foot sliding remains possible at accelerated travel speeds.
- Local player's render shell only. Original logical rig remains for interactions; classic fallback on load error, ?avatar=classic. NPC/remote avatars, separate modular hair/head/clothing combinations and period-specific presets are not implemented. Test actual visual snapshots, mobile performance and vehicle/gameplay behavior before rollout.
- Next: check Pages browser gate and artifacts, correct any failures, inspect motion/wardrobe captures. Promote exact verified adapter to university template, then compatibility review for each game family. Keep independent saves and local identity.

- CI 47483988363 failed before browser start: Playwright 1.51.1 unsupported on ubuntu26.04-x64. Pin existing verified Ubuntu 24.04 runner; keep actual avatar browser gate. No avatar visual result yet.

- 2026-12-05 캐릭터 묶음 v3: 부품식(성별 2, 옷 19벌 76부품), 처음 시작 때 꾸미기, 멀티 상대/보행자/경찰/셔틀 승객도 새 캐릭터(거리, 개수 예산), 레벨로 여는 특별한 옷. docs/AVATAR.md. 다음: 공용 템플릿 이식 후 학교 30곳 sync.
