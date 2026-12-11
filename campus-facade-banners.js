/* campus-facade-banners.js: 교내 강의동, 연구동 출입구 옆 벽(문 가운데에서 5.4m 옆, 문 위 계단실을 피함)에 걸린 가로 현수막(대회 수상 축하, 행사, 안전 점검 같은 학과 소식).
   자리: K.entrancePlanters.doorList 가운데 lecture, lab, library 건물 문, 건물마다 하나, 2층 넘는 건물만(최대 36곳).
   높이는 건물 바닥(y0)에서 5m(낮은 건물은 지붕 1.2m 아래), 벽에서 0.12m 앞. 문구는 모두 지어낸 것(실제 수상, 사람 이름 없음).
   캔버스 한 장(문구 8가지)을 나눠 쓰는 합친 메시 1개(그리기 호출 1번, 250m 안에서만). 충돌 없음. */
window.KRPG.onBuilt(K => {
  "use strict";
  const T = window.THREE, P = window.KaistProps, L = (ko, en) => window.I18N ? window.I18N.L(ko, en) : ko;
  if (!P || !K.buildings) return;
  let tries = 0;
  const start = () => { const E = K.entrancePlanters; if (!E || !E.doorList) { if (tries++ < 30) setTimeout(start, 500); return; } build(E.doorList); };
  setTimeout(start, 0);
  const TEXT = [
    ["축 학부생 팀 로봇 대회 대상 수상", "Undergrad team wins robot contest grand prize", "#1f3b6e"],
    ["연구실 안전 점검 주간 (보안경 꼭!)", "Lab safety inspection week (goggles on!)", "#c8343a"],
    ["이번 주 금요일 동문 선배 초청 강연", "Alumni talk this Friday", "#2f6b3a"],
    ["축 대학원생 논문 최우수상 수상", "Grad student paper wins best paper award", "#5a2f8a"],
    ["새 학기 연구실 인턴 모집", "Now hiring undergrad lab interns", "#1f8a8a"],
    ["학과 체육대회 참가 신청 받아요", "Sign up for the department sports day", "#e07a1a"],
    ["축 창업 경진대회 본선 진출", "Startup competition finalists", "#2a5a9a"],
    ["실험실 문은 꼭 닫아 주세요", "Please keep lab doors closed", "#4a4f54"]
  ];
  function build(doors) {
    const byB = new Map(); for (const B of K.buildings) if (B.b) byB.set(B.b, B);
    const sites = [], used = new Set();
    for (const d of doors) {
      const b = d.b; if (!b || !/lecture|lab|library/.test(b.k || "") || used.has(b)) continue;
      const B = byB.get(b); if (!B || !Number.isFinite(B.y0) || B.top - B.y0 < 7) continue;
      used.add(b);
      const y = B.y0 + Math.min(5, B.top - B.y0 - 1.2);
      const sh = 5.4; // 문 위 계단실, 차양이 튀어나온 곳을 피해 문 옆 벽에 건다
      sites.push({ x: d.x + d.nx * .12 - d.nz * sh, z: d.z + d.nz * .12 + d.nx * sh, y, tx: -d.nz, tz: d.nx, nx: d.nx, nz: d.nz, k: sites.length % TEXT.length });
      if (sites.length >= 36) break;
    }
    if (!sites.length) return;
    const cv = document.createElement("canvas"); cv.width = 1024; cv.height = 512;
    const g = cv.getContext("2d");
    TEXT.forEach((t, i) => {
      const y = i * 64;
      g.fillStyle = "#fbfaf4"; g.fillRect(0, y, 1024, 64);
      g.fillStyle = t[2]; g.fillRect(0, y, 1024, 6); g.fillRect(0, y + 58, 1024, 6);
      g.textAlign = "center"; g.textBaseline = "middle"; g.font = "bold 38px sans-serif";
      g.fillText(L(t[0], t[1]), 512, y + 33, 990);
    });
    const tex = new T.CanvasTexture(cv); if ("colorSpace" in tex) tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4;
    const W = 6, H = W * 64 / 1024 * 1.4, pos = [], uv = [], idx = [];
    for (const s of sites) {
      const v1 = 1 - s.k / 8, v0 = v1 - 1 / 8, base = pos.length / 3;
      for (const [u, h] of [[-1, 0], [1, 0], [-1, 1], [1, 1]]) pos.push(s.x + s.tx * u * W / 2, s.y + h * H, s.z + s.tz * u * W / 2);
      // 바깥(n)에서 볼 때 글씨가 바로 보이게 u를 뒤집을지 정한다: tx,tz는 n을 반시계로 돌린 방향이라 바깥에서 보면 오른쪽이 -t
      uv.push(1, v0, 0, v0, 1, v1, 0, v1);
      idx.push(base, base + 2, base + 1, base + 1, base + 2, base + 3);
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); geo.setAttribute("uv", new T.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals(); geo.computeBoundingSphere();
    const mesh = new T.Mesh(geo, new T.MeshLambertMaterial({ map: tex, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }));
    mesh.name = "campus-facade-banners"; mesh.receiveShadow = true; K.scene.add(mesh);
    let wait = 0;
    K.onFrame(dt => {
      wait -= dt || .016; if (wait > 0) return; wait = 1;
      const p = K.camera.position;
      mesh.visible = sites.some(s => (s.x - p.x) ** 2 + (s.z - p.z) ** 2 < 250 * 250);
    });
    K.facadeBanners = { sites };
  }
});
