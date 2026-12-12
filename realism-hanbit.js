// 캠퍼스 밖 한빛아파트(어은동, 1992년 준공, 34개 동)와 Hanbit Plaza 입면 기록. 근거는 docs/realism/kaist-surroundings/hanbit.md.
// 모든 동이 같은 유형(계단식 판상형, 남남동 발코니)이라 동 유형 함수 하나를 osm 목록에 적용한다.
// 외관은 네이버 거리뷰(2026-11, 2026-04, 2023-05)에 보이는 지금 도색: 흰 벽, 확장 발코니 통유리와 검은 난간,
// 남쪽 면 가운데 연회색 계단실과 'N 동번호 N+1' 현관, 북쪽 면 흰 기둥과 회색 오목면, 끝 모서리 자주색 띠,
// 끝벽 위쪽 '한빛'과 동 번호, 아래쪽 큰 동 번호, 끝벽 위 낮은 박공, 계단실마다 옥탑.
(() => {
  const area = (window.KAIST_REALISM ||= {})['hanbit'] = {};
  const kit = () => window.KaistDistrictKit;
  // [osm, 동 번호, 지상 층수(OSM building:levels), 동 끝벽 글씨를 쓸 끝('L' 정면 왼쪽, 'R' 오른쪽)]
  // 여러 조각으로 나뉜 동(119~138동 등)은 양 끝 조각에만 글씨를 쓴다. 이름 없는 두 조각은 110동의 양 날개.
  // 조각 순서(-0, -1, ...)는 서쪽에서 동쪽이고, 현관 라인 번호(1-2, 3-4, 5-6)도 서쪽부터 센다(130동 5-6라인이 동쪽 조각, 거리뷰).
  const blocks = [
    ["595786755",101,18,"LR"],
    ["595787016",102,18,"LR"],
    ["595792426",103,18,"LR"],
    ["595792428",105,15,"LR"],
    ["595792429",106,15,"LR"],
    ["595792427",107,18,"LR"],
    ["595792425",108,18,"LR"],
    ["595786482",109,15,"LR"],
    ["495824295",110,15,"L"],
    ["495824296",110,15,""],
    ["495824297",110,15,"R"],
    ["595792432",111,15,"LR"],
    ["595792431",112,15,"LR"],
    ["595792430",113,15,"LR"],
    ["595792435",115,15,"LR"],
    ["595792434",116,15,"LR"],
    ["595792433",117,15,"LR"],
    ["1529980924",118,15,"LR"],
    ["r10298939-0",119,15,"L"],
    ["r10298939-1",119,15,""],
    ["r10298939-2",119,15,"R"],
    ["r10298940-0",120,15,"L"],
    ["r10298940-1",120,15,""],
    ["r10298940-2",120,15,"R"],
    ["595792436",121,15,"LR"],
    ["595792438",122,15,"LR"],
    ["595792437",123,15,"LR"],
    ["595792439",125,15,"LR"],
    ["595792440",126,15,"LR"],
    ["595792441",127,15,"LR"],
    ["r10298950-0",128,15,"L"],
    ["r10298950-1",128,15,""],
    ["r10298950-2",128,15,""],
    ["r10298950-3",128,15,"R"],
    ["r10298948-0",129,15,"L"],
    ["r10298948-1",129,15,""],
    ["r10298948-2",129,15,""],
    ["r10298948-3",129,15,"R"],
    ["r10298949-0",130,15,"L"],
    ["r10298949-1",130,15,""],
    ["r10298949-2",130,15,"R"],
    ["r10298945-0",131,15,"L"],
    ["r10298945-1",131,15,""],
    ["r10298945-2",131,15,"R"],
    ["r10298946-0",132,15,"L"],
    ["r10298946-1",132,15,""],
    ["r10298946-2",132,15,"R"],
    ["r10298947-0",133,15,"L"],
    ["r10298947-1",133,15,""],
    ["r10298947-2",133,15,"R"],
    ["r10298942-0",135,15,"L"],
    ["r10298942-1",135,15,"R"],
    ["r10298941-0",136,15,"L"],
    ["r10298941-1",136,15,""],
    ["r10298941-2",136,15,""],
    ["r10298941-3",136,15,"R"],
    ["r10298943-0",137,13,"L"],
    ["r10298943-1",137,13,""],
    ["r10298943-2",137,13,""],
    ["r10298943-3",137,13,"R"],
    ["r10298944-0",138,13,"L"],
    ["r10298944-1",138,13,""],
    ["r10298944-2",138,13,""],
    ["r10298944-3",138,13,"R"]
  ];
  // 색은 2026-11 거리뷰(kaistside-hanbit-3, -1, -4)에서 고른 값.
  const C = {
    wall:'#efefec', slab:'#dcdddd', soffit:'#c4c5c4', fin:'#c9cacc', plinth:'#9c9993', roof:'#c3c4c0',
    core:'#d3cdd0', recess:'#c3c2c5', maroon:'#a77a71', glass:'#7f979d', balconyGlass:'#a9bcbe',
    rail:'#2e3134', frame:'#e9e9e6', door:'#4d5a5c', canopy:'#eeedea', ink:'#74777b', pent:'#e8e8e4',
    step:'#b9b5ad', letter:'#f3eee8'
  };
  // 'HANBIT' 세로 글자는 간판 수를 아끼려고 길가에서 보이는 동에만 쓴다(128동은 사진 근거, 나머지는 같은 도색으로 본 것).
  const HANBIT = new Set([101, 102, 103, 128, 129, 133, 135, 136]);
  const PL = .9, ST = 2.7, PAR = 1.1, RISE = 2.1; // 1층 바닥 높이, 층고, 옥상 난간, 끝벽 박공 높이
  const hash = (s, i) => { let n = 7; for (const ch of String(s)) n = (Math.imul(n, 31) + ch.charCodeAt(0)) >>> 0;
    n = (Math.imul(n ^ (i * 2654435761), 1597334677) >>> 0); return (n % 1000) / 1000; };
  const flat = (e, u0, u1, y, o0, o1, col) =>
    e.c.face([e.at(u0, y, o0), e.at(u1, y, o0), e.at(u1, y, o1), e.at(u0, y, o1)], col, 'paint');
  // 벽면에서 out만큼 나온 자리에 공용 창 한 장
  const glassAt = (e, u, y, out, w, h, col, sash = 'pair', blinds = false) => {
    const [x, , z] = e.at(u, 0, out);
    e.c.glazing?.(x, y + h / 2, z, w, h, col, sash, e.n, blinds);
  };
  // u0..u1 구간 벽을 창 구멍(cols: [[a,b,창대,창머리]], 창대와 창머리를 빼면 sill, head)을 남기고 채운다.
  function grid(e, u0, u1, cols, y0, y1, floors, sill, head, wall, out = 0, fin = 'paint') {
    const list = cols.filter(([a, b]) => b > u0 && a < u1).sort((p, q) => p[0] - q[0]);
    let last = u0;
    for (const [a, b] of list) { e.quad(last, a, y0, y1, out, wall, fin); last = b; }
    e.quad(last, u1, y0, y1, out, wall, fin);
    for (const [a, b, cs = sill, ch = head] of list) {
      e.quad(a, b, y0, floors[0] + cs, out, wall, fin);
      for (let f = 0; f < floors.length; f++) e.quad(a, b, floors[f] + ch, f + 1 < floors.length ? floors[f + 1] + cs : y1, out, wall, fin);
    }
  }
  // 남쪽 면을 바깥에서 볼 때 u가 동쪽(오른쪽)으로 커지면 true. 102동 동쪽 끝 현관이 5-6라인(ks-hb-01 사진)인 것으로 부호를 맞췄다.
  const eastward = e => e.dir[0] * e.n[1] - e.dir[1] * e.n[0] < 0;

  // 남쪽 발코니 면. 두 세대마다 가운데 계단실(연회색, 층마다 작은 창 둘, 1층 현관), 세대마다 확장 발코니 통유리와 검은 난간,
  // 계단실 옆 작은 방창, 세대 경계마다 회색 벽 날개. 근거: kaistside-hanbit-4_0(2026-04, 130동), ks-hb-01(2018, 102동).
  function balconyFace(e, F, roofY, top, id, label, coreBase) {
    if (e.len < 8) { e.quad(0, e.len, 0, top, 0, C.wall); return; }
    const n = Math.max(2, 2 * Math.round(e.len / 20.4)), uw = e.len / n, half = 1.3;
    const floors = Array.from({ length: F }, (_, f) => PL + f * ST);
    const cols = [], units = [], cores = [];
    for (let k = 0; k < n; k += 2) cores.push((k + 1) * uw);
    for (let k = 0; k < n; k++) {
      const a = k * uw, b = (k + 1) * uw, coreRight = k % 2 === 0; // 짝수 세대는 오른쪽에 계단실
      const outer = coreRight ? a + .35 : b - .35, inner = coreRight ? b - half : a + half, s = coreRight ? 1 : -1;
      const side = [inner - s * 1.55, inner - s * .3].sort((p, q) => p - q);           // 계단실 옆 방창 1.25m
      const bal = [outer, inner - s * 1.85].sort((p, q) => p - q);                     // 발코니 통유리
      const sSill = .95, sHead = 2.2;
      cols.push(bal, [side[0], side[1], sSill, sHead]);
      units.push({ bal, side, k });
    }
    const sill = .12, head = 2.42, sSill = .95, sHead = 2.2;
    e.quad(0, e.len, 0, PL - .15, 0, C.plinth, 'stone');
    // 벽: 계단실 띠를 뺀 나머지(세대 부분)는 흰 벽, 계단실은 연회색
    const coreSpans = cores.map(u => [u - half, u + half]);
    let last = 0;
    for (const [a, b] of coreSpans) { grid(e, last, a, cols, PL - .15, roofY, floors, sill, head, C.wall); last = b; }
    grid(e, last, e.len, cols, PL - .15, roofY, floors, sill, head, C.wall);
    for (const y of floors) for (const { bal, side, k } of units) {
      const blinds = hash(id, y * 7 + k) < .55;
      const bw = bal[1] - bal[0], panes = bw > 5 ? 2 : 1;
      for (let i = 0; i < panes; i++) e.glass(bal[0] + bw * (i + .5) / panes, y + sill, bw / panes - .04, head - sill, C.balconyGlass, 'triple', blinds);
      e.glass((side[0] + side[1]) / 2, y + sSill, side[1] - side[0], sHead - sSill, C.glass, 'pair', hash(id, y + k) < .4);
      // 확장 발코니 앞 검은 철제 난간(윗대, 아랫대, 기둥). 슬래브 끝보다 조금 안쪽.
      e.quad(bal[0], bal[1], y + 1.0, y + 1.06, .3, C.rail);
      // 기둥은 양 끝과 가운데만(면 수 절약)
      for (const u of panes > 1 ? [bal[0] + .03, (bal[0] + bal[1]) / 2, bal[1] - .03] : [bal[0] + .03, bal[1] - .03]) e.quad(u - .025, u + .025, y + .12, y + 1.0, .3, C.rail);
    }
    // 층 슬래브 끝 띠(앞으로 12cm)와 아랫면, 옥상 난간 띠
    // 발코니 슬래브는 발코니 구간만 40cm 나오고, 방창과 계단실 앞은 얕은 띠
    for (const y of floors.slice(1)) {
      e.quad(0, e.len, y - .16, y + .1, .08, C.slab);
      for (const { bal } of units) {
        e.quad(bal[0] - .05, bal[1] + .05, y - .18, y + .1, .4, C.slab);
        flat(e, bal[0] - .05, bal[1] + .05, y - .18, .08, .4, C.soffit);
      }
    }
    e.quad(0, e.len, roofY - .1, top, .12, C.slab);
    flat(e, 0, e.len, top, 0, .12, C.slab);
    // 세대 경계와 양 끝의 회색 벽 날개(계단실 쪽은 계단실 띠가 대신한다)
    for (let k = 0; k <= n; k += 2) {
      const u = Math.min(e.len - .2, Math.max(.2, k * uw));
      e.box(u, PL - .15, .5, k % n ? .36 : .4, top - PL + .15, .5, C.fin);
    }
    // 계단실: 연회색 띠, 층마다 작은 창 두 개(계단참), 1층 현관과 'N 동 N+1' 표지
    const ew = eastward(e);
    cores.forEach((uc, i) => {
      const order = ew ? i : cores.length - 1 - i, line = 2 * (coreBase + order) + 1;
      const a = uc - half, b = uc + half;
      const land = floors.map(y => y + 1.35);
      const ww = 1.0, wh = 1.05;
      e.quad(a, b, 0, PL - .15, 0, C.plinth, 'stone');
      const dw = 1.7, dy = .6; // 현관 유리문 폭, 문 바닥(디딤판 위)
      e.quad(a, uc - dw / 2, PL - .15, roofY, 0, C.core);
      e.quad(uc + dw / 2, b, PL - .15, roofY, 0, C.core);
      e.quad(uc - dw / 2, uc - ww / 2, 2.9, roofY, 0, C.core);
      e.quad(uc + ww / 2, uc + dw / 2, 2.9, roofY, 0, C.core);
      let lo = 2.9;
      for (let f = 1; f < F; f++) {
        e.quad(uc - ww / 2, uc + ww / 2, lo, land[f], 0, C.core);
        e.glass(uc, land[f], ww, wh, C.glass, 'single', false);
        lo = land[f] + wh;
      }
      e.quad(uc - ww / 2, uc + ww / 2, lo, roofY, 0, C.core);
      // 현관: 유리문, 기둥 둘과 지붕판, 위에 라인 번호와 동 번호(분홍 바탕), 디딤판
      e.quad(uc - dw / 2, uc + dw / 2, 0, dy, 0, C.plinth, 'stone');
      e.glass(uc, dy, dw, 2.2, C.door, 'pair', false);
      e.quad(uc - dw / 2, uc + dw / 2, dy + 2.2, 2.9, 0, C.core);
      for (const s of [-1, 1]) e.box(uc + s * 1.45, 0, 1.9, .34, 3.3, .34, C.canopy);
      e.box(uc, 3.3, 2.0, 3.5, .6, 2.0, C.canopy);
      // 사진은 '5 [130] 6'(숫자는 흰 바탕, 동 번호는 분홍 바탕). 간판 한 장으로 줄여 분홍 바탕에 한 줄로 쓴다.
      e.box(uc, 3.4, 2.02, 2.6, .4, .02, '#c9aaa4');
      e.sign(ew ? `${line}  ${label}  ${line + 1}` : `${line}  ${label}  ${line + 1}`, uc, 3.6, 2.4, .34, { paper: '#c9aaa4', ink: '#ffffff' }, 2.04);
      e.box(uc, -.3, 1.9, 2.6, dy + .3, 1.9, C.step, 'stone');
      for (let s = 0; s < 2; s++) e.box(uc, -.3, 1.9 + .32 * (s + 1), 2.6, .3 + .2 * (1 - s), .32, C.step, 'stone');
    });
    // 실외기는 확장 발코니 안으로 들어가 바깥에서 거의 안 보인다(사진). 일부만 난간 밖 거치대에.
    for (let f = 1; f < F; f++) for (const { bal, k } of units) {
      if (hash(id, f * 31 + k) > .06) continue;
      e.box(bal[0] + .7, floors[f] + .1, .55, .8, .6, .35, '#dcddd7');
    }
    return cores;
  }

  // 북쪽 면: 세대 경계마다 흰 기둥(계단실 자리는 넓고 층마다 작은 창), 그 사이 회색 오목면에 세대마다 작은 창 셋.
  // 글씨를 쓰는 끝은 모서리 2.6m가 자주색 띠이고 'HANBIT' 세로 글자. 근거: kaistside-hanbit-1_180(2023-05), w470182342-1_180(2026-11, 128동).
  function stairFace(e, F, roofY, top, id, signL, signR, label) {
    if (e.len < 8) { e.quad(0, e.len, 0, top, 0, C.wall); return; }
    const n = Math.max(2, 2 * Math.round(e.len / 20.4)), uw = e.len / n;
    const floors = Array.from({ length: F }, (_, f) => PL + f * ST);
    const sill = 1.0, head = 2.15, po = .7;
    // 끝이 지역 좌표 왼쪽(x<0)인지
    const startLeft = e.at(0, 0)[0] < e.at(e.len, 0)[0];
    const maroonStart = startLeft ? signL : signR, maroonEnd = startLeft ? signR : signL;
    const cols = [];
    for (let k = 0; k < n; k++) {
      const a = k * uw + (k % 2 ? 1.0 : 1.6), b = (k + 1) * uw - (k % 2 ? 1.6 : 1.0), w = b - a;
      for (const [f, cw] of [[.27, 1.4], [.75, 1.1]]) cols.push([a + w * f - cw / 2, a + w * f + cw / 2]);
    }
    e.quad(0, e.len, 0, PL - .15, 0, C.plinth, 'stone');
    const m0 = maroonStart ? 2.6 : 0, m1 = maroonEnd ? e.len - 2.6 : e.len;
    if (m0) grid(e, 0, m0, cols, PL - .15, roofY, floors, sill, head, C.maroon);
    grid(e, m0, m1, cols, PL - .15, roofY, floors, sill, head, C.recess);
    if (m1 < e.len) grid(e, m1, e.len, cols, PL - .15, roofY, floors, sill, head, C.maroon);
    for (const y of floors) for (const [a, b] of cols) e.glass((a + b) / 2, y + sill, b - a, head - sill, C.glass, b - a > 1 ? 'pair' : 'single', false);
    e.quad(0, e.len, roofY - .1, top, .04, C.wall);
    flat(e, 0, e.len, top, 0, .04, C.wall);
    // 흰 기둥: 계단실 자리(홀수 경계)는 2.8m, 나머지는 1.6m. 계단실 기둥은 앞면에 층마다 작은 창.
    for (let k = 1; k < n; k++) {
      const u = k * uw, core = k % 2 === 1, w = core ? 2.8 : 1.6;
      if (!core) { e.box(u, PL - .15, po, w, top - PL + .15, po, C.wall); continue; }
      const a = u - w / 2, b = u + w / 2, wc = [[u - .35, u + .35]];
      grid(e, a, b, wc, 0, top, floors.slice(1), 1.5, 2.2, C.wall, po);
      for (const y of floors.slice(1)) glassAt(e, u, y + 1.5, po, .7, .7, C.glass, 'single');
      for (const s of [a, b]) e.c.face([e.at(s, 0, 0), e.at(s, 0, po), e.at(s, top, po), e.at(s, top, 0)], C.wall, 'paint');
      flat(e, a, b, top, 0, po, C.wall);
      // 뒤쪽 계단실 출입문(1층)
      glassAt(e, u, 0, po + .01, 1.2, 2.2, C.door, 'pair');
    }
    // 'HANBIT' 세로 글자(자주색 띠, 위쪽)
    for (const [on, u0] of [[maroonStart, 1.3], [maroonEnd, e.len - 1.3]]) {
      if (!on || !HANBIT.has(label)) continue;
      [...'HANBIT'].forEach((ch, i) => e.sign(ch, u0, top - 4.2 - i * 1.55, 1.3, 1.25, { paper: null, ink: C.letter }, .03));
    }
  }

  // 끝벽: 창 없는 흰 벽, 층마다 얕은 줄눈, 위쪽 '한빛'과 동 번호, 아래쪽 큰 동 번호, 위에 낮은 박공.
  // 근거: w470182342-1_180(128동), kaistside-hanbit-3_300(136동), kaistside-hanbit-5_240(110동), ks-hb-02(108동).
  function endWall(e, F, roofY, top, label, signed) {
    e.quad(0, e.len, 0, PL - .15, 0, C.plinth, 'stone');
    e.quad(0, e.len, PL - .15, top, 0, C.wall);
    for (let f = 1; f < F; f++) e.quad(0, e.len, PL + f * ST - .03, PL + f * ST + .03, .012, '#e1e1de');
    // 박공 삼각형(앞뒤 양면)
    const A = e.at(0, top), B = e.at(e.len, top), P = e.at(e.len / 2, top + RISE);
    e.c.face([A, B, P], C.wall, 'paint');
    e.c.face([B, A, P], C.wall, 'paint');
    if (!signed || e.len < 7) return;
    const u = e.len / 2, w = Math.min(e.len * .5, 6.5);
    e.sign('한 빛', u, top - 2.4, w * .8, 2.0, { paper: null, ink: C.ink }, .03);
    e.sign(String(label), u, top - 4.9, w * .62, 1.9, { paper: null, ink: C.ink }, .03);
    e.sign(String(label), u, PL + ST * 1.6, w * .7, 2.2, { paper: null, ink: '#6a6d71' }, .03);
  }

  // 지붕: 긴 변 둘(남, 북)을 끝벽 박공 꼭대기 선으로 잇는 낮은 맞배.
  function gableRoof(c, list, top) {
    const S = list.find(e => e.n[1] < -.7), N = list.find(e => e.n[1] > .7);
    if (!S || !N) return false;
    const s0 = S.at(0, top), s1 = S.at(S.len, top);
    const d = (p, q) => Math.hypot(p[0] - q[0], p[2] - q[2]);
    let n0 = N.at(0, top), n1 = N.at(N.len, top);
    if (d(s0, n0) > d(s0, n1)) [n0, n1] = [n1, n0];
    const mid = (p, q) => [(p[0] + q[0]) / 2, top + RISE, (p[2] + q[2]) / 2];
    const r0 = mid(s0, n0), r1 = mid(s1, n1);
    for (const quad of [[s0, s1, r1, r0], [n1, n0, r0, r1]]) {
      c.face(quad, C.roof, 'paint');
      c.face(quad.slice().reverse(), C.roof, 'paint');
    }
    return true;
  }

  // 단지 경비실: 흰 벽 상자, 창, 갈색 모임지붕. (wx, wz)는 지도 좌표, 동 기록의 detail에서 그린다.
  // 근거: ks-hb-01(2018-01-03, 101동과 102동 사이), ks-hb-02(111동 앞, 짙은 지붕).
  function guardHouse(c, wx, wz, w, d, roof) {
    if (!c.localPoint) return;
    const [x, z] = c.localPoint(wx, wz), y = c.groundAt(x, z), h = 2.6, r = 1.1, o = .45;
    c.box(x, y - .3, z, w, h + .3, d, '#f1f0ec', 'paint');
    c.box(x, y - .3, z, w + .06, .5, d + .06, '#b3aea4', 'stone');
    c.glazing?.(x, y + 1.0 + .6, z - d / 2 - .01, w * .55, 1.2, '#6f8589', 'pair', [0, -1]);
    c.glazing?.(x - w / 2 - .01, y + 1.6, z, d * .45, 1.1, '#6f8589', 'pair', [-1, 0]);
    const t = y + h, a = [x - w / 2 - o, t, z - d / 2 - o], b = [x + w / 2 + o, t, z - d / 2 - o],
      q = [x + w / 2 + o, t, z + d / 2 + o], p = [x - w / 2 - o, t, z + d / 2 + o],
      r0 = [x - Math.max(0, w - d) / 2, t + r, z], r1 = [x + Math.max(0, w - d) / 2, t + r, z];
    for (const f of [[a, b, r1, r0], [b, q, r1], [q, p, r0, r1], [p, a, r0]]) c.face(f, roof, 'paint');
    c.face([a, p, q, b], '#d9d5cc', 'paint');
  }
  const guards = { '595787016': [[-437.5, 363.5, 4.6, 3.6, '#8a5a43']], '595792425': [[-407.0, 433.0, 5.0, 3.6, '#4d4a44']] };

  const coreBase = {};
  { const seen = {}; for (const r of blocks) { coreBase[r[0]] = seen[r[1]] || 0; seen[r[1]] = (seen[r[1]] || 0) + (r[0].includes('-') || r[1] === 110 ? 1 : 0); } }

  function hanbitBlock(c, [osm, label, F, ends]) {
    const K = kit(), roofY = PL + F * ST, top = roofY + PAR;
    const list = K.edges(c);
    let cores = [], south = null;
    for (const e of list) {
      const [nx, nz] = e.n;
      if (nz < -.7) { south = e; cores = balconyFace(e, F, roofY, top, osm + ':' + e.index, label, coreBase[osm]) || []; }
      else if (nz > .7) stairFace(e, F, roofY, top, osm, ends.includes('L'), ends.includes('R'), label);
      else endWall(e, F, roofY, top, label, (nx < 0 && ends.includes('L')) || (nx > 0 && ends.includes('R')));
    }
    K.roof(c, top - .05, C.roof);
    for (const g of guards[osm] || []) guardHouse(c, ...g);
    if (!gableRoof(c, list, top)) return;
    // 계단실마다 옥탑(승강기 기계실): 흰 상자와 누름대. 근거: kaistside-hanbit-1_180 옥탑 줄.
    for (const uc of cores) {
      // 사진에서 옥탑은 북쪽 면 흰 기둥 바로 위에 붙어 있다: 남쪽 벽에서 7m 안쪽부터 5m 깊이.
      south.box(uc, top - .2, -7.0, 4.6, RISE + 3.4, 5.0, C.pent);
      south.box(uc, top + RISE + 3.2, -6.9, 4.9, .2, 5.2, '#d6d6d1');
    }
  }

  // Hanbit Plaza(OSM 470182342): 지상 6층(1층 상가, 2~6층 띠창), 지하 1층 롯데프레시. 크림색 타일 외벽, 층마다 초록 띠창,
  // 남서 모서리와 북동 모서리에 지붕 위로 솟은 흰 계단실 탑과 초록 유리 세로 띠, 남쪽 면을 덮은 위층 간판들,
  // 난간 벽 위 '한빛프라자' 글자. 근거: kaistside-w470182342-0_0(2026-11-11 남쪽), -1_180(2026-11-11 북쪽),
  // -2_90(2018-01-03 서쪽), -3_270(2026-04-22 동쪽). 점포 이름은 사진에서 읽은 것, 동쪽 점포 이름은 OSM.
  const P = { wall:'#ddd7c6', seam:'#cbc5b3', core:'#eeede8', ribbon:'#4f8676', curtain:'#5c9583', roof:'#9b9d98',
    frame:'#5d6463', base:'#bdb8ab' };
  const PG = 4.2, PS = 3.7, PF = 6, PROOF = PG + PS * (PF - 1), PPAR = 2.6, PTOWER = PROOF + PPAR + 3.6;
  function ribbonWall(e, u0, u1, opts = {}) {
    // 1층 위 층마다 초록 띠창(높이 0.95m, 층 바닥 +1.9m), 사이는 타일 벽
    const y0 = PG, rows = [];
    for (let f = 0; f < PF - 1; f++) rows.push(PG + f * PS + 1.9);
    let lo = y0;
    for (const y of rows) {
      e.quad(u0, u1, lo, y, 0, P.wall, 'stone');
      const n = Math.max(1, Math.round((u1 - u0 - .6) / 1.8)), w = (u1 - u0 - .6) / n;
      for (let i = 0; i < n; i++) e.glass(u0 + .3 + w * (i + .5), y, w, .95, P.ribbon, 'single', false);
      e.quad(u0, u0 + .3, y, y + .95, 0, P.wall, 'stone');
      e.quad(u1 - .3, u1, y, y + .95, 0, P.wall, 'stone');
      lo = y + .95;
    }
    e.quad(u0, u1, lo, PROOF + PPAR, 0, P.wall, 'stone');
    // 타일 세로 줄눈 몇 줄(얕게)
    if (!opts.noSeams) for (let u = u0 + 6; u < u1 - 3; u += 6) e.quad(u - .03, u + .03, PG, PROOF + PPAR, .01, P.seam);
    e.box((u0 + u1) / 2, PROOF + PPAR, .05, u1 - u0, .12, .3, '#e9e6dc');
  }
  // 1층 점포 줄: 칸마다 유리, 틀, 바탕색 간판 띠
  function shops(e, list, inside = '#e8dcc4') {
    for (const [a, b, name, bg, fg] of list) {
      const w = b - a, m = (a + b) / 2;
      e.quad(a, b, 0, .3, 0, '#77786f');
      e.quad(a, b, .3, 3.0, -1.4, inside);
      const n = Math.max(1, Math.round(w / 2.2));
      for (let i = 0; i < n; i++) e.glass(a + w * (i + .5) / n, .3, w / n - .08, 2.7, '#7d9a9c', 'single', false);
      for (let i = 0; i <= n; i++) e.box(a + w * i / n, 0, .03, .08, 3.0, .12, P.frame);
      e.quad(a, b, 3.0, PG, 0, P.base, 'stone');
      if (name) {
        e.box(m, 3.15, .2, w - .2, .9, .16, bg);
        e.sign(name, m, 3.6, Math.min(w * .82, name.length * .85), .6, { paper: bg, ink: fg }, .215);
      }
    }
  }
  const plaza = {
    custom: true, style: 'shop', wall: P.wall, roof: P.roof, glass: P.ribbon, floors: PF, height: PROOF + PPAR, front: 159,
    detail(c) {
      const K = kit(), list = K.edges(c), by = i => list.find(e => e.index === i);
      const S = by(6), E = by(5), N = by(2), W = by(1), SW = by(7), notch = by(0), NE3 = by(3), NE4 = by(4);
      // 남쪽 면(변 6, 동쪽 끝이 u=0): 0..19.8 타일과 간판, 19.8..24.6 초록 커튼월, 24.6..29.4 흰 계단실 탑
      if (S) {
        const L = S.len, cw0 = L - 9.6, cw1 = L - 4.8;
        shops(S, [[0, 4.2, '', '', ''], [4.2, 7.6, '', '', ''], [7.6, 11.0, '', '', ''], [11.0, 14.6, '', '', ''], [14.6, 18.4, '약', '#f4f2ee', '#d8262f'], [18.4, cw0, '', '', '']]);
        // 1층 진열창에 붙은 포스터 색(노랑 둘, 분홍, 흰색) 사진 그대로
        for (const [a, b, col] of [[4.4, 5.9, '#f2c230'], [5.9, 7.4, '#f2c230'], [1.0, 3.2, '#e7b8c4'], [8.0, 10.4, '#f1ece4'], [11.4, 14.0, '#e3c6cf']])
          S.quad(a, b, .9, 2.6, .02, col);
        ribbonWall(S, 0, cw0);
        // 2층 아래 타일 띠의 'LOTTE FRESH B1'
        S.sign('LOTTE FRESH B1', cw0 * .45, PG + 1.0, 7.5, .95, { paper: '#f5f4f0', ink: '#3b3f44' }, .06);
        // 위층 간판(2026-11 사진에서 읽은 글자와 색). 사진 왼쪽(서쪽, 계단실 탑 쪽)부터 층마다 [글자, 바탕, 글자색, 폭].
        // 글자가 안 읽히는 간판은 바탕색만. 6층 동쪽 절반과 5층 동쪽 끝은 간판 없이 타일(사진).
        const boards = {
          6: [['헬스', '#f1ede2', '#8a6a2a', 2.2], ['스크린골프', '#1f7a4a', '#ffffff', 2.4], ['', '#efeee8', '', 6.0]],
          5: [['소아청소년과', '#2b2f3a', '#ffffff', 5.6], ['', '#f0c6c6', '', 5.6], ['', '#e9e7e1', '', 3.2]],
          4.6: [['한의원', '#f6f4ef', '#d34a1f', 5.6], ['수내과', '#2e8b57', '#ffffff', 5.6], ['', '#e9e7e1', '', 2.8], ['', '#5d6ca8', '', 5.0]],
          4: [['', '#ece9e1', '', 3.2], ['방문요양', '#f1c43a', '#3a2a1a', 3.6], ['', '#4f7fae', '', 3.4], ['', '#ece9e1', '', 3.2], ['', '#f2f0ec', '', 3.4], ['', '#ece9e1', '', 3.0]],
          3.55: [['스터디센터', '#2c3550', '#ffffff', 3.6], ['꽃', '#f6f4ef', '#d32f3f', 3.6], ['부동산', '#d8333f', '#ffffff', 3.4], ['', '#ece9e1', '', 3.4], ['', '#f0efea', '', 3.4], ['', '#545a5f', '', 3.0]],
          3: [['', '#ece9e1', '', 3.4], ['', '#f1efe9', '', 3.4], ['', '#e9e6ef', '', 3.4], ['', '#ece9e1', '', 3.2], ['', '#e7e5f0', '', 3.0], ['', '#545a5f', '', 3.0]],
          2.5: [['안경원', '#f2f0ea', '#333333', 3.6], ['', '#ebe7dc', '', 3.4], ['한빛부동산', '#f4f3ee', '#222222', 3.6], ['', '#4a55a0', '', 3.4], ['', '#f1efe9', '', 3.4]],
          2: [['', '#e9e6ef', '', 3.6], ['', '#f1efe9', '', 3.4], ['', '#f1efe9', '', 3.6], ['철물', '#f6f5f1', '#222222', 3.4], ['', '#3a3433', '', 2.2], ['', '#3a3433', '', 2.0]]
        };
        for (const [lvl, row] of Object.entries(boards)) {
          const y = PG + (Number(lvl) - 2) * PS + 2.55;
          let u = cw0 - .5;
          for (const [text, bg, fg, w] of row) {
            if (u - w < .4) break;
            const m = u - w / 2;
            S.box(m, y, .14, w - .15, 1.2, .1, bg);
            if (text) S.sign(text, m, y + .6, Math.min(w * .85, text.length * 1.05), .78, { paper: bg, ink: fg }, .145);
            u -= w;
          }
        }
        // 난간 벽 위 '한빛프라자' 글자(바탕 없음, 짙은 갈회색)
        S.sign('한빛프라자', cw0 * .62, PROOF + 1.2, 10.5, 2.1, { paper: null, ink: '#6a604f' }, .1);
        // 커튼월과 흰 탑
        for (let f = 0; f < 7; f++) glassAt(S, (cw0 + cw1) / 2, .4 + f * 3.75, .35, cw1 - cw0 - .2, 3.65, P.curtain, 'transom');
        S.box((cw0 + cw1) / 2, 0, .35, cw1 - cw0, .4, .35, P.frame); S.box((cw0 + cw1) / 2, PROOF + PPAR - .3, .35, cw1 - cw0, .3, .35, P.frame);
        for (const u of [cw0 + .05, cw1 - .05]) S.box(u, 0, .35, .1, PROOF + PPAR, .35, P.frame);
        S.quad(cw0, cw1, 0, PROOF + PPAR, 0, P.core);
        S.quad(cw1, L, 0, PTOWER, 0, P.core);
        S.box((cw0 + cw1) / 2, 0, .08, cw1 - cw0 + .1, .4, .12, P.frame);
      }
      // 동쪽 면(변 5, 45.8m): 북쪽 끝 4.6m는 흰 탑, 나머지는 띠창. 1층 점포 이름은 OSM.
      if (E) {
        const L = E.len, t0 = L - 4.6;
        shops(E, [[0, 11.0, '초록온누리약국', '#2e8b57', '#ffffff'], [11.0, 22.0, '롯데슈퍼', '#d8262f', '#ffffff'], [22.0, 31.5, '한빛스튜디오', '#f1efe9', '#33383a'], [31.5, t0, '우리은행', '#0067ac', '#ffffff']]);
        ribbonWall(E, 0, t0);
        E.quad(t0, L, 0, PTOWER, 0, P.core);
      }
      // 북쪽 면(변 2): 띠창, 1층 앞 세로 현수막(사진). 북동 모서리 탑(변 3, 4)은 흰 벽과 초록 유리 세로 띠.
      if (N) {
        const L = N.len;
        shops(N, [[0, L, '', '', '']], '#d9d3c4');
        ribbonWall(N, 0, L);
        for (const [u, col] of [[5, '#f1efe8'], [7.2, '#2c5aa0'], [9.0, '#e8c33b'], [10.4, '#1f8fd8'], [12.2, '#2c3b8f'], [14.0, '#f2d23c'], [16.2, '#f3f1eb']])
          N.box(u, .6, .2, 1.6, 4.6, .05, col);
      }
      for (const T of [NE3, NE4]) if (T) {
        T.quad(0, T.len, 0, PTOWER, 0, P.core);
        if (T.len > 5) for (let f = 0; f < 7; f++) T.glass(T.len / 2, .6 + f * 3.75, 1.3, 3.6, P.curtain, 'single', false);
      }
      // 서쪽 면(변 1, 7, 0): 띠창, 남쪽 끝은 흰 탑(LOTTE FRESH 세로 간판). 1층에 붉은 '365' 띠(2018 사진).
      if (W) { shops(W, [[0, W.len, '', '', '']], '#d9d3c4'); ribbonWall(W, 0, W.len); W.box(W.len * .35, 3.1, .2, 6, .8, .1, '#d22d3a'); W.sign('365', W.len * .35, 3.5, 2, .6, { paper: '#d22d3a', ink: '#fff' }, .26); }
      if (SW) {
        const L = SW.len;
        SW.quad(0, 5.0, 0, PTOWER, 0, P.core);
        for (let f = 0; f < 7; f++) SW.glass(5.5, .4 + f * 3.75, .9, 3.6, P.curtain, 'single', false);
        shops(SW, [[6.0, L, '', '', '']], '#d9d3c4'); ribbonWall(SW, 6.0, L, { noSeams: true });
        SW.quad(5.0, 6.0, 0, PROOF + PPAR, 0, P.core);
        SW.box(3.0, 7.0, .3, 1.3, 12.0, .2, '#f5f5f2');
        [...'LOTTEFRESH'].forEach((ch, i) => SW.sign(ch, 3.0, 18.2 - i * 1.1, .9, .9, { paper: null, ink: '#c8202c' }, .42));
      }
      if (notch) { notch.quad(0, notch.len, 0, PROOF + PPAR, 0, P.wall, 'stone'); }
      K.roof(c, PROOF, P.roof);
      // 지붕 위로 솟은 탑의 윗면과 기계실
      if (S) { const L = S.len; S.box(L - 2.4, PROOF, -.01, 4.8, PTOWER - PROOF, 6.0, P.core); S.box(L - 2.4, PTOWER, .05, 5.0, .25, 6.2, '#dcdad3'); }
      if (NE4) NE4.box(NE4.len / 2, PROOF, -.01, NE4.len, PTOWER - PROOF, 5.5, P.core);
      if (NE4) NE4.box(NE4.len / 2, PTOWER, .05, NE4.len + .2, .25, 5.7, '#dcdad3');
    }
  };
  area['osm:470182342'] = plaza;

  for (const row of blocks) {
    const F = row[2];
    area['osm:' + row[0]] = {
      custom: true, style: 'tower', wall: C.wall, roof: C.roof, glass: C.glass, trim: C.slab,
      floors: F, height: PL + F * ST + PAR, front: 159,
      detail: c => hanbitBlock(c, row)
    };
  }
})();
