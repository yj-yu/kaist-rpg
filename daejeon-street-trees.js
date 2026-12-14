/* 대전 시내 가로수와 단지, 공원, 숲 나무.
   - 가로수: 보도가 2.5 m 넘는 길(KaistDaejeonStreet.profile().tree) 양쪽, 연석에서 1 m 안쪽에 8 m 간격
     (양버즘나무 10 m). 교차로 입구, 횡단보도, 버스 정류장, 건물, 다른 차로 위는 비운다. 보호판(덮개)을 깐다.
   - 수종: 이름 붙은 간선 도로는 content/daejeon/green의 rs 선(tools/build_daejeon_green.py의 조사 근거)을 따르고,
     나머지 도로는 길마다 하나를 고른다(은행, 양버즘, 이팝, 벚, 느티). Overture 나무 점(street 층 t)은 그 자리에 그대로 심는다.
   - 아파트 단지, 공원, 학교 둘레, 숲(지도 면과 ESA 나무 덮개 칸)에는 잔디 자리(daejeon-ground-layer.js의 lawn)에 흩어 심는다.
   - 철: 게임 달(K.clock.month). 4월 벚꽃, 5월 이팝꽃, 10~11월 은행 노랑, 느티 갈색, 벚, 단풍 빨강,
     12~3월 갈잎나무는 줄기와 가지 막대만 남은 모양으로 바꾸고(같은 InstancedMesh), 먼 나무의 잔가지 덩어리는
     화면에 고정된 규칙 점무늬로 반쯤 비친다. 소나무, 관목, 생울타리는 늘 푸르다.
   - 그리기: 타일별 메시 없이 모든 타일의 나무를 종마다 InstancedMesh 하나(가까운 상세형)와
     하나(먼 간략형)로 모은다. 플레이어가 20 m 움직이거나 타일이 바뀌면 다시 채운다. 그리기 호출은 종 수의 두 배 남짓. */
(function () {
  "use strict";
  const S = window.KaistDaejeonStreet;
  if (!S) return;
  if (new URLSearchParams(location.search).get("green") === "off") return; // 성능 비교용
  const STREET_ROOT = new URL("content/daejeon/street/", document.currentScript.src);
  let streetIndexJob = null;
  const streetIndex = () => streetIndexJob ||= fetch(STREET_ROOT + "index.json").then(r => r.ok ? r.json() : null).catch(() => null);

  // 종: 0 활엽(일반), 1 은행, 2 소나무, 3 벚, 4 느티, 5 메타세쿼이아, 6 양버즘(플라타너스), 7 이팝, 8 단풍, 9 관목,
  // 10 보도 띠 생울타리(회양목, 사철나무를 네모나게 깎은 1.6 m 토막)
  const HEIGHT = [9, 11, 8, 8, 11, 17, 13, 8, 7, 1.2, .75];
  const EVERGREEN = [false, false, true, false, false, false, false, false, false, true, true];
  const LOW = sp => sp === 9 || sp === 10;
  const NSP = HEIGHT.length;
  // 아주 먼 나무(한 덩어리 타원체)의 수관 중심 높이, 가로 반지름, 세로 반지름(기준 키일 때, m).
  const ENV = [[5.6, 2.6, 2.4], [8, 1.5, 3.4], [6.4, 2, 1.4], [5.8, 3, 1.7], [7.6, 4, 2.6], [10.9, 1.7, 6.5],
    [8.6, 4, 3.8], [6.1, 2.3, 2], [4.2, 2.6, 1.9], [.55, 1, .6], [.38, .8, .38]];
  const GREEN = ["#5f7a3d", "#6b8a3a", "#3e5631", "#5a7639", "#5e7b3b", "#5b7a3c", "#62803e", "#5f7d45", "#5d7a3a", "#4b6634", "#466431"];
  // 거리뷰 도로 관찰 255곳: 큰길은 은행, 느티가 대부분, 국지도로에 메타세쿼이아가 많다.
  const STREET_MIX = [[1, .4], [4, .25], [5, .1], [7, .1], [6, .1], [3, .05]];
  const MIXES = {
    apartments: [[4, .24], [3, .2], [2, .2], [7, .1], [8, .14], [5, .05], [0, .07]],
    park: [[4, .22], [3, .18], [2, .2], [0, .2], [8, .12], [6, .08]],
    school: [[3, .3], [2, .25], [4, .2], [1, .15], [6, .1]],
    campus: [[4, .25], [2, .25], [3, .2], [0, .2], [8, .1]],
    residential: [[0, .35], [8, .2], [3, .2], [2, .25]],
    grass: [[3, .35], [4, .35], [0, .3]],
    cemetery: [[2, 1]],
    garden: [[9, .7], [2, .3]],
    wood: [[2, .38], [0, .37], [4, .1], [8, .15]],
    scrub: [[9, .75], [0, .25]],
  };
  const SCATTER = { apartments: 6.5, park: 7, school: 7, campus: 8, residential: 13, grass: 15, cemetery: 26, garden: 5,
    wood: 6, scrub: 8 };
  // 트인 면: [둘레 띠 너비 m, 이 값보다 큰 잡음 자리만 안쪽에 나무 무리]. 시청 잔디, 보라매공원처럼 가운데가 트인 곳.
  const OPEN = { park: [8, .56], grass: [6, .68], school: [7, .8], campus: [7, .52], apartments: [10, .3] };
  const grove = (x, z) => window.KaistDaejeonGround?.vn ? window.KaistDaejeonGround.vn(x / 46 + 17.3, z / 46 - 4.1) : 1;
  // 다각형 둘레까지 거리(lim보다 멀면 lim).
  function edgeDist(r, x, z, lim) {
    let best = lim * lim;
    for (let i = 0, n = r.length; i < n; i += 2) {
      const ax = r[i], az = r[i + 1], bx = r[(i + 2) % n], bz = r[(i + 3) % n], dx = bx - ax, dz = bz - az;
      const L = dx * dx + dz * dz, t = L ? Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / L)) : 0;
      const ex = ax + dx * t - x, ez = az + dz * t - z, d = ex * ex + ez * ez;
      if (d < best) best = d;
    }
    return Math.sqrt(best);
  }
  const pick = (mix, r) => { for (const [sp, w] of mix) { if (r < w) return sp; r -= w; } return mix[0][0]; };

  // 철 색. bare: 잎 진 정도(0~1).
  function season(sp, m, r) {
    if (sp === 10) return { c: m >= 12 || m <= 2 ? "#4c5a36" : GREEN[10], bare: 0 };
    if (sp === 9) return { c: m >= 11 || m <= 3 ? "#56643e" : m === 5 && r < .5 ? "#d9a0b8" : GREEN[9], bare: 0 };
    if (sp === 2) return { c: m >= 11 || m <= 3 ? "#435833" : GREEN[2], bare: 0 };
    if (m === 12 || m <= 2) return { c: sp === 5 ? "#7d5c46" : "#6f645a", bare: 1 };
    if (m === 3) return { c: sp === 5 ? "#7d6046" : "#72695a", bare: .9 };
    if (m === 4) return sp === 3 ? { c: r < .5 ? "#f2d8e2" : "#f8eaf0", bare: 0 } : { c: "#8fae58", bare: sp === 1 || sp === 6 ? .35 : 0 };
    if (m === 5) return sp === 7 ? { c: r < .6 ? "#eef0e6" : "#e3e8d8", bare: 0 } : { c: "#76a04a", bare: 0 };
    // 가을 색은 거리뷰 낮 사진의 실제 색(그늘과 햇빛 평균)에 맞춰 채도를 낮췄다. 같은 길에서도 물드는 때가 달라
    // 갈잎나무 몇 그루(r 높은 쪽)는 아직 누런 녹색이다.
    if (m === 10) return { c: ({ 1: r < .5 ? "#a3a24a" : "#8c9444", 4: "#8a8048", 3: "#946a46", 8: r < .5 ? "#a0583a" : "#7f7a44", 5: "#837a46",
      6: "#868447" })[sp] || (r < .4 ? "#878245" : GREEN[sp]), bare: 0 };
    // 11월 거리뷰(둔산, 문정로, 엑스포로, 시청): 은행 노랑, 느티 주황 갈색, 벚 붉은 갈색, 단풍 붉은색, 양버즘 누런 갈색.
    if (m === 11) {
      if (sp !== 1 && r >= .75) return { c: r >= .875 ? "#7a8048" : "#958544", bare: 0 };
      return { c: ({ 1: r < .5 ? "#dcb540" : r < .875 ? "#cfa942" : "#a99a46", 4: r < .5 ? "#a8743f" : "#b28647", 3: r < .5 ? "#a8583a" : "#b06c3f",
        8: r < .5 ? "#bb4630" : "#c26637", 5: "#b07038", 6: "#a38f4b", 7: "#a39752" })[sp] || ["#b0894a", "#a5623c", "#998f4a"][Math.floor(r * 3)],
        bare: sp === 6 || sp === 4 || sp === 3 ? .25 : 0 };
    }
    if (m === 9) return { c: sp === 1 ? "#7f913c" : GREEN[sp], bare: 0 };
    return { c: GREEN[sp], bare: 0 };
  }

  // ----- 모양 -----
  // low: 휴대폰 단계. 가까운 수관의 잎 뭉치 수를 줄인다(삼각형 수 예산).
  function shapes(T, low) {
    function builder() {
      const pos = [], nor = [], col = [], leaf = [], idx = [];
      const v = new T.Vector3(), n = new T.Vector3(), q = new T.Quaternion(), up = new T.Vector3(0, 1, 0);
      function push(geo, xf, color, isLeaf, shadeFn) {
        const base = pos.length / 3, p = geo.attributes.position, nn = geo.attributes.normal, c = new T.Color(color);
        for (let i = 0; i < p.count; i++) {
          v.fromBufferAttribute(p, i); n.fromBufferAttribute(nn, i);
          const s = xf(v, n);
          pos.push(v.x, v.y, v.z); nor.push(n.x, n.y, n.z);
          const k = shadeFn ? shadeFn(v, s) : 1;
          col.push(c.r * k, c.g * k, c.b * k); leaf.push(isLeaf ? 1 : 0);
        }
        const ix = geo.index.array;
        for (let i = 0; i < ix.length; i++) idx.push(base + ix[i]);
        geo.dispose();
      }
      return {
        // 줄기와 가지(a에서 b까지).
        limb(a, b, r0, r1, color = "#5e5146", segs = 6) {
          const A = new T.Vector3(...a), B = new T.Vector3(...b), d = B.clone().sub(A), L = d.length();
          const geo = new T.CylinderGeometry(r1, r0, L, segs, 1, true);
          q.setFromUnitVectors(up, d.normalize());
          const mid = A.clone().lerp(B, .5);
          push(geo, (p, nn) => { p.applyQuaternion(q).add(mid); nn.applyQuaternion(q); }, color, false);
        },
        // 잎 덩어리: 울퉁불퉁한 타원체. 위가 밝고 아래와 안쪽이 어둡다.
        // 잔가지: 잎이 진 철에 보이는 가는 가지. 잎 덩어리 아래쪽에서 겉으로 뻗는다.
        twigs(cx, cy, cz, rx, ry, rz, n) {
          for (let i = 0; i < n; i++) {
            const a = i / n * Math.PI * 2 + cx * 1.3 + cz, up = .25 + .5 * ((i * .618 + cy) % 1);
            const from = [cx * .55, cy - ry * .55, cz * .55];
            const to = [cx + Math.cos(a) * rx * .95 * (1 - up * .4), cy + ry * (up * 1.3 - .3), cz + Math.sin(a) * rz * .95 * (1 - up * .4)];
            this.limb(from, to, .055, .012, "#5a4e45", 3);
          }
        },
        // env: 수관 전체 [중심 x, y, z, 가로, 세로 반지름]. 주면 법선을 수관 겉면 쪽으로 기울이고 밝기도 수관 높이로 매겨
        // 잎 뭉치 하나하나가 공처럼 따로 빛나지 않고 한 덩어리 수관으로 보이게 한다.
        lobe(cx, cy, cz, rx, ry, rz, w = 8, h = 6, top = 0, env = null) {
          if (w >= 8 && !this.noTwigs) this.twigs(cx, cy, cz, rx, ry, rz, 4);
          const geo = new T.SphereGeometry(1, w, h);
          const seed = cx * 3.1 + cz * 1.7 + cy;
          const e = new T.Vector3();
          push(geo, (p, nn) => {
            // 두 겹 물결: 큰 혹(잎 뭉치)과 잔 들쭉날쭉(가장자리가 매끈한 공처럼 보이지 않게).
            const ripple = Math.sin(p.x * 9 + p.y * 5 + seed) * Math.cos(p.z * 8 - p.y * 6 + seed * 2);
            const fine = Math.sin(p.x * 23 + p.z * 17 + seed * 3) * Math.sin(p.y * 19 - p.x * 11 + seed);
            const k = 1 + .13 * ripple + .07 * fine;
            let y = p.y;
            p.set(p.x * rx * k + cx, p.y * ry * k + cy, p.z * rz * k + cz);
            nn.set(nn.x / rx, nn.y / ry, nn.z / rz).normalize();
            if (env) {
              e.set((p.x - env[0]) / env[3], (p.y - env[1]) / env[4], (p.z - env[2]) / env[3]);
              const out = Math.min(1, e.length());
              nn.lerp(e.normalize(), .62).normalize();
              // 수관 속(중심 가까이)은 그늘이 진다.
              y = Math.max(-1, Math.min(1, (p.y - env[1]) / env[4])) - (1 - out) * .9;
            }
            return { y, ripple };
          }, "#ffffff", true, (p, s) => .7 + .24 * (s.y * .5 + .5) + .08 * s.ripple + top);
        },
        // 잎 뭉치 여러 개로 된 수관: 가운데 덩어리 하나 + 겉껍데기 둘레에 크기와 납작함이 제각각인 뭉치 n개.
        // 겉 윤곽이 들쭉날쭉하고 뭉치 사이로 하늘이 조금 비친다(롤리팝 공 모양을 피한다).
        crown(cy, rx, ry, rz, n, far, seed) {
          let q = seed >>> 0 || 1;
          const rr = () => (q = (Math.imul(q, 1664525) + 1013904223) >>> 0) / 4294967296;
          const env = [0, cy, 0, (rx + rz) / 2, ry], W = far ? 5 : 7, H = far ? 3 : 5;
          this.lobe(0, cy - ry * .12, 0, rx * .7, ry * .62, rz * .7, far ? 5 : 8, far ? 3 : 6, -.06, env);
          const m = far ? Math.max(3, Math.round(n * .4)) : low ? Math.round(n * .55) : n, size = far ? .58 : low ? .5 : .42;
          for (let i = 0; i < m; i++) {
            const t = (i + .5) / m, u = .95 - 1.55 * t, rad = Math.sqrt(Math.max(0, 1 - u * u)), a = i * 2.39996 + rr() * .7;
            const d = .55 + .3 * rr(), s = Math.min(rx, rz) * (size + .16 * rr()) * (1.05 - .25 * Math.max(0, -u));
            this.lobe(Math.cos(a) * rad * rx * d, cy + u * ry * d * .8 + (rr() - .5) * .3, Math.sin(a) * rad * rz * d,
              s * (.9 + .25 * rr()), s * (.62 + .25 * rr()), s * (.9 + .25 * rr()), W, H, u * .05, env);
          }
        },
        custom(geo, xf) {
          push(geo, xf, "#ffffff", true, (p, s) => .74 + .22 * (s.y * .5 + .5) + .1 * s.ripple);
        },
        // 원뿔 수관(메타세쿼이아): 층마다 들쭉날쭉한 반지름.
        cone(y0, y1, r, segs = 8, rows = 8) {
          const geo = new T.CylinderGeometry(0, 1, 1, segs, rows, false);
          push(geo, (p, nn) => {
            const t = p.y + .5, layer = .82 + .18 * Math.abs(Math.sin(t * rows * 1.6));
            const rr = r * layer * (1 + .08 * Math.sin(Math.atan2(p.z, p.x) * 3 + t * 9));
            p.set(p.x * rr, y0 + t * (y1 - y0), p.z * rr);
            nn.set(nn.x, .35, nn.z).normalize();
            return { y: t * 2 - 1, ripple: layer - .9 };
          }, "#ffffff", true, (p, s) => .74 + .22 * (s.y * .5 + .5) + .3 * s.ripple);
        },
        geometry() {
          const g = new T.BufferGeometry();
          g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
          g.setAttribute("normal", new T.Float32BufferAttribute(nor, 3));
          g.setAttribute("color", new T.Float32BufferAttribute(col, 3));
          g.setAttribute("leaf", new T.Float32BufferAttribute(leaf, 1));
          g.setIndex(idx);
          g.computeBoundingSphere();
          g.userData.shared = true;
          return g;
        },
      };
    }
    // far: 먼 거리용 간략형(잎 덩어리 1~2개, 줄기 하나).
    function make(sp, far) {
      const b = builder(), W = far ? 5 : 8, H = far ? 3 : 6, bark = "#5e5146";
      b.noTwigs = sp === 2 || sp === 9 || sp === 5;
      const branches = (y0, list, r) => { if (!far) for (const e of list) b.limb([0, y0, 0], e, r, r * .45); };
      switch (sp) {
        case 1: // 은행: 곧은 줄기, 좁은 원뿔꼴 수관. 가로수는 가지치기로 4 m 아래가 비어 있다(거리뷰 조사).
          b.limb([0, 0, 0], [0, far ? 7 : 10.4, 0], .2, .07, "#615548");
          branches(4.4, [[1, 6.2, .3], [-.9, 7, -.4], [.3, 7.9, .9], [-.8, 8.6, .7]], .07);
          // 가로수 은행: 좁고 긴 달걀꼴. 원줄기 둘레에 작은 잎 뭉치를 나선으로 엇갈려 붙여 성글게 한다
          // (큰 공을 쌓은 눈사람 모양을 피한다).
          {
            // 작은 잎 뭉치를 좁은 달걀꼴 부피 안에 흩어 붙인다(가운데가 가장 넓다).
            let q = 41;
            const rr = () => (q = (Math.imul(q, 1664525) + 1013904223) >>> 0) / 4294967296;
            const n = far ? 6 : 26;
            for (let i = 0; i < n; i++) {
              const t = (i + .5) / n, y = 4.9 + t * 5.8, wid = 1.75 * Math.sin(Math.PI * (.15 + .8 * t)) + .25;
              const a = i * 2.4 + rr() * .8, d = wid * (.3 + .55 * rr());
              const r = (far ? 1.25 : .7) * (1.15 - .45 * t) * (.8 + .4 * rr());
              // 크기와 납작함이 제각각인 뭉치(쌓은 공이나 접시처럼 고르게 보이지 않게).
              b.lobe(Math.cos(a) * d, y + (rr() - .5) * .5, Math.sin(a) * d, r, r * (far ? 1.1 : .7 + .25 * rr()), r * (.85 + .2 * rr()),
                far ? 5 : 7, far ? 3 : 5, (t - .5) * .12 + (rr() - .5) * .12, [0, 7.8, 0, 1.6, 3.1]);
            }
          }
          break;
        case 2: // 소나무: 붉은 줄기, 납작한 잎 층
          b.limb([0, 0, 0], [.35, 3.6, 0], .2, .16, "#6a4a3a");
          b.limb([.35, 3.6, 0], [.1, 6.6, .2], .16, .08, "#7a5040");
          if (!far) { b.limb([.3, 4.4, 0], [1.3, 5.7, -.4], .07, .04, "#7a5040"); b.limb([.2, 5.2, .1], [-1, 6, .6], .07, .04, "#7a5040"); }
          b.lobe(.3, 7, .1, 2, .85, 1.8, W, H);
          b.lobe(-.9, 5.9, .5, 1.5, .7, 1.4, W, H);
          if (!far) { b.lobe(1.2, 5.2, -.5, 1.3, .6, 1.2, W, H); b.lobe(0, 7.8, .2, 1.1, .55, 1, W, H, .05); }
          break;
        case 3: // 벚: 짙은 줄기, 낮고 넓게 퍼진 수관
          b.limb([0, 0, 0], [0, 2.8, 0], .2, .17, "#4b3e37");
          branches(2.7, [[1.8, 4.9, .6], [-1.7, 5, -.4], [.2, 5.3, -1.8], [-.4, 5.4, 1.6]], .09);
          b.crown(5.5, 3.3, 1.9, 3.1, 12, far, 303);
          break;
        case 4: // 느티: 꽃병꼴 가지, 넓은 우산 수관
          b.limb([0, 0, 0], [0, 2.5, 0], .3, .24, "#62574b");
          branches(2.4, [[1.9, 6.4, .5], [-1.8, 6.5, -.6], [.4, 6.6, -1.9], [-.5, 6.8, 1.8]], .13);
          b.crown(7.4, 4.4, 2.6, 4.2, 15, far, 404);
          break;
        case 5: // 메타세쿼이아: 곧고 긴 원뿔
          b.limb([0, 0, 0], [0, 16.2, 0], .34, .05, "#6e4c3a");
          b.cone(4.4, 17.4, 2.1, far ? 6 : 9, far ? 3 : 9);
          break;
        case 6: // 양버즘: 밝은 얼룩 줄기, 크고 둥근 수관
          b.limb([0, 0, 0], [0, 3.6, 0], .27, .22, "#8b8476");
          branches(3.4, [[2.2, 7, .5], [-2.1, 7.2, -.5], [.3, 7.4, -2.2], [0, 8.6, 1.4]], .15);
          b.crown(8.8, 4.2, 3.4, 4, 15, far, 606);
          break;
        case 7: // 이팝: 둥근 수관
          b.limb([0, 0, 0], [0, 3.6, 0], .16, .12, "#5c5249");
          branches(3.5, [[1.1, 5.5, .4], [-1, 5.7, -.4], [.1, 5.9, 1]], .07);
          b.crown(6, 2.6, 2.1, 2.5, 10, far, 707);
          break;
        case 8: // 단풍: 작은 키, 넓은 수관
          b.limb([0, 0, 0], [0, 1.8, 0], .14, .11, "#55493f");
          branches(1.7, [[1.2, 3.6, .3], [-1.1, 3.7, -.5]], .07);
          b.crown(4.1, 2.9, 1.8, 2.8, 10, far, 808);
          break;
        case 10: { // 네모나게 깎은 생울타리 토막: 윗면이 살짝 둥글고 옆면이 울퉁불퉁하다.
          const geo = new T.BoxGeometry(1.62, .75, .85, far ? 2 : 6, far ? 1 : 3, far ? 1 : 3);
          b.noTwigs = true;
          b.custom(geo, (p, nn) => {
            const y = p.y + .375, k = .03 * Math.sin(p.x * 13 + p.z * 7) * Math.sin(p.y * 11 + p.x * 5);
            const round = p.y > .2 ? (Math.abs(p.z) - .3) * .25 : 0;
            p.set(p.x, y - Math.max(0, round), p.z * (1 + k * 3));
            return { y: p.y / .375 - 1, ripple: k * 8 };
          });
          break;
        }
        case 9: // 관목(회양목, 철쭉)
          b.lobe(0, .6, 0, 1, .62, .9, far ? 5 : 7, far ? 3 : 5);
          if (!far) b.lobe(-.55, .45, .15, .7, .45, .7, 6, 4);
          break;
        default: // 일반 활엽
          b.limb([0, 0, 0], [0, 3.2, 0], .17, .12, bark);
          branches(3, [[1.3, 5.2, .4], [-1.3, 5.4, -.3], [.2, 5.6, 1.3]], .08);
          b.crown(5.7, 2.9, 2.3, 2.8, 11, far, 101);
      }
      return b.geometry();
    }
    function blob() { const b = builder(); b.noTwigs = true; b.lobe(0, 0, 0, 1, 1, 1, 5, 3); return b.geometry(); }

    // 잎 진 갈잎나무: 줄기, 굵은 가지, 잔가지를 실제 막대로 세우고(가까운 형), 그 둘레에 옅은 잔가지 안개
    // 덩어리를 둔다(셰이더가 화면에 고정된 규칙 점무늬로 반쯤 비친다). 무작위 점이 깜빡이던 예전 방식 대신.
    // [줄기 높이, 굵은 가지 수, 수직에서 벌어진 각(라디안), 가지 길이, 줄기 반지름, 안개 중심, 가로, 세로 반지름]
    const BARE = {
      0: [3.0, 5, .72, 3.4, .17, 6, 2.6, 2.3], 3: [1.9, 4, .95, 3.6, .2, 4.8, 3.2, 1.8],
      4: [2.4, 6, .5, 5.6, .3, 7.8, 4, 2.6], 6: [3.4, 4, .78, 5, .32, 8.6, 3.8, 3.4],
      7: [2.5, 5, .68, 3, .16, 5.4, 2.4, 2.1], 8: [1.8, 5, .85, 2.9, .14, 4.3, 2.6, 1.8],
    };
    function makeBare(sp, far) {
      const b = builder(), bark = sp === 6 ? "#7a7468" : sp === 5 ? "#5e4232" : sp === 3 ? "#403530" : "#4d443d";
      const twig = sp === 5 ? "#6a4838" : "#564c46";
      let seed = 7 + sp * 31;
      const rnd = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
      const V = (x, y, z) => new T.Vector3(x, y, z);
      // a에서 dir로 len만큼 뻗고, 끝 쪽에서 둘, 셋으로 갈라진다.
      function grow(a, dir, len, r, depth, maxDepth, spread) {
        const e = a.clone().addScaledVector(dir, len);
        const segs = depth === 0 ? (far ? 4 : 5) : depth === 1 ? (far ? 3 : 4) : 3;
        b.limb(a.toArray(), e.toArray(), r, r * .62, depth >= 2 ? twig : bark, segs);
        if (depth >= maxDepth) return;
        const kids = depth === 0 ? 3 : 2 + (rnd() < .4 ? 1 : 0);
        for (let k = 0; k < kids; k++) {
          const at = a.clone().addScaledVector(dir, len * (k === 0 ? 1 : .55 + .35 * rnd()));
          const side = V(rnd() - .5, 0, rnd() - .5).cross(dir).normalize();
          const nd = dir.clone().applyAxisAngle(side, spread * (.6 + .6 * rnd())).add(V(0, .25, 0)).normalize();
          grow(at, nd, len * (.5 + .15 * rnd()), Math.max(.035, r * .55), depth + 1, maxDepth, spread);
        }
      }
      const maxDepth = far ? 1 : 2;
      if (sp === 1 || sp === 5) {
        // 은행, 메타세쿼이아: 곧은 원줄기에 층층이 옆가지(위로 갈수록 짧다).
        const top = sp === 5 ? 16.8 : 10.4, r0 = sp === 5 ? .34 : .2;
        b.limb([0, 0, 0], [0, top, 0], r0, .05, bark, far ? 5 : 6);
        const y0 = sp === 5 ? 2.2 : 3.2, dy = sp === 5 ? (far ? 1.4 : .75) : (far ? 1.6 : .9);
        let k = 0;
        for (let y = y0; y < top - .6; y += dy, k++) {
          const t = (y - y0) / (top - y0), len = sp === 5 ? 2.6 * (1 - t) + .3 : 2.3 - 1.4 * t;
          const a = k * 2.4 + rnd() * .6, up = sp === 5 ? .12 : .55 + .25 * t;
          const d = V(Math.cos(a), up, Math.sin(a)).normalize();
          const s = V(0, y, 0);
          if (far) b.limb(s.toArray(), s.clone().addScaledVector(d, len).toArray(), .06, .03, bark, 3);
          else grow(s, d, len, sp === 5 ? .05 : .07, 1, 2, .5);
        }
        b.noTwigs = true;
        if (sp === 5) b.cone(2.2, 17, 2.3, far ? 6 : 8, 2);
        else { b.lobe(0, 6.4, 0, 1.9, 3.4, 1.8, far ? 5 : 6, far ? 3 : 4); }
        return b.geometry();
      }
      const [th, n, spread, len, r0, cy, rx, ry] = BARE[sp] || BARE[0];
      b.limb([0, 0, 0], [0, th, 0], r0, r0 * .8, bark, far ? 5 : 7);
      for (let i = 0; i < n; i++) {
        const a = i / n * Math.PI * 2 + rnd() * .5, tilt = spread * (.8 + .4 * rnd());
        const d = V(Math.cos(a) * Math.sin(tilt), Math.cos(tilt), Math.sin(a) * Math.sin(tilt));
        grow(V(0, th - .2 * rnd(), 0), d, len * (.85 + .3 * rnd()), r0 * .55, 0, maxDepth, sp === 4 ? .35 : .5);
      }
      if (sp === 6 || sp === 0) b.limb([0, th, 0], [0, cy + ry * .6, 0], r0 * .6, .06, bark, far ? 4 : 5);
      // 잔가지 안개: 바깥 수관 껍데기 한 겹.
      b.noTwigs = true;
      b.lobe(0, cy, 0, rx, ry, rx * .96, far ? 6 : 7, far ? 4 : 5);
      return b.geometry();
    }
    return { make, blob, makeBare };
  }

  // 잎 재질: 캠퍼스 나무(campus-planting.js)와 같은 잎결 무늬. 줄기(leaf 0)는 인스턴스 색을 받지 않는다.
  function leafMaterial(T, deciduous, uniforms) {
    const size = 256, canvas = document.createElement("canvas");
    canvas.width = canvas.height = size;
    const pen = canvas.getContext("2d");
    pen.fillStyle = "#a8a8a8"; pen.fillRect(0, 0, size, size);
    let seed = 19;
    const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
    for (const [count, radius] of [[470, 9], [2200, 2.2], [3700, .85]]) {
      for (let i = 0; i < count; i++) {
        const x = random() * size, y = random() * size, r = radius * (.42 + random()), a = random() * Math.PI;
        const l = Math.round(139 + random() * 95);
        pen.fillStyle = `rgb(${l},${l},${l})`;
        for (const u of [0, -size, size]) for (const v of [0, -size, size]) {
          pen.beginPath(); pen.ellipse(x + u, y + v, r, r * .48, a, 0, Math.PI * 2); pen.fill();
        }
      }
    }
    const texture = new T.CanvasTexture(canvas);
    texture.wrapS = texture.wrapT = T.RepeatWrapping;
    const m = S.shared(new T.MeshStandardMaterial({ vertexColors: true, roughness: .95 }));
    m.onBeforeCompile = sh => {
      sh.uniforms.leafDetail = { value: texture };
      sh.uniforms.uBare = deciduous ? uniforms.bare : { value: 0 };
      sh.uniforms.uTime = uniforms.time;
      sh.vertexShader = "attribute float leaf; uniform float uTime; varying float vLeaf; varying vec3 vFol;\n" + sh.vertexShader
        .replace("#include <color_vertex>", `vColor = color;
          #ifdef USE_INSTANCING_COLOR
            vColor = mix(color, color * instanceColor, leaf);
          #endif`)
        .replace("#include <begin_vertex>", `#include <begin_vertex>
          vLeaf=leaf;
          // 바람: 잎 덩어리가 높이에 비례해 천천히 흔들린다(나무마다 위상이 다르다).
          vec2 root=instanceMatrix[3].xz;
          float sway=sin(uTime*1.1+root.x*.37+root.y*.23)*.6+sin(uTime*2.3+root.x*.11)*.4;
          transformed.xz+=leaf*sway*.035*max(position.y-2.,0.)*vec2(.8,.5);
          vFol=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;`);
      sh.fragmentShader = "uniform sampler2D leafDetail; uniform float uBare; varying float vLeaf; varying vec3 vFol;\n" +
        sh.fragmentShader.replace("#include <color_fragment>", `#include <color_fragment>
          if (vLeaf > .5) {
            vec2 tl = (vFol.xz + vFol.y * vec2(.47, .71)) * .55;
            float grain = texture2D(leafDetail, tl).r;
            float patchy = texture2D(leafDetail, tl * .27 + vec2(.3, .6)).r;
            if (uBare > .01) {
              float vd = length(vViewPosition);
              if (uBare < .5) {
                // 잎이 지는 중: 큰 얼룩 단위로 수관에 구멍이 난다(무늬 결이 밉맵이라 멀어도 깜빡이지 않는다).
                if (patchy < .5 + uBare * .6 - .35) discard;
              } else {
                // 잎 진 철: 잔가지 안개 껍데기는 화면에 고정된 4x4 규칙 점무늬로 반쯤 비친다.
                // 무작위 점과 달리 움직여도 지글거리지 않고, 멀수록 조금 짙어진다(가지가 겹쳐 보인다).
                vec2 fc = floor(gl_FragCoord.xy);
                vec2 a2 = mod(fc, 2.), b2 = mod(floor(fc * .5), 2.);
                float bayer = fract(b2.x * .5 + b2.y * b2.y * .75) * .25 + fract(a2.x * .5 + a2.y * a2.y * .75);
                // 가까이(45 m 안)는 실제 가지 막대만 보이고 점무늬 안개는 없다.
                float cover = .38 * smoothstep(45., 300., vd);
                if (bayer >= cover) discard;
              }
            }
            diffuseColor.rgb *= clamp(1. + (grain - .72) * 1.72 + (patchy - .72) * .52, .48, 1.46);
          }`);
    };
    return m;
  }

  // ----- 관리자: 모든 타일의 나무를 종별 메시 두 벌로 -----
  // 보도 윗면(daejeon-roads.js: 지형 +5 cm에 연석 15 cm) 바로 위.
  const GRATE_Y = .215;
  const STRIDE = 9; // x, y, z, h, w, rot, sp, seed, street
  const tiles = new Map(), stats = { plantMs: 0, tiles: 0, refillMs: 0, refills: 0 };
  let G = null, dirty = true, last = null;

  function setup(K) {
    if (G) return G;
    const T = K.T, sh = shapes(T, K.tier === "low"), uniforms = { bare: { value: 0 }, time: { value: 0 } };
    K.onFrame?.((dt, now) => { uniforms.time.value = (now || performance.now()) / 1000 % 10000; });
    const deciduous = leafMaterial(T, true, uniforms), evergreen = leafMaterial(T, false, uniforms);
    const group = new T.Group();
    group.name = "daejeon-street-trees";
    K.scene.add(group);
    const shadow = !!K.renderer.shadowMap.enabled && K.tier === "high";
    const mk = (geo, mat, name, cast, tinted = true) => {
      const mesh = new T.InstancedMesh(geo, mat, 16);
      mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
      if (tinted) mesh.instanceColor = new T.InstancedBufferAttribute(new Float32Array(16 * 3), 3);
      mesh.count = 0; mesh.frustumCulled = false; mesh.name = name;
      mesh.castShadow = cast; mesh.receiveShadow = !!K.renderer.shadowMap.enabled;
      group.add(mesh);
      return mesh;
    };
    const near = [], far = [], geos = { leafNear: [], leafFar: [], bareNear: [], bareFar: [] };
    for (let sp = 0; sp < NSP; sp++) {
      const mat = EVERGREEN[sp] ? evergreen : deciduous;
      geos.leafNear.push(sh.make(sp, false)); geos.leafFar.push(sh.make(sp, true));
      // 잎 진 모양은 그 철이 처음 올 때 만든다.
      geos.bareNear.push(null); geos.bareFar.push(null);
      near.push(mk(geos.leafNear[sp], mat, "daejeon-trees-" + sp, shadow));
      far.push(mk(geos.leafFar[sp], mat, "daejeon-trees-far-" + sp, false));
    }
    // 가로수 보호판: 1.2 m 철 격자 덮개.
    const grateGeo = new T.BoxGeometry(1.3, .3, 1.3).translate(0, -.14, 0);
    grateGeo.userData.shared = true;
    // 주철 보호덮개: 가운데 줄기 구멍과 동심원 틈.
    const gc = document.createElement("canvas");
    gc.width = gc.height = 128;
    const g2 = gc.getContext("2d");
    g2.fillStyle = "#5a5853"; g2.fillRect(0, 0, 128, 128);
    g2.strokeStyle = "#1c1b19"; g2.lineWidth = 3;
    for (let r = 22; r < 64; r += 9) for (let k = 0; k < 8; k++) {
      g2.beginPath(); g2.arc(64, 64, r, k * Math.PI / 4 + .12, (k + 1) * Math.PI / 4 - .12); g2.stroke();
    }
    g2.fillStyle = "#3a3026"; g2.beginPath(); g2.arc(64, 64, 15, 0, Math.PI * 2); g2.fill();
    g2.strokeStyle = "#3c3b38"; g2.lineWidth = 4; g2.strokeRect(2, 2, 124, 124);
    const grateMat = S.shared(new T.MeshStandardMaterial({ color: "#ffffff", map: new T.CanvasTexture(gc), roughness: .8, metalness: 0 }));
    grateMat.map.colorSpace = T.SRGBColorSpace;
    const grates = mk(grateGeo, grateMat, "daejeon-tree-grates", false, false);
    const distant = mk(sh.blob(), deciduous, "daejeon-trees-distant", false);
    G = { T, near, far, grates, distant, uniforms, shadow, month: 0, geos, sh };
    return G;
  }

  function ensure(mesh, n) {
    if (mesh.instanceMatrix.count >= n) return mesh;
    const T = G.T, cap = Math.ceil(n * 1.3) + 16;
    const fresh = new T.InstancedMesh(mesh.geometry, mesh.material, cap);
    fresh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    if (mesh.instanceColor) fresh.instanceColor = new T.InstancedBufferAttribute(new Float32Array(cap * 3), 3);
    Object.assign(fresh, { name: mesh.name, castShadow: mesh.castShadow, receiveShadow: mesh.receiveShadow, frustumCulled: false });
    const parent = mesh.parent;
    parent.remove(mesh); parent.add(fresh);
    mesh.dispose?.();
    return fresh;
  }

  function refill(K, px, pz) {
    const tier = K.tier, m = G.month;
    const nearR = tier === "high" ? 125 : tier === "mid" ? 95 : 65, farR = tier === "high" ? 1000 : tier === "mid" ? 800 : 550;
    const midR = tier === "high" ? 380 : tier === "mid" ? 300 : 150;
    const n2 = nearR * nearR, f2 = farR * farR, m2 = midR * midR;
    let distantCount = 0;
    const nearCount = new Array(NSP).fill(0), farCount = new Array(NSP).fill(0);
    let grateCount = 0;
    for (const t of tiles.values()) {
      const a = t.arr;
      for (let i = 0; i < t.n; i++) {
        const o = i * STRIDE, dx = a[o] - px, dz = a[o + 2] - pz, d = dx * dx + dz * dz;
        if (d < n2) { nearCount[a[o + 6]]++; if (a[o + 8]) grateCount++; }
        else if (d < m2) farCount[a[o + 6]]++;
        else if (d < f2 && !LOW(a[o + 6])) distantCount++;
      }
    }
    for (let sp = 0; sp < NSP; sp++) {
      G.near[sp] = ensure(G.near[sp], nearCount[sp]);
      G.far[sp] = ensure(G.far[sp], farCount[sp]);
    }
    G.grates = ensure(G.grates, grateCount);
    G.distant = ensure(G.distant, distantCount);
    const ni = new Array(NSP).fill(0), fi = new Array(NSP).fill(0);
    let gi = 0, di = 0;
    const color = new G.T.Color(), tintCache = new Map();
    for (const t of tiles.values()) {
      const a = t.arr;
      for (let i = 0; i < t.n; i++) {
        const o = i * STRIDE, x = a[o], z = a[o + 2], dx = x - px, dz = z - pz, d = dx * dx + dz * dz;
        if (d >= f2) continue;
        const sp = a[o + 6], isNear = d < n2, isDistant = d >= m2;
        if (isDistant && LOW(sp)) continue;
        const mesh = isNear ? G.near[sp] : isDistant ? G.distant : G.far[sp], k = isNear ? ni[sp]++ : isDistant ? di++ : fi[sp]++;
        const s = a[o + 3] / HEIGHT[sp], w = s * a[o + 4], rot = a[o + 5], c = Math.cos(rot), sn = Math.sin(rot);
        const e = mesh.instanceMatrix.array, b = k * 16;
        if (isDistant) {
          const env = ENV[sp], rw = env[1] * w, ry = env[2] * s;
          e.set([rw, 0, 0, 0, 0, ry, 0, 0, 0, 0, rw, 0, x, a[o + 1] + env[0] * s, z, 1], b);
        } else {
          e[b] = c * w; e[b + 1] = 0; e[b + 2] = -sn * w; e[b + 3] = 0;
          e[b + 4] = 0; e[b + 5] = s; e[b + 6] = 0; e[b + 7] = 0;
          e[b + 8] = sn * w; e[b + 9] = 0; e[b + 10] = c * w; e[b + 11] = 0;
          e[b + 12] = x; e[b + 13] = a[o + 1] - .05; e[b + 14] = z; e[b + 15] = 1;
        }
        const r = a[o + 7], key = sp * 1000 + Math.floor(r * 8);
        let tint = tintCache.get(key);
        if (!tint) {
          tint = color.set(season(sp, m, Math.floor(r * 8) / 8).c).toArray();
          tintCache.set(key, tint);
        }
        const j = 1 + (r * 7 % 1 - .5) * .16;
        mesh.instanceColor.array.set([tint[0] * j, tint[1] * j, tint[2] * (j * .97)], k * 3);
        if (isNear && a[o + 8]) {
          const ge = G.grates.instanceMatrix.array, gb = gi++ * 16;
          ge.set([c, 0, -sn, 0, 0, 1, 0, 0, sn, 0, c, 0, x, a[o + 1] + GRATE_Y, z, 1], gb);
        }
      }
    }
    for (let sp = 0; sp < NSP; sp++) {
      for (const [mesh, n] of [[G.near[sp], ni[sp]], [G.far[sp], fi[sp]]]) {
        mesh.count = n;
        mesh.visible = n > 0;
        mesh.instanceMatrix.needsUpdate = true;
        if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      }
    }
    G.distant.count = di;
    G.distant.visible = di > 0;
    G.distant.instanceMatrix.needsUpdate = true;
    G.distant.instanceColor.needsUpdate = true;
    G.grates.count = gi;
    G.grates.visible = gi > 0;
    G.grates.instanceMatrix.needsUpdate = true;
    // 잎 진 정도: 갈잎나무 대부분이 같은 철을 따른다(종 대표값).
    G.uniforms.bare.value = season(0, m, .5).bare;
    // 잎이 다 지면 가지 모양 메시로 바꾼다(같은 InstancedMesh, 그리기 호출 수는 그대로).
    const bare = G.uniforms.bare.value >= .5;
    for (let sp = 0; sp < NSP; sp++) {
      if (EVERGREEN[sp]) continue;
      if (bare && !G.geos.bareNear[sp]) { G.geos.bareNear[sp] = G.sh.makeBare(sp, false); G.geos.bareFar[sp] = G.sh.makeBare(sp, true); }
      // 낮은 품질 단계는 가까운 나무도 굵은 가지만 있는 간략형을 쓴다.
      G.near[sp].geometry = bare ? (tier === "low" ? G.geos.bareFar[sp] : G.geos.bareNear[sp]) : G.geos.leafNear[sp];
      G.far[sp].geometry = bare ? G.geos.bareFar[sp] : G.geos.leafFar[sp];
    }
    // 그림자 깊이 재질은 잎 진 수관을 뚫지 못하므로 그 철에는 갈잎나무 그림자를 끈다.
    for (let sp = 0; sp < NSP; sp++) G.near[sp].castShadow = G.shadow && (EVERGREEN[sp] || G.uniforms.bare.value < .5);
  }

  // ----- 타일 하나의 나무 자리 -----
  function speciesLines(ground) {
    const out = [];
    for (const l of ground?.data?.rs || []) {
      const kind = l[0];
      for (let i = 1; i + 3 < l.length; i += 2) out.push([kind, l[i], l[i + 1], l[i + 2], l[i + 3]]);
    }
    return out;
  }
  const CORRIDOR_SPECIES = { broadleaf: 0, ginkgo: 1, pine: 2, cherry: 3, zelkova: 4, metasequoia: 5, plane: 6, fringe: 7, maple: 8 };
  function speciesFor(s, lines, names, ground) {
    // street 층이 도로 이름(n)을 주면 이름으로 정한다.
    const name = names?.[s.road.id];
    const table = ground?.data?.species;
    if (name && table && name in table) {
      const north = ground.data.northGinkgo?.[name];
      return north !== undefined && s.road.p[0][1] < north ? 1 : table[name];
    }
    // 가장 긴 구간의 가운데에서 나란한 이름 도로를 찾는다.
    const run = s.runs.reduce((a, r) => r.length > a.length ? r : a, s.runs[0]);
    if (!run) return 0;
    const mx = (run.a[0] + run.b[0]) / 2, mz = (run.a[1] + run.b[1]) / 2;
    let best = null, bestD = 22;
    for (const [kind, ax, az, bx, bz] of lines) {
      const dx = bx - ax, dz = bz - az, L = Math.hypot(dx, dz);
      if (L < 1 || Math.abs((dx * run.dx + dz * run.dz) / L) < .8) continue;
      const d = S.segment(mx, mz, [ax, az], [bx, bz]).d;
      if (d < bestD) { bestD = d; best = kind; }
    }
    if (best !== null) return best;
    const p = s.road.p[0];
    return pick(STREET_MIX, S.hash(Math.round(p[0] / 40) * 40 + s.prof.rank, Math.round(p[1] / 40) * 40, 3));
  }

  function plant(K, ctx) {
    const { tx, tz, size, data, hAt, buildings, ground, street, outside, detail } = ctx;
    const x0 = tx * size, z0 = tz * size;
    const list = [];
    const occ = new Map(), CELL = 4, ck = (i, j) => i * 65536 + j;
    const inTile = (x, z) => x >= x0 && z >= z0 && x < x0 + size && z < z0 + size;
    function free(x, z, r) {
      const i = Math.floor(x / CELL), j = Math.floor(z / CELL);
      for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) {
        for (const p of occ.get(ck(i + a, j + b)) || []) if (Math.hypot(p[0] - x, p[1] - z) < r) return false;
      }
      return true;
    }
    function add(x, z, sp, h, rot, seed, streetTree, noOcc) {
      const k = ck(Math.floor(x / CELL), Math.floor(z / CELL));
      if (!occ.has(k)) occ.set(k, []);
      if (!noOcc) occ.get(k).push([x, z]);
      const w = sp === 10 ? 1.03 : .88 + .24 * ((seed * 13.7) % 1);
      list.push(x, hAt(x, z), z, h, w, rot, sp, seed, streetTree ? 1 : 0);
    }
    const st = S.streets(data, tx, tz, size);
    const building = (x, z, r) => buildings && (buildings.at(x, z) || (r && (buildings.at(x + r, z) || buildings.at(x - r, z) ||
      buildings.at(x, z + r) || buildings.at(x, z - r))));
    const near = (pts, x, z, r) => pts && pts.some(p => Math.abs(p[0] - x) < r && Math.abs(p[1] - z) < r && Math.hypot(p[0] - x, p[1] - z) < r);
    const lines = speciesLines(ground);

    // 1) 실제 나무 점(Overture, OSM 유래).
    for (const [x, z, kind, h] of street?.t || []) {
      if (!inTile(x, z) || !outside(x, z) || st.onCarriageway(x, z, .3) || building(x, z, 0)) continue;
      const on = st.onSidewalk(x, z);
      let sp = kind;
      if (!sp && on) sp = speciesFor(on, lines, street?.n, ground);
      const seed = S.hash(x, z, 1);
      add(x, z, sp, (h > 2 && h < 30 ? h : HEIGHT[sp]) * (.85 + .3 * seed), seed * 6.28, seed, !!on);
    }

    // 1-2) 대전시 가로수 현황(pt, tools/merge_daejeon_public_street.py) 실제 자리. 수종은 자료에 없어
    // 보도 위면 길 수종(speciesFor), 아니면 느티로 둔다. 실제 가로수가 있는 길은 아래 간격 심기를 건너뛴다.
    const real = street?.pt || [];
    const realCells = new Map();
    for (const [x, z] of real) {
      const k = ck(Math.floor(x / 24), Math.floor(z / 24));
      if (!realCells.has(k)) realCells.set(k, []);
      realCells.get(k).push([x, z]);
      if (!inTile(x, z) || !outside(x, z) || building(x, z, 0) || !free(x, z, 2.5)) continue;
      // 좌표가 차로 안이면 가까운 보도 쪽으로 옮기지 않고 뺀다(자료 오차, 중앙분리대 화단 등).
      if (st.onCarriageway(x, z, .2)) continue;
      const on = st.onSidewalk(x, z);
      const sp = on ? speciesFor(on, lines, street?.n, ground) : 4;
      const seed = S.hash(x, z, 4);
      add(x, z, sp, HEIGHT[sp] * (.85 + .25 * seed), seed * 6.28, seed, !!on);
    }
    const realNear = (x, z, r) => {
      if (!real.length) return false;
      const i = Math.floor(x / 24), j = Math.floor(z / 24);
      for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++)
        for (const q of realCells.get(ck(i + a, j + b)) || []) if (Math.abs(q[0] - x) < r && Math.abs(q[1] - z) < r && Math.hypot(q[0] - x, q[1] - z) < r) return true;
      return false;
    };

    // 2) 가로수.
    // 한 길이 조각나 이어진 자리(두 조각이 나란히 만남)는 교차로가 아니다.
    const dirAt = (sx, x, z) => {
      let best = null, bd = Infinity;
      for (const r of sx.runs) { const d = S.segment(x, z, r.a, r.b).d; if (d < bd) { bd = d; best = r; } }
      return best;
    };
    const junctions = st.junctions.filter(j => {
      if (j.roads.length !== 2) return true;
      const a = dirAt(j.roads[0], j.x, j.z), b = dirAt(j.roads[1], j.x, j.z);
      return !a || !b || Math.abs(a.dx * b.dx + a.dz * b.dz) < .9;
    });
    const cross = (street?.x || []).concat(street?.px || []), stops = (street?.bs || []).concat(street?.pb || []);
    for (const s of st.list) {
      const prof = s.prof;
      if (!prof.tree || prof.bridge || prof.motorway || !s.runs.length) continue;
      // 거리뷰로 조사한 구간 자료(KaistDaejeonCorridors)가 있으면 그 수종, 간격, 쪽을 쓴다.
      const ct = prof.corridor?.trees;
      const h0 = S.hash(s.road.p[0][0], s.road.p[0][1], 11);
      if (!ct && h0 < (prof.rank <= 2 ? .3 : .05)) continue;
      const sp = ct && ct.species in CORRIDOR_SPECIES ? CORRIDOR_SPECIES[ct.species] : speciesFor(s, lines, street?.n, ground);
      const spacing = ct?.spacing > 3 ? ct.spacing : sp === 6 ? 10 : sp === 5 ? 7 : 8;
      const phase = (spacing - ((s.road.offset || 0) % spacing)) % spacing;
      const off = prof.half + Math.min(1.1, Math.max(.7, prof.sidewalk * .3));
      const sides = ct?.side === "left" ? [-1] : ct?.side === "right" ? [1] : [-1, 1];
      for (const side of sides) {
        S.along(s, side * off, spacing, (x, z, dx, dz) => {
          if (!inTile(x, z) || !outside(x, z)) return;
          for (const j of junctions) if (Math.hypot(j.x - x, j.z - z) < j.radius + 9) return;
          if (near(cross, x, z, 6) || near(stops, x, z, 10)) return;
          if (st.onCarriageway(x, z, .9, s.road) || building(x, z, 1.4)) return;
          if (ground?.cls(x, z) === "water" || !free(x, z, 4.5)) return;
          if (realNear(x, z, 22)) return;
          const seed = S.hash(x, z, 2);
          add(x, z, sp, HEIGHT[sp] * (.94 + .16 * seed), Math.atan2(dx, dz), seed, true);
        }, { phase });
      }
    }

    // 보도 띠 생울타리: 넓은 보도(4 m 넘게) 가운데 일부 길은 연석 쪽 1 m 띠에 깎은 생울타리를 두르고
    // 가로수가 그 안에 선다(둔산 대덕대로, 대전로, 유성 거리뷰). 횡단보도, 교차로 입구, 정류장 앞과
    // 25~30 m마다 건너는 틈은 비운다.
    if (detail) for (const s of st.list) {
      const prof = s.prof;
      if (prof.sidewalk < 4 || prof.bridge || prof.motorway || !s.runs.length) continue;
      const hp = prof.corridor?.planting;
      if (hp === "none" || (!hp && S.hash(Math.round(s.road.p[0][0] / 60), Math.round(s.road.p[0][1] / 60), 17) > .45)) continue;
      const off = prof.half + .78;
      for (const side of [-1, 1]) {
        S.along(s, side * off, 1.62, (x, z, dx, dz, run, dist) => {
          if (!inTile(x, z) || !outside(x, z)) return;
          if ((dist + (s.road.offset || 0)) % 28 < 3) return;
          for (const j of junctions) if (Math.hypot(j.x - x, j.z - z) < j.radius + 8) return;
          if (near(cross, x, z, 6) || near(stops, x, z, 12)) return;
          if (st.onCarriageway(x, z, .5, s.road) || building(x, z, 1)) return;
          add(x, z, 10, HEIGHT[10] * (.95 + .1 * S.hash(x, z, 18)), Math.atan2(dx, dz) + Math.PI / 2, S.hash(x, z, 19), false, true);
        }, { phase: .8 });
      }
    }

    // 중앙분리대 화단: 2 m 넘는 분리대에 회양목 줄(교차로 입구는 비운다).
    if (detail) for (const s of st.list) {
      if (!s.prof.median || s.prof.bridge || !s.runs.length) continue;
      S.along(s, 0, 2.6, (x, z) => {
        if (!inTile(x, z) || !outside(x, z)) return;
        for (const j of junctions) if (Math.hypot(j.x - x, j.z - z) < j.radius + 6) return;
        if (near(cross, x, z, 5) || st.onCarriageway(x, z, .2, s.road)) return;
        const seed = S.hash(x, z, 12);
        add(x, z, 9, HEIGHT[9] * (.6 + .15 * seed), seed * 6.28, seed, false);
      }, { phase: 1.3 });
      // 거리뷰 구간 자료가 분리대 나무를 적으면(medianTrees) 가운데 줄에 큰 나무를 심는다.
      const mt = s.prof.corridor?.medianTrees;
      if (mt && s.prof.median >= 1.5) {
        const name = typeof mt === "string" ? mt : mt.species;
        const sp = name in CORRIDOR_SPECIES ? CORRIDOR_SPECIES[name] : 4;
        const spacing = mt.spacing > 3 ? mt.spacing : sp === 6 ? 10 : 8;
        S.along(s, 0, spacing, (x, z, dx, dz) => {
          if (!inTile(x, z) || !outside(x, z)) return;
          for (const j of junctions) if (Math.hypot(j.x - x, j.z - z) < j.radius + 9) return;
          if (near(cross, x, z, 6) || st.onCarriageway(x, z, .3, s.road)) return;
          const seed = S.hash(x, z, 13);
          add(x, z, sp, HEIGHT[sp] * (.82 + .3 * seed), Math.atan2(dx, dz), seed, true);
        }, { phase: 4 });
      }
    }

    // 3) 단지, 공원, 숲.
    const tier = K.tier, cap = (tier === "high" ? 2600 : tier === "mid" ? 1500 : 700) * (detail ? 1 : .6);
    const scatter = [];
    const stretch = detail ? 1 : 1.35;
    if (ground?.polys) {
      const seen = new Set();
      for (let gz = z0; gz < z0 + size; gz += 2) for (let gx = x0; gx < x0 + size; gx += 2) {
        // 2 m 칸 소유 면에서 쓸 면 목록을 모은다(타일 안 면만).
        const p = ground.poly(gx + 1, gz + 1);
        if (p && SCATTER[p.name] && !seen.has(p)) seen.add(p);
      }
      for (const p of seen) {
        const step = SCATTER[p.name] * stretch, r = p.ring;
        let bx0 = Infinity, bz0 = Infinity, bx1 = -Infinity, bz1 = -Infinity;
        for (let i = 0; i < r.length; i += 2) { bx0 = Math.min(bx0, r[i]); bx1 = Math.max(bx1, r[i]); bz0 = Math.min(bz0, r[i + 1]); bz1 = Math.max(bz1, r[i + 1]); }
        bx0 = Math.max(bx0, x0); bz0 = Math.max(bz0, z0); bx1 = Math.min(bx1, x0 + size); bz1 = Math.min(bz1, z0 + size);
        for (let z = Math.floor(bz0 / step) * step; z < bz1; z += step) for (let x = Math.floor(bx0 / step) * step; x < bx1; x += step) {
          const j1 = S.hash(x, z, 5), j2 = S.hash(x, z, 6);
          const px = x + (j1 - .5) * step * .9, pz = z + (j2 - .5) * step * .9;
          if (ground.poly(px, pz) !== p) continue;
          const lawn = ground.lawn(px, pz);
          const need = p.name === "park" ? (window.KaistDaejeonGround?.vn(px / 38, pz / 38) > .42 ? .5 : 2) : p.name === "wood" || p.name === "scrub" ? -1 : .6;
          if (lawn < need) continue;
          // 공원, 잔디밭, 학교, 단지 가운데는 트인 잔디가 많다: 둘레 띠와 몇 군데 나무 무리(큰 잡음 무늬)에만 심는다.
          const open = OPEN[p.name];
          if (open && !(edgeDist(r, px, pz, open[0]) < open[0] && j1 < .8) && grove(px, pz) < open[1]) continue;
          scatter.push([px, pz, p.name, S.hash(px, pz, 7)]);
        }
      }
    }
    const f = ground?.data?.f;
    if (f) {
      const n = 20, cell = size / n;
      // 나무 덮개 칸이 타일의 절반을 못 넘으면 시내다: 덮개 칸은 숲이 아니라 길가, 공터의 나무 몇 그루다.
      let cover = 0;
      for (let k = 0; k < n * n; k++) if ((parseInt(f[k >> 2], 16) >> (3 - (k & 3))) & 1) cover++;
      const urban = cover < n * n * .5, step = SCATTER.wood * stretch * (urban ? 1.45 : 1);
      for (let k = 0; k < n * n; k++) {
        const nib = parseInt(f[k >> 2], 16);
        if (!((nib >> (3 - (k & 3))) & 1)) continue;
        const cx = x0 + (k % n) * cell, cz = z0 + Math.floor(k / n) * cell;
        for (let z = cz; z < cz + cell; z += step) for (let x = cx; x < cx + cell; x += step) {
          const px = x + S.hash(x, z, 5) * step * .9, pz = z + S.hash(x, z, 6) * step * .9;
          if (ground.poly(px, pz)) continue;
          if (urban && grove(px, pz) < .4) continue;
          scatter.push([px, pz, "wood", S.hash(px, pz, 7)]);
        }
      }
    }
    // 단지 경계 화단: 아파트, 학교 울타리 안쪽 1.6 m에 회양목, 철쭉 줄(가까운 타일만).
    if (detail && ground?.polys) {
      for (const p of ground.polys) {
        if (p.name !== "apartments" && p.name !== "school") continue;
        const r = p.ring, n = r.length / 2;
        let area = 0;
        for (let i = 0; i < n; i++) { const j = (i + 1) % n; area += r[i * 2] * r[j * 2 + 1] - r[j * 2] * r[i * 2 + 1]; }
        const inward = area > 0 ? 1 : -1;
        for (let i = 0; i < n; i++) {
          const j = (i + 1) % n, ax = r[i * 2], az = r[i * 2 + 1], dx = r[j * 2] - ax, dz = r[j * 2 + 1] - az, L = Math.hypot(dx, dz);
          if (L < 6) continue;
          const ux = dx / L, uz = dz / L, nx = -uz * inward, nz = ux * inward;
          for (let t = 2; t < L - 2; t += 2.2) {
            const x = ax + ux * t + nx * 1.6, z = az + uz * t + nz * 1.6;
            if (!inTile(x, z) || ground.poly(x, z) !== p) continue;
            scatter.push([x, z, "hedge", S.hash(x, z, 9)]);
          }
        }
      }
    }
    const keep = Math.min(1, cap / Math.max(1, scatter.length));
    for (const [x, z, name, r] of scatter) {
      if (r > keep || !outside(x, z)) continue;
      if (st.onCarriageway(x, z, 1.6) || st.onSidewalk(x, z) || building(x, z, name === "wood" || name === "hedge" ? 0 : 2.2)) continue;
      const seed = S.hash(x, z, 8);
      const sp = name === "hedge" ? 9 : pick(MIXES[name], seed);
      const minGap = sp === 9 ? 1.6 : 3.6;
      if (!free(x, z, minGap)) continue;
      const hMul = name === "wood" ? 1.1 + .4 * r : name === "hedge" ? .75 + .2 * r : .8 + .4 * r;
      add(x, z, sp, HEIGHT[sp] * hMul, seed * 6.28, seed, false);
    }
    return new Float32Array(list);
  }

  window.KaistDaejeonLayers.push({
    name: "trees",
    async load({ key }) {
      // 거리 점 자료는 street 층이 읽는다. 그 층이 아직 없으면 여기서 직접 읽는다.
      if (window.KaistDaejeonLayers.some(l => l.name === "street")) return null;
      const idx = await streetIndex();
      if (!idx || !idx.keys.includes(key)) return null;
      const street = await fetch(STREET_ROOT + key + ".json?v=" + idx.version).then(r => r.ok ? r.json() : null).catch(() => null);
      return { street };
    },
    build({ K, tile, tx, tz, data, detail, hAt, buildings, extra, size, outside }) {
      setup(K);
      const key = tx + "_" + tz;
      const ground = tile.extras?.ground || null;
      const street = tile.layerData?.street || extra?.street || null;
      const t0 = performance.now();
      const lifted = (x, z) => hAt(x, z) + (tile.roads?.liftAt?.(x, z) || 0);
      const arr = plant(K, { tx, tz, size, data, hAt: lifted, buildings: buildings, ground, street, outside, detail });
      stats.plantMs += performance.now() - t0; stats.tiles++;
      tiles.set(key, { arr, n: arr.length / STRIDE });
      dirty = true;
      return { dispose() { if (tiles.get(key)?.arr === arr) { tiles.delete(key); dirty = true; } }, count: arr.length / STRIDE };
    },
    update({ K, player }) {
      if (!G) return;
      const m = window.KaistDaejeonGround?.month(K) || 3;
      const { x, z } = player.pos;
      if (!dirty && m === G.month && last && Math.hypot(x - last[0], z - last[1]) < 20) return;
      G.month = m; dirty = false; last = [x, z];
      const t0 = performance.now();
      refill(K, x, z);
      stats.refillMs += performance.now() - t0; stats.refills++;
    },
  });
  window.KaistDaejeonTrees = { tiles, season, stats, get meshes() { return G; } };
})();
