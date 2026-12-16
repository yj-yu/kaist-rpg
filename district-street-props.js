/* district-street-props.js: 캠퍼스 밖 어은동, 궁동 골목의 전봇대와 전깃줄, 가게 앞 입간판.
   코리아월드 RPG의 street-poles.js, sidewalk-boards.js 규칙을 참고해 KRPG API로 새로 썼다. 절차적 추정이고 실측이 아니다.
   - 전봇대: 캠퍼스 밖 동네길(residential, unclassified, living_street)을 따라 약 32m마다 포장(차도, 보도)이 끝나는 바로 바깥에
     콘크리트 기둥, 완목, 애자. 넷에 하나꼴로 변압기 통. 다른 길과 만나는 곳 8m 안은 건너뛴다.
     같은 길의 이웃 기둥끼리 처진 전깃줄 세 가닥(LineSegments).
   - 입간판: 캠퍼스 밖 OSM 식당, 카페, 술집, 분식, 빵집, 편의점 점(© OpenStreetMap contributors, ODbL)마다
     가까운 길 쪽 건물 벽 바로 앞에 A자 간판. 고화질의 환영 인쇄물은 추정이다.
   그리기 호출 3번(기둥, 줄, 간판), 기둥과 간판은 카메라 주변만. 전봇대만 보행 충돌. */
window.KRPG.onBuilt(K => {
  "use strict";
  const T = window.THREE, P = window.KaistProps, D = K.D, low = K.tier === "low";
  if (!P || !D) return;
  const LANES = ["residential", "unclassified", "living_street"];
  const ROADS = new Set(["primary", "secondary", "tertiary", "residential", "unclassified", "service", "living_street", "primary_link", "secondary_link", "tertiary_link"]);
  const outside = (x, z) => !P.onCampus(K, x, z) && x > D.bounds[0] + 20 && x < D.bounds[2] - 20 && z > D.bounds[1] + 20 && z < D.bounds[3] - 20;
  // 교차로: 다른 길 끝점이나 다른 길 꼭짓점이 가까운 곳
  const nodes = new Map();
  for (const r of D.r) if (r.p && ROADS.has(r.t)) for (const [x, z] of r.p) { const k = Math.round(x / 4) + ":" + Math.round(z / 4); nodes.set(k, (nodes.get(k) || 0) + 1); }
  const junction = (x, z) => {
    for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) if ((nodes.get((Math.round(x / 4) + a) + ":" + (Math.round(z / 4) + b)) || 0) > 1) return true;
    return false;
  };
  const poles = [], wires = [];
  function utilityWireSeats(lowQuality){
    const phase=[[-.8,9.51,.55],[0,10.18,.62],[.8,9.51,.55]];
    return lowQuality?phase:phase.map(a=>[...a,.012]).concat([
      [-.52,8.42,.76,.017],[.52,8.42,.76,.017],[0,7.76,1.0,.025]
    ]);
  }
  const STEP = 32;
  for (const r of D.r) {
    if (!LANES.includes(r.t) || !r.p || r.p.length < 2 || r.tu) continue;
    let walked = STEP * .5, prev = null;
    const side = (Math.round(r.p[0][0] * 3 + r.p[0][1]) & 1) ? 1 : -1;
    for (let i = 1; i < r.p.length; i++) {
      const [ax, az] = r.p[i - 1], [bx, bz] = r.p[i], L = Math.hypot(bx - ax, bz - az);
      if (L < .5) continue;
      const ux = (bx - ax) / L, uz = (bz - az) / L, nx = -uz * side, nz = ux * side;
      walked += L;
      while (walked >= STEP) {
        walked -= STEP;
        const t = Math.max(0, L - walked), px = ax + ux * t, pz = az + uz * t;
        if (!outside(px, pz) || junction(px, pz)) { prev = null; continue; }
        let at = null;
        for (let d = .5; d <= 10; d += .25) {
          const x = px + nx * d, z = pz + nz * d, road = K.roadAt(x, z);
          // 차도뿐 아니라 보도, 보행 포장도 벗어난 첫 자리(골목 담장 쪽)
          if (!road) { const fx = x + nx * .3, fz = z + nz * .3; if (P.free(K, fx, fz) && !K.roadAt(fx, fz)) at = [fx, fz]; break; }
        }
        if (!at) { prev = null; continue; }
        // Nongdae-ro 19 (SjvdRIDqP0JqraLvuBjBpQ): the wall centre is clear.
        // Estimate the support near the east corner, retaining the pole index
        // used by adjacent props and the same location for wires and collision.
        if (Math.hypot(at[0]+722.29,at[1]-838.52)<.45 &&
            P.free(K,-714.7,842.05) && !K.roadAt(-714.7,842.05)) at=[-714.7,842.05];
        // The entire visible shop sign at Nongdae-ro 3 is unobstructed
        // in GqB6p0KOlFt1bYDmkYiHvw. Estimate a support beyond the east jamb.
        if (Math.hypot(at[0]+672.47,at[1]-1011.19)<.45 &&
            P.free(K,-668.25,1009.8) && !K.roadAt(-668.25,1009.8)) at=[-668.25,1009.8];
        const pole = { x: at[0], y: P.ground(K, at[0], at[1]), z: at[1], yaw: Math.atan2(ux, uz), tr: (Math.round(at[0] * 13 + at[1] * 7) & 3) === 0 };
        poles.push(pole);
        if (prev && Math.hypot(prev.x - pole.x, prev.z - pole.z) < 45) wires.push([prev, pole]);
        prev = pole;
      }
    }
  }
  // 전봇대: 높이 10m 콘크리트, 완목(길과 직각), 애자 셋. 변압기는 따로 인스턴스 두 벌을 만들지 않고 넷에 하나만 다른 모양.
  const seg = low ? 6 : 8;
  const poleParts = (add, transformer) => {
    add(new T.CylinderGeometry(.13, .19, 10, seg).translate(0, 5, 0), "#b6b2a8");
    P.box(add, 1.9, .1, .1, 0, 9.3, 0, "#8a8f92",1);
    // Outer phases sit on the crossarm while the centre phase clears the
    // concrete shaft on a top pin. Wire endpoints below use these exact seats.
    for(const [x,base,top] of [[-.8,9.35,9.51],[0,10,10.18],[.8,9.35,9.51]]){
      const h=top-base;
      add(new T.CylinderGeometry(.05,.06,h,low?4:6,1,true).translate(x,base+h/2,0),"#e8e8e0",3);
      add(new T.CircleGeometry(.05,low?4:6).rotateX(-Math.PI/2).translate(x,top,0),"#d3cec1",3);
      if(!low)for(const y of [base+h*.38,base+h*.68])
        add(new T.CylinderGeometry(.074,.054,.028,6,1,true).translate(x,y,0),"#d7d4cb",3);
    }
    P.box(add, 1.2, .08, .08, 0, 8.4, 0, "#8a8f92",1);
    if(!low){
      for(const y of [.3,1.56,2.36,3.74,6.84,8.37]){
        const r=.198-y*.006;
        add(new T.CylinderGeometry(r,r,.053,seg,1,true).translate(0,y,0),"#696f70",1);
      }
      // One fitted sleeve. The alternating angled strips share boundaries
      // rather than floating over the tapered shaft. Dimensions inferred.
      const levels=[.52,.66,.85,1.01,1.20,1.34];
      for(let j=1;j<levels.length;j++){
        const strip=new T.CylinderGeometry(1,1,1,seg,1,true);
        const p=strip.attributes.position;
        for(let i=0;i<p.count;i++){
          const row=p.getY(i)>0?j:j-1;
          const h=levels[row]+(row>0 && row<levels.length-1 ? .085*p.getX(i) : 0);
          const r=.197-.006*h;
          p.setXYZ(i,p.getX(i)*r,h,p.getZ(i)*r);
        }
        add(strip,j%2?"#424445":"#d2a534",1);
      }
      P.box(add,.18,.32,.14,.195,2.04,0,"#747979",1);
      add(new T.PlaneGeometry(.14,.22).translate(.195,2.04,.085),"#a7acaa",1);
      P.bar(add,[.19,2.2,0],[.15,6.88,0],.018,"#37393b",5,1);
    }
    P.box(add,.22,.3,.026,0,2.6,.18,"#f2d23a",4);
    if (transformer) {
      add(new T.CylinderGeometry(.3,.3,.9,seg,1,true).translate(0,7.3,-.42),"#9aa1a4",1);
      add(new T.CircleGeometry(.3,seg).rotateX(Math.PI/2).translate(0,6.85,-.42),"#656869",1);
      if(!low){
        P.box(add,.4,.08,.62,0,6.81,-.32,"#646765",1);
        P.bar(add,[0,6.47,-.14],[0,6.78,-.55],.029,"#666968",4,1);
      }
      add(new T.CylinderGeometry(.32, .32, .06, seg).translate(0, 7.78, -.42), "#7f8689",1);
    }
  };
  const plain = P.build(add => poleParts(add, false)), boxed = P.build(add => poleParts(add, true));
  const poleMaterial=low?null:P.surfaceMaterial(T);
  const a = P.near(K, plain, poles.filter(p => !p.tr), { name: "district-utility-poles", range: 230, lowRange: 140, material:poleMaterial });
  const b = P.near(K, boxed, poles.filter(p => p.tr), { name: "district-utility-transformers", range: 230, lowRange: 140, material:poleMaterial });
  // 전깃줄: 완목 사이의 전력선과 그 아래 통신 묶음을 서로 다른
  // 높이와 처짐으로 연결한다. 위치와 굵기는 거리 사진이 없는 구간의 추정이다.
  if (wires.length) {
    const strands=utilityWireSeats(low);
    if(low){
      const v=[];
      for(const [p,q] of wires)for(const [o,y,sway] of strands){
        const pa=[p.x+Math.cos(p.yaw)*o,p.y+y,p.z-Math.sin(p.yaw)*o];
        const qa=[q.x+Math.cos(q.yaw)*o,q.y+y,q.z-Math.sin(q.yaw)*o];
        let last=pa;
        for(let k=1;k<=6;k++){
          const t=k/6,sag=Math.sin(t*Math.PI)*sway;
          const pt=[pa[0]+(qa[0]-pa[0])*t,pa[1]+(qa[1]-pa[1])*t-sag,pa[2]+(qa[2]-pa[2])*t];
          v.push(...last,...pt);last=pt;
        }
      }
      const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(v,3));
      const lines=new T.LineSegments(g,new T.LineBasicMaterial({color:"#2a2c2e"}));
      lines.name="district-wires";K.scene.add(lines);
    }else{
      // Share each five-sided ring between adjacent spans. This is about
      // one tenth of the vertices produced by separate cylinder segments.
      const positions=[],normals=[],indices=[],sides=5,steps=8;
      const centre=new T.Vector3(),tangent=new T.Vector3(),side=new T.Vector3(),rim=new T.Vector3(),radial=new T.Vector3();
      const up=new T.Vector3(0,1,0),points=[];
      for(const [p,q] of wires)for(const [o,y,sway,radius] of strands){
        points.length=0;
        const pa=[p.x+Math.cos(p.yaw)*o,p.y+y,p.z-Math.sin(p.yaw)*o];
        const qa=[q.x+Math.cos(q.yaw)*o,q.y+y,q.z-Math.sin(q.yaw)*o];
        for(let k=0;k<=steps;k++){
          const t=k/steps,sag=Math.sin(t*Math.PI)*sway;
          points.push(new T.Vector3(pa[0]+(qa[0]-pa[0])*t,pa[1]+(qa[1]-pa[1])*t-sag,pa[2]+(qa[2]-pa[2])*t));
        }
        const base=positions.length/3;
        for(let k=0;k<=steps;k++){
          centre.copy(points[k]);
          tangent.subVectors(points[Math.min(steps,k+1)],points[Math.max(0,k-1)]).normalize();
          side.crossVectors(tangent,up).normalize();
          rim.crossVectors(side,tangent).normalize();
          for(let j=0;j<sides;j++){
            const a=j*Math.PI*2/sides;
            radial.copy(side).multiplyScalar(Math.cos(a)).addScaledVector(rim,Math.sin(a));
            positions.push(centre.x+radial.x*radius,centre.y+radial.y*radius,centre.z+radial.z*radius);
            normals.push(radial.x,radial.y,radial.z);
          }
        }
        for(let k=0;k<steps;k++)for(let j=0;j<sides;j++){
          const a=base+k*sides+j,b=base+k*sides+(j+1)%sides,c=a+sides,d=b+sides;
          indices.push(a,c,b,b,c,d);
        }
      }
      const cable=new T.BufferGeometry();
      cable.setAttribute("position",new T.Float32BufferAttribute(positions,3));
      cable.setAttribute("normal",new T.Float32BufferAttribute(normals,3));
      cable.setIndex(indices);
      const material=new T.MeshStandardMaterial({color:"#25282a",roughness:.72,metalness:.08});
      const cells=new Map(),cellSize=240;
      // Remap shared rings within each spatial cell. Native frustum culling
      // then rejects the rest of the district without duplicating every face.
      for(let i=0;i<indices.length;i+=3){
        const ia=indices[i],ib=indices[i+1],ic=indices[i+2];
        const cx=(positions[ia*3]+positions[ib*3]+positions[ic*3])/3;
        const cz=(positions[ia*3+2]+positions[ib*3+2]+positions[ic*3+2])/3;
        const key=Math.floor(cx/cellSize)+","+Math.floor(cz/cellSize);
        let c=cells.get(key);
        if(!c)cells.set(key,c={map:new Map(),position:[],normal:[],index:[]});
        for(const old of [ia,ib,ic]){
          let local=c.map.get(old);
          if(local==null){
            local=c.position.length/3;c.map.set(old,local);
            c.position.push(positions[old*3],positions[old*3+1],positions[old*3+2]);
            c.normal.push(normals[old*3],normals[old*3+1],normals[old*3+2]);
          }
          c.index.push(local);
        }
      }
      const cables=new T.Group();cables.name="district-wires";
      for(const [key,c] of cells){
        const g=new T.BufferGeometry();
        g.setAttribute("position",new T.Float32BufferAttribute(c.position,3));
        g.setAttribute("normal",new T.Float32BufferAttribute(c.normal,3));
        g.setIndex(c.index);g.computeBoundingSphere();
        const mesh=new T.Mesh(g,material);mesh.name="district-wire-cell-"+key;
        // A 12-25 mm cable is below one texel in the 180 m shadow window.
        mesh.castShadow=false;cables.add(mesh);
      }
      cable.dispose();K.scene.add(cables);
      const update=camera=>{
        const p=camera.position;
        for(const mesh of cables.children){
          const s=mesh.geometry.boundingSphere;
          mesh.visible=Math.hypot(p.x-s.center.x,p.z-s.center.z)<360+s.radius;
        }
      };
      let wait=0;K.onFrame(dt=>{wait-=dt||.016;if(wait<=0){wait=.4;update(K.camera);}});
      cables.userData.refreshForCamera=update;update(K.camera);
    }
  }
  // 입간판
  const SHOPS = new Set(["restaurant", "cafe", "bar", "fast_food", "bakery", "convenience", "ice_cream", "pharmacy", "hairdresser", "copyshop"]);
  const BOARD = ["#c8402d", "#1f5f99", "#2f7d4f", "#e2b13c", "#2b2f33", "#f2efe6", "#7b4ba0", "#e07b25"];
  const boards = [];
  // Illustrations are estimates. Keep unknown and mixed shops generic.
  const posterFor=kind=>kind==="cafe"?1:
    ["restaurant","bar","fast_food"].includes(kind)?2:0;
  const ways=P.segments(K,["residential","unclassified","living_street","tertiary","secondary","service","footway","pedestrian"]);
  // Keep the whole panel off the vehicle lane, including after the lateral jitter.
  const roomForBoard=(x,z)=>[[0,0],[.31,0],[-.31,0],[0,.31],[0,-.31]].every(([dx,dz])=>{
    const r=K.roadAt(x+dx,z+dz);
    return !ROADS.has(r?.type) && P.free(K,x+dx,z+dz);
  });
  const spaced=(x,z)=>!boards.some(b=>Math.hypot(b.x-x,b.z-z)<2.4)
    && !poles.some(p=>Math.hypot(p.x-x,p.z-z)<.8);
  for (const p of D.poi || []) {
    if (!SHOPS.has(p.t) || !p.c || !outside(p.c[0], p.c[1])) continue;
    const w = P.nearestSegment(ways,...p.c);
    if (!w || w.d > 40) continue;
    let ox = w.px - p.c[0], oz = w.pz - p.c[1]; const L = Math.hypot(ox, oz) || 1; ox /= L; oz /= L;
    let at = null, inB = !!K.buildingAt(p.c[0], p.c[1]);
    for (let d = 0; d <= w.d + 1; d += .3) {
      const x = p.c[0] + ox * d, z = p.c[1] + oz * d;
      if (K.buildingAt(x, z)) { inB = true; continue; }
      if (inB || d === 0) { const fx = x + ox * .9, fz = z + oz * .9; if (P.free(K, fx, fz) && !(K.roadAt(fx, fz) && ROADS.has(K.roadAt(fx, fz).type) && K.roadAt(fx, fz).type !== "service")) at = [fx, fz]; break; }
    }
    if (!at || boards.some(b => (b.x - at[0]) ** 2 + (b.z - at[1]) ** 2 < 2)) continue;
    const rnd = P.rng(p.c[0], p.c[1]), side = (rnd() - .5) * 2.4;
    const x = at[0] - oz * side, z = at[1] + ox * side;
    if (!roomForBoard(x,z) || !spaced(x,z)) continue;
    boards.push({ x, y: P.ground(K, x, z), z, yaw: Math.atan2(-oz, ox) + (rnd() - .5) * .4, variant:posterFor(p.t), color: BOARD[Math.floor(rnd() * BOARD.length)] });
  }
  // Address-linked shops fill gaps between OSM POIs. Locations are estimates.
  // Offset toward a jamb so that a sign does not sit in the middle of an entry.
  for(const b of D.b){
    if(b.district==null || !b.shops?.length || !Number.isInteger(b.front) || !outside(...b.c))continue;
    const [x0,z0]=b.p[b.front]||[], [x1,z1]=b.p[(b.front+1)%b.p.length];
    const length=Math.hypot(x1-x0,z1-z0);
    if(!(length>5))continue;
    const tx=(x1-x0)/length,tz=(z1-z0)/length;
    const sign=(b.c[0]-x0)*tz-(b.c[1]-z0)*tx>0?-1:1;
    const nx=tz*sign,nz=-tx*sign;
    const rnd=P.rng(...b.c);
    if(rnd()>.64)continue;
    const name=b.shops.join(" ");
    const food=/치킨|버거|삼겹|국수|마라|식당|피자|짬뽕|김밥|포차|곱창|분식|부대찌개|족발|떡볶이|닭|왕비성/.test(name);
    const tint=food?"#a93826":/카페|커피|베이커리/.test(name)?"#554134":"#2f4848";
    const first=rnd()<.5?.26:.74;
    for(const f of [first,1-first]){
      const x=x0+(x1-x0)*f+nx*.97,z=z0+(z1-z0)*f+nz*.97;
      if(!roomForBoard(x,z) || !spaced(x,z))continue;
      const way=P.nearestSegment(ways,x,z);
      if(!way || way.d>14 || (way.px-x)*nx+(way.pz-z)*nz<=0)continue;
      boards.push({x,z,y:P.ground(K,x,z),yaw:Math.atan2(-nz,nx)+(rnd()-.5)*.45,
        color:tint,estimatedFor:b.osm,food,
        variant:b.shops.length!==1?0:/커피|카페/.test(name)?1:food?2:0});
      break;
    }
  }
  // Generic hand-drawn shopfront, without an inferred business name,
  // opening time or price. Use the frame tint for the banner.
  const printed=K.tier==="high";
  function boardMaterial(){
    const base=P.surfaceTintMaterial(T);
    if(!printed)return base;
    const canvas=document.createElement("canvas");
    canvas.width=3*256;canvas.height=384;
    const pen=canvas.getContext("2d");
    const rect=(x,y,w,h,ink)=>{pen.fillStyle=ink;pen.fillRect(x,y,w,h);};
    // Alpha marks accent ink. The opaque paper comes from the vertex colour.
    const ink="#37302a",paper="#fffdf6";
    rect(0,0,256,384,paper);
    rect(7,7,242,370,ink);
    rect(10,10,236,364,paper);
    pen.textAlign="center";pen.fillStyle=ink;
    pen.font="bold 30px sans-serif";pen.fillText("WELCOME",128,57,207);
    rect(36,74,184,2,"#987757");
    rect(52,134,152,129,ink);
    rect(59,144,73,108,"#98aba9");
    rect(139,144,58,108,"#aa7352");
    rect(145,150,46,67,"#c4d3ce");
    // Sky reflected in the illustrated shop window, brass door pull,
    // and a lit pendant. All ink stays inside the existing poster atlas.
    for(const [x,width] of [[59,32],[97,35],[145,46]]){
      const light=pen.createLinearGradient(0,144,0,211);
      light.addColorStop(0,"rgba(32,53,58,.76)");
      light.addColorStop(1,"rgba(232,222,185,.23)");
      rect(x,144,width,67,light);
      pen.fillStyle="rgba(248,248,229,.38)";
      pen.beginPath();pen.moveTo(x+2,199);pen.lineTo(x+width-6,149);
      pen.lineTo(x+width,149);pen.lineTo(x+8,199);pen.fill();
    }
    rect(167,145,2,25,ink);
    pen.beginPath();pen.arc(168,179,10,Math.PI,2*Math.PI);
    pen.fillStyle="#ffd789";pen.fill();
    rect(93,145,4,106,ink);
    rect(59,211,73,5,ink);
    rect(146,190,6,29,ink);rect(147,191,3,26,"#e9ca91");
    for(let j=0;j<9;j++){
      pen.beginPath();pen.moveTo(56+16*j,99);pen.lineTo(72+16*j,99);
      pen.lineTo(51+22*j,140);pen.arc(40+22*j,140,11,0,Math.PI);
      pen.closePath();pen.fillStyle=j%2?"#e1bf89":"#8f4935";pen.fill();
    }
    rect(28,262,200,4,ink);
    for(const x of [38,218]){
      for(const a of [-.6,0,.6]){
        pen.beginPath();pen.ellipse(x+12*a,220,7,21,a,0,Math.PI*2);
        pen.fillStyle=a?"#576346":"#769157";pen.fill();
      }
      rect(x-12,237,24,25,"#af6240");rect(x-15,232,30,7,"#774334");
    }
    pen.clearRect(22,288,212,67);
    pen.font="bold 31px sans-serif";pen.fillStyle=paper;
    pen.fillText("어서오세요",128,333,187);
    // One atlas and one draw for all three designs. Never print an
    // unverified menu, price, or store name on the estimated signs.
    for(const cafe of [true,false]){
      pen.save();
      pen.translate(cafe?256:512,0);
      const dark=cafe?"#293f3b":"#862f22",accent=cafe?"#cb9667":"#f6c873";
      rect(0,0,256,384,dark);
      rect(8,8,240,368,accent);
      rect(11,11,234,362,dark);
      pen.fillStyle=paper;pen.font="bold 38px sans-serif";
      pen.fillText(cafe?"COFFEE":"식 사",128,68,211);
      rect(34,87,188,2,accent);
      for(const x of [97,128,159]){
        pen.strokeStyle=accent;pen.lineWidth=5;pen.beginPath();
        pen.moveTo(x,154);pen.bezierCurveTo(x+17,135,x-17,130,x,108);pen.stroke();
      }
      if(cafe){
        pen.strokeStyle=paper;pen.lineWidth=10;pen.beginPath();
        pen.arc(173,198,24,0,Math.PI*2);pen.stroke();
      }
      pen.fillStyle=paper;pen.beginPath();
      pen.ellipse(cafe?117:128,173,cafe?58:81,68,0,0,Math.PI);pen.fill();
      pen.beginPath();pen.ellipse(cafe?117:128,173,cafe?58:81,12,0,0,Math.PI*2);pen.fill();
      pen.fillStyle=cafe?"#74432d":accent;
      pen.beginPath();pen.ellipse(cafe?117:128,173,cafe?51:72,7,0,0,Math.PI*2);pen.fill();
      if(cafe){
        // Layered foam rosette, kept below the steam.
        pen.fillStyle="#f6dec0";
        for(const side of [-1,1])for(let j=0;j<3;j++){
          pen.beginPath();pen.ellipse(117+side*(7+10*j),174-j,8,1.7,-side*.22,0,2*Math.PI);pen.fill();
        }
      }else{
        for(const x of [83,110,151,172]){
          pen.beginPath();pen.ellipse(x,172,9,3,.25,0,2*Math.PI);
          pen.fillStyle=x<120?"#45674a":"#bd4e24";pen.fill();
        }
      }
      rect(54,245,148,6,accent);
      rect(34,279,188,2,accent);
      pen.font="bold 26px sans-serif";pen.fillStyle=paper;
      pen.fillText("어서오세요",128,337,202);
      pen.restore();
    }
    // Printed sheets under a clear clip frame. Bake the narrow cast
    // shadow once on each design rather than drawing translucent layers.
    for(let j=0;j<3;j++){
      pen.save();
      pen.translate(256*j,0);
      const shade=pen.createLinearGradient(0,0,0,28);
      shade.addColorStop(0,"rgba(30,19,10,.58)");
      shade.addColorStop(1,"rgba(30,19,10,0)");
      rect(0,0,256,28,shade);
      // Estimated paper curl at the lower clip, inside the frame.
      const curl=pen.createLinearGradient(0,358,0,384);
      curl.addColorStop(0,"rgba(255,247,225,0)");
      curl.addColorStop(.48,"rgba(255,247,225,.19)");
      curl.addColorStop(.86,"rgba(42,29,17,.30)");
      curl.addColorStop(1,"rgba(42,29,17,.56)");
      rect(0,358,256,26,curl);
      rect(5,2,2,376,"rgba(255,249,236,.25)");
      for(const x of [0,251])rect(x,0,5,384,"rgba(39,29,21,.24)");
      pen.restore();
    }
    const texture=new T.CanvasTexture(canvas);
    texture.colorSpace=T.SRGBColorSpace;
    const m=base.clone();
    m.customProgramCacheKey=()=>base.customProgramCacheKey()+"-print";
    m.onBeforeCompile=s=>{
      base.onBeforeCompile(s);
      s.uniforms.boardPrint={value:texture};
      const vary="varying vec2 boardUV; varying vec3 boardTint;\n";
      s.vertexShader=vary+"attribute vec2 printUV; attribute float posterIndex;\n"+s.vertexShader.replace(
        "#include <begin_vertex>",`#include <begin_vertex>
        boardUV=printUV;
        if(printUV.x>=0.)boardUV.x=(posterIndex+mix(.012,.988,printUV.x))/3.;
        boardTint=vec3(.1);
        #ifdef USE_INSTANCING_COLOR
          boardTint=instanceColor*.48;
        #endif`);
      s.fragmentShader=vary+"uniform sampler2D boardPrint;\n"+s.fragmentShader.replace(
        "#include <color_fragment>",`#include <color_fragment>
        if(boardUV.x>=0.){
          vec4 poster=texture2D(boardPrint,boardUV);
          diffuseColor.rgb*=mix(boardTint,poster.rgb,poster.a);
        }`);
    };
    return m;
  }
  // Both leaves close at the top. Transform each menu in the same
  // local frame as its board so the back print cannot sink into the wood.
  const boardGeo = P.build(add => {
    const angle=.18, z=.0125+.45*Math.sin(angle), y=.45*Math.cos(angle)+.003;
    if(!low){
      P.bar(add,[-.27,.902,0],[.27,.902,0],.022,"#908778",6,1);
      // The hinge pin projects beyond the plastic leaves and carries a
      // closed collar at each end. Dimensions are representative estimates.
      for(const x of [-.293,.293])
        add(new T.CylinderGeometry(.028,.028,.046,6).rotateZ(Math.PI/2).translate(x,.902,0),"#555957",1);
      // Two short webbing straps limit the spread. Keeping them inside the
      // A-frame avoids widening its surveyed placement footprint.
      // Both ends terminate inside the leaves. Keep only the four
      // lateral faces of each crosspiece (BoxGeometry ends with +/-Z).
      for(const [x,y,w,h,length,color,finish] of [
        [.22,.35,.034,.024,.205,"#373936",2],
        [.238,.27,.018,.02,.23,"#736e65",1]
      ])for(const side of [-1,1]){
        const brace=new T.BoxGeometry(w,h,length);
        brace.setIndex(Array.from(brace.index.array.slice(0,24)));
        add(brace.translate(side*x,y,0),color,finish);
      }
    }
    for(const side of [-1,1]){
      const mount=(g,color,surfaceClass=0,print=false)=>{
        g.rotateX(-angle);
        if(side<0)g.rotateY(Math.PI);
        add(g.translate(0,y,side*z),color,surfaceClass,print);
      };
      const mark=(w,h,x,v,d,color,surfaceClass=0)=>
        mount(new T.PlaneGeometry(w,h).translate(x,v,d),color,surfaceClass);
      mount(new T.BoxGeometry(.50,.9,.025),"#ffffff",4);
      if(!low){
        // Four fitted rubber shoes keep the thin leaf edges off wet paving.
        for(const x of [-.21,.21])
          mount(new T.BoxGeometry(.075,.055,.045).translate(x,-.4215,0),"#2f3130",2);
        // Estimated inset rebate, narrow cap and scuffed kick strip.
        // All layers follow the leaf, with the original hinge untouched.
        mark(.437,.632,0,.02,.0138,"#423d37");
        // Folded cap hooks over the top of the sheet. The clip and
        // the bottom channel follow the leaf, including the back face.
        for(const [h,d] of [[.337,.024],[.305,.024],[-.2645,.021],[-.2855,.021]]){
          const width=d-.0125;
          mount(new T.PlaneGeometry(.418,width).rotateX(h===.337||h===-.2645?-Math.PI/2:Math.PI/2)
            .translate(0,h,d-width/2),"#69655f",1);
        }
        // Rolled vertical retainers run between the two channels. Their
        // sloped edges catch the sky on oblique approaches to the shop.
        for(const direction of [-1,1]){
          const x=direction*.209;
          // Roll the inside edge down to the printed sheet (.0155 m).
          const slope=.0045/.012;
          mount(new T.PlaneGeometry(Math.hypot(.012,.0045),.5695)
            .rotateY(-direction*Math.atan(slope)).translate(x,.02025,.01775),"#99978b",1);
          mount(new T.PlaneGeometry(.01,.5695).rotateY(direction*Math.PI/4)
            .translate(x+direction*.0095,.02025,.0165),"#beb8a9",1);
        }
        mark(.418,.032,0,.321,.024,"#a8a298",1);
        mark(.418,.006,0,.332,.0248,"#ede7d6",1);
        mark(.418,.021,0,-.275,.021,"#888377",1);
        mark(.418,.005,0,-.266,.0216,"#d9d3c3",1);
        for(const x of [-.173,.173]){
          mount(new T.CircleGeometry(.010,6).translate(x,.319,.025),"#514e48",1);
          mark(.011,.003,x,.319,.026,"#ddd5c0",1);
        }
        mark(.475,.046,0,-.415,.0157,"#403f3b",1);
        mark(.45,.008,0,-.392,.0168,"#b1a694");
      }
      mount(new T.PlaneGeometry(.406,.59).translate(0,.026,.0155),"#eee6d3",0,printed);
      if(printed)continue;
      if(!low){
        mark(.348,.008,0,.16,.018,"#aa835d");
        mark(.34,.039,0,-.211,.018,"#974e39");
        for(const x of [-.159,.159])mark(.026,.026,x,.258,.018,"#bf9966");
      }
      mark(.29,.052,0,.223,.018,"#504941");
      for(let i=0;i<3;i++){
        mark(.22-i*.023,.026,-.048,.092-i*.11,.018,"#64594e");
        if(!low)mark(.062,.026,.128,.092-i*.11,.018,"#9d5f43");
      }
    }
  },printed);
  // Both POI offsets and address signs are estimated. Try the
  // nearest clear patch within 24 cm. Preserve the shop's original anchor
  // for neighbouring props, which use it as a procedural seed.
  function seat(board){
    P.seatOnWalk(K,board,.21,.17);
    if(!K.walkHeightAt)return;
    const rotation=new T.Euler(), basis=new T.Quaternion(), p=new T.Vector3();
    function error(item,correction){
      basis.setFromEuler(rotation.set(item.tilt,item.yaw,item.roll,"YXZ"));
      let gap=0;
      for(const u of [-.21,.21])for(const v of [-.17,.17]){
        p.set(u,0,v).applyQuaternion(basis);
        const rise=K.walkHeightAt(item.x+p.x,item.z+p.z)-item.y-p.y;
        gap=Math.max(gap,Math.abs(rise));
        if(correction){
          correction.mean+=Math.abs(rise)/4;
          correction.y+=rise/4;
          correction.u+=rise/(4*u);
          correction.v+=rise/(4*v);
        }
      }
      return gap;
    }
    let best=error(board), chosen;
    if(best<=.00012)return;
    // Small twists on the bevel need a local correction, not a full
    // 24 cm move. Avoid changing the placement for submillimetre noise.
    const available=(x,z)=>roomForBoard(x,z)&&
      !boards.some(o=>o!==board&&Math.hypot(o.x-x,o.z-z)<2.4)&&
      !poles.some(p=>Math.hypot(p.x-x,p.z-z)<.8);
    // If only the final rotation needs correction, try that before
    // spending time sampling a second patch of pavement.
    const minor=best<=.001,steps=best<=.0005?0:minor?6:12;
    const initial=best;
    search: for(let step=1;step<=steps;step++)for(let i=0;i<8;i++){
      const radius=step*.02;
      const theta=board.yaw+i*Math.PI/4;
      const x=board.x+radius*Math.cos(theta),z=board.z-radius*Math.sin(theta);
      if(!available(x,z))continue;
      const candidate={x,z,yaw:board.yaw};
      P.seatOnWalk(K,candidate,.21,.17);
      const gap=error(candidate);
      if(gap<best){
        best=gap;
        chosen=candidate;
        if(best<=.00028)break search;
      }
    }
    if(chosen&&(!minor||initial-best>.00012)){
      board.shopAnchor={...board};
      Object.assign(board,chosen);
    }
    // Pitch and roll shift the actual four contacts horizontally. On
    // sloping paving, project the remaining height errors back onto
    // the local YXZ plane. Keep the anchor and the 20% grade limit.
    function project(item){
      const c={y:0,u:0,v:0,mean:0};
      let peak=error(item,c),mean=c.mean;
      const u=Math.cos(item.tilt)*Math.sin(item.roll)+c.u;
      const v=-Math.sin(item.tilt)+c.v;
      if(peak>=.0001 && Math.hypot(u,v)<=.2/Math.hypot(1,.2)){
        const tilt=-Math.asin(v),roll=Math.asin(u/Math.cos(tilt));
        const refined={...item,y:item.y+c.y,tilt,roll};
        const next={y:0,u:0,v:0,mean:0};
        const gap=error(refined,next);
        if(gap<peak){
          Object.assign(item,refined);
          peak=gap;mean=next.mean;
        }
      }
      return {peak,mean};
    }
    let fit=project(board);
    // A twisted slab can leave four equally poor contacts after the
    // plane fit. Search for a flatter patch within the same 24 cm limit.
    if(fit.mean<.00008)return;
    const anchor=board.shopAnchor||{...board};
    const pivot={x:board.x,z:board.z};
    for(const radius of [.015,.03,.06,.09,.12,.15,.18,.21,.24]){
      for(let i=0;i<24;i++){
        const theta=board.yaw+i*Math.PI/12;
        const x=pivot.x+radius*Math.cos(theta),z=pivot.z-radius*Math.sin(theta);
        const travel=Math.hypot(x-anchor.x,z-anchor.z);
        if(travel<1e-6||travel>.24000001||!available(x,z))continue;
        const candidate={x,z,yaw:board.yaw};
        P.seatOnWalk(K,candidate,.21,.17);
        const next=project(candidate);
        if(next.peak>=fit.peak || next.mean>=fit.mean-.00001)continue;
        board.shopAnchor=anchor;
        Object.assign(board,candidate);
        fit=next;
        if(fit.peak<.00005)return;
      }
    }
  }
  for(const board of boards)seat(board);
  const variant=printed?new T.InstancedBufferAttribute(new Uint8Array(boards.length),1):null;
  if(variant)boardGeo.setAttribute("posterIndex",variant);
  const c = boards.length ? P.near(K, boardGeo, boards, { name: "district-aframe-boards", range: 120, lowRange: 70,
    variant,material:low?null:boardMaterial() }) : null;
  if (P.solid) P.solid(K, poles.map(p => ({ x: p.x, z: p.z, yaw: 0, hw: .2, hd: .2 })));
  K.districtStreetProps = { poles: poles.length, wires: wires.length, boards: boards.length, list: { poles, boards }, refill() { a.refill(); b.refill(); c && c.refill(); } };
});
