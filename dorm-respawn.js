/* 사망 후 기숙사에서 회복. 캐릭터 성별은 이 브라우저에만 저장한다. */
(function () {
  "use strict";
  const K = window.KRPG, L = (ko, en) => I18N.L(ko, en), SAVE = "kaist.character.v1";
  let gender = null;
  try {
    const saved = JSON.parse(localStorage.getItem(SAVE) || "null");
    if (saved?.gender === "male" || saved?.gender === "female") gender = saved.gender;
  } catch (e) {}

  K.dormRespawn = {
    get gender() { return gender; },
    point() {
      const codes = gender === "female" ? ["N19"] : gender === "male" ? ["N16", "N14"] : [];
      const halls = codes.map(code => K.buildings.find(B => B.b.in && B.b.d === code)).filter(Boolean);
      // 먼저 기숙사 바깥의 안전한 보도를 찾고, 없으면 주변 빈 땅을 쓴다.
      const choices = halls.map(B => {
        const points = [];
        for (let i = 0; i < B.p.length; i++) {
          const a = B.p[i], b = B.p[(i + 1) % B.p.length];
          const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
          if (!length) continue;
          for (const offset of [2, 4, 6, 8]) for (const side of [-1, 1]) {
            const x = (a[0] + b[0]) / 2 + side * offset * (b[1] - a[1]) / length;
            const z = (a[1] + b[1]) / 2 - side * offset * (b[0] - a[0]) / length;
            if (K.player.blocked(x, z) || K.buildingAt(x, z) || K.vehicles?.occupiedAt(x, z, 1.5)) continue;
            const road = K.roadAt(x, z);
            if (road && !/^(footway|pedestrian|path|steps)$/.test(road.type)) continue;
            points.push({ point: [x, z], score: (road ? 0 : 100) + offset });
          }
        }
        points.sort((a, b) => a.score - b.score);
        return points[0]?.point;
      }).filter(Boolean);
      return choices.length ? choices[Math.floor(Math.random() * choices.length)] : undefined;
    },
    open() { K.player?.clearInput?.(); dialog.showModal(); }
  };

  const dialog = document.createElement("dialog"); dialog.id = "character-choice";
  dialog.setAttribute("aria-labelledby", "character-title");
  dialog.innerHTML = `<h2 id="character-title">${L("캐릭터 선택", "Choose your character")}</h2>` +
    `<p>${L("과로로 쓰러지면 기숙사에서 회복합니다. 남자는 소망관 또는 사랑관, 여자는 아름관에서 다시 시작합니다.",
      "After collapsing from overwork, you recover at a dormitory. Male characters return to Somang or Sarang Hall; female characters return to Areum Hall.")}</p>` +
    `<div class="row"><button type="button" data-gender="male">${L("남자", "Male")}</button>` +
    `<button type="button" data-gender="female">${L("여자", "Female")}</button></div>`;
  dialog.addEventListener("cancel", e => { if (!gender) e.preventDefault(); });
  dialog.addEventListener("keydown", e => e.stopPropagation());
  dialog.addEventListener("keyup", e => e.stopPropagation());
  dialog.addEventListener("pointerdown", e => e.stopPropagation());
  dialog.addEventListener("click", e => {
    const value = e.target.closest("[data-gender]")?.dataset.gender;
    if (!value) return;
    gender = value;
    try { localStorage.setItem(SAVE, JSON.stringify({ gender })); } catch (e) {}
    dialog.close();
  });
  document.body.appendChild(dialog);
  K.onBuilt(() => { if (!gender) K.dormRespawn.open(); });
})();
