/* daejeon-place-signs.js: 대전 관광명소, 문화재 갈색 안내판과 아파트 단지 표지석(content/daejeon/placesigns.json,
   tools/build_daejeon_place_signs.py).
   - 관광명소(대전광역시_관광명소 15075891), 문화재(대전광역시_문화재 현황 15062640): 가까운 길가에 갈색 안내판. 다가가면 종류와 지정 번호.
   - 아파트 단지: 단지 이름이 붙은 건물들에서 가장 가까운 길가에 화강석 표지석. 다가가면 동 수, 세대수, 사용승인 연도(건축물대장 표제부).
   - 플레이어 둘레 180 m 안의 것만 그린다: 돌, 판, 기둥 InstancedMesh 3개 + 글자 판 1개(그리기 4번).
   대전 타일이 열렸을 때만 돈다(KaistDaejeonLayers update). 끄기: ?placesigns=0 */
(function () {
  "use strict";
  if (/[?&]placesigns=0\b/.test(location.search)) return;
  const K = window.KRPG = window.KRPG || {}, L = (a, b) => (window.I18N ? I18N.L(a, b) : a);
  const en = () => !!(window.I18N && I18N.L("k", "e") === "e");
  const src = new URL(document.currentScript ? document.currentScript.src : location.href);
  const url = new URL("content/daejeon/placesigns.json" + src.search, src);
  const MAX = 24, RADIUS = 180, ROWS = 16, CW = 1024, CH = 96;
  let data = null, asked = false, gfx = null, last = "", next = 0, infoEl = null;

  function setup(T) {
    const box = new T.BoxGeometry(1, 1, 1);
    const mk = (color, rough) => { const m = new T.InstancedMesh(box, new T.MeshStandardMaterial({ color, roughness: rough }), MAX); m.count = 0; m.frustumCulled = false; K.scene.add(m); return m; };
    const stone = mk(0x8f8b84, .85), board = mk(0x6b3a1e, .6), post = mk(0x4a4a4a, .5);
    stone.name = "daejeon-apt-stones"; board.name = "daejeon-tour-boards"; post.name = "daejeon-tour-posts";
    const canvas = Object.assign(document.createElement("canvas"), { width: CW, height: ROWS * CH });
    const ctx = canvas.getContext("2d"), tex = new T.CanvasTexture(canvas);
    tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4;
    const xyz = new Float32Array(ROWS * 12), uv = new Float32Array(ROWS * 8), idx = new Uint16Array(ROWS * 6);
    for (let i = 0; i < ROWS; i++) idx.set([i * 4, i * 4 + 2, i * 4 + 1, i * 4, i * 4 + 3, i * 4 + 2], i * 6);
    const geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.BufferAttribute(xyz, 3).setUsage(T.DynamicDrawUsage));
    geo.setAttribute("uv", new T.BufferAttribute(uv, 2).setUsage(T.DynamicDrawUsage));
    geo.setIndex(new T.BufferAttribute(idx, 1)); geo.setDrawRange(0, 0);
    const text = new T.Mesh(geo, new T.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: .3, toneMapped: false }));
    text.name = "daejeon-place-sign-text"; text.frustumCulled = false; K.scene.add(text);
    const o = new T.Object3D();
    infoEl = document.createElement("div");
    infoEl.style.cssText = "position:fixed;left:50%;bottom:96px;transform:translateX(-50%);z-index:4;color:#fff;background:#3b2414e0;border-radius:8px;padding:5px 12px;font:13px/1.4 system-ui,sans-serif;pointer-events:none;display:none;max-width:90vw;text-align:center";
    (document.getElementById("hud") || document.body).append(infoEl);
    gfx = { T, stone, board, post, ctx, tex, xyz, uv, geo, o };
  }

  const ground = (x, z) => (K.walkHeightAt ? K.walkHeightAt(x, z) : K.hAt ? K.hAt(x, z) : 0) || 0;
  const font = () => (document.fonts && document.fonts.check && document.fonts.check("700 20px DaejeonLandmark") ? "DaejeonLandmark, sans-serif" : "sans-serif");

  function put(mesh, i, x, y, z, yaw, sx, sy, sz) {
    const o = gfx.o; o.position.set(x, y, z); o.rotation.set(0, yaw, 0); o.scale.set(sx, sy, sz); o.updateMatrix();
    mesh.setMatrixAt(i, o.matrix);
  }

  function rebuild(list) {
    const { stone, board, post, ctx, xyz, uv, geo, tex } = gfx;
    let ns = 0, nb = 0, np = 0, nt = 0;
    ctx.clearRect(0, 0, CW, ROWS * CH);
    const F = font(), E = en();
    for (const s of list) {
      const y = ground(s.x, s.z), nx = Math.sin(s.yaw), nz = Math.cos(s.yaw);
      let face, h, ty, label, ink, bg;
      if (s.apt) {
        put(stone, ns++, s.x, y + .1, s.z, s.yaw, 3.6, .2, .9); // 받침
        put(stone, ns++, s.x, y + .75, s.z, s.yaw, 3.2, 1.1, .5);
        face = .26; ty = y + .78; h = .42; ink = "#2c2a26"; bg = null;
        label = E ? s.en : s.name;
      } else {
        const ax = -nz, az = nx;
        put(post, np++, s.x - ax * .75, y + 1.2, s.z - az * .75, s.yaw, .08, 2.4, .08);
        put(post, np++, s.x + ax * .75, y + 1.2, s.z + az * .75, s.yaw, .08, 2.4, .08);
        put(board, nb++, s.x, y + 1.95, s.z, s.yaw, 1.8, .8, .07);
        face = .045; ty = y + 1.95; h = .34; ink = "#ffffff"; bg = null;
        label = E ? s.en : s.name;
      }
      if (nt >= ROWS) continue;
      // 글자 그림 한 칸
      const top = nt * CH, px = CH * .7;
      ctx.font = `700 ${px}px ${F}`;
      const tw = Math.min(CW - 16, ctx.measureText(label).width), w = tw + 16;
      if (bg) { ctx.fillStyle = bg; ctx.fillRect(0, top, w, CH); }
      ctx.fillStyle = ink; ctx.textBaseline = "middle"; ctx.textAlign = "center";
      ctx.fillText(label, w / 2, top + CH / 2 + 2, CW - 16);
      // 판 폭 안에 들어가게 글자 높이를 줄인다
      const maxW = s.apt ? 3.0 : 1.7;
      let hh = h, hw = h * w / (CH * .74) / 2;
      if (hw * 2 > maxW) { const k = maxW / (hw * 2); hw *= k; hh *= k; }
      const ox = s.x + nx * face, oz = s.z + nz * face, ax = -nz, az = nx;
      xyz.set([ox - ax * hw, ty - hh / 2, oz - az * hw, ox + ax * hw, ty - hh / 2, oz + az * hw,
        ox + ax * hw, ty + hh / 2, oz + az * hw, ox - ax * hw, ty + hh / 2, oz - az * hw], nt * 12);
      const v0 = 1 - (top + CH) / (ROWS * CH), v1 = 1 - top / (ROWS * CH), u1 = w / CW;
      uv.set([u1, v0, 0, v0, 0, v1, u1, v1], nt * 8);
      nt++;
    }
    for (const [m, n] of [[stone, ns], [board, nb], [post, np]]) { m.count = n; m.instanceMatrix.needsUpdate = true; }
    geo.attributes.position.needsUpdate = true; geo.attributes.uv.needsUpdate = true; geo.setDrawRange(0, nt * 6);
    tex.needsUpdate = true;
  }

  function info(s) {
    if (!s) { infoEl.style.display = "none"; return; }
    let t;
    if (s.apt) {
      const parts = [];
      if (s.dong) parts.push(L(`${s.dong}개 동`, `${s.dong} buildings`));
      if (s.hh) parts.push(L(`${s.hh.toLocaleString()}세대`, `${s.hh.toLocaleString()} households`));
      if (s.year) parts.push(L(`${s.year}년 사용승인`, `completed ${s.year}`));
      t = `🏢 <b>${L(s.name, s.en)}</b>` + (parts.length ? `<br><span style="opacity:.85">${parts.join(", ")} (${L("건축물대장", "building register")})</span>` : "");
    } else {
      t = `🏛️ <b>${L(s.name, s.en)}</b><br><span style="opacity:.85">${L(s.desc, s.descEn)}</span>`;
    }
    if (infoEl.innerHTML !== t) infoEl.innerHTML = t;
    infoEl.style.display = "block";
  }

  (window.KaistDaejeonLayers = window.KaistDaejeonLayers || []).push({
    name: "placesigns",
    update({ K: k, player }) {
      const now = performance.now();
      if (now < next) return;
      next = now + 400;
      if (!asked) {
        asked = true;
        fetch(url).then(r => r.ok ? r.json() : null).then(d => {
          if (!d) return;
          data = d.t.map(r => ({ kind: r[0], name: r[1], en: r[2], x: r[3], z: r[4], yaw: r[5], desc: r[6], descEn: r[7] }))
            .concat(d.a.map(r => ({ apt: true, name: r[0], en: r[1], x: r[2], z: r[3], yaw: r[4], dong: r[5], hh: r[6], year: r[7] })));
        }).catch(() => {});
      }
      if (!data || !player || !k.scene) return;
      if (!gfx) setup(k.T || window.THREE);
      const p = player.pos;
      const near = [];
      for (const s of data) { const d = Math.hypot(s.x - p.x, s.z - p.z); if (d < RADIUS) near.push([d, s]); }
      near.sort((a, b) => a[0] - b[0]);
      const list = near.slice(0, MAX / 2).map(a => a[1]);
      const key = list.map(s => s.name + s.x).join("|") + en() + font();
      if (key !== last) { last = key; rebuild(list); }
      info(near.length && near[0][0] < 9 && !(k.vehicles && k.vehicles.active) ? near[0][1] : null);
    }
  });
})();
