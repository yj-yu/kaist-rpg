// 캠퍼스 밖 궁동 동쪽(대학로151번길 로데오거리, 궁동로18번길, 대학로155번길) 건물별 입면 기록.
// 근거(건축물대장 요약, 거리뷰 장면과 촬영일, 추정 여부)는 docs/realism/kaist-surroundings/gung-east.md.
// 좌표: kit.edges(c)의 변 도구 e를 쓴다. u는 윤곽 꼭짓점 i에서 i+1로 0..len, out은 바깥(+).
// 기록의 가로 위치는 길에서 벽을 바라볼 때 왼쪽 0, 오른쪽 1 비율(street-elevations의 점포 구간과 같은 방향)이다.
(() => {
  const area = (window.KAIST_REALISM ||= {}).gungEast = {};
  const kit = window.KaistDistrictKit;

  // ---------- 작은 도구 ----------
  const hash = s => { let h = 2166136261; for (const ch of String(s)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return (h >>> 0) / 4294967296; };
  const V = (e, f) => e.len * (1 - f); // 왼쪽 비율 f를 변 좌표 u로
  // 벽에 붙은 상자(뒤쪽 면 생략, 재질이 양면이라 앞, 옆, 위, 아래 다섯 면이면 충분하다).
  function block(e, u, y, out, w, h, d, col, fin = 'paint') {
    if (w <= 0 || h <= 0 || d <= 0) return;
    const l = u - w / 2, r = u + w / 2, f = out, k = out - d, t = y + h, P = e.at, c = e.c;
    c.face([P(l, y, f), P(r, y, f), P(r, t, f), P(l, t, f)], col, fin);
    c.face([P(r, y, f), P(r, y, k), P(r, t, k), P(r, t, f)], col, fin);
    c.face([P(l, y, k), P(l, y, f), P(l, t, f), P(l, t, k)], col, fin);
    c.face([P(l, t, f), P(r, t, f), P(r, t, k), P(l, t, k)], col, fin);
    c.face([P(l, y, k), P(r, y, k), P(r, y, f), P(l, y, f)], col, fin);
  }
  // 간판 글자. y는 글자 띠 가운데. paper:null이면 바탕 없이 글자만.
  function text(e, words, u, y, w, h, ink, paper = null, out = .02, normal = e.n) {
    const [x, , z] = e.at(u, 0, out);
    e.c.sign(words, x, y, z, w, h, { paper, ink }, normal);
  }
  // 상호 색. 실제 상표 색을 아는 곳만 기록에 적고, 나머지는 이름에서 고른 흔한 간판 배색.
  const signPalette = [
    ['#b8262f', '#ffffff'], ['#1f3f74', '#ffffff'], ['#f2c230', '#2a2a2a'], ['#2e6b3f', '#ffffff'],
    ['#1d1d1f', '#f5d04a'], ['#ffffff', '#c22f2f'], ['#ef7d22', '#ffffff'], ['#5a2f7a', '#ffffff'],
    ['#ffffff', '#1f3f74'], ['#0f7f8c', '#ffffff'], ['#2a2a2a', '#ffffff'], ['#d94f8a', '#ffffff']];
  const brand = name => signPalette[Math.floor(hash(name) * signPalette.length)];

  // 변의 바깥 방향을 지도(월드) 방위로. c.polygon은 정면 기준 지역 좌표라 kit의 e.name과 다르다.
  function compass(c, e) {
    const o = c.localPoint(0, 0), ax = c.localPoint(1, 0), az = c.localPoint(0, 1);
    const wx = e.n[0] * (ax[0] - o[0]) + e.n[1] * (ax[1] - o[1]), wz = e.n[0] * (az[0] - o[0]) + e.n[1] * (az[1] - o[1]);
    return Math.abs(wx) > Math.abs(wz) ? (wx > 0 ? 'E' : 'W') : (wz > 0 ? 'S' : 'N');
  }
  // 한 층 높이의 벽을 창 구멍을 남기고 채운다. ops: [{u,w,sill,head}] (u 가운데)
  const wallRow = (e, y0, y1, ops, col, fin) => kit.wallWithOpenings(e, y0, y1, ops, col, fin);

  // 가게 안 색: 상호로 대강 가른다(편의점은 진열대, 음식점은 카운터와 식탁)
  function interiorFor(name = '') {
    if (/emart|이마트|씨유|CU|세븐|마트|편의|약국|옵티컬|안경|통신|네일|뷰티|헤어/i.test(name))
      return { kind: 'shelf', back: '#c9c8c0', floor: '#8f8d87', ceil: '#d9d8d0', goods: ['#c96a5a', '#7f9cc0', '#d8c27a', '#8fb08a'] };
    if (/커피|카페|빙수|다방|베이커리|와플|디저트|공차/i.test(name))
      return { kind: 'cafe', back: '#a8916f', floor: '#6b5440', ceil: '#3a3532', side: '#9c8566', counter: '#5a4535', menu: '#2c2a28', table: '#7a5a40' };
    return { kind: 'eat', back: '#b5a58c', floor: '#756d64', ceil: '#cfc9bd', side: '#a8987f', counter: '#b08a64', menu: '#4a403a', table: '#a07a55' };
  }
  // ---------- 1층 상가 한 칸 ----------
  // s: {name, paper, ink, awning, glass, frame, door:'l'|'r'|'c'|false, shutter, sub}
  function storefront(e, u0, u1, G, s) {
    const w = u1 - u0; if (w < .6) return;
    const fh = s.fh ?? Math.min(1.15, G * .27), top = G - .12, fb = top - fh, gt = fb - .08;
    const frame = s.frame || '#2f3335', glass = s.glass || '#40555a';
    // 진열창 안쪽: 유리 대신 실제 깊이(2.4m)의 가게 안을 만들어 밖에서 보이게 한다.
    // 바닥, 뒷벽, 천장, 옆벽, 천장 조명 띠, 뒷벽 진열대나 주방 카운터. 입면 그늘(shadeBuilding)이 천장 아래를 어둡게 한다.
    const D = s.depth ?? 2.4, P = e.at, c = e.c, room = s.room || interiorFor(s.name);
    e.quad(u0, u1, 0, .25, .02, s.kick || '#55585a', 'stone');
    e.quad(u0, u1, .02, gt, -D, room.back, 'paint');
    c.face([P(u0, .03, 0), P(u1, .03, 0), P(u1, .03, -D), P(u0, .03, -D)], room.floor, 'paint');
    c.face([P(u0, gt, 0), P(u1, gt, 0), P(u1, gt, -D), P(u0, gt, -D)], room.ceil, 'paint');
    for (const u of [u0, u1]) c.face([P(u, 0, 0), P(u, 0, -D), P(u, gt, -D), P(u, gt, 0)], room.side || room.back, 'paint');
    for (let k = 0; k < 2; k++) c.face([P(u0 + .3, gt - .02, -.5 - k * 1.1), P(u1 - .3, gt - .02, -.5 - k * 1.1), P(u1 - .3, gt - .02, -.7 - k * 1.1), P(u0 + .3, gt - .02, -.7 - k * 1.1)], '#fbfaf2', 'paint');
    if (room.kind === 'shelf') {
      block(e, (u0 + u1) / 2, 0, -D + .5, w - .4, 1.9, .45, '#c4c4be');
      const m = Math.max(1, Math.round((w - .5) / .9));
      room.goods.forEach((g, k) => { for (let j = 0; j < m; j++) if ((j + k) % 3) e.quad(u0 + .25 + (w - .5) * j / m + .05, u0 + .25 + (w - .5) * (j + 1) / m - .05, .35 + k * .42, .62 + k * .42, -D + .51, room.goods[(j + k) % room.goods.length], 'paint'); });
    } else {
      block(e, (u0 + u1) / 2, 0, -D + .9, w * .7, 1.05, .6, room.counter);
      const mw = Math.min(1.6, w * .4); e.quad((u0 + u1) / 2 - mw / 2, (u0 + u1) / 2 + mw / 2, 1.6, 2.15, -D + .01, room.menu, 'paint');
      if (w > 2.4) for (let k = 0; k < Math.floor(w / 1.6); k++) block(e, u0 + .8 + k * 1.6, 0, -.6, .7, .72, .7, room.table);
    }
    // 유리 윗부분에 비친 간판 그늘(얇은 어두운 띠)
    e.quad(u0, u1, gt - .35, gt, -.03, '#3b4446', 'glass');
    // 창틀(알루미늄 기둥과 가로대), 문
    const n = Math.max(1, Math.round(w / 1.75)), door = s.door ?? 'c';
    const di = door === false ? -1 : door === 'l' ? n - 1 : door === 'r' ? 0 : Math.floor(n / 2);
    for (let j = 0; j < n; j++) if (j !== di) block(e, u0 + w * (j + .5) / n, .25, .03, w / n, .06, .08, frame);
    if (di >= 0) {
      const du = u0 + w * (di + .5) / n;
      e.quad(du - w / n / 2 + .06, du + w / n / 2 - .06, .02, 2.2, -.04, '#2d3a3d', 'glass');
      block(e, du, 2.2, .03, w / n, .07, .08, frame);
      for (const k of [-.09, .09]) block(e, du + k, .95, .05, .035, .55, .04, '#c9cbc6');
    }
    for (let j = 0; j <= n; j++) block(e, u0 + w * j / n, 0, .05, .08, gt, .1, frame);
    e.quad(u0, u1, gt, fb, 0, frame, 'paint');
    // 간판: 벽에서 30cm 나온 상자 간판과 글자
    if (s.name !== false) {
      const paper = s.paper || '#f2f0ea', ink = s.ink || '#222';
      block(e, (u0 + u1) / 2, fb + .04, .32, w - .06, fh - .08, .3, paper, 'paint');
      if (s.name) text(e, s.name, (u0 + u1) / 2, fb + fh / 2, Math.min(w * .86, s.name.length * fh * .95), fh * .72, ink, null, .335);
      if (s.sub) text(e, s.sub, (u0 + u1) / 2, gt - .32, Math.min(w * .7, s.sub.length * .32), .34, '#f5f3ee', null, .06);
    }
    if (s.awning) {
      const y = fb - .02, d = s.awningDepth || 1.1, P = e.at;
      e.c.face([P(u0, y, .05), P(u1, y, .05), P(u1, y - .45, d), P(u0, y - .45, d)], s.awning, 'paint');
      e.quad(u0, u1, y - .72, y - .45, d, s.awning, 'paint');
    }
  }

  // ---------- 층 입면 유형 ----------
  // 띠창: 90년대 근생의 가로로 긴 알루미늄 창. 양끝 기둥 pier, 창대 높이 sill, 창 높이 win.
  function stripFloor(e, y0, S, o) {
    const pier = o.pier ?? .7, sill = o.sill ?? 1.0, win = o.win ?? 1.75;
    const a = pier, b = e.len - pier; if (b - a < 1) return punchedFloor(e, y0, S, o);
    wallRow(e, y0, y0 + S, [{ u: (a + b) / 2, w: b - a, sill, head: sill + win }], o.wall, o.fin);
    const n = Math.max(1, Math.round((b - a) / (o.pane || 1.45)));
    for (let j = 0; j < n; j++) e.glass(a + (b - a) * (j + .5) / n, y0 + sill, (b - a) / n, win, o.glass, o.sash || 'pair', true);
    if (o.spandrel) e.quad(0, e.len, y0 - .02, y0 + sill, .03, o.spandrel, o.spandrelFin || 'panel');
  }
  // 낱창: 같은 간격의 창. bay(칸 폭), ratio(창 폭 비율)
  function punchedFloor(e, y0, S, o) {
    const bays = Math.max(1, Math.round(e.len / (o.bay || 3.2))), ratio = o.ratio ?? .5;
    const sill = o.sill ?? 1.0, win = o.win ?? 1.45, ops = [];
    for (let j = 0; j < bays; j++) ops.push({ u: e.len * (j + .5) / bays, w: e.len / bays * ratio, sill, head: sill + win });
    wallRow(e, y0, y0 + S, ops, o.wall, o.fin);
    for (const q of ops) {
      e.glass(q.u, y0 + sill, q.w, win, o.glass, o.sash || 'pair', true);
      e.quad(q.u - q.w / 2 - .05, q.u + q.w / 2 + .05, y0 + sill - .08, y0 + sill, .06, o.trim || '#c9c6bd', 'paint');
    }
  }
  // 유리 커튼월(2010년대 근생): 층마다 통유리와 알루미늄 패널 띠
  function curtainFloor(e, y0, S, o) {
    const pier = o.pier ?? .45, a = pier, b = e.len - pier;
    wallRow(e, y0, y0 + S, [{ u: (a + b) / 2, w: b - a, sill: .55, head: S - .15 }], o.wall, o.fin);
    const n = Math.max(1, Math.round((b - a) / 1.3));
    for (let j = 0; j < n; j++) e.glass(a + (b - a) * (j + .5) / n, y0 + .55, (b - a) / n, S - .7, o.glass, 'transom', true);
    e.quad(a, b, y0 - .05, y0 + .55, .04, o.spandrel || '#4b5458', 'panel');
  }
  const floorTypes = { strip: stripFloor, punched: punchedFloor, curtain: curtainFloor };

  // 위층 임차 간판: 창 아래 띠에 가로 간판, 또는 유리에 붙인 글자
  function tenantSign(e, y0, S, o, name, f, mode) {
    const [paper, ink] = o.tenantColors?.[f] || brand(name);
    const w = Math.min(e.len * .82, name.length * .78 + 1.2), u = o.tenantAt != null ? V(e, o.tenantAt) : e.len / 2;
    if (mode === 'glass') {
      // 유리에 붙인 시트 글자: 창 높이의 절반 정도로 크게
      // 유리에 붙인 시트: 상호 색 바탕에 글자, 창 높이의 절반 남짓
      const h = Math.min(1.0, (o.win ?? 1.75) * .55);
      text(e, name, u, y0 + (o.sill ?? 1) + (o.win ?? 1.75) * .5, Math.min(e.len * .8, name.length * h * 1.0), h, ink, paper, .03);
    } else {
      const h = Math.min(.82, (o.sill ?? 1) - .15);
      block(e, u, y0 + (o.sill ?? 1) - h - .06, .16, w, h, .14, paper, 'paint');
      text(e, name, u, y0 + (o.sill ?? 1) - .06 - h / 2, w * .9, h * .75, ink, null, .165);
    }
  }
  // 돌출 세로 간판: 위층 임차인 이름을 층마다 칸을 나눠 세로로 쓴다(양면)
  function bladeSign(e, at, y0, y1, names, o) {
    const u = V(e, at), out = 1.05, d = .85, n = names.length; if (!n) return;
    block(e, u, y0, out, .26, y1 - y0, d, '#2b2d30');
    const seg = (y1 - y0 - .2) / n;
    names.forEach((name, i) => {
      const [paper, ink] = brand(name), b = y1 - .1 - seg * (i + 1);
      block(e, u, b + .05, out + .015, .3, seg - .1, d - .06, paper);
      const chars = [...name.replace(/\s/g, '')].slice(0, Math.min(4, Math.max(2, Math.floor((seg - .2) / .5)))), step = (seg - .2) / chars.length;
      chars.forEach((ch, k) => {
        const y = b + seg - .15 - step * (k + .5);
        for (const s of [1, -1]) {
          const [x, , z] = e.at(u + s * .16, 0, out - d / 2 + .02);
          e.c.sign(ch, x, y, z, .62, Math.min(.5, step * .95), { paper: null, ink }, [e.dir[0] * s, e.dir[1] * s]);
        }
      });
    });
  }

  // ---------- 근린생활시설(상가 건물) 한 채 ----------
  // o.streets: {변번호: {stores:[[왼쪽비율0,1,{name,...}]], entry:[0,1], floor:'strip'|'punched'|'curtain', tenants:'band'|'glass', blade:비율}}
  // o.party: 맞벽 변번호 배열(창 없이 칠한 콘크리트), 나머지 변은 뒷면(작은 낱창, 실외기)
  function commercial(o) {
    const G = o.ground ?? 4.2, S = o.story ?? 3.3, P = o.parapet ?? 1.0, F = o.floors;
    const height = G + S * (F - 1) + P;
    return {
      custom: true, style: 'stone', wall: o.wall, roof: o.roof || '#8f938f', glass: o.glass || '#536b70', trim: o.trim || '#c9c6bd',
      floors: F, height, front: o.front, anchor: o.anchor,
      detail(c) {
        const edges = kit.edges(c), roofY = G + S * (F - 1);
        const look = { wall: o.wall, fin: o.fin || 'stone', glass: o.glass || '#536b70', trim: o.trim, ...o.upper };
        for (const e of edges) {
          const dir = compass(c, e), st = o.streets[dir], party = o.party?.includes(dir);
          if (st) {
            const L = { ...look, ...st };
            // 1층: 기둥과 상가, 계단실 출입구
            const cuts = [...(st.stores || []).map(([a, b, s]) => [V(e, b), V(e, a), s])];
            if (st.entry) cuts.push([V(e, st.entry[1]), V(e, st.entry[0]), 'entry']);
            cuts.sort((p, q) => p[0] - q[0]);
            let last = 0;
            const baseCol = st.base || o.base || L.wall, baseFin = st.baseFin || o.baseFin || L.fin;
            for (const [a, b, s] of cuts) {
              e.quad(last, a, 0, G, 0, baseCol, baseFin);
              if (s === 'entry') {
                e.quad(a, b, 2.45, G, 0, baseCol, baseFin);
                e.glass((a + b) / 2, .02, b - a - .1, 2.4, '#3c4d52', 'pair', false);
                block(e, (a + b) / 2, 2.5, .25, b - a + .3, .12, .3, '#d8d6cf');
                if (o.name) text(e, o.name, (a + b) / 2, 2.95, Math.min(b - a + .6, o.name.length * .4), .36, '#2b2b2b', '#e9e6dc', .03);
              } else storefront(e, a, b, G, s);
              last = b;
            }
            e.quad(last, e.len, 0, G, 0, baseCol, baseFin);
            // 1층과 2층 사이 띠
            e.quad(0, e.len, G - .12, G + .02, .05, o.belt || L.trim || '#bdb9b0', 'paint');
            // 위층
            const ft = floorTypes[st.floor || o.floor || 'strip'];
            const tenants = o.tenants || {};
            for (let f = 2; f <= F; f++) {
              const y0 = G + S * (f - 2);
              ft(e, y0, S, L);
              if (tenants[f] && st.tenants !== false && e.len > 5) tenantSign(e, y0, S, L, tenants[f], f, (st.tenants || (f % 2 ? 'glass' : 'band')));
            }
            if (st.blade != null && F > 2) bladeSign(e, st.blade, G + .4, roofY - .2, Object.entries(tenants).sort((a, b) => a[0] - b[0]).map(t => t[1]).slice(0, 4), L);
            // 난간벽과 두겁
            e.quad(0, e.len, roofY, roofY + P, 0, o.parapetCol || L.wall, L.fin);
            block(e, e.len / 2, roofY + P, .06, e.len + .1, .1, .36, o.coping || '#d9d7d0');
            // 상가 건물 옥상 광고판 틀 등은 기록에 있을 때만
          } else {
            const col = party ? (o.partyCol || '#c9c5bb') : (o.backCol || o.partyCol || '#cfcbc1');
            if (party || e.len < 3) e.quad(0, e.len, 0, roofY + P, 0, col, 'paint');
            else {
              e.quad(0, e.len, 0, G, 0, col, 'paint');
              for (let f = 2; f <= F; f++) punchedFloor(e, G + S * (f - 2), S, { wall: col, fin: 'paint', glass: look.glass, bay: 4.2, ratio: .34, sill: 1.1, win: 1.2, sash: 'single', trim: '#bdb9b0' });
              e.quad(0, e.len, roofY, roofY + P, 0, col, 'paint');
              // 실외기 몇 대
              const k = Math.floor(hash(o.name || o.floors + e.len) * 3) + 1;
              for (let j = 0; j < k && F > 2; j++) kit.condenser(e, e.len * (j + 1) / (k + 1), G + S * (j % (F - 1)) + .2, .35);
            }
            block(e, e.len / 2, roofY + P, .06, e.len + .1, .1, .36, o.coping || '#d9d7d0');
          }
        }
        kit.roof(c, roofY + .02, o.roofCol || '#8f938f');
        // 옥상: 계단실 옥탑, 물탱크, 실외기
        const box = c.polygon.reduce((a, [x, z]) => [Math.min(a[0], x), Math.min(a[1], z), Math.max(a[2], x), Math.max(a[3], z)], [1e9, 1e9, -1e9, -1e9]);
        const r = o.rooftop || {}, ox = r.x ?? .7, oz = r.z ?? .7;
        const px = box[0] + (box[2] - box[0]) * ox, pz = box[1] + (box[3] - box[1]) * oz;
        c.box(px, roofY, pz, r.w || 4.2, r.h || 3.0, r.d || 5.2, r.col || o.partyCol || '#d3cfc5', 'paint');
        c.box(px, roofY + (r.h || 3.0), pz, (r.w || 4.2) + .3, .15, (r.d || 5.2) + .3, '#9d9f9a', 'paint');
        if (r.tank !== false) kit.tank(c, px - (r.w || 4.2) / 2 - 1.3, roofY, pz, .9, 1.7, r.tankCol || '#b9c0c4');
      }
    };
  }

  // ---------- 다세대, 다가구(원룸) 한 채 ----------
  // 필로티 주차, 외장(타일, 벽돌, 드라이비트), 계단실 유리 띠, 옥탑, 난간
  function villa(o) {
    const G = o.piloti ? 2.6 : 3.0, S = o.story ?? 2.85, P = .9, F = o.floors;
    const height = G + S * (F - 1) + P + (o.roofGable ? 1.6 : 0);
    return {
      custom: true, style: 'brick', wall: o.wall, roof: '#8f938f', glass: o.glass || '#5b7178', floors: F, height, front: o.front,
      detail(c) {
        const edges = kit.edges(c), roofY = G + S * (F - 1);
        let gas = false;
        for (const e of edges) {
          const dir = compass(c, e), isFront = dir === o.street, side = !isFront && (o.sides ? o.sides.includes(dir) : !o.party?.includes(dir)) && e.len > 2.5;
          const wall = isFront ? o.wall : (o.sideWall || o.wall), fin = isFront ? o.fin : (o.sideFin || o.fin);
          // 1층
          if (o.piloti && (isFront || side)) {
            const n = Math.max(2, Math.round(e.len / 5) + 1);
            for (let i = 0; i < n; i++) block(e, Math.min(e.len - .25, Math.max(.25, e.len * i / (n - 1))), 0, .02, .45, G, .45, o.pier || '#bdb8ad', 'stone');
            e.quad(0, e.len, 0, G, -4.5, '#585a58', 'paint');
            e.quad(0, e.len, G - .4, G, .02, wall, fin);
          } else if (isFront && o.shop) {
            const [a, b, s] = o.shop;
            e.quad(0, V(e, b), 0, G, 0, wall, fin); e.quad(V(e, a), e.len, 0, G, 0, wall, fin);
            storefront(e, V(e, b), V(e, a), G, s);
          } else if (isFront) {
            // 1층 주택 정면: 계단실 현관(유리문과 차양), 나머지는 방 창
            const du = o.stair != null ? V(e, o.stair) : e.len * .15, ops = [];
            const bays = Math.max(1, Math.round(e.len / 3.4));
            for (let j = 0; j < bays; j++) { const u = e.len * (j + .5) / bays; if (Math.abs(u - du) > 1.6) ops.push({ u, w: e.len / bays * .45, sill: 1.0, head: 2.25 }); }
            ops.push({ u: du, w: 1.3, sill: 0, head: 2.3 });
            wallRow(e, 0, G, ops, o.base || wall, o.base ? 'stone' : fin);
            for (const q of ops) e.glass(q.u, q.sill, q.w, q.head - q.sill, q.sill ? (o.glass || '#5b7178') : '#3f4f53', q.sill ? 'pair' : 'pair', !!q.sill);
            block(e, du, 2.35, .9, 1.9, .1, .9, '#d8d6cf');
            if (o.name) text(e, o.name, du, 2.75, Math.min(2.6, o.name.length * .38), .34, '#3b3b3b', '#f1efe9', .03);
          } else if (side) {
            punchedFloor(e, 0, G, { wall, fin, glass: o.glass || '#5b7178', bay: 3.4, ratio: .32, sill: 1.0, win: 1.25, sash: 'single' });
          } else e.quad(0, e.len, 0, G, 0, wall, fin);
          for (let f = 2; f <= F; f++) {
            const y0 = G + S * (f - 2);
            if (isFront) {
              const stair = o.stair != null ? V(e, o.stair) : -9;
              const bays = Math.max(1, Math.round(e.len / 2.7)), ops = [];
              for (let j = 0; j < bays; j++) {
                const u = e.len * (j + .5) / bays;
                if (Math.abs(u - stair) < 1.5) continue;
                ops.push({ u, w: e.len / bays * (o.ratio || .55), sill: .9, head: 2.25 });
              }
              if (stair > 0) ops.push({ u: stair, w: 1.1, sill: 1.4, head: 2.6 });
              wallRow(e, y0, y0 + S, ops, wall, fin);
              for (const q of ops) {
                const st = q.u === stair;
                e.glass(q.u, y0 + q.sill, q.w, q.head - q.sill, st ? '#6c8a8f' : (o.glass || '#5b7178'), st ? 'single' : 'pair', !st);
                if (!st && o.rail) block(e, q.u, y0 + .9, .14, q.w + .2, .55, .05, o.rail);
                else if (!st) e.quad(q.u - q.w / 2 - .05, q.u + q.w / 2 + .05, y0 + .82, y0 + .9, .06, o.trim || '#d6d2c8', 'paint');
              }
            } else if (side) {
              punchedFloor(e, y0, S, { wall, fin, glass: o.glass || '#5b7178', bay: 3.0, ratio: .4, sill: 1.0, win: 1.2, sash: 'single', trim: o.trim });
              if ((f + Math.floor((o.seed || 0) * 4)) % 2 === 0) kit.condenser(e, e.len * ((o.seed || .5) * .6 + .2), y0 + .15, .35);
            } else e.quad(0, e.len, y0, y0 + S, 0, wall, fin);
          }
          e.quad(0, e.len, roofY, roofY + P, 0, wall, fin);
          block(e, e.len / 2, roofY + P, .05, e.len + .08, .08, .3, o.coping || '#d6d2c8');
          // 노란 도시가스 배관: 옆면 한쪽 끝을 타고 올라가 층마다 가로로 들어간다
          if (side && !gas) {
            gas = true; const u = e.len - .35, top = G + S * (F - 2) + 1.2;
            block(e, u, .3, .12, .07, top - .3, .07, '#d9b52c');
            for (let f = 1; f <= F; f++) block(e, u - .6, (f === 1 ? 0 : G + S * (f - 2)) + 1.2, .12, 1.2, .07, .07, '#d9b52c');
          }
          if (isFront && !o.piloti) e.quad(0, e.len, 0, .75, .015, o.baseCol || '#8f8b84', 'stone');
          if (isFront && o.name && F >= 3) text(e, o.name, e.len / 2, roofY + P * .5, Math.min(e.len * .6, o.name.length * .55), .55, o.nameInk || '#2d4a7a', null, .03);
          if (o.band && isFront) for (let f = 2; f <= F; f++) e.quad(0, e.len, G + S * (f - 2) - .1, G + S * (f - 2) + .1, .04, o.band, 'paint');
        }
        kit.roof(c, roofY + .02, '#8a8f8a');
        const box = c.polygon.reduce((a, [x, z]) => [Math.min(a[0], x), Math.min(a[1], z), Math.max(a[2], x), Math.max(a[3], z)], [1e9, 1e9, -1e9, -1e9]);
        const px = box[0] + (box[2] - box[0]) * (o.ox ?? .3), pz = box[1] + (box[3] - box[1]) * .6;
        c.box(px, roofY, pz, 3.2, 2.6, 4.0, o.sideWall || o.wall, 'paint');
        kit.tank(c, px + 2.6, roofY, pz, .75, 1.4, '#3f7fb6');
      }
    };
  }

  area.__types = { commercial, villa, storefront, stripFloor, punchedFloor, bladeSign };

  // ================= 로데오거리 동쪽 줄(대학로151번길 동편) =================
  // 대학로151번길 46: 지상 6층(1992), 궁동로18번길과 만나는 모서리. 북쪽 정면 띠 색(teal)은 거리뷰 판독.
  area['osm:addr-3020012200104090000011345'] = commercial({
    floors: 6, wall: '#b4b8b6', fin: 'stone', glass: '#4f666c', partyCol: '#c4c0b6', name: '대학로151번길 46',
    party: ['E'], upper: { sill: 1.0, win: 1.8 },
    tenants: { 2: '별빛맥주', 3: '아이브코인노래연습장', 4: '청년테라스', 5: '더홀릭궁동' },
    streets: {
      W: { stores: [[0, .45, { name: '룩옵티컬', paper: '#1d1d1f', ink: '#ffffff' }], [.45, .82, { name: '눈꽃빙수집', paper: '#ffffff', ink: '#2c6fb5' }]], entry: [.84, .97], blade: .04 },
      N: { stores: [[.11, .32, { name: '룩옵티컬', paper: '#a4a2a1', ink: '#1d1d1f', door: false }], [.36, .71, { name: '별빛맥주', paper: '#668e86', ink: '#ffffff' }]], tenants: 'glass' },
      S: { floor: 'punched', tenants: false, bay: 3.6, ratio: .4 },
    }
  });
  // 궁동로18번길 58: 지상 7층(1993). 동쪽 벽(대학로155번길 쪽) 청회색은 거리뷰 판독.
  area['osm:addr-3020012200104090001009461'] = commercial({
    floors: 7, wall: '#939ea7', fin: 'panel', glass: '#46606a', partyCol: '#c9c6bd', name: '궁동로18번길 58',
    party: ['W'], upper: { sill: .95, win: 1.85, spandrel: '#7f8b93' },
    tenants: { 2: '꿀잼코인노래연습장', 3: '신짜오포켓클럽', 4: '브이알피시카페', 5: '인디고PCCAFE', 6: '비바리움' },
    streets: {
      N: { stores: [[0, .58, { name: 'emart24', paper: '#2b2b2b', ink: '#f5c400' }], [.58, .82, { name: '에비마요', paper: '#ffffff', ink: '#d0402b' }]], entry: [.84, .97], blade: .97 },
      E: { stores: [[.0, .4, { name: 'emart24', paper: '#2b2b2b', ink: '#f5c400', door: false }]], tenants: 'glass', blade: .03 },
    }
  });
  // 대학로151번길 38 성원빌딩: 지상 6층(1992).
  area['osm:addr-3020012200104090007011396'] = commercial({
    floors: 6, wall: '#c8b9a5', fin: 'stone', glass: '#4d6469', partyCol: '#cdc8bd', name: '성원빌딩',
    party: ['E', 'S'],
    tenants: { 2: '하루해', 3: '디에스휘트니스', 4: '쓰리팝피씨카페', 6: '포켓볼나라' },
    streets: {
      W: { stores: [[0, .3, { name: '컴포즈커피', paper: '#ffd200', ink: '#1a1a1a' }], [.3, .62, { name: '마을', paper: '#3a3330', ink: '#f3e3c3' }], [.7, 1, { name: '로데오게임랜드', paper: '#c3242b', ink: '#ffe14d' }]], entry: [.62, .7], blade: .99 },
      N: { floor: 'punched', tenants: false },
    }
  });
  // 대학로151번길 36: 지상 6층(1992).
  area['osm:addr-3020012200104090006011430'] = commercial({
    floors: 6, wall: '#a99d90', fin: 'brick', glass: '#4b6267', partyCol: '#cbc6bb', name: '대학로151번길 36',
    party: ['E', 'S'], upper: { sill: 1.05, win: 1.6 },
    tenants: { 3: '리포포당구장', 5: '날개' },
    streets: {
      W: { stores: [[0, .78, { name: '역전할머니맥주', paper: '#f4efe2', ink: '#b3262c', awning: '#8f1f25' }]], entry: [.8, .96], blade: .02 },
      N: { floor: 'punched', tenants: false },
    }
  });
  // 대학로151번길 32: 지상 5층(1995).
  area['osm:addr-3020012200104090008011549'] = commercial({
    floors: 5, wall: '#d8d3c7', fin: 'stone', glass: '#55696d', partyCol: '#cdc8bd',
    party: ['E', 'S', 'N'], upper: { sill: 1.0, win: 1.6, pier: .5 },
    tenants: { 2: '킹콩해피하우스' },
    streets: { W: { stores: [[0, .45, { name: '헌터독', paper: '#1c2b45', ink: '#ffffff' }], [.45, .85, { name: '황사', paper: '#e0b33a', ink: '#3a2414' }]], entry: [.86, .98] } }
  });
  // 대학로151번길 28 진성빌딩: 지상 5층(1998). 서쪽 벽 색은 거리뷰 판독(#9f9b85).
  area['osm:addr-3020012200104090009009071'] = commercial({
    floors: 5, wall: '#a5a08a', fin: 'stone', glass: '#4f6468', partyCol: '#cbc6bb', name: '진성빌딩',
    party: ['E', 'S', 'N'], upper: { sill: 1.0, win: 1.7, pier: .55 },
    tenants: { 2: '술파는요리사만취', 3: '타운', 4: '로데오홀덤' },
    streets: { W: { stores: [[0, .78, { name: '게임타운', paper: '#20232a', ink: '#3fe0ff' }]], entry: [.8, .97], blade: .02 } }
  });
  // 대학로151번길 26 홍일빌딩: 지상 7층(2014). 남쪽 1층 간판 띠 세 색은 거리뷰 판독.
  area['osm:addr-3020012200104090005011637'] = commercial({
    floors: 7, wall: '#e3e0d8', fin: 'panel', glass: '#3f5a63', partyCol: '#d6d3cb', name: '홍일빌딩', floor: 'curtain',
    party: ['N', 'E'], ground: 4.0, story: 3.2,
    tenants: { 3: '락휴노래연습장', 4: '마스터키궁동' },
    streets: {
      S: { stores: [[0, .14, { name: '', paper: '#b58691', door: false }], [.14, .46, { name: '아이엠일리터', paper: '#d2bd95', ink: '#3b2a1a' }], [.46, 1, { name: '홍일빌딩', paper: '#c46d57', ink: '#ffffff' }]], tenants: 'glass', blade: .02 },
      W: { stores: [[.0, .55, { name: '아이엠일리터', paper: '#d2bd95', ink: '#3b2a1a', door: false }]], entry: [.6, .9], tenants: 'glass' },
    }
  });

  // ================= 대학로155번길 =================
  // 대학로155번길 29 (라스베가스빌딩으로 알려진 건물): 지상 8층(1997). 동쪽 벽 회색은 거리뷰 판독.
  area['osm:addr-3020012200104090003011421'] = commercial({
    floors: 8, wall: '#a9b1b5', fin: 'panel', glass: '#4a636b', partyCol: '#c9c6bd', name: '라스베가스빌딩',
    party: ['W'], upper: { sill: .95, win: 1.85, spandrel: '#949ca0' }, story: 3.2,
    tenants: { 2: '싸이뮤직게임월드', 3: '카페코지', 4: '짱탁구장', 5: '크로스핏암스트롱', 6: '따따면허' },
    streets: {
      E: { stores: [[0, .38, { name: '리코타코', paper: '#f0c419', ink: '#2c2c2c' }], [.38, .76, { name: '이츠토리', paper: '#ffffff', ink: '#222222' }]], entry: [.78, .95], blade: .98 },
      N: { floor: 'punched', tenants: false }, S: { floor: 'punched', tenants: false },
    }
  });
  // 대학로155번길 37: 지상 3층(1994).
  area['osm:addr-3020012200104090002011394'] = commercial({
    floors: 3, wall: '#c2b29c', fin: 'brick', glass: '#55696d', partyCol: '#cbc6bb',
    party: ['W', 'S'], upper: { sill: 1.0, win: 1.6 },
    tenants: { 2: '왕십리야채곱창' },
    streets: {
      E: { stores: [[0, .34, { name: '수정자갈치꼼장어', paper: '#1f3f74', ink: '#ffffff' }], [.34, .66, { name: '초원양꼬치', paper: '#b8262f', ink: '#ffe9a8' }], [.66, .9, { name: '한라맥주', paper: '#f4efe2', ink: '#1f5a9a' }]], entry: [.9, .99] },
      N: { floor: 'punched', tenants: false },
    }
  });

  // ================= 로데오거리 서쪽 줄(대학로151번길 서편) =================
  // 대학로151번길 39: 지상 5층(1994). 동쪽 벽 색과 1층 간판 구간은 거리뷰 판독.
  area['osm:addr-3020012200104100002011001'] = commercial({
    floors: 5, wall: '#c9cdd1', fin: 'panel', glass: '#4d656b', partyCol: '#cfcbc1',
    party: ['W'], upper: { sill: 1.0, win: 1.7 },
    streets: {
      E: { stores: [[.04, .57, { name: '포모', paper: '#a4a2a1', ink: '#ffffff' }], [.57, .68, { name: '', paper: '#e5dfd9', door: false }]], entry: [.7, .82] },
      S: { floor: 'punched' }, N: { floor: 'punched' },
    }
  });
  // 대학로151번길 51: 지상 4층 상가주택(2017). 남쪽 1층 어두운 점포 띠는 거리뷰 판독.
  area['osm:addr-3020012200103990009011185'] = commercial({
    floors: 4, wall: '#c7c2b7', fin: 'paint', glass: '#566b70', partyCol: '#cfcbc1', ground: 3.6, story: 2.9, floor: 'punched',
    party: ['N'], upper: { bay: 2.8, ratio: .45, sill: .95, win: 1.35 },
    tenants: { 2: '로충칭마라탕' },
    streets: {
      S: { stores: [[0, .48, { name: '닭섬', paper: '#332f37', ink: '#f7d26a' }], [.53, .96, { name: '', paper: '#332f37', door: 'r' }]], base: '#c0c2bc' },
      E: { stores: [[.1, .6, { name: '닭섬', paper: '#332f37', ink: '#f7d26a', door: false }]], entry: [.7, .85], tenants: false },
    }
  });
  // 대학로151번길 53: 지상 4층 상가주택(2017).
  area['osm:addr-3020012200103990008011154'] = commercial({
    floors: 4, wall: '#a9b1b5', fin: 'panel', glass: '#4f666d', partyCol: '#cfcbc1', ground: 3.6, story: 2.9, floor: 'punched',
    party: ['S', 'W', 'N'], upper: { bay: 2.8, ratio: .5, sill: .95, win: 1.35 },
    streets: { E: { stores: [[.25, .64, { name: '청년다방', paper: '#685656', ink: '#ffffff' }]], entry: [.7, .84] } }
  });
  // 대학로151번길 27: 지상 4층(1995).
  area['osm:addr-3020012200104100012009070'] = commercial({
    floors: 4, wall: '#c7c2b7', fin: 'stone', glass: '#4f666b', partyCol: '#cfcbc1',
    party: ['S', 'W'], upper: { sill: 1.0, win: 1.6 },
    tenants: { 2: '리소헤어', 3: '발리레스토' },
    streets: {
      E: { stores: [[.0, .32, { name: '배스킨라빈스', paper: '#f6e9ef', ink: '#d63a83' }], [.36, .62, { name: '아라치치킨', paper: '#788e9c', ink: '#ffffff' }]], entry: [.66, .78], blade: .99 },
      N: { floor: 'punched', tenants: false },
    }
  });
  // 대학로145번길 36: 지상 6층(1991). 서쪽(대학로145번길) 정면.
  area['osm:addr-3020012200104100000011374'] = commercial({
    floors: 6, wall: '#a49f8a', fin: 'stone', glass: '#4f656a', partyCol: '#cbc6bb',
    party: ['S'], upper: { sill: 1.0, win: 1.6, pier: .5 },
    tenants: { 2: '청춘우동까스', 3: '청춘안마' },
    streets: {
      W: { stores: [[.04, .25, { name: '', paper: '#a4a2a1', door: false }], [.25, .7, { name: '파스타부오노', paper: '#52484a', ink: '#f1e4c9' }]], entry: [.78, .95], blade: .02 },
      N: { floor: 'punched', tenants: false }, E: { floor: 'punched', tenants: false },
    }
  });
  // 궁동로18번길 53: 지상 4층 상가주택(2001). 남쪽 정면 1층 간판 세 칸 색은 거리뷰 판독.
  area['osm:addr-3020012200104000004009432'] = commercial({
    floors: 4, wall: '#a9b1b5', fin: 'stone', glass: '#53686d', partyCol: '#cfcbc1', ground: 3.8, story: 2.9, floor: 'punched',
    party: ['N'], upper: { bay: 3.0, ratio: .5, sill: .95, win: 1.35 },
    tenants: { 2: '첫눈에찜한닭' },
    streets: {
      S: { stores: [[.29, .57, { name: '에그드랍', paper: '#bea46c', ink: '#3b2a12' }], [.61, .86, { name: '와플대학', paper: '#a4a2a1', ink: '#4a2a14' }], [.89, 1, { name: '', paper: '#52484a', door: false }]], entry: [.05, .2] },
      E: { tenants: false }, W: { tenants: false },
    }
  });

  // ================= 이름 있는 건물 =================
  // 탑마트(궁동로18번길 95): 1층 전체가 마트. 흰 간판 띠와 청록 차양은 거리뷰 판독(2026-11-11).
  area['osm:1530780651'] = commercial({
    floors: 3, wall: '#e5e1d8', fin: 'paint', glass: '#55696d', partyCol: '#d6d2c8', ground: 4.0, story: 3.0, floor: 'punched',
    upper: { bay: 3.4, ratio: .45, sill: 1.0, win: 1.3 },
    streets: {
      S: { stores: [[.04, .94, { name: '탑마트', paper: '#dfdcd6', ink: '#d6262c', awning: '#578a83', room: { kind: 'shelf', back: '#c9c8c0', floor: '#8f8d87', ceil: '#d9d8d0', goods: ['#c96a5a', '#7f9cc0', '#d8c27a', '#8fb08a'] } }]], tenants: false },
      E: { floor: 'punched', tenants: false }, W: { floor: 'punched', tenants: false },
    }
  });
  // 궁동빌라: OSM 지상 4층. 서쪽 정면 청회색 벽은 거리뷰 판독.
  area['osm:469361506'] = villa({ floors: 4, wall: '#939ea7', fin: 'stone', street: 'W', party: [], stair: .5, name: '궁동빌라', ox: .5, rail: '#4a4d50' });
  // 천주교궁동성당: 거리뷰 판독(남쪽 정면, 크림색 벽, 3단 창). 층고, 지붕, 십자가 위치는 추정.
  area['osm:523193029'] = {
    custom: true, style: 'stone', wall: '#e8e3d6', roof: '#8a8e8a', glass: '#6a7f88', floors: 3, height: 12.5, front: 'S',
    detail(c) {
      const edges = kit.edges(c), top = 11.6;
      for (const e of edges) {
        const dir = compass(c, e);
        if (e.len < 2.5) { e.quad(0, e.len, 0, top, 0, '#e8e3d6', 'paint'); continue; }
        // 높고 좁은 세로창(성당 내부 2층 높이)과 아래 낮은 창
        const bays = Math.max(1, Math.round(e.len / 3.6)), ops = [];
        for (let j = 0; j < bays; j++) ops.push({ u: e.len * (j + .5) / bays, w: .9, sill: 4.2, head: 9.8 });
        wallRow(e, 3.6, top, ops.map(q => ({ ...q, sill: .6, head: 6.2 })), '#e8e3d6', 'paint');
        for (const q of ops) e.glass(q.u, 4.2, .9, 5.6, '#7a6d8a', 'transom', false);
        const low = ops.map(q => ({ ...q, w: 1.4, sill: .9, head: 2.4 }));
        if (dir === 'S' && e.len > 12) low[Math.floor(low.length / 2)] = { u: e.len / 2, w: 2.4, sill: 0, head: 2.9 };
        wallRow(e, 0, 3.6, low, '#d9d2c2', 'stone');
        for (const q of low) e.glass(q.u, q.sill, q.w, q.head - q.sill, q.sill ? '#6a7f88' : '#3e3a36', 'pair', !!q.sill);
        e.quad(0, e.len, 3.5, 3.7, .05, '#c9c2b2', 'paint');
        block(e, e.len / 2, top, .06, e.len + .1, .12, .4, '#cfc9bb');
        if (dir === 'S' && e.len > 12) { block(e, e.len / 2, 2.95, 1.2, 3.2, .14, 1.2, '#d0c9ba'); text(e, '천주교 궁동성당', e.len / 2, 3.35, 4.2, .4, '#3a3a3a', '#f3efe6', 1.21); }
      }
      kit.roof(c, top + .02, '#8a8e8a');
      // 지붕 위 종탑과 십자가(추정 위치: 윤곽 동쪽 끝)
      const box = c.polygon.reduce((a, [x, z]) => [Math.min(a[0], x), Math.min(a[1], z), Math.max(a[2], x), Math.max(a[3], z)], [1e9, 1e9, -1e9, -1e9]);
      const x = box[0] + 2.2, z = (box[1] + box[3]) / 2;
      c.box(x, top, z, 2.6, 5.5, 2.6, '#e8e3d6', 'paint');
      c.box(x, top + 5.5, z, 3.0, .2, 3.0, '#c9c2b2', 'paint');
      c.box(x, top + 5.7, z, .18, 2.6, .18, '#d8d4c8', 'paint');
      c.box(x, top + 7.3, z, 1.2, .18, .18, '#d8d4c8', 'paint');
    }
  };
  // 시티팰리스9차(궁동로 71): 1층 편의점(씨유). 남쪽 정면 회색 벽과 1층 간판 띠 구간은 거리뷰 판독. 층수는 지도값(추정).
  area['osm:1530564042'] = commercial({
    floors: 3, wall: '#a9b1b5', fin: 'stone', glass: '#53686d', partyCol: '#cfcbc1', ground: 3.8, story: 3.0, floor: 'punched', name: '시티팰리스9차',
    upper: { bay: 3.2, ratio: .5, sill: .95, win: 1.35 },
    streets: {
      S: { stores: [[0, .79, { name: 'CU', paper: '#788e9c', ink: '#ffffff', room: { kind: 'shelf', back: '#c9c8c0', floor: '#8f8d87', ceil: '#d9d8d0', goods: ['#b48ac0', '#9bc46a', '#d8c27a', '#7f9cc0'] } }]], entry: [.84, .96], tenants: false },
      N: { floor: 'punched', tenants: false }, E: { floor: 'punched', tenants: false }, W: { floor: 'punched', tenants: false },
    }
  });
  // ================= 나머지 상가와 주택(자동 표) =================
  // 행: [osm, 종류(s 상가, h 주택), 지상 층수, 길 쪽 방위(첫 글자가 주 정면), 맞벽 방위, 벽색, 마감,
  //      1층 점포 [[왼쪽 비율, 오른쪽 비율, 간판색, 상호]], 위층 임차 {층: 상호}, 주차층 관측, 건물명, 층수 근거(1이면 건축물대장)]
  // 벽색, 마감, 점포 구간은 street-elevations.js(거리뷰 자동 판독), 상호는 map.json, 맞벽은 이웃 윤곽과의 거리로 정했다.
  // <auto-table>
  const auto = [
    ["0127e5ec-c097-4cef-b451-91f563a57d64", "h", 3, "NSW", "", "#706f70", "stone", [[0.04, 0.92, "#4c5051", ""]], {}, 0, "헤르메스", 0, "W"],
    ["02dda700-c71a-4061-bac6-c094ed37d93d", "h", 3, "WN", "S", "", "stone", [], {}, 0, "", 0, ""],
    ["02e0e75b-5c0f-4a2c-bf51-3ac4ace58d88", "h", 3, "SWNE", "", "#939ea7", "paint", [], {}, 0, "", 0, "W"],
    ["03f2dc15-998c-408a-8593-681499108120", "h", 2, "WN", "", "", "stone", [], {}, 0, "", 0, ""],
    ["047340f7-6760-4ffb-be38-d46eeb866079", "h", 3, "EN", "W", "#a9b1b5", "paint", [], {}, 0, "", 0, ""],
    ["04d1dd8e-34ed-49f2-9ae4-06f90c12b957", "h", 3, "NWS", "", "#c7c2b7", "stone", [], {}, 0, "", 0, "W"],
    ["06a90f74-2f25-4de8-b061-4bbd030d1a17", "h", 3, "SN", "", "", "stone", [], {}, 0, "", 0, ""],
    ["076f1c89-3cb4-4872-b483-5e68ca5a90cb", "h", 3, "NWS", "", "#a9b1b5", "paint", [], {}, 0, "", 0, "W"],
    ["07da968f-c502-4868-81d3-98cb67573035", "h", 3, "ENSW", "", "", "stone", [], {}, 0, "", 0, ""],
    ["0806dbf3-aea8-4a96-b9c2-6dd25e8e5933", "h", 3, "WN", "", "#a27b6b", "brick", [[0.02, 0.97, "#b9b5ac", ""]], {}, 0, "", 0, ""],
    ["08487ddd-97ea-4dcc-9bf6-6d04034d159b", "h", 3, "SW", "", "#a7a59e", "stone", [], {}, 0, "", 0, "W"],
    ["087bda52-70c1-4d97-9c61-a8d823863f1b", "h", 3, "WESN", "", "#a7a59e", "stone", [], {}, 0, "", 0, "E"],
    ["0a7e9611-57d6-4b4a-af17-b212fd84ed55", "h", 3, "SNW", "", "#a9b1b5", "stone", [], {}, 0, "", 0, "W"],
    ["0adf9271-2b52-4120-b460-d6bd5be01c21", "s", 3, "NS", "", "#c7c2b7", "stone", [[0.01, 0.23, "#e2d8be", "공차대전"], [0.36, 0.79, "#c37171", "매드버거"]], {"2": "고씨네충남대"}, 0, "", 0, ""],
    ["0b943f67-b284-42a0-94f5-44b40d6a07bc", "h", 3, "EWN", "", "#9f9b85", "paint", [], {}, 0, "", 0, ""],
    ["0b9788ae-18f0-4f4c-9067-d871f6065960", "h", 2, "WSN", "", "#706f70", "stone", [], {}, 0, "", 0, ""],
    ["0c590bd2-07e7-474b-b724-b7e061d20185", "h", 3, "ESWN", "", "#c7c2b7", "paint", [], {}, 0, "", 0, ""],
    ["0cbc3612-545a-4961-bb00-3cba77a60c2c", "s", 3, "NESW", "", "#c9cdd1", "stone", [[0.02, 0.97, "#7c5366", "더딤섬"]], {"2": "스튜디오베이스"}, 0, "", 0, ""],
    ["0f1e0b6b-83da-4b58-9e1e-7012b50e1cb0", "s", 3, "WNES", "", "", "stone", [[0.05, 0.7, "", "더써니스트"]], {}, 0, "", 0, ""],
    ["0fdb60fc-af5c-4766-8d0c-6173c9408fdf", "h", 3, "ES", "N", "#b99279", "brick", [[0.06, 0.93, "#d4c6b4", ""]], {}, 0, "", 0, "S"],
    ["1128e398-2ae8-4ffd-b682-cacb427f509f", "s", 3, "NSW", "", "#a7a59e", "stone", [[0.18, 0.79, "#c4beb6", "마라센터"]], {}, 0, "", 0, ""],
    ["115374ac-6d59-449f-986b-dbc8ad369147", "h", 3, "ESN", "", "#939ea7", "stone", [], {}, 0, "", 0, ""],
    ["11fb3c03-261a-42c4-9997-b837280f52f1", "h", 2, "E", "", "#939ea7", "paint", [], {}, 0, "", 0, ""],
    ["1283477629", "h", 5, "ENSW", "", "#a9b1b5", "stone", [], {}, 0, "TIPS타운", 0, "W"],
    ["1314648784", "h", 3, "SEN", "", "#b99279", "brick", [], {}, 0, "", 0, ""],
    ["1314648785", "h", 3, "ESWN", "", "#a9b1b5", "stone", [], {}, 0, "", 0, ""],
    ["1314648793", "h", 3, "SNEW", "", "#c7c2b7", "stone", [], {}, 0, "", 0, ""],
    ["1314648797", "s", 5, "ENS", "", "#896b61", "brick", [[0.0, 0.39, "#a4a2a1", "박가원옻닭"], [0.39, 0.68, "#685656", ""], [0.79, 1.0, "#788e9c", ""]], {"5": "리드클라임커뮤니케이션"}, 0, "승은빌딩", 0, ""],
    ["1314648798", "h", 3, "SEW", "N", "#c7c2b7", "paint", [], {}, 0, "", 0, ""],
    ["1314648799", "h", 3, "SEWN", "", "#c7c2b7", "paint", [], {}, 0, "", 0, ""],
    ["1314648800", "h", 3, "NES", "W", "#a9b1b5", "stone", [], {}, 0, "", 0, ""],
    ["1314648801", "h", 3, "WES", "N", "#a7a59e", "paint", [], {}, 0, "", 0, ""],
    ["1345114349", "h", 3, "EWN", "S", "#a7a59e", "paint", [], {}, 0, "", 0, ""],
    ["1345114350", "h", 3, "ESW", "N", "", "stone", [], {}, 0, "", 0, ""],
    ["139184c8-25f9-47d9-9b8e-4935435d179b", "h", 3, "SN", "", "#c7c2b7", "paint", [], {}, 0, "", 0, "N"],
    ["13b18d4f-6255-4847-8444-ca272b858fc3", "h", 3, "NW", "", "#a7a59e", "stone", [], {}, 0, "", 0, "W"],
    ["1530780652", "s", 3, "SE", "", "#c7c2b7", "stone", [[0.05, 0.7, "", "케이글라스"]], {"3": "바디컴플리트"}, 0, "", 0, ""],
    ["1531059559", "s", 3, "WN", "S", "#a7a59e", "stone", [[0.14, 0.43, "#a4a2a1", "삼천리자전거 어은점"], [0.43, 0.68, "#668e86", ""], [0.68, 1.0, "#788e9c", ""]], {}, 0, "", 0, ""],
    ["1534603225", "h", 3, "EWNS", "", "#d8c8ac", "paint", [], {}, 0, "", 0, ""],
    ["1534603226", "h", 3, "WNES", "", "", "stone", [], {}, 0, "", 0, ""],
    ["1534603227", "h", 3, "NESW", "", "#c5ae94", "paint", [], {}, 0, "", 0, "W"],
    ["1534603230", "h", 3, "WNS", "", "", "stone", [], {}, 0, "", 0, ""],
    ["172aa25c-24de-49c2-9163-2b1ea67e3ba0", "h", 2, "NES", "", "#a7a59e", "paint", [], {}, 0, "", 0, ""],
    ["17b47cbc-8290-4f90-9d78-258d408e78ec", "s", 3, "NS", "SE", "#a7a59e", "stone", [[0.0, 0.36, "#c4beb6", "에꿍이치킨"], [0.43, 0.68, "#c4beb6", "엠제이라트헤어"], [0.79, 0.89, "#a4a2a1", ""]], {}, 0, "", 0, ""],
    ["193e8001-82f4-4744-93d1-5f23a0da0fc7", "h", 3, "SN", "", "", "stone", [], {}, 0, "", 0, ""],
    ["197c5ed0-5535-433e-a235-1b15e7447950", "h", 2, "WNE", "S", "", "stone", [], {}, 0, "", 0, ""],
    ["1a07b29f-af6a-4749-8333-ffd1f07f8700", "h", 3, "ESWN", "", "#a9b1b5", "stone", [], {}, 0, "", 0, ""],
    ["1bafdd1c-1c62-4e9d-9e74-75ed9399c0e1", "h", 3, "SNE", "W", "#c7c2b7", "stone", [[0.22, 0.96, "#ba5659", "석쇠구이"]], {}, 0, "", 0, ""],
    ["1c74a24a-feaa-473a-a39c-4ef4ab9a723b", "h", 2, "SWN", "", "#939ea7", "stone", [], {}, 0, "", 0, "W"],
    ["1cd705d3-a13a-4c4a-9815-bfe6e4329092", "h", 3, "EWNS", "", "#a9b1b5", "paint", [], {}, 0, "", 0, ""],
    ["1d5f00fe-ee0c-4db0-9fe4-56bb380af26b", "h", 2, "ENSW", "", "#706f70", "stone", [], {}, 0, "", 0, ""],
    ["2526063d-cdd0-41ea-9bb8-7f866312fcfd", "h", 3, "EWN", "", "#a7a59e", "stone", [], {}, 0, "", 0, ""],
    ["25804deb-6a89-4d71-aa58-6599ac57a1a7", "s", 3, "SNEW", "", "#ccaaaa", "paint", [[0.05, 0.7, "", "작교2"]], {}, 0, "", 0, ""],
    ["25ed9825-5cd5-4f3b-ad66-b33837913f98", "h", 3, "SEWN", "", "#c7c2b7", "stone", [], {}, 0, "", 0, ""],
    ["2773e03a-6886-4eb4-b4e0-06fcaacd1ee8", "h", 3, "WES", "", "#9f9b85", "paint", [], {}, 0, "", 0, "E"],
    ["293134ef-2a91-466c-86d2-d5dd3cd1aa27", "s", 3, "SN", "", "#a9b1b5", "stone", [[0.43, 1.0, "#c4beb6", "바리스타빈"]], {}, 0, "", 0, ""],
    ["2ada2003-5773-40f0-9293-aa8d195e8a7d", "h", 3, "ENSW", "", "", "stone", [], {}, 0, "", 0, ""],
    ["2c9779a9-f3c5-434d-a434-d72a77efd5e7", "h", 2, "WSN", "", "#393c41", "panel", [], {}, 0, "", 0, ""],
    ["2dbec1cf-ad36-40ec-bb4e-10f5a1b450dc", "h", 3, "EWN", "", "#a9b1b5", "stone", [], {}, 0, "", 0, ""],
    ["2e668b07-14a5-42b5-92c3-01d90abc1ee2", "h", 3, "ESWN", "", "#706f70", "stone", [], {}, 0, "", 0, "W"],
    ["2efbd137-1ab0-4041-9d17-ce6dc5aed7b5", "h", 4, "NESW", "", "#a27b6b", "brick", [[0.01, 0.59, "#a9a3a1", ""]], {}, 0, "", 0, ""],
    ["304f9d61-5fd5-437a-a267-7e9d826179a3", "s", 3, "NES", "", "#706f70", "stone", [[0.11, 1.0, "#79716c", "아시아마트"]], {}, 0, "", 0, ""],
    ["31265bf4-1cdb-4b5a-87dd-9547c2886b0e", "h", 3, "S", "", "#9f9b85", "stone", [], {}, 0, "", 0, ""],
    ["32119c0e-332d-437b-8bbc-e25e438f231e", "h", 3, "SW", "", "#a7a59e", "paint", [], {}, 0, "", 0, ""],
    ["3215adb5-15db-4889-b4a1-4ea2e75bf66f", "h", 3, "WNS", "", "#a27b6b", "brick", [], {}, 0, "", 0, ""],
    ["323f2d81-46e4-4013-9f32-d8ee92ae1054", "h", 2, "EWNS", "", "#a9b1b5", "paint", [], {}, 0, "", 0, "S"],
    ["3375ceb0-a7c3-4cb0-96c8-25bf14819f67", "s", 3, "NSWE", "", "#939ea7", "paint", [[0.29, 0.71, "#a4a2a1", "자이언트바바"]], {}, 0, "", 0, "W"],
    ["3389c864-e010-4f1b-8097-aa7e0d8cab73", "h", 3, "WSNE", "", "", "stone", [], {}, 0, "", 0, ""],
    ["33da7056-c581-46b4-8509-e8c750e97fcb", "h", 3, "SE", "", "#a7a59e", "stone", [], {}, 0, "", 0, ""],
    ["34082710-1a7a-4e15-ae9c-817f33945c00", "h", 3, "S", "", "#9f9b85", "stone", [], {}, 0, "", 0, ""],
    ["347cba7f-848b-4a5e-acac-c34e8be765a0", "h", 3, "EW", "", "#a7a59e", "paint", [], {}, 0, "", 0, ""],
    ["349e3706-8772-4be3-9626-5d0fdd3d68c3", "h", 3, "ESN", "", "#939ea7", "stone", [], {}, 0, "", 0, ""],
    ["34a6276e-2255-48ed-9d0f-d9f43d2893d1", "h", 3, "WNS", "", "", "stone", [], {}, 0, "", 0, ""],
    ["34a88edb-0c07-409a-9be3-86b245b0e149", "h", 3, "SN", "", "#939ea7", "stone", [], {}, 0, "", 0, ""],
    ["350a6268-7b8f-439d-bd40-91639df4b11a", "h", 3, "NS", "", "#a7a59e", "paint", [], {}, 0, "", 0, ""],
    ["36a34603-9347-4f46-b4e7-1b7e4a2d43b1", "h", 3, "NS", "", "#a9b1b5", "paint", [], {}, 0, "", 0, ""],
    ["38135644-2688-47e9-851b-48ab38567b02", "h", 3, "ESN", "", "", "stone", [], {}, 0, "", 0, ""],
    ["39889f1b-44e3-4ad5-bcac-0be7494bba23", "h", 3, "ENS", "W", "#a9b1b5", "paint", [], {}, 0, "", 0, ""],
    ["3aedaeef-eebd-4e94-87d0-f0fd4a1b7ea2", "h", 3, "ESN", "", "#706f70", "stone", [], {}, 0, "", 0, "S"],
    ["3bb46d65-f33e-43d7-bfe1-9d1924efa38f", "h", 3, "EN", "", "#9f9b85", "paint", [], {}, 0, "", 0, ""],
    ["3cc2f8ea-e585-4823-9842-e9dd37dd8dfe", "h", 3, "ESW", "", "#939ea7", "paint", [], {}, 0, "", 0, "W"],
    ["3d0efacd-103a-4f8c-980f-32630f9cc08f", "s", 3, "EW", "N", "#939ea7", "stone", [[0.46, 0.82, "#788e9c", "생고집"]], {}, 0, "", 0, ""],
    ["3e99e2f8-97c5-495a-b77d-9343de61e49b", "s", 3, "SWNE", "", "#896b61", "brick", [[0.04, 0.18, "#52484a", ""], [0.32, 0.71, "#52484a", "맘스터치"]], {}, 0, "", 0, "N"],
    ["3fee6d3a-f943-4a61-b757-2eabb81a009d", "h", 3, "ENS", "", "#a7a59e", "stone", [], {}, 0, "", 0, ""],
    ["405c4f74-ddc3-4235-a233-e6279bde9ca0", "h", 2, "SNE", "", "", "stone", [], {}, 0, "", 0, ""],
    ["4123ae36-015a-49b7-9acd-696d6cced078", "h", 3, "E", "N", "#939ea7", "paint", [], {}, 0, "", 0, ""],
    ["42b1a712-5edd-4b02-9f47-d59b2d1493d7", "h", 2, "ESWN", "", "#706f70", "stone", [], {}, 0, "", 0, ""],
    ["42e7c295-82de-4854-91e1-63aa40cdb0ab", "h", 3, "EW", "", "#a9b1b5", "paint", [], {}, 0, "", 0, "N"],
    ["445753dd-8164-4927-ad16-52b650797b1b", "h", 2, "ES", "", "", "stone", [], {}, 0, "", 0, ""],
    ["4691681f-9175-4716-81a3-17b89ce696e9", "s", 3, "NE", "SW", "#a7a59e", "brick", [[0.0, 0.61, "#b58691", "오너셰프"]], {"2": "최진엽샤브샤브"}, 0, "", 0, ""],
    ["475fbdc9-203b-4093-9cbf-01d10191adfc", "s", 3, "NS", "", "", "stone", [[0.05, 0.7, "", "떡볶이퍼주는판다"]], {}, 0, "", 0, ""],
    ["4799a859-442f-4881-a48f-161c9977d0b9", "h", 3, "ENSW", "", "", "stone", [], {}, 0, "", 0, ""],
    ["48b6b182-84ea-4209-966f-696067e5eac2", "s", 3, "SNE", "", "#c9cdd1", "stone", [[0.39, 0.54, "#c46d57", ""], [0.57, 0.71, "#79716c", ""], [0.71, 0.89, "#c4beb6", ""], [0.89, 1.0, "#b58691", ""]], {"2": "춘리마라탕"}, 0, "", 0, ""],
    ["490646429", "h", 3, "EWNS", "", "#a9b1b5", "paint", [], {}, 0, "", 0, "S"],
    ["4914f8aa-f475-4800-9b85-4e1f8fac6755", "s", 3, "ESWN", "", "#a7a59e", "stone", [[0.05, 0.7, "", "커피라이크유"]], {}, 0, "", 0, "N"],
    ["4b82c99f-f3ac-4ac1-bae2-4ea9eb9a3b9d", "h", 3, "SNEW", "", "#c7c2b7", "stone", [[0.16, 0.41, "#d0a741", ""], [0.44, 0.87, "#665b60", ""]], {}, 0, "", 0, ""],
    ["4c54aa50-0d8b-49ea-a4bc-61d7c791e8b0", "h", 2, "WSN", "", "#c7c2b7", "paint", [], {}, 0, "", 0, "S"],
    ["4caa8d3e-5cf1-4f60-901c-1445ed137c09", "s", 3, "ENS", "", "#c7c2b7", "paint", [[0.0, 1.0, "#c4beb6", "더프리페이드"]], {}, 0, "", 0, ""],
    ["4dda626f-06a4-4875-b5fd-433b4cec3bba", "s", 3, "WNES", "", "#9f9b85", "paint", [[0.0, 0.82, "#79716c", "라부파마라탕"]], {}, 0, "", 0, ""],
    ["4dfe48bf-4321-4aa8-b2dd-5ebb0b85e52d", "h", 2, "WNES", "", "#a9b1b5", "paint", [], {}, 0, "", 0, ""],
    ["4ede239a-029b-4bd2-9731-bddaa7d17280", "h", 2, "SE", "", "#a9b1b5", "stone", [], {}, 0, "", 0, ""],
    ["4f2fc6d9-faa7-49ba-8845-474bbe8204ed", "h", 3, "NES", "", "#896b61", "brick", [], {}, 0, "", 0, ""],
    ["4f549281-d8e1-4d09-a3ea-b139a350fc4e", "h", 3, "WNS", "", "#706f70", "paint", [], {}, 0, "", 0, ""],
    ["51998adb-d86a-4fb8-b6cc-66154ddf8af7", "h", 2, "EW", "", "", "stone", [], {}, 0, "", 0, ""],
    ["520985068", "s", 3, "SN", "E", "#e5e1d8", "paint", [[0.11, 0.29, "#a4a2a1", ""], [0.32, 0.54, "#c4beb6", "대덕종합철물"], [0.61, 0.89, "#e5dfd9", ""]], {}, 0, "", 0, "N"],
    ["520985069", "h", 3, "SE", "W", "#c7c2b7", "stone", [], {}, 0, "", 0, "N"],
    ["520985070", "s", 3, "SN", "E", "#d8c8ac", "paint", [[0.04, 0.21, "#a4a2a1", ""], [0.21, 0.46, "#dbceba", "경동나비엔대전유성중앙"], [0.61, 0.93, "#c4beb6", "호식이두마리치킨"]], {}, 0, "경동나비엔", 0, "N"],
    ["520985071", "s", 3, "SN", "EW", "#a7a59e", "stone", [[0.18, 0.61, "#52575c", "맥맥"]], {}, 0, "", 0, "N"],
    ["520985072", "h", 3, "NS", "EW", "#939ea7", "stone", [], {}, 0, "", 0, ""],
    ["520985073", "h", 3, "SN", "W", "#e5e1d8", "paint", [], {}, 0, "", 0, "N"],
    ["520985074", "h", 3, "ENS", "", "#a7a59e", "stone", [], {}, 0, "", 0, "N"],
    ["520985075", "h", 3, "NS", "W", "", "stone", [], {}, 0, "", 0, ""],
    ["520985076", "h", 3, "SN", "E", "#c5ae94", "brick", [], {}, 0, "", 0, "N"],
    ["520985077", "s", 3, "SN", "", "#c7c2b7", "stone", [[0.07, 0.39, "#788e9c", "알바라카"], [0.43, 1.0, "#c46d57", "인디언커리09"]], {}, 0, "", 0, "N"],
    ["520985078", "h", 3, "SN", "W", "#a9b1b5", "stone", [], {}, 0, "", 0, "N"],
    ["520985079", "h", 3, "SN", "E", "#c7c2b7", "paint", [], {}, 0, "", 0, "N"],
    ["520985080", "s", 3, "WNES", "", "#a7a59e", "stone", [[0.0, 0.93, "#a4a2a1", "이바이크유통"]], {}, 0, "", 0, ""],
    ["525108d8-e1dd-43d8-9533-559e7c2bff26", "h", 3, "ESN", "", "#9f9b85", "paint", [], {}, 0, "", 0, "S"],
    ["5337f4a7-f2c2-405d-807a-1e79aa215022", "h", 3, "NS", "", "#a9b1b5", "stone", [], {}, 0, "", 0, ""],
    ["5390c278-f9d5-425e-a223-6d5b6151235d", "s", 3, "WSN", "", "", "stone", [[0.05, 0.7, "", "내동집"]], {"2": "이선생우육면"}, 0, "", 0, ""],
    ["5769f7f1-7d06-4e5b-a9bc-5ae530492689", "h", 2, "WNES", "", "#939ea7", "paint", [], {}, 0, "", 0, ""],
    ["57fd8029-48ab-4913-88d3-745e3605b8c6", "s", 3, "WNE", "S", "#a7a59e", "stone", [[0.05, 0.7, "", "스텔라떡볶이궁동"]], {"2": "배재원회덮밥"}, 0, "", 0, ""],
    ["58b162cc-0467-4f5e-a609-61b96b3902e5", "s", 3, "NSWE", "", "#9f9b85", "paint", [[0.04, 0.14, "#52484a", ""], [0.29, 0.43, "#79716c", ""], [0.43, 0.54, "#685656", ""], [0.54, 1.0, "#788e9c", "국수와밥"]], {}, 0, "", 0, "S"],
    ["5a67844a-6fd3-4034-aa06-0b78eb8fe824", "s", 3, "WE", "S", "#706f70", "paint", [[0.05, 0.7, "", "신전떡볶이충남대"]], {}, 0, "", 0, "E"],
    ["5da94da3-ea55-42cc-b4dd-d9e721e285fd", "s", 3, "SN", "", "#c7c2b7", "paint", [[0.05, 0.7, "", "끼유리엔쌀국수"]], {}, 0, "", 0, ""],
    ["5dcae00d-1e0e-4704-866e-af8b4227bd81", "h", 3, "WES", "", "", "stone", [], {}, 0, "", 0, ""],
    ["5f176dc4-f221-4823-86c5-3206e63bbd33", "h", 3, "ESWN", "", "#9f9b85", "brick", [], {}, 0, "", 0, ""],
    ["5fdbe7a3-5d78-4871-b755-ccd07a98c57b", "h", 3, "NWS", "", "#9f9b85", "paint", [], {}, 0, "", 0, "W"],
    ["61342bae-7f73-4038-b8e1-a3319e16a64f", "s", 3, "WS", "N", "", "stone", [[0.05, 0.7, "", "맥주창고"]], {}, 0, "", 0, ""],
    ["61c5dbe9-eca4-44fb-ae63-5d03b71890e9", "h", 3, "SN", "", "#b99279", "brick", [], {}, 0, "", 0, ""],
    ["622a000e-e4d7-4845-ab0e-0e656793d8ef", "s", 3, "SEWN", "", "#c9cdd1", "stone", [[0.29, 0.82, "#668e86", "비엔나"], [0.86, 1.0, "#496579", ""]], {}, 0, "", 0, ""],
    ["6283aaa4-da25-4fe0-b130-d4cef653a96d", "h", 3, "EWS", "", "#a9b1b5", "stone", [], {}, 0, "", 0, ""],
    ["62fc37d0-e1b2-494a-b856-879c144a1d08", "h", 3, "ESWN", "", "#9f9b85", "paint", [], {}, 0, "", 0, "W"],
    ["637e98aa-8185-434d-8bdc-41380cb7e74b", "h", 3, "NSW", "", "#a7a59e", "stone", [], {}, 0, "", 0, "W"],
    ["684e5110-72af-45f8-a5c2-420cc2d265f3", "h", 3, "ENSW", "", "", "stone", [], {}, 0, "", 0, ""],
    ["68694718-c67b-4c68-8f6a-bc38f0d2917b", "h", 3, "EWN", "S", "#a7a59e", "stone", [], {}, 0, "", 0, ""],
    ["69042968-bc09-423b-8469-aab70750b0ac", "h", 3, "NS", "", "", "stone", [], {}, 0, "", 0, ""],
    ["6a951bf4-c5fd-46f4-ae67-cc47bc5303bb", "s", 3, "ENSW", "", "#b99279", "brick", [[0.0, 0.5, "#c46d57", "연취"], [0.5, 0.89, "#aa5b50", ""]], {}, 0, "", 0, "S"],
    ["6b83de89-2c8c-4282-a2e6-22386004e340", "h", 3, "ES", "", "", "stone", [], {}, 0, "", 0, ""],
    ["6bbb06c7-bcfb-4f41-9271-ece1fac624db", "h", 3, "NESW", "", "#939ea7", "paint", [], {}, 0, "", 0, ""],
    ["6bbe93e2-e5f0-4cfd-abd2-d8ee594d2b66", "h", 2, "EWS", "", "#939ea7", "paint", [], {}, 0, "", 0, ""],
    ["6db8f3a2-6c6d-4352-b4f5-13be87d49200", "s", 3, "SE", "", "#d8c8ac", "paint", [[0.36, 0.54, "#dbceba", ""], [0.57, 0.68, "#bc8a5f", ""], [0.71, 1.0, "#e5dfd9", "청춘블루스"]], {"2": "휴랩스터디카페"}, 0, "", 0, ""],
    ["6fd7f871-eed2-4685-b1a2-dc81b1d5216d", "h", 3, "EWS", "", "#c9cdd1", "stone", [], {}, 0, "", 0, ""],
    ["70d05659-314d-45ba-9c3e-34870c024f54", "h", 3, "ESN", "", "#939ea7", "stone", [], {}, 0, "", 0, ""],
    ["7135350c-3fd6-41d8-9661-2ff37ae64833", "h", 3, "NS", "E", "#a27b6b", "brick", [], {}, 0, "", 0, ""],
    ["71a77000-1458-4b67-9a57-4971c702e170", "h", 2, "WNES", "", "#c9cdd1", "paint", [], {}, 0, "", 0, ""],
    ["732ae0b3-a5f2-4187-95ba-2b39fb2a4402", "h", 2, "W", "", "", "stone", [], {}, 0, "", 0, ""],
    ["7356f033-29dd-49b7-a416-ad1148dbea8a", "s", 3, "NSE", "", "#9f9b85", "stone", [[0.05, 0.7, "", "라멘81번옥"]], {}, 0, "다솔", 0, ""],
    ["745bf6f1-c5c7-4264-a8f9-98144c0240e9", "h", 3, "SN", "", "#a9b1b5", "stone", [], {}, 0, "", 0, ""],
    ["7463dec8-2e97-419e-9bea-f423df6c43f8", "h", 3, "ENSW", "", "#a9b1b5", "stone", [], {}, 0, "", 0, ""],
    ["7498fa5c-ea7d-49a0-81d7-eb372f801899", "h", 3, "ESWN", "", "#896b61", "brick", [], {}, 0, "", 0, "S"],
    ["76dd4eac-98f6-42db-bf14-028329554ea1", "h", 2, "WNS", "", "#a7a59e", "paint", [], {}, 0, "", 0, "E"],
    ["772d62f9-1e3c-4380-8563-aa6b967eca6b", "h", 3, "ENS", "", "#9f9b85", "stone", [], {}, 0, "", 0, ""],
    ["7733038b-bdb6-4b5f-9cf3-8263ca827919", "s", 3, "SN", "", "#c7c2b7", "paint", [[0.04, 0.21, "#e5dfd9", ""], [0.46, 1.0, "#a4a2a1", "너드"]], {}, 0, "", 0, "W"],
    ["7747f408-7b6c-4beb-82c1-86cca3a469ac", "s", 3, "NES", "", "#a9b1b5", "paint", [[0.0, 1.0, "#a4a2a1", "보루보루타코"]], {}, 0, "", 0, "E"],
    ["77b80da8-3599-4ef9-82d0-40341d88c09b", "h", 3, "SN", "", "#c5ae94", "brick", [], {}, 0, "", 0, ""],
    ["7832a478-e854-43d1-b4fa-65c064493f06", "h", 3, "SN", "", "#c5ae94", "paint", [], {}, 0, "승현빌", 0, "E"],
    ["785fcc60-f3db-40fe-bec1-6badbf15c809", "h", 3, "NS", "", "", "stone", [], {}, 0, "", 0, ""],
    ["79c5c520-6fd8-4dcd-85aa-7ecde74229d2", "s", 3, "EW", "", "#9f9b85", "stone", [[0.21, 0.89, "#79716c", "프롬1972"]], {}, 0, "", 0, ""],
    ["7a6f26cb-e649-41bd-96d9-8731de3ba32e", "h", 3, "NW", "", "#a7a59e", "stone", [], {}, 0, "", 0, ""],
    ["7a7384d1-4759-498b-ba2f-d0ed323db485", "h", 3, "WES", "", "#939ea7", "paint", [], {}, 0, "", 0, "E"],
    ["7a87afdb-84c2-4ac6-9d18-f158a0221404", "h", 3, "E", "", "#a9b1b5", "stone", [], {}, 0, "", 0, ""],
    ["7b7b54f1-efac-46b8-993d-be51c74298d2", "h", 2, "NWES", "", "", "stone", [], {}, 0, "", 0, ""],
    ["7cf00f46-671c-4928-a304-fe82c8334296", "s", 3, "ESW", "", "#706f70", "stone", [[0.25, 0.86, "#685656", "초원돌구이"]], {}, 0, "", 0, ""],
    ["7e254092-1d27-430c-8266-29d5ca7eab49", "h", 3, "NS", "", "#c7c2b7", "paint", [], {}, 0, "", 0, ""],
    ["7f4dbfc6-18b3-4230-a5f5-01d1b8d8cc22", "s", 3, "WSN", "", "#c7c2b7", "paint", [[0.36, 1.0, "#b58691", "우리동네국가대표고기집"]], {}, 0, "", 0, ""],
    ["820a1d07-45fa-4901-8907-789fba83525e", "h", 3, "SWNE", "", "#a7a59e", "stone", [], {}, 0, "", 0, "W"],
    ["83ecfb6b-bd25-44fd-997b-965b57a46362", "s", 3, "SE", "", "#a7a59e", "stone", [[0.0, 0.61, "#a4a2a1", "iT모터스"], [0.61, 1.0, "#496579", ""]], {}, 0, "", 0, ""],
    ["8540fac3-8e8b-47cb-a4a0-bff2bb88ee1d", "s", 3, "EW", "", "#9f9b85", "stone", [[0.0, 0.68, "#79716c", "해적선"]], {}, 0, "", 0, ""],
    ["86794237-6ddd-4ba0-9d06-27d45e002929", "h", 3, "NSWE", "", "#c7c2b7", "stone", [], {}, 0, "", 0, "W"],
    ["868a85ee-d2ad-4f76-a418-da942b24f706", "s", 3, "SENW", "W", "#a7a59e", "paint", [[0.64, 0.86, "#445954", "이마트24대전"], [0.89, 1.0, "#445954", ""]], {}, 0, "", 0, ""],
    ["86b4d57e-6a33-4a08-ae84-f9ed2fa78429", "h", 3, "ENS", "", "", "stone", [], {}, 0, "", 0, ""],
    ["86c66740-d4b9-4f54-972f-14cf89ed50bd", "s", 3, "WSN", "", "#706f70", "paint", [[0.04, 0.75, "#668e86", "마약쭈꾸미"]], {}, 0, "", 0, ""],
    ["86ca3f48-fa2a-4673-85d4-61af4264eeba", "s", 3, "SN", "", "#c9cdd1", "stone", [[0.05, 0.7, "", "휘어"]], {}, 0, "", 0, "W"],
    ["87012c60-766c-47f2-abf3-ce263d99820b", "s", 3, "SN", "", "#c5ae94", "paint", [[0.25, 1.0, "#aa5b50", "춘해루"]], {}, 0, "", 0, ""],
    ["8cc4e6d4-b093-42b6-8990-bc6618076f88", "s", 3, "NE", "", "#706f70", "stone", [[0.0, 0.5, "#735c7f", "니아암"], [0.79, 0.96, "#79716c", ""]], {}, 0, "다온", 0, "W"],
    ["90071263-6426-4625-9f6b-b124f25e0246", "h", 3, "NS", "", "#939ea7", "paint", [], {}, 0, "", 0, "S"],
    ["91d3bf7c-6e29-4f48-bb7e-266e238527a4", "h", 3, "NSW", "E", "#706f70", "stone", [], {}, 0, "", 0, "W"],
    ["9238b1cb-d33f-4335-8577-cad7a07bca3e", "h", 3, "ESN", "", "#c9cdd1", "paint", [[0.12, 0.94, "#4d4942", ""]], {}, 0, "", 0, "N"],
    ["92fe344e-9fc0-40a6-a919-753fc88314a4", "s", 3, "WS", "N", "#a7a59e", "paint", [[0.0, 0.93, "#a4a2a1", "궁동국수"]], {}, 0, "", 0, ""],
    ["9574c08f-848a-4833-867b-d509c8a84b27", "h", 3, "ESN", "W", "#a9b1b5", "paint", [], {}, 0, "", 0, ""],
    ["95dbffde-3bcd-48c0-ad4f-ddb96e7601b1", "h", 3, "N", "", "#c7c2b7", "paint", [], {}, 0, "", 0, ""],
    ["95ec27f5-ef68-47cd-9d98-0c2a1fc1483e", "h", 3, "NSW", "", "#a7a59e", "paint", [], {}, 0, "", 0, "W"],
    ["9691b01c-c1ca-4b15-9679-972e7e564c9c", "h", 3, "NSW", "", "#939ea7", "stone", [], {}, 0, "", 0, "W"],
    ["97d33c07-5d95-4c35-ab96-84af4c8aade3", "s", 3, "SWNE", "", "#c7c2b7", "stone", [[0.0, 0.14, "#aa5b50", ""], [0.32, 0.46, "#52484a", ""], [0.46, 0.57, "#52484a", ""], [0.64, 1.0, "#b58691", "부쳐샵"]], {}, 0, "", 0, ""],
    ["9913636c-73a6-4b5a-b2f2-b5e9d3916e44", "h", 2, "WES", "N", "#47676a", "paint", [], {}, 0, "", 0, "E"],
    ["99e0ecdc-239d-46f2-9a00-85344c6da5b3", "h", 3, "EW", "", "#d8c8ac", "paint", [[0.01, 0.7, "#577e95", ""], [0.72, 0.98, "#54758b", ""]], {}, 0, "", 0, ""],
    ["9b292b43-fa45-43a2-9cd0-20f69a98c6f2", "h", 3, "N", "", "#a7a59e", "stone", [], {}, 0, "", 0, ""],
    ["9b67f457-109f-4351-8688-a76cb580cdd9", "h", 3, "E", "", "#939ea7", "stone", [], {}, 0, "", 0, ""],
    ["9bfacb73-8d92-4d0e-8243-5a5785a61205", "h", 3, "SNEW", "", "#b99279", "brick", [], {}, 0, "", 0, ""],
    ["9c33fe3c-5e2f-4fb4-9413-ef28c8edcc2a", "s", 3, "ENW", "", "#a9b1b5", "stone", [[0.36, 1.0, "#c4beb6", "농촌이야기"]], {}, 0, "", 0, "S"],
    ["9c4c6a94-9cd6-4ac8-82df-e9f763684ad8", "h", 3, "NS", "", "", "stone", [], {}, 0, "", 0, ""],
    ["a07f4a82-1517-4ef6-a050-f6467c97220e", "h", 3, "SNE", "", "#a9b1b5", "paint", [], {}, 0, "", 0, "E"],
    ["a1425c9e-4c20-4701-8356-3631fb97f77e", "h", 3, "SWNE", "", "#a9b1b5", "paint", [], {}, 0, "", 0, "N"],
    ["a1cdcf9a-ef77-4984-948a-8bf037472e45", "h", 3, "SEN", "", "#a9b1b5", "paint", [], {}, 0, "우정빌라", 0, ""],
    ["a30f0e28-4e18-49c8-bda3-c5aeecb58a68", "s", 3, "ENSW", "", "#706f70", "stone", [[0.07, 1.0, "#79716c", "밤마실"]], {}, 0, "", 0, ""],
    ["a7fef8ee-6770-4e57-aa66-06e4d7e53da9", "h", 2, "SNE", "", "#c9cdd1", "paint", [], {}, 0, "", 0, "E"],
    ["aa5c583a-5e03-458e-abaa-d8377296b65f", "s", 3, "ENS", "", "#c5ae94", "brick", [[0.02, 0.27, "#999087", "프롬로즈네일"]], {}, 1, "", 0, ""],
    ["ac73dfdf-d666-4484-b095-5c9bf6c1048f", "h", 3, "WNS", "", "#706f70", "stone", [], {}, 0, "", 0, "S"],
    ["adc4abd9-8ddb-4dff-98a1-183ec3e252c5", "h", 3, "SNE", "", "#e5e1d8", "paint", [[0.03, 0.98, "#443e42", ""]], {}, 0, "", 0, ""],
    ["addr-3020012200100010032010793", "s", 4, "W", "ES", "#939ea7", "paint", [[0.05, 0.7, "", "에이엘9119"]], {"4": "에이엘9119"}, 0, "에이엘", 0, ""],
    ["addr-3020012200100060011011213", "s", 3, "SW", "NE", "#e5e1d8", "paint", [[0.01, 0.33, "#705891", "보라"], [0.34, 0.99, "#bb7155", "칠구치킨"]], {}, 0, "", 0, ""],
    ["addr-3020012200103930000009267", "s", 3, "SNE", "", "#e5e1d8", "paint", [[0.72, 0.97, "#d8d0bf", "림카페"]], {}, 0, "", 0, "E"],
    ["addr-3020012200103930001008596", "s", 3, "SWN", "", "#a9b1b5", "paint", [[0.05, 0.7, "", "미카엘라"]], {}, 0, "", 0, ""],
    ["addr-3020012200103950008011066", "s", 3, "N", "EW", "", "stone", [[0.05, 0.7, "", "또부리또"]], {}, 0, "", 0, ""],
    ["addr-3020012200103950009010971", "s", 3, "ESN", "W", "", "stone", [[0.05, 0.7, "", "코니스"]], {}, 0, "", 0, ""],
    ["addr-3020012200103950014011210", "s", 4, "SN", "E", "#c9cdd1", "stone", [[0.02, 0.28, "#dcc34f", "전자담배"], [0.29, 0.87, "#353134", "꿔꿔향회전샤브샤브"]], {"2": "스터디카페숲엔나무", "4": "미애부"}, 0, "", 0, ""],
    ["addr-3020012200103950015011186", "s", 3, "NWS", "", "#939ea7", "paint", [[0.05, 0.7, "", "까페펠리쓰"]], {}, 0, "", 0, "W"],
    ["addr-3020012200103970002010633", "h", 3, "NWE", "", "#c9cdd1", "stone", [], {}, 0, "", 0, ""],
    ["addr-3020012200103990012011192", "h", 3, "WS", "NE", "#939ea7", "stone", [], {}, 0, "", 0, ""],
    ["addr-3020012200103990013011151", "s", 3, "NW", "ES", "#706f70", "stone", [[0.05, 0.7, "", "안서동야곱집"]], {}, 0, "", 0, "W"],
    ["addr-3020012200104000005010545", "s", 3, "NW", "", "#706f70", "stone", [[0.07, 0.29, "#685656", "카페크림"], [0.32, 0.5, "#52484a", ""], [0.64, 0.96, "#52484a", ""]], {}, 0, "", 0, ""],
    ["addr-3020012200104030003010594", "s", 3, "EWNS", "", "#706f70", "stone", [[0.05, 0.7, "", "티비씨"]], {}, 0, "", 0, "W"],
    ["addr-3020012200104040009011228", "s", 3, "N", "SW", "#a9b1b5", "stone", [[0.0, 1.0, "#c4beb6", "TOMMY"]], {}, 0, "", 0, ""],
    ["addr-3020012200104040010009464", "h", 3, "EN", "S", "#896b61", "brick", [], {}, 0, "", 0, "N"],
    ["addr-3020012200104060001010898", "s", 3, "WN", "ES", "#a9b1b5", "stone", [[0.5, 0.75, "#788e9c", "우:가"], [0.79, 0.93, "#79716c", ""]], {}, 0, "", 0, ""],
    ["addr-3020012200104060011011660", "s", 3, "E", "S", "#a7a59e", "stone", [[0.0, 0.25, "#788e9c", "하나로마트"], [0.5, 0.89, "#668e86", ""]], {}, 0, "", 0, ""],
    ["addr-3020012200104060020011642", "s", 3, "SWE", "N", "#c7c2b7", "stone", [[0.0, 0.71, "#c4beb6", "우주소년단"], [0.86, 1.0, "#79716c", ""]], {}, 0, "", 0, ""],
    ["addr-3020012200104080014011334", "s", 3, "W", "NES", "#706f70", "stone", [[0.21, 0.89, "#aa5b50", "대포꾼"]], {}, 0, "", 1, ""],
    ["addr-3020012200104080015011399", "s", 2, "WE", "NS", "#706f70", "stone", [[0.04, 1.0, "#a4a2a1", "맛존"]], {}, 0, "", 1, ""],
    ["addr-3020012200104090004011583", "h", 7, "S", "W", "#a7a59e", "stone", [[0.11, 0.91, "#77716b", ""]], {}, 0, "", 1, ""],
    ["addr-3020012200104100004009072", "s", 4, "W", "NES", "#a7a59e", "paint", [[0.18, 0.86, "#b58691", "아저씨"]], {}, 0, "", 1, ""],
    ["addr-3020012200104100007011392", "s", 4, "W", "NES", "", "stone", [[0.05, 0.7, "", "깡소주"]], {}, 0, "", 1, ""],
    ["addr-3020012200104100008011073", "s", 3, "WN", "ES", "#a7a59e", "stone", [[0.0, 0.18, "#79716c", ""], [0.25, 0.57, "#b58691", "오렌즈"], [0.57, 1.0, "#c4beb6", "정통집"]], {}, 0, "", 1, ""],
    ["addr-3020012200104100010011475", "s", 5, "WN", "S", "#9f9b85", "stone", [[0.14, 0.82, "#a4a2a1", "달아오름"]], {}, 0, "담주빌딩", 1, ""],
    ["addr-3020012200104100011004375", "s", 4, "WS", "N", "#706f70", "stone", [[0.0, 0.43, "#c4beb6", "길중간"], [0.46, 1.0, "#a4a2a1", "콜라보에어비눔"]], {}, 0, "", 1, ""],
    ["addr-3020012200104110001009452", "s", 3, "WNS", "E", "#c7c2b7", "stone", [[0.21, 0.43, "#e5dfd9", "씨엠쓰리헤어"], [0.43, 0.61, "#a4a2a1", ""]], {}, 0, "", 0, ""],
    ["addr-3020012200104110003010848", "s", 3, "WE", "N", "#a7a59e", "paint", [[0.07, 0.21, "#a4a2a1", ""], [0.36, 1.0, "#788e9c", "황토비어"]], {}, 0, "", 0, "E"],
    ["addr-3020012200104110006011424", "s", 3, "E", "NS", "", "stone", [[0.05, 0.7, "", "마인하우스"]], {}, 0, "", 0, ""],
    ["addr-3020012200104120011011574", "s", 3, "WE", "", "#c5ae94", "brick", [[0.11, 0.29, "#bc8a5f", ""], [0.29, 1.0, "#c4beb6", "투핸즈업버거"]], {}, 0, "", 0, ""],
    ["addr-3020012200104120014011327", "s", 3, "ESW", "N", "#c7c2b7", "paint", [[0.0, 1.0, "#c4beb6", "오늘은파스타"]], {}, 0, "", 0, "W"],
    ["addr-3020012200104130001009457", "s", 3, "WNS", "", "#939ea7", "stone", [[0.39, 0.75, "#668e86", "카페요아정"], [0.86, 1.0, "#a4a2a1", ""]], {"2": "오픈스페이스"}, 0, "", 0, ""],
    ["addr-3020012200104180001011487", "s", 3, "WNS", "", "#939ea7", "stone", [[0.0, 0.11, "#496579", ""], [0.14, 0.5, "#788e9c", "헤어커커２"], [0.54, 1.0, "#79716c", ""]], {}, 0, "", 0, ""],
    ["addr-3020012200104180002009264", "h", 3, "NSE", "", "#c9cdd1", "paint", [], {}, 0, "", 0, ""],
    ["addr-3020012200104190006011708", "s", 3, "SEWN", "", "#d8c8ac", "paint", [[0.36, 0.89, "#dbceba", "명동만두"]], {}, 0, "", 0, "E"],
    ["addr-3020012200104200008010455", "h", 3, "WS", "N", "#a7a59e", "stone", [], {}, 0, "", 0, ""],
    ["addr-3020012200104200009010346", "s", 3, "WN", "S", "#c7c2b7", "stone", [[0.25, 0.79, "#a4a2a1", "해피치즈스마일"]], {}, 0, "", 0, ""],
    ["addr-3020012200104210001011596", "s", 3, "WN", "E", "#a7a59e", "paint", [[0.14, 0.75, "#52484a", "아웃닭"]], {}, 0, "", 0, ""],
    ["addr-3020012200104210002010733", "s", 3, "NE", "WS", "#c7c2b7", "paint", [[0.05, 0.7, "", "이츠올라잇"]], {"2": "엽기떡볶이"}, 0, "", 0, ""],
    ["addr-3020012200104210009010671", "s", 3, "WNS", "", "#c7c2b7", "stone", [[0.11, 0.46, "#788e9c", "아찌칼국수"], [0.46, 1.0, "#a4a2a1", ""]], {}, 0, "프라하빌", 0, ""],
    ["addr-3020012200104220001010734", "s", 3, "WN", "ES", "#a9b1b5", "stone", [[0.05, 0.7, "", "씨유궁동"]], {}, 0, "", 0, ""],
    ["addr-3020012200104220002011597", "s", 3, "EN", "SW", "#c9cdd1", "stone", [[0.36, 0.61, "#e5dfd9", "카페보스대전"], [0.86, 0.96, "#a4a2a1", ""]], {}, 0, "", 0, "N"],
    ["addr-3020012200104220005010918", "s", 3, "EW", "SN", "#ccaaaa", "paint", [[0.11, 0.36, "#a4a2a1", "크라운호프"], [0.46, 0.61, "#788e9c", ""], [0.61, 0.79, "#d2bd95", ""]], {}, 0, "", 0, ""],
    ["addr-3020012200104220006011748", "s", 3, "E", "N", "#c7c2b7", "stone", [[0.05, 0.7, "", "바삭공장충남대"]], {}, 0, "", 0, ""],
    ["addr-3020012200104220007011837", "s", 3, "SWE", "", "#c9cdd1", "paint", [[0.0, 0.43, "#a4a2a1", "델마"], [0.43, 1.0, "#c4beb6", "안"]], {}, 0, "", 0, ""],
    ["addr-3020012200104230003011848", "s", 3, "NS", "", "", "stone", [[0.05, 0.7, "", "바오밥나무"]], {}, 0, "", 1, ""],
    ["addr-3020012200104230004011876", "s", 4, "SNE", "", "#c5ae94", "paint", [[0.0, 0.18, "#bc8a5f", ""], [0.25, 0.46, "#d2bd95", "수라간손두부"], [0.46, 0.79, "#d2bd95", ""]], {}, 0, "", 1, "N"],
    ["addr-3020012200104230006010677", "s", 4, "NSW", "E", "#939ea7", "stone", [[0.54, 0.71, "#496579", ""], [0.71, 0.82, "#788e9c", ""], [0.89, 1.0, "#788e9c", ""]], {}, 0, "", 1, ""],
    ["addr-3020012200104230007011900", "h", 2, "SN", "W", "#a7a59e", "stone", [], {}, 0, "", 1, "N"],
    ["addr-3020012200104240001010761", "s", 3, "WSN", "", "#9f9b85", "stone", [[0.18, 0.39, "#496579", "대전모바일"], [0.46, 0.93, "#496579", "로데오플라워"]], {}, 0, "", 1, ""],
    ["addr-3020012200104240002011939", "s", 3, "NS", "", "#939ea7", "stone", [[0.05, 0.7, "", "헤어파티"]], {}, 0, "", 1, ""],
    ["addr-3020012200104240007012309", "s", 2, "NS", "E", "#a9b1b5", "stone", [[0.25, 0.54, "#52484a", "고고바이크"], [0.68, 1.0, "#a4a2a1", ""]], {}, 0, "", 1, ""],
    ["addr-3020012200104250013010484", "s", 3, "W", "SN", "", "stone", [[0.05, 0.7, "", "마틴"]], {}, 0, "", 0, ""],
    ["addr-3020012200104260018011719", "s", 3, "WS", "N", "#a7a59e", "paint", [[0.0, 0.61, "#c4beb6", "빠삭"], [0.61, 0.86, "#788e9c", ""]], {}, 0, "", 0, ""],
    ["addr-3020012200104270001010733", "s", 3, "WNS", "E", "#b99279", "brick", [[0.18, 0.39, "#b58691", "주감"], [0.39, 0.54, "#bc8a5f", ""], [0.54, 0.71, "#c4beb6", ""], [0.79, 1.0, "#c46d57", ""]], {}, 0, "", 0, ""],
    ["addr-3020012200104270003010342", "h", 3, "E", "SWN", "#a7a59e", "stone", [], {}, 0, "좌석호", 0, ""],
    ["addr-3020012200104310013011929", "h", 3, "SWNE", "", "#e5e1d8", "paint", [], {}, 1, "", 0, ""],
    ["addr-3020012200104330002010728", "h", 3, "NWE", "", "#a9b1b5", "stone", [], {}, 0, "", 0, ""],
    ["addr-3020012200104330003011483", "s", 3, "EW", "", "#939ea7", "stone", [[0.57, 0.93, "#496579", "작업공간"]], {}, 0, "", 0, ""],
    ["addr-3020012200104330010011901", "s", 3, "WSN", "", "#a7a59e", "stone", [[0.29, 0.46, "#79716c", ""], [0.54, 0.89, "#c4beb6", "딤섬관"]], {}, 0, "", 0, ""],
    ["addr-3020012200104880002010741", "h", 3, "EN", "S", "#9f9b85", "stone", [], {}, 0, "", 0, ""],
    ["addr-3020012200104970001000001", "s", 3, "WN", "S", "#9f9b85", "brick", [[0.0, 0.11, "#79716c", ""], [0.14, 0.43, "#b58691", "커피하우스혜"], [0.43, 0.61, "#c4beb6", ""], [0.61, 1.0, "#79716c", ""]], {}, 0, "", 0, ""],
    ["addr-3020012200104970006012568", "s", 3, "SNEW", "", "#c7c2b7", "stone", [[0.0, 0.18, "#bea46c", ""], [0.18, 0.64, "#c4beb6", "테테"], [0.64, 0.79, "#aa5b50", ""]], {}, 0, "학사빌라", 0, ""],
    ["addr-3020012200104980000016190", "s", 3, "WNES", "", "#939ea7", "stone", [[0.05, 0.7, "", "에이트베이커리"]], {"3": "제이유"}, 0, "", 0, ""],
    ["addr-3020012300101000000011567", "s", 3, "WN", "S", "#9f9b85", "stone", [[0.14, 0.61, "#8d5e50", "달구지막창"], [0.61, 0.82, "#788e9c", "루브론바버샵"]], {}, 0, "", 0, "N"],
    ["addr-3020012300101000015011643", "s", 3, "WSE", "N", "#a7a59e", "stone", [[0.04, 0.21, "#52484a", ""], [0.21, 0.39, "#788e9c", ""], [0.61, 0.82, "#bc8a5f", "숨은달인회·물회"]], {}, 0, "", 0, "S"],
    ["addr-3020012300101050000011587", "s", 3, "WSN", "", "#a7a59e", "stone", [[0.21, 0.54, "#a4a2a1", "해이커피"], [0.54, 0.86, "#c4beb6", ""]], {}, 0, "", 0, "N"],
    ["addr-3020012300101050003009078", "s", 3, "W", "ESN", "#a7a59e", "stone", [[0.32, 0.61, "#c4beb6", "노랑통닭궁동"], [0.75, 0.96, "#79716c", ""]], {}, 0, "", 0, ""],
    ["aed3f9c9-d07e-4ada-8333-b530a0c5f76d", "s", 3, "EN", "", "#a7a59e", "stone", [[0.57, 1.0, "#a4a2a1", "33블럭"]], {}, 0, "", 0, ""],
    ["af12be7a-0512-4727-b7c6-23715a8b2bfc", "s", 3, "ESWN", "", "#a7a59e", "paint", [[0.0, 1.0, "#a4a2a1", "헤이마오차이"]], {}, 0, "", 0, "S"],
    ["b0ab9918-5b26-4866-ae9e-068a6f9fd8f4", "h", 3, "NESW", "", "#a7a59e", "stone", [], {}, 0, "", 0, "E"],
    ["b0c1f984-4023-4a02-beda-283b0fe1e06b", "h", 3, "WSN", "", "#896b61", "brick", [], {}, 0, "", 0, "S"],
    ["b128565e-46c5-4de0-bd88-e192009d0d13", "h", 2, "NESW", "", "#896b61", "brick", [], {}, 0, "", 0, "E"],
    ["b14f8003-5bf0-444f-afcf-558a3c1ebdf4", "h", 3, "EWNS", "", "#ccaaaa", "paint", [], {}, 0, "", 0, ""],
    ["b199b185-e2b5-473b-8b45-e7543e890478", "h", 3, "ESN", "", "#a9b1b5", "paint", [], {}, 0, "", 0, ""],
    ["b2324f04-7029-48ef-864d-5f4238ae168a", "h", 2, "ESWN", "", "#939ea7", "paint", [], {}, 0, "", 0, ""],
    ["b2886f69-b7db-4891-b73b-60a9d1793702", "s", 3, "NSW", "", "#a7a59e", "paint", [[0.11, 0.61, "#52484a", "비에이치씨대전"]], {}, 0, "", 0, ""],
    ["b2c0a211-d2ac-4447-834c-a9a86d14417f", "s", 3, "W", "NS", "#a7a59e", "stone", [[0.14, 0.36, "#79716c", "서울양복점"], [0.36, 0.93, "#a4a2a1", ""]], {}, 0, "", 0, ""],
    ["b30cf9e3-f493-4662-971d-3b06a02eb367", "h", 3, "SNEW", "", "#a9b1b5", "paint", [], {}, 0, "", 0, "E"],
    ["b3ff0bae-86c2-4f4b-972d-52ff5ddafc61", "h", 2, "SN", "", "", "stone", [], {}, 0, "", 0, ""],
    ["b4499a1c-c63d-47f0-85b7-303a1ced1885", "h", 2, "NS", "", "#9f9b85", "paint", [], {}, 0, "", 0, "E"],
    ["b49b0401-8685-4518-a432-5ca427cdebd2", "h", 3, "ESW", "", "#a9b1b5", "paint", [], {}, 0, "", 0, ""],
    ["b4b0db47-9cff-4d5e-b922-df03319a75bd", "h", 2, "ESN", "", "#a9b1b5", "paint", [], {}, 0, "", 0, ""],
    ["b5ba4a86-e9bb-4890-aaaa-079b8eeab693", "h", 3, "SEW", "", "#a9b1b5", "paint", [], {}, 0, "", 0, ""],
    ["b5c5473f-37e2-41d0-9853-da2a69a7da40", "h", 3, "EW", "", "#939ea7", "paint", [], {}, 0, "", 0, ""],
    ["b62f3a24-27b5-42c8-8946-a2e93e3edcf9", "h", 3, "SEWN", "", "#939ea7", "stone", [], {}, 0, "", 0, ""],
    ["b72dce69-2110-4255-92e6-7682f399817c", "h", 2, "SWNE", "", "", "stone", [], {}, 0, "", 0, ""],
    ["b7f62ee1-6038-4629-8900-37168c2a83d9", "h", 3, "EW", "", "#a9b1b5", "stone", [], {}, 0, "", 0, ""],
    ["b83bde4b-9b18-4f26-afb2-ec88ca78162c", "s", 3, "NEW", "", "#a7a59e", "paint", [[0.04, 0.21, "#788e9c", ""], [0.25, 0.79, "#a4a2a1", "누오보나폴리"]], {"3": "누오보나폴리"}, 0, "", 0, ""],
    ["b91992bf-86a5-42d3-adeb-225dbb4b99e3", "h", 3, "EWNS", "", "#a9b1b5", "stone", [], {}, 0, "", 0, ""],
    ["b9efa58b-bac5-4dd9-a019-9ad58f3d9962", "h", 3, "SWN", "E", "#896b61", "brick", [], {}, 0, "", 0, "W"],
    ["bc1bd9bb-0aad-48b4-8926-869510c677f5", "h", 3, "SE", "", "#a7a59e", "stone", [], {}, 0, "", 0, ""],
    ["be21c87e-97ca-4261-aa0b-b81caa055c2a", "s", 3, "NS", "", "#939ea7", "stone", [[0.25, 0.79, "#a4a2a1", "서원짬뽕"]], {}, 0, "", 0, ""],
    ["be3a66ac-b4ea-4697-b0ac-9b6fd59a5e98", "s", 3, "ES", "", "#c9cdd1", "stone", [[0.32, 1.0, "#52575c", "투더돼지"]], {}, 0, "", 0, ""],
    ["be8ffc5a-9f0b-4c0a-951d-b2346d5feec3", "h", 3, "WES", "N", "", "stone", [], {}, 0, "", 0, ""],
    ["be9efdbb-d1ab-4157-abb4-074616962d02", "h", 3, "ESWN", "", "#9f9b85", "paint", [], {}, 0, "", 0, "N"],
    ["bf1bd250-d402-4c42-a5ac-7776c52e0e79", "h", 2, "WNES", "", "#706f70", "stone", [], {}, 0, "", 0, ""],
    ["bf7193ec-17a2-4896-b8df-832214fc4fe7", "h", 3, "NS", "", "", "stone", [], {}, 0, "", 0, ""],
    ["c142d6b7-039a-4268-9bd1-c09712acc8c7", "h", 2, "WSNE", "", "#939ea7", "paint", [], {}, 0, "", 0, ""],
    ["c1a3e970-4507-4ad1-a8c8-e68aaac13f3e", "h", 3, "NES", "", "#939ea7", "stone", [], {}, 0, "", 0, ""],
    ["c27a65bc-f8e2-4ae2-bdc4-8845e97d319a", "h", 3, "WES", "", "#939ea7", "paint", [], {}, 0, "", 0, "S"],
    ["c2e115bf-fad9-4711-a28e-6b6950f5681d", "h", 2, "NE", "WS", "#a27b6b", "brick", [], {}, 0, "", 0, ""],
    ["c5813682-b9d0-4e03-9160-ddc8c092a715", "s", 3, "WESN", "", "#9f9b85", "stone", [[0.05, 0.7, "", "메리유"]], {"2": "한궁양꼬치", "3": "옥술"}, 0, "", 0, "N"],
    ["c677a064-9e76-4140-accb-3d857fb58419", "h", 3, "SNE", "", "#a9b1b5", "stone", [], {}, 0, "", 0, "N"],
    ["c677a064-9e76-4140-accb-3d857fb58419-1", "h", 3, "SWN", "", "#a7a59e", "paint", [], {}, 0, "", 0, "N"],
    ["c6d4a797-f1b2-4bd2-a0e8-783afcc387fc", "h", 3, "WSN", "", "", "stone", [], {}, 0, "", 0, ""],
    ["c7185b5f-e720-47a2-b9f0-1a170a1ef213", "h", 3, "NSE", "", "#a9b1b5", "stone", [], {}, 0, "", 0, ""],
    ["c8638c5c-0b9a-48cb-bcbb-e98093b61927", "h", 3, "NE", "", "#a7a59e", "stone", [], {}, 0, "", 0, ""],
    ["c9276ab1-419a-45f1-b8f4-41654fe7c740", "h", 3, "WEN", "", "#9f9b85", "stone", [], {}, 0, "", 0, "N"],
    ["ca55fe09-f9c8-45bf-a922-389f22126f9d", "h", 3, "EN", "", "#a9b1b5", "paint", [], {}, 0, "", 0, ""],
    ["cc073fa8-a3a2-44e7-aa91-19d2339e9ea3", "h", 3, "ENS", "W", "#a7a59e", "paint", [], {}, 0, "", 0, ""],
    ["cc93496d-337f-41b0-b627-992ec7eed1f4", "s", 3, "WN", "S", "#706f70", "stone", [[0.0, 0.68, "#8d5e50", "럭키스트라이크식당"]], {}, 0, "", 0, ""],
    ["cd2bf5d7-2ce4-4f2b-9ef3-7be729da79f0", "s", 3, "WNS", "", "#c9cdd1", "stone", [[0.0, 1.0, "#8d5e50", "Hot Pot & Mala Tang"]], {"2": "카우포훠궈마라탕"}, 0, "", 0, "S"],
    ["cd8036ea-c40c-452c-a9ec-a4cef116ab2e", "h", 2, "SNE", "", "#9f9b85", "stone", [], {}, 0, "", 0, ""],
    ["ceb65517-ea42-4582-b91f-8032f73c149f", "s", 3, "WNS", "", "", "stone", [[0.05, 0.7, "", "맛존에프엔비"]], {}, 0, "", 0, ""],
    ["cedd63d7-5601-477d-b77f-11e15fec0b83", "h", 3, "SWNE", "", "#a9b1b5", "stone", [], {}, 0, "", 0, ""],
    ["cf6f1995-de8c-4015-ad26-54ec31ba82fd", "h", 3, "NES", "", "#a9b1b5", "paint", [], {}, 0, "", 0, "E"],
    ["cf72dde7-79f2-43e1-b15b-e289a8c97dd5", "h", 2, "WNS", "", "#939ea7", "paint", [], {}, 0, "", 0, ""],
    ["d1898b1b-8ac0-496d-a745-1203a751c4e1", "h", 3, "SNE", "", "#c7c2b7", "stone", [], {}, 0, "", 0, ""],
    ["d1898b1b-8ac0-496d-a745-1203a751c4e1-1", "h", 3, "WNS", "", "#c7c2b7", "paint", [], {}, 0, "", 0, "S"],
    ["d1b538c3-0857-4eeb-81e4-794c3ecdd13d", "h", 3, "EW", "", "", "stone", [], {}, 0, "", 0, ""],
    ["d1e2e619-6f48-4d5e-9b82-217c4ac32f42", "s", 3, "NES", "", "#896b61", "brick", [[0.0, 0.61, "#8d5e50", "욧골공원뒷골목모퉁이식당"]], {}, 0, "", 0, ""],
    ["d3f52c3c-0824-4f7a-ad8d-a24b0f2ec07d", "h", 3, "NS", "", "#a9b1b5", "stone", [], {}, 0, "", 0, ""],
    ["d57025d0-5be7-4349-a078-61b53053b18a", "h", 2, "ENS", "", "", "stone", [], {}, 0, "", 0, ""],
    ["d571025b-5384-46e9-80b8-71a3ef14bb0f", "s", 3, "EWN", "", "#939ea7", "paint", [[0.05, 0.7, "", "프랜즈도넛"]], {}, 0, "", 0, "W"],
    ["d65d7e6f-318a-411f-85e2-b6cf8ca65dd5", "h", 2, "WES", "", "", "stone", [], {}, 0, "", 0, ""],
    ["d797944b-6e00-4eae-b381-52984bd5bfdf", "h", 3, "NSW", "", "#a7a59e", "stone", [], {}, 0, "", 0, ""],
    ["d83ff3d7-ed26-44e0-9e2d-95ab99e392ba", "h", 3, "WNES", "", "#9f9b85", "paint", [], {}, 0, "", 0, ""],
    ["d84a259c-1b74-49e9-88fe-69b1102b5968", "h", 2, "SWN", "", "#706f70", "stone", [], {}, 0, "", 0, "W"],
    ["d9103d88-b349-4c2b-9599-b53bbde19a2d", "h", 2, "WSN", "", "", "stone", [], {}, 0, "", 0, ""],
    ["da2bd591-48dc-48f5-b4ad-c9b8ca474192", "h", 2, "EWN", "", "#939ea7", "stone", [], {}, 0, "", 0, ""],
    ["dba4334a-1afa-4c27-9716-cd3430c9727c", "h", 2, "ENS", "", "", "stone", [], {}, 0, "", 0, ""],
    ["dbc49906-498e-42f6-ab76-4092d200e71f", "h", 3, "EWN", "", "#a9b1b5", "stone", [], {}, 0, "", 0, ""],
    ["e282bd57-2aa8-4b98-a574-d264268c84bf", "s", 3, "ESWN", "", "#9f9b85", "paint", [[0.0, 0.75, "#a4a2a1", "더란들"]], {}, 0, "한창빌", 0, ""],
    ["e42abe42-ea43-4614-bec2-aa1f05b3308f", "h", 2, "ES", "", "", "stone", [], {}, 0, "", 0, ""],
    ["e438d550-9742-40db-bfb9-3d3296904942", "h", 3, "NES", "W", "#c9cdd1", "stone", [], {}, 0, "", 0, ""],
    ["e6a26a7f-9ae4-470b-919d-f2b8df8ea8a8", "s", 3, "ENS", "", "#a9b1b5", "paint", [[0.0, 1.0, "#a4a2a1", "세븐일레븐"]], {}, 0, "", 0, ""],
    ["e704c886-dd57-438a-bf2b-3d61cba122c1", "h", 2, "WESN", "", "", "stone", [], {}, 0, "", 0, ""],
    ["e73e1c61-e820-4841-ad5a-c8fd6610409f", "s", 3, "SEN", "W", "#c7c2b7", "paint", [[0.04, 0.39, "#79716c", "아토"]], {}, 0, "동궁의아침", 0, "N"],
    ["e7b24ea3-b63e-4f88-9010-7d1cbe10ebe4", "h", 3, "NWES", "", "#a9b1b5", "paint", [], {}, 0, "", 0, "W"],
    ["e7c70c28-0efc-4930-b675-dbfa68d5a266", "h", 3, "E", "W", "#939ea7", "paint", [], {}, 0, "", 0, ""],
    ["e9020629-dc05-4b3a-854e-49e93dee9aef", "h", 2, "WESN", "", "", "stone", [], {}, 0, "", 0, ""],
    ["e92bd854-8076-4070-b22e-22734fb563d1", "h", 2, "SWNE", "", "#d8c8ac", "paint", [], {}, 0, "", 0, ""],
    ["e9650492-6833-4c4b-b5b7-7987e3e19982", "s", 3, "NESW", "", "#939ea7", "paint", [[0.07, 0.96, "#a4a2a1", "카페소신"]], {}, 0, "", 0, ""],
    ["ea9f2c23-cf45-43f4-9adf-9ffdb04886ef", "h", 3, "ESWN", "", "#a7a59e", "paint", [], {}, 0, "", 0, ""],
    ["eb71f89d-2f23-4959-9378-cb70365aa90a", "h", 2, "ESW", "", "", "stone", [], {}, 0, "", 0, ""],
    ["ec0b6962-2ffe-4a5e-8b85-1c4e46f4ccf2", "h", 3, "SWN", "", "#a9b1b5", "paint", [], {}, 0, "", 0, ""],
    ["ee43fe7d-b303-487a-95d6-a7ef2cf2f5dd", "h", 2, "EW", "", "#939ea7", "stone", [], {}, 0, "", 0, ""],
    ["efdc101e-324e-4678-9ec0-09d14dd78aff", "h", 3, "EWNS", "", "#9f9b85", "stone", [], {}, 0, "", 0, "W"],
    ["f054095d-4e5b-4676-92c2-62462dddf8a9", "h", 3, "SNEW", "", "#a9b1b5", "paint", [], {}, 0, "", 0, ""],
    ["f12a5558-6b94-401f-926b-7b3ad91827a6", "h", 3, "ESN", "", "#c9cdd1", "paint", [], {}, 0, "", 0, ""],
    ["f15811ff-a979-4eec-bd7d-b07f5ea8bdbb", "h", 3, "ESN", "", "", "stone", [], {}, 0, "", 0, ""],
    ["f237ff24-60bf-4ab3-a542-bed9895a5665", "h", 3, "SNEW", "", "#c7c2b7", "stone", [], {}, 0, "", 0, "N"],
    ["f31c339d-1f81-4225-b075-85cf86de3ab2", "h", 3, "WNE", "", "#939ea7", "paint", [], {}, 0, "", 0, ""],
    ["f4447246-ea3b-4690-a2fc-736a3596d53b", "s", 3, "ENW", "S", "#a7a59e", "stone", [[0.0, 0.36, "#52484a", "괜찮아닭은살안쪄"], [0.39, 0.75, "#79716c", ""]], {"2": "치맥맥"}, 0, "", 0, ""],
    ["f4974f1f-6365-494d-8fc5-76f138738b10", "s", 3, "SWN", "", "#b99279", "brick", [[0.64, 0.96, "#788e9c", "글로리데이즈"]], {}, 0, "", 0, ""],
    ["f5a9fe9a-ef95-4115-9fd5-9f6a2bf59e77", "h", 2, "WE", "S", "#a7a59e", "paint", [], {}, 0, "", 0, ""],
    ["f5e39394-612d-4863-a2bc-b86be07479c0", "s", 3, "SN", "", "#9f9b85", "stone", [[0.05, 0.7, "", "경성마라탕엔양꼬치"]], {}, 0, "", 0, ""],
    ["f8beeb66-2fc6-4e00-becc-3d9f32f4214f", "s", 3, "WESN", "", "#896b61", "brick", [[0.21, 0.82, "#8d5e50", "할로"]], {}, 0, "", 0, ""],
    ["f8fb3cfc-b14a-46de-a74a-1925e7aa238b", "h", 3, "EW", "", "#c7c2b7", "paint", [], {}, 0, "", 0, ""],
    ["f95fbb1b-2572-49b2-944f-e5651cb5e754", "s", 3, "SWE", "", "#b99279", "brick", [[0.0, 0.29, "#bc8a5f", "베어당"], [0.46, 0.71, "#bc8a5f", ""]], {}, 0, "", 0, ""],
    ["fa1c8546-af66-4292-992e-b1120478f598", "h", 3, "NSW", "", "#939ea7", "stone", [], {}, 0, "", 0, ""],
    ["faadbc54-b39e-416c-a953-f272b6a3d5cc", "h", 3, "E", "W", "#c7c2b7", "stone", [], {}, 0, "", 0, ""],
    ["fb04c8bb-f297-45e8-9dbd-c18d8667d965", "h", 3, "NWS", "", "#a9b1b5", "paint", [], {}, 0, "", 0, "W"],
    ["fb33bb7e-1070-4f6a-8359-0815369cc38f", "h", 2, "ESWN", "", "#a9b1b5", "paint", [], {}, 0, "", 0, ""],
    ["fc20b4cc-ecc0-4a6b-b3c2-f43aeb115d21", "h", 2, "NWS", "", "#706f70", "paint", [], {}, 0, "", 0, "W"],
    ["fc8aaebe-9054-48a5-bece-c28b98a9755c", "h", 3, "SWNE", "", "#9f9b85", "stone", [], {}, 0, "", 0, "W"],
    ["fd66f5aa-556c-4e01-900c-8b6311e0f390", "h", 3, "WNS", "", "", "stone", [], {}, 0, "", 0, ""],
    ["fe8a8d00-0684-4907-ab38-33cd1b2679bf", "s", 3, "WNS", "", "#a7a59e", "stone", [[0.32, 0.61, "#dbceba", "30초커피"], [0.64, 1.0, "#788e9c", "금용통신"]], {"2": "알리바바트레져"}, 0, "", 0, ""],
    ["fef190df-e7bf-47df-92ff-b1e3b597a04a", "h", 2, "SNE", "", "", "stone", [], {}, 0, "", 0, ""],
    ["fefe01fa-8c62-46c2-bb2f-44b226a8db66", "s", 3, "EW", "", "#706f70", "stone", [[0.05, 0.7, "", "채"]], {}, 0, "", 0, ""],
    ["ff396518-5fbb-44cc-8b02-18e8939993db", "h", 3, "SNW", "", "#a7a59e", "paint", [], {}, 0, "", 0, ""],
  ];
  // </auto-table>
  const lum = hex => { const v = parseInt(hex.slice(1), 16); return ((v >> 16 & 255) * .3 + (v >> 8 & 255) * .59 + (v & 255) * .11) / 255; };
  const wallsBy = { s: ['#d6d1c6', '#c9c4b8', '#b9b6ad', '#d8cdbb'], h: ['#e3ddd2', '#d9cfc0', '#cfc8bb', '#b98f78', '#9e6f5c', '#c8c2b6'] };
  // 자동 표 전체를 켜면 하늘에서 본 지붕과 높이는 나아지지만, 거리 눈높이에서는 기존 동네 렌더러(사진 원화 점포)보다
  // 확실히 낫다고 보기 어려운 건물이 섞여 있었다(문서의 비교 참고). 그래서 지금은 건축물대장으로 층수를 확인한 행만 쓴다.
  // 모두 켜려면 AUTO_ALL을 true로.
  const AUTO_ALL = false;
  for (const [osm, kind0, F, streets, party, wall0, fin0, stores, tenants, park, name, known, front2] of auto) {
    if (!AUTO_ALL && !known) continue;
    const kind = known && F >= 4 ? 's' : kind0;
    const h = hash(osm), main = streets[0];
    const wall = wall0 || wallsBy[kind][Math.floor(h * wallsBy[kind].length)];
    const fin = wall0 ? fin0 : (lum(wall) < .62 && kind === 'h' ? 'brick' : fin0);
    const shopList = stores.filter(([a, b]) => b - a > .07).map(([a, b, col, nm]) => {
      const [p0, i0] = brand(nm || osm);
      const paper = col || p0, ink = nm ? (col ? (lum(col) > .55 ? '#2a2623' : '#fbf7ee') : i0) : null;
      return [a, b, { name: nm || '', paper, ink, door: b - a > .22 ? 'c' : false }];
    });
    // 점포 사이 가장 넓은 빈 구간에 계단실 출입구
    let entry = null, gap = 0, last = 0;
    for (const [a, b] of [...shopList.map(x => [x[0], x[1]]).sort((p, q) => p[0] - q[0]), [1, 1]]) {
      if (a - last > gap && a - last >= .08) { gap = a - last; entry = [last + .01, Math.min(a - .01, last + .16)]; }
      last = Math.max(last, b);
    }
    if (kind === 's' || shopList.length) {
      const st = {};
      st[main] = { stores: shopList, entry: F > 1 ? entry : null, floor: F >= 5 || h < .3 ? 'strip' : 'punched', blade: F >= 5 && Object.keys(tenants).length ? (h < .5 ? .02 : .98) : null };
      for (const d of streets.slice(1)) st[d] = { floor: 'punched', tenants: false };
      // 지도의 정면이 거리뷰 판독 면과 다르면(모서리 건물) 그쪽에도 첫 상호 점포를 낸다
      if (front2 && kind === 's') {
        const nm = shopList[0]?.[2].name || '', [p1, i1] = brand(nm || osm + 'f');
        st[front2] = { stores: [[.08, .72, { name: nm, paper: shopList[0]?.[2].paper || p1, ink: shopList[0]?.[2].ink || i1 }]], entry: F > 1 ? [.78, .92] : null, floor: 'punched', tenants: false };
      }
      const low = F <= 3;
      area['osm:' + osm] = commercial({
        floors: F, wall, fin, glass: ['#4f666b', '#55696d', '#4a6168', '#5b6f70'][Math.floor(h * 4)], name: name || null,
        ground: low ? 3.6 : 4.0, story: low ? 2.95 : 3.2, party: [...party], tenants, streets: st,
        partyCol: ['#cfcbc1', '#c8c4ba', '#d6d2c8'][Math.floor(h * 3)],
        upper: low ? { bay: 2.9 + h, ratio: .46 + h * .12, sill: .95, win: 1.35, pier: .55 } : { sill: 1.0, win: 1.6 + h * .25 },
        rooftop: { x: .2 + h * .6, z: .3 + (h * 7 % 1) * .4, w: 3.4, d: 4.2, h: 2.7 },
      });
    } else {
      area['osm:' + osm] = villa({
        floors: F, wall, fin, street: main, party: [...party], piloti: !!park, name: name || null, seed: h,
        stair: h < .5 ? .12 : .88, rail: h < .35 ? '#4a4d50' : h < .55 ? '#e9e7e1' : null,
        band: h > .62 ? (fin === 'brick' ? '#d9d4c8' : '#b7b2a6') : null, ox: .2 + h * .6, baseCol: ['#8f8b84', '#6f6d69', '#a39b8c'][Math.floor(h * 3)],
      });
    }
  }
})();
