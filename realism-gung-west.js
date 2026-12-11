// 캠퍼스 밖 궁동 서쪽(충남대 정문 오거리 상가, 대학로, 문화원로, 대학로75번길, 대학로81번길) 건물별 입면 기록.
// 근거(건축물대장 요약, 거리뷰 장면 ID와 촬영일, 추정 여부)는 docs/realism/kaist-surroundings/gung-west.md.
// 좌표: detail(c)의 정면 좌표. 변은 실제 방위각(북 0, 동 90, 시계 방향)으로 고른다.
(() => {
  const area = (window.KAIST_REALISM ||= {}).gungWest = {};
  const kit = window.KaistDistrictKit;

  // 변마다 바깥 방향의 실제 방위각(e.bear)을 붙인다. c.localPoint는 반사가 섞인 직교 변환이라 역변환이 자기 자신이다.
  function sides(c) {
    const o = c.localPoint(0, 0), ex = c.localPoint(1, 0), sz = c.localPoint(0, 1);
    const E = [ex[0]-o[0], ex[1]-o[1]], S = [sz[0]-o[0], sz[1]-o[1]];
    return kit.edges(c).map(e => {
      const wx = e.n[0]*E[0]+e.n[1]*S[0], wz = e.n[0]*E[1]+e.n[1]*S[1];
      e.bear = (Math.atan2(wx, -wz)*180/Math.PI+360)%360;
      return e;
    });
  }
  const turn = (a, b) => Math.abs(((a-b)%360+540)%360-180);
  // 방위각이 가장 가까운(35도 안) 변 기록. 같은 방위의 변이 여럿이면 min(최소 길이)로 가른다.
  function pick(list, e) {
    let best = null, gap = 35;
    for (const s of list || []) {
      if (s.min && e.len < s.min) continue;
      const g = turn(s.at, e.bear);
      if (g < gap) { gap = g; best = s; }
    }
    return best;
  }
  // 글자를 벽 바깥 out에 세운다. y는 글자 띠 가운데.
  const letters = (e, text, u, y, w, h, ink, out=.2) => e.sign(text, u, y, w, h, {paper:null, ink}, out);

  // 1층 상가 한 칸(u0..u1, 미터). 유리는 공용 창 메시(밤 불빛), 간판 상자와 글자, 차양은 선택.
  function storefront(e, u0, u1, G, s, wall, fin) {
    const w = u1-u0, signH = s.signH ?? 1.05, top = G - signH - .25;
    const frame = s.frame || '#3b4042';
    e.quad(u0, u1, 0, .3, 0, s.kick || '#4f5352', 'paint');
    e.quad(u0, u1, top, G, 0, wall, fin);
    const panes = Math.max(1, Math.round(w/(s.pane || 1.9)));
    for (let j=0; j<panes; j++) {
      const a = u0+w*j/panes, b = u0+w*(j+1)/panes;
      e.glass((a+b)/2, .3, b-a-.02, top-.3, s.glass || '#3f5458', j===(s.doorPane ?? Math.floor(panes/2)) ? 'transom' : 'single');
    }
    for (let j=0; j<=panes; j++) e.box(u0+w*j/panes, 0, .04, .09, top, .12, frame, 'paint');
    e.box((u0+u1)/2, top-.06, .04, w, .1, .12, frame, 'paint');
    if (s.sign !== false) {
      const sy = top+.12, sh = signH;
      e.box((u0+u1)/2, sy, .3, w-.06, sh, .24, s.paper || '#f3f1ea', 'paint');
      if (s.text) letters(e, s.text, (u0+u1)/2, sy+sh/2, (w-.4)*.92, sh*.74, s.ink || '#1d1d1d', .32);
    }
    if (s.awning) {
      const y = top-.02, d = s.awningDepth || 1.1;
      e.c.face([e.at(u0, y+.45, .05), e.at(u1, y+.45, .05), e.at(u1, y, d), e.at(u0, y, d)], s.awning, 'paint');
      e.c.face([e.at(u0, y, d), e.at(u1, y, d), e.at(u1, y+.45, .05), e.at(u0, y+.45, .05)], s.awning, 'paint');
      e.box((u0+u1)/2, y-.28, d+.02, w, .28, .03, s.awning, 'paint');
    }
  }

  function mirror(s, flip) {
    if (!flip) return s;
    const r = ([a, b]) => [1-b, 1-a];
    const out = Object.assign({}, s);
    if (s.shops) out.shops = s.shops.map(q => [...r(q), ...q.slice(2)]);
    if (s.span) out.span = r(s.span);
    if (s.core) out.core = r(s.core);
    if (s.banners) out.banners = s.banners.map(b => Object.assign({}, b, {u0: 1-b.u1, u1: 1-b.u0}));
    if (s.vsign) out.vsign = Object.assign({}, s.vsign, {u: 1-s.vsign.u});
    if (s.finsAt) out.finsAt = s.finsAt.map(u => 1-u);
    if (s.rows) { out.rows = {}; for (const k in s.rows) out.rows[k] = s.rows[k].map(r); }
    return out;
  }
  // 큰 길 상가 빌딩 한 채. o: floors, ground(1층 높이), story(위층 층고, 없으면 높이에서), parapet, wall, fin, trim, glass, roof,
  //  sides:[{at(방위각), min, ground:'shop'|'wall'|'lobby'|'blank'|'piloti', shops:[[u0,u1(비율),글자,바탕,글자색,차양]],
  //          upper:'ribbon'|'punch'|'curtain'|'blank', span:[u0,u1], bays, wr(창 폭 비), sill, head, spandrel, sash,
  //          core:[u0,u1](계단실 세로 유리), banners:[{f,n,u0,u1,text,paper,ink}], vsign:{u,f0,f1,text,paper,ink,w},
  //          fins:색(창 사이 세로 기둥), wall, fin}], other:{...}(나머지 변), roofTop:[...], tank:[x,z], billboard:{...}
  function block(c, o) {
    const floors = o.floors || c.floors, H = c.height, P = o.parapet ?? 1.1;
    const G = o.ground || 4.3;
    const story = floors > 1 ? (H - G - P)/(floors-1) : 0;
    const roofY = G + story*(floors-1);
    const wall = o.wall || '#cfcac0', fin = o.fin || 'panel', glass = o.glass || '#4c6368', trim = o.trim || '#9fa3a1';
    const edges = sides(c);
    for (const e of edges) {
      // 비율은 모두 바깥에서 벽을 볼 때 왼쪽 0, 오른쪽 1(거리뷰 기록과 같은 방향). 변의 u 방향이 반대면 뒤집는다.
      const flip = e.dir[0]*-e.n[1] + e.dir[1]*e.n[0] < 0;
      const s = mirror(Object.assign({}, o.other || {upper: e.len > 4 ? 'punch' : 'blank', ground: 'wall'}, pick(o.sides, e) || {}), flip);
      const ew = s.wall || wall, ef = s.fin || fin, gl = s.glass || glass;
      // 1층
      const gk = s.ground || 'wall';
      if (gk === 'shop' || gk === 'lobby') {
        const list = s.shops || [[0, 1, s.text || '', s.paper, s.ink, s.awning]];
        let last = 0;
        for (const [a, b, text, paper, ink, awning] of list) {
          const u0 = Math.max(.35, a*e.len), u1 = Math.min(e.len-.35, b*e.len);
          if (u0 > last) e.quad(last, u0, 0, G, 0, s.base || ew, ef);
          storefront(e, u0, u1, G, {text, paper, ink, awning, glass: s.shopGlass, signH: s.signH, frame: s.frame}, s.base || ew, ef);
          last = u1;
        }
        e.quad(last, e.len, 0, G, 0, s.base || ew, ef);
      } else if (gk === 'piloti') {
        // 필로티 주차: 기둥, 안쪽 어두운 벽, 보. entry가 있으면 그 구간은 계단실 현관(유리문)으로 막는다.
        const [a, b] = s.entry ? [s.entry[0]*e.len, s.entry[1]*e.len] : [e.len, e.len];
        const open = [[0, a], [b, e.len]].filter(([x, y]) => y-x > .5);
        for (const [x0, x1] of open) {
          const n = Math.max(2, Math.round((x1-x0)/5.2)+1);
          for (let i=0; i<n; i++) e.box(Math.min(x1-.25, Math.max(x0+.25, x0+(x1-x0)*i/(n-1))), 0, .0, .45, G-.4, .45, s.pier || ew, ef);
          e.quad(x0, x1, 0, G, -3.5, '#4a4b4c', 'paint');
          e.quad(x0, x1, G-.4, G, 0, ew, ef);
          e.box((x0+x1)/2, G-.4, -1.75, x1-x0, .02, 3.5, '#9a9c98', 'paint');
        }
        if (b > a) {
          e.quad(a, b, 0, G, 0, s.base || ew, ef);
          e.glass((a+b)/2, .05, Math.min(1.6, b-a-.3), 2.2, '#3d4c50', 'pair');
          e.box((a+b)/2, 2.35, .45, Math.min(2.2, b-a), .12, .9, '#d7d6d0', 'paint');
        }
      } else if (gk === 'blank' || e.len < 2.5) {
        e.quad(0, e.len, 0, G, 0, s.base || ew, ef);
      } else {
        const n = Math.max(1, Math.round(e.len/4.5)), ops = [];
        for (let j=0; j<n; j++) ops.push({u: e.len*(j+.5)/n, w: Math.min(2.2, e.len/n*.5), sill: 1.1, head: 2.5});
        kit.wallWithOpenings(e, 0, G, ops, s.base || ew, ef);
        for (const q of ops) e.glass(q.u, q.sill, q.w, q.head-q.sill, gl, 'pair', true);
      }
      // 1층과 위층 사이 띠
      e.box(e.len/2, G-.02, .06, e.len, .22, .12, s.beltColor || trim, 'paint');
      // 위층
      const up = s.upper || 'punch';
      const [s0, s1] = s.span || [0, 1];
      const L0 = s0*e.len, L1 = s1*e.len;
      const sill = s.sill ?? (up === 'curtain' ? .04 : up === 'ribbon' ? .3 : .28), head = s.head ?? (up === 'curtain' ? .97 : .85);
      for (let f=1; f<floors; f++) {
        const y0 = G + story*(f-1), y1 = y0 + story;
        if (up === 'blank' || e.len < 2.5) { e.quad(0, e.len, y0, y1, 0, ew, ef); continue; }
        let ops = [];
        const core = s.core ? [s.core[0]*e.len, s.core[1]*e.len] : null;
        if (up === 'ribbon' || up === 'curtain') {
          const runs = core ? [[L0, core[0]-.15], [core[1]+.15, L1]] : [[L0, L1]];
          for (const [a, b] of runs) if (b-a > .6) ops.push({u: (a+b)/2, w: b-a, sill: story*sill, head: story*head});
        } else if (s.rows?.[f] || s.rows?.default) {
          for (const [a, b] of s.rows[f] || s.rows.default) ops.push({u: (a+b)/2*e.len, w: (b-a)*e.len, sill: story*sill, head: story*head});
        } else {
          const n = s.bays || Math.max(1, Math.round((L1-L0)/3.4)), wr = s.wr ?? .55;
          for (let j=0; j<n; j++) ops.push({u: L0+(L1-L0)*(j+.5)/n, w: (L1-L0)/n*wr, sill: story*sill, head: story*head});
        }
        if (core) ops = ops.filter(q => up !== 'punch' || q.u+q.w/2 <= core[0]+.05 || q.u-q.w/2 >= core[1]-.05).concat([{u: (core[0]+core[1])/2, w: core[1]-core[0], sill: 0, head: story, core: true}]);
        kit.wallWithOpenings(e, y0, y1, ops, ew, ef);
        for (const q of ops) {
          if (q.core) { e.glass(q.u, y0, q.w, story, s.coreGlass || '#5a7277', 'transom'); continue; }
          if (up === 'punch') { e.glass(q.u, y0+q.sill, q.w, q.head-q.sill, gl, s.sash || 'pair', true); continue; }
          // 띠창과 커튼월: 1.2~1.6m 마다 창틀
          const n = Math.max(1, Math.round(q.w/(s.module || 1.5)));
          for (let j=0; j<n; j++) e.glass(q.u-q.w/2+q.w*(j+.5)/n, y0+q.sill, q.w/n, q.head-q.sill, gl, s.sash || 'single', up !== 'curtain');
        }
        for (const q of ops) if (!q.core) {
          if (up === 'ribbon' && s.spandrel) e.box(q.u, y0-.02, .05, q.w, story*sill+.02, .06, s.spandrel, 'panel');
          if (up === 'curtain') e.box(q.u, y0-.12, .06, q.w, .26, .1, s.spandrel || trim, 'paint');
        }
        if (up === 'punch' && s.sills !== false) for (const q of ops) if (!q.core) e.box(q.u, y0+q.sill-.08, .06, q.w+.14, .08, .12, trim, 'paint');
      }
      // 커튼월 세로 멀리언(층을 꿰뚫는 한 줄씩)
      if (up === 'curtain' && floors > 1) {
        const n = Math.max(1, Math.round((L1-L0)/(s.module || 1.5)));
        for (let j=0; j<=n; j++) e.box(L0+(L1-L0)*j/n, G, .07, .09, roofY-G, .12, s.mullion || '#8d9597', 'paint');
      }
      if (s.fins && floors > 1) for (const u of s.finsAt || []) e.box(u*e.len, G, .18, .42, roofY-G+P, .42, s.fins, 'panel');
      // 난간
      e.quad(0, e.len, roofY, roofY+P, 0, s.parapetWall || ew, ef);
      e.box(e.len/2, roofY+P, .05, e.len+.1, .1, .34, o.coping || trim, 'paint');
      // 층을 덮는 큰 간판(학원, PC방, 병원 등)
      for (const b of s.banners || []) {
        const y = G + story*(b.f-2) + .25, h = story*(b.n || 1) - .5, u = (b.u0+b.u1)/2*e.len, w = (b.u1-b.u0)*e.len;
        e.box(u, y, .22, w, h, .14, b.paper || '#1f3f73', 'paint');
        letters(e, b.text, u, y+h/2, w*.9, h*.6, b.ink || '#ffffff', .25);
      }
      // 세로 간판(벽에 붙음)
      if (s.vsign) {
        const v = s.vsign, chars = [...v.text], y0 = G + story*(v.f0-2) + .3, y1 = G + story*(v.f1-1) - .3, step = (y1-y0)/chars.length;
        const w = v.w || 1.3, u = v.u*e.len;
        e.box(u, y0, .24, w, y1-y0, .2, v.paper || '#c8302e', 'paint');
        chars.forEach((ch, i) => letters(e, ch, u, y1-step*(i+.5), w*.8, Math.min(step*.78, w*.85), v.ink || '#fff', .27));
      }
    }
    kit.roof(c, roofY, o.roof || '#8f938f');
    for (const r of o.roofTop || []) c.box(r.x, roofY, r.z, r.w, r.h, r.d, r.col || wall, r.fin || 'paint');
    for (const [x, z, r=1.1, h=1.8, col='#d9dcd6'] of o.tanks || []) c.cylinder(x, roofY, z, r, h, col, 12);
    if (o.billboard) {
      // 옥상 광고 틀: 두 다리와 판
      const bb = o.billboard, y = roofY + (bb.lift || 1.2);
      for (const dx of [-bb.w*.35, bb.w*.35]) c.box(bb.x+dx, roofY, bb.z+.6, .18, bb.lift || 1.2, .18, '#5b5f61', 'paint');
      c.box(bb.x, y, bb.z, bb.w, bb.h, .3, bb.paper || '#f2efe6', 'paint');
      c.sign(bb.text, bb.x, y+bb.h/2, bb.z-.17, bb.w*.9, bb.h*.6, {paper:null, ink: bb.ink || '#c22'}, [0, -1]);
    }
    return {edges, G, story, roofY};
  }
  window.KaistGungWestBlock = block; // 다른 구역 비교용(공용 도구 후보)

  // ---------- 2회차 도구: 거리뷰 사진에 맞춘 구역별 입면 ----------
  // 비율과 u는 모두 바깥에서 벽을 볼 때 왼쪽 0부터 잰다(사진과 같은 방향).
  const isFlip = e => e.dir[0]*-e.n[1] + e.dir[1]*e.n[0] < 0;
  function lw(e) {
    const f = isFlip(e), L = e.len, m = u => f ? L-u : u;
    return {e, len: L, c: e.c, bear: e.bear,
      at: (u, y, o) => e.at(m(u), y, o),
      quad: (u0, u1, y0, y1, o, col, fin) => f ? e.quad(L-u1, L-u0, y0, y1, o, col, fin) : e.quad(u0, u1, y0, y1, o, col, fin),
      box: (u, y, o, w, h, d, col, fin) => e.box(m(u), y, o, w, h, d, col, fin),
      glass: (u, y, w, h, g, s, b) => e.glass(m(u), y, w, h, g, s, b),
      sign: (t, u, y, w, h, col, o) => e.sign(t, m(u), y, w, h, col, o)};
  }
  // 변의 a..b(왼쪽 기준 미터) 구간에만 벽을 채우고 창 구멍을 남긴다.
  function zoneWall(e, A, B, y0, y1, ops, wall, fin) {
    const f = isFlip(e), p = e.at(f ? e.len-B : A, 0, 0);
    const sub = kit.edgeTool(e.c, e.index, [p[0], p[2]], null, B-A, e.dir, e.n);
    kit.wallWithOpenings(sub, y0, y1, ops.map(q => Object.assign({}, q, {u: f ? B-q.u : q.u-A})), wall, fin);
  }
  // 간판 상자와 글자. a..b는 왼쪽 기준 미터, y는 아래 끝.
  function panel(w, a, b, y, h, text, paper, ink, out=.22, fill=.95) {
    if (paper) w.box((a+b)/2, y, out, b-a, h, .12, paper, 'paint');
    if (text) w.sign(text, (a+b)/2, y+h/2, (b-a)*.9, h*fill, {paper: null, ink}, out+.015);
  }
  // 같은 폭으로 나눈 칸 간판. items: [글자, 바탕, 글자색]
  function tiles(w, a, b, y, h, items, out=.22, gap=.06) {
    const s = (b-a)/items.length;
    items.forEach(([t, p, i], k) => panel(w, a+s*k+gap/2, a+s*(k+1)-gap/2, y, h, t, p, i, out));
  }
  // 세로 간판: 글자를 한 자씩 위에서 아래로
  function vpanel(w, u, y0, y1, wd, text, paper, ink, out=.5) {
    const ch = [...text], step = (y1-y0)/ch.length;
    if (paper) w.box(u, y0, out, wd, y1-y0, .18, paper, 'paint');
    ch.forEach((t, i) => w.sign(t, u, y1-step*(i+.5), wd*.95, Math.min(step*1.2, wd*1.2), {paper: null, ink}, out+.015));
  }
  // 밝은 진열창 한 칸(a..b 미터, 0..top). 안쪽 벽, 천장, 진열대, 포스터, 창틀. 공용 유리 셰이더는 불투명이라 쓰지 않는다.
  function litShop(w, a, b, top, o={}) {
    const D = o.depth || 1.6, W = b-a, lit = o.lit || '#efe4cb', frame = o.frame || '#2f3335';
    w.quad(a, b, 0, .32, 0, o.kick || '#3b3e40', 'paint');
    w.quad(a, b, .32, top, -D, lit, 'paint');
    w.box((a+b)/2, top-.04, -.02, W, .04, D-.04, o.ceil || '#f7f2e6', 'paint');
    w.box((a+b)/2, .3, -.02, W, .02, D-.04, o.floor || '#9b9188', 'paint');
    for (const u of [a+.04, b-.04]) w.box(u, .32, -.02, .08, top-.36, D-.04, o.side || lit, 'paint');
    // 진열대와 상품 띠(안쪽 벽 앞)
    const n = Math.max(1, Math.round(W/2.6)), goods = o.goods || ['#b8826a', '#d4b97a', '#8aa3b8'];
    for (let j=0; j<n; j++) {
      const u = a+W*(j+.5)/n, sw = W/n*.62;
      w.box(u, .32, -D+.45, sw, 1.45, .36, o.shelf || '#cdb89a', 'paint');
      w.box(u, 1.0, -D+.47, sw*.9, .3, .03, goods[j%goods.length], 'paint');
    }
    // 천장 조명 띠
    w.box((a+b)/2, top-.1, -D*.45, W*.8, .05, .25, '#fffbe8', 'paint');
    // 계산대
    if (o.counter !== false && W > 3) w.box(a+W*.75, .32, -.7, Math.min(2.2, W*.3), .95, .55, o.counterCol || '#5b4636', 'paint');
    for (const [u, col, h=1.1] of o.posters || []) w.box(a+u*W, .9, -.04, .7, h, .02, col, 'paint');
    // 창틀(세로 멀리언, 위 가로대, 문 위 가로대)
    const panes = Math.max(1, Math.round(W/(o.pane || 1.9)));
    for (let j=0; j<=panes; j++) w.box(a+W*j/panes, 0, .05, .08, top, .1, frame, 'paint');
    w.box((a+b)/2, top-.12, .05, W, .12, .1, frame, 'paint');
    w.box((a+b)/2, .28, .05, W, .06, .1, frame, 'paint');
    if (o.door != null) w.box(a+W*o.door, 2.25, .05, Math.min(1.9, W/panes), .07, .1, frame, 'paint');
  }
  // 한 채를 변별 구역(zone)으로 그린다.
  // o: floors, ground(1층 높이), parapet, wall, fin, trim, glass, roof, coping, parapetCol,
  //  sides:[{at(방위각), min, ground:[[a,b,종류,옵션]], upper:[[a,b,종류,옵션]], draw(w,k)}], other, roofTop, tanks, after(c,k)
  //  1층 종류: shop(밝은 진열창, text paper ink awning lit), lobby(어두운 유리 현관), open(주차 출입구 오목), wall
  //  위층 종류: punch(bays wr sill head sash frame), curtain(module band bandH mullion), ribbon(sill head module), louver, blank
  //  구역 옵션 from, to: 그 구역이 차지하는 층(1층 = 1, 기본 2..floors)
  function zoned(c, o) {
    const floors = o.floors || c.floors, H = c.height, P = o.parapet ?? 1.1, G = o.ground || 4.4;
    const story = floors > 1 ? (H-G-P)/(floors-1) : 0, roofY = G+story*(floors-1);
    const wall = o.wall || '#cfcac0', fin = o.fin || 'stone', trim = o.trim || '#bdbab3', glass = o.glass || '#4c6870';
    const fy = f => f <= 1 ? 0 : G+story*(f-2);
    const k = {G, story, roofY, P, fy, floors};
    const edges = sides(c);
    for (const e of edges) {
      const s = pick(o.sides, e) || o.other || {upper: [[0, 1, e.len > 4 ? 'punch' : 'blank', {}]]};
      const w = lw(e), L = e.len, ew = s.wall || wall, ef = s.fin || fin;
      // 1층
      for (const [a, b, kind, q={}] of s.ground || [[0, 1, 'wall', {}]]) {
        const A = a*L, B = b*L, zw = q.wall || s.base || ew, zf = q.fin || ef;
        if (B-A < .05) continue;
        if (kind === 'shop') {
          const sh = q.signH ?? 1.0, top = G-sh-.15;
          litShop(w, A+.05, B-.05, top, q);
          zoneWall(e, A, B, top, G, [], zw, zf);
          if (A+.05 > A) { w.quad(A, A+.05, 0, top, 0, zw, zf); w.quad(B-.05, B, 0, top, 0, zw, zf); }
          if (q.sign !== false) panel(w, A+.08, B-.08, top+.08, sh, q.text, q.paper || '#efede6', q.ink || '#222', .26, q.fill ?? .9);
          if (q.awning) {
            const y = top-.05, d = q.awningDepth || 1.1;
            e.c.face([w.at(A+.1, y+.45, .05), w.at(B-.1, y+.45, .05), w.at(B-.1, y, d), w.at(A+.1, y, d)], q.awning, 'paint');
            e.c.face([w.at(A+.1, y, d), w.at(B-.1, y, d), w.at(B-.1, y+.45, .05), w.at(A+.1, y+.45, .05)], q.awning, 'paint');
            w.box((A+B)/2, y-.25, d+.02, B-A-.2, .25, .03, q.awning, 'paint');
          }
        } else if (kind === 'lobby') {
          const dw = Math.min(q.doorW || 2.0, B-A-.4), dh = q.doorH || 2.5;
          zoneWall(e, A, B, 0, G, [{u: (A+B)/2, w: dw, sill: 0, head: dh}], zw, zf);
          w.glass((A+B)/2, 0, dw, dh, q.glass || '#2f3d42', 'pair');
          w.box((A+B)/2, dh, .06, dw+.2, .1, .12, q.frame || '#2b2e30', 'paint');
          if (q.canopy) w.box((A+B)/2, dh+.15, 1.2, dw+1.2, .18, 1.2, q.canopy, 'paint');
          if (q.text) panel(w, A+.15, B-.15, dh+.35, Math.min(.9, G-dh-.5), q.text, q.paper || '#2b2d30', q.ink || '#fff');
        } else if (kind === 'open') {
          const top = q.top || G-1.1;
          w.quad(A, B, 0, top, -(q.depth || 5), '#3a3b3c', 'paint');
          w.box((A+B)/2, top-.02, 0, B-A, .02, q.depth || 5, '#8e908c', 'paint');
          for (const u of [A, B]) w.box(u, 0, 0, .02, top, q.depth || 5, '#77797a', 'paint');
          zoneWall(e, A, B, top, G, [], zw, zf);
          if (q.text) panel(w, A+.3, B-.3, top+.12, G-top-.25, q.text, q.paper || '#55585c', q.ink || '#fff', .12);
        } else {
          zoneWall(e, A, B, 0, G, [], zw, zf);
        }
      }
      // 1층 위 띠
      if (s.belt !== false) w.box(L/2, G-.12, .08, L, .16, .14, s.beltColor || trim, 'paint');
      // 위층 구역
      for (const [a, b, kind, q={}] of s.upper || [[0, 1, 'punch', {}]]) {
        const A = a*L, B = b*L, zw = q.wall || ew, zf = q.fin || ef, gl = q.glass || s.glass || glass;
        const f0 = q.from || 2, f1 = q.to || floors;
        if (B-A < .05) continue;
        for (let f=f0; f<=f1; f++) {
          const y0 = fy(f), y1 = y0+story;
          if (kind === 'blank' || B-A < 1) { zoneWall(e, A, B, y0, y1, [], zw, zf); continue; }
          if (kind === 'curtain') {
            const bh = q.bandH ?? .4, band = q.band || zw;
            zoneWall(e, A, B, y0, y0+bh, [], band, q.bandFin || 'panel');
            const n = Math.max(1, Math.round((B-A)/(q.module || 1.4)));
            for (let j=0; j<n; j++) w.glass(A+(B-A)*(j+.5)/n, y0+bh, (B-A)/n, story-bh, gl, q.sash || 'single', false);
            continue;
          }
          if (kind === 'louver') {
            zoneWall(e, A, B, y0, y1, [], zw, zf);
            for (let j=0; j<4; j++) w.box((A+B)/2, y0+.6+j*.55, .06, (B-A)*.8, .06, .1, q.slat || '#9a9c9a', 'paint');
            continue;
          }
          let ops = [];
          if (kind === 'ribbon') {
            ops.push({u: (A+B)/2, w: B-A-(q.inset ?? .3), sill: story*(q.sill ?? .3), head: story*(q.head ?? .85)});
          } else {
            const n = q.bays || Math.max(1, Math.round((B-A)/3.4)), wr = q.wr ?? .55;
            for (let j=0; j<n; j++) ops.push({u: A+(B-A)*(j+.5)/n, w: (B-A)/n*wr, sill: story*(q.sill ?? .28), head: story*(q.head ?? .84)});
          }
          zoneWall(e, A, B, y0, y1, ops, zw, zf);
          for (const p of ops) {
            if (kind === 'ribbon') {
              const n = Math.max(1, Math.round(p.w/(q.module || 1.5)));
              for (let j=0; j<n; j++) w.glass(p.u-p.w/2+p.w*(j+.5)/n, y0+p.sill, p.w/n, p.head-p.sill, gl, q.sash || 'single', q.blinds ?? true);
            } else w.glass(p.u, y0+p.sill, p.w, p.head-p.sill, gl, q.sash || 'pair', q.blinds ?? true);
            if (q.frame) {
              const t = .12;
              w.box(p.u, y0+p.sill-t, .06, p.w+2*t, t, .1, q.frame, 'paint'); w.box(p.u, y0+p.head, .06, p.w+2*t, t, .1, q.frame, 'paint');
              w.box(p.u-p.w/2-t/2, y0+p.sill, .06, t, p.head-p.sill, .1, q.frame, 'paint'); w.box(p.u+p.w/2+t/2, y0+p.sill, .06, t, p.head-p.sill, .1, q.frame, 'paint');
            } else if (q.sills !== false) w.box(p.u, y0+p.sill-.08, .06, p.w+.14, .08, .12, trim, 'paint');
          }
        }
        if (kind === 'curtain' && f1 >= f0) {
          const n = Math.max(1, Math.round((B-A)/(q.module || 1.4))), y0 = fy(f0), y1 = fy(f1)+story;
          for (let j=0; j<=n; j++) w.box(A+(B-A)*j/n, y0, .07, .08, y1-y0, .12, q.mullion || '#6f7a80', 'paint');
        }
      }
      // 난간
      w.quad(0, L, roofY, roofY+P, 0, s.parapetCol || o.parapetCol || ew, s.parapetCol || o.parapetCol ? 'panel' : ef);
      w.box(L/2, roofY+P, .05, L+.1, .12, .34, o.coping || trim, 'paint');
      if (s.draw) s.draw(w, k);
    }
    kit.roof(c, roofY, o.roof || '#8f938f');
    for (const r of o.roofTop || []) c.box(r.x, roofY, r.z, r.w, r.h, r.d, r.col || wall, r.fin || 'paint');
    for (const [x, z, r=1.1, h=1.8, col='#d9dcd6'] of o.tanks || []) c.cylinder(x, roofY, z, r, h, col, 12);
    if (o.after) o.after(c, k, edges);
    return {edges, ...k};
  }
  const sideOf = (edges, bear) => edges.filter(e => turn(e.bear, bear) < 30).reduce((a, e) => !a || e.len > a.len ? e : a, null);

  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i+2), 16));
  const mix = (a, b, t) => '#'+rgb(a).map((v, i) => Math.round(v+(rgb(b)[i]-v)*t).toString(16).padStart(2, '0')).join('');
  // 거리뷰 기록 간판 띠 색
  const fascia = (osm, i, fallback) => window.KaistStreetElevations?.[osm]?.fasciaScan?.[1]?.[i]?.[2] || fallback;

  // ---------- 충남대 정문 오거리 남동쪽, 대학로 동쪽 길가(2회차: 거리뷰 사진 맞춤) ----------
  const ORANGE = '#d8612f', NCGLASS = '#3d6c90';
  // 누드캐슬빌딩, 대학로 90. 건축물대장 요약: 지상 9층. 사진 ks-gw-20(북쪽 정면), kaistside-023_108과 ks-gw-23(서쪽 대학로 면),
  // kaistside-010_204(북동쪽에서): 청색 유리 커튼월, 서쪽 면은 층마다 주황 띠, 모서리 주황 기둥, 주황 왕관 난간.
  area['osm:1314648778'] = {custom:true, style:'glass', wall:'#5f6870', roof:'#8c8f8b', glass:NCGLASS, floors:9, height:33.6, front:16,
    detail(c){ zoned(c, {floors:9, ground:4.6, parapet:1.6, wall:'#5f6870', fin:'panel', trim:'#c8c6c0', glass:NCGLASS, parapetCol:ORANGE, coping:'#b8532a',
      sides:[
        {at:16, ground:[[0,.43,'shop',{text:'MEGA COFFEE', paper:'#d8d5ce', ink:'#6f6040', awning:'#f0c22e', lit:'#f3dc86', goods:['#f2c94c','#e9e2cf','#b38b4d']}],
                        [.43,.78,'lobby',{wall:'#d7d5cf', doorW:2.4}], [.78,1,'wall',{wall:'#4f555c'}]],
          upper:[[0,1,'curtain',{module:1.38, band:'#33404a', bandH:.3, mullion:'#56626b'}]],
          draw(w, k){ const L = w.len, u = f => f*L;
            panel(w, u(.43), u(.6), 3.45, 1.0, 'NUDE CASTLE', '#df5a2c', '#f6efe4');
            panel(w, u(.43), u(.78), 2.55, .85, '매직 PC방 B1', '#e0443a', '#ffe14d', .3);
            panel(w, u(.6), u(.75), 3.45, 2.3, '사진', '#f3d23a', '#d22a2a', .3);
            panel(w, u(.11), u(.46), 5.0, 1.0, '국회의원 사무실', '#2a64c8', '#ffffff');
            panel(w, u(.78), u(.93), 3.6, 2.6, "L'Chayim 4F", '#f4f4f2', '#2a2a2a', .3);
            tiles(w, u(.17), u(.47), 8.4, .85, [['국회의원','#2a64c8','#fff'],['유성구','#2a64c8','#fff'],['사무실','#2a64c8','#fff']]);
            panel(w, u(.6), u(.73), 8.1, 2.1, '2F 감자유학', '#a4cde8', '#1f3f66');
            panel(w, u(.73), u(.92), 8.1, 2.4, '국회의원 2F', '#2a64c8', '#ffffff');
            w.box(u(.28), 9.75, .55, u(.38), .25, .6, '#8a3a2c', 'paint');
            panel(w, u(.17), u(.47), 10.05, .75, '영롱헤어 충대점', '#f3f1ea', '#333333');
            panel(w, u(.6), u(.92), 11.4, 2.8, '플레이박스', '#f6f6f4', '#222222');
            panel(w, u(.12), u(.5), 15.3, 1.0, '영롱헤어', '#c9a23a', '#3a2a14');
            vpanel(w, u(.955), 4.7, 10.2, 1.0, 'PC방', '#1f2a44', '#e8483a');
            vpanel(w, u(.955), 12.5, 20, 1.0, '사진', '#1f2a44', '#f3d23a');
            for (const x of [.3, L-.3]) w.box(x, 0, .12, .6, k.roofY+k.P, .5, ORANGE, 'panel');
            w.box(1.8, k.roofY+k.P, -.1, 3.6, 2.4, 3.4, ORANGE, 'panel'); }},
        {at:286, ground:[[0,.06,'wall',{wall:'#4f555c'}], [.06,.4,'shop',{text:'emart24', paper:'#3a3a3a', ink:'#f4c430', lit:'#f3f0e6'}],
                         [.4,.58,'shop',{text:'유부동', paper:'#aa5b50', ink:'#fff', lit:'#f1e2c8'}],
                         [.58,.76,'shop',{text:'PC CAFE', paper:'#2457b5', ink:'#fff', lit:'#dfe8f2', goods:['#3d6fc0','#d8dde3']}],
                         [.76,1,'open',{text:'누드캐슬  P 주차장', paper:'#55585c', ink:'#fff', top:3.1}]],
          upper:[[0,1,'curtain',{module:1.42, band:ORANGE, bandH:.85, mullion:'#56626b'}]],
          draw(w, k){ const L = w.len, u = f => f*L;
            w.box(u(.735), 4.72, .2, u(.47), .26, .12, '#2a64c8', 'paint');
            tiles(w, u(.5), u(.97), 5.0, 1.25, [['사진','#f2d13a','#d02a2a'],['여권','#f2d13a','#1f3f73'],['증명','#f2d13a','#1f3f73'],['프로필','#f2d13a','#1f3f73'],['면허','#f2d13a','#1f3f73']]);
            tiles(w, u(.2), u(.45), 5.0, 1.0, [['강남유학','#f7e9ee','#c2245a'],['2층','#f7e9ee','#c2245a']]);
            panel(w, u(.45), u(.85), 6.55, .55, '스튜디오 나무', '#2d2f36', '#f3efe6');
            panel(w, u(.2), u(.42), 8.6, 1.3, '플레이박스', '#f6f6f4', '#222222');
            panel(w, u(.55), u(.95), 12.0, 1.7, "L'Chayim STUDY CAFE 4F", '#2b3a55', '#e8ecf2');
            panel(w, u(.6), u(.85), 15.55, .6, 'SPACE 5F', '#2f8f4a', '#ffffff');
            vpanel(w, u(.975), 8, 16, .9, '스터디카페', '#f5f5f3', '#2a64c8');
            for (const x of [.3, L-.3]) w.box(x, 0, .12, .6, k.roofY+k.P, .5, ORANGE, 'panel'); }},
        {at:106, ground:[[0,1,'wall',{}]], upper:[[0,1,'curtain',{module:1.42, band:ORANGE, bandH:.85}]]},
        {at:196, ground:[[0,1,'wall',{}]], upper:[[0,1,'blank',{}]]}],
      roofTop:[{x:3, z:18, w:5, h:3.2, d:6, col:'#9b9a96'}], tanks:[[-4, 22]] }); }};

  // 캠퍼스힐. 사진 ks-gw-21(북쪽 정면), kaistside-010_204: 밝은 회색 석재, 가운데 유리 커튼월과 흰 가로 루버,
  // 오른쪽 위로 빨간 발코니 상자, 서쪽 끝 청록 유리 원통 계단실, 1층 써브웨이.
  area['osm:1314648779'] = {custom:true, style:'stone', wall:'#c9c6bf', roof:'#8c8f8b', glass:'#4a7d86', floors:8, height:29.4, front:18,
    detail(c){ zoned(c, {floors:8, ground:4.5, parapet:1.1, wall:'#c9c6bf', fin:'stone', trim:'#e1dfda', glass:'#4a7d86',
      sides:[
        {at:18, ground:[[0,.66,'shop',{text:'SUBWAY', paper:'#1e5a39', ink:'#f6f4ec', lit:'#efe6cf', frame:'#2f6b47', goods:['#f2c94c','#2f6b47','#d8c9a8']}],
                        [.66,.82,'lobby',{wall:'#b5b2ab', doorW:1.6}], [.82,1,'wall',{wall:'#b5b2ab'}]],
          upper:[[0,.16,'punch',{bays:1, wr:.45, frame:'#8f8c86'}], [.16,.58,'curtain',{module:1.4, band:'#dcdad4', bandH:.55}],
                 [.58,.82,'punch',{bays:1, wr:.45}], [.82,1,'blank',{}]],
          draw(w, k){ const L = w.len, u = f => f*L;
            for (const x of [u(.004)+.2, u(.66)-.2]) w.box(x, 0, .25, .4, 4.3, .3, '#2f6b47', 'paint');
            panel(w, u(.66), u(.84), 3.35, .95, '씅튜브탁구클럽', '#6c4bc4', '#ffffff');
            w.box(u(.75), 4.6, .1, u(.18), 3.8, .12, '#e7e6e2', 'paint');
            panel(w, u(.67), u(.83), 4.9, .75, '2F 관리형독학관', '#ece6f0', '#5a3b6e');
            panel(w, u(.67), u(.83), 6.0, .6, '웨딩플래너', '#d9c08f', '#3a2a14');
            panel(w, u(.67), u(.83), 7.05, .75, '7F 체력센터', '#f4f4f2', '#c22a2a');
            for (let f=3; f<=8; f++) w.box(u(.71), k.fy(f)+.15, 1.0, 2.2, 1.3, 1.0, '#b6533e', 'paint');
            for (let f=3; f<=6; f++) w.box(u(.37), k.fy(f)+1.55, .35, u(.42), .08, .35, '#f2f2ee', 'paint');
            w.sign('X GYM', u(.36), k.fy(3)+1.6, u(.3), 1.0, {paper:null, ink:'#d8323c'}, .1);
            panel(w, u(.14), u(.36), k.fy(8)+.4, .9, '전기학원', '#f4f4f2', '#1f3f73');
            // 서쪽 끝 청록 유리 원통 계단실(난간보다 2.5m 높다)
            const [x, , z] = w.at(u(.91), 0, .3), top = k.roofY+k.P+2.5;
            c.cylinder(x, 0, z, 1.45, top, '#3e8a8c', 16);
            for (let y=4.5; y<top; y+=k.story) c.cylinder(x, y-.06, z, 1.5, .12, '#cfd8d6', 16);
            c.cylinder(x, top, z, 1.55, .25, '#cfd8d6', 16); }},
        {at:108, ground:[[0,1,'wall',{}]], upper:[[0,1,'punch',{bays:8, wr:.5}]]},
        {at:288, ground:[[0,1,'wall',{}]], upper:[[0,1,'blank',{}]]}],
      other:{ground:[[0,1,'wall',{}]], upper:[[0,1,'blank',{}]]},
      roofTop:[{x:-2, z:24, w:4.5, h:3.2, d:5, col:'#a3a19b'}], tanks:[[3, 27, 1.2, 2]] }); }};

  // 리더스빌딩(궁동 482-2). 사진 ks-gw-23(대학로 서쪽에서 정면), kaistside-024_18: 8층(7F 학원 간판), 왼쪽 회색 석재 기둥에 낱창,
  // 오른쪽 넓은 유리 커튼월에 학원, 사진관, 부동산 간판이 층마다 붙어 있다.
  area['osm:addr-3020012200104820002010453'] = {custom:true, style:'glass', wall:'#d0cdc6', roof:'#8c8f8b', glass:'#5d86a3', floors:8, height:29.0, front:288,
    detail(c){ zoned(c, {floors:8, ground:4.4, parapet:1.0, wall:'#d0cdc6', fin:'stone', trim:'#e4e2dd', glass:'#5d86a3',
      sides:[
        {at:288, ground:[[0,.07,'wall',{wall:'#3d3f43'}], [.07,.32,'lobby',{wall:'#2f3033', doorW:1.8}],
                         [.32,.5,'shop',{text:'유학네트', paper:'#e0602c', ink:'#fff', lit:'#eef0ec'}],
                         [.5,.97,'shop',{sign:false, lit:'#eef0ec', goods:['#d8dde3','#9fb3c8'], counter:true}], [.97,1,'wall',{}]],
          upper:[[0,.07,'punch',{wall:'#3d3f43', bays:1, wr:.45, sills:false}], [.07,.25,'punch',{bays:1, wr:.5, frame:'#3a3d40'}],
                 [.25,.43,'curtain',{module:1.3, band:'#2f3a48', bandH:1.0, glass:'#4f6f86'}],
                 [.43,.97,'curtain',{module:1.25, band:'#ecebe7', bandH:.42}], [.97,1,'blank',{}]],
          draw(w, k){ const L = w.len, u = f => f*L, F = k.fy;
            panel(w, u(.07), u(.31), 2.85, 1.0, '리더스 LEADERS', '#2a2b2e', '#d9c9a3', .26);
            panel(w, u(.07), u(.31), 3.95, .45, '대전정보처리학원 7F', '#f0ece2', '#7a2a2a', .26);
            panel(w, u(.46), u(.97), 4.6, .95, '부동산중개법인 전속매매', '#f5d63b', '#1d1d1d');
            w.box(u(.715), 5.6, .22, u(.51), .32, .12, '#2d55b0', 'paint');
            panel(w, u(.46), u(.97), 5.95, 1.05, '현위치 건물 전체 급매', '#f5d63b', '#d42a2a');
            tiles(w, u(.46), u(.97), F(3)+.35, .95, [['사진','#7a3fb5','#fff'],['증명 여권','#2d4fb5','#fff'],['Studio','#2d4fb5','#fff'],['온수','#2d4fb5','#fff']]);
            panel(w, u(.46), u(.97), F(4)+.15, .4, '사진  Studio 온수', '#2c2e36', '#e8e8e8');
            tiles(w, u(.46), u(.97), F(5)+.45, .95, [['인투','#f7f7f5','#1f3f8f'],['학원','#f7f7f5','#1f3f8f'],['토익','#f7f7f5','#1f3f8f'],['토플','#f7f7f5','#1f3f8f']]);
            tiles(w, u(.46), u(.97), F(7)+.5, 1.05, [['어학','#e8843a','#fff'],['연수','#e8843a','#fff'],['유학','#e8843a','#fff']]);
            panel(w, u(.08), u(.24), F(2)+.5, 1.1, '부동산', '#f2d13a', '#1f3f73');
            panel(w, u(.08), u(.24), F(4)+.9, .8, '인투어학원 4F', '#1f2f66', '#ffffff');
            panel(w, u(.08), u(.24), F(5)+1.0, .7, '대전컴퓨터학원 5F', '#f4f4f2', '#c22a2a'); }},
        {at:18, ground:[[0,1,'wall',{}]], upper:[[0,1,'blank',{}]]},
        {at:198, ground:[[0,1,'wall',{}]], upper:[[0,1,'punch',{bays:5, wr:.4}]]}],
      other:{ground:[[0,1,'wall',{}]], upper:[[0,1,'punch',{bays:4, wr:.4}]]}, tanks:[[0, 16, 1, 1.6]] }); }};

  // 포커스타운. 사진 kaistside-024_108(대학로 맞은편에서 정면), kaistside-023_198: 1, 2층은 흰 석재 기단, 3~8층 청색 유리 커튼월과 청색 띠,
  // 가운데 왼쪽에 회색 루버 기둥, 홍쌤어학원 띠 간판. 1층은 은행, cm, FOCUSTOWN 현관, LENS ME, 빽다방, 던킨.
  area['osm:1314648786'] = {custom:true, style:'glass', wall:'#e2e0da', roof:'#8c8f8b', glass:'#4a7fa8', floors:8, height:29.4, front:287,
    detail(c){ zoned(c, {floors:8, ground:4.5, parapet:1.1, wall:'#e2e0da', fin:'stone', trim:'#f0efeb', glass:'#4a7fa8',
      sides:[
        {at:287, ground:[[0,.13,'shop',{text:'약국', paper:'#f4f4f2', ink:'#2a6a3a', lit:'#eef2f0'}],
                         [.13,.25,'shop',{text:'은행', paper:'#f4f4f2', ink:'#2a4a8a', lit:'#eef0f2', goods:['#d8dde3']}],
                         [.25,.38,'shop',{text:'cm', paper:'#2a5bc0', ink:'#fff', awning:'#2a5bc0', lit:'#e8eef6'}],
                         [.38,.57,'lobby',{wall:'#232427', doorW:2.6, text:'FOCUSTOWN', paper:'#232427', ink:'#d8d8d8'}],
                         [.57,.67,'shop',{text:'LENS ME', paper:'#1f2a5a', ink:'#fff', lit:'#f2eef0'}],
                         [.67,.77,'shop',{text:'빽다방', paper:'#f5d02e', ink:'#1a2b5a', awning:'#f5c518', lit:'#f6e7a6'}],
                         [.77,.97,'shop',{text:'DUNKIN', paper:'#ecebe7', ink:'#f36f21', lit:'#f6e3d6', goods:['#f36f21','#d6338a','#f2c94c']}], [.97,1,'wall',{}]],
          upper:[[0,1,'punch',{from:2, to:2, bays:6, wr:.8, sill:.2, head:.9, sash:'single'}],
                 [0,.44,'curtain',{from:3, module:1.5, band:'#2f6fae', bandH:.7, glass:'#4a7fa8'}],
                 [.44,.56,'louver',{from:3, wall:'#c9ccce', slat:'#8d9194'}],
                 [.56,.98,'curtain',{from:3, module:1.5, band:'#2f6fae', bandH:.7, glass:'#4a7fa8'}], [.98,1,'blank',{from:3}]],
          draw(w, k){ const L = w.len, u = f => f*L, F = k.fy;
            panel(w, u(.4), u(.55), F(2)+.1, .6, '주칫수', '#f4f4f2', '#2a3a6a');
            panel(w, u(.4), u(.56), F(2)+.85, .45, '스터디카페 6F', '#1f2f5a', '#ffffff');
            panel(w, u(.4), u(.56), F(2)+1.4, .45, '대전예술아카데미', '#1f2f5a', '#ffffff');
            panel(w, u(.6), u(.95), F(3)+.05, .6, '피트니스  PT 상담', '#2a2b2e', '#f4f4f2');
            panel(w, u(.04), u(.4), F(5)+.1, .65, '홍쌤어학원', '#2a6fd0', '#ffffff');
            w.box(u(.22), F(6)+.3, .12, u(.36), 1.6, .06, '#eef2f5', 'paint');
            panel(w, u(.12), u(.36), F(6)+1.95, .45, '헬스앤짐', '#2a2b2e', '#8fe08f');
            for (let f=3; f<=8; f++) for (const [a, b] of [[0, .44], [.56, .98]]) w.box(u((a+b)/2), F(f)+2.1, .35, u(b-a), .06, .35, '#cfd6db', 'paint'); }},
        {at:17, min:15, ground:[[0,1,'wall',{}]], upper:[[0,1,'punch',{bays:5, wr:.5}]]}],
      other:{ground:[[0,1,'wall',{}]], upper:[[0,1,'punch',{bays:3, wr:.4}]]},
      roofTop:[{x:0, z:14, w:5.5, h:3.3, d:6, col:'#9b9a94'}], tanks:[[6, 20]] }); }};

  // 베스트탑빌딩, 대학로 84(지상 6층). 사진 kaistside-024_108(정면), ks-gw-24(뒤 골목 면): 회색 석재, 가운데 유리,
  // 1층 할리스커피 흰 차양 띠와 빨간 문, 2층 PC토랑 노란 현수막.
  const bestTop = (hollysText) => ({ground:[[0,.15,'lobby',{wall:'#c9c6bf', doorW:1.4}],
      [.15,.88,'shop',{text:hollysText, paper:'#f4f4f2', ink:'#b51f2e', lit:'#efdcc0', posters:[[.5,'#c42a2a',2.0]], goods:['#7a4a2a','#e8dcc4']}], [.88,1,'wall',{}]],
    upper:[[0,.18,'punch',{bays:1, wr:.45}], [.18,.85,'curtain',{module:1.35, band:'#cfd3d4', bandH:.3, glass:'#5b8a9e'}], [.85,1,'blank',{}]]});
  area['osm:1314648790'] = {custom:true, style:'stone', wall:'#c6c3bc', roof:'#8c8f8b', glass:'#5b8a9e', floors:6, height:22.6, front:288,
    detail(c){ zoned(c, {floors:6, ground:4.3, parapet:1.0, wall:'#c6c3bc', fin:'stone', trim:'#dddbd5', glass:'#5b8a9e',
      sides:[
        Object.assign(bestTop('HOLLYS COFFEE'), {at:288, draw(w, k){ const L = w.len, u = f => f*L, F = k.fy;
          w.box(u(.515), 3.3, 1.0, u(.75), .22, 1.0, '#f4f4f2', 'paint');
          tiles(w, u(.2), u(.72), F(2)+.4, 1.2, [['PC토랑','#f6f6f2','#d22a2a'],['PC방 맛집','#f5d63b','#1d1d1d']]);
          panel(w, u(.2), u(.42), F(3)+.5, .9, '스터디카페', '#7cc04a', '#ffffff');
          vpanel(w, u(.93), F(2), F(4)+1, .8, 'PC토랑', '#f4f4f2', '#d22a2a'); }}),
        Object.assign(bestTop('HOLLYS COFFEE'), {at:107, draw(w, k){ const L = w.len, u = f => f*L, F = k.fy;
          panel(w, u(.1), u(.62), F(2)+.3, 1.5, 'PC토랑 2F  200석', '#f5d63b', '#1d1d1d'); }}),
        {at:17, ground:[[0,1,'wall',{}]], upper:[[0,1,'punch',{bays:7, wr:.45}]]},
        {at:197, ground:[[0,1,'wall',{}]], upper:[[0,1,'punch',{bays:7, wr:.45}]]}],
      roofTop:[{x:0, z:20, w:4, h:3, d:5, col:'#bbb6ab'}], tanks:[[-4, 25]] }); }};

  // 인산빌딩. 사진 kaistside-024_108(정면), ks-gw-25(뒤 골목 면): 밝은 화강석 판, 금색 창틀의 넓은 창, 붉은 화강석 기단,
  // 1층 kt와 스타벅스, 2층 골프존파크(초록 창 시트), 위층 스터디룸, WORKNPLAY, FULLSTUDY.
  const insanSide = (at, front) => ({at, ground: front
      ? [[0,.45,'shop',{text:'kt', paper:'#46484c', ink:'#ffffff', lit:'#eef0f2', goods:['#d8dde3','#e8483a']}], [.45,.55,'lobby',{wall:'#7a3b34', doorW:1.6}],
         [.55,1,'shop',{text:'STARBUCKS', paper:'#2a2a2a', ink:'#ffffff', lit:'#ecd9b8', goods:['#1e6b4a','#7a4a2a','#e8dcc4']}]]
      : [[0,.4,'wall',{wall:'#7a3b34'}], [.4,.6,'lobby',{wall:'#7a3b34', doorW:2.0}], [.6,1,'shop',{text:'STARBUCKS', paper:'#7a3b34', ink:'#ffffff', lit:'#ecd9b8'}]],
    beltColor:'#7a3b34',
    upper:[[0,1,'punch',{bays:4, wr:.62, sill:.25, head:.82, sash:'triple', frame:'#b99a4a', glass:'#6aa0a8'}]],
    draw(w, k){ const L = w.len, u = f => f*L, F = k.fy;
      for (const x of [.25, .5, .75]) w.box(u(x), 4.3, .1, .5, k.roofY-4.3, .2, '#b8b4ac', 'stone');
      for (const j of [2, 3]) w.box(L*(j+.5)/4, F(2)+k.story*.25, .02, L/4*.62, k.story*.57, .02, '#2f8f4a', 'paint');
      panel(w, u(.55), u(.98), F(3)-.75, .6, 'GOLFZON PARK', null, '#2f5a3a', .12);
      panel(w, u(.55), u(.98), F(4)+2.7, .55, '스터디룸', '#1f3f8f', '#ffffff', .12);
      panel(w, u(.55), u(.98), F(5)+2.7, .55, 'WORKNPLAY', null, '#2a2a2a', .12);
      panel(w, u(.55), u(.98), F(6)+2.7, .55, 'FULLSTUDY', null, '#2a2a2a', .12);
      if (!front) vpanel(w, u(.03), F(2), F(7)+2, .9, 'FULLSTUDY', '#1d1d1d', '#ffffff'); }});
  area['osm:1314648789'] = {custom:true, style:'stone', wall:'#c9c5bd', roof:'#8c8f8b', glass:'#6aa0a8', floors:7, height:25.6, front:287,
    detail(c){ zoned(c, {floors:7, ground:4.4, parapet:1.0, wall:'#c9c5bd', fin:'stone', trim:'#dcd8d0', glass:'#6aa0a8',
      sides:[insanSide(287, true), insanSide(107, false),
        {at:197, ground:[[0,1,'wall',{}]], upper:[[0,1,'punch',{bays:6, wr:.5, frame:'#b99a4a'}]]},
        {at:17, ground:[[0,1,'wall',{}]], upper:[[0,1,'punch',{bays:6, wr:.5, frame:'#b99a4a'}]]}],
      roofTop:[{x:3, z:20, w:4.5, h:3, d:5, col:'#bdb9b1'}], tanks:[[-4, 22]] }); }};

  // 티엔에스(오거리 남동쪽, 캠퍼스힐 동쪽). 지도 3층이었으나 사진 ks-gw-21, kaistside-010_204에서 7층 높이의 밝은 회색 석재와 청록 유리 건물.
  // 1층 CU(사진 ks-gw-21 왼쪽), 남쪽 면 1층 보라색 (주)비오티엔에스 간판(ks-gw-28 왼쪽).
  area['osm:1314648780'] = {custom:true, style:'stone', wall:'#d1cec7', roof:'#8c8f8b', glass:'#5f9e9c', floors:7, height:25.0, front:25,
    detail(c){ zoned(c, {floors:7, ground:4.2, parapet:1.0, wall:'#d1cec7', fin:'stone', trim:'#e6e4df', glass:'#5f9e9c',
      sides:[
        {at:25, ground:[[0,.62,'shop',{text:'CU', paper:'#6b3fa0', ink:'#ffffff', lit:'#eef0ea', goods:['#6b3fa0','#8cc63f','#e8483a']}], [.62,1,'lobby',{}]],
          upper:[[0,.2,'punch',{bays:1, wr:.45}], [.2,.8,'curtain',{module:1.4, band:'#d9d7d1', bandH:.8}], [.8,1,'punch',{bays:1, wr:.45}]]},
        {at:205, ground:[[0,.55,'shop',{text:'(주)비오티엔에스', paper:'#6b3fa0', ink:'#ffffff', lit:'#eeeaf2'}], [.55,1,'shop',{text:'bb TNS', paper:'#f4f4f2', ink:'#3a3a8a'}]],
          upper:[[0,1,'ribbon',{sill:.32, head:.85, module:1.6}]]}],
      other:{ground:[[0,1,'wall',{}]], upper:[[0,1,'punch',{bays:4, wr:.5}]]}, tanks:[[0, 10]] }); }};

  // ---------- 한밭대로 남쪽 뒷길(오거리 동쪽) ----------
  // 몽마르뜨빌딩. 사진 ks-gw-28(남쪽 골목에서 북쪽을 봄): 베이지 석재 6층, 1층 아치 창의 CAFE PROFILE, 3층 FORESTUDY CAFE 띠,
  // 맨 위 다문화가족사랑회 흰 간판. 사진에 찍힌 면은 남쪽(방위 203)이다. 한밭대로 쪽(23)은 사진이 없어 1회차대로 둔다.
  area['osm:1314648781'] = {custom:true, style:'stone', wall:'#d8c8b0', roof:'#8c8f8b', glass:'#4f6f74', floors:6, height:21.6, front:203,
    detail(c){ zoned(c, {floors:6, ground:4.4, parapet:1.0, wall:'#d8c8b0', fin:'stone', trim:'#ece3d4', glass:'#4f6f74',
      sides:[
        {at:203, ground:[[0,.07,'wall',{}], [.07,.86,'shop',{text:'CAFE PROFILE', paper:'#f4f2ee', ink:'#3a2a1d', lit:'#efdcbc', pane:3.7, goods:['#c9a26b','#f2e8d4']}],
                         [.86,1,'lobby',{doorW:1.4}]],
          upper:[[0,1,'punch',{bays:3, wr:.62, sill:.25, head:.85, frame:'#bfae94'}]],
          draw(w, k){ const L = w.len, u = f => f*L, F = k.fy;
            // 1층 아치 창 세 칸: 진열창 위쪽 모서리를 벽색 반원 테두리로 덮는다
            const top = k.G-1.0-.15;
            for (let j=0; j<3; j++) {
              const a = u(.07)+(u(.86)-u(.07))*j/3, b = a+(u(.86)-u(.07))/3, m = (a+b)/2;
              const R = (b-a)/2, cy = top-R*.8;
              for (const side of [-1, 1]) {
                // 모서리에서 부채꼴로: 모서리, 기둥 위, 호, 가운데 꼭대기
                const pts = [w.at(m+side*R, top, .1), w.at(m+side*R, cy, .1)];
                for (let i=1; i<=6; i++) { const t = i/6*Math.PI/2; pts.push(w.at(m+side*R*Math.cos(t), cy+R*.8*Math.sin(t), .1)); }
                w.c.face(pts, '#d8c8b0', 'stone'); w.c.face(pts.slice().reverse(), '#d8c8b0', 'stone');
              }
              w.box(m, top+.02, .2, b-a, .3, .2, '#cdb89a', 'stone');
            }
            panel(w, u(.08), u(.9), F(3)+.1, .75, 'FORESTUDY CAFE', '#2e2f33', '#ffffff');
            panel(w, u(.2), u(.85), F(6)+2.0, .7, '다문화가족사랑회', '#f4f4f2', '#2a4a7a'); }},
        {at:23, ground:[[.04,.98,'shop',{text:'하늘통신', paper:'#1f5fae', ink:'#fff'}]], upper:[[0,1,'punch',{bays:4, wr:.6}]]}],
      other:{ground:[[0,1,'wall',{}]], upper:[[0,1,'punch',{bays:4, wr:.45}]]}, tanks:[[0, 10]] }); }};

  // 남양빌딩. 사진 ks-gw-29(남쪽에서): 6층, 왼쪽 흰 계단실 루버, 오른쪽 청색 유리 커튼월, 맨 위 빨간 포트리스어학원 현수막,
  // 1층 회색 셔터와 붉은 화강석 기둥. 찍힌 면은 남쪽(203).
  area['osm:1314648794'] = {custom:true, style:'glass', wall:'#e3e1dc', roof:'#8c8f8b', glass:'#5b8bb0', floors:6, height:21.8, front:203,
    detail(c){ zoned(c, {floors:6, ground:4.2, parapet:1.0, wall:'#e3e1dc', fin:'stone', trim:'#efeeea', glass:'#5b8bb0',
      sides:[
        {at:203, ground:[[0,.22,'lobby',{wall:'#8a4e45', doorW:1.5}], [.22,1,'wall',{wall:'#9fa3a5', fin:'corrugated'}]],
          upper:[[0,.22,'louver',{slat:'#b9bbb9'}], [.22,1,'curtain',{module:1.3, band:'#e3e1dc', bandH:.35}]],
          draw(w, k){ const L = w.len, u = f => f*L, F = k.fy;
            for (const x of [u(.22), u(.6), u(.99)]) w.box(x, 0, .2, .5, 4.2, .3, '#8a4e45', 'stone');
            panel(w, u(.26), u(.98), F(6)+.35, .45, '1대1 성인 영어 어학 시험 전문', '#d8302e', '#ffffff');
            panel(w, u(.26), u(.98), F(6)+.85, 1.0, '포트리스어학원', '#d8302e', '#ffffff'); }},
        {at:23, ground:[[0,.38,'shop',{text:'', paper:'#c4beb6'}], [.38,1,'shop',{text:'에스제이', paper:'#c4beb6', ink:'#1c3b6a'}]], upper:[[0,1,'punch',{bays:3, wr:.66}]]}],
      other:{ground:[[0,1,'wall',{}]], upper:[[0,1,'punch',{bays:5, wr:.45}]]}, tanks:[[0, 12]] }); }};

  // 행복공간(궁동 487-2). 사진 ks-gw-30(남쪽에서): 6층 밝은 회갈색 타일, 1층 필로티 주차 입구 위 진회색 띠에 행복공간 글자.
  area['osm:addr-3020012200104870002000001'] = {custom:true, style:'stone', wall:'#cdc8bf', roof:'#8c8f8b', glass:'#4c6368', floors:6, height:20.0, front:201,
    detail(c){ zoned(c, {floors:6, ground:3.6, parapet:1.0, wall:'#cdc8bf', fin:'stone', trim:'#e1ddd4', glass:'#5f8c90',
      sides:[
        {at:201, ground:[[0,.12,'wall',{}], [.12,.86,'open',{text:'행복공간', paper:'#5a5d61', ink:'#d8c79a', top:2.7, depth:6}], [.86,1,'lobby',{doorW:1.3, doorH:2.3}]],
          upper:[[0,1,'punch',{bays:4, wr:.38, sill:.3, head:.78, frame:'#e6e3dc'}]]}],
      other:{ground:[[0,1,'wall',{}]], upper:[[0,1,'punch',{bays:4, wr:.4}]]}, tanks:[[0, 10]] }); }};

  // ---------- 대학로 서쪽 길가 ----------
  // 파인빌딩과 드림빌딩. 사진 ks-gw-26(대학로 동쪽에서 서쪽), kaistside-023_198, 023_288: 대학로 서쪽 오거리 모서리는
  // 9층 높이의 흰 타일 건물 하나로 보인다(지도 윤곽은 파인, 드림 둘로 나뉘어 있어 같은 외장으로 둘 다 올린다).
  // 정면은 층마다 넓은 띠창과 학원, PC방 간판, 북쪽 끝 세로 청색 유리, 옥상 십자가. 오거리 쪽 북면은 작은 낱창.
  const PINE = '#e6e4df';
  area['osm:1314648763'] = {custom:true, style:'stone', wall:PINE, roof:'#8c8f8b', glass:'#4f6f80', floors:9, height:32.5, front:104,
    detail(c){ zoned(c, {floors:9, ground:4.5, parapet:1.0, wall:PINE, fin:'stone', trim:'#f2f1ee', glass:'#4f6f80',
      sides:[
        {at:104, ground:[[0,.18,'lobby',{wall:'#2c2d30', doorW:1.4}], [.18,.82,'shop',{text:'오일내', paper:'#f3d3df', ink:'#b0204a', lit:'#f2ece6'}],
                         [.82,1,'shop',{text:'', paper:'#2a2b2e', lit:'#eef0ea'}]],
          upper:[[0,1,'ribbon',{sill:.22, head:.85, module:1.3}]],
          draw(w, k){ const L = w.len, u = f => f*L, F = k.fy;
            panel(w, u(.05), u(.95), F(2)+.15, .75, '벨크로PC방', '#2a2a2e', '#f2d13a');
            panel(w, u(.1), u(.9), F(3)+.1, .75, '다나 서비스센터 3F', '#f4f4f2', '#c22a2a');
            panel(w, u(.15), u(.85), F(4)+.1, .7, 'CCC', '#2d4c8c', '#ffffff');
            panel(w, u(.1), u(.9), F(6)+.1, .7, '더프로 6F', '#2a2a2e', '#ffffff');
            panel(w, u(.1), u(.9), F(7)+.1, .7, '인테리어 7F', '#f4f4f2', '#2a4a7a'); }},
        {at:20, ground:[[0,1,'wall',{}]], upper:[[0,1,'blank',{}]]}],
      other:{ground:[[0,1,'wall',{}]], upper:[[0,1,'punch',{bays:3, wr:.35}]]}, tanks:[[0, 6]] }); }};
  area['osm:1314648762'] = {custom:true, style:'stone', wall:PINE, roof:'#8c8f8b', glass:'#4f6f80', floors:9, height:32.5, front:109,
    detail(c){ zoned(c, {floors:9, ground:4.5, parapet:1.0, wall:PINE, fin:'stone', trim:'#f2f1ee', glass:'#4f6f80',
      sides:[
        {at:109, ground:[[0,.6,'shop',{text:'', paper:'#f4f4f2', lit:'#eef0ea'}], [.6,1,'shop',{text:'', paper:'#2a2b2e', ink:'#fff'}]],
          upper:[[0,.8,'ribbon',{sill:.22, head:.85, module:1.3}], [.8,1,'curtain',{module:1.2, glass:'#3d6f9a', band:'#3d6f9a', bandH:.15}]],
          draw(w, k){ const L = w.len, u = f => f*L, F = k.fy;
            panel(w, u(.05), u(.78), F(5)+.1, .7, '에헤스인테리어 6F', '#2a2a2e', '#ffffff');
            const x = u(.9); w.box(x, k.roofY+k.P, -.3, .3, 4.0, .3, '#e8e8e6', 'paint'); w.box(x, k.roofY+k.P+2.7, -.3, 1.6, .3, .3, '#e8e8e6', 'paint'); }},
        {at:19, ground:[[0,.5,'shop',{text:'', paper:'#f4f4f2', lit:'#eef0ea'}], [.5,1,'wall',{}]],
          upper:[[0,.12,'curtain',{module:1.2, glass:'#3d6f9a', band:'#3d6f9a', bandH:.15}], [.12,1,'punch',{bays:6, wr:.32, sill:.35, head:.75}]],
          draw(w, k){ w.box(w.len*.6, 0, .15, .15, k.roofY, .15, '#a9a9a6', 'paint'); }},
        {at:199, ground:[[0,1,'wall',{}]], upper:[[0,1,'blank',{}]]}],
      other:{ground:[[0,1,'wall',{}]], upper:[[0,1,'punch',{bays:4, wr:.32}]]}, tanks:[[0, 8]] }); }};

  // 대학로 동쪽, 인산빌딩 남쪽 3층 벽돌 상가(osm 1314648792). 사진 kaistside-025_107(대학로 서쪽에서 동쪽을 봄): 진갈색 벽돌, 위층 띠창,
  // 1층 중식당 燕來春 간판과 빨간 차양. 찍힌 면은 대학로 쪽(288).
  area['osm:1314648792'] = {custom:true, style:'brick', wall:'#5b4038', roof:'#6f8d72', glass:'#4c6368', floors:3, height:11.6, front:288,
    detail(c){ zoned(c, {floors:3, ground:4.0, parapet:.9, wall:'#5b4038', fin:'brick', trim:'#d9d2c6', glass:'#4c6368', roof:GREEN_ROOF,
      sides:[
        {at:288, ground:[[0,.5,'shop',{text:'燕來春', paper:'#3a2a24', ink:'#e8c86a', awning:'#b8322a', lit:'#f0dcc0', goods:['#b8322a','#e8c86a']}],
                         [.5,.62,'lobby',{wall:'#4a3530', doorW:1.4}], [.62,1,'shop',{text:'', paper:'#3a2a24', lit:'#eee6d6'}]],
          upper:[[0,1,'ribbon',{sill:.3, head:.82, module:1.4, inset:1.0}]]}],
      other:{ground:[[0,1,'wall',{}]], upper:[[0,1,'punch',{bays:4, wr:.4}]]} }); }};

  // 대학로 서쪽 투썸플레이스 건물(osm addr-...11736). 사진 ks-gw-26: 파인빌딩 남쪽에 붙은 5층 유리 정면, 1층 TWOSOME PLACE 회색 띠,
  // 남쪽 절반은 길가에 철제 대문과 가림막(건물은 안쪽으로 물러나 있다). 남쪽 절반은 낮은 회색 벽과 대문으로 둔다.
  area['osm:addr-3020012200104790007011736'] = {custom:true, style:'glass', wall:'#cfd0cf', roof:'#8c8f8b', glass:'#4f7584', floors:5, height:18.6, front:91,
    detail(c){ zoned(c, {floors:5, ground:4.2, parapet:1.0, wall:'#cfd0cf', fin:'panel', trim:'#e6e6e3', glass:'#4f7584',
      sides:[
        {at:91, ground:[[0,.5,'open',{top:3.6, depth:3}], [.5,.58,'lobby',{wall:'#3a3b3d', doorW:1.2}],
                        [.58,1,'shop',{text:'TWOSOME PLACE', paper:'#d9d8d4', ink:'#3a3a3a', lit:'#e9d9bd', goods:['#c8102e','#e8dcc4','#5b3a2a']}]],
          upper:[[0,.5,'punch',{bays:3, wr:.35}], [.5,1,'curtain',{module:1.3, band:'#3a4a55', bandH:.5}]],
          draw(w, k){ const L = w.len, u = f => f*L, F = k.fy;
            for (let j=0; j<=10; j++) w.box(u(.02)+u(.46)*j/10, 0, 1.0, .06, 3.4, .06, '#5a5f62', 'paint');
            w.box(u(.25), 3.3, 1.0, u(.46), .1, .1, '#5a5f62', 'paint');
            panel(w, u(.55), u(.95), F(2)+.2, .5, '2F 알파 스터디', '#2a2b2e', '#ffffff');
            panel(w, u(.6), u(.9), F(4)+.2, .5, '4F', '#2a4a8a', '#ffffff'); }}],
      other:{ground:[[0,1,'wall',{}]], upper:[[0,1,'punch',{bays:4, wr:.35}]]} }); }};

  // 갤럭시오피스텔. 사진 ks-gw-27(대학로81번길에서 동쪽을 봄, 서쪽 면 276): 분홍빛 베이지 화강석, 왼쪽 초록 유리 계단실,
  // 1층 모랑 한식뷔페(흰 간판)와 세로 기둥 간판. 동쪽 면(96)은 1회차대로 청년찌개.
  area['osm:471343781'] = {custom:true, style:'stone', wall:'#d9c0b0', roof:'#8c8f8b', glass:'#4f6a6e', floors:5, height:18.4, front:276,
    detail(c){ zoned(c, {floors:5, ground:4.2, parapet:1.0, wall:'#d9c0b0', fin:'stone', trim:'#ebe0d6', glass:'#4f6a6e',
      sides:[
        {at:276, ground:[[0,.25,'wall',{wall:'#8a5a4a'}], [.25,.42,'lobby',{wall:'#8a5a4a', doorW:1.6}],
                         [.42,1,'shop',{text:'모랑 한식뷔페', paper:'#f4f2ee', ink:'#222', lit:'#efe4cf', goods:['#c9573f','#e8dcc4']}]],
          upper:[[.0,.25,'curtain',{module:1.2, glass:'#3f6a5a', band:'#3f6a5a', bandH:.12}], [.25,1,'punch',{bays:2, wr:.55, sill:.3, head:.82, frame:'#7a6a60'}]],
          draw(w, k){ const L = w.len, u = f => f*L;
            w.sign('임대 안내', u(.13), 6.0, u(.16), .5, {paper:null, ink:'#f2f2ee'}, .05);
            vpanel(w, -1.2, .3, 7.5, 1.1, '모랑한식뷔페', '#f4f4f2', '#222', 1.6); }},
        {at:96, ground:[[0,.3,'shop',{text:'청년찌개', paper:'#52575c', ink:'#fff'}], [.3,.62,'shop',{text:'', paper:'#a4a2a1'}], [.62,1,'shop',{text:'', paper:'#788e9c'}]],
          upper:[[0,1,'punch',{bays:6, wr:.55}]]}],
      other:{ground:[[0,1,'wall',{}]], upper:[[0,1,'punch',{bays:5, wr:.45}]]}, tanks:[[0, 14]] }); }};

  // 오거리 서쪽 굽은 모서리 상가(osm 1314648768). 사진 kaistside-023_288: 4층, 둥근 유리 모서리, 2~3층 스터디카페 간판, 옥상 어썸헬스 간판.
  area['osm:1314648768'] = {custom:true, style:'glass', wall:'#d9d8d4', roof:'#8c8f8b', glass:'#4f7584', floors:4, height:15.6, front:110,
    detail(c){ zoned(c, {floors:4, ground:4.2, parapet:1.4, wall:'#d9d8d4', fin:'panel', trim:'#ecebe8', glass:'#4f7584',
      sides:[
        {at:110, ground:[[0,.45,'shop',{text:'', paper:'#2f6b47', lit:'#eef0ea'}], [.45,1,'shop',{text:'', paper:'#f4f4f2', lit:'#efe8d8'}]],
          upper:[[0,1,'curtain',{module:1.3, band:'#d9d8d4', bandH:.6}]],
          draw(w, k){ const L = w.len, u = f => f*L, F = k.fy;
            panel(w, u(.05), u(.95), F(3)+.15, .7, '스터디카페  노트북존', '#22306a', '#ffffff');
            panel(w, u(.3), u(.95), k.roofY+.2, 1.0, '어썸헬스', '#f4f4f2', '#2a2a2a', .1); }},
        {at:66, ground:[[0,.6,'shop',{text:'', paper:'#f4f4f2', lit:'#efe8d8'}], [.6,1,'lobby',{}]],
          upper:[[0,1,'curtain',{module:1.3, band:'#d9d8d4', bandH:.6}]],
          draw(w, k){ const L = w.len, u = f => f*L, F = k.fy;
            panel(w, u(.1), u(.9), F(2)+.15, .65, '스터디카페', '#22306a', '#ffffff');
            panel(w, u(.1), u(.9), F(3)+.15, .65, '위퀘스트 스터디카페', '#22306a', '#f2d13a'); }}],
      other:{ground:[[0,1,'wall',{}]], upper:[[0,1,'punch',{bays:3, wr:.4}]]} }); }};

  // ---------- 문화원로, 대학로75번길, 81번길 ----------
  // 유성문화원, 문화원로 46. 사진 ks-gw-31(북서쪽 주차장에서): 밝은 베이지 석재 상자, 가운데 2~3층 높이 큰 유리 커튼월, 1층 흰 현관 띠.
  area['osm:469910081'] = {custom:true, style:'stone', wall:'#e2ddd2', roof:'#8c8f8b', glass:'#5b8fa8', floors:3, height:13.2, front:124,
    detail(c){ zoned(c, {floors:3, ground:4.6, parapet:1.2, wall:'#e2ddd2', fin:'stone', trim:'#f0ece4', glass:'#5b8fa8',
      sides:[
        {at:124, ground:[[0,.22,'wall',{}], [.22,.82,'shop',{text:'유성문화원', paper:'#f6f5f1', ink:'#2a3f66', lit:'#eef0ee', pane:2.4, goods:['#d8dde3']}], [.82,1,'wall',{}]],
          upper:[[0,.22,'blank',{}], [.22,.82,'curtain',{module:1.8, band:'#e2ddd2', bandH:.25}], [.82,1,'blank',{}]]},
        {at:31, ground:[[0,1,'wall',{}]], upper:[[0,1,'punch',{bays:6, wr:.5}]]}],
      other:{ground:[[0,1,'wall',{}]], upper:[[0,1,'punch',{wr:.4}]]}, tanks:[[0, 18, 1.1, 1.6]] }); }};

  // 공영빌딩(궁동 462-12). 사진 ks-gw-34(남동쪽 길에서, 서쪽 정면 300): 위층 석재 격자 속 유리 커튼월, 1층 진회색 차양 띠에 짬뽕집 간판.
  area['osm:addr-3020012200104620012010780'] = {custom:true, style:'glass', wall:'#d9d6cf', roof:'#8c8f8b', glass:'#4f7d99', floors:6, height:21.4, front:300,
    detail(c){ zoned(c, {floors:6, ground:4.2, parapet:1.0, wall:'#d9d6cf', fin:'stone', trim:'#e8e6e1', glass:'#4f7d99',
      sides:[
        {at:300, ground:[[0,.12,'wall',{wall:'#4a4d52'}], [.12,.7,'shop',{sign:false, lit:'#e9dcc6', goods:['#7a4a2a','#c9573f']}], [.7,1,'shop',{sign:false, lit:'#f2f2ee', counter:false}]],
          upper:[[0,1,'curtain',{module:2.3, band:'#d9d6cf', bandH:.9, mullion:'#cfccc5'}]],
          draw(w, k){ const L = w.len, u = f => f*L;
            w.box(L/2, 3.0, 1.3, L, 1.0, 1.3, '#4a4d52', 'paint');
            w.sign('이비가짬뽕', u(.35), 3.5, u(.3), .7, {paper:null, ink:'#e23a2e'}, 1.32); }},
        {at:30, ground:[[0,1,'wall',{}]], upper:[[0,1,'punch',{bays:5, wr:.45}]]}, {at:210, ground:[[0,1,'wall',{}]], upper:[[0,1,'punch',{bays:5, wr:.45}]]}],
      other:{ground:[[0,1,'wall',{}]], upper:[[0,1,'punch',{bays:4, wr:.35}]]}, tanks:[[-5, 14]] }); }};

  // 대학로81번길 상가 a87f4310(우리빌라). 사진 ks-gw-32(북쪽에서): 베이지 화강석, 붉은 화강석 기단, 흰 테 창, 1층 골목길돼지김치찜家 흰 간판, 우리빌라 돌 간판.
  area['osm:a87f4310-00cc-4ab3-a19a-e9808be85cbc'] = {custom:true, style:'stone', wall:'#d8cdbd', roof:'#6f8d72', glass:'#4c6368', floors:3, front:7,
    detail(c){ zoned(c, {floors:3, ground:4.0, parapet:.9, wall:'#d8cdbd', fin:'stone', trim:'#ece5da', glass:'#4c6368', roof:GREEN_ROOF,
      sides:[
        {at:7, ground:[[0,.33,'lobby',{wall:'#9a6a5a', doorW:1.8, text:'우리빌라', paper:'#c9a99a', ink:'#2a2a2a'}],
                       [.33,1,'shop',{text:'골목길돼지김치찜家', paper:'#eceaf0', ink:'#3a3a3a', lit:'#efe0c8', signH:1.2}]],
          upper:[[0,1,'punch',{bays:4, wr:.35, sill:.15, head:.88, frame:'#f0ebe2'}]]}],
      other:{ground:[[0,1,'wall',{}]], upper:[[0,1,'punch',{bays:3, wr:.35}]]} }); }};

  // JDM 대전비전센터. 지도 4층. 거리뷰 2mndN9z2-tyJ1fxVkGj00A(2026-11-11): 밝은 청회색 벽. 북쪽(대학로81번길 쪽) 정면.
  area['osm:469401011'] = {custom:true, style:'stone', wall:'#a9b1b5', roof:'#8c8f8b', glass:'#46606a', floors:4, height:15.2, front:9,
    detail(c){ block(c, {floors:4, ground:4.0, parapet:1.0, wall:'#aab1b4', fin:'stone', trim:'#d8dbd9', glass:'#46606a',
      sides:[{at:9, ground:'lobby', shops:[[.3,.7,'JDM 대전비전센터','#2c4a7a','#fff']], upper:'punch', bays:5, wr:.55, core:[.06,.16]},
             {at:104, ground:'wall', upper:'punch', bays:5, wr:.45}, {at:284, ground:'wall', upper:'punch', bays:4, wr:.45}],
      other:{ground:'wall', upper:'punch', wr:.35}, tanks:[[0, 14]] }); }};

  // 동서교회. 지도 3층. 거리뷰 hd6C_NGF7qKzim1AnOI8VQ(2026-11-11): 회색 미장, 북쪽 정면. 서쪽 둥근 벽은 OSM 윤곽 그대로.
  // 옥상 종탑과 십자가는 한국 교회의 흔한 꼴로 추정.
  area['osm:522868596'] = {custom:true, style:'stone', wall:'#bdbab2', roof:'#8c8f8b', glass:'#56656b', floors:3, height:12.6, front:17,
    detail(c){ const r = block(c, {floors:3, ground:4.2, parapet:1.1, wall:'#c3c0b8', fin:'stone', trim:'#e2dfd8', glass:'#56656b',
      sides:[{at:22, min:10, ground:'lobby', shops:[[.4,.6,'동서교회','#e2dfd8','#7a1f22']], upper:'punch', bays:4, wr:.35, sill:.15, head:.9, sash:'transom'},
             {at:114, ground:'wall', upper:'punch', bays:6, wr:.3, sill:.15, head:.9, sash:'transom'}],
      other:{ground:'wall', upper:'punch', wr:.3}});
      // 종탑과 십자가(정면 왼쪽 끝 위)
      const x = -c.width/2+2.2, y = r.roofY;
      c.box(x, y, 2.2, 2.6, 6, 2.6, '#c3c0b8', 'stone');
      c.box(x, y+6, 2.2, 3, .25, 3, '#e2dfd8', 'paint');
      c.box(x, y+6.25, 2.2, .25, 3.2, .25, '#d9d9d9', 'paint');
      c.box(x, y+8.2, 2.2, 1.5, .25, .25, '#d9d9d9', 'paint'); }};

  // 볼보 대전서비스센터. 지도 1층(정비동). 거리뷰 sQOIczCN_-ZY_JIHwh0RWw(2025-11-03): 회색 미장. 동쪽 정면.
  // 정비 출입구(셔터)와 전시 유리, 높이 7m는 추정.
  area['osm:1216665521'] = {custom:true, style:'panel', wall:'#a7a59e', roof:'#8c8f8b', glass:'#3f555b', floors:1, height:7.2, front:110,
    detail(c){ block(c, {floors:1, ground:6.2, parapet:1.0, wall:'#c9cacb', fin:'panel', trim:'#2b2d30', glass:'#3f555b',
      sides:[{at:110, ground:'lobby', shops:[[.05,.45,'VOLVO','#1c2b4a','#fff'],[.5,.95,'SERVICE','#1c2b4a','#fff']], signH:1.3, frame:'#2b2d30'},
             {at:20, ground:'wall', base:'#c9cacb'}],
      other:{ground:'blank'} }); }};

  // ---------- 큰길과 골목의 나머지 상가(유형 함수) ----------
  // 거리뷰 자동 판독 기록(street-elevations.js)의 벽색, 간판 띠 구간과 색, 층별 창 구간을 그대로 쓴다.
  // 표: [osm, 층수, 상호(지도 shops), 거리 쪽 벽 방위각(거리뷰 기록의 변)]
  const palette = ["#e5e1d8","#c7c2b7","#a7a59e","#706f70","#393c41","#d8c8ac","#c5ae94","#b99279","#a27b6b","#896b61","#c9cdd1","#a9b1b5","#939ea7","#8aafad","#ccaaaa","#ae4752","#47676a","#3c536b","#9f9b85"];
  const tidy = t => t.replace(/(대전|충대|충남대파크점|유성장대인산점)$/, '').replace(/^지에스25$/, 'GS25').replace(/^세븐$/, '7-ELEVEN');
  // 동네 평지붕은 대개 초록 우레탄 방수 도장이다(관찰 일반, 추정).
  const GREEN_ROOF = '#6f8d72';
  const light = h => { const [r, g, b] = rgb(h); return r*.3+g*.59+b*.11 > 150; };
  function pairs(list) {
    const out = [];
    for (let i=0; i+1<(list||[]).length; i+=2) { const a = list[i]/100, b = list[i+1]/100; if (b-a >= .05 && b-a <= .6) out.push([a, b]); }
    return out.length ? out : null;
  }
  function shophouse(c, osm, fl, names, bear) {
    const el = window.KaistStreetElevations?.[osm] || {};
    const wall = palette[el.wall] || '#d8d3c8', fin = el.finish === 'stucco' ? 'stone' : el.finish === 'ribbed' ? 'corrugated' : 'paint';
    let segs = el.fasciaScan?.[1]?.filter(q => q[1]-q[0] >= 8).map(q => [q[0]/100, q[1]/100, q[2]])
      || el.stores?.map(q => [q[0]/100, q[1]/100, q[2], q[3]]);
    if (!segs?.length) { const n = Math.max(1, Math.min(3, names.length)); segs = Array.from({length: n}, (_, i) => [.04+.92*i/n, .04+.92*(i+1)/n, '#e9e5dc']); }
    // 간판 띠가 상호보다 적으면 넓은 구간을 나눈다
    while (segs.length < names.length && segs.length < 4) {
      const i = segs.reduce((k, q, j) => q[1]-q[0] > segs[k][1]-segs[k][0] ? j : k, 0), q = segs[i], m = (q[0]+q[1])/2;
      segs.splice(i, 1, [q[0], m, q[2]], [m, q[1], q[2]]);
    }
    const shops = segs.map((q, i) => { const bg = q[2] || '#e9e5dc', t = q[3] || (names[i] ? tidy(names[i]) : ''); return [q[0], q[1], t, bg, light(bg) ? '#222' : '#fff']; });
    const rows = {};
    (el.rows || []).forEach((r, f) => { if (f > 0) { const p = pairs(r); if (p) rows[f] = p; } });
    rows.default = rows[1] || null; if (!rows.default) delete rows.default;
    block(c, {floors: fl, ground: 4.0, parapet: .9, wall, fin, trim: '#cfcbc2', glass: '#4c6368', roof: GREEN_ROOF,
      sides: [{at: bear, ground: 'shop', shops, upper: 'punch', rows: Object.keys(rows).length ? rows : null, bays: null, wr: .5, sill: .3, head: .82}],
      other: {ground: 'wall', upper: 'punch', wr: .38, sill: .32, head: .8, sills: false}, tanks: [[0, c.depth*.6, .9, 1.4]]});
  }
  const SHOPS = [
    ["1314648753", 3, ["나와민오리국수"], 199, "카리나오피스텔"],
    ["1314648765", 4, ["옛집", "진양곱창"], 197, ""],
    ["1314648768", 3, ["대전손짜장", "이디야커피충대"], 66, ""],
    ["1314648769", 3, [], 24, ""],
    ["1314648780", 3, ["씨유", "워시엔조이셀프빨래방"], 205, "티엔에스"],
    ["1314648783", 3, ["카리코", "황금상회"], 205, "아인스빌"],
    ["1314648795", 3, ["옛날통닭"], 203, ""],
    ["1381038194", 3, ["노브랜드"], 194, ""],
    ["1381038199", 3, ["5.5 닭갈비"], 196, ""],
    ["1524295087", 3, [], 17, ""],
    ["1524295097", 3, [], 197, ""],
    ["1524295098", 3, ["CU", "이디야커피", "컴포즈커피"], 286, ""],
    ["1524295099", 3, [], 287, ""],
    ["1524295100", 3, ["스타벅스"], 16, ""],
    ["1524295101", 3, [], 285, ""],
    ["1525081290", 3, ["토시살롱"], 16, ""],
    ["1525081291", 3, ["스윗투스"], 104, ""],
    ["1525081298", 3, ["스시타케"], 195, ""],
    ["1525081299", 3, ["규카츠정"], 105, ""],
    ["1525345903", 3, ["참치와친구들"], 17, ""],
    ["1525345910", 3, ["킴스비어"], 106, ""],
    ["1525345912", 3, ["카라마데"], 17, ""],
    ["1525345914", 3, ["종가집국시"], 17, ""],
    ["1525357383", 3, ["봉명텐동"], 198, ""],
    ["1525357385", 3, ["고피자"], 17, ""],
    ["1525357397", 3, ["리풀"], 287, ""],
    ["1525357400", 3, ["공차"], 196, ""],
    ["1525357401", 3, ["다료차림"], 104, ""],
    ["1525357402", 3, ["본미쪽갈비"], 285, ""],
    ["1525357403", 3, ["세잎커피"], 285, ""],
    ["1525357405", 3, ["카페희스밀"], 285, ""],
    ["1525357406", 3, ["보행정샤브칼국수"], 105, ""],
    ["1525357411", 3, ["잇마이타이"], 17, ""],
    ["1525955639", 3, [], 106, ""],
    ["21615db6-ff86-40b4-bc16-4590ac87c7a8", 3, ["아유르헤어"], 111, ""],
    ["36805ba2-c372-46ed-8ea9-13322940fb8b", 3, ["릴리안플라워", "오브네일", "탑브릭스"], 26, "오성빌라"],
    ["5b4cbc6a-620b-49ff-bcdb-bc56c0a94f2f", 3, ["서들경헤어샵"], 113, ""],
    ["74105881-b5a5-4f86-a41c-2b19405bc274", 3, ["타임원마트"], 99, ""],
    ["9ece094b-acf1-4f46-804d-e2944bda62b6", 3, ["로시아붙임머리", "유성맛집민들레집뜰", "쿡키닭강정"], 26, ""],
    ["a651955e-936a-4670-aeb7-93b2ca577704", 3, ["준코테이블"], 346, ""],
    ["a87f4310-00cc-4ab3-a19a-e9808be85cbc", 3, ["골목길돼지김치찜", "셀포랩가희", "희카페"], 7, ""],
    ["ac1758a6-02c0-4870-b237-83dd4eff0304", 3, ["피자나라치킨공주"], 189, ""],
    ["aca65c52-cf42-4144-9982-e6ee8aeb5869", 3, ["와인스토리"], 180, ""],
    ["addr-3020012200102450003016184", 3, ["인터뷰", "커피인터뷰"], 147, ""],
    ["addr-3020012200102480001000001", 3, ["라꼬레"], 341, ""],
    ["addr-3020012200104480005011239", 3, ["연합자동차유리"], 200, ""],
    ["addr-3020012200104510007011470", 3, ["다사랑치킨", "오라이카레", "청춘돼지"], 198, "제"],
    ["addr-3020012200104570001011258", 3, ["스바라시라멘", "신입파스타", "에이치푸드", "완메이"], 289, "궁동코아"],
    ["addr-3020012200104580001011464", 3, ["무마진덮밥", "카페에스티퍼스트"], 7, ""],
    ["addr-3020012200104600005011902", 3, ["배터지는생동까스"], 210, ""],
    ["addr-3020012200104600007010504", 3, ["맘마묵자"], 210, ""],
    ["addr-3020012200104620007012412", 3, ["세븐유성장대인산점"], 120, "상가"],
    ["addr-3020012200104620008012175", 3, ["고대닭도리", "치킨몬스터"], 210, "길어빌딩"],
    ["addr-3020012200104620009010743", 3, ["1983마이푸드", "잇츠스시"], 210, "스크린게이트"],
    ["addr-3020012200104650001011044", 3, ["담을", "우리집으로와"], 303, ""],
    ["addr-3020012200104650002012507", 3, ["재남씨네일"], 291, "궁동"],
    ["addr-3020012200104650007012704", 3, ["503자전거"], 234, "세인빌딩"],
    ["addr-3020012200104650010012747", 3, ["사시사철"], 123, "황금빌라"],
    ["addr-3020012200104650015012123", 3, ["돈카츠마켙대전"], 88, "청예빌라"],
    ["addr-3020012200104650017012492", 3, ["최지성의해물칼국수"], 122, ""],
    ["addr-3020012200104680001012775", 3, ["반야돌솥밥", "아리에"], 8, ""],
    ["addr-3020012200104680009012702", 3, ["부대통령뚝배기"], 321, ""],
    ["addr-3020012200104680010012682", 3, ["땡큐노래연습장", "옥희네떡볶이"], 322, ""],
    ["addr-3020012200104710011012059", 3, ["대전통닭"], 197, ""],
    ["addr-3020012200104710013012539", 3, ["노랑물고기"], 204, ""],
    ["addr-3020012200104710014012517", 4, ["미가"], 212, "인산빌딩"],
    ["addr-3020012200104750004011705", 3, ["워시팡팡무인셀프빨래방대전"], 270, "스위트빌"],
    ["addr-3020012200104800004011043", 3, ["지에스25충남대파크점"], 288, ""],
    ["addr-3020012200104820005011783", 3, ["서요일"], 122, ""],
    ["addr-3020012200104900002011934", 3, ["미즈미일식"], 292, ""],
    ["addr-3020012200104900004000001", 3, ["학사식당"], 23, "명칭없음"],
    ["addr-3020012200104900018012118", 3, ["피오레카페"], 188, ""],
    ["bf5ec0c6-031b-40cb-a340-d38f6d484587", 3, ["푸른바다찜탕"], 101, "상명빌라"],
    ["cf8aaa5f-4d73-4ad1-9217-4e423631157f", 3, ["하루;커피"], 114, ""]
  ];
  for (const [osm, fl, names, bear] of SHOPS) {
    if (area['osm:'+osm]) continue;
    area['osm:'+osm] = {custom: true, style: 'stone', wall: '#d8d3c8', roof: '#8c8f8b', glass: '#4c6368', floors: fl, front: bear,
      detail(c) { shophouse(c, osm, fl, names, bear); }};
  }
  // ---------- 다가구, 다세대(유형 함수) ----------
  // 궁동 대학가 원룸 건물의 흔한 꼴: 1층 길 쪽 필로티 주차와 계단실 현관, 위층 미닫이 창과 실외기, 계단실 세로 유리, 옥탑 계단실과 물탱크.
  // 벽색과 길 쪽 층별 창 구간은 거리뷰 판독 기록(street-elevations.js)을 쓴다. 필로티 여부는 추정.
  const brickish = new Set([7, 8, 9, 15]);
  function villa(c, osm, fl, bear) {
    const el = window.KaistStreetElevations?.[osm] || {};
    // 아주 어두운 판독색(진회색, 진청록)은 그늘과 유리가 섞인 값일 때가 많아 밝은 쪽으로 40% 당긴다(추정).
    const raw = palette[el.wall] || '#d8d3c8';
    const wall = [4, 16, 17].includes(el.wall) ? mix(raw, '#d8d3c8', .4) : raw;
    const fin = brickish.has(el.wall) ? 'brick' : el.finish === 'stucco' ? 'stone' : 'paint';
    const rows = {};
    (el.rows || []).forEach((r, f) => { if (f > 0) { const p = pairs(r); if (p) rows[f] = p.filter(q => q[1] < .74 || q[0] > .9); if (rows[f]?.length < 2) delete rows[f]; } });
    for (const k in rows) if (!rows[k].length) delete rows[k];
    const front = sides(c).filter(e => turn(e.bear, bear) < 35).reduce((a, e) => !a || e.len > a.len ? e : a, null);
    const wide = front && front.len >= 8;
    block(c, {floors: fl, ground: 3.0, parapet: 1.1, wall, fin, trim: '#d9d6cf', glass: '#55696e', roof: GREEN_ROOF,
      sides: [{at: bear, ground: wide ? 'piloti' : 'wall', entry: [.76, .9], core: [.76, .9], upper: 'punch',
        rows: Object.keys(rows).length ? rows : null, span: [0, .72], wr: .5, sill: .3, head: .82, sash: 'pair'}],
      other: {ground: 'wall', upper: 'punch', wr: .32, sill: .34, head: .78, sash: 'pair', sills: false},
      tanks: [[-c.width*.25, c.depth*.55, .8, 1.3, '#cfd3cf']],
      roofTop: wide ? [{x: c.width*.33, z: 2.2, w: Math.min(3, c.width*.16), h: 2.5, d: 3.2, col: wall, fin}] : []});
    // 길 쪽 실외기: 층마다 하나
    if (front) {
      const G = 3.0, story = (c.height-G-1.1)/Math.max(1, fl-1);
      const flip = front.dir[0]*-front.n[1] + front.dir[1]*front.n[0] < 0;
      for (let f=1; f<fl; f++) { const fr = f%2 ? .36 : .58; kit.condenser(front, (flip ? 1-fr : fr)*front.len, G+story*(f-1)+.12, .35, '#e1e2dd'); }
    }
  }
  const HOUSES = [
    ["00a09d16-861a-4501-8862-08bde6e12832", 3, 182],
    ["03af95ac-b777-46d9-95ee-b59d90eda953", 2, 357],
    ["1311700030", 3, 177],
    ["1314648750", 3, 286],
    ["1314648751", 3, 288],
    ["1314648752", 3, 109],
    ["1314648754", 3, 109],
    ["1314648755", 3, 107],
    ["1314648756", 3, 197],
    ["1314648757", 3, 196],
    ["1314648758", 3, 196],
    ["1314648760", 3, 109],
    ["1314648762", 3, 109],
    ["1314648764", 3, 151],
    ["1314648766", 3, 293],
    ["1314648770", 3, 285],
    ["1314648775", 3, 24],
    ["1314648792", 3, 108],
    ["1314648796", 3, 100],
    ["1525069937", 3, 199],
    ["1525081289", 3, 17],
    ["1525081297", 3, 196],
    ["1525081301", 3, 63],
    ["1525081302", 3, 197],
    ["1525345896", 3, 16],
    ["1525345898", 3, 197],
    ["1525345899", 3, 107],
    ["1525345900", 3, 196],
    ["1525345901", 3, 16],
    ["1525345904", 3, 196],
    ["1525345905", 3, 17],
    ["1525345906", 3, 17],
    ["1525345907", 3, 196],
    ["1525345908", 3, 196],
    ["1525345911", 3, 195],
    ["1525345913", 3, 18],
    ["1525357378", 3, 197],
    ["1525357379", 2, 196],
    ["1525357380", 3, 197],
    ["1525357384", 3, 18],
    ["1525357390", 3, 286],
    ["1525357391", 3, 286],
    ["1525357392", 3, 285],
    ["1525357393", 3, 287],
    ["1525357394", 3, 287],
    ["1525357395", 3, 285],
    ["1525357396", 3, 286],
    ["1525357398", 3, 286],
    ["1525357399", 3, 286],
    ["1525357404", 3, 286],
    ["1525357407", 3, 285],
    ["1525357410", 3, 108],
    ["1525357413", 3, 197],
    ["248597d7-a1c1-47d2-86e7-5c3cd9440ee3", 3, 20],
    ["26fc9fb6-1a41-4f6f-894c-5e0e32b4a23a", 3, 15],
    ["2dd6064b-0d8a-4356-9534-79c72923e69d", 3, 26],
    ["34e5bb3a-8394-42d0-b970-efa3cf0d0340", 3, 99],
    ["39b90b2c-9cd4-47b9-a45b-47a25a1eb792", 2, 93],
    ["4258093e-c9b7-49de-8d34-72c73bc678a8", 3, 199],
    ["55928cb2-3cc7-4553-b353-35648dbd5ef5", 3, 54],
    ["634886b8-6250-4746-bf30-9ad1cfd4dcf8", 3, 109],
    ["663a97ba-e9d7-477e-8d47-fe36f892e53e", 2, 210],
    ["666c3d88-d0b2-40f8-838d-8b2576861f23", 3, 267],
    ["669a39fb-12dc-4204-a84f-70704c691e18", 3, 19],
    ["66e1a609-cc25-4037-a9f1-385f7986595a", 3, 285],
    ["695e5f9f-20f6-4659-b5f6-5ea248c4a5ca", 3, 100],
    ["75c69d8c-e54a-4446-9b58-01da28ef3375", 2, 97],
    ["7bd87b3b-2b49-439f-b80e-1fa968643183", 3, 3],
    ["880aaab8-dd74-4396-bd97-45d8c7b64323", 2, 270],
    ["906b146e-5ae6-43b5-91ce-5fb1e9116aef", 3, 144],
    ["976e3549-2303-4e08-9f93-1779c43e6303", 3, 24],
    ["a3d1692a-5b74-4d93-a941-22648560fdb5", 3, 119],
    ["addr-3020012200102340001008644", 3, 260],
    ["addr-3020012200102490001000001", 3, 262],
    ["addr-3020012200104510002011335", 3, 201],
    ["addr-3020012200104520002010467", 3, 18],
    ["addr-3020012200104570002011554", 3, 98],
    ["addr-3020012200104580004011665", 3, 277],
    ["addr-3020012200104600001011102", 3, 278],
    ["addr-3020012200104600002011790", 3, 282],
    ["addr-3020012200104610018011914", 3, 202],
    ["addr-3020012200104620010012178", 3, 210],
    ["addr-3020012200104620011012090", 3, 210],
    ["addr-3020012200104620012010780", 6, 300],
    ["addr-3020012200104650016012556", 3, 109],
    ["addr-3020012200104680004012764", 3, 151],
    ["addr-3020012200104680016012783", 3, 188],
    ["addr-3020012200104710006000001", 3, 19],
    ["addr-3020012200104710007012040", 3, 147],
    ["addr-3020012200104710008012124", 3, 146],
    ["addr-3020012200104710012012045", 3, 197],
    ["addr-3020012200104740011012176", 3, 288],
    ["addr-3020012200104750003009184", 3, 360],
    ["addr-3020012200104750013011498", 3, 279],
    ["addr-3020012200104790007011736", 3, 91],
    ["addr-3020012200104900012000001", 3, 188],
    ["b084268d-dcdc-4ab5-9f0e-3750b533f48e", 3, 196],
    ["c16c678d-c3d0-4cb0-ae43-80e84834f276", 3, 113],
    ["c32e3481-9643-4cab-ad15-0780629c76a9", 2, 180],
    ["ca3612ea-f954-4356-8b41-137ac0b48d86", 3, 185],
    ["d2e1b836-45e8-4512-a106-cb49e5fb658e", 3, 201],
    ["df8d67e7-5735-40cc-a91c-59d31544a37b", 3, 277],
    ["e88891ef-cc56-4fa5-9836-8eb4d7cdfee5", 3, 22],
    ["f5e0e8e5-5d7a-4736-8e9d-51721cff3cdf", 3, 95]
  ];
  for (const [osm, fl, bear] of HOUSES) {
    if (area['osm:'+osm]) continue;
    area['osm:'+osm] = {custom: true, style: 'stone', wall: '#d8d3c8', roof: '#8c8f8b', glass: '#55696e', floors: fl, height: 3.0+2.85*(fl-1)+1.1, front: bear,
      detail(c) { villa(c, osm, fl, bear); }};
  }
})();
