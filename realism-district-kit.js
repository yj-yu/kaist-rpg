// 캠퍼스 밖 동네 건물(궁동, 어은동 등)을 캠퍼스 입면 파이프라인(campus-realism.js)으로 그릴 때 쓰는 공용 도구.
// 건물 기록은 realism-<구역>.js가 KAIST_REALISM.<구역>["osm:<id>"]에 custom:true와 detail(c)로 넣고,
// detail 안에서 KaistDistrictKit.facade(c,{...})나 edge 도구를 부른다. 좌표는 미터, y는 1층 바닥 기준.
(() => {
  const kit = window.KaistDistrictKit = {};
  const compass = { N:[0,-1], S:[0,1], E:[1,0], W:[-1,0] };
  // c.polygon(정면 기준 좌표)의 변마다 도구를 만든다. u는 변을 따라 0..len, out은 바깥(+)으로 떨어진 거리.
  const inside = (p, x, z) => {
    let r = false;
    for (let i=0,j=p.length-1;i<p.length;j=i++) {
      const a=p[i], b=p[j];
      if ((a[1]>z)!==(b[1]>z) && x < (b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0]) r=!r;
    }
    return r;
  };
  kit.edges = c => {
    const p = c.polygon, list = [];
    for (let i = 0; i < p.length; i++) {
      const a = p[i], b = p[(i+1)%p.length], len = Math.hypot(b[0]-a[0], b[1]-a[1]);
      if (len < .3) continue;
      const t = [(b[0]-a[0])/len, (b[1]-a[1])/len];
      let n = [t[1], -t[0]];
      const mx = (a[0]+b[0])/2, mz = (a[1]+b[1])/2;
      if (inside(p, mx+n[0]*.05, mz+n[1]*.05)) n = [-n[0], -n[1]];
      list.push(edgeTool(c, i, a, b, len, t, n));
    }
    return list;
  };
  function edgeTool(c, index, a, b, len, t, n) {
    const start = a, dir = t;
    const at = (u, y, out=0) => [start[0]+dir[0]*u+n[0]*out, y, start[1]+dir[1]*u+n[1]*out];
    const heading = Math.atan2(n[0], -n[1]) * 180 / Math.PI;
    const name = Math.abs(n[0]) > Math.abs(n[1]) ? (n[0] > 0 ? 'E' : 'W') : (n[1] > 0 ? 'S' : 'N');
    const e = { c, index, len, n, dir, name, heading, at, mid: at(len/2, 0) };
    // 바깥을 보는 사각 면
    e.quad = (u0,u1,y0,y1,out,col,fin) => {
      if (u1-u0 > .003 && y1-y0 > .003) c.face([at(u0,y0,out),at(u1,y0,out),at(u1,y1,out),at(u0,y1,out)],col,fin);
    };
    // 변에 붙인 상자: u 가운데, 바닥 y, 벽에서 out만큼 나온 앞면, 깊이 d(벽 쪽으로), 폭 w, 높이 h.
    e.box = (u,y,out,w,h,d,col,fin) => {
      if (w<=0||h<=0||d<=0) return;
      const l=u-w/2, r=u+w/2, f=out, k=out-d, top=y+h;
      const P=(uu,yy,oo)=>at(uu,yy,oo);
      c.face([P(l,y,f),P(r,y,f),P(r,top,f),P(l,top,f)],col,fin);
      c.face([P(r,y,k),P(l,y,k),P(l,top,k),P(r,top,k)],col,fin);
      c.face([P(r,y,f),P(r,y,k),P(r,top,k),P(r,top,f)],col,fin);
      c.face([P(l,y,k),P(l,y,f),P(l,top,f),P(l,top,k)],col,fin);
      c.face([P(l,top,f),P(r,top,f),P(r,top,k),P(l,top,k)],col,fin);
      c.face([P(l,y,k),P(r,y,k),P(r,y,f),P(l,y,f)],col,fin);
    };
    // 공용 창 메시 한 장(벽면에 놓임). y는 창 아래 끝.
    e.glass = (u,y,w,h,glass,sash='pair',blinds=false) => {
      const [x,,z]=at(u,0,0);
      c.glazing?.(x,y+h/2,z,w,h,glass,sash,n,blinds);
    };
    // 간판 글자(campus-realism의 간판 캔버스). y는 글자 띠 가운데 높이.
    e.sign = (text,u,y,w,h,colors={},out=.12) => {
      const [x,,z]=at(u,0,out);
      // campus-realism 간판은 paper(바탕), ink(글자)를 읽는다. bg, fg도 받아 준다.
      c.sign(text,x,y,z,w,h,Object.assign({paper:colors.bg,ink:colors.fg},colors),n);
    };
    return e;
  }
  // Fit a short concrete transition inside a surveyed passage. Sample both
  // ends before registering any faces, so the ramp cannot raise itself.
  // The slope, narrow nosing and surface finish are estimates.
  kit.driveSill=(e,left,right,floor,drain=false)=>{
    const c=e.c;
    const end=(u,d)=>{
      const [x,,z]=e.at(u,0,d);
      return Math.max(floor,c.apronAt?.(x,z)??c.walkAt(x,z))+.004;
    };
    const start=-.48,stop=.035;
    const ends=[left,right].map(u=>[end(u,start),end(u,stop)]);
    const point=(u,d,lift=0)=>{
      const t=(u-left)/(right-left),s=(d-start)/(stop-start);
      const h=i=>ends[i][0]*(1-s)+ends[i][1]*s;
      return e.at(u,h(0)*(1-t)+h(1)*t+lift,d);
    };
    const strip=(a,b,d0,d1,lift=0)=>[point(a,d0,lift),point(b,d0,lift),point(b,d1,lift),point(a,d1,lift)];
    // Split the walk surface at the inlays. A single diagonal across a
    // twisted entrance can otherwise cut through the drain on one side.
    function band(a,b,tint='#a29c91',finish='stone'){
      const top=strip(left,right,a,b);
      if(c.walkFace)c.walkFace(top,tint,finish);
      else c.face(top,tint,finish);
    }
    for(const d of [start,stop]){
      const low=u=>e.at(u,floor-.012,d);
      c.face([point(left,d),point(right,d),low(right),low(left)],'#716d68','stone');
    }
    band(-.012,.024,'#69655f','metal');
    band(.024,stop);
    if(drain){
      band(start,-.22);
      band(-.22,-.065,'#484948','metal');
      band(-.065,-.012);
      // The channel is two flat triangles even on a twisted driveway.
      // Clip every estimated bar to that diagonal, with equal clearance
      // at both ends. Use the already sampled heights throughout.
      const [a,b,cross,d]=strip(left,right,-.22,-.065);
      const bar=(s,t)=>e.at(left+(right-left)*s,.007+a[1]*(1-Math.max(s,t))+
        b[1]*Math.max(0,s-t)+cross[1]*Math.min(s,t)+d[1]*Math.max(0,t-s),-.22+.155*t);
      for(let u=left+.04;u<right-.04;u+=.12){
        const l=(u-left)/(right-left),r=(u+.031-left)/(right-left);
        const lo=.01/.155,hi=1-lo;
        const corners=[[l,lo],[r,lo],[r,hi],[l,hi]];
        for(const side of [-1,1]){
          const poly=[];
          corners.forEach(([s,t],i)=>{
            const [x,y]=corners[(i+1)%4];
            if(side*(s-t)>=0)poly.push(bar(s,t));
            if((s-t)*(x-y)<0){
              const joint=s===x?s:t;
              poly.push(bar(joint,joint));
            }
          });
          if(poly.length>=3)c.face(poly,'#969897','metal');
        }
      }
    }else{
      let last=start;
      for(const d of [-.32,-.24,-.16]){
        band(last,d);
        band(d,d+.018,'#726e68');
        last=d+.018;
      }
      band(last,-.012);
    }
  };
  // Inferred cast-iron grid. Sample the finished slope once per
  // sector. These are decorative surfaces, never new walk triangles.
  kit.treeWell=(e,u,out,r)=>{
    const [x,,z]=e.at(u,0,out),c=e.c;
    const surface=(a,b)=>c.apronAt?.(a,b)??c.walkAt(a,b);
    // Road polygons use a one-pixel depth bias. Raise the casting
    // above it at walking distance, bevel the lip back to the pavement.
    const center=[x,surface(x,z)+.036,z];
    const spokes=Array.from({length:12},(_,i)=>{
      const a=i*Math.PI/6,dx=r*Math.cos(a),dz=r*Math.sin(a);
      const rise=surface(x+dx,z+dz)+.036-center[1];
      return t=>[x+t*dx,center[1]+t*rise-(t===1?.033:0),z+t*dz];
    });
    const draw=(points,color,finish='metal')=>(c.sillReturn||c.face).call(c,points,color,finish);
    spokes.forEach((p,i)=>{
      const q=spokes[(i+1)%spokes.length];
      const band=(a,b,color)=>draw([p(a),q(a),q(b),p(b)],color);
      draw([center,q(.46),p(.46)],i%3?'#594739':'#665140','stone');
      band(.46,.53,'#494641');
      band(.53,.89,'#292826');
      band(.89,.95,'#5f5b53');
      band(.95,1,'#454440');
      // Split each cast sector into four drain slots. Only the
      // highlights sit above the dark bed. Follow the same apron
      // interpolation at both ends so the rings meet across a slope.
      const point=(t,f,h)=>{
        const a=p(t),b=q(t);
        return [a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f+h,a[2]+(b[2]-a[2])*f];
      };
      function bar(a,b,l,r,h,color){
        draw([point(a,l,h),point(a,r,h),point(b,r,h),point(b,l,h)],color);
      }
      bar(.53,.89,0,.19,.005,'#716e66');
      bar(.53,.89,.53,.62,.005,'#625e54');
      for(const [l,r] of [[.19,.53],[.62,1]])
        bar(.684,.742,l,r,.005,'#65625a');
      if(i%3===0)bar(.899,.943,.44,.55,.004,'#989285');
    });
  };
  // Pruned deciduous trees in November surveys. Root positions come from
  // ground rays. Branch spread, twig angles and remaining leaves are inferred.
  // Submit to the existing district batch so no tree needs its own draw call.
  kit.streetTree = (e,u,out,height,spread,seed,leaves=true) => {
    const [x,,z]=e.at(u,0,out), base=e.c.walkAt(x,z)-.04;
    const point=(dx,y,d)=>e.at(u+dx*spread,base+y*height,out+d*spread);
    // Tapered rings replace the two intersecting flat trunk cards.
    // The base, fork and taper use the same local slope and surveyed stem.
    const bark=leaves?['#65594a','#7a6a57','#83735e']:['#594942','#6d5a51','#78655b'];
    function ring(p,r,n){
      return Array.from({length:n},(_,i)=>{
        const a=seed+i*2*Math.PI/n;
        return [p[0]+r*Math.cos(a),p[1],p[2]+r*Math.sin(a)];
      });
    }
    function limb(a,b){
      for(let i=0;i<a.length;i++){
        const j=(i+1)%a.length;
        e.c.face([a[i],b[i],b[j],a[j]],bark[i%3],'paint');
      }
    }
    const fork=point(.02,.39,0),radius=leaves ? .071 : .1;
    // Flare the buttresses into the apron at the two tree wells. Keep
    // their tips inside the 0.46r soil opening. Use the same seven faces.
    const root=ring(point(0,0,0),radius*1.46,7).map(([a,h,b],i)=>{
      const flare=1+.22*Math.cos(3*i*2*Math.PI/7+seed);
      a=x+(a-x)*flare;
      b=z+(b-z)*flare;
      return [a,(e.c.apronAt?.(a,b)??base+.04)-.04,b];
    });
    const collar=ring(point(.004,.044,0),radius,7);
    limb(root,collar);
    const crown=ring(fork,.06,7);
    limb(collar,crown);
    for(let i=1;i<6;i++)e.c.face([crown[0],crown[i],crown[i+1]],bark[0],'paint');
    // Keep winter spurs in the same street-local frame as their parent.
    // Previously the secondary branches used global X/Z, even on rotated lots.
    const offsetPoint=(p,u,h,d)=>{
      const q=point(u,0,d);
      return [p[0]+q[0]-x,p[1]+h,p[2]+q[2]-z];
    };
    for(let i=0;i<7;i++){
      const a=seed+i*2.4,dx=Math.cos(a),dz=Math.sin(a);
      const reach=i===0 ? .15 : .68+.18*Math.sin(i*5+seed*3);
      const y=.98-reach*.27;
      const bend=point(dx*reach*.49,.61+.036*Math.sin(a*3),dz*reach*.44);
      // A crooked scaffold and a staggered crotch break up the radial fan.
      // The hinge, taper and twig spread are estimates, not new tree sites.
      const drift=.074*Math.sin(3*a+seed);
      const knee=point(.02+dx*reach*.18-dz*drift,.478+.034*Math.cos(2*a),dz*reach*.18+dx*drift);
      const joint=ring(knee,.031,3);
      limb(ring(fork,.037,3),joint);
      limb(joint,ring(bend,.021,3));
      for(const j of [-1,0,1]){
        // Vary the pruned crown without moving the recorded stem or
        // extending the leader. Keep the seed stable across chunk loads.
        const split=j*(.205+.062*Math.sin(a*5+j));
        const p=dx*reach-dz*split,q=dz*reach+dx*split;
        const h=y-Math.abs(j)*(.069+.033*Math.cos(a*4+j));
        const tip=point(p,h,q);
        // The leader is straight. Offsetting its spur by the lateral
        // bow left it floating up to 11 cm off the actual branch.
        const bow=j===0?0:.054*Math.sin(a*7+j);
        const elbow=offsetPoint(bend.map((v,k)=>(v+tip[k])*.5),-dz*bow,0,dx*bow);
        if(j===0)limb(ring(bend,.018,3),ring(tip,.007,3));
        else {
          // Reserve closed sections for the leader. Its two slender
          // laterals use the same two-sided ribbons as the finer shoots.
          const edge=(v,w)=>offsetPoint(v,-dz*w/spread,0,dx*w/spread);
          const left=edge(elbow,-.013),right=edge(elbow,.013);
          e.c.face([edge(bend,-.018),edge(bend,.018),right,left],bark[1],'paint');
          e.c.face([left,right,edge(tip,.007),edge(tip,-.007)],bark[0],'paint');
        }
        // One angled shoot forks partway along each exposed winter limb.
        // Both segments use the existing two-sided bark batch.
        if(!leaves){
          const start=elbow;
          const side=j||((i%2)?-1:1);
          const spur=(d,r,y)=>offsetPoint(start,d*dx-r*dz,height*y,d*dz+r*dx);
          const mid=spur(.073,side*.123,.046);
          const end=spur(.19,side*.172,.082+.022*Math.sin(a));
          const edge=(v,w)=>offsetPoint(v,w*dx/spread,0,w*dz/spread);
          const left=edge(mid,-.007),right=edge(mid,.007);
          e.c.face([edge(start,-.012),edge(start,.012),right,left],bark[1],'paint');
          e.c.face([left,right,edge(end,.002),edge(end,-.002)],bark[0],'paint');
        }
        // Small two-sided twigs share a tip with the last branch. Each
        // remaining leaf starts on a twig and hangs at its own angle.
        for(const side of [-1,1]){
          const angle=a+side*1.14+j*.48;
          const X=p+.12*Math.cos(angle),Z=q+.12*Math.sin(angle);
          const end=point(X,h+.038+.013*Math.sin(3*angle),Z);
          const offset=(v,r)=>offsetPoint(v,-r*Math.sin(angle)/spread,0,r*Math.cos(angle)/spread);
          e.c.face([offset(tip,-.008),offset(tip,.008),offset(end,.002),offset(end,-.002)],bark[0],'paint');
          if(!leaves)continue;
          for(const t of (side<0?[.54,1]:[.82])){
            const stem=tip.map((v,k)=>v+(end[k]-v)*t);
            const length=.101+.027*Math.sin(angle*4+t),w=length*.36;
            const advance=along=>along*.52/spread;
            const leaf=(along,across)=>offsetPoint(stem,
              advance(along)*Math.cos(angle)-across*Math.sin(angle)/spread,-along*.84,
              advance(along)*Math.sin(angle)+across*Math.cos(angle)/spread);
            e.c.face([stem,leaf(.42*length,w),leaf(length,0),leaf(.5*length,-w)],
              ['#a18a44','#be9b41','#847038'][(i+j+side+3)%3],'paint');
          }
        }
      }
    }
  };
  kit.edgeTool = edgeTool;
  kit.compass = compass;

  // 벽 한 줄(한 층의 한 변)에 창 구멍을 남기고 벽을 채운다. openings: [{u,w,sill,head,...}] (u는 가운데)
  function wallWithOpenings(e, y0, y1, openings, wall, fin) {
    const list = openings.slice().sort((p,q)=>p.u-q.u);
    let last = 0;
    for (const o of list) {
      const l = Math.max(0,o.u-o.w/2), r = Math.min(e.len,o.u+o.w/2);
      e.quad(last, l, y0, y1, 0, wall, fin);
      e.quad(l, r, y0, y0+o.sill, 0, wall, fin);
      e.quad(l, r, y0+o.head, y1, 0, wall, fin);
      last = r;
    }
    e.quad(last, e.len, y0, y1, 0, wall, fin);
  }
  kit.wallWithOpenings = wallWithOpenings;

  // 한국 동네 건물 한 채의 기본 입면.
  // opts: floors, story(층고 m), ground(1층 높이), wall, fin, trim, glass, roof,
  //  edges:{N|E|S|W|index:{...}} 변마다: blank(맞벽, 창 없음), bay, win:[폭,창대,창높이] 비율, sash,
  //   shop:{from,to,glass,frame,sign,signColor,text,textColor,awning}, piloti:true, upperWall, rows:[층별 창 위치 배열]
  //  parapet(높이), roofTop: [{x,z,w,d,h,col}] (정면 좌표의 옥탑), belt: 층 사이 띠 색
  kit.facade = (c, o) => {
    const floors = o.floors || c.floors, height = c.height;
    const groundH = o.ground || Math.min(4.2, height/floors*1.15);
    const story = floors > 1 ? (height - groundH - (o.parapet ?? .9)) / (floors-1) : height - (o.parapet ?? .9);
    const wall = o.wall || '#d8d3c8', fin = o.fin || 'paint', trim = o.trim || wall, glass = o.glass || '#5f7b83';
    const edges = kit.edges(c);
    const roofY = groundH + story*(floors-1);
    for (const e of edges) {
      const spec = Object.assign({}, o.all, o.edges?.[e.name], o.edges?.[e.index]);
      const ew = spec.wall || wall, ef = spec.fin || fin;
      // 1층
      const shop = spec.shop;
      if (spec.piloti) {
        // 필로티: 기둥만 있고 뒤로 들어간 어두운 주차 공간
        const n = Math.max(2, Math.round(e.len/5.2)+1);
        for (let i=0;i<n;i++) e.box(Math.min(e.len-.25,Math.max(.25,e.len*i/(n-1))),0,.02,.45,groundH,.45,spec.pier||'#b9b6ae',ef);
        e.quad(0,e.len,0,groundH,-3.2,'#4b4d4c','paint');
        e.quad(0,e.len,groundH-.35,groundH,0,spec.pier||ew,ef);
      } else if (shop) {
        const from = shop.from ?? 0, to = shop.to ?? e.len;
        e.quad(0, from, 0, groundH, 0, spec.base || ew, ef);
        e.quad(to, e.len, 0, groundH, 0, spec.base || ew, ef);
        kit.storefront(e, from, to, groundH, shop);
      } else if (spec.blank) {
        e.quad(0, e.len, 0, groundH, 0, spec.base || ew, ef);
      } else {
        const bays = Math.max(1, Math.round(e.len/(spec.bay||3.6)));
        const [wr,sr,hr] = spec.win || [.42,.32,.8];
        const ops = [];
        for (let j=0;j<bays;j++) ops.push({u:e.len*(j+.5)/bays,w:e.len/bays*wr,sill:groundH*sr,head:groundH*hr});
        wallWithOpenings(e,0,groundH,ops,spec.base||ew,ef);
        for (const q of ops) e.glass(q.u,q.sill,q.w,q.head-q.sill,spec.glass||glass,spec.sash||'pair');
      }
      // 위층
      for (let f=1; f<floors; f++) {
        const y0 = groundH + story*(f-1), y1 = y0 + story;
        if (spec.blank || spec.upperBlank) { e.quad(0,e.len,y0,y1,0,spec.upperWall||ew,ef); continue; }
        const rows = spec.rows?.[f] || spec.rows?.default;
        let ops;
        if (rows) ops = rows.map(([u0,u1,sill=.3,head=.82])=>({u:(u0+u1)/2*e.len,w:(u1-u0)*e.len,sill:story*sill,head:story*head}));
        else {
          const bays = Math.max(1, Math.round(e.len/(spec.bay||3.6)));
          const [wr,sr,hr] = spec.win || [.5,.3,.8];
          ops = [];
          for (let j=0;j<bays;j++) ops.push({u:e.len*(j+.5)/bays,w:e.len/bays*wr,sill:story*sr,head:story*hr});
        }
        wallWithOpenings(e,y0,y1,ops,spec.upperWall||ew,ef);
        for (const q of ops) e.glass(q.u,y0+q.sill,q.w,q.head-q.sill,spec.glass||glass,spec.sash||'pair',true);
        if (spec.sills !== false) for (const q of ops) e.box(q.u,y0+q.sill-.07,.05,q.w+.12,.07,.1,trim,'paint');
        if (o.belt) e.box(e.len/2,y0-.12,.04,e.len,.18,.06,o.belt,'paint');
      }
      // 옥상 난간
      const ph = o.parapet ?? .9;
      e.quad(0,e.len,roofY,roofY+ph,0,spec.upperWall||ew,ef);
      e.box(e.len/2,roofY+ph,.04,e.len+.08,.08,.32,o.coping||trim,'paint');
    }
    kit.roof(c, roofY, o.roof || '#9a9c96');
    for (const r of o.roofTop || []) c.box(r.x, roofY, r.z, r.w, r.h, r.d, r.col || wall, r.fin || fin);
    return { edges, groundH, story, roofY };
  };

  // 평지붕(윤곽 삼각분할). 구멍은 무시.
  kit.roof = (c, y, col) => {
    const T = window.THREE, pts = c.polygon.map(q=>new T.Vector2(q[0],q[1]));
    for (const tri of T.ShapeUtils.triangulateShape(pts, [])) {
      const v = tri.map(i=>[c.polygon[i][0], y, c.polygon[i][1]]);
      c.face([v[0],v[2],v[1]], col, 'paint');
      c.face([v[0],v[1],v[2]], col, 'paint');
    }
  };

  // 1층 상가 한 칸: 유리 진열창, 문, 위쪽 간판 띠, 차양.
  // s: {glass, frame, sign(띠 색), text, textColor, awning(색), bays, door:'left'|'center'|'right'|false, signH}
  kit.storefront = (e, from, to, groundH, s={}) => {
    const w = to-from, signH = s.signH ?? Math.min(1.1, groundH*.27), glassTop = groundH - signH - .1;
    const frame = s.frame || '#3c4244', glassCol = s.glass || '#4e6264';
    // 진열창(뒤로 12cm)
    e.quad(from, to, 0, .25, 0, s.kick || '#5d605f', 'paint');
    e.quad(from, to, .25, glassTop, -.12, glassCol, 'glass');
    // 가게 안이 비치는 어두운 바탕 한 겹(유리 뒤)
    e.quad(from, to, .25, glassTop, -1.6, s.inside || '#5f5a52', 'paint');
    const bays = s.bays || Math.max(1, Math.round(w/1.6));
    for (let j=0;j<=bays;j++) e.box(from + w*j/bays, 0, .02, .07, glassTop, .14, frame, 'paint');
    e.box(from+w/2, glassTop, .02, w, .08, .14, frame, 'paint');
    e.box(from+w/2, 2.25, -.02, w, .05, .1, frame, 'paint');
    // 문짝 손잡이
    const door = s.door ?? 'center';
    if (door) {
      const du = door==='left' ? from+w/bays/2 : door==='right' ? to-w/bays/2 : from+w/2;
      e.box(du-.08, .9, .06, .03, .5, .04, '#c9c9c4', 'paint');
      e.box(du+.08, .9, .06, .03, .5, .04, '#c9c9c4', 'paint');
    }
    // 간판 띠
    if (s.sign !== false) {
      e.box(from+w/2, glassTop+.1, .22, w, signH, .2, s.sign || '#f1efe9', 'paint');
      if (s.text) e.sign(s.text, from+w/2, glassTop+.1+signH/2, w*.9, signH*.76, {bg:s.sign||'#f1efe9',fg:s.textColor||'#222'}, .33);
    }
    if (s.awning) {
      const y = glassTop - .05, depth = s.awningDepth || .9;
      const P=(u,yy,o)=>e.at(u,yy,o);
      e.c.face([P(from,y+.4,0),P(to,y+.4,0),P(to,y,depth),P(from,y,depth)],s.awning,'paint');
      e.box(from+w/2, y-.02, depth+.02, w, .32, .04, s.awning, 'paint');
      e.box(from+w/2, y+.18, depth*.5+.02, w, .06, depth, s.awning, 'paint');
    }
  };

  // 같은 층마다 반복되는 발코니 줄(아파트, 다세대)
  kit.balconies = (e, floorsFrom, floorsTo, groundH, story, units, o={}) => {
    for (let f=floorsFrom; f<floorsTo; f++) {
      const y = groundH + story*(f-1);
      for (const [u0,u1] of units) {
        const w=(u1-u0)*e.len, u=(u0+u1)/2*e.len, d=o.depth||1.2;
        e.box(u, y-.18, d, w, .18, d, o.slab||'#d9d6cc', 'paint');
        e.box(u, y, d, w, o.rail||1.0, .06, o.front||'#e4e1d8', o.fin||'paint');
        if (o.glass) e.quad(u-w/2+.05, u+w/2-.05, y+(o.rail||1)+.02, y+story-.25, d-.03, o.glass, 'glass');
      }
    }
  };

  // 지붕 위 작은 것들: 물탱크(원통), 실외기
  kit.tank = (c, x, y, z, r=1, h=1.6, col='#3f7fb6') => c.cylinder(x, y, z, r, h, col, 12);
  kit.condenser = (e, u, y, out=.35, col='#dcddd8') => {
    e.box(u, y, out+.02, .8, .6, .3, col, 'paint');
    e.box(u+.1, y+.1, out+.03, .4, .4, .01, '#4a4f52', 'paint');
  };
})();
