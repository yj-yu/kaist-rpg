/* campus-notice-boards.js: 학생회관, 학생식당, 도서관 같은 건물 출입구 옆 야외 게시판.
   출입구는 campus-entrance-planters.js의 K.entrancePlanters.doorList(건물 밖 법선 nx, nz)에서 고르고, 문 옆 2.5m 바깥 빈 땅에 벽과 나란히 세운다.
   게시판 판 한 장에 지어낸 포스터들을 캔버스(1024x512)로 그린다(한국어, ?lang=en이면 영어). 실제 동아리, 행사, 사람 이름은 쓰지 않는다.
   E로 포스터 하나를 골라 읽는다. 하루 첫 번째로 읽으면 +3 XP.
   그리기 호출: 틀 1(KaistProps.near), 포스터 면 1(같은 자리 InstancedMesh). 기둥은 보행 충돌. */
window.KRPG.onBuilt(K => {
  "use strict";
  const T = window.THREE, P = window.KaistProps, L = (ko, en) => window.I18N ? window.I18N.L(ko, en) : ko;
  if (!P || !K.entrancePlanters) return;
  const WANT = ["W2", "N12", "N11", "E9", "N13", "E5", "W8", "N1", "E3", "W4"];
  const sites = [], used = new Set();
  for (const d of K.entrancePlanters.doorList) {
    const code = d.b && d.b.d;
    if (!code || !WANT.includes(code) || used.has(code)) continue;
    const tx = -d.nz, tz = d.nx;
    for (const side of [1, -1]) {
      const off = (d.half || 1) + 2.2, x = d.x + d.nx * 2.2 + tx * off * side, z = d.z + d.nz * 2.2 + tz * off * side;
      const ok = [[0, 0], [.9, 0], [-.9, 0]].every(([u]) => { const px = x + tx * u, pz = z + tz * u; return P.free(K, px, pz) && !K.roadAt(px, pz) && !P.crowded(K, px, pz, 1); });
      if (!ok) continue;
      sites.push({ x, y: P.ground(K, x, z), z, yaw: Math.atan2(d.nx, d.nz), code, name: d.b.n, en: d.b.en });
      used.add(code);
      break;
    }
  }
  if (!sites.length) return;
  const POSTERS = [
    ["동아리 신입 모집", "Club members wanted", "#e85d4a", "경험 없어도 됨. 열정은 조금 필요함", "No experience needed. A little passion is"],
    ["전공책 팝니다", "Used textbooks for sale", "#3d7cc9", "필기 많음. 시험 범위는 안 맞을 수도", "Lots of notes. May not match this exam"],
    ["스터디원 구함", "Study group forming", "#4caf6a", "매주 화요일, 커피는 각자", "Tuesdays, bring your own coffee"],
    ["잃어버린 우산 찾아요", "Lost umbrella", "#f2b134", "검은 장우산. 세상에 백만 개쯤 있음", "Long black umbrella. About a million exist"],
    ["밤샘 금지 캠페인", "No all-nighters week", "#7a5bc4", "잠도 실력입니다", "Sleep is a skill too"],
    ["거위 주의", "Beware of geese", "#e8e4d6", "길을 막아도 화내지 마세요", "Do not argue if they block the path"],
    ["교내 마라톤 참가자 모집", "Campus fun run", "#2fa3a0", "완주 선물: 시원한 물", "Finisher prize: cold water"],
    ["자전거 주인 찾습니다", "Whose bike is this?", "#c9524a", "거치대에서 석 달째 기다리는 중", "Waiting at the rack for three months"]
  ];
  // 캔버스: 코르크 바탕에 포스터 여덟 장(4x2)
  const cv = document.createElement("canvas"); cv.width = 1024; cv.height = 512;
  const g = cv.getContext("2d");
  g.fillStyle = "#b58a5a"; g.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${90 + (i * 37) % 60},${60 + (i * 13) % 40},30,.25)`; g.fillRect((i * 97) % 1024, (i * 61) % 512, 3, 3); }
  const wrap = (text, x, y, w, lh) => { let line = ""; for (const ch of text) { if (g.measureText(line + ch).width > w) { g.fillText(line, x, y); y += lh; line = ch; } else line += ch; } if (line) g.fillText(line, x, y); };
  POSTERS.forEach((p, i) => {
    const col = i % 4, row = Math.floor(i / 4), x = 24 + col * 250 + (i * 7) % 12, y = 20 + row * 246 + (i * 11) % 14, w = 216, h = 210;
    g.save(); g.translate(x + w / 2, y + h / 2); g.rotate(((i * 37) % 9 - 4) * .012); g.translate(-w / 2, -h / 2);
    g.fillStyle = "rgba(0,0,0,.18)"; g.fillRect(4, 5, w, h);
    g.fillStyle = "#fbfaf4"; g.fillRect(0, 0, w, h);
    g.fillStyle = p[2]; g.fillRect(0, 0, w, 62);
    g.fillStyle = p[2] === "#e8e4d6" ? "#2b2b2b" : "#ffffff"; g.font = "bold 26px sans-serif"; g.textBaseline = "top";
    wrap(L(p[0], p[1]), 10, 8, w - 20, 28);
    g.fillStyle = "#333"; g.font = "20px sans-serif"; wrap(L(p[3], p[4]), 10, 78, w - 20, 26);
    for (let k = 0; k < 5; k++) { g.fillStyle = "#ddd"; g.fillRect(12 + k * 40, h - 34, 2, 30); }
    g.fillStyle = "#d33"; g.beginPath(); g.arc(w / 2, 6, 6, 0, 7); g.fill();
    g.restore();
  });
  const tex = new T.CanvasTexture(cv); if ("colorSpace" in tex) tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4;
  const W = 2.2, H = 1.1, Y = 1.55;
  const frame = P.build(add => {
    for (const sx of [-W / 2 - .05, W / 2 + .05]) P.box(add, .08, 2.25, .08, sx, 1.12, -.03, "#4a4f54");
    P.box(add, W + .2, .06, .1, 0, Y + H / 2 + .05, -.02, "#4a4f54");
    P.box(add, W + .2, .05, .08, 0, Y - H / 2 - .04, -.02, "#4a4f54");
    P.box(add, W, H, .04, 0, Y, -.04, "#7a5a3a");
    const roof = new T.BoxGeometry(W + .5, .05, .45); roof.rotateX(-.25); add(roof.translate(0, Y + H / 2 + .25, .08), "#2f5d8a");
  });
  const face = new T.PlaneGeometry(W, H).translate(0, Y, -.015);
  P.near(K, frame, sites, { name: "campus-notice-boards", range: 150, lowRange: 90 });
  P.near(K, face, sites, { name: "campus-notice-posters", range: 90, lowRange: 60, material: new T.MeshLambertMaterial({ map: tex }), shadow: false });
  if (P.solid) P.solid(K, sites.map(s => ({ x: s.x, z: s.z, yaw: s.yaw, hw: W / 2 + .1, hd: .12 })));
  // E로 읽기
  const KEY = "kaist.noticeBoards.v1";
  const today = () => new Date().toISOString().slice(0, 10);
  let readDay = ""; try { readDay = localStorage.getItem(KEY) || ""; } catch (e) {}
  const near = () => {
    const p = K.player && K.player.pos;
    if (!p || document.querySelector("dialog[open]") || (K.vehicles && K.vehicles.active)) return null;
    return sites.find(s => (s.x - p.x) ** 2 + (s.z - p.z) ** 2 < 4.4) || null;
  };
  K.interactors = K.interactors || [];
  K.interactors.push({
    prompt() { return near() ? L("게시판 포스터 읽기", "Read the notice board") : null; },
    interact() {
      const s = near(); if (!s) return false;
      const p = POSTERS[Math.floor(Math.random() * POSTERS.length)];
      let msg = `📌 ${L(p[0], p[1])}: ${L(p[3], p[4])}`;
      if (readDay !== today()) { readDay = today(); try { localStorage.setItem(KEY, readDay); } catch (e) {} if (K.rpg) { K.rpg.addXP(3, L("게시판 읽기", "Notice board")); msg += "  +3 XP"; } }
      K.toast(msg); K.emit && K.emit("propAction", { kind: "notice", code: s.code });
      return true;
    }
  });
  K.noticeBoards = { sites };
});
