/* 대전 바닥 정사영상: 국토지리정보원 정사영상(tools/build_daejeon_ortho.py, content/daejeon/ortho/<tx>_<tz>.jpg,
   타일당 512 px, 약 1 m/px)이 있는 타일은 지형 바닥(daejeon-ground)에 사진을 입히고, 그림으로 칠한 바닥 면
   (daejeon-ground-layer.js의 단지, 주차장, 공원 면)은 감춘다. 도로, 건물, 나무는 그대로 위에 선다.
   사진은 타일을 불러올 때 같이 받고(약 80 KB), 타일을 내릴 때 버린다. ?ortho=off로 끈다. */
(function () {
  "use strict";
  if (new URLSearchParams(location.search).get("ortho") === "off") return;
  let indexJob = null;
  const stats = { tiles: 0, bytes: 0 };

  (window.KaistDaejeonLayers = window.KaistDaejeonLayers || []).push({
    name: "ortho",
    async load({ K, key, root }) {
      if (!indexJob) indexJob = fetch(new URL("ortho/index.json", root)).then(r => r.ok ? r.json() : null)
        .then(i => i && { ...i, set: new Set(i.keys) }).catch(() => null);
      const index = await indexJob;
      if (!index || !index.set.has(key)) return null;
      const T = K.T;
      return new Promise(resolve => {
        new T.TextureLoader().load(new URL("ortho/" + key + ".jpg?v=" + (index.version || ""), root).href, tex => {
          tex.colorSpace = T.SRGBColorSpace;
          tex.anisotropy = Math.min(8, K.renderer.capabilities.getMaxAnisotropy?.() || 1);
          tex.wrapS = tex.wrapT = T.ClampToEdgeWrapping;
          resolve({ tex });
        }, undefined, () => resolve(null));
      });
    },
    build({ K, T, tile, tx, tz, extra, size }) {
      if (!extra?.tex) return null;
      const land = tile.mesh.children.find(m => m.name === "daejeon-ground");
      if (!land) return null;
      const pos = land.geometry.attributes.position, uv = new Float32Array(pos.count * 2);
      const x0 = tx * size, z0 = tz * size;
      for (let i = 0; i < pos.count; i++) {
        uv[i * 2] = (pos.getX(i) - x0) / size;
        uv[i * 2 + 1] = 1 - (pos.getZ(i) - z0) / size;
      }
      land.geometry.setAttribute("uv", new T.BufferAttribute(uv, 2));
      // 사진에 이미 그림자와 밝기가 들어 있어 빛은 약하게만 받는다.
      const mat = new T.MeshLambertMaterial({ map: extra.tex, color: 0xd8d8d8, emissive: 0xffffff, emissiveMap: extra.tex, emissiveIntensity: .4 });
      land.material = mat;
      const ground = tile.extras?.ground;
      if (ground?.mesh) ground.mesh.visible = false;
      stats.tiles++;
      return { dispose: () => { mat.dispose(); extra.tex.dispose(); } };
    },
  });
  window.KaistDaejeonOrtho = { stats };
})();
