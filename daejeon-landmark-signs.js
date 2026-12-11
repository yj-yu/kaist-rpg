/* 대전 도시 랜드마크 이름 간판(건물 벽의 큰 글자). 수작업 모델(daejeon-*.js)이 build 중에
   KaistDaejeonSigns.add({key, x, z, y, nx, nz, h, text, ink, bg})로 자리를 알리면, 카메라 근처
   간판만 글자 그림 한 장과 메시 하나(그리기 1번)로 그린다. 글꼴은 상가 간판과 같은 한글 부분 글꼴.
   ?landmarksigns=0으로 끈다. */
(function () {
  "use strict";
  if (window.KaistDaejeonSigns) return;
  const K = window.KRPG = window.KRPG || {};
  const signs = new Map();
  const cellW = 1024, cellH = 128, rows = 12, radius = 650;
  const off = /[?&]landmarksigns=0\b/.test(location.search);
  const api = {
    signs,
    /* x, z: 글자 가운데의 벽 위 점(지도 좌표). y: 글자 가운데 높이(m). nx, nz: 벽 바깥 법선.
       h: 글자 높이(m). ink: 글자색, bg: 바탕색(없으면 글자만). */
    add(s) {
      if (!s || !s.key || !s.text || !Number.isFinite(s.x + s.z + s.y)) return;
      const old = signs.get(s.key);
      if (old && old.x === s.x && old.y === s.y && old.z === s.z && old.text === s.text) return;
      signs.set(s.key, Object.assign({h: 2, ink: "#202020", bg: null, nx: 0, nz: 1}, s));
      api.dirty = true;
    },
    dirty: false
  };
  window.KaistDaejeonSigns = api;
  if (off || typeof K.onBuilt !== "function") return;

  K.onBuilt(() => {
    const T = K.T || window.THREE;
    if (!T || !K.scene) return;
    const canvas = Object.assign(document.createElement("canvas"), {width: cellW, height: rows * cellH});
    const ctx = canvas.getContext("2d");
    const tex = new T.CanvasTexture(canvas);
    tex.colorSpace = T.SRGBColorSpace;
    tex.anisotropy = 4;
    const xyz = new Float32Array(rows * 12), uv = new Float32Array(rows * 8), idx = new Uint16Array(rows * 6);
    for (let i = 0; i < rows; i++) idx.set([i * 4, i * 4 + 2, i * 4 + 1, i * 4, i * 4 + 3, i * 4 + 2], i * 6);
    const geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.BufferAttribute(xyz, 3).setUsage(T.DynamicDrawUsage));
    geo.setAttribute("uv", new T.BufferAttribute(uv, 2).setUsage(T.DynamicDrawUsage));
    geo.setIndex(new T.BufferAttribute(idx, 1));
    geo.setDrawRange(0, 0);
    const mesh = new T.Mesh(geo, new T.MeshBasicMaterial({map: tex, alphaTest: .45, toneMapped: false}));
    mesh.name = "daejeon-landmark-signs";
    mesh.frustumCulled = false;
    K.scene.add(mesh);

    let font = "sans-serif", chosenKey = "", next = 0, fontAsked = false;
    // 글꼴은 처음 간판을 그릴 때 받는다(캠퍼스만 볼 때는 대전 자료를 요청하지 않게).
    function askFont() {
      if (fontAsked || typeof FontFace !== "function") return;
      fontAsked = true;
      new FontFace("DaejeonLandmark", "url(content/daejeon/storefront-hangul.woff2)", {weight: "700"}).load().then(f => {
        document.fonts.add(f); font = "DaejeonLandmark, sans-serif"; chosenKey = "";
      }).catch(() => {});
    }

    function draw(list) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      let n = 0;
      for (const s of list) {
        const top = n * cellH, px = cellH * .74;
        ctx.font = `700 ${px}px ${font}`;
        const tw = Math.min(cellW - 24, ctx.measureText(s.text).width), w = tw + (s.bg ? cellH * .5 : 12);
        if (s.bg) { ctx.fillStyle = s.bg; ctx.fillRect(0, top + 2, w, cellH - 4); }
        ctx.fillStyle = s.ink; ctx.textBaseline = "middle"; ctx.textAlign = "center";
        ctx.fillText(s.text, w / 2, top + cellH / 2 + 2, cellW - 24);
        // 글자 그림 폭에 맞춘 판 크기.
        const half = s.h / 2, hw = s.h * w / (cellH * .78) / 2;
        const ox = s.x + s.nx * .2, oz = s.z + s.nz * .2, ax = -s.nz, az = s.nx; // 밖에서 볼 때 왼쪽 방향(상가 간판과 같은 꼴)
        xyz.set([ox - ax * hw, s.y - half, oz - az * hw, ox + ax * hw, s.y - half, oz + az * hw,
          ox + ax * hw, s.y + half, oz + az * hw, ox - ax * hw, s.y + half, oz - az * hw], n * 12);
        const v0 = 1 - (top + cellH - 2) / canvas.height, v1 = 1 - (top + 2) / canvas.height, u1 = w / cellW;
        uv.set([u1, v0, 0, v0, 0, v1, u1, v1], n * 8);
        n++;
      }
      geo.attributes.position.needsUpdate = true;
      geo.attributes.uv.needsUpdate = true;
      geo.setDrawRange(0, n * 6);
      tex.needsUpdate = true;
    }

    K.onFrame(() => {
      const now = performance.now();
      if (now < next && !api.dirty) return;
      next = now + 500; api.dirty = false;
      const p = K.player?.pos;
      if (!p) return;
      const near = [...signs.values()].map(s => ({s, d: Math.hypot(s.x - p.x, s.z - p.z)}))
        .filter(o => o.d < radius).sort((a, b) => a.d - b.d).slice(0, rows).map(o => o.s);
      const key = near.map(s => s.key + s.y.toFixed(1)).join("|");
      if (key === chosenKey) return;
      chosenKey = key;
      if (near.length) askFont();
      draw(near);
    });
  });
})();
