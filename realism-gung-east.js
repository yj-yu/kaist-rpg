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
    if (/optical|emart|이마트|씨유|CU|세븐|마트|편의|약국|옵티컬|안경|통신|네일|뷰티|헤어/i.test(name))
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
    const n = Math.max(1, Math.round(w / 1.75)), door = s.door ?? 'c';
    const di = door === false ? -1 : door === 'l' ? n - 1 : door === 'r' ? 0 : Math.floor(n / 2);
    const bay=w/n, left=u0+di*bay, right=left+bay;
    // Keep the 25 cm display plinth out of the actual doorway.
    const kick=(a,b)=>{if(b-a>.01)e.quad(a,b,0,.25,.02,s.kick || '#55585a','stone');};
    if(di<0)kick(u0,u1);
    else {
      kick(u0,left);kick(right,u1);
      e.quad(left,right,0,.105,.033,frame,'metal');
      c.face([P(left,.105,.033),P(right,.105,.033),P(right,.105,-.052),P(left,.105,-.052)],'#afa99d','metal');
    }
    e.quad(u0, u1, .02, gt, -D, room.back, 'paint');
    // A recessed display behind the existing three-dimensional shop fittings.
    if ((s.name || s.interiorName) && w > 1.5) c.display?.([
      P(u0,.04,-D+.035), P(u1,.04,-D+.035), P(u1,gt,-D+.035), P(u0,gt,-D+.035)
    ], s.name || s.interiorName, '#cac8c2');
    c.face([P(u0, .03, 0), P(u1, .03, 0), P(u1, .03, -D), P(u0, .03, -D)], room.floor, 'paint');
    c.face([P(u0, gt, 0), P(u1, gt, 0), P(u1, gt, -D), P(u0, gt, -D)], room.ceil, 'paint');
    for (const u of [u0, u1]) c.face([P(u, 0, 0), P(u, 0, -D), P(u, gt, -D), P(u, gt, 0)], room.side || room.back, 'paint');
    for (let k = 0; k < 2; k++) c.face([P(u0 + .3, gt - .02, -.5 - k * 1.1), P(u1 - .3, gt - .02, -.5 - k * 1.1), P(u1 - .3, gt - .02, -.7 - k * 1.1), P(u0 + .3, gt - .02, -.7 - k * 1.1)], '#fbfaf2', 'paint');
    if (room.kind === 'bicycle') {
      // Estimated slat wall and work bench behind the bike. Leave the
      // door bay clear of the restaurant tables used by the fallback.
      const mid=u0+bay/2;
      block(e,mid,.03,-D+.53,bay-.22,.81,.48,'#464747','metal');
      block(e,mid,.84,-D+.58,bay-.16,.048,.55,'#aa9075');
      for(let i=0;i<7;i++)
        e.quad(u0+.11,u0+bay-.11,1+i*.21,1.04+i*.21,-D+.083,'#868482','metal');
    } else if (s.roundDecals) {
      // Low display case with thin illuminated shelves, leaving the rear wall visible.
      const margin=Math.min(.32,w*.12);
      block(e,(u0+u1)/2,.03,-D+.72,w-2*margin,.62,.57,'#373b3e');
      for (const y of [.66,.95,1.24]) {
        block(e,(u0+u1)/2,y,-D+.75,w-2*margin,.035,.5,'#e2ddd1');
        for(let u=u0+margin+.2;u<u1-margin-.12;u+=.36) {
          for(const k of [-.053,.053]) e.quad(u+k-.046,u+k+.046,y+.05,y+.11,-D+.69,'#303437','paint');
          e.quad(u-.018,u+.018,y+.084,y+.096,-D+.69,'#303437','paint');
        }
      }
    } else if (room.kind === 'shelf') {
      block(e, (u0 + u1) / 2, 0, -D + .5, w - .4, 1.9, .45, '#c4c4be');
      const m = Math.max(1, Math.round((w - .5) / .9));
      room.goods.forEach((g, k) => { for (let j = 0; j < m; j++) if ((j + k) % 3) e.quad(u0 + .25 + (w - .5) * j / m + .05, u0 + .25 + (w - .5) * (j + 1) / m - .05, .35 + k * .42, .62 + k * .42, -D + .51, room.goods[(j + k) % room.goods.length], 'paint'); });
    } else {
      block(e, (u0 + u1) / 2, 0, -D + .9, w * .7, 1.05, .6, room.counter);
      const mw = Math.min(1.6, w * .4); e.quad((u0 + u1) / 2 - mw / 2, (u0 + u1) / 2 + mw / 2, 1.6, 2.15, -D + .01, room.menu, 'paint');
      if (w > 2.4) for (let k = 0; k < Math.floor(w / 1.6); k++) block(e, u0 + .8 + k * 1.6, 0, -.6, .7, .72, .7, room.table);
    }
    c.shopGlass?.([P(u0,.25,0),P(u1,.25,0),P(u1,gt,0),P(u0,gt,0)]);
    // 유리 윗부분에 비친 간판 그늘(얇은 어두운 띠)
    e.quad(u0, u1, gt - .35, gt, -.03, '#3b4446', 'glass');
    // 창틀(알루미늄 기둥과 가로대), 문
    for (let j = 0; j < n; j++) if (j !== di) block(e, u0 + bay * (j + .5), .25, .03, bay, .06, .08, frame);
    if (di >= 0) {
      const du=(left+right)/2, head=Math.min(2.2,gt-.07);
      // Use the existing room behind the glass where one is defined.
      // Preserve opaque and custom painted panels on unnamed units.
      if(!s.clearDoor && !s.name && !s.interiorName)
        e.quad(left+.06,right-.06,.105,head,-.04,'#2d3a3d','glass');
      else if(gt>.25)
        c.shopGlass?.([P(left,.105,0),P(right,.105,0),P(right,.25,0),P(left,.25,0)]);
      block(e,du,head,.03,bay,.07,.08,frame);
      // Inferred double leaf, anchored pulls and rubber meeting seal.
      e.quad(du-.018,du+.018,.105,head,.028,'#313434','metal');
      for(const k of [-.09,.09]){
        const u=du+k;
        block(e,u,.95,.087,.035,.55,.04,'#c9cbc6','metal');
        for(const y of [.982,1.43])c.face([P(u-.016,y,-.04),P(u+.016,y,-.04),
          P(u+.016,y,.06),P(u-.016,y,.06)],'#797c79','metal');
      }
    }
    for (let j = 0; j <= n; j++) block(e, u0 + w * j / n, 0, .05, .08, gt, .1, frame);
    e.quad(u0, u1, gt, fb, 0, frame, 'paint');
    // 간판: 벽에서 30cm 나온 상자 간판과 글자
    if (s.name !== false) {
      const paper = s.paper || '#f2f0ea', ink = s.ink || '#222';
      // The sign box stops short of the piers and the floor above. Seal
      // that daylight gap without extending the observed printed panel.
      e.quad(u0,u1,fb,G,0,'#777770','stone');
      block(e, (u0 + u1) / 2, fb + .04, .32, w - .06, fh - .08, .3, paper, 'paint');
      // Estimated folded flashing. Return to the wall and project a
      // narrow drip edge clear of the lettering at the top of the fascia.
      const a=u0+.023,b=u1-.023;
      c.face([P(a,top,0),P(b,top,0),P(b,top-.034,.34),P(a,top-.034,.34)],'#a9a8a1','metal');
      e.quad(a,b,top-.063,top-.034,.34,'#646762','metal');
      for(const u of [a,b])
        c.face([P(u,top,0),P(u,top-.034,.34),P(u,top-.063,.34),P(u,top-.063,0)],'#777972','metal');
      if (s.name) text(e, s.name, (u0 + u1) / 2, fb + fh / 2, Math.min(w * .86, s.name.length * fh * .95), fh * (s.ts ?? .72), ink, null, .335);
      if (s.sub) text(e, s.sub, (u0 + u1) / 2, gt - .32, Math.min(w * .7, s.sub.length * .32), .34, '#f5f3ee', null, .06);
    }
    if (s.awning) {
      const y = fb - .02, d = s.awningDepth || 1.1, P = e.at;
      e.c.face([P(u0, y, .05), P(u1, y, .05), P(u1, y - .45, d), P(u0, y - .45, d)], s.awning, 'paint');
      e.quad(u0, u1, y - .72, y - .45, d, s.awning, 'paint');
      if(s.awningSeam){
        // Follow the recorded canopy slope. Seam pitch, folded tube and
        // brackets at the two existing support arms are inferred.
        const seam=(u,t)=>P(u,y-.45*t+.005,.05+(d-.05)*t);
        const sections=Math.max(2,Math.round(w/1.45));
        for(let j=1;j<sections;j++){
          const u=u0+w*j/sections;
          c.face([seam(u-.012,0),seam(u+.012,0),seam(u+.012,1),seam(u-.012,1)],s.awningSeam,'paint');
        }
        block(e,(u0+u1)/2,y-.72,d-.001,w,.043,.067,'#744844','metal');
        for(const x of [u0+.075,u1-.075]){
          block(e,x,y-.91,.17,.081,.29,.06,'#554744','metal');
          block(e,x,y-.7,d-.012,.052,.157,.047,'#907771','metal');
        }
      }
      // Inferred folded ends of the awning and the seam under the
      // valance. Keep the old projection, fabric tint and lettering.
      for(const u of [u0,u1]){
        e.c.face([P(u,y,.05),P(u,y-.45,d),P(u,y-.72,d),P(u,y-.72,.05)],s.awning,'paint');
        const x=u+(u===u0?.075:-.075);
        e.c.face([P(x,y-.86,.05),P(x,y-.81,.05),P(x,y-.55,d-.032),P(x,y-.60,d-.032)],'#655e58','metal');
      }
      e.quad(u0,u1,y-.719,y-.696,d+.004,'#524541','paint');
      if (s.awningText) text(e, s.awningText, (u0 + u1) / 2, y - .585, w * .8, .2, s.awningInk || '#ffffff', null, d + .01);
    }
    // 유리에 붙인 포스터, 메뉴 사진(사진 대조): 색 칸
    // 대학로151번길 46 안경점의 양쪽 유리면에는 분홍 원형 시트가 붙어 있다.
    if (s.roundDecals) {
      const r = Math.min(.43, .39*w/n);
      for (let j=0; j<n; j++) {
        if (j===di) continue;
        const u=u0+w*(j+.5)/n, y=1.46;
        const rim = i => P(u+r*Math.cos(i*Math.PI/10), y+r*Math.sin(i*Math.PI/10), .02);
        for (let i=0; i<20; i++) c.face([P(u,y,.02),rim(i),rim(i+1)],'#e7a3a8','paint');
      }
    } else if (s.posters) posters(e, u0 + .15, u1 - .15, s.posterY?.[0] ?? .55, s.posterY?.[1] ?? Math.min(gt - .5, 2.1), s.posters, .012);
    // 간판 상자 둘레 외장(주황 상자 같은 점포 외장)
    if (s.surround) { e.quad(u0 - .12, u0 + .02, 0, top + .12, .06, s.surround, 'panel'); e.quad(u1 - .02, u1 + .12, 0, top + .12, .06, s.surround, 'panel'); e.quad(u0 - .12, u1 + .12, top - .02, top + .14, .06, s.surround, 'panel'); }
  }

  // ---------- 층 입면 유형 ----------
  // 띠창: 90년대 근생의 가로로 긴 알루미늄 창. 양끝 기둥 pier, 창대 높이 sill, 창 높이 win.
  // Estimated folded apron below the existing 10 cm frame lip. Keep the
  // top clear of the shared window mesh and leave the buried back open.
  function sillApron(e, a, b, y, color) {
    const lip=u=>e.at(u,y-.032,.1), toe=u=>e.at(u,y-.08,.1), back=u=>e.at(u,y-.08,0);
    e.quad(a,b,y-.08,y-.032,.1,color,'paint');
    const side=e.c.sillReturn || e.c.face;
    side([back(a),back(b),toe(b),toe(a)],'#767570','paint');
    for(const u of [a,b])side([back(u),toe(u),lip(u),e.at(u,y-.032,0)],color,'paint');
  }
  function stripFloor(e, y0, S, o) {
    const pier = o.pier ?? .7, sill = o.sill ?? 1.0, win = o.win ?? 1.75;
    const a = pier, b = e.len - pier; if (b - a < 1) return punchedFloor(e, y0, S, o);
    wallRow(e, y0, y0 + S, [{ u: (a + b) / 2, w: b - a, sill, head: sill + win }], o.wall, o.fin);
    const n = Math.max(1, Math.round((b - a) / (o.pane || 1.45)));
    for (let j = 0; j < n; j++) e.glass(a + (b - a) * (j + .5) / n, y0 + sill, (b - a) / n, win, o.glass, o.sash || 'pair', true);
    if (sill >= .08) sillApron(e,a,b,y0+sill,o.trim || '#bdb9b0');
    if (o.spandrel) e.quad(0, e.len, y0 - .02, y0 + sill, .03, o.spandrel, o.spandrelFin || 'panel');
  }
  // 낱창: 같은 간격의 창. bay(칸 폭), ratio(창 폭 비율)
  function punchedFloor(e, y0, S, o) {
    const bays = o.bays ?? Math.max(1, Math.round(e.len / (o.bay || 3.2))), ratio = o.ratio ?? .5;
    const sill = o.sill ?? 1.0, win = o.win ?? 1.45, ops = [];
    for (let j = 0; j < bays; j++) {
      const bottom=o.baySills?.[j] ?? sill;
      ops.push({ u: e.len * (o.centre ?? ((j + .5) / bays)), w: e.len / bays * ratio, sill:bottom, head: sill + win });
    }
    wallRow(e, y0, y0 + S, ops, o.wall, o.fin);
    for (const q of ops) {
      e.glass(q.u, y0 + q.sill, q.w, o.baySills ? q.head-q.sill : win, o.glass, o.sash || 'pair', true);
      if (q.sill >= .08) sillApron(e,q.u-q.w/2,q.u+q.w/2,y0+q.sill,o.trim || '#c9c6bd');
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


  // ---------- 2회차: 사진 대조용 도구 ----------
  // 왼쪽 비율 a..b 구간(길에서 볼 때)의 가로 간판 띠. y는 띠 아래 끝, h 높이, out 벽에서 나온 정도.
  function band(e, a, b, y, h, words, paper, ink, out = .14, d = .14, textScale = .72, reliefInk) {
    const u0 = V(e, b), u1 = V(e, a), w = u1 - u0;
    if (paper) block(e, (u0 + u1) / 2, y, out, w, h, d, paper);
    if (words) e.sign(words, (u0 + u1) / 2, y + h / 2, w * .9, h * textScale,
      {ink,paper:null,reliefInk},out+.012);
  }
  // 세로 글자(한 자씩 위에서 아래로). 판 없이 글자만, 또는 paper 바탕 판.
  function vtext(e, words, u, y0, y1, w, ink, paper = null, out = .2, d = .12) {
    const chars = [...words.replace(/\s/g, '')]; if (!chars.length) return;
    if (paper) block(e, u, y0, out, w, y1 - y0, d, paper);
    const step = (y1 - y0 - .2) / chars.length;
    chars.forEach((ch, k) => text(e, ch, u, y1 - .1 - step * (k + .5), w * .85, Math.min(w * .8, step * .9), ink, null, out + .012));
  }
  // 벽에서 out만큼 나온 면에 유리창(공용 창 메시)
  function glassAt(e, u, y, w, h, out, glass = '#4f666c', sash = 'pair', blinds = true) {
    const [x, , z] = e.at(u, 0, out); e.c.glazing?.(x, y + h / 2, z, w, h, glass, sash, e.n, blinds);
  }
  // 유리에 붙인 시트(포스터, 진열 사진): 색 칸 여러 개
  function posters(e, u0, u1, y0, y1, cols, out = .035) {
    const n = cols.length, w = (u1 - u0) / n;
    cols.forEach((col, k) => col && e.quad(u0 + w * (k + .22), u0 + w * (k + .78), y0 + (y1 - y0) * .15 * (k % 2), y1 - (y1 - y0) * .2 * ((k + 1) % 2), out, col, 'paint'));
  }
  // 옥상 통신 안테나(가는 기둥과 패널)
  function masts(c, pts, y, h = 3.2) {
    for (const [x, z] of pts) {
      c.box(x, y, z, .12, h, .12, '#9a9c9a', 'paint');
      c.box(x + .18, y + h - 1.4, z, .1, 1.2, .3, '#d9dad6', 'paint');
    }
  }

  // 로데오 교차로 기울어진 화살표 기둥(지도 좌표 wx, wz에 세움). lean은 꼭대기가 지도에서 기우는 방향과 거리(m),
  // face는 글자가 보는 지도 방향. 건물 파일에 두는 소품이라 이 건물 묶음과 함께 그려진다.
  function gatePost(c, wx, wz, lean, face, words, sub) {
    const L = (x, z) => c.localPoint(x, z), B = L(wx, wz), T = L(wx + lean[0], wz + lean[1]);
    const o = L(0, 0), f1 = L(face[0], face[1]), n = [f1[0] - o[0], f1[1] - o[1]], side = [n[1], -n[0]];
    const H = 7.2, w = .45, cut = .42;
    const grade = c.walkAt(B[0],B[1]);
    const at = (t, a, b) => [B[0] + (T[0] - B[0]) * t + n[0] * a + side[0] * b, grade + H * t, B[1] + (T[1] - B[1]) * t + n[1] * a + side[1] * b];
    c.box(B[0], grade-.24, B[1], 1.9, .94, 1.9, '#b9b6ae', 'stone');
    const ring = [[w, w], [w, -w], [-w, -w], [-w, w]];
    for (const [t0, t1, col] of [[.69/H, cut, '#d8463c'], [cut, .84, '#ec7a2a']])
      for (let k = 0; k < 4; k++) { const [a0, b0] = ring[k], [a1, b1] = ring[(k + 1) % 4]; c.face([at(t0, a0, b0), at(t0, a1, b1), at(t1, a1, b1), at(t1, a0, b0)], col, 'paint'); }
    // 옆 골목에서 화살촉 너머로 하늘이 보이지 않게 앞뒤 판을 잇는다.
    const head = [[.84,-1.5],[.84,1.5],[1,0]];
    for (let i=0;i<3;i++) {
      const [t,b]=head[i], [u,d]=head[(i+1)%3], a=w+.01;
      c.face([at(t,a,b),at(u,a,d),at(u,-a,d),at(t,-a,b)],'#dc6822','paint');
    }
    for (const a of [w + .01, -w - .01]) c.face([at(.84, a, -1.5), at(.84, a, 1.5), at(1.0, a, 0)], '#ec7a2a', 'paint');
    c.face([at(.9, w + .02, -.35), at(.9, w + .02, .35), at(.97, w + .02, 0)], '#222222', 'paint');
    const chars = [...words], step = .42 / chars.length;
    chars.forEach((ch, k) => {
      const [x,y,z] = at(.8-k*step, w+.03, 0);
      c.sign(ch,x,y,z,.7,Math.min(.55,H*step*1.1),{paper:null,ink:'#2a1a10'},n);
    });
    if (sub) { const [x, y, z] = at(.86, w + .03, 0); c.sign(sub, x, y + .1, z, 1.2, .25, { paper: null, ink: '#ffffff' }, n); }
  }

  // Thin folded metal flutes, batched with the facade. The sign face sits
  // just beyond the high points so it remains legible from oblique views.
  function flutes(e,a,b,y,h){
    const l=V(e,b),r=V(e,a),P=e.at;
    for(let u=l+.04;u<r-.05;u+=.092){
      e.c.face([P(u,y,.324),P(u+.028,y,.35),P(u+.028,y+h,.35),P(u,y+h,.324)],'#8d8987','metal');
      e.c.face([P(u+.028,y,.35),P(u+.05,y,.324),P(u+.05,y+h,.324),P(u+.028,y+h,.35)],'#e5dfd5','metal');
    }
    for(const t of [y,y+h])block(e,(l+r)/2,t,.38,r-l,.05,.22,'#797372','metal');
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
              const y0 = G + S * (f - 2), fo = st.floorBy?.[f];
              if (fo === 'wall') e.quad(0, e.len, y0, y0 + S, 0, L.wall, L.fin);
              else if (fo && typeof fo === 'object') floorTypes[fo.type || st.floor || o.floor || 'strip'](e, y0, S, { ...L, ...fo });
              else ft(e, y0, S, L);
              if (tenants[f] && st.tenants !== false && e.len > 5) tenantSign(e, y0, S, L, tenants[f], f, (st.tenants || (f % 2 ? 'glass' : 'band')));
            }
            for (const g of st.signs || []) {
              const y = g.y ?? (G + S * (g.f - 2) + (g.dy ?? .08));
              if (g.v) vtext(e, g.text, V(e, g.at), y, y + g.h, g.w || .9, g.ink, g.paper, g.out ?? .2, g.d ?? .15);
              else band(e, g.a, g.b, y, g.h || .9, g.text, g.paper, g.ink, g.out ?? .14, g.d ?? .14, g.ts ?? .72);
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
        if (o.extra) {
          const E = {}; for (const e of edges) { const d = compass(c, e); if (!E[d] || E[d].len < e.len) E[d] = e; }
          o.extra({ c, E, G, S, F, roofY, Y: f => f === 1 ? 0 : G + S * (f - 2) });
        }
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
  // 대학로151번길 46: 지상 6층(1992), 로데오 교차로 남동 모서리. 2회차: 거리뷰 ks-rd-01(105, 140, 175), ks-ge-01 사진 대조.
  // 밝은 회베이지 석재 판, 낱창. 북쪽 면 3층 아래 검은 띠 '청년테라스', 4층 아래 남보라 띠 '더 홀릭 보드게임카페',
  // 북서 모서리 세로 간판 셋(보드게임카페, 청년테라스, COIN), 2층 모서리를 감싼 나무 판자 술집(별빛맥주), 1층 검은 칠판 외장 안경점.
  area['osm:addr-3020012200104090000011345'] = commercial({
    floors: 6, wall: '#c6c2b9', fin: 'stone', glass: '#4b5f66', partyCol: '#c4c0b6', name: '대학로151번길 46', ground: 4.2, story: 3.15,
    party: ['E'], upper: { sill: 1.25, win: 1.35, bay: 3.2, ratio: .46, sash: 'pair', trim: '#b9b4aa' }, floor: 'punched',
    belt: '#a9a49a',
    streets: {
      // 북쪽(궁동로18번길): 왼쪽이 동쪽 끝
      N: {
        stores: [[.42, 1, { name: 'LOOK OPTICAL', paper: '#2e3337', ink: '#d9d6cc', fh: 1.55, ts: .3, frame: '#26292b', door: 'r', kick: '#2e3337', roundDecals: true }]],
        entry: [.2, .3], tenants: false,
        floorBy: { 2: { type: 'punched', bay: 4.6, ratio: .5, win: 1.3 } },
        signs: [
          { f: 3, a: .25, b: .88, h: 1.1, text: '청년테라스', paper: '#24272b', ink: '#f2f0ea', dy: .12, ts: .62 },
          { f: 4, a: .12, b: .88, h: 1.15, text: '더 홀릭 보드게임카페', paper: '#3c3a68', ink: '#f4f2f8', dy: .05, ts: .62 },
        ],
      },
      // 서쪽(로데오거리): 왼쪽이 북쪽 모서리
      W: {
        stores: [[0, .32, { name: 'Optical', paper: '#2e3337', ink: '#d9d6cc', fh: 1.55, ts: .3, frame: '#26292b', door: 'l', kick: '#2e3337', roundDecals: true }],
          [.34, .6, { name: '눈꽃빙수집', paper: '#ffffff', ink: '#2c6fb5', posters: ['#9fc6e6', null, '#f3d1dc'] }], [.62, .8, { name: '', paper: '#d9d4c9', door: false, posters: ['#e6e1d4', '#d1c8b8'] }]],
        entry: [.82, .94], tenants: false,
        floorBy: { 2: { type: 'punched', bay: 4.2, ratio: .45, win: 1.3 } },
        signs: [{ v: 1, at: .035, f: 3, h: 6.0, w: .75, text: '보드게임카페', paper: '#2f2d5c', ink: '#ffffff', out: .5, d: .3 }],
      },
      S: { floor: 'punched', tenants: false, bay: 3.6, ratio: .4 },
    },
    extra({ c, E, G, S, roofY }) {
      const N = E.N, W = E.W;
      // 2층 나무 판자 술집: 북쪽 면 서쪽 끝과 서쪽 면 북쪽 끝을 감싸 60cm 나온 상자
      const wood = '#8a5d3b', woodD = '#6f4a2f', roofBlue = '#8fa3b5', o = .6, y0 = G + .05, y1 = G + S - .1;
      const box = (e, u0, u1) => {
        // ks-rd-01: small windows set into the timber, not hidden behind it.
        // The common glazing mesh is recessed 146 mm. Cut siding and joints
        // through the aperture and trim only its perimeter.
        const n = Math.max(1, Math.round((u1 - u0) / 3));
        const span = (u1 - u0) / n, w = Math.min(1.6, span * .55);
        const sill = y0 + .82, head = sill + 1.15;
        const board = (a, b, bottom, top) => {
          e.quad(a, b, bottom, top, o, wood, 'panel');
          for (let y = y0 + .35; y < y1; y += .35)
            e.quad(a, b, Math.max(y - .025, bottom), Math.min(y, top), o + .005, woodD, 'paint');
        };
        e.c.face([e.at(u0, y1, o), e.at(u1, y1, o), e.at(u1, y1, 0), e.at(u0, y1, 0)], woodD, 'paint');
        e.c.face([e.at(u0, y0, 0), e.at(u1, y0, 0), e.at(u1, y0, o), e.at(u0, y0, o)], '#3b3430', 'paint');
        board(u0, u1, y0, sill);
        board(u0, u1, head, y1);
        let last = u0;
        for (let j = 0; j < n; j++) {
          const u = u0 + span * (j + .5), left = u - w / 2, right = u + w / 2;
          board(last, left, sill, head);
          last = right;
          if (j === n - 1) board(right, u1, sill, head);
          for (const x of [left - .04, right + .04]) block(e, x, sill, o + .02, .08, head - sill, .025, '#3d332c');
          for (const y of [sill - .08, head]) block(e, u, y, o + .02, w + .16, .08, .025, '#3d332c');
          glassAt(e, u, y0 + .82, w, 1.15, o + .02, '#55636a', 'pair', true);
          e.c.face([e.at(u - w / 2 - .3, y0 + 2.45, o), e.at(u + w / 2 + .3, y0 + 2.45, o), e.at(u + w / 2 + .3, y0 + 2.15, o + .55), e.at(u - w / 2 - .3, y0 + 2.15, o + .55)], roofBlue, 'corrugated');
        }
      };
      if (N) { const u0 = 0, u1 = N.len * .5; box(N, u0, u1); text(N, '별빛맥주', u1 * .55, y1 - .3, 3.0, .5, '#c93a4a', null, o + .02);
        // 옆 마구리(동쪽 끝)
        N.c.face([N.at(u1, y0, 0), N.at(u1, y0, o), N.at(u1, y1, o), N.at(u1, y1, 0)], woodD, 'panel'); }
      if (W) { const u1 = W.len, u0 = W.len * .72; box(W, u0, u1);
        W.quad(u0 + .6, u0 + 3.2, y1 - 1.15, y1 - .45, o + .02, '#f5f2ec', 'paint'); text(W, '별빛 맥주', u0 + 1.9, y1 - .8, 2.4, .55, '#d0405a', null, o + .03);
        W.c.face([W.at(u0, y0, 0), W.at(u0, y0, o), W.at(u0, y1, o), W.at(u0, y1, 0)], woodD, 'panel'); }
      // Join the 60 cm projections at the real footprint vertex. The two
      // walls meet slightly off square, so intersect their offset lines.
      if (N && W) {
        const dot = N.n[0] * W.n[0] + N.n[1] * W.n[1];
        const rise = o / (1 + dot);
        const corner = y => {
          const [x,,z] = N.at(0, y);
          return [x + rise * (N.n[0] + W.n[0]), y, z + rise * (N.n[1] + W.n[1])];
        };
        for (const [edge, u] of [[N, 0], [W, W.len]]) {
          const outer = y => edge.at(u, y, o);
          c.face([outer(y0), corner(y0), corner(y1), outer(y1)], wood, 'panel');
          for (let y = y0 + .35; y < y1; y += .35) {
            const offset = p => [p[0] + edge.n[0] * .005, p[1], p[2] + edge.n[1] * .005];
            c.face([outer(y - .025), corner(y - .025), corner(y), outer(y)].map(offset), woodD, 'paint');
          }
        }
        for (const y of [y0, y1])
          c.face([N.at(0, y), N.at(0, y, o), corner(y), W.at(W.len, y, o)], y === y0 ? '#3b3430' : woodD, 'panel');
      }
      // 북서 모서리 세로 간판 셋(북쪽 면, 위에서부터 보드게임카페, 청년테라스, COIN)
      if (N) {
        const u = .95, Y = f => G + S * (f - 2);
        block(N, u, Y(6) + .2, .55, 1.6, roofY - Y(6) + .3, .3, '#25264a');
        vtext(N, '보드게임카페', u, Y(6) + .3, roofY + .4, .75, '#ffffff', null, .565);
        block(N, u, Y(4) + .1, .55, 2.1, S * 2 - .2, .3, '#1f2226');
        N.quad(u - .35, u + .35, Y(5) + 1.5, Y(5) + 2.3, .57, '#e8e6e0', 'paint');
        text(N, '청년', u, Y(5) + .8, 1.7, .62, '#ffffff', null, .565);
        text(N, '테라스', u, Y(5) + .05, 1.8, .55, '#ffffff', null, .565);
        block(N, u, Y(3) + .2, .55, 1.7, 1.7, .3, '#f3eef2');
        text(N, 'COIN', u, Y(3) + 1.05, 1.4, .55, '#c0307a', null, .565);
      }
      // 로데오 교차로 화살표 기둥 둘(ks-rd-01_140, 175): 이 건물 북서 모서리 앞과 길 건너 GS25 모서리 앞, 위가 길 가운데로 기운다
      gatePost(c, -970.4, 801.3, [-1.3, .2], [0, -1], '궁동로데오거리');
      gatePost(c, -976.9, 801.6, [1.2, .2], [0, -1], 'RODEOSTREET', 'Gung Dong');
      // 옥상 통신 안테나
      const bb = c.polygon.reduce((a, [x, z]) => [Math.min(a[0], x), Math.min(a[1], z), Math.max(a[2], x), Math.max(a[3], z)], [1e9, 1e9, -1e9, -1e9]);
      masts(c, [[bb[0] + 2, bb[1] + 2], [bb[0] + 4.5, bb[1] + 1.5], [bb[2] - 2, bb[1] + 2.5]], roofY + 1.0, 3.6);
    },
  });
  // 궁동로18번길 58: 지상 7층(1993). 2회차 ks-ge-02 사진: 밝은 회백 외장에 띠창, 북쪽 면 층마다 가로 간판
  // (2층 흰 '24시간 공간커피', 3층 빨강 'Xin chao', 4층 노랑 'PC CAFE'), 1층 emart24.
  area['osm:addr-3020012200104090001009461'] = commercial({
    floors: 7, wall: '#d6d5cf', fin: 'panel', glass: '#45606a', partyCol: '#c9c6bd', name: '궁동로18번길 58',
    party: ['W'], upper: { sill: .95, win: 1.85, spandrel: '#c4c3bd' }, story: 3.2,
    streets: {
      N: { stores: [[0, .58, { name: 'emart24', paper: '#2b2b2b', ink: '#f5c400', awning: '#2a3f8f', room: { kind: 'shelf', back: '#d9d8d0', floor: '#9a9890', ceil: '#eeede6', goods: ['#c96a5a', '#7f9cc0', '#e0c25a', '#8fb08a'] } }], [.58, .82, { name: '에비마요', paper: '#ffffff', ink: '#d0402b' }]], entry: [.84, .97], tenants: false,
        signs: [
          { f: 2, a: .05, b: .95, h: .9, text: '24시간 공간커피', paper: '#f3f2ee', ink: '#3a3a3a', dy: -.1 },
          { f: 3, a: .05, b: .95, h: .95, text: 'Xin chao', paper: '#c9283a', ink: '#ffffff', dy: -.12 },
          { f: 4, a: .05, b: .95, h: 1.1, text: 'PC CAFE', paper: '#f2d43a', ink: '#d0262c', dy: -.15 },
          { f: 5, a: .1, b: .9, h: .8, text: '신짜오 포켓클럽', paper: '#f3f2ee', ink: '#2b4a8a', dy: -.1 },
        ] },
      E: { stores: [[.0, .4, { name: 'emart24', paper: '#2b2b2b', ink: '#f5c400', door: false }]], tenants: false, blade: .03 },
    },
    tenants: { 2: '24시간공간커피', 3: 'Xin chao', 4: 'PC CAFE', 5: '신짜오포켓클럽', 6: '비바리움' },
  });
  // 대학로151번길 38 성원빌딩: 지상 6층(1992). 2회차 ks-ge-03 사진: 서쪽 1층 컴포즈커피(짙은 회색 간판, 노란 차양),
  // 계단실 통로 위 2층 맛집 현수 간판(하루해), 클로 게임장 BLACK BASKET. 2층 짙은 틀 띠창, 3층 아래 보라 띠 'Room Hof Soju'.
  area['osm:addr-3020012200104090007011396'] = commercial({
    floors: 6, wall: '#c9c4ba', fin: 'stone', glass: '#3f5257', partyCol: '#cdc8bd', name: '성원빌딩',
    party: ['E', 'S'], upper: { sill: .9, win: 1.8, pier: .35, pane: 1.05, sash: 'transom' },
    streets: {
      W: { stores: [[0, .25, { name: 'COMPOSE COFFEE', paper: '#3d3f42', ink: '#f2c12e', awning: '#e8b92a', awningText: '컴포즈커피', posters: ['#f0d27a', null, '#e7b2c0'] }],
        [.48, .72, { name: 'BLACK BASKET', paper: '#1d1d1f', ink: '#ffffff', door: 'c', posters: ['#c86ad0', '#5ac0e0', '#e9d24a', '#c86ad0'], room: { kind: 'shelf', back: '#3a2f4a', floor: '#4a4550', ceil: '#2a2530', goods: ['#e05ab0', '#5ac0e0', '#e9d24a', '#9a6ae0'] } }],
        [.73, 1, { name: '로데오게임랜드', paper: '#c3242b', ink: '#ffe14d' }]], entry: [.27, .46], tenants: false,
        floorBy: { 2: { type: 'strip', pier: .3, pane: 1.0, sash: 'transom', glass: '#3a4a4f' } },
        signs: [
          { f: 3, a: 0, b: .3, h: 1.2, text: 'Cocktail soju & Beer', paper: '#f4f1e6', ink: '#d0402b', dy: -.4, ts: .5 },
          { f: 3, a: .3, b: 1, h: 1.2, text: 'Room Hof Soju  하루', paper: '#4d3d7c', ink: '#ffffff', dy: -.4, ts: .55 },
          { y: 3.0, a: .26, b: .47, h: 1.6, text: '2층 하루해 홀 100명', paper: '#2f5fb0', ink: '#ffffff', out: .2, ts: .35 },
        ] },
      N: { floor: 'punched', tenants: false },
    }
  });
  // 대학로151번길 36: 지상 6층(1992). 2회차 ks-ge-04 사진: 1층 위 1.7m 높이 짙은 갈회색 큰 간판 '역전할머니맥주 1982'
  // (북쪽 계단실 입구까지 이어짐), 북쪽 끝 흰 세로 간판, 2층 유리와 붉은 띠.
  area['osm:addr-3020012200104090006011430'] = commercial({
    floors: 6, wall: '#a99d90', fin: 'stone', glass: '#4b6267', partyCol: '#cbc6bb', name: '대학로151번길 36',
    party: ['E', 'S'], upper: { sill: 1.05, win: 1.6 },
    streets: {
      W: { stores: [[.38, 1, { name: false, paper: '#4a4446', door: 'l', awning: '#e0a020', awningDepth: .7, frame: '#6a4a2a', posters: [null, '#f0e2c0', '#e9d8a8', null] }]], entry: [.11, .36], tenants: false,
        floorBy: { 2: { type: 'curtain', spandrel: '#2e2e30', glass: '#5d7075' } },
        signs: [
          { y: 2.55, a: .02, b: 1, h: 1.75, text: '역전할머니맥주 1982', paper: '#4a4446', ink: '#f0eee8', out: .3, d: .3, ts: .45 },
          { y: 4.1, a: 0, b: 1, h: .22, text: '', paper: '#b8432f', out: .25 },
          { v: 1, at: .03, y: 3.6, h: 3.4, w: .75, text: '역전할머니맥주', paper: '#f5f3ee', ink: '#1d1d1d', out: .9, d: .2 },
          { f: 3, a: .55, b: 1, h: 1.4, text: '', paper: '#2a5aa8', dy: -.2 },
        ] },
      N: { floor: 'punched', tenants: false },
    }
  });
  // 대학로151번길 32: 지상 5층(1995). 2회차 ks-ge-05 사진: 1층 북쪽 계단실 위 검은 상자 간판 HOANG SA(금색 글자)와
  // 빨간 작은 띠 '5F Room Cafe', 남쪽 사격 게임장 HUNTER DOG(주황 회색 큰 간판, 노란 차양), 2층 곡면 반사 유리.
  area['osm:addr-3020012200104090008011549'] = commercial({
    floors: 5, wall: '#d8d3c7', fin: 'stone', glass: '#55696d', partyCol: '#cdc8bd',
    party: ['E', 'S', 'N'], upper: { sill: 1.0, win: 1.6, pier: .5 },
    streets: { W: { stores: [[.34, 1, { name: 'DOG HUNTER', paper: '#e0782c', ink: '#ffffff', fh: 1.5, awning: '#f2c02a', awningDepth: .8, posters: ['#e9d24a', '#5ac0e0', '#e05ab0', '#e9d24a'], room: { kind: 'shelf', back: '#3a3448', floor: '#4a4550', ceil: '#2a2530', goods: ['#e05ab0', '#5ac0e0', '#e9d24a', '#9a6ae0'] } }]], entry: [.04, .3], tenants: false,
      floorBy: { 2: { type: 'curtain', spandrel: '#3a3f44', glass: '#6f8a92' } },
      signs: [
        { y: 2.75, a: .02, b: .32, h: 1.15, text: 'HOANG SA', paper: '#1d1c1a', ink: '#e8c040', out: .35, d: .3, ts: .5 },
        { y: 2.35, a: .04, b: .3, h: .35, text: '5F Room Cafe', paper: '#d8343e', ink: '#ffffff', out: .2 },
        { f: 3, a: .1, b: .9, h: .9, text: 'Chill Việt', paper: '#f4e9e9', ink: '#c43a4a', dy: -.1 },
      ] } }
  });
  // 대학로151번길 28 진성빌딩: 지상 5층(1998). 2회차 ks-ge-06 사진: 1층 전체를 덮은 산호색 상자 차양과 전구 글자 'grab KING',
  // 2층 흰 띠 간판 '민취', 3층 아치 창, 밝은 석재.
  area['osm:addr-3020012200104090009009071'] = commercial({
    floors: 5, wall: '#d3cfc6', fin: 'stone', glass: '#4f6468', partyCol: '#cbc6bb', name: '진성빌딩',
    party: ['E', 'S', 'N'], upper: { sill: 1.0, win: 1.7, pier: .55 },
    streets: { W: { stores: [[0, .8, { name: 'grab KING', paper: '#e8735f', ink: '#fff6e0', fh: 1.7, awning: '#e2603f', awningDepth: .9, posters: ['#e9d24a', '#5ac0e0', '#e05ab0'], room: { kind: 'shelf', back: '#3a3448', floor: '#4a4550', ceil: '#2a2530', goods: ['#e05ab0', '#5ac0e0', '#e9d24a', '#9a6ae0'] } }]], entry: [.82, .97], tenants: false,
      floorBy: { 2: { type: 'curtain', spandrel: '#e8e6e0', glass: '#5f767c' }, 3: { type: 'punched', bay: 4, ratio: .7, sill: .8, win: 2.0 } },
      signs: [
        { f: 2, a: .2, b: .8, h: .95, text: '민취', paper: '#f4f3ef', ink: '#6a6a6a', dy: 1.5, ts: .6 },
        { f: 3, a: .82, b: .98, h: .9, text: 'MUSIC ROOM 3F', paper: '#f4f3ef', ink: '#1d1d1d', dy: 1.2, ts: .3 },
      ] } }
  });
  // 대학로151번길 26 홍일빌딩: 지상 7층(2014). 2회차 ks-ge-07 사진: 남쪽 1층 서쪽 살구색 상자 간판 '아임일리터 궁동점',
  // 그 동쪽 빨간 간판 TRANG BÌNH(Since 2018), 2층 위 흰 알루미늄 틀 통유리.
  area['osm:addr-3020012200104090005011637'] = commercial({
    floors: 7, wall: '#e8e6e1', fin: 'panel', glass: '#3f5a63', partyCol: '#d6d3cb', name: '홍일빌딩', floor: 'curtain',
    party: ['N', 'E'], ground: 4.0, story: 3.2,
    tenants: { 3: '락휴노래연습장', 4: '마스터키궁동' },
    streets: {
      S: { stores: [[0, .4, { name: '아임일리터 궁동점', paper: '#f0b58a', ink: '#6a3a1a', awning: '#d98a5a', awningDepth: .6, awningText: '가맹문의 1600-1061', ts: .5 }], [.44, .75, { name: 'TRANG BÌNH', paper: '#e8452f', ink: '#ffffff', ts: .55, posters: [null, '#f2c0a0', null] }]], entry: [.78, .9], tenants: 'glass', blade: .02 },
      W: { stores: [[.0, .55, { name: '아임일리터', paper: '#f0b58a', ink: '#6a3a1a', door: false }]], entry: [.6, .9], tenants: 'glass' },
    }
  });

  // ================= 대학로155번길 =================
  // 대학로155번길 29 (라스베가스빌딩으로 알려진 건물): 지상 8층(1997). 2회차 ks-ge-08 사진: 짙은 회색 판 외장,
  // 1층 왼쪽 흰 간판 'いっとり It's TORI'(빨강 글자, 짙은 차양), 오른쪽 검은 간판 RICOTACO, 2층 창 앞 실외기 무리, 3층 아래 'CY MUSIC 싸이뮤직'.
  area['osm:addr-3020012200104090003011421'] = commercial({
    floors: 8, wall: '#4a4d50', fin: 'panel', glass: '#4f6a72', partyCol: '#c9c6bd', name: '라스베가스빌딩',
    party: ['W'], upper: { sill: .95, win: 1.85, spandrel: '#3f4245' }, story: 3.2,
    streets: {
      E: { stores: [[.12, .5, { name: 'いっとり It\'s TORI', paper: '#f3f1ec', ink: '#d0303a', awning: '#3a3a3a', awningDepth: .8, frame: '#5a3a24', room: { kind: 'eat', back: '#9a6a44', floor: '#6b5440', ceil: '#cfc0a8', side: '#8a5a3a', counter: '#7a5030', menu: '#3a2a20', table: '#8a6040' } }],
        [.5, .8, { name: 'RICOTACO', paper: '#1d1d1f', ink: '#ffffff', frame: '#1d1d1f' }]], entry: [.82, .95], tenants: false,
        signs: [{ f: 3, a: .1, b: .75, h: 1.0, text: 'CY MUSIC  싸이뮤직', paper: null, ink: '#ffffff', dy: -.2, ts: .75 }] },
      N: { floor: 'punched', tenants: false }, S: { floor: 'punched', tenants: false },
    },
    extra({ E, G }) {
      const e = E.E; if (!e) return;
      for (let k = 0; k < 6; k++) kit.condenser(e, V(e, .1 + k * .085), G + .15, .4);
    },
  });
  // 대학로155번길 37: 2회차 ks-ge-09 사진: 파랗게 칠한 벽돌, 4층(건축물대장 요약은 3층이나 사진에 창 줄이 셋 보인다),
  // 가운데 청록 유리 계단실 띠, 2층 위 회색 띠 GRAZIE, 1층 나무 간판 '한라맥주'(파란 글자), 계단실 입구 '아재곱창', 그 북쪽에 수정자갈치와 초원양꼬치(1회차 순서를 뒤집음).
  area['osm:addr-3020012200104090002011394'] = commercial({
    floors: 4, wall: '#6f8fc6', fin: 'brick', glass: '#55696d', partyCol: '#cbc6bb', ground: 3.9, story: 3.1,
    party: ['W', 'S'], upper: { sill: .9, win: 1.55, bay: 3.4, ratio: .62, sash: 'pair' }, floor: 'punched',
    streets: {
      E: { stores: [[0, .2, { name: '', paper: '#5a6f9a', door: false }], [.2, .47, { name: '한라맥주', paper: '#6a4a32', ink: '#3a7fe0', fh: 1.2, frame: '#5a3a24', room: { kind: 'eat', back: '#6a4a32', floor: '#5a4535', ceil: '#3a3028', side: '#6a4a32', counter: '#7a5030', menu: '#3a2a20', table: '#8a6040' } }],
        [.57, .73, { name: '수정자갈치', paper: '#f0e2c0', ink: '#2a4a8a', awning: '#e0704a' }], [.73, 1, { name: '草原串店', paper: '#c0302a', ink: '#ffffff' }]], entry: [.48, .56], tenants: false,
        signs: [
          { f: 3, a: .0, b: .45, h: .8, text: 'GRAZIE', paper: '#4a4848', ink: '#f2f2f2', dy: -.3 },
          { y: 2.55, a: .48, b: .56, h: .45, text: '아재곱창', paper: '#f5f3ee', ink: '#c0302a', out: .2 },
          { v: 1, at: .68, y: 3.2, h: 4.5, w: 1.0, text: '곱창', paper: '#f5f3ee', ink: '#2a2a2a', out: 1.2, d: .3 },
        ] },
      N: { floor: 'punched', tenants: false },
    },
    extra({ E, G, S, F }) {
      // 가운데 청록 유리 계단실 띠(1층 위부터 옥상까지)
      const e = E.E; if (!e) return; const u = V(e, .52);
      e.quad(u - .8, u + .8, G, G + S * (F - 1), .03, '#3f8a92', 'glass');
      for (let f = 2; f <= F; f++) { const y = G + S * (f - 2); e.quad(u - .8, u + .8, y - .05, y + .05, .05, '#c9cdd0', 'paint'); }
    },
  });

  // ================= 로데오거리 서쪽 줄(대학로151번길 서편) =================
  // 대학로151번길 39: 지상 5층(1994). 2회차 ks-ge-10 사진: 흰 광택 큰 판 외장, 가운데 유리 커튼월 칸,
  // 2층 '오늘도탁구 포켓볼' 띠, 1층 흰 간판 FOMO, 북쪽 끝 주황 세로 간판(교회 3F).
  area['osm:addr-3020012200104100002011001'] = commercial({
    floors: 5, wall: '#eceae6', fin: 'panel', glass: '#4d656b', partyCol: '#cfcbc1',
    party: ['W'], upper: { sill: 1.0, win: 1.7 }, floor: 'strip',
    streets: {
      E: { stores: [[.04, .57, { name: 'FOMO', paper: '#f4f3f0', ink: '#2a2a2a', fh: .8, ts: .6, posters: [null, '#e6e1d4', null] }], [.57, .68, { name: '', paper: '#e5dfd9', door: false }]], entry: [.7, .82], tenants: false,
        floorBy: { 2: { type: 'curtain', spandrel: '#eceae6', glass: '#556f78', pier: 2.2 }, 3: { type: 'curtain', spandrel: '#eceae6', glass: '#556f78', pier: 2.2 }, 4: { type: 'curtain', spandrel: '#eceae6', glass: '#556f78', pier: 2.2 } },
        signs: [
          { f: 2, a: .25, b: .75, h: .7, text: '오늘도탁구 포켓볼', paper: '#2a2a2a', ink: '#ffffff', dy: 1.4 },
          { v: 1, at: .96, f: 2, h: 5, w: .8, text: '교회', paper: '#e8743a', ink: '#ffffff', out: .9, d: .25 },
        ] },
      S: { floor: 'punched' }, N: { floor: 'punched' },
    }
  });
  // 대학로151번길 51: 지상 4층 상가주택(2017). 2회차 ks-ge-11 사진: 남쪽 1층 검은 간판 '탕화쿵푸 마라탕'(흰 글자, 빨간 마라탕),
  // 2층 세 칸 큰 창, 밝은 회백 판 외장.
  area['osm:addr-3020012200103990009011185'] = commercial({
    floors: 4, wall: '#e2e0db', fin: 'panel', glass: '#4f6a70', partyCol: '#cfcbc1', ground: 3.8, story: 3.0, floor: 'punched',
    party: ['N'], upper: { bay: 3.6, ratio: .7, sill: .8, win: 1.6, sash: 'transom' },
    streets: {
      S: { stores: [[0, .82, { name: '탕화쿵푸 마라탕', paper: '#1d1c1d', ink: '#f2f2f2', fh: 1.3, posters: ['#c83a3a', '#e0a040', '#c83a3a', null, '#c83a3a', '#e0a040'] }]], entry: [.85, .97], tenants: false,
        // ks-ge-11: three large south-facing windows at level 2. Heights are estimates.
        floorBy: { 2: { bays: 3, ratio: .82, sill: .55, win: 2.1 } } },
      E: { stores: [[.1, .6, { name: '탕화쿵푸', paper: '#1d1c1d', ink: '#f2f2f2', door: false }]], entry: [.7, .85], tenants: false },
    }
  });
  // 대학로151번길 53: 지상 4층 상가주택(2017). 2회차 ks-ge-12 사진: 1층 검은 화강석, 빈 점포(상가임대), 2층 띠창 위
  // 흰 간판 '천미 마라탕 2F'(빨강 글자).
  area['osm:addr-3020012200103990008011154'] = commercial({
    floors: 4, wall: '#cfd0cf', fin: 'panel', glass: '#3f5258', partyCol: '#cfcbc1', ground: 3.6, story: 2.9, floor: 'punched',
    party: ['S', 'W', 'N'], upper: { bay: 2.8, ratio: .5, sill: .95, win: 1.35 }, base: '#2e2e30', baseFin: 'stone',
    streets: { E: { stores: [[.05, .62, { name: false, paper: '#2e2e30', door: 'c', posters: [null, '#9ad06a', '#f2d24a', null], room: { kind: 'eat', back: '#8a8a88', floor: '#6a6a68', ceil: '#9a9a98', side: '#7a7a78', counter: '#6a6a68', menu: '#5a5a58', table: '#6a6a68' } }]], entry: [.7, .84], tenants: false,
      floorBy: { 2: { type: 'strip', pier: .3, pane: 1.2, sash: 'transom', glass: '#3a4a50', wall: '#2e2e30', fin: 'stone' } },
      signs: [{ f: 3, a: .02, b: .7, h: 1.05, text: '천미 마라탕 2F', paper: '#f6efe9', ink: '#d0302a', dy: -.45 }] } }
  });
  // 대학로151번길 27: 지상 4층(1995). 2회차 ks-ge-13 사진: 1층 Baskin Robbins(흰 바탕 분홍, 파랑 글자 띠, 골함석 처마),
  // 2층 위 MONOVINO, 남쪽 골목 쪽 '자미&타로' 간판.
  area['osm:addr-3020012200104100012009070'] = commercial({
    floors: 4, wall: '#c7c2b7', fin: 'stone', glass: '#4f666b', partyCol: '#cfcbc1',
    party: ['S', 'W'], upper: { sill: 1.0, win: 1.6 },
    streets: {
      E: { stores: [[.26,.71,{name:'',interiorName:'카페',paper:'#ddd7ce',frame:'#312c29',fh:1.07,door:'r',room:interiorFor('카페')}],
        [.74,.94,{name:'자미&타로',paper:'#f5f3ee',ink:'#382c27'}]],tenants:false,
        floorBy:{2:{sill:.1,win:2.67,pane:1.05}}},
      N: { floor: 'punched', tenants: false }
    },
    extra({E:{E:e},G}){
      flutes(e,.26,.71,G-1.14,.99);
      text(e,'baskin',V(e,.417),G-.62,1.48,.55,'#26579b',null,.395);
      text(e,'robbins',V(e,.558),G-.62,1.82,.55,'#26579b',null,.395);
      text(e,'BR',V(e,.484),G-.62,.84,.67,'#d54991',null,.41);
      band(e,.28,.71,G+2.37,.76,'MONOVINO','#322e30','#efece6',.55);
      for(let j=0;j<=10;j++)block(e,V(e,.28+.042*j),G,.49,.044,.86,.045,'#a79e92','metal');
      for(const y of [.24,.48,.85])block(e,V(e,.49),G+y,.49,e.len*.42,.045,.06,'#c3bcaf','metal');
    }
  });
  // 대학로145번길 36: 지상 6층(1991). 2회차 ks-ge-14 사진: 서쪽 1층 북쪽 벽돌 외장 식당 Pasta Buono(노란 문, 격자 아치 창),
  // 남쪽 유리문 계단실, 2층 아치 창 둘과 사각 창, 연한 석재.
  area['osm:addr-3020012200104100000011374'] = commercial({
    floors: 6, wall: '#d8d4cb', fin: 'stone', glass: '#4f656a', partyCol: '#cbc6bb',
    party: ['S'], upper: { sill: 1.0, win: 1.6, pier: .5 }, floor: 'punched',
    streets: {
      W: { stores: [[.4, 1, { name: 'Pasta Buono', paper: '#8a5a44', kick: '#8a5a44', ink: '#f6efe0', fh: 1.0, ts: .55, frame: '#f2f0ea', door: 'c', posters: [null, '#f2d040', null] }]], entry: [.08, .34], tenants: false, base: '#c9c4ba',
        floorBy: { 2: { type: 'punched', bay: 3.3, ratio: .42, sill: .6, win: 2.0 } } },
      N: { floor: 'punched', tenants: false }, E: { floor: 'punched', tenants: false },
    },
    extra({ E, G }) {
      const e = E.W; if (!e) return;
      // 식당 벽돌 외장(1층 북쪽 칸 둘레)과 2층 아치 창 머리
      // 2층 가운데 두 창 위 반원 아치(부채꼴 6조각)
      for (const f of [.375, .625]) {
        const u = V(e, f), r = .69, y = G + .6 + 2.0;
        for (let k = 0; k < 6; k++) { const a0 = Math.PI * k / 6, a1 = Math.PI * (k + 1) / 6; e.c.face([e.at(u, y, .02), e.at(u + r * Math.cos(a0), y + r * Math.sin(a0), .02), e.at(u + r * Math.cos(a1), y + r * Math.sin(a1), .02)], '#3f5560', 'paint'); }
      }
    },
  });
  // 궁동로18번길 53: 지상 4층 상가주택(2001), 로데오 교차로 북동 모서리. 2회차: ks-ge-15, ks-rd-01_105 사진 대조.
  // 회베이지 석재 판과 거친 돌 띠, 2층 큰 창. 1층 서쪽 모서리는 주황 외장 마라탕집(MALA IN THE CUP, 청록 차양),
  // 그 동쪽 노란 간판 와플대학(파란 차양), 빈 점포(임대). 2층 위 붉은 글자 간판 '최애마라', 동쪽 2층 창에 음식 사진 시트.
  area['osm:addr-3020012200104000004009432'] = commercial({
    floors: 4, wall: '#c9c4ba', fin: 'stone', glass: '#4c6066', partyCol: '#cfcbc1', ground: 4.3, story: 3.3, floor: 'punched',
    party: ['N'], upper: { bay: 3.6, ratio: .62, sill: .7, win: 1.8, sash: 'pair', trim: '#b3ada2' }, belt: '#a8a195',
    streets: {
      S: {
        stores: [[0, .26, { name: 'MALA IN THE CUP', paper: '#f1ecd6', ink: '#2f6b55', awning: '#1d7d76', awningText: '대표번호 1688-1609', surround: '#ee7a24', door: 'r', posters: ['#d9452b', '#f19a3e', null, '#d9452b'] }],
          [.28, .57, { name: '와플대학', paper: '#f1c02c', ink: '#4a4a4a', fh: 1.7, awning: '#2a52b8', awningText: '커피 아이스크림도 맛있는 와플대학', door: 'c', posters: ['#f3d36a', null, null, '#e9d9a6'], room: { kind: 'cafe', back: '#e8d6a8', floor: '#8a6e4e', ceil: '#efe7d6', side: '#dcc89c', counter: '#c9a24a', menu: '#5a4a3a', table: '#b58a55' } }],
          [.6, .82, { name: '', paper: '#9fa09b', door: false, posters: [null, '#f1d64a', '#a9d46e', null], room: { kind: 'eat', back: '#4a4c4c', floor: '#5a5a58', ceil: '#6a6a68', side: '#4f5150', counter: '#5a5a58', menu: '#3a3a3a', table: '#5a5a58' } }]],
        entry: [.84, .95], tenants: false,
        floorBy: { 2: { type: 'punched', bay: 4.4, ratio: .82, sill: .55, win: 2.1, sash: 'transom' } },
        signs: [{ f: 3, a: .02, b: .3, h: .95, text: '최애마라', paper: '#e4474d', ink: '#fff3ee', dy: -.25, ts: .8 }],
      },
      W: {
        stores: [[0, 1, { name: 'MALA in the cup', paper: '#de4a2a', ink: '#fff4e6', fh: 1.9, surround: '#ee7a24', door: false, posters: ['#f2e6d6', '#ef8a3a', '#f2e6d6'], posterY: [.3, 1.9] }]],
        tenants: false,
        floorBy: { 2: { type: 'punched', bay: 6, ratio: .8, sill: .55, win: 2.1, sash: 'transom' } },
      },
      E: { tenants: false, floor: 'punched' },
    },
    extra({ E, G, S }) {
      // 동쪽 2층 창 바깥에 붙인 음식 사진 시트(검은 바탕에 원형 음식 사진)
      const Sf = E.S; if (!Sf) return;
      const u0 = V(Sf, 1), u1 = V(Sf, .6), y = G + .55;
      Sf.quad(u0, u1, y, y + 2.1, .05, '#2c2b2d', 'paint');
      // ks-ge-15: four circular menu decals. The food colours are approximate.
      for (let k = 0; k < 4; k++) {
        const u = u0 + (u1 - u0) * (k + .5) / 4;
        const colour = ['#d08a3c', '#e6c36a', '#c9643a', '#e7d9b0'][k];
        const rim = i => Sf.at(u + .45 * Math.cos(i * Math.PI / 10), y + 1.3 + .45 * Math.sin(i * Math.PI / 10), .06);
        for (let i = 0; i < 20; i++) Sf.c.face([Sf.at(u, y + 1.3, .06), rim(i), rim(i + 1)], colour, 'paint');
      }
      text(Sf, '최애마라샹궈', (u0 + u1) / 2, y + .4, 3, .3, '#f5f2ea', null, .07);
    },
  });

  // ================= 이름 있는 건물 =================
  // 탑마트(궁동로18번길 95): 2회차 ks-ge-16 사진: 1층 전체가 마트, 그 위는 창 없는 은회색 골함석 외장 띠에
  // 빨간 큰 글자 '탑★마트'와 작은 간판(생필품, 양곡, 전화번호), 청록 차양(흰 글자 탑★마트).
  area['osm:1530780651'] = commercial({
    floors: 2, wall: '#e5e1d8', fin: 'paint', glass: '#55696d', partyCol: '#d6d2c8', ground: 4.0, story: 3.2, floor: 'punched',
    upper: { bay: 3.4, ratio: .45, sill: 1.0, win: 1.3 },
    streets: {
      S: { stores: [[.02, .98, { name: false, awning: '#1f8a80', awningDepth: 1.4, awningText: '탑★마트          탑★마트          탑★마트', posters: ['#e8e4dc', '#d8c0a0', '#f2f0ea', '#c9d8e8', '#e8e4dc', '#d8c0a0'], room: { kind: 'shelf', back: '#e9e8e0', floor: '#9f9d97', ceil: '#f2f1ea', goods: ['#e06a6a', '#7fa0d0', '#f0d070', '#9fc08a'] } }]], tenants: false,
        floorBy: { 2: 'wall' }, wall: '#b9bdbf', fin: 'corrugated',
        signs: [
          { f: 2, a: .12, b: .55, h: 1.7, text: '탑★마트', paper: null, ink: '#e0303a', dy: .6, ts: .9 },
          { f: 2, a: .56, b: .66, h: .7, text: '생필품', paper: '#e04a6a', ink: '#ffffff', dy: .9 },
          { f: 2, a: .67, b: .74, h: .7, text: '양곡', paper: '#e04a6a', ink: '#ffffff', dy: .9 },
          { f: 2, a: .75, b: .92, h: .55, text: 'T.824-8915', paper: '#3a7fd0', ink: '#ffffff', dy: 1.0 },
          { f: 2, a: 0, b: .08, h: .7, text: '청과', paper: '#3a7fd0', ink: '#ffffff', dy: .9 },
        ] },
      E: { floor: 'punched', tenants: false }, W: { floor: 'punched', tenants: false },
    }
  });
  // 궁동빌라: OSM 지상 4층. 서쪽 정면 청회색 벽은 거리뷰 판독.
  area['osm:469361506'] = villa({ floors: 4, wall: '#939ea7', fin: 'stone', street: 'W', party: [], stair: .5, name: '궁동빌라', ox: .5, rail: '#4a4d50' });
  // 천주교궁동성당: 2회차 ks-ge-18 사진(남쪽 정면): 노출 콘크리트 판(볼트 자국), 위층은 세로 콘크리트 지느러미 사이
  // 좁고 긴 색유리 창, 가운데 전체 높이 유리 계단탑(가로 줄눈), 1층 서쪽 유리 출입구와 세로 이름판, 동쪽 1층 짙은 띠창과 그릴.
  area['osm:523193029'] = {
    custom: true, style: 'stone', wall: '#c4beb2', roof: '#8a8e8a', glass: '#6a7f88', floors: 3, height: 12.5, front: 'S',
    detail(c) {
      const edges = kit.edges(c), top = 11.6, con = '#c4beb2', G = 4.0;
      let main = null;
      for (const e of edges) if (compass(c, e) === 'S' && (!main || e.len > main.len)) main = e;
      for (const e of edges) {
        const dir = compass(c, e);
        if (e.len < 2.5 || dir === 'N') { e.quad(0, e.len, 0, top, 0, con, 'stone'); block(e, e.len / 2, top, .06, e.len + .1, .12, .4, '#b5afa3'); continue; }
        const glassC = e === main ? [V(e, .62), 5.2] : null; // 가운데 유리 계단탑(u, 폭)
        // 위층: 세로 지느러미(1.0m 간격) 사이 좁은 창
        const fins = [], step = 1.05;
        for (let u = .5; u < e.len - .4; u += step) if (!glassC || Math.abs(u - glassC[0]) > glassC[1] / 2 + .4) fins.push(u);
        const ops = fins.slice(0, -1).map((u, k) => ({ u: (u + fins[k + 1]) / 2, w: fins[k + 1] - u > 1.2 ? 0 : .55, sill: .3, head: 5.6 })).filter(q => q.w);
        if (glassC) ops.push({ u: glassC[0], w: glassC[1], sill: -G, head: top - G - .4 });
        wallRow(e, G, top, ops, con, 'stone');
        for (const q of ops) if (q.w < 1) e.glass(q.u, G + .3, q.w, 5.3, k2(q.u), 'single', false);
        for (const u of fins) block(e, u, G + .1, .45, .32, 5.9, .45, '#cbc5b9', 'stone');
        if (glassC) {
          const [u, w] = glassC;
          for (let y = 0; y < top - .4; y += 1.1) e.glass(u, y, w, 1.05, '#8fa6a8', 'pair', false);
          block(e, u - w / 2 - .25, 0, .3, .5, top, .5, '#bdb7ab', 'stone'); block(e, u + w / 2 + .25, 0, .3, .5, top, .5, '#bdb7ab', 'stone');
        }
        // 1층: 서쪽 유리 출입구 둘, 동쪽 짙은 띠창과 환기 그릴
        const low = [];
        if (e === main) { low.push({ u: V(e, .08), w: 3.0, sill: 0, head: 3.2 }, { u: V(e, .28), w: 3.0, sill: 0, head: 3.2 }, { u: V(e, .9), w: 3.6, sill: .2, head: 3.3 }); }
        else low.push({ u: e.len / 2, w: Math.min(4, e.len * .5), sill: .9, head: 3.0 });
        wallRow(e, 0, G, glassC ? low.concat({ u: glassC[0], w: glassC[1], sill: 0, head: G }) : low, con, 'stone');
        for (const q of low) e.glass(q.u, q.sill, q.w, q.head - q.sill, q.sill ? '#3a4a56' : '#5d8a88', 'pair', false);
        if (e === main) {
          const u = V(e, .9); for (let k = 0; k < 4; k++) e.quad(u - 1.8, u + 1.8, 1.0 + k * .12, 1.06 + k * .12, .03, '#3a3c3e', 'paint');
          const nu = V(e, .18); block(e, nu, .6, .25, .55, 2.6, .2, '#5aa0c0'); vtext(e, '궁동성당', nu, .7, 3.1, .5, '#ffffff', null, .27);
        }
        e.quad(0, e.len, G - .1, G + .05, .05, '#b5afa3', 'paint');
        block(e, e.len / 2, top, .06, e.len + .1, .12, .4, '#b5afa3');
      }
      function k2(u) { return ['#6f8a7a', '#8a7a9a', '#7a8fa0', '#a08a6a'][Math.floor(u * 1.7) % 4]; }
      kit.roof(c, top + .02, '#8a8e8a');
      // 지붕 위 종탑과 십자가(위치 추정: 윤곽 서쪽 끝)
      const box = c.polygon.reduce((a, [x, z]) => [Math.min(a[0], x), Math.min(a[1], z), Math.max(a[2], x), Math.max(a[3], z)], [1e9, 1e9, -1e9, -1e9]);
      const x = box[0] + 2.2, z = (box[1] + box[3]) / 2;
      c.box(x, top, z, 2.6, 4.0, 2.6, con, 'stone');
      c.box(x, top + 4.0, z, .18, 2.6, .18, '#d8d4c8', 'paint');
      c.box(x, top + 5.6, z, 1.2, .18, .18, '#d8d4c8', 'paint');
    }
  };
  // 시티팰리스9차(궁동로 71): 2회차 ks-ge-19 사진(남쪽): 1, 2층 짙은 회색 화강석 판에 낱창과 환기 그릴, 동쪽 끝 주차장 통로
  // ('주차장 입구' 글자), 3층부터 흰 벽에 회색 세로 띠, 짙은 틀 창과 그릴. 이 면에는 1층 점포가 없다. 층수는 사진에 보이는 줄로 추정(6층).
  area['osm:1530564042'] = commercial({
    floors: 6, wall: '#eeeeeb', fin: 'panel', glass: '#3f4f55', partyCol: '#e2e2de', ground: 4.4, story: 3.0, floor: 'punched', name: '시티팰리스9차',
    upper: { bay: 2.6, ratio: .5, sill: .9, win: 1.45, sash: 'transom', trim: '#5a5d60' }, base: '#7a7d81', baseFin: 'stone', belt: '#6a6d70',
    streets: {
      S: { stores: [[.36, .48, { name: false, paper: '#e9e7e2', door: false, room: { kind: 'eat', back: '#e9e7e2', floor: '#9a9a98', ceil: '#e9e7e2', side: '#e9e7e2', counter: '#e9e7e2', menu: '#e9e7e2', table: '#e9e7e2' } }]], tenants: false,
        floorBy: { 2: { type: 'punched', wall: '#7a7d81', fin: 'stone', bay: 3.0, ratio: .4 } } },
      N: { floor: 'punched', tenants: false }, E: { floor: 'punched', tenants: false }, W: { floor: 'punched', tenants: false },
    },
    extra({ E, G, S, F }) {
      const e = E.S; if (!e) return;
      // 동쪽 끝 주차장 통로(어두운 구멍, 위 처마와 글자)
      const u0 = V(e, 1), u1 = V(e, .74);
      e.quad(u0 + .3, u1, 0, G - .3, .02, '#2a2b2c', 'paint');
      block(e, (u0 + u1) / 2, G - .4, .9, u1 - u0, .25, .9, '#8a8d90');
      text(e, '주차장', (u0 + u1) / 2, G + 1.2, 2.4, .5, '#ffffff', null, .05);
      // 위층 회색 세로 띠
      for (const f of [.15, .45, .75]) e.quad(V(e, f) - .35, V(e, f) + .35, G + S, G + S * (F - 1), .04, '#9a9d9f', 'panel');
    },
  });
  // ================= 궁동로18번길과 대학로145번길 교차로(2회차 kaistside-035 네 방향 사진) =================
  // 남동 모서리: 1층 흰 큰 간판 '정통집'(돼지김치구이 전문식당), 서쪽 면 OLENS, 2층 유리와 난간, 그 위 빨간 띠 '마라탕'.
  area['osm:addr-3020012200104100008011073'] = commercial({
    floors: 3, wall: '#e9e8e4', fin: 'panel', glass: '#4b5f66', partyCol: '#cfcbc1', ground: 4.0, story: 3.2, base: '#3c3c3e', baseFin: 'stone',
    party: ['E', 'S'], upper: { sill: .6, win: 2.2, pier: .3, pane: 1.4, sash: 'transom' },
    streets: {
      N: { stores: [[0, .9, { name: '정통집', paper: '#ecebe6', ink: '#2a2a2a', fh: 1.5, ts: .55, frame: '#6a6a68', kick: '#8a6a4a', door: 'l', posters: [null, '#e8e0c8', '#2a2a2a', '#e8e0c8', null] }]], tenants: false,
        signs: [{ f: 3, a: 0, b: 1, h: 1.0, text: '마라탕', paper: '#d0303a', ink: '#ffffff', dy: -.55 }] },
      W: { stores: [[0, .5, { name: '정통집', paper: '#ecebe6', ink: '#2a2a2a', fh: 1.5, ts: .55, frame: '#6a6a68', door: false, posters: ['#e8e0c8', null, '#e8e0c8'] }], [.5, .74, { name: 'OLENS', paper: '#f4f4f2', ink: '#2a2a2a', fh: 1.5, ts: .3 }]], entry: [.78, .9], tenants: false,
        signs: [{ f: 3, a: 0, b: .6, h: 1.0, text: '마라탕', paper: '#d0303a', ink: '#ffffff', dy: -.55 }] },
    },
    extra({ E, G }) { for (const e of [E.N, E.W]) if (e) block(e, e.len / 2, G + .95, .3, e.len, .05, .05, '#3a3a3a'); },
  });
  // 북동 모서리: 1층 흰 외장에 EZ.KONG(이지콩) 옷가게, 2층부터 노란 골함석 외장과 큰 창.
  area['osm:addr-3020012200103990012011192'] = commercial({
    floors: 3, wall: '#f0c21e', fin: 'corrugated', glass: '#4f666c', partyCol: '#e9e7e2', ground: 4.0, story: 3.2, base: '#f2f1ee', baseFin: 'paint', belt: '#e9e7e2',
    party: ['N', 'E'], upper: { bay: 4.2, ratio: .52, sill: .9, win: 1.6, sash: 'transom', trim: '#e0b010' }, floor: 'punched',
    streets: {
      S: { stores: [[.0, .85, { name: 'EZ.KONG 이지콩', paper: '#f2f1ee', ink: '#2a2a2a', fh: .9, ts: .35, frame: '#d9d8d4', posters: ['#d8d0c8', null, '#c8c0b8'] }]], tenants: false },
      W: { stores: [[.5, 1, { name: 'EZ.KONG', paper: '#f2f1ee', ink: '#2a2a2a', fh: .9, ts: .35, frame: '#d9d8d4', door: false }]], entry: [.3, .42], tenants: false },
    }
  });
  // 북서 모서리: 1층 빨간 상자 외장(노란 테두리) 사진관 Photo Outlet, 위층 회색 금속판과 짙은 창.
  area['osm:4b82c99f-f3ac-4ac1-bae2-4ea9eb9a3b9d'] = commercial({
    floors: 3, wall: '#8d9093', fin: 'panel', glass: '#3e4c52', partyCol: '#cfcbc1', ground: 4.0, story: 3.1, floor: 'punched',
    party: ['N', 'W'], upper: { bay: 3.4, ratio: .55, sill: .9, win: 1.4, sash: 'pair', trim: '#5a5d60' },
    streets: {
      S: { stores: [[0, .3, { name: '부동산', paper: '#f4f4f2', ink: '#2a5ab0', fh: .9 }], [.32, 1, { name: 'Photo Outlet', paper: '#d8282e', ink: '#ffffff', fh: 1.4, ts: .45, surround: '#f0c020', frame: '#b02024', posters: ['#5a3a8a', null, '#e05ab0'] }]], tenants: false },
      E: { stores: [[0, 1, { name: 'Photo Outlet', paper: '#d8282e', ink: '#ffffff', fh: 1.4, ts: .45, surround: '#f0c020', frame: '#b02024', door: false, posters: ['#5a3a8a', '#e05ab0'] }]], tenants: false },
    }
  });
  // 남서 모서리: 1층 주황 상자 외장 가게(간판 FEEL SO GOOD, 일본어 상호), 2층 흰 간판 '최진엽 샤브샤브 Since 2003', 위층 남색과 회색 판.
  area['osm:4691681f-9175-4716-81a3-17b89ce696e9'] = commercial({
    floors: 3, wall: '#5d6f96', fin: 'panel', glass: '#46606a', partyCol: '#cfcbc1', ground: 4.0, story: 3.1, floor: 'punched',
    party: ['S', 'W'], upper: { bay: 3.6, ratio: .5, sill: .9, win: 1.5, sash: 'pair' },
    streets: {
      N: { stores: [[0, .6, { name: 'ツろえちぇど', paper: '#ef7a22', ink: '#ffffff', fh: 1.1, surround: '#ef7a22', frame: '#d86a18', posters: ['#f2e6d6', null, '#f2e6d6', null] }]], entry: [.62, .72], tenants: false,
        signs: [{ f: 2, a: .0, b: .6, h: 1.8, text: '최진엽 샤브샤브', paper: '#f5f3ee', ink: '#2e7a3a', dy: .7, ts: .45 }] },
      E: { stores: [[0, 1, { name: 'FEEL SO GOOD', paper: '#ef7a22', ink: '#ffffff', fh: 1.1, ts: .4, surround: '#ef7a22', frame: '#d86a18', door: 'c' }]], tenants: false,
        signs: [{ f: 2, a: .0, b: 1, h: 1.8, text: '샤브샤브 Since 2003', paper: '#f5f3ee', ink: '#c0302a', dy: .7, ts: .4 }] },
    }
  });

  // 대학로151번길 남쪽 끝(대학로 쪽) 동편, 지상 3층. 2회차 kaistside-022_180 사진: 회색 타일, 둥근 북서 모서리,
  // 1층 흰 띠 간판 DAEJEON MOBILE(파란 글자), 2층 청록 큰 창(유리 시트 글자), 서쪽 면 보라 '낭만뽑기'와 노란 점포.
  area['osm:addr-3020012200104240001010761'] = commercial({
    floors: 3, wall: '#a5a6a8', fin: 'panel', glass: '#3f7f8a', partyCol: '#cfcbc1', ground: 3.9, story: 3.1, floor: 'punched',
    party: ['E', 'S'], upper: { bay: 3.4, ratio: .55, sill: .9, win: 1.5, sash: 'pair' },
    streets: {
      N: { stores: [[0, .96, { name: 'DAEJEON MOBILE', paper: '#f4f6fa', ink: '#1f4fa0', fh: 1.1, ts: .45, posters: ['#f4f6fa', '#3a7fd0', null, '#f4f6fa'] }]], tenants: false,
        floorBy: { 2: { type: 'punched', bay: 5.2, ratio: .75, sill: .8, win: 1.7, glass: '#4fa0aa' } } },
      W: { stores: [[0, .34, { name: 'DAEJEON MOBILE', paper: '#f4f6fa', ink: '#1f4fa0', fh: 1.1, ts: .45, door: false }], [.37, .55, { name: '낭만뽑기', paper: '#5a3a8a', ink: '#f2d040', posters: ['#e05ab0', '#5ac0e0'] }], [.56, .76, { name: '', paper: '#f0c020', door: 'c' }]], entry: [.8, .92], tenants: false },
    }
  });
  // ================= 궁동로18번길 서쪽(대학로151번길 서쪽 블록) =================
  // 3회차: extra kaistside-031~034(2026-11-11 네이버 거리뷰) 사진 대조. 가로 위치는 사진 비례로 잰 추정, 층수는 사진 기준.
  // 타공 금속판(동그란 구멍이 줄지어 뚫린 판): 벽에서 조금 띄운 회색 판에 짙은 점을 격자로 찍는다.
  function perforated(e, u0, u1, y0, y1, out = .08, plate = '#c9cccb', dot = '#55595b', step = .42) {
    e.quad(u0, u1, y0, y1, out, plate, 'panel');
    const nu = Math.floor((u1 - u0) / step), nv = Math.floor((y1 - y0) / step);
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
      const u = u0 + (u1 - u0 - (nu - 1) * step) / 2 + i * step, y = y0 + (y1 - y0 - (nv - 1) * step) / 2 + j * step;
      e.quad(u - .09, u + .09, y - .09, y + .09, out + .012, dot, 'paint');
    }
  }
  // 1층 앞 빨간 의자 줄(MAD BURGER 진열창 앞)
  function chairs(e, u0, u1, col, out = .5) {
    for (let u = u0 + .35; u < u1 - .2; u += .62) { block(e, u, 0, out + .2, .42, .45, .42, col); block(e, u, .45, out + .38, .42, .45, .06, col); }
  }

  // 궁동로18번길 서쪽 끝 모서리(대학로151번길 서쪽 블록 북서): 031_0, 031_90(_N8Cu5Qz1GSN5htXFVYIZg).
  // 1층 검은 띠 emart24(흰 글자, 노란 24), 서쪽 면 파란 차양과 노란 작은 세로 24 간판, 회색 석재 기둥. 위층 은회색 금속판에 타공판 띠. 사진 기준 4층.
  area['osm:addr-3020012200103950015011186'] = commercial({
    floors: 4, wall: '#d4d6d4', fin: 'panel', glass: '#4b5d63', partyCol: '#cfcbc1', ground: 4.0, story: 3.1, floor: 'punched',
    party: ['E'], base: '#9a9a96', baseFin: 'stone', belt: '#8e908e',
    upper: { bay: 3.6, ratio: .42, sill: 1.0, win: 1.4, sash: 'pair', trim: '#b7b9b7' },
    streets: {
      S: { stores: [[0, .62, { name: 'emart24', paper: '#262626', ink: '#f5c400', fh: 1.35, ts: .78, frame: '#3a3d3f', room: { kind: 'shelf', back: '#e1e0d8', floor: '#a19f97', ceil: '#f2f1ea', goods: ['#c96a5a', '#7f9cc0', '#e0c25a', '#8fb08a'] }, posters: ['#f5c400', null, '#2a3f8f', null] }], [.74, 1, { name: '', paper: '#d9d4c9', door: 'c' }]], entry: [.63, .73], tenants: false },
      W: { stores: [[.42, 1, { name: 'emart24', paper: '#262626', ink: '#f5c400', fh: 1.35, ts: .78, awning: '#24408f', awningDepth: .9, frame: '#3a3d3f', door: 'r', room: { kind: 'shelf', back: '#e1e0d8', floor: '#a19f97', ceil: '#f2f1ea', goods: ['#c96a5a', '#7f9cc0', '#e0c25a', '#8fb08a'] } }]], tenants: false },
      N: { floor: 'punched', tenants: false },
    },
    extra({ E, G, S, roofY }) {
      // 위층 타공판: 남쪽 면 서쪽 끝 두 층, 서쪽 면 남쪽 끝 세 층(사진의 동그란 구멍 판)
      if (E.S) perforated(E.S, E.S.len - 4.2, E.S.len - .2, G + .3, G + S * 2 - .3);
      if (E.W) perforated(E.W, .2, 3.6, G + S + .3, roofY + .6);
      // 노란 작은 세로 '24' 간판(서쪽 면 남쪽 모서리 2층)
      if (E.W) { block(E.W, .45, G + .3, .7, .12, 1.3, .55, '#f2c400'); text(E.W, '24', .45, G + 1.0, .5, .4, '#2a2a2a', null, .99); }
    },
  });
  // 그 동쪽 건너편(대학로151번길 서쪽 블록 남서 모서리): 031_180. 1층 노란 띠 '폰케이스'(검은 글자), 파란 차양과 파란 기둥,
  // 위층 짙은 회색 판, 2층 검은 유리 띠.
  area['osm:addr-3020012200104130001009457'] = commercial({
    floors: 3, wall: '#4d5155', fin: 'panel', glass: '#2f3b40', partyCol: '#cfcbc1', ground: 4.0, story: 3.1, floor: 'punched',
    party: ['E'], base: '#2f5fae', belt: '#3a3d40',
    upper: { bay: 3.4, ratio: .5, sill: .9, win: 1.5, sash: 'pair', trim: '#3a3d40' },
    streets: {
      W: { stores: [[0, .5, { name: '폰케이스', paper: '#f2d230', ink: '#1f1f1f', awning: '#2456b0', awningDepth: .9, frame: '#2456b0', posters: ['#7fb0e0', null, '#f2d230'] }], [.55, .95, { name: '', paper: '#d9d4c9' }]], tenants: false,
        floorBy: { 2: { type: 'curtain', spandrel: '#2b2e31', glass: '#26323a' } } },
      N: { stores: [[0, .38, { name: '카페요아정', paper: '#668e86', ink: '#ffffff' }], [.62, 1, { name: '폰케이스', paper: '#f2d230', ink: '#1f1f1f', awning: '#2456b0', door: false }]], entry: [.42, .55], tenants: false,
        floorBy: { 2: { type: 'curtain', spandrel: '#2b2e31', glass: '#26323a' } } },
      S: { floor: 'punched', tenants: false },
    },
  });
  // 032_0, 032_270(ZzpQ2a61a6fqRjG4IphhHg). 흰 타일 4층, 1층 검은 띠 간판(샤브샤브, 전자담배), 3층 흰 상자 '24시 스터디카페'.
  area['osm:addr-3020012200103950014011210'] = commercial({
    floors: 4, wall: '#e6e4de', fin: 'stone', glass: '#4f646a', partyCol: '#d6d2c8', ground: 3.9, story: 3.0, floor: 'punched',
    party: ['E', 'W'], upper: { bay: 3.0, ratio: .5, sill: 1.0, win: 1.35, sash: 'pair', trim: '#cfccc4' },
    streets: {
      S: { stores: [[0, .28, { name: '전자담배', paper: '#262626', ink: '#f2d040' }], [.3, .86, { name: '꿔꿔향 회전샤브샤브', paper: '#262626', ink: '#f0a33a', ts: .5 }]], entry: [.88, .98], tenants: false,
        signs: [{ f: 3, a: .08, b: .62, h: .95, text: '24시 스터디카페', paper: '#f7f7f4', ink: '#1f1f1f', dy: -.05, ts: .6 },
          { v: 1, at: .97, f: 2, h: 5.2, w: .7, text: '스터디카페', paper: '#f7f7f4', ink: '#2a2a2a', out: .5, d: .2 }] },
      N: { floor: 'punched', tenants: false },
    },
  });
  // 한솥 건물(addr-3020012200103950013011208)은 기존 동네 렌더러의 사진 원화 점포(shopArt '한솥')가 사진과 더 가까워 손대지 않는다.
  // 032_180, 032_90, 032_270. 동쪽부터 SUBWAY(짙은 회녹 모서리, 노란 글자, 계단과 난간), MAD BURGER(연어색 띠, 빨간 글자, 빨간 의자),
  // Gong cha(흰 띠, 진홍 글자, 빨간 차양), 2층 위 큰 음식 사진 판. 위층 흰 타일, 1층 짙은 회색 석재 기둥.
  area['osm:0adf9271-2b52-4120-b460-d6bd5be01c21'] = commercial({
    floors: 3, wall: '#bcb6b2', fin: 'stone', glass: '#4b6067', partyCol: '#c2c0bb', ground: 4.6, story: 2.96, floor: 'punched',
    party: ['E', 'W'], base: '#4b4e50', baseFin: 'stone', belt: '#4b4e50',
    upper: { bay: 4.5, ratio: .56, sill: .12, win: 1.24, sash: 'pair', trim: '#cfcbc3' },
    streets: {
      N: { stores: [[0, .145, { name: 'SUBWAY', paper: '#2f3b37', ink: '#f2c230', ts: .6, frame: '#2b2f2e', door: 'l' }],
        [.15, .294, { name: 'MAD BURGER', paper: '#f2b39c', ink: '#d0262c', ts: .6, posters: ['#f2d14c', null, '#e86a4f', null], room: { kind: 'eat', back: '#2a2a2a', floor: '#5a5a5a', ceil: '#f2f2ee', side: '#e8e8e4', counter: '#2a2a2a', menu: '#d0262c', table: '#c9c9c5' } }],
        [.31, .717, { name: 'Gong cha', clearDoor:true, fh: 1.23, paper: '#e6d9d3', ink: '#4f3d3e', ts: .56, awning: '#d66c70', awningDepth: .54, awningSeam: '#ae5154', awningText: 'Gong cha', frame: '#393333' }]],
        entry: [.73, .81], tenants: false,
        signs: [{ f: 2, a: .409, b: .627, h: .52, text: '왕건카레', paper: '#786f6c', ink:'#f5f3ec', dy: 1.55 }] },
      S: { floor: 'punched', tenants: false },
    },
    extra({ c, E, G }) {
      const e = E.N; if (!e) return;
      chairs(e, V(e, .29), V(e, .16), '#d8262c');
      // Shopfront offsets from the panorama. Printed shapes and interior
      // fittings are estimates, without copying the promotional artwork.
      const strip=(a,b,y,h,color,out=.076)=>e.quad(V(e,b),V(e,a),y,y+h,out,color,'paint');
      for(const [a,b] of [[.31,.351],[.67,.717]])
        block(e,V(e,(a+b)/2),0,.12,(b-a)*e.len,3.21,.21,'#48494b','stone');
      strip(.311,.716,3.27,.09,'#b8354a',.342);
      strip(.31,.717,2.78,.038,'#b09585',.556);
      // Estimated rolled fascia edging and hanging door pulls. The logo,
      // printed panels and awning remain at their surveyed offsets.
      strip(.31,.717,4.373,.049,'#9f948d',.344);
      strip(.31,.717,4.342,.031,'#efe5da',.345);
      for(const f of [.487,.526]){
        const x=V(e,f);
        for(const y of [.86,1.31])block(e,x,y,.167,.054,.042,.104,'#6e645a','metal');
        block(e,x,.81,.193,.038,.613,.043,'#c7b8a7','metal');
      }
      text(e,'貢茶',V(e,.582),3.88,.49,.27,'#8a2028',null,.35);
      // Recessed frame on the two existing grey piers. Keep the original
      // mullions, tenant extents and sign face. Joint spacing is inferred.
      for(const [a,b] of [[.31,.351],[.67,.717]]){
        for(const h of [.35,1.04,1.73,2.42]){
          strip(a,b,h,.019,'#302f30',.128);
          strip(a,b,h+.019,.012,'#686668',.128);
        }
        strip(a,b,.055,.13,'#37373a',.129);
      }
      strip(.351,.67,.23,.035,'#928982',.072);
      // Door rails, counter lights, stools and the menu sheets beside the entry.
      for(const u of [.484,.529])strip(u-.001,u+.001,.15,2.16,'#bbb5a5');
      strip(.483,.53,2.21,.055,'#847e75');
      for(const u of [.369,.407]){
        block(e,V(e,u),.61,-.21,.5,.065,.43,'#be9664');
        for(const d of [-.17,.17])block(e,V(e,u)+d,.03,-.23,.042,.58,.04,'#aa8956');
      }
      for(const y of [1.6,1.67])strip(.601,.657,y,.022,'#e8cca1',-.22);
      for(const [a,b,y,h,bg,ink] of [
        [.43,.46,.32,2.06,'#6694ac','#cfdbb6'],[.485,.516,1.43,.59,'#ab9cac','#654b5d'],
        [.535,.561,1.8,.81,'#927c95','#c6b5ab'],[.535,.562,.61,1.12,'#949abc','#535278'],
        [.566,.601,.27,2.27,'#bcb6a5','#80756c']]){
        strip(a,b,y,h,bg,.085);
        for(const t of [.8,.87])strip(a+.003,b-.003,y+t*h,.028,ink,.092);
        const m=(a+b)/2;
        strip(m-.006,m+.006,y+.22*h,.42*h,ink,.092);
        strip(m-.008,m+.008,y+.64*h,.036,'#e1dad3',.094);
        // Estimated sleeve borders and fine diagram lines. Keep the
        // measured poster sizes and the door pull in front of the paper.
        strip(a,b,y,.018,'#524f51',.096);
        strip(a,a+.0009,y,h,'#deddd2',.096);
        strip(m-.005,m+.005,y+.52*h,.064*h,'#eadacc',.097);
        strip(m-.001,m+.001,y+.663*h,.09*h,ink,.097);
        for(let j=0;j<3;j++)strip(a+.003,b-.003-.002*j,y+h*(.061+.046*j),.012,ink,.097);
      }
      // fb0engr3b6BkRQi3HxF2Jw: the tea fascia projects to 7.0–16.2 m.
      // The neighbouring unit widths and stairs are estimated in the remaining space.
      for(const [a,b] of [[.35,.466],[.593,.69]]){
        block(e,V(e,(a+b)/2),G+.05,.14,e.len*(b-a),1.21,.16,'#594b49');
        // A four-dish menu at left, a single hero dish at right.
        strip(a+.002,b-.002,G+.09,1.13,'#807980',.16);
        const dish=(u,y,r)=>{
          const point=(i,k)=>e.at(V(e,u)+Math.cos(i*Math.PI/6)*r*k,y+Math.sin(i*Math.PI/6)*r*k,.17);
          for(let i=0;i<12;i++){
            c.face([point(i,.82),point(i,1),point(i+1,1),point(i+1,.82)],'#c0ada3','paint');
            c.face([point(i,0),point(i,.82),point(i+1,.82)],i%3?'#b98667':'#906657','paint');
          }
        };
        if(a<.5)for(const u of [.384,.426])for(const h of [.39,.91])dish(u,G+h,.226);
        else dish(.644,G+.52,.35);
      }
      // Recessed restaurant window between the two boards at no. 8.
      band(e,.473,.584,G+.04,1.25,'','#899ea4',null,.12,.14);
      for(let j=0;j<=4;j++)block(e,V(e,.473+.02775*j),G+.04,.15,.054,1.25,.05,'#464643','metal');
      band(e,.47,.587,G+1.29,.11,'','#555054',null,.15,.15);
      // The projected shop span stays fixed. Estimate the lightbox trim,
      // small round seal and dishes without reproducing the printed artwork.
      for(const [a,b] of [[.35,.466],[.593,.69]]){
        for(const u of [a,b])block(e,V(e,u),G+.05,.2,.045,1.21,.09,'#433c3b','metal');
        for(const y of [.05,1.22])strip(a,b,G+y,.041,'#c7b6a7',.196);
      }
      const seal=(j,r,d=.162)=>e.at(V(e,.467)+r*Math.cos(j*Math.PI/8),G+1.81+r*Math.sin(j*Math.PI/8),d);
      for(let j=0;j<16;j++){
        c.face([seal(j,0),seal(j,.19),seal(j+1,.19)],'#ebe2c8','paint');
        if(j>=8)c.face([seal(j,0,.17),seal(j,.13,.17),seal(j+1,.13,.17)],'#af6f46','paint');
      }
      // Reflections lie inside the sash. Mullions and the sill stay in front.
      c.shopGlass?.([e.at(V(e,.584),G+.06,.133),e.at(V(e,.473),G+.06,.133),
        e.at(V(e,.473),G+1.28,.133),e.at(V(e,.584),G+1.28,.133)]);
      strip(.473,.584,G+1.01,.038,'#4c4a48',.155);
      block(e,V(e,.5285),G+.02,.225,.112*e.len,.076,.24,'#69625f','metal');
      // Horizontal cladding joints above the two restaurant menu boards.
      for(let j=0;j<6;j++)band(e,.34,.693,G+1.42+j*.18,.022,'','#968e88',null,.04,.02);
      for(const u of [.314,.714])block(e,V(e,u),G,.21,.42,5.92,.25,'#898382','stone');
      block(e,V(e,.514),G-.04,.26,e.len*.418,.1,.29,'#e1dad3');
      // East return visible from no. 14. Blue coping and a barred
      // stair window also appear beside the tea shop in fb0engr3b6BkRQi3HxF2Jw.
      const side=E.E;
      if(side){
        const u=1.72;
        // The existing party wall is opaque. Mount the window in front.
        const [x,,z]=side.at(u,0,.055);
        side.quad(u-.93,u+.93,G+.36,G+2.03,.025,'#867d70','metal');
        c.glazing?.(x,G+1.195,z,1.74,1.55,'#555b5d','pair',side.n,false);
        for(let j=0;j<5;j++)side.quad(u+.1+j*.15,u+.13+j*.15,G+.39,G+2,.095,'#9d9c99','metal');
        for(const y of [G+2.38,G+3.74]){
          block(side,side.len/2,y,.09,side.len,.19,.1,'#7491b0','metal');
          block(e,V(e,.128),y,.09,e.len*.256,.19,.1,'#7491b0','metal');
        }
        block(side,1.6,G-1.77,.16,3.2,1.77,.17,'#354642');
        text(side,'SUBWAY',1.55,G-1.04,2.74,.64,'#ebd590',null,.18);
        block(side,5.1,G+.42,.05,1.72,1.55,.06,'#484644');
        for(const u of [4.28,5.1,5.92])block(side,u,G+.42,.09,.064,1.55,.08,'#b6aa91');
        block(side,3.27,2.65,.11,.075,5.52,.12,'#767578','metal');
        block(side,3.96,2.62,.7,1.5,.15,.7,'#4d4948');
        block(side,4.59,0,.68,.08,2.62,.08,'#343638');
        block(side,1.6,0,.12,3.2,G-1.77,.13,'#343738','stone');
        block(side,2.2,1.72,.32,.46,.64,.2,'#95938e','metal');
      }
      // SUBWAY 앞 계단 세 단과 난간
      for (let k = 0; k < 3; k++) block(e, V(e, .0725), 0, .3 * (3 - k), V(e, 0) - V(e, .145), .18 * (k + 1), .3, '#9b9b96', 'stone');
      block(e, V(e, .14), .55, .95, .05, .9, .9, '#3a3d3f');
    },
  });
  // zeroSTORE 건물: 033_0(nIRWuR9w99yQP8BR1k7UJg). 남쪽 면 동쪽에 흰 상자 간판 zeroSTORE(검은 글자), 1층 유리,
  // 짙은 회색 벽돌과 짙은 회색 판, 작은 낱창.
  area['osm:1345114350'] = commercial({
    floors: 3, wall: '#5a5d60', fin: 'brick', glass: '#3d4b50', partyCol: '#cfcbc1', ground: 3.9, story: 3.0, floor: 'punched',
    party: ['N'], belt: '#3f4245', backCol: '#5a5d60',
    upper: { bay: 3.8, ratio: .32, sill: 1.0, win: 1.3, sash: 'single', trim: '#3f4245' },
    streets: {
      S: { stores: [[.42, 1, { name: 'zeroSTORE', paper: '#f4f4f2', ink: '#1f1f1f', fh: 1.55, ts: .62, frame: '#2e3133', room: { kind: 'shelf', back: '#eeeeea', floor: '#b0aea6', ceil: '#f6f6f2', goods: ['#7f9cc0', '#d8c27a', '#c96a5a', '#e9e9e4'] }, posters: ['#e9e9e4', null, '#7f9cc0'] }]], tenants: false,
        floorBy: { 2: { type: 'punched', bay: 6, ratio: .2, wall: '#4a4d50', fin: 'panel' }, 3: { type: 'punched', bay: 6, ratio: .3, wall: '#4a4d50', fin: 'panel' } } },
      E: { stores: [[0, .3, { name: 'zeroSTORE', paper: '#f4f4f2', ink: '#1f1f1f', fh: 1.55, ts: .62, door: false }]], entry: [.35, .45], tenants: false },
      W: { floor: 'punched', tenants: false },
    },
  });
  // 033_90, 033_0. 남쪽 면 1층 분홍 띠 '으뜸안경'(흰 글자), 갈색 화강석 기둥, 위층 크림 벽에 갈색 나무틀 창.
  // 서쪽 면(북쪽 골목) 붉은 벽돌, 2층 큰 음식 사진 판.
  area['osm:820a1d07-45fa-4901-8907-789fba83525e'] = commercial({
    floors: 3, wall: '#e3d9c2', fin: 'stone', glass: '#4f5f5f', partyCol: '#cfcbc1', ground: 3.9, story: 3.0, floor: 'punched',
    party: ['E'], base: '#6e4a3e', baseFin: 'stone', belt: '#6e4a3e',
    upper: { bay: 2.6, ratio: .62, sill: .8, win: 1.6, sash: 'transom', trim: '#7a5434' },
    streets: {
      S: { stores: [[0, .8, { name: '으뜸안경', paper: '#e0408a', ink: '#ffffff', frame: '#2e2a2a', posters: ['#f4c2d8', null, '#e0408a', null], room: { kind: 'shelf', back: '#f1ede6', floor: '#b0a89c', ceil: '#f6f4ee', goods: ['#3a3a3a', '#c9a35a', '#7f9cc0', '#3a3a3a'] } }]], entry: [.82, .97], tenants: false },
      W: { stores: [[.3, 1, { name: '', paper: '#2e7a4a', posters: ['#f2d14c', '#e86a4f', null] }]], tenants: false, wall: '#8e4a3a', fin: 'brick', base: '#8e4a3a', baseFin: 'brick',
        signs: [{ f: 2, a: .1, b: .9, h: 2.0, text: '', paper: '#f2efe8', dy: .4 }] },
      N: { floor: 'punched', tenants: false },
    },
    extra({ E, G }) {
      if (E.W) posters(E.W, V(E.W, .86), V(E.W, .14), G + .6, G + 2.3, ['#c9783a', '#e8c06a', '#b8483a', '#d9a35a', '#8ab07a'], .3);
    },
  });
  // MEGA COFFEE: 034_270, 034_0(e7eSny8AJFsssVYaSOVzmQ). 2층, 1층 노란 차양 'MEGA COFFEE', 1층 위 노란 테 띠, 동쪽 면 노란 M 간판,
  // 2층 회백 벽 창에 흰 시트 글자.
  area['osm:fb33bb7e-1070-4f6a-8359-0815369cc38f'] = commercial({
    floors: 2, wall: '#d9d9d5', fin: 'panel', glass: '#4b5d63', partyCol: '#cfcbc1', ground: 3.8, story: 3.0, floor: 'punched',
    party: ['W'], belt: '#f0c419', parapet: .9,
    upper: { bay: 1.6, ratio: .8, sill: .7, win: 1.6, sash: 'single', trim: '#f0c419' },
    streets: {
      S: { stores: [[0, 1, { name: 'MEGA COFFEE', paper: '#f6c818', ink: '#3b2a1e', ts: .55, awning: '#f6c818', awningText: 'MEGA COFFEE', awningInk: '#3b2a1e', awningDepth: 1.1, frame: '#3b3b3b', door: 'r', room: { kind: 'cafe', back: '#f2eee2', floor: '#8a7a66', ceil: '#3a3532', side: '#e8e2d2', counter: '#f6c818', menu: '#2c2a28', table: '#7a5a40' } }]], tenants: false },
      E: { stores: [[0, 1, { name: 'MEGA', paper: '#f6c818', ink: '#3b2a1e', door: false }]], tenants: false },
      N: { floor: 'punched', tenants: false },
    },
    extra({ E, G }) {
      for (const e of [E.S, E.E]) if (e) {
        // 2층 창 흰 시트 글자 칸
        posters(e, .4, e.len - .4, G + 1.0, G + 2.0, ['#f7f6f2', '#f7f6f2', '#f7f6f2', '#f7f6f2', '#f7f6f2'], .02);
      }
      if (E.E) { block(E.E, E.E.len * .5, G + .45, .14, 1.3, 1.3, .1, '#f6c818'); text(E.E, 'M', E.E.len * .5, G + 1.1, 1.0, 1.0, '#3b2a1e', null, .25); }
    },
  });
  // 안경나라: 034_0. 1층 빨간 띠 '안경나라'(흰 글자), 오른쪽 빨간 세로 간판, 유리에 포스터, 위층 붉은 벽돌과 나무틀 돌출 창.
  area['osm:af12be7a-0512-4727-b7c6-23715a8b2bfc'] = commercial({
    floors: 3, wall: '#9a5544', fin: 'brick', glass: '#4f5f63', partyCol: '#cfcbc1', ground: 3.9, story: 3.0, floor: 'punched',
    party: ['E'], belt: '#c9c3b6', upper: { bay: 3.0, ratio: .5, sill: .9, win: 1.4, sash: 'pair', trim: '#c9c3b6' },
    streets: {
      W: { stores: [[0, 1, { name: '안경나라', paper: '#d8262e', ink: '#ffffff', fh: 1.3, ts: .55, frame: '#b81e26', door: 'r', posters: ['#f4d6c8', '#3a7fd0', null, '#f4d6c8'], room: { kind: 'shelf', back: '#f1ede6', floor: '#b0a89c', ceil: '#f6f4ee', goods: ['#3a3a3a', '#c9a35a', '#7f9cc0', '#3a3a3a'] } }]], tenants: false },
      S: { stores: [[0, .85, { name: '안경나라 안경 콘택트', paper: '#d8262e', ink: '#ffffff', fh: 1.3, ts: .5, frame: '#b81e26', posters: ['#f4d6c8', null, '#3a7fd0', '#f4d6c8'], room: { kind: 'shelf', back: '#f1ede6', floor: '#b0a89c', ceil: '#f6f4ee', goods: ['#3a3a3a', '#c9a35a', '#7f9cc0', '#3a3a3a'] } }]], entry: [.87, .98], tenants: false,
        signs: [{ v: 1, at: .86, y: .4, h: 3.2, w: .6, text: '안경나라', paper: '#d8262e', ink: '#ffffff', out: .2, d: .15 }] },
      N: { floor: 'punched', tenants: false },
    },
    extra({ E, G }) {
      // 서쪽 면 2층 나무틀 돌출 창(60cm)
      const e = E.W; if (!e) return;
      const u = e.len * .5, w = Math.min(3.2, e.len * .6), y0 = G + .6, y1 = G + 2.4, o = .6;
      block(e, u, y0 - .15, o, w + .2, .15, o + .05, '#7a5434');
      block(e, u, y1, o, w + .2, .15, o + .05, '#7a5434');
      glassAt(e, u, y0, w, y1 - y0, o, '#556a70', 'triple', true);
      for (const s of [-1, 1]) e.c.face([e.at(u + s * w / 2, y0, 0), e.at(u + s * w / 2, y0, o), e.at(u + s * w / 2, y1, o), e.at(u + s * w / 2, y1, 0)], '#7a5434', 'paint');
    },
  });
  // 헤르메스(교차로 남서쪽 모서리): 033_180. 1층 짙은 회색과 청록 띠 'DAESUL', 2, 3층 짙은 틀 큰 유리, 4층 갈색 벽돌(사진 기준 4층).
  area['osm:0127e5ec-c097-4cef-b451-91f563a57d64'] = commercial({
    floors: 4, wall: '#8a5e48', fin: 'brick', glass: '#33434a', partyCol: '#cfcbc1', ground: 3.9, story: 3.0, floor: 'punched', name: '헤르메스',
    party: ['E'], base: '#4a4d50', baseFin: 'stone', belt: '#3a3d40',
    upper: { bay: 3.0, ratio: .5, sill: .9, win: 1.5, sash: 'pair', trim: '#3a3d40' },
    streets: {
      N: { stores: [[0, .78, { name: 'DAESUL', paper: '#17a0a6', ink: '#ffffff', ts: .55, frame: '#2b2e30', posters: ['#9fd0e6', null, '#f4f4f2'] }]], entry: [.8, .96], tenants: false,
        floorBy: { 2: { type: 'curtain', spandrel: '#3a3d40', glass: '#3a4b52', wall: '#4a4d50', fin: 'panel' }, 3: { type: 'curtain', spandrel: '#3a3d40', glass: '#3a4b52', wall: '#4a4d50', fin: 'panel' } } },
      W: { stores: [[0, .55, { name: 'DAESUL', paper: '#17a0a6', ink: '#ffffff', ts: .55, door: false }]], tenants: false,
        floorBy: { 2: { type: 'curtain', spandrel: '#3a3d40', glass: '#3a4b52', wall: '#4a4d50', fin: 'panel' }, 3: { type: 'curtain', spandrel: '#3a3d40', glass: '#3a4b52', wall: '#4a4d50', fin: 'panel' } } },
      S: { floor: 'punched', tenants: false },
    },
  });
  // 궁동로18번길 34. November 2026 panorama: pale stone ground floor,
  // graphite upper cladding, two broad glazed storeys and the restaurant
  // lettering at the parapet. The narrow east return remains estimated.
  area['osm:c7185b5f-e720-47a2-b9f0-1a170a1ef213'] = commercial({
    floors: 3, wall: '#36383c', fin: 'panel', glass: '#546a73', partyCol: '#cbc7bd', ground: 3.75, story: 3.1, floor: 'strip',
    party: ['W'], base: '#d8d2c6', baseFin: 'stone', belt: '#c9c2b6', parapetCol: '#33353a',
    upper: { pier: .5, sill: .25, win: 2.55, pane: 2.65, sash: 'single', trim: '#34373a' },
    streets: {
      N: { stores: [[.03, .61, { name: false, frame: '#303235', posters: ['#a87352', null, '#d5c8ae'], room: { kind: 'shelf', back: '#dfd5c7', floor: '#786b5e', ceil: '#ede9e0', goods: ['#b9895d', '#3e4d5a', '#d2b283'] } }],
        [.71, .96, { name: false, frame: '#222326', posters: [null, '#aa7139'] }]], entry: [.62, .7], tenants: false,
        floorBy: { 2: { type: 'strip', pier: .45, sill: .2, win: 2.65, pane: 2.55, glass: '#506a73', wall: '#34363a', fin: 'panel' },
          3: { type: 'strip', pier: .45, sill: .2, win: 2.65, pane: 2.55, glass: '#506a73', wall: '#34363a', fin: 'panel' } },
        signs: [{ f: 3, a: .1, b: .7, y: 10.02, h: .7, text: '카구몽 짬뽕', paper: null, ink: '#f1eee8', ts: .72 }] },
      E: { floor: 'punched', tenants: false },
      S: { floor: 'punched', tenants: false },
    },
  });
  // 교차로 남동(대학로151번길 서쪽 블록 북쪽 끝): 034_180. 노란 테 간판 줄과 노란 기둥, 2층 유리, 3층 흰 벽과 노란 세로 간판.
  // 읽히는 상호는 SOS뿐이라 나머지는 map.json 상호.
  area['osm:addr-3020012200104110001009452'] = commercial({
    floors: 3, wall: '#e9e7e1', fin: 'panel', glass: '#3f525a', partyCol: '#cfcbc1', ground: 3.9, story: 3.0, floor: 'punched',
    party: ['E'], belt: '#e8b818',
    upper: { bay: 3.0, ratio: .55, sill: .9, win: 1.5, sash: 'pair', trim: '#d0ccc2' },
    streets: {
      W: { stores: [[0, .3, { name: 'SOS', paper: '#f2c230', ink: '#c0262c', frame: '#e8b818', surround: '#e8b818' }], [.32, .62, { name: '역전우동0410', paper: '#f2c230', ink: '#2a2a2a', frame: '#e8b818' }], [.64, 1, { name: '츄러스1500', paper: '#f4f2ee', ink: '#c0262c', frame: '#e8b818' }]], tenants: false,
        floorBy: { 2: { type: 'curtain', spandrel: '#e8b818', glass: '#3f525a' } },
        signs: [{ v: 1, at: .12, f: 3, h: 2.6, w: .6, text: '닭갈비', paper: '#f2c230', ink: '#2a2a2a', out: .3, d: .15 }] },
      N: { stores: [[0, 1, { name: 'SOS', paper: '#f2c230', ink: '#c0262c', frame: '#e8b818', surround: '#e8b818' }]], tenants: false,
        floorBy: { 2: { type: 'curtain', spandrel: '#e8b818', glass: '#3f525a' } } },
      S: { floor: 'punched', tenants: false },
    },
  });

  // ================= 나머지 상가와 주택(자동 표) =================
  // 행: [osm, 종류(s 상가, h 주택), 지상 층수, 길 쪽 방위(첫 글자가 주 정면), 맞벽 방위, 벽색, 마감,
  //      1층 점포 [[왼쪽 비율, 오른쪽 비율, 간판색, 상호]], 위층 임차 {층: 상호}, 주차층 관측, 건물명, 층수 근거(1이면 건축물대장)]
  // 벽색, 마감, 점포 구간은 street-elevations.js(거리뷰 자동 판독), 상호는 map.json, 맞벽은 이웃 윤곽과의 거리로 정했다.
  // 궁동로 47, kYUxxKGwN3RZIeX5VziZTw. The upper windows are
  // registered to the south wall. The depth behind the glass is estimated.
  area['osm:addr-3020012200103930000009267']=commercial({
    floors:3,ground:5.18,story:3.65,parapet:.57,wall:'#fffdf4',fin:'paint',
    belt:'#f2e9d6',streets:{S:{base:'#ece4d6',floorBy:{2:'wall',3:'wall'},
      stores:[[.11,.62,{name:false,interiorName:'카페',fh:1.32,depth:2.7,
        room:interiorFor('카페'),door:'r',frame:'#716c61'}]]}},
    extra({E:{S:e},G,S}){
      const u=m=>e.len-m;
      for(const y of [G+.16,G+S+.16]){
        const m=u(9.44);
        block(e,m,y,.034,1.81,2.59,.04,'#625f56');
        e.quad(m-.86,m+.86,y+.055,y+2.54,.052,'#314748','glass');
        block(e,m,y+.64,.087,1.73,.044,.035,'#273436','metal');
        block(e,m+.54,y+.06,.087,.043,2.47,.035,'#293637','metal');
        block(e,m,y-.05,.13,1.89,.065,.14,'#e4ddd0');
        for(const side of [-1,1])block(e,m+side*.904,y,.135,.085,2.61,.14,'#e1d5bd');
        block(e,m,y+2.54,.135,1.87,.09,.14,'#decfb2');
        block(e,m,y+2.41,.067,1.7,.12,.03,'#394445');
      }
      block(e,u(4.69),G,.026,.028,S*2,.03,'#d6c1a0');
      for(const y of [G+3.21,G+6.86])block(e,u(8.08),y,.024,11.3,.027,.025,'#dccfb8');
      block(e,u(2.07),0,.36,.95,G+2*S,.37,'#ede5d2');
      block(e,u(7.79),3.14,.62,12.32,2.05,.65,'#fff8e8');
      // Thin coping and recessed joint visible above the fascia.
      block(e,u(7.79),5.17,.665,12.35,.064,.68,'#beb9aa','metal');
      block(e,u(5.02),3.02,.615,6.7,.10,.62,'#534d44');
      block(e,u(5.02),3.12,.645,6.7,.082,.65,'#a89c89');
      // Partial-height service pipe and a meter under the left return.
      block(e,u(1.98),0,.51,.086,1.24,.15,'#9e9890','metal');
      block(e,u(1.98),1.21,.57,.31,.24,.19,'#777674','metal');
      block(e,u(1.98),1.29,.59,.17,.1,.025,'#b6baae');
      block(e,u(11.72),3.51,.76,3.23,.85,.15,'#e2cba5');
      text(e,'RIM STUDY',u(11.72),3.93,2.87,.54,'#242321',null,.78);
      for(let j=0;j<14;j++)
        block(e,u(4.51+j*.079),.09,.096,.076,3.44,.1,['#714328','#885635','#784a2c'][j%3]);
      block(e,u(10.86),0,.07,4.73,3.54,.09,'#292828');
      for(let j=0;j<7;j++)for(let i=0;i<5;i++){
        const x=u(8.86+j*.664),y=.06+i*.68;
        block(e,x,y,.103,.649,.665,.035,'#474443');
        block(e,x+.21,y+.34,.126,.087,.05,.027,'#c1a372');
      }
      block(e,u(7.62),0,.13,.24,3.54,.15,'#d7d1c2');
      block(e,u(13.4),0,.45,.82,3.56,.46,'#e0dacf');
      // Short apron in the photo. Sample terrain at each vertex to
      // avoid a raised slab across the lane. Bay depths are estimates.
      function ground(x,z,lift){
        const [px,,pz]=e.at(u(x),0,z);
        return [px,e.c.groundAt(px,pz)+lift,pz];
      }
      function patch(a,b,z,t,lift,col){
        e.c.face([ground(a,z,lift),ground(a,t,lift),ground(b,t,lift),ground(b,z,lift)],col,'stone');
      }
      // Shaded threshold, worn concrete farther out. Avoid baking
      // the parked vehicle or its shadow into the apron.
      for(let i=0;i<6;i++)for(let j=0;j<3;j++)
        patch(1.4+i*2.06,3.46+i*2.06,.04+1.4*j,1.44+1.4*j,.035,
          j===0?'#645f58':['#77746c','#847f76','#79766e'][(i+2*j)%3]);
      for(const x of [4.47,7.56,10.65,13.68])for(let j=0;j<3;j++)
        patch(x,x+.072,.24+j*1.3,1.54+j*1.3,.055,'#f2e4cc');
      patch(4.55,7.56,2.52,2.6,.058,'#d2ad6d');
      block(e,u(2.98),0,1.13,.7,1.61,.14,'#242128');
      text(e,'HAND',u(2.98),1.37,.6,.18,'#d6bb94',null,1.15);
      text(e,'DRIP',u(2.98),1.14,.58,.18,'#d6bb94',null,1.15);
      for(const x of [6.13,7.04]){
        e.c.box(...e.at(u(x),.42,.51),.45,.044,.46,'#c2beb3');
        for(const dx of [-.19,.19])for(const d of [.31,.7])
          e.c.box(...e.at(u(x)+dx,0,d),.034,d<.4?.89:.42,.034,'#cdc9bb');
        e.c.box(...e.at(u(x),.7,.31),.42,.2,.04,'#d2cabd');
      }
    }
  });
  // <auto-table>
  // 대학로151번길 13, 0SodoJl2YOZWuGIZ5YiSqA (2026-11-11).
  area['osm:addr-3020012200104220005010918'] = commercial({
    floors:3, ground:4.12, story:3.1, parapet:.8, wall:'#dfb99f', fin:'paint', glass:'#739ca1',
    floor:'punched', party:['N','S'], streets:{E:{
      stores:[[.23,.48,{name:false,interiorName:'포차',fh:1.07,frame:'#382e29',awning:'#ae7451',awningDepth:.5,door:false}],
        [.48,.8,{name:false,interiorName:'포차',fh:1.07,frame:'#382e29',awning:'#e15641',awningDepth:.54,door:'r',
          posters:[null,'#ded9ce',null,'#96847a']}]],tenants:false,
      floorBy:{2:{bays:2,ratio:.33,sill:.39,win:1.65},3:{bays:1,ratio:.26,sill:.84,win:1.44,centre:.16}}
    }},extra({E:{E:e}}){
      band(e,.23,.80,2.94,1.15,'','#362820',null,.34,.31);
      band(e,.237,.793,3.02,.99,'','#f8f4eb',null,.37,.04);
      text(e,'크라운',V(e,.453),3.52,1.94,.76,'#bc392e',null,.4);
      text(e,'호프',V(e,.55),3.52,1.17,.76,'#355295',null,.4);
      text(e,'ORIGINAL',V(e,.306),3.48,1.19,.21,'#362820',null,.4);
      text(e,'생맥주 전문점',V(e,.69),3.48,1.52,.24,'#362820',null,.4);
      for(const h of [3.12,3.87])block(e,V(e,.515),h,.387,e.len*.55,.018,.012,'#856953');
      for(let i=0;i<6;i++)block(e,V(e,.25+.102*i),4.1,.48,.16,.065,.36,'#403c35','metal');
    }
  });
  // 농대로 3, GqB6p0KOlFt1bYDmkYiHvw. The service shop starts at the
  // projected 3.34 m pier on the source footprint. The right-hand bays continue out of the frame.
  area['osm:83ecfb6b-bd25-44fd-997b-965b57a46362']=commercial({
    floors:3,ground:5.41,story:3.29,parapet:.51,wall:'#d0caca',fin:'stone',
    glass:'#706769',upper:{pier:.52,pane:1.66,sill:.18,win:2.27,sash:'single'},
    streets:{S:{stores:[
      [.014,.247,{name:false,interiorName:'Space Gravity',frame:'#969293',fh:2.71,clearDoor:true}],
      [.273,.988,{name:false,interiorName:'킹콩오토바이',fh:2.71,clearDoor:true,door:'r'}]
    ],tenants:false}},
    extra({E:{S:e},G}){
      // Rebuild the raised sign and stock bins with geometry, not photographs.
      const plate=(a,b,y,h,col,d)=>e.quad(V(e,b),V(e,a),y,y+h,d,col,'paint');
      block(e,V(e,.1365),2.56,.32,e.len*.273,G-2.56,.36,'#ede7e1','stone');
      block(e,V(e,.037),G,.21,.82,3.26,.25,'#cfcac5','stone');
      block(e,V(e,.262),0,.2,.43,8.42,.26,'#d8d5d0','stone');
      block(e,V(e,.137),3.41,.46,2.94,.86,.16,'#60616b');
      text(e,'Space Gravity',V(e,.137),3.84,2.18,.36,'#ccc8bd',null,.48);
      // A shallow sign cassette. Keep the outer face clear of the
      // lettering and graphic and return its lower edge to the window.
      plate(.273,.997,2.56,2.82,'#7187ea',.35);
      const soffit=(f,d)=>e.at(V(e,f),2.56,d);
      e.c.face([soffit(.273,.04),soffit(.997,.04),soffit(.997,.35),soffit(.273,.35)],'#464966','metal');
      for(const f of [.273,.997]){
        e.c.face([soffit(f,.04),soffit(f,.35),e.at(V(e,f),5.38,.35),e.at(V(e,f),5.38,.04)],'#555979','metal');
      }
      plate(.273,.997,2.565,.055,'#acaeba',.367);
      plate(.468,.471,2.62,2.75,'#626783',.368);
      for(const y of [2.54,5.37])plate(.273,.997,y,.036,'#4d5062',.364);
      // The stair door has a solid bottom rail and a second glazed leaf.
      e.quad(V(e,.247),V(e,.025),.05,2.52,.059,'#7b7879','glass');
      e.quad(V(e,.247),V(e,.025),2.19,2.32,.074,'#bab2a9','metal');
      for(const x of [.026,.084,.21,.247])block(e,V(e,x),0,.097,.055,2.56,.07,'#918883','metal');
      text(e,'싸띠요가',V(e,.159),1.48,1.22,.22,'#ddd6cd',null,.104);
      plate(.273,.47,2.56,2.82,'#c5c2ce',.36);
      text(e,'킹콩',V(e,.553),4.17,2.26,1.32,'#e8cd37',null,.379);
      text(e,'오토바이',V(e,.768),4.17,3.74,1.32,'#eff2fb',null,.379);
      // Grouped marks stand in for the contact line without exposing digits.
      for(const a of [.604,.683,.774,.862]){
        for(let j=0;j<4;j++)plate(a+.015*j,a+.015*j+.009,3.08,.28,'#d1daef',.374);
      }
      const point=(t,r)=>e.at(V(e,.371)+Math.cos(t)*r,4.1+Math.sin(t)*r,.385);
      for(let i=0;i<24;i++){
        const a=i*Math.PI/12,b=(i+1)*Math.PI/12;
        e.c.face([point(a,.72),point(a,.86),point(b,.86),point(b,.72)],'#343442','paint');
        if(!(i%2))e.c.face([point(a,.86),point(a,.99),point(b,.99),point(b,.86)],'#343442','paint');
      }
      plate(.34,.402,4.04,.17,'#eeb555',.39);
      // Small service cable between the two fascias.
      for(let i=0;i<12;i++){
        const wire=(j,h)=>e.at(V(e,.19+j*.033),G+.04+.41*(1-j/12)**2+h,.379);
        e.c.face([wire(i,0),wire(i+1,0),wire(i+1,.023),wire(i,.023)],'#413e41','metal');
      }
      // Three small extractor fans under the left end of the fascia.
      for(const u of [.301,.333,.365]){
        block(e,V(e,u),2.08,.19,.44,.44,.15,'#b2a999','metal');
        const rim=i=>e.at(V(e,u)+.18*Math.cos(i*Math.PI/5),2.3+.18*Math.sin(i*Math.PI/5),.197);
        for(let i=0;i<10;i++)e.c.face([e.at(V(e,u),2.3,.2),rim(i),rim(i+1)],i%2?'#8a8580':'#3f3d3c','metal');
        block(e,V(e,u),2.258,.223,.084,.084,.032,'#696467','metal');
        for(const y of [2.21,2.3,2.39])
          e.quad(V(e,u)-.17,V(e,u)+.17,y,y+.012,.23,'#aca99f','metal');
      }
      // Stock is visible through the shop glazing. Box depths, folded
      // flaps and the shelving behind it are inferred, not inventory data.
      for(const u of [.344,.503,.663])
        block(e,V(e,u),.075,.122,.046,2.01,.15,'#434345','metal');
      for(const [row,y] of [.23,.87,1.51].entries()){
        block(e,V(e,.5035),y-.06,.129,.319*e.len,.055,.21,'#414044','metal');
        plate(.344,.663,y-.024,.014,'#a29b8c',.133);
        for(let j=0;j<5;j++){
          // Mix the column before the suffix: adjacent FNV inputs differing
          // only in the last digit gave almost identical silhouettes.
          const u=.347+j*.063,seed=hash(j+'-carton-'+row+'-height');
          const front=.071+seed*.035,top=y+.37+.171*seed;
          block(e,V(e,u+.0305),y,front,.059*e.len,top-y,.15,
            ['#bf8841','#dba456','#d09a52'][(j+row)%3]);
          plate(u+.028,u+.033,y,top-y,'#b3844f',front+.004);
          plate(u+.002,u+.059,top-.03,.022,'#ab783d',front+.005);
          // Wrap the seam over the lid and add an inset grip to
          // some cartons. Exact packing details are inferred.
          const lid=(f,d)=>e.at(V(e,f),top+.003,d);
          e.c.face([lid(u+.028,front),lid(u+.033,front),lid(u+.033,front-.146),lid(u+.028,front-.146)],'#d8ad6e','paint');
          plate(u+.002,u+.0036,y+.008,top-y-.04,'#ebbd7a',front+.003);
          if((j+row)%3===1){
            plate(u+.042,u+.054,y+.145,.077,'#815634',front+.005);
            plate(u+.044,u+.052,y+.157,.054,'#b88953',front+.008);
          }
          if(j%2===0 || seed>.7){
            plate(u+.004,u+.018,y+.09,.094,'#e1d3b1',front+.006);
            for(const dy of [.102,.134])plate(u+.006,u+.015,y+dy,.012,'#887765',front+.009);
          }
        }
      }
      // A restrained reflection across the frosted stair door. The
      // transom, lettering and the pull all project in front of this pane.
      e.c.shopGlass?.([e.at(V(e,.247),.14,.068),e.at(V(e,.025),.14,.068),
        e.at(V(e,.025),2.18,.068),e.at(V(e,.247),2.18,.068)]);
      // Align the stair door pull with the middle leaf, below the text.
      for(const h of [.76,1.27])block(e,V(e,.202),h,.17,.036,.038,.105,'#766d61','metal');
      block(e,V(e,.202),.72,.19,.042,.64,.041,'#c6bca9','metal');
      block(e,V(e,.136),.04,.111,.222*e.len,.095,.1,'#877d76','metal');
      // The dark stairwell separates the upper ribbon from the stone pier.
      e.quad(V(e,.263),0,G,G+3.26,.05,'#bcb7b6','stone');
      plate(.125,.202,G,3.16,'#776e6b',.08);
      for(const u of [.121,.199])plate(u,u+.007,G,3.17,'#554d49',.091);
      text(e,'싸띠요가',V(e,.773),G+2.81,2.65,.44,'#efe3e1','#453e43',.19);
      // Narrow upright channels tie the three observed shelf levels
      // together. Slots and shelf brackets are inferred.
      for(const f of [.738,.816,.894,.966]){
        const u=V(e,f);
        block(e,u,.07,.113,.041,2.43,.14,'#484746','metal');
        for(const y of [.75,1.5,2.18]){
          e.quad(u-.018,u+.018,y-.084,y+.07,.118,'#a19c90','metal');
          e.quad(u-.01,u+.01,y-.054,y-.028,.123,'#363638','paint');
        }
      }
      for(const y of [.75,1.5,2.18]) {
        plate(.738,.966,y,.07,'#494843',.087);
        // Match the right stock bay to the visible shelving. Carton
        // heights, folded lips and packing tape are estimates.
        const deck=(u,d)=>e.at(V(e,u),y+.07,d);
        e.c.face([deck(.738,.087),deck(.966,.087),deck(.966,-.06),deck(.738,-.06)],'#686259','metal');
        for(const [j,a] of [.741,.819,.897].entries()){
          const h=.26+.095*hash('rack-'+j+'-'+y),top=y+.07+h;
          const front=.055+.019*hash('depth-'+y+'-'+j);
          const corner=(f,d)=>e.at(V(e,f),top,d);
          const tint=['#be8747','#ce9b5a','#d7a155'][(j+Math.round(4*y))%3];
          plate(a,a+.072,y+.07,h,tint,front);
          e.c.face([corner(a,front),corner(a+.072,front),corner(a+.072,-.06),corner(a,-.06)],'#ddba7e','paint');
          for(const f of [a,a+.072])
            e.c.face([deck(f,-.06),deck(f,front),corner(f,front),corner(f,-.06)],'#92673b','paint');
          plate(a+.031,a+.037,y+.072,h-.002,'#ad7b49',front+.004);
          plate(a+.005,a+.021,top-.123,.082,'#e1d4b7',front+.004);
        }
      }
      e.quad(V(e,.727),V(e,.672),0,2.55,.12,'#c9c5bd','stone');
      e.quad(V(e,.99),V(e,.263),G,G+2.31,.058,'#aca5a3','paint');
      e.c.shopGlass?.([e.at(V(e,.99),G,.062),e.at(V(e,.263),G,.062),
        e.at(V(e,.263),G+2.31,.062),e.at(V(e,.99),G+2.31,.062)]);
      for(const h of [G+.04,G+2.25])plate(.263,.99,h,.055,'#655e5e',.082);
      for(const y of [G+.91,G+2.14])plate(.125,.202,y,.063,'#8b8481',.09);
      for(const u of [.263,.372,.428,.493,.721,.874]){
        block(e,V(e,u),G+.06,.085,.069,2.27,.075,'#655958','metal');
        plate(u+.002,u+.005,G+.06,2.27,'#b1a49d',.088);
      }
    }
  });
  // 농대로 19, SjvdRIDqP0JqraLvuBjBpQ. Blank brick return with two
  // recessed windows and a barred gate. Rear and party walls are inferred.
  area['osm:4f2fc6d9-faa7-49ba-8845-474bbe8204ed']=commercial({
    floors:3,ground:3.44,story:3.39,parapet:.68,wall:'#a7887c',fin:'limeJointBrick',
    belt:'#a7887c',backCol:'#ae887c',rooftop:{tank:false},
    streets:{N:{floorBy:{2:'wall',3:'wall'}}},
    extra({E:{N:e}}){
      for(const [y,h] of [[3.89,2.06],[8.18,1.87]]){
        const u=e.len-7.53;
        e.quad(u-1.06,u+1.06,y-.07,y+h+.08,.03,'#443e3a','metal');
        // Two sliding lights, with a partly open left sash upstairs.
        e.quad(u-.96,u-.04,y,y+h,.061,'#9f9993','paint');
        e.quad(u+.04,u+.96,y,y+h,.061,y>7?'#362f2e':'#665e5b','paint');
        for(const x of [-.42,.46])e.quad(u+x,u+x+.025,y,y+h,.065,'#817872','metal');
        // Inferred aluminium returns and weather strips around the two
        // observed openings. Keep the glass behind the raised outer track.
        for(const side of [-1,1]){
          const x=u+side*.996;
          e.c.face([e.at(x,y,.06),e.at(x,y,.157),e.at(x,y+h,.157),e.at(x,y+h,.06)],'#766963','metal');
          e.quad(x-.031,x+.031,y-.02,y+h+.04,.157,'#ada39b','metal');
        }
        e.quad(u-.032,u+.032,y,y+h,.113,'#948d85','metal');
        e.quad(u-1.03,u+1.03,y+h-.055,y+h+.043,.16,'#a39991','metal');
        e.quad(u-.96,u+.96,y+h-.145,y+h-.055,.082,'#514a46','paint');
        e.quad(u-1.06,u+1.06,y-.04,y+.038,.163,'#c3b7aa','metal');
        e.c.shopGlass?.([e.at(u-.96,y,.07),e.at(u+.96,y,.07),e.at(u+.96,y+h,.07),e.at(u-.96,y+h,.07)]);
        block(e,u,y-.11,.14,2.16,.09,.16,'#8e7974','stone');
      }
      // Inferred brick rowlocks above the two mapped openings.
      // The sloped metal cap runs out beyond both ends of the sill.
      for(const [y,h] of [[3.89,2.06],[8.18,1.87]]){
        const u=e.len-7.53,lintel=y+h+.083;
        e.quad(u-1.125,u+1.125,lintel,lintel+.192,.014,'#92776b','stone');
        for(let i=0;i<25;i++){
          const start=u-1.125+i*.09;
          e.quad(start+.004,start+.086,lintel+.006,lintel+.185,.024,
            ['#895f50','#7d594f','#83594c','#906354'][(i*7+Math.floor(i/4))%4],'paint');
        }
        const cap=(side,d)=>e.at(u+1.12*side,y-.032-(d-.14)*.23,d);
        e.c.face([cap(-1,.14),cap(1,.14),cap(1,.25),cap(-1,.25)],'#aaa19b','metal');
        e.quad(u-1.12,u+1.12,y-.098,y-.0573,.25,'#70645d','metal');
        e.quad(u-1.04,u+1.04,y-.17,y-.108,.014,'#6c5148','paint');
      }
      const gate=e.len-2.46;
      e.quad(gate-1.09,gate+1.09,0,3.03,.04,'#292528','paint');
      for(let j=-6;j<=6;j++)e.quad(gate+j*.16-.015,gate+j*.16+.015,0,3,.11,'#97918b','metal');
      for(const y of [.29,2.4,2.96])e.quad(gate-1.1,gate+1.1,y,y+.054,.12,'#9f9389','metal');
      // Recessed gate frame with hinge knuckles and a lintel.
      // Inferred depth behind the bars and a shadow line under the lintel.
      for(let j=-6;j<=6;j++){
        const x=gate+j*.16;
        for(const dx of [-.015,.015]){
          const at=(h,d)=>e.at(x+dx,h,d);
          e.c.face([at(.008,.068),at(.008,.11),at(2.99,.11),at(2.99,.068)],'#534e4b','metal');
        }
      }
      e.quad(gate-1.04,gate+1.04,2.93,2.965,.127,'#645d55','metal');
      block(e,gate,3.015,.177,2.29,.088,.19,'#70625b','metal');
      for(const side of [-1,1]){
        const x=gate+side*1.064;
        block(e,x,.04,.168,.076,2.975,.17,'#665957','metal');
        for(const h of [.46,2.34])
          block(e,x-side*.05,h,.187,.059,.137,.085,'#a79c8f','metal');
      }
      for(const u of [5.64,9.59]){
        block(e,e.len-u,1.18,.075,.89,.31,.06,'#c74c36');
        text(e,'주차금지',e.len-u,1.36,.76,.14,'#ffd985',null,.09);
        e.quad(e.len-u-.44,e.len-u+.44,1.18,1.26,.081,'#e7e4df','paint');
      }
      block(e,e.len-12.38,0,.12,.086,1.24,.12,'#865048','metal');
      block(e,e.len-12.99,1.2,.12,1.31,.087,.12,'#865048','metal');
      // Estimated collars, shutoff and gate hardware on the visible wall.
      const pipe=e.len-12.38;
      for(const y of [.32,.98])block(e,pipe,y,.148,.15,.052,.15,'#665754','metal');
      block(e,pipe,.62,.161,.134,.16,.125,'#926c4b','metal');
      block(e,pipe,.69,.19,.32,.045,.046,'#ab4036','metal');
      for(const u of [gate-.98,gate+.98])block(e,u,.03,.135,.065,2.97,.113,'#746d68','metal');
      block(e,gate-.79,1.07,.143,.31,.19,.055,'#605855','metal');
      block(e,gate-.76,1.16,.193,.23,.036,.055,'#c4b8a8','metal');
      // Low growth obscures the foot of the wall in the survey. Preserve
      // the signs and gate opening. Individual leaf clusters are inferred.
      for(let i=0;i<30;i++){
        // Mix the index before the suffix, so consecutive stems do not
        // collapse to the same height. Seat each clump on local paving.
        const rnd=k=>hash(i+'-growth-'+k+'-wall');
        const u=e.len-6.21-i*.165+.06*(rnd(0)-.5),d=.19+.14*rnd(1);
        const [x,,z]=e.at(u,0,d),y=e.c.walkAt(x,z)-.035;
        const h=.26+.45*rnd(2)+.14*Math.sin(i*.67);
        const base=e.at(u,y,d),tip=e.at(u+.32*(rnd(3)-.5),y+h,d+.04);
        const ridge=e.at(u,y+h*.52,d+.11);
        for(const side of [-1,1]){
          const outer=e.at(u+(.13+.14*rnd(4+side))*side,y+h*.58,d-.05);
          e.c.face([base,ridge,outer],i%2?'#414b30':'#485034','paint');
          e.c.face([outer,ridge,tip],['#788354','#666f46','#687940'][i%3],'paint');
          const leaf=e.at(u+side*(.08+.13*rnd(7+side)),y+h*(.68+.34*rnd(9+side)),d+.18);
          e.c.face([base,outer,leaf],side<0?'#647641':'#809058','paint');
          e.c.face([leaf,ridge,base],'#515e35','paint');
        }
      }
    }
  });
  // 농대로 10, evmo_DedquCDkLFsyRFYxw. Both sign rows, entry and
  // stair glazing are visible. Rear, depth and occluded bays are estimates.
  area['osm:1531059559']={
    // Centre of the left door bay within the surveyed .605–1 shop.
    // Anchor to the street grade here, not the lower rear perimeter.
    anchor:[-678.033125,946.356],
    custom:true,style:'stone',floors:4,height:13.97,wall:'#b6b1ac',glass:'#47656a',
    detail(c){
      const edges=kit.edges(c),e=edges.find(edge=>compass(c,edge)==='W');
      const G=4.13,wall='#c8c6c4',stone='#a59d97',panel='#456665';
      const P=(f,y,d)=>e.at(V(e,f),y,d);
      // First storey uses the full footprint. Pull the tower off the ramp.
      for(const edge of edges)if(edge!==e)edge.quad(0,edge.len,0,G,0,wall,'stone');
      kit.roof(c,G,'#85827e');
      const rear=edges.find(edge=>compass(c,edge)==='E');
      const corners=[P(.46,G,0),P(1,G,0),rear.at(rear.len,G),rear.at(rear.len*.46,G)];
      const top={...c,polygon:corners.map(([x,,z])=>[x,z])};
      for(const side of kit.edges(top)){
        if(side.index===0)continue;
        side.quad(0,side.len,G,13.97,0,wall,'stone');
      }
      kit.roof(top,13.97,'#81796e');
      // Leave the glazing open through the wall. Stair lights run
      // continuously past the floor slabs, unlike the classroom windows.
      const tower=V(e,.46), stair=V(e,.61), jamb=V(e,.98);
      e.quad(0,jamb,G,13.97,0,wall,'stone');
      e.quad(stair,tower,G+9.28,13.97,0,wall,'stone');
      const w=(stair-jamb)/4;
      let sill=G;
      for(const y of [4.45,7.89,11.21]){
        e.quad(jamb,stair,sill,y,0,wall,'stone');
        for(let j=0;j<4;j++)glassAt(e,jamb+w*(j+.5),y,w,1.57,0,'#73939b','single',false);
        for(const h of [y-.12,y+1.57])band(e,.61,.993,h,.11,'',stone,null,.11,.15);
        sill=y+1.57;
      }
      e.quad(jamb,stair,sill,13.97,0,wall,'stone');
      for(let i=0;i<4;i++)glassAt(e,(stair+tower)/2,G+2.32*i,tower-stair,2.32,0,'#66868c','triple',false);
      for(const f of [.465,.61,.994])block(e,V(e,f),G,.17,.12,9.84,.22,stone,'stone');
      // Recess the garage lining instead of painting a door on the front.
      const L=V(e,.474),R=V(e,.135);
      e.quad(R,e.len,0,G,0,wall,'stone');
      e.quad(L,R,0,3.04,-4.3,'#4b4945','paint');
      for(const u of [L,R])c.face([e.at(u,0,0),e.at(u,0,-4.3),e.at(u,3.04,-4.3),e.at(u,3.04,0)],'#827974','stone');
      c.face([P(.135,3.04,0),P(.474,3.04,0),P(.474,3.04,-4.3),P(.135,3.04,-4.3)],'#63605d','stone');
      // Inferred raised shutter behind the overhead runners. Keep over
      // 2.5 m clear, with the folded lower rail above the parked vehicle.
      const lintelL=L+.085,lintelR=R-.085;
      for(let j=0;j<6;j++){
        const y=2.56+j*.08;
        // Inferred rolled edges of the raised slats, held within
        // the existing lintel depth and above the same clearance.
        const fold=(lo,d,hi,back,col)=>c.face([e.at(lintelL,lo,d),e.at(lintelR,lo,d),
          e.at(lintelR,hi,back),e.at(lintelL,hi,back)],col,'metal');
        fold(y,-.14,y+.014,-.123,'#5c5954');
        fold(y+.014,-.123,y+.066,-.123,'#97948c');
        fold(y+.066,-.123,y+.08,-.14,'#bcb8ac');
      }
      block(e,(L+R)/2,2.51,-.106,lintelR-lintelL,.05,.087,'#48494a','metal');
      // Recessed flight next to the garage. Trim and handrail dimensions
      // are inferred. Leave the sidewalk and garage opening clear.
      // Estimated jamb protectors and runners, inset within the opening.
      for(const [edge,sign] of [[L,1],[R,-1]]){
        const u=edge+sign*.047;
        e.quad(u-.045,u+.045,.1,2.98,.007,'#605b57','metal');
        e.quad(u-.045,u+.045,.15,1.03,.015,'#383635','paint');
        for(const y of [.32,.74])e.quad(u-.045,u+.045,y,y+.092,.019,'#cbab62','paint');
        const rail=(d,y)=>e.at(u,y,d);
        c.face([rail(0,2.84),rail(-4.29,2.84),rail(-4.29,2.97),rail(0,2.97)],'#484442','metal');
        c.face([rail(0,2.84),rail(-4.29,2.84),e.at(edge,2.84,-4.29),e.at(edge,2.84,0)],'#66635d','metal');
      }
      e.quad(L,R,2.94,3.04,.01,'#797773','metal');
      const flight=V(e,.54);
      // Inferred linings close the daylight gaps between the narrow flight
      // and the garage. Follow each nosing up to the existing landing.
      for(const side of [-1,1]){
        const u=flight+side*.5, edge=side<0?V(e,.605):L;
        const at=(y,d)=>e.at(u,y,d);
        c.face([at(0,0),at(G,0),at(G,-2.3),at(0,-2.3)],side<0?'#756d65':'#645e5a','stone');
        e.quad(Math.min(edge,u),Math.max(edge,u),0,3.07,-.012,'#948c83','stone');
        const skirt=(depth,y)=>e.at(u-side*.003,y,depth);
        c.face([skirt(0,.18),skirt(0,.31),skirt(-2.25,1.93),skirt(-2.25,1.8)],'#504a46','stone');
      }
      for(let j=0;j<9;j++){
        const h=(j+1)*.18,d=-j*.25;
        // The next riser closes the rear of each tread. Omit the buried
        // underside and light the tread separately from the vertical face.
        const step=(side,depth,lift=0)=>e.at(flight+side*.495,h+lift,depth);
        e.quad(flight-.495,flight+.495,h-.18,h,d,'#524d49','stone');
        c.face([step(-1,d),step(1,d),step(1,d-.25),step(-1,d-.25)],'#8f8981','stone');
        for(const side of [-1,1]){
          const x=flight+side*.495;
          c.face([step(side,d),step(side,d-.25),e.at(x,h-.18,d-.25),e.at(x,h-.18,d)],'#66625d','stone');
        }
        e.quad(flight-.495,flight+.495,h-.024,h,d+.003,'#a59c8d','metal');
        // Estimated anti-slip strip behind the metal nosing.
        c.face([step(-1,d-.027,.003),step(1,d-.027,.003),
          step(1,d-.084,.003),step(-1,d-.084,.003)],'#454440','paint');
        // Inset the uphill edge of each post into the inclined rail.
        if(j%4===0)block(e,flight+.45,h,d-.0785,.043,.858,.043,'#827d76','metal');
      }
      const rail=(j,du,dy)=>e.at(flight+.45+du,1.02+j*.18+dy,-j*.25-.1);
      for(const du of [-.026,.026])c.face([rail(0,du,0),rail(8,du,0),rail(8,du,.06),rail(0,du,.06)],'#978e81','metal');
      c.face([rail(0,-.026,.06),rail(8,-.026,.06),rail(8,.026,.06),rail(0,.026,.06)],'#c5c1b5','metal');
      c.face([rail(0,.026,0),rail(8,.026,0),rail(8,-.026,0),rail(0,-.026,0)],'#4b4743','metal');
      for(const j of [0,8])
        c.face([rail(j,-.026,0),rail(j,.026,0),rail(j,.026,.06),rail(j,-.026,.06)],'#706861','metal');
      // Estimated wall return for the stair rail. Keep it wholly within
      // the 5 cm gap from the side lining and below the underside of the cap.
      for(const j of [0,4,8]){
        const at=(u,h,d)=>e.at(flight+u,1.02+j*.18+h,-j*.25-.1+d);
        c.face([at(.499,-.076,-.055),at(.499,-.076,.055),
          at(.499,.05,.055),at(.499,.05,-.055)],'#494744','metal');
        for(const t of [-.023,.023])
          c.face([at(.469,-.031,t),at(.5,-.031,t),at(.5,.01,t),at(.469,.01,t)],'#847e74','metal');
      }
      e.quad(V(e,.605),L,0,G,-2.3,'#343333','paint');
      // Finish the last 5 cm behind the ninth tread. The landing wall,
      // dado and recessed fixture are inferred within the measured flight.
      const landing=(u,d)=>e.at(flight+u,1.62,d);
      c.face([landing(-.495,-2.25),landing(.495,-2.25),
        landing(.495,-2.3),landing(-.495,-2.3)],'#887f74','stone');
      e.quad(flight-.5,flight+.5,1.62,2.34,-2.29,'#74695f','stone');
      e.quad(flight-.5,flight+.5,2.34,G,-2.29,'#aba18f','paint');
      block(e,flight,2.33,-2.26,1,.04,.032,'#5d554e','metal');
      block(e,flight,2.8,-2.22,.43,.115,.075,'#6b6356','metal');
      e.quad(flight-.185,flight+.185,2.82,2.893,-2.217,'#f5e4be','diffuser');
      // Estimated fold on the light over the stair landing. Keep the
      // painted visor clear of the luminous face and below the lintel.
      c.face([e.at(flight-.222,2.915,-2.22),e.at(flight+.222,2.915,-2.22),
        e.at(flight+.222,2.897,-2.16),e.at(flight-.222,2.897,-2.16)],'#998d79','metal');
      e.quad(flight-.222,flight+.222,2.893,2.901,-2.16,'#514b41','metal');
      storefront(e,0,V(e,.605),G,{name:'삼천리자전거',paper:'#e8e4eb',ink:'#33323a',fh:1.07,ts:.54,door:'l',
        room:{kind:'bicycle',back:'#bcb9b1',floor:'#88857e',ceil:'#c6c4bf',side:'#a39d94'}});
      for(const f of [.13,.475,.605,.81,.989])block(e,V(e,f),0,.16,.22,G,.22,stone,'stone');
      band(e,.132,.602,3.07,1.03,'플라워디자인학원',panel,'#f3f3ea',.31,.34,.67,'#253837');
      band(e,.613,.995,6.35,1.12,'플라워디자인학원','#385758','#f2f1ec',.27,.29,.68,'#223638');
      const peak=P(.37,6.49,.24);
      c.face([P(.61,G,.24),P(.13,G,.24),peak],'#72989c','glass');
      // Trim the reflective sheet to the inside of the rake seals.
      // A rectangular overlay here would spill onto the sky above the roof.
      c.shopGlass?.([P(.61,G,.249),P(.13,G,.249),P(.37,6.49,.249)]);
      // Follow both rakes of the observed gable. The frame section
      // and gasket are estimates. Trim the transom to the inside slopes.
      const rise=6.49-G;
      for(const f of [.13,.61]){
        const inner=P(f,G,.26),tip=P(.37,6.49,.26);
        c.face([inner,P(f,G+.23,.26),P(.37,6.72,.26),tip],stone,'stone');
        c.face([inner,tip,peak,P(f,G,.24)],'#6d6660','stone');
        c.face([P(f,G,.295),P(.37,6.49,.295),P(.37,6.433,.295),P(f,G-.057,.295)],'#454849','metal');
      }
      for(let i=-2;i<=2;i++){
        const u=V(e,.37+i*.07),top=G+rise*(1-Math.abs(i)*.07/.24);
        // Inferred extrusion back to the glass. Stop the two returns
        // below the rake seal even on the downhill side of the post.
        for(const dx of [-.028,.028]){
          const side=(y,d)=>e.at(u+dx,y,d);
          c.face([side(G,.24),side(G,.28),side(top-.044,.28),side(top-.044,.24)],
            dx<0?'#363b3c':'#737978','metal');
        }
        e.quad(u-.028,u+.028,G,top,.28,'#454748','metal');
        e.quad(u-.028,u-.011,G,top-.018,.283,'#929897','metal');
      }
      const half=.24*(6.49-4.935)/rise;
      band(e,.37-half,.37+half,4.86,.075,'','#45494b',null,.3,.06);
      // Two short segments of each rake meet the transom rather than
      // crossing it. The pale aluminium bead follows the existing glass
      // triangle, with a dark inner return against the pane.
      for(const side of [-1,1]){
        const bead=(y,inset,d)=>P(.37+side*(.24*(6.49-y)/rise-inset/e.len),y,d);
        for(const [lo,hi] of [[G+.057,4.86],[4.935,6.35]]){
          const edge=(u,d,v,z,col)=>c.face([bead(lo,u,d),bead(hi,u,d),
            bead(hi,v,z),bead(lo,v,z)],col,'metal');
          edge(.073,.297,.113,.297,'#a9aaa4');
          edge(.113,.297,.113,.241,'#424949');
        }
      }
      e.quad(V(e,.37+half),V(e,.37-half),4.914,4.935,.303,'#a6aba5','metal');
      e.quad(V(e,.61),V(e,.13),G,G+.057,.306,'#666768','metal');
      // Estimated sloping cap over both gable edges. Close the top
      // back to the glass plane without moving the surveyed peak.
      for(const f of [.13,.61]){
        const cap=(u,y,d)=>P(u,y+.23,d);
        // Return the raised front edge across the full coping. Close the
        // triangular end seen on approach without extending the roofline.
        c.face([cap(f,G+.05,.265),cap(.37,6.54,.265),
          cap(.37,6.49,.025),cap(f,G,.025)],'#aaa498','metal');
        c.face([cap(f,G,.025),cap(f,G,.26),cap(f,G+.05,.265)],'#696459','metal');
        c.face([cap(f,G,.26),cap(.37,6.49,.26),cap(.37,6.49,.025),cap(f,G,.025)],'#847e74','metal');
        c.face([cap(f,G,.265),cap(.37,6.49,.265),cap(.37,6.54,.265),cap(f,G+.05,.265)],'#ccc7bd','metal');
      }
      // The sill trim projects beyond the gable glazing. Close the top
      // and add a compressed gasket where the raised sill meets the sash.
      c.face([P(.61,G+.057,.306),P(.13,G+.057,.306),
        P(.13,G+.057,.24),P(.61,G+.057,.24)],'#b0afa5','metal');
      e.quad(V(e,.595),V(e,.145),G+.057,G+.078,.25,'#363837','metal');
      // Project the shop sign over the glass with a narrow shadow line.
      e.quad(V(e,.602),V(e,.132),3.02,3.07,.332,'#393b39','metal');
      // Fold the estimated lower trim back to the housing.
      c.face([P(.602,3.02,.332),P(.132,3.02,.332),
        P(.132,3.07,.255),P(.602,3.07,.255)],'#666963','metal');
      for(const f of [.132,.602]){
        const x=V(e,f);
        e.quad(x-.018,x+.018,3.07,4.1,.345,'#77776e','metal');
      }
      band(e,.82,.986,.34,.81,'자 전 거','#dce2e4','#33333c',.07,.1);
      // Recess the underside of the observed green sign. Estimated
      // folded trim covers the open ends and returns behind the lip.
      const lipL=V(e,.602),lipR=V(e,.132);
      for(const u of [lipL,lipR]){
        c.face([e.at(u,3.02,.332),e.at(u,3.07,.255),
          e.at(u,3.07,.332)],'#474944','metal');
      }
      c.face([e.at(lipL,3.02,.332),e.at(lipR,3.02,.332),
        e.at(lipR,3.02,.255),e.at(lipL,3.02,.255)],'#323733','metal');
      // The 2026-11-11 elevation has a cool grey-green run over the
      // garage. Use that shade on the exposed lower fold, keeping the
      // hand-read academy lettering on its darker panel. Depth inferred.
      const lowerFold=c.elevation?.fasciaScan?.[1]?.find(([a,b])=>a<=43&&b>=59);
      e.quad(lipL,lipR,3.068,3.096,.335,lowerFold?.[2]||'#668e86','metal');
      // Narrow flashings and mitred end caps on the second academy sign.
      const signL=V(e,.995),signR=V(e,.613);
      for(const [y,tone] of [[6.35,'#252e30'],[7.432,'#8e9b97']]){
        e.quad(signL,signR,y,y+.038,.287,tone,'metal');
        c.face([e.at(signL,y,.27),e.at(signR,y,.27),
          e.at(signR,y,.287),e.at(signL,y,.287)],'#414746','metal');
      }
      // Slope the estimated top cover back to the sign case.
      c.face([e.at(signL,7.47,.287),e.at(signR,7.47,.287),
        e.at(signR,7.49,.27),e.at(signL,7.49,.27)],'#aab0ac','metal');
      // End the two horizontal flashings at folded side channels.
      // The outer faces follow the existing 270 mm sign projection.
      for(const [x,dir] of [[signL,1],[signR,-1]]){
        const end=x+dir*.037;
        e.quad(Math.min(x,end),Math.max(x,end),6.388,7.432,.287,'#647675','metal');
        for(const u of [x,end])
          c.face([e.at(u,6.388,.27),e.at(u,6.388,.287),
            e.at(u,7.432,.287),e.at(u,7.432,.27)],'#333d3d','metal');
      }
      // Van parked in the garage. Hidden body length and setback inferred.
      const van=V(e,.305);
      // Return the floor into the recessed garage, with contact shade
      // under the van and an inset strip drain across the threshold.
      const floor=(a,b,d0,d1,y,col)=>c.face([e.at(a,y,d0),e.at(b,y,d0),
        e.at(b,y,d1),e.at(a,y,d1)],col,'stone');
      floor(L,R,-4.3,0,.012,'#96908b');
      floor(van-.96,van+.96,-3.8,-.8,.021,'#433f3d');
      kit.driveSill(e,L,R,.012,true);
      // Sloping hood, windscreen, roof and bumper share a tapered profile.
      const rows=[[.16,.81,-.83],[.29,.91,-.73],[.78,.94,-.72],[1.03,.92,-.93],
        [1.76,.78,-1.39],[1.88,.73,-1.55]];
      const front=(i,k)=>e.at(van+k*rows[i][1],rows[i][0],rows[i][2]);
      for(let i=0;i<5;i++){
        c.face([front(i,-1),front(i,1),front(i+1,1),front(i+1,-1)],
          ['#383637','#929398','#a1abba','#34445b','#8996aa'][i],i===3?'shelteredGlass':'metal');
        for(const k of [-1,1]){
          const back=j=>e.at(van+k*rows[j][1],rows[j][0],-3.81);
          c.face([front(i,k),front(i+1,k),back(i+1),back(i)],i===3?'#323c49':'#79818c',
            i===3?'shelteredGlass':'metal');
        }
      }
      c.face([front(5,-1),front(5,1),e.at(van+.73,1.88,-3.81),e.at(van-.73,1.88,-3.81)],'#a4aeb6','metal');
      for(const k of [-1,1]){
        // Estimated tyre profile. The contact patch sits on the
        // garage shadow plane. Hide the upper arc inside the body.
        const wheel=(j,side)=>{
          const t=j*Math.PI/6;
          return e.at(van+k*(.79+.125*side),.281-.26*Math.cos(t),-1.185+.26*Math.sin(t));
        };
        for(let j=-3;j<3;j++){
          c.face([wheel(j,-1),wheel(j,1),wheel(j+1,1),wheel(j+1,-1)],
            Math.abs(j+.5)<1?'#242223':'#323133','paint');
          for(const side of [-1,1])
            c.face([wheel(j,side),wheel(j+1,side),e.at(van+k*(.79+.125*side),.281,-1.185)],
              '#292728','paint');
        }
        block(e,van+k*.7,.65,-.69,.39,.13,.08,'#dbd3bc');
        block(e,van+k*1.01,1.21,-1.04,.24,.14,.17,'#57585b');
        const pillar=(j,f)=>front(j,k*f);
        c.face([pillar(3,.94),pillar(3,1),pillar(4,1),pillar(4,.94)].map(p=>[p[0]+.01*e.n[0],p[1],p[2]+.01*e.n[1]]),'#858998','metal');
      }
      for(const y of [.37,.47,.57,.67])e.quad(van-.45,van+.45,y,y+.06,-.71,'#323338','metal');
      e.quad(van-.21,van+.21,.3,.39,-.69,'#c1c0b7','metal');
      // Inferred gaskets, wipers and slim indicator lamps. Follow the
      // existing windshield rake, leaving the blank plate untouched.
      const windshield=(u,t)=>e.at(van+u,1.03+.73*t,-.917-.46*t);
      for(const k of [-1,1]){
        const u=k*.384;
        c.face([windshield(u-.331,.046),windshield(u+.325,.112),
          windshield(u+.325,.148),windshield(u-.331,.082)],'#272d34','metal');
        block(e,van+k*.85,.654,-.675,.085,.124,.022,'#c68948','paint');
        block(e,van+k*.706,.38,-.7,.31,.102,.064,'#524f4d','metal');
        block(e,van+k*.706,.41,-.689,.18,.05,.025,'#bebcad','metal');
      }
      c.face([windshield(-.83,0),windshield(.83,0),windshield(.83,.04),windshield(-.83,.04)],'#33363a','metal');
      block(e,van,.234,-.662,1.73,.084,.175,'#52545a','metal');
      // Estimated windshield sky band and black ceramic edge. Respect the
      // tapered A-pillars and leave both blades clear above the grille.
      const rake=(k,t)=>windshield(k*(.92-.14*t)*.937,t);
      for(const [t0,t1,col] of [[.68,.865,'#425267'],[.865,.953,'#364558'],[.953,1,'#252a35']])
        c.face([rake(-1,t0),rake(1,t0),rake(1,t1),rake(-1,t1)],col,'shelteredGlass');
      for(const k of [-1,1]){
        // Bring the mirror stalk back to the body. The existing mirrors
        // hung in space beyond the taper. Arm and lens depths are inferred.
        block(e,van+k*.922,1.198,-1.095,.187,.046,.057,'#3b3e43','metal');
        block(e,van+k*1.01,1.226,-1.024,.197,.096,.023,'#82919c','shelteredGlass');
        const lamp=van+k*.677;
        e.quad(lamp-.122,lamp+.122,.732,.759,-.684,'#fff3d1','paint');
        e.quad(lamp-.122,lamp+.122,.658,.679,-.684,'#87837c','metal');
        for(const dy of [.47,.57,.67]){
          const x=van+k*.45;
          e.quad(Math.min(x,van),Math.max(x,van),dy+.047,dy+.059,-.704,'#807e7b','metal');
        }
      }
      // Return the front lip under the bumper. Slatted lower intake and
      // a dark lip instead of a registration number on the vehicle.
      e.quad(van-.58,van+.58,.244,.306,-.657,'#292d31','metal');
      for(const u of [-.4,-.2,0,.2,.4])
        e.quad(van+u-.014,van+u+.014,.244,.306,-.651,'#666567','metal');
      // Bicycle displayed in the right-hand window. Frame geometry,
      // wheel size and depth of the display are estimates.
      const cx=V(e,.9),cy=1.83,axle=-.39;
      // The glass is at zero. Estimate an indoor steel rack with its
      // channel tangent to both tyres and posts down to the shop floor.
      const tyre=.334,seat=cy-tyre;
      block(e,cx,seat-.064,axle+.098,1.8,.064,.196,'#787774','metal');
      for(const m of [-.52,.52]){
        block(e,cx+m,.03,axle+.035,.06,seat-.094,.07,'#535455','metal');
        block(e,cx+m,.03,axle+.22,.075,.05,.44,'#505254','metal');
      }
      const tube=(u,y,v,h,r,col,offset=.007)=>{
        const length=Math.hypot(u-v,y-h),dx=(y-h)*r/length,dy=(v-u)*r/length;
        const d=axle+offset;
        c.face([e.at(cx+u-dx,cy+y-dy,d),e.at(cx+v-dx,cy+h-dy,d),
          e.at(cx+v+dx,cy+h+dy,d),e.at(cx+u+dx,cy+y+dy,d)],col,'metal');
      };
      for(const m of [-.52,.52])for(let j=0;j<16;j++){
        const a=j*Math.PI/8,b=a+Math.PI/8;
        const spoke=(r,t)=>[m+r*Math.cos(t),r*Math.sin(t)];
        // Share radial endpoints across segments so the tread meets both walls.
        const rim=(t,r,d)=>e.at(cx+m+r*Math.cos(t),cy+r*Math.sin(t),axle+d);
        for(const d of [0,-.042])
          c.face([rim(a,tyre,d),rim(b,tyre,d),rim(b,.286,d),rim(a,.286,d)],'#29292a','paint');
        c.face([rim(a,tyre,0),rim(b,tyre,0),rim(b,tyre,-.042),rim(a,tyre,-.042)],'#222326','paint');
        tube(...spoke(.287,a),...spoke(.287,b),.009,'#c8c8c2',.005);
        if(j%2===0)tube(m,0,...spoke(.287,a),.005,'#a3a6a6',-.002);
      }
      for(const [u,y,v,h] of [[-.52,0,-.32,.46],[-.32,.46,.26,.35],[.26,.35,.52,0],
        [.52,0,.02,0],[.02,0,-.32,.39],[.02,0,.3,.5],[.18,.5,.37,.5],[-.32,.46,-.21,.51]])
        tube(u,y,v,h,.022,'#e7dfcd');
      // Estimated drivetrain behind the crank. Join both tangent runs
      // to the rear hub and leave the front fork unobstructed.
      for(const sign of [-1,1])
        tube(.02,.095*sign,.52,.038*sign,.008,'#47403a',.010);
      for(const [u,r] of [[.02,.095],[.52,.038]]){
        const rim=t=>[u+r*Math.cos(t),r*Math.sin(t)];
        for(let j=0;j<12;j++)tube(...rim(j*Math.PI/6),...rim((j+1)*Math.PI/6),.012,'#45403c',.013);
      }
      for(const hub of [-.52,.52])tube(hub-.026,0,hub+.026,0,.026,'#928a7b',.018);
      tube(.02,0,.11,-.105,.014,'#bebdbc',.016);
      tube(.065,-.105,.158,-.105,.013,'#363739',.020);
      tube(.16,.51,.37,.51,.035,'#262428',.016);
      tube(-.32,.46,-.41,.51,.019,'#373737',.015);
      // Estimated brake housing bows forward from the grip to the
      // front fork. Stay behind the glazing and meet the fork at y=.23.
      const cable=t=>[-.41-.01*t-.37*t*(1-t),.51-.28*t];
      for(let i=0;i<6;i++)tube(...cable(i/6),...cable((i+1)/6),.006,'#39393b',.024);
      // A retaining lip and two diagonal braces carry the display tray.
      e.quad(cx-.9,cx+.9,seat-.058,seat-.038,axle+.101,'#aea79a','metal');
      for(const m of [-1,1])
        tube(m*.52,seat-cy-.32,m*.77,seat-cy-.064,.019,'#636261',.03);
      band(e,.825,.98,.97,.15,'자전거 전문점','#d2d4da','#813335',.113,.025);
      band(e,.966,.999,2.46,.23,'10','#30416d','#eeeef3',.18,.04);
      // Ground-ray estimate of the small deciduous tree to the left of the ramp.
      kit.streetTree(e,e.len-.61,3.22,5.35,1.46,.57);
      kit.treeWell(e,e.len-.61,3.22,.43);
      // Inferred folded returns on the vertical sign. The back of the
      // existing panel is .67 m from the masonry and has no rear face.
      const blade=V(e,.97);
      e.quad(blade-.315,blade+.315,3.8,7.01,.67,'#706c66','metal');
      for(const h of [4.02,6.78]){
        block(e,blade,h-.11,.19,.19,.22,.195,'#696862','metal');
        block(e,blade,h-.039,.672,.085,.078,.49,'#777773','metal');
      }
      for(const side of [-1,1]){
        const x=blade+side*.303;
        e.quad(x-.012,x+.012,3.8,7.01,.835,'#786f6a','metal');
      }
      // End folds on the projecting blade. Stop short of the
      // lettering and bring each lip back to the painted side strips.
      for(const h of [3.8,6.974]){
        e.quad(blade-.291,blade+.291,h,h+.036,.835,'#776d6a','metal');
        e.quad(blade-.291,blade+.291,h+.022,h+.036,.839,'#c8bdb4','metal');
      }
      vtext(e,'삼천리자전거',V(e,.97),3.8,7.01,.63,'#44383b','#f0dfdc',.83,.16);
    }
  };
  // 농대로 9, CUyTZJzbbFmmqVU_zGCX_Q. The unobserved rear and shop depth are estimates.
  area['osm:99e0ecdc-239d-46f2-9a00-85344c6da5b3']=commercial({
    // Midpoint of the paired leaves (.41–.57) on edge zero.
    anchor:[-699.887,945.441],
    // The observed lettering and tiled bands are aligned to the projected
    // frontage. Sign depth and the setback of the upper storey are estimates.
    floors:2,ground:5.96,story:3.55,parapet:1.39,wall:'#bdc0c4',fin:'stone',
    glass:'#567d82',upper:{sill:.08,win:2.01,pier:.94,pane:1.55,sash:'single'},
    // The printed panels and paired leaves below already model the whole
    // shop. Keep a solid backing instead of a second glazed restaurant.
    streets:{E:{tenants:false}},
    extra({E:{E:e}}){
      // CUyTZJzbbFmmqVU_zGCX_Q, sparse street tree beside the entrance.
      kit.streetTree(e,e.len-7.89,2.11,7.82,2.08,.22,false);
      kit.treeWell(e,e.len-7.89,2.11,.46);
      const blue='#628bcf',white='#dce4ed';
      band(e,.005,.995,3.65,2.33,'',blue,null,.48,.48);
      band(e,.005,.995,3.6,.06,'','#bdbdbc',null,.51,.52);
      // The tall sign and narrow copings share the same measured panel
      // breaks. Estimated backing seams sit behind the raised letters.
      for(const [a,b] of [[.005,.16],[.16,.665],[.665,.995]]){
        const l=V(e,b)+.026,r=V(e,a)-.026;
        e.quad(l,r,3.665,3.708,.493,'#394b66','metal');
        e.quad(l,r,3.708,3.723,.497,'#99aab9','metal');
        e.c.face([e.at(l,3.723,.497),e.at(r,3.723,.497),
          e.at(r,3.723,.48),e.at(l,3.723,.48)],'#8194a9','metal');
      }
      // Inferred folded aluminium surround, outside all printed lines.
      // Turn the lower edge back to the head of the canvas at the wall.
      const edgeL=V(e,.995),edgeR=V(e,.005);
      e.quad(edgeL,edgeR,5.914,5.98,.504,'#354d70','metal');
      e.quad(edgeL,edgeR,5.952,5.98,.508,'#a4b2bf','metal');
      e.c.face([e.at(edgeL,5.98,.508),e.at(edgeR,5.98,.508),
        e.at(edgeR,5.98,.48),e.at(edgeL,5.98,.48)],'#939eaa','metal');
      for(const u of [edgeL,edgeR-.039]){
        e.quad(u,u+.039,3.66,5.914,.504,'#374867','metal');
        e.quad(u,u+.012,3.66,5.914,.508,'#879eb4','metal');
      }
      for(const f of [.16,.665])block(e,V(e,f),3.67,.51,.039,2.29,.04,'#303a53','metal');
      band(e,.16,.665,4.12,1.69,'천 마 문 화 사',null,'#d9bc57',.53,.12,.96,'#384870');
      band(e,.175,.315,3.72,.32,'주문배달',null,white,.53);
      // Suggest the small print without fabricating a phone number.
      // Keep the same ink budget, with unequal strokes and word spaces
      // on the face of the board rather than floating ahead of it.
      for(let j=0;j<20;j++){
        const u=V(e,.327+j*.0145+Math.floor(j/5)*.009);
        const w=[.047,.026,.041,.052,.034][j%5];
        const h=[.113,.082,.105,.097][j%4];
        e.quad(u-w,u+w,3.8,3.8+h,.487,'#bdc6d6','paint');
      }
      // Close the exposed edges of the two end caps to the sign box.
      for(const u of [edgeL,edgeR]){
        const rim=(y,d)=>e.at(u,y,d);
        e.c.face([rim(3.66,.48),rim(3.66,.504),rim(5.914,.504),rim(5.914,.48)],'#455771','metal');
      }
      for(const [a,b,top,bottom] of [[.005,.16,'대형','실사출력'],[.68,.99,'제안서제작   칼라복사','보고서   논문 인쇄']]){
        band(e,a,b,4.88,.93,top,null,white,.53);
        band(e,a,b,3.83,.93,bottom,null,white,.53);
      }
      // Keep the surveyed projection and hem line. The slight fabric
      // sag, support arms and stripe spacing are inferred from the valance.
      const left=edgeL,right=edgeR;
      e.c.face([e.at(left,3.6,0),e.at(right,3.6,0),
        e.at(right,3.56,.19),e.at(left,3.56,.19)],'#584f49','metal');
      const canvas=(u,t)=>e.at(u,3.56-.52*t-.048*Math.sin(t*Math.PI),.19+.85*t);
      for(let i=0;i<4;i++){
        const t=i/4,n=(i+1)/4;
        e.c.face([canvas(left,t),canvas(right,t),canvas(right,n),canvas(left,n)],'#71605a','paint');
        // Estimated sewn joints every eight folds of the observed valance.
        // Follow the actual segmented slope to keep the welt on the cloth.
        for(let j=1;j<12;j++){
          const u=left+(right-left)*j/12;
          const welt=(x,t)=>{const [a,y,b]=canvas(x,t);return [a,y+.007,b];};
          e.c.face([welt(u-.014,t),welt(u+.014,t),welt(u+.014,n),welt(u-.014,n)],'#977962','paint');
        }
      }
      // The forward folds project 4..16 mm beyond the cloth. Cover the
      // gap with an estimated folded binding running across all pleats.
      const seam=(u,h,d)=>e.at(u,h,d);
      e.c.face([canvas(left,1),canvas(right,1),seam(right,3.04,1.06),
        seam(left,3.04,1.06)],'#be9a7f','paint');
      e.quad(left,right,3.014,3.04,1.06,'#93664f','paint');
      // Close the underside at the returns of the measured shade.
      // Inferred fabric folds share the four sloped sections of the canopy.
      for(const u of [left,right]){
        const hem=t=>e.at(u,2.85,.19+.85*t);
        for(let j=0;j<4;j++){
          const t=j/4,n=(j+1)/4;
          e.c.face([canvas(u,t),canvas(u,n),hem(n),hem(t)],'#785d4d','paint');
        }
      }
      e.quad(left,right,2.785,2.836,.22,'#544d46','metal');
      // Adjacent strips share endpoints and replace the hidden backing box.
      for(let j=0;j<96;j++){
        const u=left+(right-left)*j/96,v=left+(right-left)*(j+1)/96;
        // Inferred fabric relief below the fixed front rail. Adjacent
        // panels share their ridge, including the stitch on each odd seam.
        const fold=k=>1.05+(k%2?.006:-.006);
        e.c.face([e.at(u,2.85,fold(j)),e.at(v,2.85,fold(j+1)),
          e.at(v,3.04,fold(j+1)),e.at(u,3.04,fold(j))],j%2?'#766056':'#bd9076','paint');
      }
      // Inferred rolled hem. Alternate the lit lip with the stitched
      // seam and return the lower edge to the canopy, above the doors.
      e.quad(left,right,2.826,2.85,1.058,'#583e35','paint');
      e.quad(left,right,2.85,2.866,1.058,'#d8b291','paint');
      e.c.face([e.at(left,2.826,1.058),e.at(right,2.826,1.058),
        e.at(right,2.85,1.015),e.at(left,2.85,1.015)],'#503e36','paint');
      for(let j=1;j<96;j+=2){
        const u=left+(right-left)*j/96;
        // Narrow stitching is subpixel from the far side of the block.
        (e.c.sillReturn||e.c.face)([e.at(u-.009,2.866,1.058),e.at(u+.009,2.866,1.058),
          e.at(u+.009,3.037,1.058),e.at(u-.009,3.037,1.058)],'#57483f','paint');
      }
      // Estimated folding battens under the fabric follow the same
      // sag as the four canopy strips and meet the projecting front rail.
      for(const f of [.04,.4,.69,.96]){
        const u=V(e,f);
        const rib=(du,t,dy)=>{
          const p=canvas(u+du,t);
          return [p[0],p[1]-dy,p[2]];
        };
        for(let i=0;i<4;i++){
          const a=i/4,b=(i+1)/4;
          e.c.face([rib(-.028,a,.036),rib(.028,a,.036),rib(.028,b,.036),rib(-.028,b,.036)],'#a29b8e','metal');
          for(const dx of [-.028,.028])
            e.c.face([rib(dx,a,0),rib(dx,b,0),rib(dx,b,.036),rib(dx,a,.036)],'#5c5751','metal');
        }
      }
      for(const f of [.04,.4,.69,.96]){
        const u=V(e,f);
        for(const side of [-.023,.023]){
          const arm=(y,d)=>e.at(u+side,y,d);
          e.c.face([arm(2.66,.12),arm(2.71,.12),arm(3.04,1.04),arm(2.99,1.04)],'#696460','metal');
        }
        // Close the open strips beneath the awning. Both sides of
        // each tube land in the fascia rail and the wall bracket.
        for(const y of [2.66,2.71])
          e.c.face([e.at(u-.023,y,.12),e.at(u+.023,y,.12),
            e.at(u+.023,y+.33,1.04),e.at(u-.023,y+.33,1.04)],y===2.66?'#433f39':'#8c8980','metal');
        block(e,u,2.6,.19,.08,.2,.13,'#585854','metal');
      }
      band(e,.005,.995,3.04,.045,'','#a5988d',null,1.07,.08);
      // Estimated recessed strip lights between the existing support
      // arms. Close the boots against the head rather than the canvas.
      for(const [a,b] of [[.04,.4],[.4,.69],[.69,.96]]){
        const l=V(e,b)+.16,r=V(e,a)-.16;
        block(e,(l+r)/2,2.748,.207,r-l,.037,.069,'#535450','metal');
        const light=(u,d)=>e.at(u,2.742+(d-.207)*.38,d);
        // The diffuser underside was floating below its housing. Tie the
        // rear to the channel and close the two exposed ends.
        e.quad(l+.036,r-.036,2.742-.057*.38,2.748,.15,'#656463','metal');
        for(const u of [l+.036,r-.036])
          e.c.face([light(u,.15),light(u,.207),e.at(u,2.748,.207),
            e.at(u,2.748,.15)],'#aba89d','metal');
        e.c.face([light(l+.036,.15),light(r-.036,.15),
          light(r-.036,.207),light(l+.036,.207)],'#eee7d4','diffuser');
        e.quad(l+.036,r-.036,2.742,2.753,.209,'#e2dccb','diffuser');
      }
      // Inferred recessed toplights follow the sheet edges. The returns
      // stop at the actual door posts instead of crossing the paired leaves.
      e.quad(V(e,.69),V(e,.035),0,2.79,.012,'#3a4347','metal');
      for(const [a,b] of [[.04,.23],[.23,.4],[.58,.68]]){
        const l=V(e,b),r=V(e,a);
        // The transparent pane already reflects the roof probe. Keep
        // its dark backing diffuse to avoid a second sky and night light.
        e.quad(l,r,2.55,2.752,.046,'#48575d','paint');
        e.c.shopGlass?.([e.at(l,2.55,.052),e.at(r,2.55,.052),
          e.at(r,2.752,.052),e.at(l,2.752,.052)]);
        e.c.face([e.at(l,2.752,.046),e.at(r,2.752,.046),
          e.at(r,2.752,.16),e.at(l,2.752,.16)],'#343b3c','metal');
        e.quad(l,r,2.532,2.571,.129,'#989d95','metal');
      }
      block(e,V(e,.3625),2.752,.164,e.len*.655,.041,.16,'#757975','metal');
      for(const f of [.04,.58,.68])
        block(e,V(e,f),2.55,.125,.04,.202,.09,'#727970','metal');
      for(const [a,b] of [[.04,.4],[.58,.68]]){
        band(e,a,b,.08,.68,'','#204f44',null,.09,.05);
        // Use the existing street-view colour only when one observed run
        // spans the whole bay. Do not project it over the doors or posters.
        const run=e.c.elevation?.stores?.find(([l,r])=>l<=a*100 && r>=b*100);
        band(e,a,b,.77,1.78,'',run?.[2]||'#8999a9',null,.09,.05);
        const l=V(e,b),r=V(e,a);
        e.quad(l,r,.733,.77,.112,'#303f40','metal');
        e.quad(l,r,.77,.796,.113,'#a0a7a1','metal');
        e.c.face([e.at(l,.796,.113),e.at(r,.796,.113),
          e.at(r,.796,.09),e.at(l,.796,.09)],'#babdb6','metal');
      }
      for(const [y,words] of [[1.96,'제안서 제작'],[1.49,'보고서'],[1.02,'논문 인쇄']]){
        // band adds 12 mm. Keep the ink behind the glazing at .156.
        band(e,.048,.129,y,.32,words,null,'#26395f',.13);
        band(e,.58,.68,y,.31,words,null,'#26395f',.13);
      }
      // Reflections lie over the print, inside the existing edge trims.
      // The thin seal and stand-off from the sheets are inferred.
      for(const [a,b] of [[.04,.23],[.23,.4],[.58,.68]]){
        const l=V(e,b)+.038,r=V(e,a)-.038;
        e.c.shopGlass?.([e.at(l,.8,.156),e.at(r,.8,.156),
          e.at(r,2.54,.156),e.at(l,2.54,.156)]);
        e.quad(l,r,2.506,2.55,.161,'#4c5354','metal');
        e.quad(l,r,2.535,2.55,.166,'#aaa89d','metal');
      }
      // Print services and two copier diagrams on the window sheets.
      for(const [y,words] of [[2.19,'칼라복사 출력'],[1.87,'학회포스터 인쇄'],[1.55,'CAD 출력'],[1.23,'대형 인쇄']])
        band(e,.133,.224,y,.25,words,null,'#233047',.13,.04,.94);
      // Flat ink needs one quad per mark instead of five faces per box.
      for(const u of [.276,.363]){
        const ink=(l,r,y,h,col)=>e.quad(V(e,u+r),V(e,u-l),y,y+h,.135,col,'paint');
        e.quad(V(e,u+.034),V(e,u-.034),.97,1.78,.12,'#c1c8dc','paint');
        ink(.031,.03,1.37,.12,'#3d4962');
        ink(.021,.014,1.77,.23,'#586782');
        // Inferred lid, scanner bed and feed tray inside the existing
        // copier silhouettes. Do not project ink through the glass.
        const print=(a,b,y,h,col)=>e.quad(V(e,u+b),V(e,u+a),y,y+h,.142,col,'paint');
        print(-.027,.025,1.692,.044,'#7685a0');
        print(-.025,.019,1.549,.09,'#828ea4');
        print(-.018,.011,1.558,.052,'#38445b');
        print(-.022,.018,1.96,.044,'#adb8cc');
        print(.016,.026,1.401,.043,'#b7c8c8');
        for(const y of [1.087,1.197,1.307])print(-.008,.008,y,.016,'#53607b');
        for(const y of [1.04,1.15,1.26])ink(.026,.027,y,.03,'#6a7893');
      }
      for(const u of [.23,.4,.57,.69])block(e,V(e,u),0,.16,.074,2.77,.08,'#858983','metal');
      for(const [a,b] of [[.41,.489],[.491,.57]]){
        e.quad(V(e,b),V(e,a),.08,2.7,.1,'#687073','paint');
        band(e,a,b,.05,.075,'','#a2a099',null,.135,.055);
      }
      // Estimated brush seals and bottom weather shoes on the print
      // shop's glazed leaves, clear of the contact lettering and ramp.
      for(const [a,b] of [[.41,.489],[.491,.57]]){
        const l=V(e,b),r=V(e,a);
        for(const u of [l+.022,r-.022])
          e.quad(u-.015,u+.015,.125,2.665,.118,'#383f42','metal');
        e.quad(l,r,.128,.218,.129,'#757a79','metal');
        e.quad(l,r,.202,.218,.134,'#bec0b9','metal');
        e.quad(l,r,2.585,2.665,.125,'#464b4c','metal');
        // Recessed metalwork on the print shop's paired leaves.
        // The lower shoe and header each fold back to the glass.
        for(const [y,d,col] of [[.218,.134,'#a7ada6'],[2.585,.125,'#373c3d']])
          e.c.face([e.at(l,y,.113),e.at(r,y,.113),e.at(r,y,d),e.at(l,y,d)],col,'metal');
        const hinge=a===.41?r-.023:l+.023;
        for(const h of [.27,2.42])
          block(e,hinge,h,.151,.043,.116,.038,'#888b83','metal');
      }
      // A continuous reflection over both leaves, clear of the lettering.
      e.c.shopGlass?.([e.at(V(e,.57),.12,.113),e.at(V(e,.41),.12,.113),
        e.at(V(e,.41),2.7,.113),e.at(V(e,.57),2.7,.113)]);
      block(e,V(e,.49),0,.14,.048,2.73,.1,'#9a9890','metal');
      block(e,V(e,.49),2.67,.16,e.len*.16,.075,.09,'#938e83','metal');
      band(e,.411,.488,1.55,.28,'천마문화사',null,white,.13);
      // Indicate the two contact lines without reproducing phone numbers.
      for(const y of [1.46,1.67])band(e,.499,.562,y,.067,'','#c6aba8',null,.13,.02);
      // Brushed metal pulls and a shallow sloped threshold. The grade
      // and clearances beyond the visible print-shop doors are estimates.
      for(const u of [.48,.5]){
        for(const y of [.99,1.4])block(e,V(e,u),y,.192,.036,.036,.09,'#8e897f','metal');
        block(e,V(e,u),.95,.214,.038,.52,.04,'#c3c2ba','metal');
        // The pulls stand free of the glass between the brackets.
        const x=V(e,u);
        e.quad(x-.019,x+.019,.95,1.47,.174,'#625f5a','metal');
        e.quad(x-.018,x-.009,.95,1.47,.216,'#ebe5d6','metal');
      }
      const ramp=(f,t,lift=0)=>{
        const p=e.at(V(e,f),0,.14+.45*t);
        // The surveyed apron in district-buildings sits up to 85 mm
        // above terrain here, independently of the road surface.
        const base=e.c.apronAt?.(p[0],p[2])??Math.max(e.c.walkAt(p[0],p[2]),e.c.groundAt(p[0],p[2])+.085);
        p[1]=base+.017+.07*(1-t)+lift;
        return p;
      };
      const rampTop=[ramp(.41,0),ramp(.57,0),ramp(.57,1),ramp(.41,1)];
      for(const f of [.41,.57])
        e.c.face([ramp(f,0),ramp(f,1),ramp(f,1,-.022),ramp(f,0,-.09)],'#716c67','stone');
      e.c.face([ramp(.41,1),ramp(.57,1),ramp(.57,1,-.022),ramp(.41,1,-.022)],'#6b665f','stone');
      // Match the two actual walk triangles rather than resampling
      // the paving underneath the ramp. Each strip crosses their seam.
      const onRamp=(s,t,lift)=>{
        const weights=[1-Math.max(s,t),Math.max(0,s-t),Math.min(s,t),Math.max(0,t-s)];
        return [0,1,2].map(k=>rampTop.reduce((sum,p,i)=>sum+weights[i]*p[k],k===1?lift:0));
      };
      const inlay=(t,b,lift,tint,finish)=>{
        const l=.007/.16,r=1-l,a=onRamp(t,t,lift),z=onRamp(b,b,lift);
        e.c.face([onRamp(l,t,lift),a,z,onRamp(l,b,lift)],tint,finish);
        e.c.face([a,onRamp(r,t,lift),onRamp(r,b,lift),z],tint,finish);
      };
      for(const t of [.2,.36,.52])inlay(t,t+.046,.003,'#625e5a','paint');
      inlay(.88,.95,.003,'#696864','metal');
      inlay(.88,.897,.005,'#c2bdb1','metal');
      // Register last, after all dependent trim has sampled the same paving.
      if(e.c.walkFace)e.c.walkFace(rampTop,'#979088','stone');
      else e.c.face(rampTop,'#979088','stone');
      // CUyTZJzbbFmmqVU_zGCX_Q: the second observed colour run
      // covers this entrance. Keep the opaque leaf and orange stripe.
      // The generic double-door rail previously cut across the toplight.
      const entryRun=e.c.elevation?.stores?.find(([l,r])=>l<=75 && r>=95);
      const entryTint=entryRun?.[2]||'#54758b';
      band(e,.75,.865,.14,2.04,'','#929898',null,.055,.055);
      e.quad(V(e,.95),V(e,.865),.14,2.18,.043,entryTint,'glass');
      // Estimated recessed rubber seals, sill and aluminium kick plate.
      for(const u of [V(e,.95)+.028,V(e,.865)-.044])
        e.quad(u,u+.016,.182,2.18,.059,'#343e40','metal');
      block(e,V(e,.9075),.18,.082,e.len*.085-.056,.106,.04,'#646c6c','metal');
      block(e,V(e,.85),.085,.136,e.len*.2,.046,.136,'#a49f98','stone');
      band(e,.76,.95,1.21,.09,'','#bd6337',null,.1);
      // Estimated brushed frames around the opaque entry panel and
      // its glazed neighbour. Keep the existing safety band in front.
      for(const f of [.75,.865,.95]){
        const u=V(e,f);
        e.quad(u-.026,u+.026,.12,2.24,.074,'#4a5257','metal');
        e.quad(u-.023,u-.007,.13,2.23,.077,'#bdc0b9','metal');
      }
      for(const y of [.13,2.18])
        e.quad(V(e,.95),V(e,.75),y,y+.052,.081,'#6c7376','metal');
      for(const y of [.98,1.43])block(e,V(e,.884),y,.155,.039,.044,.119,'#6d6760','metal');
      block(e,V(e,.884),.94,.177,.037,.578,.036,'#d5cfc0','metal');
      // The separate right-hand stair entry has its own toplight.
      // The narrow cap and meeting rail are estimated within the same bay.
      const a0=V(e,.95),a1=V(e,.75);
      e.quad(a0,a1,2.24,2.706,.063,entryTint,'glass');
      e.quad(a0,a1,2.204,2.264,.103,'#444d4f','metal');
      e.quad(a0,a1,2.25,2.271,.105,'#c2bcae','metal');
      for(const f of [.75,.865,.95]){
        const u=V(e,f);
        e.quad(u-.021,u+.021,2.271,2.706,.09,'#545955','metal');
        // Close the returns between the stair light and the cap.
        for(const x of [u-.021,u+.021])
          e.c.face([e.at(x,2.271,.063),e.at(x,2.271,.09),
            e.at(x,2.706,.09),e.at(x,2.706,.063)],'#353e42','metal');
      }
      block(e,(a0+a1)/2,2.706,.126,a1-a0,.068,.13,'#72716c','metal');
      // Inferred dark rubber seal under the metal cap. Separate strips
      // stop at the vertical bars, without crossing the glazing edges.
      for(const [l,r] of [[a0,V(e,.865)],[V(e,.865),a1]]){
        e.quad(l+.021,r-.021,2.681,2.706,.071,'#313839','metal');
        e.c.face([e.at(l+.021,2.681,.071),e.at(r-.021,2.681,.071),
          e.at(r-.021,2.681,.063),e.at(l+.021,2.681,.063)],'#252a28','metal');
      }
      // Sloping weather strip under the glass. Split at the central bar.
      for(const [lo,hi] of [[a0,V(e,.865)],[V(e,.865),a1]]){
        const l=lo+.021,r=hi-.021;
        e.c.face([e.at(l,2.271,.105),e.at(r,2.271,.105),
          e.at(r,2.298,.063),e.at(l,2.298,.063)],'#a5aaa6','metal');
      }
      // Folded lower tracks behind the printed window sheets.
      for(const [l,r] of [[.04,.4],[.58,.68]]){
        e.quad(V(e,r),V(e,l),.722,.78,.121,'#374e4b','metal');
        e.quad(V(e,r),V(e,l),.769,.793,.125,'#b7b5a9','metal');
        for(const f of [l,r]){
          const u=V(e,f);
          e.quad(u-.019,u+.019,.09,2.55,.122,'#545f61','metal');
        }
      }
      band(e,.955,.995,1.83,.38,'9','#284574','#f0efe7',.12,.055);
      // Folded flashing above the sign and a return enclosing the exposed
      // ends. Dimensions inferred from the existing sign projection.
      const lip=(f,d)=>e.at(V(e,f),5.995-.045*d,d);
      e.c.face([lip(.005,.01),lip(.995,.01),lip(.995,.535),lip(.005,.535)],'#8d9096','metal');
      e.quad(V(e,.995),V(e,.005),5.91,5.98,.535,'#bfc0bd','metal');
      e.quad(V(e,.995),V(e,.005),5.855,5.91,.487,'#354b7b','paint');
      for(const f of [.005,.995]){
        const corner=(d,y)=>e.at(V(e,f)+(f<.5 ? .004 : -.004),y,d);
        e.c.face([corner(0,3.62),corner(.51,3.62),corner(.51,5.97),corner(0,5.97)],'#555c70','metal');
      }
      // Slim folded bottom cap on the projecting sign. Keep the lower
      // edge above the measured canopy and shade the junction behind it.
      e.quad(V(e,.995),V(e,.005),3.605,3.637,.517,'#71737a','metal');
      for(const f of [.16,.665]){
        const u=V(e,f);
        e.quad(u-.023,u-.011,3.678,5.90,.518,'#989eaa','metal');
      }
      // Lower cover strips follow the three service panels.
      for(const [a,b] of [[.04,.23],[.23,.4],[.58,.68]]){
        const l=V(e,b)+.04,r=V(e,a)-.04;
        e.quad(l,r,.088,.164,.108,'#263534','metal');
        e.quad(l,r,.164,.181,.108,'#80918b','metal');
      }
      // Estimated extruded sill behind the top of the print fascia.
      // End both runs at the solid centre pier. Keep glass in the reveal.
      for(const [l,r] of [[V(e,.963),V(e,.5)-.56],[V(e,.5)+.56,V(e,.037)]]){
        const sill=(u,d)=>e.at(u,6.049-.15*d,d);
        e.c.face([sill(l,.015),sill(r,.015),sill(r,.26),sill(l,.26)],'#bcbab5','metal');
        e.quad(l,r,5.972,6.01,.26,'#726f69','metal');
        e.quad(l,r,7.987,8.061,.131,'#494e50','metal');
        e.c.face([e.at(l,7.987,.01),e.at(r,7.987,.01),e.at(r,7.987,.131),e.at(l,7.987,.131)],'#666868','metal');
      }
      // Inner tracks and return edges visible above the print sign.
      for(const f of [.13,.21,.37,.63,.79,.87])
        block(e,V(e,f),5.96,.08,.048,2.14,.12,'#8e9290','metal');
      for(const f of [.025,.975])
        block(e,V(e,f),5.96,.09,.27,4.76,.14,'#b1aaa2','stone');
      block(e,V(e,.5),5.96,.05,1.12,2.14,.12,'#bdc0c4','stone');
      for(const y of [8.14,8.83,10.65])band(e,.01,.99,y,.22,'','#b89383',null,.09);
      band(e,.01,.99,8.52,.13,'','#888178',null,.29,.3);
    }
  });
  // sSHU1zUevs1BfOnrz-S1bg. The view includes the pharmacy-style display
  // shelves and karaoke banner. Upper storeys outside the view are estimated.
  area['osm:6bbe93e2-e5f0-4cfd-abd2-d8ee594d2b66']=commercial({
    floors:3, ground:3.95,story:3.4,parapet:.85,wall:'#aaa59e',fin:'stone',glass:'#526865',
    upper:{sill:.26,win:2.7,pier:.48,pane:1.2},party:['W'],
    streets:{E:{stores:[[.07,.95,{name:'',interiorName:'올리브영',paper:'#c5c1bd',fh:1.28,frame:'#83827c',
      room:interiorFor('약국'),posters:['#ddd5bf','#c84548','#d6c68b','#c73947','#e2dacf','#c83947']}]],tenants:false}},
    extra({E:{E:e}}){
      flutes(e,.282,.81,2.59,1.18);
      text(e,'OLIVE',V(e,.487),3.17,1.34,.49,'#ffffff',null,.39);
      text(e,'YOUNG',V(e,.692),3.17,1.6,.49,'#ffffff',null,.39);
      const circle=(j,r)=>e.at(V(e,.583)+r*Math.cos(j*Math.PI/12),3.17+r*Math.sin(j*Math.PI/12),.415);
      for(let j=0;j<24;j++)e.c.face([circle(j,.32),circle(j+1,.32),circle(j+1,.23),circle(j,.23)],j<8?'#c4d647':'#faf8ef','paint');
      band(e,.05,.68,4.97,.8,'노래방    주간 3천원  5천원','#b7747f','#ffd066',.24);
      band(e,.586,.666,4.38,.51,'노래방','#ad3f46','#ffe765',.24);
      for(let j=0;j<7;j++)block(e,V(e,.145+j*.074),2.28,.16,.055,.28,.19,'#68665d','metal');
    }
  });
  // 농대로 13, RFFAkIJ8IKoq_YxYh4q5aQ. Geometry behind the awnings
  // and colours of the produce displays are estimates.
  area['osm:addr-3020012200104060011011660']=commercial({
    floors:3,ground:4.05,story:3.16,parapet:.76,party:['S'],wall:'#709aba',fin:'panel',
    glass:'#466687',floor:'punched',upper:{bays:3,ratio:.56,sill:.55,win:1.8},
    streets:{E:{tenants:false,base:'#613b35',
      stores:[[.005,.565,{name:'NH    365 Auto Bank',paper:'#41b59c',ink:'#edf8f3',fh:1.4,awning:'#2bc2b5',awningDepth:1.45,interiorName:'마트',room:interiorFor('마트')}],
        [.6,.87,{name:false,fh:.63,awning:'#2bc8b5',awningDepth:1.65,interiorName:'마트',room:interiorFor('마트')}]],
      signs:[{f:2,a:.01,b:.56,text:'농협',paper:'#f6f4ef',ink:'#395278',h:2.65}]}
    },extra({E:{E:e},G,S}){
      // The pale board continues over the upper bays. The obscured
      // advertising copy and contact numbers are not reconstructed.
      block(e,V(e,.285),G+S,.23,e.len*.55,S,.24,'#f5f9fc');
      for(const x of [.025,.535])block(e,V(e,x),G+S,.26,.12,S,.065,'#78989c','metal');
      for(const y of [G+S+.13,G+2*S-.15])
        block(e,V(e,.285),y,.26,e.len*.53,.06,.07,'#68889b','metal');
      for(let i=0;i<6;i++)
        block(e,V(e,.55+i*.006),G+S+.32,.272,.037,2.36,.052,'#5098ba','metal');
      block(e,V(e,.285),G+.03,.35,e.len*.55,.88,.16,'#d18bad');
      for(const x of [.57,.875]){
        block(e,V(e,x),0,.18,.19,G,.21,'#303438','metal');
        block(e,V(e,x),G-.39,.29,.26,.39,.32,'#a6a8a2','metal');
      }
      for(const y of [G,G+S]){
        e.quad(V(e,.839),V(e,.681),y+.56,y+2.34,.09,'#314454','glass');
        for(const x of [.681,.76,.839])block(e,V(e,x),y+.55,.126,.068,1.82,.05,'#2f3942','metal');
        block(e,V(e,.76),y+2.32,.13,e.len*.16,.085,.15,'#313b44','metal');
      }
      for(const x of [.59,.66]){
        for(let j=0;j<3;j++){
          block(e,V(e,x),j*.28,.93,.76,.25,.6,'#427345');
          block(e,V(e,x),j*.28+.21,.97,.8,.052,.64,'#77a963');
          block(e,V(e,x),j*.28+.09,.945,.31,.066,.023,'#1c3523');
        }
      }
      // Panel joints, stacked crates and three rows of visible stock.
      for(let i=1;i<15;i++)block(e,V(e,i/15),G,.018,.027,S*2,.022,'#394f6c','metal');
      for(let i=1;i<8;i++)block(e,e.len/2,G+S*i/4,.02,e.len,.027,.024,'#405d7d','metal');
      for(const [i,col] of ['#cd7142','#a3b056','#e5a641','#cd4c38','#769649','#8fa656'].entries()){
        const u=V(e,.13+.067*i);
        block(e,u,0,.48,.91,.62,.72,'#344833','paint');
        for(let j=0;j<4;j++)block(e,u,.08+j*.14,.51,.93,.04,.055,'#57805b');
        for(let j=0;j<5;j++)block(e,u+(j-2)*.16,.62,.45,.15,.16+.06*(j%2),.27,col);
      }
    }
  });
  // 궁동로18번길 79, D496ui_zeogMsyBZi3PfbA. The address rectangle is
  // approximate. Signs and second-storey bays follow the south frontage.
  area['osm:addr-3020012200100060011011213']=commercial({
    floors:3,ground:4.72,story:3.21,parapet:.8,wall:'#ddd8d3',fin:'stone',glass:'#7f9f9b',
    party:['N','E'],upper:{sill:.24,win:2.48,pier:.4,pane:2.14},
    streets:{S:{tenants:false,stores:[
      [.005,.263,{name:'보라',paper:'#54419f',ink:'#f1eeff',fh:1.52,door:'r'}],
      [.27,.69,{name:'칠구치킨',paper:'#ca4930',ink:'#ffe164',fh:1.53,awning:'#dd5a32',awningDepth:1.15,
        posters:['#e6bd66','#efbf82',null,'#bb4a37','#e6c9a1']}],
      [.7,.98,{name:false,interiorName:'치킨',fh:1.53,awning:'#db6134',room:interiorFor('치킨'),posters:['#aa4434',null,'#dda847']}]],
      floorBy:{3:{type:'punched',bays:3,ratio:.5,sill:.67,win:1.5}}},
      W:{floor:'punched',tenants:false}},
    extra({E:{S:e},G}){
      band(e,.695,.982,G-1.59,1.42,'CHICKEN','#cc5138','#fff6eb',.32,.27,.33);
      for(const x of [.265,.635,.82])block(e,V(e,x),G,.18,.36,3.2,.2,'#e1dcd4','stone');
      band(e,.022,.24,G+1.13,.86,'JUYOUNG ART','#ebd7e4','#a55288',.25,.1,.46);
      for(let j=0;j<22;j++){
        const u=V(e,.29+j*.031);
        for(const y of [G-1.49,G-.28])block(e,u,y,.349,.068,.068,.018,'#f4d197');
      }
    }
  });
  // 대학로163번길 34, pscenyydX6cOpPRBH1mwNA. West wall offsets from
  // wall-point.cjs. Address footprint extends beyond the observed cladding.
  area['osm:addr-3020012200104060001010898']=commercial({
    floors:3,ground:2.68,story:2.4,parapet:.86,wall:'#dfdbe0',fin:'panel',
    streets:{W:{floorBy:{2:'wall',3:'wall'},base:'#a57554',baseFin:'paint',tenants:false}},
    extra({E:{W:e},G,S}){
      // Keep measurements relative to the original 15.6 m survey plane.
      const u=m=>15.6-m;
      for(let j=0;j<96;j++){
        const x=4.06+j*.12;
        block(e,u(x),0,.022,.117,G-.13,.023,['#946343','#a37455','#956948','#99694b'][j%4]);
      }
      block(e,u(9.14),0,.06,.56,G,.07,'#dfd9d6','panel');
      block(e,u(9.15),G,.025,3.18,2*S,.03,'#ae9e8d','brick');
      for(let i=0;i<9;i++)block(e,u(4.36+i*.105),G,.105,.05,2*S,.11,'#d3cfc8');
      function opening(x,y,w,h,col){
        block(e,u(x),y,.075,w,h,.06,'#242327');
        e.quad(u(x)-w/2+.045,u(x)+w/2-.045,y+.055,y+h-.055,.086,col,'glass');
        if(w>.8){
          const bar=u(x)+w*.21;
          block(e,bar,y,.108,.045,h,.026,'#29292d');
          block(e,bar+w*.134,y+h*.68,.108,w*.27,.046,.026,'#29292d');
        }
      }
      for(let j=0;j<2;j++){
        opening(7.28,4.09+j*S,.84,1.02,'#7186a1');
        opening(9.1,3.65+j*S,1.48,1.47,'#7299c4');
      }
      opening(8.02,.02,.80,2.27,'#58616a');
      opening(11.02,.25,1.94,1.95,'#77685c');
      for(let i=0;i<5;i++)opening(6.12+.26*i,1.74,.245,.34,'#30251d');
      for(let i=0;i<42;i++)e.quad(u(10.72),u(7.58),G+i*.11,G+i*.11+.012,.028,"#786f62","paint");
      for(const x of [4.27,5.24,6.21,7.18,10.81,11.78])block(e,u(x),G,.019,.018,2*S,.02,"#958c88");
      block(e,u(7.72),.98,.17,.035,.43,.08,"#e0dbd4");
      block(e,u(8.02),2.39,.42,1.58,.14,.43,'#724732');
      // Two patio chairs and a pedestal table left of the entrance.
      const ivory='#e6e1d8';
      for(const m of [4.94,6.28]){
        const x=u(m);
        e.c.box(...e.at(x,.42,.43),.49,.05,.45,ivory);
        for(const dx of [-.2,.2]){
          for(const d of [.24,.61])e.c.box(...e.at(x+dx,0,d),.044,.43,.044,ivory);
          e.c.box(...e.at(x+dx,.47,.24),.045,.43,.05,ivory);
          e.c.box(...e.at(x+dx,.47,.6),.04,.18,.04,ivory);
          e.c.box(...e.at(x+dx,.65,.43),.05,.04,.41,ivory);
        }
        e.c.box(...e.at(x,.79,.24),.46,.14,.06,ivory);
      }
      for(const [y,r,h] of [[0,.21,.035],[.035,.04,.68],[.715,.36,.05]])
        e.c.cylinder(...e.at(u(5.61),y,.63),r,h,ivory,16);
      text(e,'우:가',u(8.32),2.71,.51,.23,'#f4efe9','#354563',.14);
    }
  });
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
    ["addr-3020012200104080015011399", "s", 2, "WE", "NS", "#9a6357", "brick", [[0.04, 0.25, "#e5b44e", ""], [0.26, 1.0, "#ddd9ce", "맛존  닭불고기"]], {}, 0, "", 1, ""],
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
    ["f237ff24-60bf-4ab3-a542-bed9895a5665", "h", 3, "SNEW", "", "#bdb8b4", "stone", [], {}, 0, "", 1, "N"],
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
  // The map groups 424-3 and 424-4 on one frontage. Keep collision unchanged.
  // Addresses and store sign from the October 2019 photo, unit split estimated.
  area['osm:9bfacb73-8d92-4d0e-8243-5a5785a61205'] = commercial({
    floors:4,ground:4,story:3.2,parapet:.8,wall:'#d2c7bc',fin:'stone',glass:'#65808a',
    // The fallback's 10 cm sill must not cross the inset photograph.
    // Match the bottom of each opening on the 196-unit Daehak crops.
    streets:{S:{floor:'punched',bays:6,ratio:.59,win:1.46,sill:.95,
      baySills:[183,151,183].map(row=>3.2*(198-row)/196),stores:[
      [.02,.515,{name:'COFFEE SALIM',sub:'커피살림팩토리',paper:'#433b37',ink:'#eee9e2',frame:'#413632',fh:1.38,room:interiorFor('카페')}],
      [.566,.76,{name:'',paper:'#ddd3c7',frame:'#aaa9a2',door:'r'}],
      [.823,.984,{name:'',paper:'#e5dacc',frame:'#b5aea6',door:'l'}]
    ],entry:[.765,.816]}},
    rooftop:{x:.35,z:.4,w:3.5,d:3,h:2.4}
  });
  const AUTO_ALL = false;
  // TIPS타운 east elevation, November 2026. Screen projection and
  // parapet depth are estimates. Retain the five mapped storeys.
  area['osm:1283477629']=commercial({
    floors:5,ground:4.3,story:3.55,wall:'#d3d3d0',fin:'panel',glass:'#91abbf',
    streets:{E:{stores:[[.38,.62,{name:false,frame:'#596575',fh:.6}]]}},
    rooftop:{tank:false},
    extra({c,G,S,roofY}){
      const e=kit.edges(c).find(side=>side.n[0]>.9 && side.len>45);
      if(!e)return;
      for(let i=0;i<4;i++){
        const y=G+S*i;
        e.quad(.25,e.len-.25,y+.46,y+S-.25,.29,'#93b2cb','glass');
        block(e,e.len/2,y-.23,.34,e.len,.69,.36,'#d8d9de','panel');
      }
      for(let i=1;i<46;i++)block(e,e.len*i/46,G,.36,.055,4*S,.09,'#718295','metal');
      for(const a of [.02,.62]){
        const start=e.len*a,w=e.len*.36,y=G+S;
        block(e,start+w/2,y-.26,1.18,w,.32,1.2,'#495464','metal');
        for(let i=0;i<=8;i++){
          const u=start+w*i/8;
          block(e,u,y,1.05,i%3===1?1.05:.65,roofY-y+.46,.76,i%3===1?'#c6a269':'#e3e2de','metal');
          block(e,u,roofY+.44,1.65,.17,.19,1.68,'#798389','metal');
        }
        block(e,start+w/2,roofY+.59,1.64,w+.55,.21,.22,'#e0e0dc','metal');
      }
      text(e,'TIPS TOWN',V(e,.865),roofY-.23,8.1,.86,'#454458','#e6e7e6',1.22);
    }
  });
  // 궁동로18번길 96. November 2026 panorama: pale square tile, a nearly
  // continuous second-floor window, blue chicken-shop fascia and the white
  // M.J hair fascia with its yellow entrance. Side and rear faces inferred.
  area['osm:17b47cbc-8290-4f90-9d78-258d408e78ec']=commercial({
    floors:3,ground:3.9,story:3.1,wall:'#ddd8d0',fin:'stone',glass:'#77959d',
    party:['E','S'],base:'#d6d0c8',baseFin:'stone',
    upper:{bay:3.2,ratio:.44,sill:.94,win:1.45,sash:'pair',trim:'#c8c2b9'},
    streets:{
      N:{stores:[
        [.02,.4,{name:'에꿍이치킨',paper:'#86cfe0',ink:'#d94e43',frame:'#343536',fh:1.12,ts:.56,posters:['#f4d54c',null,'#d94e43'],room:interiorFor('치킨')}],
        [.43,.82,{name:'M.J 라트 헤어',paper:'#f4f2ed',ink:'#3b332f',frame:'#363434',fh:1.12,ts:.53,door:'l',room:interiorFor('헤어')}],
        [.84,.98,{name:'',paper:'#e5e0d8',frame:'#5e5a55',door:'r'}]
      ],tenants:false,floorBy:{
        2:{type:'strip',pier:1.6,pane:2.8,sill:.35,win:1.87,sash:'single',glass:'#789aa3'},
        3:{type:'punched',bay:3.4,ratio:.4,wall:'#ddd8d0',fin:'stone'}
      }},
      S:{floor:'punched',tenants:false}
    },
    extra({E,G}){
      const e=E.N;if(!e)return;
      // Estimated tile spacing on the opaque courses only.
      for(const [low,high] of [[G,G+.35],[G+2.22,G+4.04],[G+5.49,G+6.2]]){
        for(let u=.18;u<e.len-.02;u+=.18)
          e.quad(u,u+.009,low,high,.013,'#978983','paint');
        for(let y=low+.18;y<high-.01;y+=.18)
          e.quad(0,e.len,y,y+.009,.014,'#978983','paint');
      }
      // Keep glazing visible between painted stiles and above the kick plate.
      const left=V(e,.43), width=(left-V(e,.82))/Math.round((left-V(e,.82))/1.75);
      for(const u of [left-.06,left-width+.06])block(e,u,0,.09,.12,2.26,.1,'#e4b627','paint');
      for(const [y,h] of [[0,.43],[2.16,.1]])block(e,left-width/2,y,.09,width,h,.1,'#e4b627','paint');
      block(e,left-width+.21,.93,.14,.04,.51,.06,'#383536','metal');
      block(e,V(e,.415),0,.1,.17,G,.2,'#cec7bc','stone');
      for(const a of [.02,.4,.43,.82])block(e,V(e,a),0,.11,.12,G,.21,'#bdb6ac','stone');
    }
  });
  for (const [osm, kind0, F, streets, party, wall0, fin0, stores, tenants, park, name, known, front2] of auto) {
    if (area['osm:' + osm] || (!AUTO_ALL && !known)) continue; // 손으로 쓴 기록이 있으면 그것을 쓴다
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
