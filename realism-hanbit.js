// 캠퍼스 밖 한빛아파트(어은동, 1992년 준공, 34개 동) 입면 기록. 근거는 docs/realism/kaist-surroundings/hanbit.md.
// 모든 동이 같은 유형(계단식 판상형, 남남동 발코니)이라 동 유형 함수 하나를 osm 목록에 적용한다.
(() => {
  const area = (window.KAIST_REALISM ||= {})['hanbit'] = {};
  const kit = () => window.KaistDistrictKit;
  // [osm, 동 번호, 지상 층수(OSM building:levels), 동 끝벽 글씨를 쓸 끝('L' 정면 왼쪽, 'R' 오른쪽)]
  // 여러 조각으로 나뉜 동(119~138동 등)은 양 끝 조각에만 글씨를 쓴다. 이름 없는 두 조각은 110동의 양 날개.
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
  const C = {
    wall:'#ecebe3', band:'#f3f2ec', soffit:'#c9c8c0', fin:'#dcdbd2', plinth:'#9a9389', roof:'#8a9e8c',
    core:'#e7e6de', pent:'#e2e1d8', glass:'#7f979d', stairGlass:'#7d9094', door:'#5b6a6c',
    canopy:'#d6d5cc', ink:'#4f585b', accent:'#3f6f8f', unit:'#d9dad3'
  };
  const PL = .9, ST = 2.7, PAR = 1.2; // 1층 바닥 높이, 층고, 옥상 난간
  const hash = (s, i) => { let n = 7; for (const ch of String(s)) n = (Math.imul(n, 31) + ch.charCodeAt(0)) >>> 0;
    n = (Math.imul(n ^ (i * 2654435761), 1597334677) >>> 0); return (n % 1000) / 1000; };
  // 수평 면(띠의 윗면, 아랫면): u0..u1, 벽에서 o0..o1 바깥
  const flat = (e, u0, u1, y, o0, o1, col) =>
    e.c.face([e.at(u0, y, o0), e.at(u1, y, o0), e.at(u1, y, o1), e.at(u0, y, o1)], col, 'paint');
  // 창 구멍(열 단위)을 남기고 벽을 채운다. cols: [[u0,u1]] 모든 층에 같은 자리, 창은 층마다 [sill, head].
  function windowGrid(e, cols, y0, y1, floors, sill, head, wall, fin = 'paint') {
    const list = cols.slice().sort((a, b) => a[0] - b[0]);
    let last = 0;
    for (const [a, b] of list) { e.quad(last, a, y0, y1, 0, wall, fin); last = b; }
    e.quad(last, e.len, y0, y1, 0, wall, fin);
    // 창 사이 층 띠: 아래 끝, 층과 층 사이, 위 끝
    const span = (lo, hi) => { for (const [a, b] of list) e.quad(a, b, lo, hi, 0, wall, fin); };
    span(y0, floors[0] + sill);
    for (let f = 0; f < floors.length; f++) span(floors[f] + head, f + 1 < floors.length ? floors[f + 1] + sill : y1);
  }

  // 남쪽 발코니 면: 세대마다 거실창과 안방창, 층마다 난간 판 띠(슬래브 포함), 세대 경계 벽 날개.
  function balconyFace(e, F, roofY, top, id) {
    if (e.len < 4) { e.quad(0, e.len, 0, top, 0, C.wall); return; }
    const n = Math.max(2, 2 * Math.round(e.len / 20.4)), uw = e.len / n;
    const floors = Array.from({ length: F }, (_, f) => PL + f * ST);
    const cols = [];
    for (let k = 0; k < n; k++) {
      const a = k * uw + .4, b = (k + 1) * uw - .4, inner = b - a - .55, wl = inner * .58;
      // 세대 안에서 거실 쪽이 계단실(가운데) 반대편에 오도록 좌우를 바꾼다.
      if (k % 2 === 0) cols.push([a, a + wl, 'triple'], [a + wl + .55, b, 'pair']);
      else cols.push([a, b - wl - .55, 'pair'], [b - wl, b, 'triple']);
    }
    const sill = .95, head = 2.5;
    e.quad(0, e.len, 0, PL - .2, 0, C.plinth, 'stone');
    windowGrid(e, cols, PL - .2, roofY - .2, floors, sill, head, C.wall);
    for (const y of floors) for (const [a, b, sash] of cols) e.glass((a + b) / 2, y + sill, b - a, head - sill, C.glass, sash, true);
    // 층마다 앞으로 18cm 나온 슬래브와 난간 판(한 장), 옥상 난간도 같은 띠로.
    const out = .18;
    for (const y of floors.concat([roofY])) {
      const lo = y - .2, hi = y === roofY ? top : y + sill;
      e.quad(0, e.len, lo, hi, out, C.band);
      flat(e, 0, e.len, lo, 0, out, C.soffit);
      flat(e, 0, e.len, hi, 0, out, C.band);
      e.box(e.len / 2, hi - .07, out + .02, e.len, .07, .04, C.unit); // 난간 위 누름대 그림자 선
    }
    // 세대 경계와 양 끝의 벽 날개(전 층 한 장)
    for (let k = 0; k <= n; k++) {
      const u = Math.min(e.len - .17, Math.max(.17, k * uw));
      e.box(u, PL - .2, .62, k % n ? .32 : .36, top - PL + .2, .62, C.fin);
    }
    // 난간에 내건 실외기(일부 세대)
    for (let f = 0; f < F; f++) for (let k = 0; k < n; k++) {
      if (hash(id, f * 31 + k) > .14) continue;
      const u = k * uw + uw * (k % 2 ? .3 : .7);
      e.box(u, floors[f] + .25, out + .42, .82, .62, .3, '#dcddd7');
    }
  }

  // 북쪽 계단실 면: 두 세대마다 계단실(층 사이 창, 1층 현관과 차양), 세대마다 방창과 부엌창.
  function stairFace(e, F, roofY, top, id) {
    if (e.len < 4) { e.quad(0, e.len, 0, top, 0, C.wall); return; }
    const n = Math.max(2, 2 * Math.round(e.len / 20.4)), uw = e.len / n;
    const floors = Array.from({ length: F }, (_, f) => PL + f * ST);
    const cols = [], cores = [];
    for (let k = 0; k < n; k += 2) cores.push((k + 1) * uw);
    for (let k = 0; k < n; k++) {
      const a = k * uw, left = k % 2 === 0; // 왼쪽 세대는 계단실이 오른쪽 끝
      const bed = left ? a + uw * .30 : a + uw * .70, kitchen = left ? a + uw * .66 : a + uw * .34;
      cols.push([bed - .8, bed + .8], [kitchen - .6, kitchen + .6]);
    }
    const sill = .95, head = 2.15;
    e.quad(0, e.len, 0, PL - .2, 0, C.plinth, 'stone');
    windowGrid(e, cols, PL - .2, top, floors, sill, head, C.wall);
    for (const y of floors) for (const [a, b] of cols) e.glass((a + b) / 2, y + sill, b - a, head - sill, C.glass, 'pair', true);
    // 층마다 슬래브 끝 선(벽에서 4cm)
    for (const y of floors.slice(1)) e.quad(0, e.len, y - .14, y + .02, .04, C.unit);
    // 계단실: 바깥으로 1.1m 나온 탑. 층 사이 참마다 창 한 줄, 지붕 위로 승강기 기계실.
    const cw = 3.0, co = 1.1, pent = 3.2;
    for (const uc of cores) {
      const a = uc - cw / 2, b = uc + cw / 2, ww = 1.2;
      // 앞면: 창 열 좌우 기둥, 1층 현관 유리문, 층마다 계단참 창과 그 사이 띠
      e.quad(a, uc - ww / 2, 0, top + pent, co, C.core);
      e.quad(uc + ww / 2, b, 0, top + pent, co, C.core);
      const land = floors.map(y => y + 1.6);
      let last = 2.25;
      e.glass(uc, .02, ww, 2.2, C.door, 'pair', false);
      for (let f = 0; f < F; f++) {
        e.quad(uc - ww / 2, uc + ww / 2, last, land[f], co, C.core);
        e.glass(uc, land[f], ww, 1.0, C.stairGlass, 'pair', false);
        last = land[f] + 1.0;
      }
      e.quad(uc - ww / 2, uc + ww / 2, last, top + pent, co, C.core);
      // 옆면, 지붕 위 기계실 몸체(계단실 뒤로 벽 안쪽까지)와 누름대
      for (const u of [a, b]) e.c.face([e.at(u, 0, 0), e.at(u, 0, co), e.at(u, top + pent, co), e.at(u, top + pent, 0)], C.core, 'paint');
      e.box(uc, roofY, -.02, 4.2, top + pent - roofY, 4.2, C.pent);
      e.box(uc, top + pent, co + .06, cw + .2, .18, co + 4.3, C.unit);
      // 현관 차양과 디딤판
      e.box(uc, 2.25, co + 1.5, 3.8, .2, 1.5, C.canopy);
      e.box(uc, -.3, co + 1.6, 3.4, .45, 1.6, '#b8b4aa', 'stone');
    }
  }

  // 끝벽: 기단, 끝 세대 방창 한 줄, 위쪽에 '한빛'과 동 번호.
  function endWall(e, F, roofY, top, label, signed) {
    const floors = Array.from({ length: F }, (_, f) => PL + f * ST);
    e.quad(0, e.len, 0, PL - .2, 0, C.plinth, 'stone');
    if (e.len >= 9) {
      const col = [[e.len * .22 - .45, e.len * .22 + .45]];
      windowGrid(e, col, PL - .2, top, floors, 1.0, 2.1, C.wall);
      for (const y of floors) e.glass(col[0][0] + .45, y + 1.0, .9, 1.1, C.glass, 'single', true);
    } else e.quad(0, e.len, PL - .2, top, 0, C.wall);
    if (!signed || e.len < 7) return;
    const u = e.len * .58, w = Math.min(e.len * .62, 8);
    e.sign('한빛', u, top - 3.0, w, 2.6, { paper: null, ink: C.accent }, .05);
    e.sign(String(label), u, top - 7.0, w, 4.0, { paper: null, ink: C.ink }, .05);
  }

  function hanbitBlock(c, [osm, label, F, ends]) {
    const K = kit(), roofY = PL + F * ST, top = roofY + PAR;
    for (const e of K.edges(c)) {
      const [nx, nz] = e.n;
      if (nz < -.7) balconyFace(e, F, roofY, top, osm + ':' + e.index);
      else if (nz > .7) stairFace(e, F, roofY, top, osm);
      else endWall(e, F, roofY, top, label, (nx < 0 && ends.includes('L')) || (nx > 0 && ends.includes('R')));
    }
    K.roof(c, roofY, C.roof);
  }

  // 한빛 단지 북동쪽 상가 'Hanbit Plaza'(OSM 470182342): 3층, 어은로 쪽(정면 변 5, 45.8m)에 점포가 늘어선다.
  // 점포 이름은 OSM. 짙은 회색 벽과 위층 창 자리(2층 27~30%, 64~80%, 3층 62~85%)는 거리뷰 자동 판독
  // (street-elevations.js, 장면 9gPIOJh6EqcRdcudVOr2zQ, 2026-04-22)을 따랐고, 점포 순서와 폭은 추정.
  area['osm:470182342'] = {
    custom: true, style: 'shop', wall: '#706f70', roof: '#8d938d', glass: '#5d757b', floors: 3, height: 11.4, front: 69,
    detail(c) {
      const K = kit();
      const tenants = [['롯데슈퍼', 0, .44, '#d8262f', '#ffffff'], ['우리은행', .44, .66, '#0067ac', '#ffffff'],
        ['초록온누리약국', .66, .84, '#2e8b57', '#ffffff'], ['한빛스튜디오', .84, 1, '#f1efe9', '#33383a']];
      const r = K.facade(c, { floors: 3, ground: 4.0, parapet: 1.0, wall: '#706f70', trim: '#8b8a86', fin: 'panel',
        glass: '#5d757b', roof: '#8d938d', coping: '#d2d0c8',
        all: { bay: 3.3, win: [.62, .28, .84] },
        edges: { 5: { rows: { 1: [[.27, .30], [.64, .80]], 2: [[.62, .85]] }, sills: false,
          shop: { from: .4, to: 45.4, sign: '#3f4142', glass: '#4f6467', frame: '#4a4f51', bays: 16, door: false } } } });
      const front = r.edges.find(e => e.index === 5);
      if (!front) return;
      for (const [name, a, b, bg, ink] of tenants) {
        const u0 = .4 + a * 45, u1 = .4 + b * 45, mid = (u0 + u1) / 2, w = u1 - u0;
        front.box(mid, 2.95, .44, w - .3, .95, .04, bg);
        front.sign(name, mid, 3.42, Math.min(w * .8, name.length * .95), .72, { paper: bg, ink }, .465);
        front.box(mid - .5, .05, .04, .05, 2.2, .04, '#c9c9c4');
        front.box(mid + .5, .05, .04, .05, 2.2, .04, '#c9c9c4');
      }
    }
  };

  for (const row of blocks) {
    const F = row[2];
    area['osm:' + row[0]] = {
      custom: true, style: 'tower', wall: C.wall, roof: C.roof, glass: C.glass, trim: C.band,
      floors: F, height: PL + F * ST + PAR, front: 159,
      detail: c => hanbitBlock(c, row)
    };
  }
})();
