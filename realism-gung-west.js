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

  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i+2), 16));
  const mix = (a, b, t) => '#'+rgb(a).map((v, i) => Math.round(v+(rgb(b)[i]-v)*t).toString(16).padStart(2, '0')).join('');
  // 거리뷰 기록 간판 띠 색
  const fascia = (osm, i, fallback) => window.KaistStreetElevations?.[osm]?.fasciaScan?.[1]?.[i]?.[2] || fallback;

  // ---------- 충남대 정문 오거리 남동쪽 모서리 ----------
  // 누드캐슬빌딩, 대학로 90. 건축물대장 요약: 지상 9층 지하 1층, 2003 사용승인, 근린생활과 판매시설.
  // 북쪽(오거리) 정면 16.6m, 서쪽 28.4m. 거리뷰 kvQC_GMy_c8fBixqvZNCNQ(2026-11-11): 회색 벽, 1층 간판 띠 황토색과 벽돌색.
  area['osm:1314648778'] = {custom:true, style:'panel', wall:'#706f70', roof:'#8c8f8b', glass:'#43585d', floors:9, height:33.6, front:16,
    detail(c){ block(c, {floors:9, ground:4.6, parapet:1.2, wall:'#706f70', fin:'panel', trim:'#c9c8c2', glass:'#3f555b',
      sides:[
        {at:16, ground:'shop', shops:[[0,.5,'뚜레쥬르','#bc8a5f','#fff'],[.5,1,'이마트24','#ffc61a','#3b2a1a']],
          upper:'curtain', span:[.06,.94], spandrel:'#6e6f70', module:1.35,
          banners:[{f:2,u0:.06,u1:.94,text:'매직PC방',paper:'#1a2a55',ink:'#ffe14d'},{f:3,u0:.06,u1:.94,text:'MAGIC PC',paper:'#14224a',ink:'#9fe8ff'}]},
        {at:286, ground:'shop', shops:[[0,.36,'메가MGC커피','#ffd400','#3a2a1c'],[.36,.68,'유부동','#aa5b50','#fff'],[.68,1,'','#e8e2d6','#222']],
          upper:'punch', span:[.04,.96], bays:7, wr:.62, sill:.25, head:.85, core:[.70,.80],
          vsign:{u:.92,f0:3,f1:8,text:'누드캐슬',paper:'#2b2d32',ink:'#f4e9c8',w:1.2}},
        {at:106, ground:'blank', upper:'punch', bays:6, wr:.4},
        {at:196, ground:'blank', upper:'blank'}],
      roofTop:[{x:3, z:18, w:5, h:3.2, d:6, col:'#9b9a96'}], tanks:[[-4, 22]],
      billboard:{x:0, z:2.2, w:12, h:2.6, text:'누드캐슬빌딩', paper:'#f4f2ec', ink:'#1f3b6e'} }); }};

  // 캠퍼스힐, 오거리 남동쪽 가장 동쪽. 지도 8층(OSM). 거리뷰 DEo1_KkQ6n8RRv5dBgsSpQ(2026-11-11): 회색 벽, 간판 띠 황토색과 청회색.
  area['osm:1314648779'] = {custom:true, style:'panel', wall:'#b4b2ab', roof:'#8c8f8b', glass:'#46606a', floors:8, height:29.4, front:18,
    detail(c){ block(c, {floors:8, ground:4.5, parapet:1.1, wall:'#b4b2ab', fin:'panel', trim:'#dddcd6', glass:'#46606a',
      sides:[
        {at:18, ground:'shop', shops:[[0,.55,'SUBWAY','#0b7a3b','#ffd200'],[.55,1,'다온','#788e9c','#fff']],
          upper:'ribbon', span:[.05,.95], spandrel:'#9c9a94', sill:.32, head:.86, module:1.5,
          banners:[{f:2,u0:.05,u1:.95,text:'숲 soup',paper:'#2f5d3a',ink:'#fff'},{f:4,u0:.05,u1:.95,text:'씅튜브 탁구클럽',paper:'#0f4c8c',ink:'#fff'}]},
        {at:288, ground:'shop', shops:[[0,.45,'대전맥조장','#bc8a5f','#fff'],[.5,.95,'','#e8e2d6','#222']],
          upper:'punch', bays:8, wr:.5, core:[.6,.7]},
        {at:108, ground:'wall', upper:'punch', bays:8, wr:.45,
          vsign:{u:.12,f0:2,f1:7,text:'캠퍼스힐',paper:'#20446e',ink:'#fff',w:1.2}},
        {at:198, ground:'blank', upper:'blank'}, {at:241, ground:'blank', upper:'blank'}],
      roofTop:[{x:-2, z:24, w:4.5, h:3.2, d:5, col:'#a3a19b'}], tanks:[[3, 27, 1.2, 2]] }); }};

  // 포커스타운, 대학로 동쪽 길가(오거리 남쪽 둘째). 지도 8층. 거리뷰 2f23tStNLq84KJjeU3ubWg(2026-11-12, 서쪽 정면): 진회색 간판 띠, 골진 외장(ribbed).
  area['osm:1314648786'] = {custom:true, style:'panel', wall:'#a7a59e', roof:'#8c8f8b', glass:'#405860', floors:8, height:29.4, front:287,
    detail(c){ block(c, {floors:8, ground:4.5, parapet:1.1, wall:'#a7a59e', fin:'corrugated', trim:'#d6d5cf', glass:'#405860',
      sides:[
        {at:287, ground:'shop', shops:[[0,.2,'DUNKIN','#f36f21','#fff'],[.2,.4,'빽다방','#ffd200','#1a2b5a'],[.4,.6,'아담스꼬마김밥','#52484a','#fff'],[.6,.8,'월미당','#52484a','#f5d48a'],[.8,1,'정직유부','#e9e3d4','#5b3a1e']],
          upper:'ribbon', span:[.03,.97], spandrel:'#86857f', sill:.3, head:.86, module:1.6, core:[.46,.54],
          banners:[{f:2,u0:.03,u1:.44,text:'스터디카페',paper:'#2e2e33',ink:'#fff'},{f:2,u0:.56,u1:.97,text:'포커스타운',paper:'#ffffff',ink:'#1d3a6b'},
                   {f:5,u0:.56,u1:.97,text:'영어 수학 학원',paper:'#173f7a',ink:'#fff'}]},
        {at:17, min:15, ground:'shop', shops:[[.05,.6,'','#52484a','#fff']], upper:'punch', bays:5, wr:.55},
        {at:198, min:15, ground:'wall', upper:'punch', bays:5, wr:.45}],
      other:{ground:'blank', upper:'blank'},
      roofTop:[{x:0, z:14, w:5.5, h:3.3, d:6, col:'#9b9a94'}], tanks:[[6, 20]],
      billboard:{x:-8, z:1.8, w:10, h:2.4, text:'FOCUS TOWN', paper:'#1d3a6b', ink:'#fff'} }); }};

  // 리더스빌딩(궁동 482-2), 대학로 동쪽 길가. 지도 5층. 거리뷰 5e4wlUMoOtPXng_t1lk3XA(2026-11-11): 진회색 벽, 1층 간판 회갈색.
  area['osm:addr-3020012200104820002010453'] = {custom:true, style:'panel', wall:'#706f70', roof:'#8c8f8b', glass:'#405860', floors:5, height:18.6, front:288,
    detail(c){ block(c, {floors:5, ground:4.3, parapet:1.0, wall:'#6f6e6f', fin:'panel', trim:'#bdbcb7', glass:'#405860',
      sides:[
        {at:288, ground:'shop', shops:[[0,.35,'당당과자점','#79716c','#fff'],[.35,.68,'유럽샐러드','#3d6b3f','#fff'],[.68,1,'네이처백','#e7e1d3','#3b3b3b']],
          upper:'curtain', span:[.04,.96], module:1.4, spandrel:'#5e5d5e',
          banners:[{f:3,u0:.04,u1:.96,text:'여농팔레트',paper:'#f1ede4',ink:'#7b3b5a'}]},
        {at:18, ground:'shop', shops:[[.05,.5,'영차티컴퍼니','#2d2d2f','#f2d38a']], upper:'punch', bays:5, wr:.55},
        {at:198, ground:'blank', upper:'punch', bays:4, wr:.4}],
      other:{ground:'blank', upper:'blank'}, tanks:[[0, 16, 1, 1.6]] }); }};

  // 베스트탑빌딩, 대학로 84. 건축물대장 요약: 지상 6층 지하 1층, 2003 사용승인. 거리뷰 moatKxNie53H1n3JbvuDyg(2026-11-12): 1층 진청록 점포, 층 사이 띠.
  area['osm:1314648790'] = {custom:true, style:'panel', wall:'#c7c2b7', roof:'#8c8f8b', glass:'#46606a', floors:6, height:22.6, front:288,
    detail(c){ block(c, {floors:6, ground:4.3, parapet:1.0, wall:'#c7c2b7', fin:'stone', trim:'#b7b6a8', glass:'#46606a',
      sides:[
        {at:288, ground:'shop', shops:[[0,.5,'','#334244','#fff'],[.5,1,'','#334244','#fff']], signH:1.0,
          upper:'punch', bays:4, wr:.7, sill:.22, head:.86, banners:[{f:2,u0:.04,u1:.96,text:'베스트탑빌딩',paper:'#334244',ink:'#f2f0e8'}]},
        {at:18, ground:'shop', shops:[[.04,.45,'','#334244','#fff']], upper:'punch', bays:7, wr:.5},
        {at:198, ground:'wall', upper:'punch', bays:7, wr:.45}],
      other:{ground:'blank', upper:'blank'}, roofTop:[{x:0, z:20, w:4, h:3, d:5, col:'#bbb6ab'}], tanks:[[-4, 25]] }); }};

  // 인산빌딩, 대학로 동쪽 길가 남쪽. 지도 7층. 거리뷰 J8l3VtzH32w9JGq6n_innw(2026-11-12): 밝은 회색 미장, 1층 회갈색 간판 띠.
  area['osm:1314648789'] = {custom:true, style:'stone', wall:'#a9b1b5', roof:'#8c8f8b', glass:'#43606a', floors:7, height:25.6, front:287,
    detail(c){ block(c, {floors:7, ground:4.4, parapet:1.0, wall:'#aab1b4', fin:'stone', trim:'#d7dad8', glass:'#43606a',
      sides:[
        {at:287, ground:'shop', shops:[[0,.34,'다온텔레콤','#e4002b','#fff'],[.34,.68,'뷰티뷰','#79716c','#fff'],[.68,1,'','#e8e2d6','#333']],
          upper:'punch', bays:5, wr:.68, sill:.22, head:.88, core:[.84,.94],
          banners:[{f:2,u0:.04,u1:.8,text:'치과',paper:'#1b6e8c',ink:'#fff'}]},
        {at:197, ground:'wall', upper:'punch', bays:7, wr:.45},
        {at:17, ground:'shop', shops:[[.05,.4,'','#79716c','#fff']], upper:'punch', bays:7, wr:.45}],
      other:{ground:'blank', upper:'blank'}, roofTop:[{x:3, z:20, w:4.5, h:3, d:5, col:'#a7aeb1'}], tanks:[[-4, 22]] }); }};

  // ---------- 대학로 서쪽 길가 ----------
  // 파인빌딩, 대학로 서쪽 오거리 모서리. 지도 6층. 거리뷰 Wg0a1onBhUMAAbZs1tndwQ(2026-11-11): 진회색 벽. 1층 투썸플레이스.
  area['osm:1314648763'] = {custom:true, style:'panel', wall:'#706f70', roof:'#8c8f8b', glass:'#405860', floors:6, height:22.6, front:108,
    detail(c){ block(c, {floors:6, ground:4.5, parapet:1.0, wall:'#6c6b6c', fin:'panel', trim:'#b9b8b3', glass:'#3e565e',
      sides:[
        {at:108, ground:'shop', shops:[[0,1,'A TWOSOME PLACE','#c8102e','#fff']], upper:'curtain', module:1.3, span:[.03,.97], spandrel:'#59585a'},
        {at:18, ground:'shop', shops:[[0,.7,'TWOSOME','#c8102e','#fff']], upper:'punch', bays:4, wr:.6,
          vsign:{u:.88,f0:2,f1:6,text:'파인빌딩',paper:'#2a2a2c',ink:'#fff',w:1.1}}],
      other:{ground:'blank', upper:'blank'}, tanks:[[0, 6]] }); }};

  // 갤럭시오피스텔, 대학로81번길과 오거리 서쪽. 지도 5층. 거리뷰 i1lf8GXlWOwHUVSwHus2Ig(2026-11-11): 흰 벽, 간판 띠 여러 색.
  area['osm:471343781'] = {custom:true, style:'stone', wall:'#e5e1d8', roof:'#8c8f8b', glass:'#46606a', floors:5, height:18.4, front:96,
    detail(c){ block(c, {floors:5, ground:4.2, parapet:1.0, wall:'#e3dfd6', fin:'stone', trim:'#c4beb6', glass:'#46606a',
      sides:[
        {at:96, ground:'shop', shops:[[0,.3,'청년찌개','#52575c','#fff'],[.3,.62,'','#a4a2a1','#fff'],[.62,1,'','#788e9c','#fff']],
          upper:'punch', bays:6, wr:.55, core:[.45,.53], vsign:{u:.06,f0:2,f1:5,text:'갤럭시',paper:'#253a66',ink:'#fff',w:1.1}},
        {at:6, ground:'wall', upper:'punch', bays:5, wr:.5}, {at:186, ground:'wall', upper:'punch', bays:5, wr:.5}],
      other:{ground:'blank', upper:'punch', bays:6, wr:.35}, tanks:[[0, 14]] }); }};

  // ---------- 한밭대로 남쪽 길가(오거리 동쪽) ----------
  // 몽마르뜨빌딩. 지도 5층. 거리뷰 sJb29pkGVw15oIUYDWuEwg(2026-11-12): 베이지 벽, 1층 전체 CAFE PROFILE, 중간 진갈색 띠.
  area['osm:1314648781'] = {custom:true, style:'stone', wall:'#c5ae94', roof:'#8c8f8b', glass:'#46606a', floors:5, height:18.4, front:24,
    detail(c){ block(c, {floors:5, ground:4.3, parapet:1.0, wall:'#c5ae94', fin:'brick', trim:'#e3d7c4', glass:'#46606a',
      sides:[
        {at:24, ground:'shop', shops:[[.04,.98,'CAFE PROFILE','#ddd0be','#3a2a1d']], beltColor:'#4b4443',
          upper:'punch', bays:4, wr:.6, banners:[{f:2,u0:.05,u1:.95,text:'하늘통신',paper:'#1f5fae',ink:'#fff'}]},
        {at:294, ground:'wall', upper:'punch', bays:4, wr:.5}, {at:114, ground:'wall', upper:'punch', bays:4, wr:.5}],
      other:{ground:'blank', upper:'blank'}, tanks:[[0, 10]] }); }};

  // 남양빌딩. 지도 6층. 거리뷰 QUqHjXY8YgkGhJ40IUZ2mg(2026-11-12): 밝은 청회색, 간판 띠 회백.
  area['osm:1314648794'] = {custom:true, style:'stone', wall:'#a9b1b5', roof:'#8c8f8b', glass:'#43606a', floors:6, height:21.8, front:23,
    detail(c){ block(c, {floors:6, ground:4.2, parapet:1.0, wall:'#a9b1b5', fin:'stone', trim:'#d8dcdc', glass:'#43606a',
      sides:[
        {at:23, ground:'shop', shops:[[.0,.38,'','#c4beb6','#333'],[.38,1,'에스제이','#c4beb6','#1c3b6a']], upper:'punch', bays:3, wr:.66, core:[.0,.12]},
        {at:293, ground:'wall', upper:'punch', bays:5, wr:.5}, {at:113, ground:'wall', upper:'punch', bays:5, wr:.5}],
      other:{ground:'blank', upper:'blank'}, tanks:[[0, 12]] }); }};

  // 행복공간(궁동 487-2). 지도 5층 주거. 거리뷰 HYISre_xl-2CqxiRdR-ybg(2026-11-12): 밝은 회색, 창 많음.
  area['osm:addr-3020012200104870002000001'] = {custom:true, style:'stone', wall:'#c7c2b7', roof:'#8c8f8b', glass:'#4c6368', floors:5, height:16.6, front:21,
    detail(c){ block(c, {floors:5, ground:3.2, parapet:1.0, wall:'#c9c4b9', fin:'stone', trim:'#e1ddd4', glass:'#4c6368',
      sides:[{at:21, ground:'piloti', entry:[.44,.56], upper:'punch', bays:6, wr:.5, sill:.32, core:[.44,.56]}],
      other:{ground:'wall', upper:'punch', bays:5, wr:.4}, tanks:[[0, 10]] }); }};
  // ---------- 문화원로, 대학로75번길, 대학로81번길의 이름 있는 건물 ----------
  // 유성문화원, 문화원로 46(궁동 469-1, 유성문화원 안내). 지도 3층. 거리뷰 BMhZcB3kSHTnH3O-0oP7Cg(2026-11-11)는 동남쪽 정면.
  // 외장(밝은 석재와 화강석 기단), 현관 캐노피는 공공 문화시설의 흔한 꼴로 추정.
  area['osm:469910081'] = {custom:true, style:'stone', wall:'#e5e1d8', roof:'#8c8f8b', glass:'#4a646b', floors:3, height:13.2, front:124,
    detail(c){ const r = block(c, {floors:3, ground:4.6, parapet:1.2, wall:'#e3ded3', fin:'stone', trim:'#b9b3a6', glass:'#4a646b',
      sides:[
        {at:124, ground:'lobby', shops:[[.38,.62,'유성문화원','#e3ded3','#2a3f66']], base:'#a8a39a', shopGlass:'#3e5358',
          upper:'ribbon', span:[.06,.94], module:1.8, spandrel:'#d4cec2', sill:.3, head:.82, core:[.42,.58], coreGlass:'#4f676c'},
        {at:31, ground:'wall', upper:'punch', bays:6, wr:.5}],
      other:{ground:'wall', upper:'punch', wr:.4}, tanks:[[0, 18, 1.1, 1.6]] });
      // 현관 캐노피와 두 기둥
      const e = r.edges.filter(e => turn(e.bear, 124) < 30).reduce((a, e) => !a || e.len > a.len ? e : a, null);
      if (e) { e.box(e.len/2, 3.4, 3.2, 9, .45, 3.4, '#cfc9bd', 'stone');
        for (const u of [e.len/2-4, e.len/2+4]) e.box(u, 0, 3.0, .5, 3.4, .5, '#bdb7ab', 'stone'); } }};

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

  // 공영빌딩(궁동 462-12). 지도 6층. 거리뷰 FdtQcKVhjvcNsFJLCqj2QA(2026-11-11): 붉은 갈색 벽돌 타일.
  area['osm:addr-3020012200104620012010780'] = {custom:true, style:'brick', wall:'#a27b6b', roof:'#8c8f8b', glass:'#4c6368', floors:6, height:21.4, front:300,
    detail(c){ block(c, {floors:6, ground:4.0, parapet:1.0, wall:'#a27b6b', fin:'brick', trim:'#d8d2c6', glass:'#4c6368',
      sides:[{at:300, ground:'shop', shops:[[.04,.5,'','#52484a','#fff'],[.5,.96,'','#788e9c','#fff']], upper:'punch', bays:5, wr:.55, core:[.44,.54], vsign:{u:.95,f0:2,f1:5,text:'공영빌딩',paper:'#f1ede4',ink:'#5a2a20',w:1.1}},
             {at:30, ground:'wall', upper:'punch', bays:5, wr:.45}, {at:210, ground:'wall', upper:'punch', bays:5, wr:.45}],
      other:{ground:'blank', upper:'punch', bays:4, wr:.35}, roofTop:[{x:5, z:12, w:3.5, h:2.8, d:4, col:'#a27b6b', fin:'brick'}], tanks:[[-5, 14]] }); }};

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
