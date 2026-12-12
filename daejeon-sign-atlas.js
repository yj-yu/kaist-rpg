/* 대전 실제 상호 전부(koreaworld 글자 아틀라스 방식). 가까운 128곳은 daejeon-storefronts.js가 간판마다 캔버스에 그리고,
   그 밖의 상가정보 간판(1층 4만, 위층 1만 곳)은 여기서 글자 조각으로 짓는다.
   상호에 쓰인 글자는 1400자 남짓이라 1024 px 캔버스 하나(26 px 칸, 1521칸)에 처음 보는 글자부터 차례로 그려 넣고,
   타일마다 간판 바탕 사각형과 글자 사각형을 메시 하나(그리기 호출 1)로 묶는다. 글꼴은 storefront-hangul.woff2.
   가까운 캔버스 간판(벽에서 18 cm)이 이 간판(15 cm) 바로 앞을 덮는다. 휴대폰은 1층 간판만. ?signatlas=off로 끈다. */
(function () {
  "use strict";
  if (new URLSearchParams(location.search).get("signatlas") === "off") return;
  const FONT_URL = new URL("content/daejeon/storefront-hangul.woff2", document.currentScript.src).href;
  const SIZE = 1024, CELL = 26, COLS = Math.floor(SIZE / CELL);
  const INK = ["#6d302a", "#25514d", "#30577c", "#484264", "#77472e", "#3a494b"];
  let atlas = null;
  const stats = { glyphs: 0, boards: 0, tiles: 0 };

  function makeAtlas(K) {
    if (atlas) return atlas;
    const T = K.T;
    const canvas = Object.assign(document.createElement("canvas"), { width: SIZE, height: SIZE });
    const ctx = canvas.getContext("2d");
    // 0번 칸은 바탕용 흰 칸
    ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, CELL, CELL);
    const texture = new T.CanvasTexture(canvas);
    texture.colorSpace = T.SRGBColorSpace;
    texture.generateMipmaps = true;
    texture.minFilter = T.LinearMipmapLinearFilter;
    texture.anisotropy = Math.min(4, K.renderer.capabilities.getMaxAnisotropy?.() || 1);
    const material = new T.MeshBasicMaterial({ map: texture, vertexColors: true, alphaTest: .35, fog: true });
    material.name = "daejeon-sign-atlas";
    atlas = { canvas, ctx, texture, material, cells: new Map(), next: 1, pending: [], font: false, dirty: false };
    if (typeof FontFace === "function") {
      new FontFace("DaejeonSignAtlas", "url(" + FONT_URL + ")", { weight: "700" }).load().then(f => {
        document.fonts.add(f); atlas.font = true; atlas.flush = true;
      }).catch(() => { atlas.font = true; atlas.flush = true; });
    } else atlas.font = true;
    return atlas;
  }

  // 글자 → 칸 번호. 칸이 다 차면 -1(그 글자는 빈칸).
  function cellOf(ch) {
    let c = atlas.cells.get(ch);
    if (c !== undefined) return c;
    if (ch === " ") return -2;
    if (atlas.next >= COLS * COLS) return -1;
    c = atlas.next++;
    atlas.cells.set(ch, c);
    atlas.pending.push([ch, c]);
    return c;
  }

  function draw() {
    const { ctx, pending } = atlas;
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.font = "bold " + (CELL - 4) + "px DaejeonSignAtlas, 'Noto Sans CJK KR', sans-serif";
    ctx.fillStyle = "#fff";
    for (const [ch, c] of pending) {
      const x = (c % COLS) * CELL, y = Math.floor(c / COLS) * CELL;
      ctx.clearRect(x, y, CELL, CELL);
      ctx.fillText(ch, x + CELL / 2, y + CELL / 2 + 1, CELL - 2);
    }
    stats.glyphs += pending.length;
    pending.length = 0;
    atlas.texture.needsUpdate = true;
  }

  function uvOf(c) {
    const x = (c % COLS) * CELL, y = Math.floor(c / COLS) * CELL;
    if (c === 0) return [(x + 4) / SIZE, 1 - (y + CELL - 4) / SIZE, (x + CELL - 4) / SIZE, 1 - (y + 4) / SIZE];
    return [(x + .5) / SIZE, 1 - (y + CELL - .5) / SIZE, (x + CELL - .5) / SIZE, 1 - (y + .5) / SIZE];
  }

  let INK_RGB = null, CREAM_RGB, SHEET_RGB;

  (window.KaistDaejeonLayers = window.KaistDaejeonLayers || []).push({
    name: "signatlas",
    build({ K, T, tile, detail }) {
      const boards = tile.storefronts;
      if (!detail || !boards?.length) return null;
      makeAtlas(K);
      // 색 관리(sRGB → 선형)를 거쳐 캔버스 간판과 같은 색이 되게 한다.
      if (!INK_RGB) {
        const rgb = h => { const c = new T.Color(h); return [c.r, c.g, c.b]; };
        INK_RGB = INK.map(rgb); CREAM_RGB = rgb("#f4eee0"); SHEET_RGB = rgb("#f3f0e7");
      }
      const pos = [], uv = [], col = [], idx = [];
      const quad = (cx, cy, cz, ux, uz, hw, hh, c, rgb) => {
        const [u0, v0, u1, v1] = uvOf(c), b = pos.length / 3;
        pos.push(cx - ux * hw, cy - hh, cz - uz * hw, cx + ux * hw, cy - hh, cz + uz * hw,
          cx + ux * hw, cy + hh, cz + uz * hw, cx - ux * hw, cy + hh, cz - uz * hw);
        // 바깥(n 쪽)에서 볼 때 왼쪽이 u0. ux,uz는 바깥에서 본 오른쪽.
        uv.push(u0, v0, u1, v0, u1, v1, u0, v1);
        for (let k = 0; k < 4; k++) col.push(...rgb);
        idx.push(b, b + 1, b + 2, b, b + 2, b + 3);
      };
      let n = 0;
      for (const { sign, y } of boards) {
        if (sign.label || (K.mobile && sign.f > 1)) continue;
        const { p, w, name, c, f } = sign, [nx, nz] = sign.n;
        if (!name || !(w > .8)) continue;
        // 바깥에서 본 오른쪽 방향
        const ux = nz, uz = -nx;
        const x = p[0] + nx * .15, z = p[1] + nz * .15;
        const half = f > 1 ? Math.max(.22, Math.min(.36, w * .15)) : Math.max(.25, Math.min(.45, w * .185));
        const ink = INK_RGB[c] || INK_RGB[5];
        quad(x, y, z, ux, uz, w / 2, half, 0, f > 1 ? SHEET_RGB : ink);
        const chars = [...name];
        const g = Math.min(half * 1.5, (w - .3) / chars.length);
        if (g < .12) continue;
        const total = g * chars.length;
        const gx = x + nx * .012, gz = z + nz * .012;
        chars.forEach((ch, i) => {
          const cell = cellOf(ch);
          if (cell < 0) return;
          const off = -total / 2 + g * (i + .5);
          quad(gx + ux * off, y, gz + uz * off, ux, uz, g / 2, g / 2, cell, f > 1 ? ink : CREAM_RGB);
        });
        n++;
      }
      if (!n) return null;
      if (atlas.pending.length && atlas.font) draw();
      const geo = new T.BufferGeometry();
      geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
      geo.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
      geo.setAttribute("color", new T.Float32BufferAttribute(col, 3));
      geo.setIndex(pos.length / 3 > 65535 ? new T.Uint32BufferAttribute(idx, 1) : new T.Uint16BufferAttribute(idx, 1));
      geo.computeBoundingSphere();
      const mesh = new T.Mesh(geo, atlas.material);
      mesh.name = "daejeon-sign-atlas";
      stats.boards += n; stats.tiles++;
      return { mesh, dispose: () => geo.dispose() };
    },
    update() {
      if (!atlas || !atlas.font) return;
      if (atlas.flush) {
        // 글꼴이 늦게 오면 이미 그린 글자도 다시 그린다.
        atlas.flush = false;
        atlas.pending = [...atlas.cells.entries()];
      }
      if (atlas.pending.length) draw();
    },
  });
  window.KaistDaejeonSignAtlas = { stats };
})();
