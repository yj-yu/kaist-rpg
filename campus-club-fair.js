/* campus-club-fair.js: 봄 학기 초(게임 달력 3월 3~13일 평일 10~17시) 학생회관(W2) 앞 보행로를 따라 늘어선 동아리 박람회 천막.
   자리: W2 가운데 80m 안 보행로 조각 가운데, 한쪽 3.5m 옆으로 천막 8동(3.2m 간격)이 모두 빈 땅에 들어가는 곳.
   동아리는 갈래 이름만 쓴 지어낸 것(실제 동아리 이름 아님). 천막은 합친 메시 1개, 현수막 글씨는 캔버스 한 장을 나눠 쓰는 메시 1개(그리기 호출 2번).
   E로 천막마다 홍보 한마디, 하루 처음 +3XP. 시험: ?clubfair=on */
window.KRPG.onBuilt(K => {
  "use strict";
  const T = window.THREE, P = window.KaistProps, D = K.D, L = (ko, en) => window.I18N ? window.I18N.L(ko, en) : ko;
  if (!P || !D || !D.b) return;
  const force = /[?&]clubfair=on\b/.test(location.search);
  const host = D.b.find(b => b.d === "W2"); if (!host || !host.c) return;
  const N = 8, GAP = 3.2, OFF = 3.5, SPAN = (N - 1) * GAP;
  const CLUBS = [
    ["별 보는 동아리", "Stargazing club", "#2f4f8a", "오늘 밤 옥상에서 토성 봐요. 망원경은 우리가 들고 갈게요.", "Saturn on the roof tonight. We'll carry the telescope."],
    ["밴드 동아리", "Band club", "#c8343a", "드럼 자리가 비었어요. 박자는 같이 맞춰 가면 돼요.", "Our drummer seat is open. We'll find the beat together."],
    ["보드게임 동아리", "Board game club", "#e8a23a", "규칙 설명이 게임보다 길어도 괜찮은 분 환영해요.", "Welcome if you don't mind rules longer than the game."],
    ["로봇 동아리", "Robotics club", "#4a5a66", "납땜 처음이어도 돼요. 연기는 조금 나요.", "First-time soldering is fine. There will be a little smoke."],
    ["사진 동아리", "Photo club", "#2a2a2a", "출사 가서 오리만 300장 찍고 오는 날도 있어요.", "Some outings end with 300 photos of ducks."],
    ["산 타는 동아리", "Hiking club", "#3f7a3a", "계룡산 당일치기. 내려와서 먹는 밥이 진짜예요.", "Day trip up the mountain. The meal afterward is the real prize."],
    ["춤 동아리", "Dance club", "#9b4ad0", "거울 앞에서 처음엔 다들 어색해요. 두 주면 풀려요.", "Everyone is awkward at the mirror at first. Two weeks and it passes."],
    ["코딩 동아리", "Coding club", "#1f8a8a", "밤샘 해커톤 간식은 동아리비로 사요.", "Hackathon night snacks come out of the club budget."]
  ];
  // 자리 찾기(나무 줄기 2.5m 안은 피한다)
  const trees = ((K.trees && K.trees.points) || []).filter(t => Math.hypot(t[0] - host.c[0], t[1] - host.c[1]) < 140);
  const nearTree = (x, z) => trees.some(t => (t[0] - x) ** 2 + (t[1] - z) ** 2 < 6.25);
  let site = null;
  const segs = P.segments(K, ["footway", "pedestrian"]).filter(s => s.L > SPAN + 4 && Math.hypot((s.ax + s.bx) / 2 - host.c[0], (s.az + s.bz) / 2 - host.c[1]) < 80)
    .sort((a, b) => Math.hypot((a.ax + a.bx) / 2 - host.c[0], (a.az + a.bz) / 2 - host.c[1]) - Math.hypot((b.ax + b.bx) / 2 - host.c[0], (b.az + b.bz) / 2 - host.c[1]));
  for (const s of segs) {
    for (const side of [1, -1]) {
      const nx = -s.uz * side, nz = s.ux * side;
      for (let t0 = 2; t0 + SPAN < s.L - 2 && !site; t0 += 2) {
        let ok = true;
        for (let i = 0; i < N && ok; i++) for (const [du, dv] of [[0, 0], [-1.2, -1], [1.2, -1], [-1.2, 1], [1.2, 1]]) {
          const x = s.ax + s.ux * (t0 + i * GAP + du) + nx * (OFF + dv), z = s.az + s.uz * (t0 + i * GAP + du) + nz * (OFF + dv);
          const rd = K.roadAt(x, z);
          if (!P.free(K, x, z) || rd && !/footway|pedestrian|path/.test(rd.type) || P.crowded(K, x, z, .9) || nearTree(x, z)) { ok = false; break; }
        }
        if (ok) site = { s, nx, nz, t0 };
      }
      if (site) break;
    }
    if (site) break;
  }
  if (!site) return;
  const { s, nx, nz, t0 } = site, yaw = Math.atan2(-nx, -nz); // 천막 앞(+z)이 길 쪽
  const tents = CLUBS.slice(0, N).map((c, i) => {
    const x = s.ax + s.ux * (t0 + i * GAP) + nx * OFF, z = s.az + s.uz * (t0 + i * GAP) + nz * OFF;
    return { x, y: K.hAt(x, z), z, yaw, c, i };
  });
  // 천막 메시(정점색)와 현수막(텍스처 아틀라스 2x4)
  const pos = [], nor = [], colr = [], m4 = new T.Matrix4(), q = new T.Quaternion(), up = new T.Vector3(0, 1, 0), v = new T.Vector3(), one = new T.Vector3(1, 1, 1);
  const tentGeo = c => P.build(add => {
    for (const [x, z] of [[-1.3, -1.1], [1.3, -1.1], [-1.3, 1.1], [1.3, 1.1]]) P.box(add, .05, 2.2, .05, x, 1.1, z, "#c9cdd0");
    const roof = new T.ConeGeometry(1.95, .8, 4); roof.rotateY(Math.PI / 4); roof.scale(1, 1, .85); add(roof.translate(0, 2.6, 0), "#f6f6f2");
    P.box(add, 2.7, .25, .02, 0, 2.08, 1.12, c[2]);
    P.box(add, 2.2, .7, .7, 0, .38, .55, "#e8e4d6");
    P.box(add, 2.25, .04, .75, 0, .75, .55, c[2]);
  });
  const all = [];
  for (const t of tents) {
    const g = tentGeo(t.c);
    m4.compose(v.set(t.x, t.y, t.z), q.setFromAxisAngle(up, t.yaw), one); g.applyMatrix4(m4); all.push(g);
  }
  for (const g of all) { pos.push(...g.attributes.position.array); nor.push(...g.attributes.normal.array); colr.push(...g.attributes.color.array); g.dispose(); }
  const tg = new T.BufferGeometry();
  tg.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); tg.setAttribute("normal", new T.Float32BufferAttribute(nor, 3)); tg.setAttribute("color", new T.Float32BufferAttribute(colr, 3));
  tg.computeBoundingSphere();
  const tentMesh = new T.Mesh(tg, P.material(T)); tentMesh.name = "campus-club-fair-tents"; tentMesh.castShadow = K.tier !== "low"; tentMesh.receiveShadow = true; tentMesh.visible = false; K.scene.add(tentMesh);
  const cv = document.createElement("canvas"); cv.width = 1024; cv.height = 256;
  const g2 = cv.getContext("2d");
  tents.forEach((t, i) => {
    const cx = (i % 4) * 256, cy = Math.floor(i / 4) * 128;
    g2.fillStyle = t.c[2]; g2.fillRect(cx, cy, 256, 128);
    g2.fillStyle = "#ffffff"; g2.textAlign = "center"; g2.textBaseline = "middle"; g2.font = "bold 32px sans-serif";
    g2.fillText(L(t.c[0], t.c[1]), cx + 128, cy + 52, 236);
    g2.font = "20px sans-serif"; g2.fillText(L("신입 회원 모집", "Now recruiting"), cx + 128, cy + 96);
  });
  const tex = new T.CanvasTexture(cv); if ("colorSpace" in tex) tex.colorSpace = T.SRGBColorSpace;
  const bp = [], bu = [], bi = [];
  tents.forEach((t, i) => {
    const u0 = (i % 4) / 4, v1 = 1 - Math.floor(i / 4) / 2, v0 = v1 - .5, c = Math.cos(t.yaw), sn = Math.sin(t.yaw);
    const corners = [[-1.2, 1.55], [1.2, 1.55], [-1.2, 2.0], [1.2, 2.0]], base = bp.length / 3;
    for (const [lx, ly] of corners) { const lz = 1.14; bp.push(t.x + lx * c + lz * sn, t.y + ly, t.z - lx * sn + lz * c); }
    bu.push(u0, v0, u0 + .25, v0, u0, v1, u0 + .25, v1);
    bi.push(base, base + 1, base + 2, base + 2, base + 1, base + 3);
  });
  const bg = new T.BufferGeometry(); bg.setAttribute("position", new T.Float32BufferAttribute(bp, 3)); bg.setAttribute("uv", new T.Float32BufferAttribute(bu, 2)); bg.setIndex(bi); bg.computeVertexNormals();
  const banner = new T.Mesh(bg, new T.MeshLambertMaterial({ map: tex, side: T.DoubleSide })); banner.name = "campus-club-fair-banners"; banner.visible = false; K.scene.add(banner);
  const open = () => {
    if (force) return true;
    const c = K.clock && K.clock.calendar, h = K.clock ? K.clock.hour : 12;
    return !!c && c.month === 3 && c.date >= 3 && c.date <= 13 && c.weekday >= 1 && c.weekday <= 5 && h >= 10 && h < 17;
  };
  let wait = 0, on = null;
  K.onFrame(dt => {
    wait -= dt || .016; if (wait > 0) return; wait = 1;
    const p = K.player && K.player.pos, o = open() && (!p || (p.x - tents[3].x) ** 2 + (p.z - tents[3].z) ** 2 < 220 * 220);
    if (o === on) return; on = o; tentMesh.visible = banner.visible = o;
  });
  const KEY = "kaist.clubFair.v1", today = () => new Date().toISOString().slice(0, 10);
  let xpDay = ""; try { xpDay = localStorage.getItem(KEY) || ""; } catch (e) {}
  const near = () => {
    const p = K.player && K.player.pos;
    if (!on || !p || document.querySelector("dialog[open]") || (K.vehicles && K.vehicles.active)) return null;
    return tents.find(t => { const fx = t.x + Math.sin(t.yaw) * 1.8, fz = t.z + Math.cos(t.yaw) * 1.8; return (fx - p.x) ** 2 + (fz - p.z) ** 2 < 2.6; }) || null;
  };
  K.interactors = K.interactors || [];
  K.interactors.push({
    prompt() { const t = near(); return t ? L(t.c[0] + " 천막 둘러보기", "Visit the " + t.c[1] + " booth") : null; },
    interact() {
      const t = near(); if (!t) return false;
      let msg = "🎪 " + L(t.c[0] + ": " + t.c[3], t.c[1] + ": " + t.c[4]);
      if (xpDay !== today()) { xpDay = today(); try { localStorage.setItem(KEY, xpDay); } catch (e) {} if (K.rpg) { K.rpg.addXP(3, L("동아리 박람회", "Club fair")); msg += "  +3 XP"; } }
      K.toast(msg); K.emit && K.emit("propAction", { kind: "clubFair", i: t.i });
      return true;
    }
  });
  K.clubFair = { tents, get on() { return !!on; } };
});
