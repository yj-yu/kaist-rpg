/* district-alley-props.js: 캠퍼스 밖 동네 골목의 생활 소품. koreaworld-rpg의 골목 봉투, 볼록거울, 화분 생각을 KAIST 동네에 맞게 새로 만든 것.
   - 쓰레기 봉투 더미: 전봇대 셋에 하나꼴로 전봇대 발치(배출 장소처럼). 봉투 색은 흰 바탕에 인스턴스 색.
   - 고무 대야 텃밭: 전봇대 넷에 하나꼴로 담장 쪽에 대야 둘, 셋과 상추, 고추 같은 초록.
   - 볼록거울: 동네길(residential, living_street, unclassified)끼리 만나는 곳 모서리에 하나(25m 안에 하나만).
   자리는 district-street-props.js의 전봇대 목록과 OSM 길(© OpenStreetMap contributors, ODbL)에서 지어낸 것. 카메라 주변만 그린다(KaistProps.near). */
window.KRPG.onBuilt(K => {
  "use strict";
  const T = window.THREE, P = window.KaistProps, D = K.D, low = K.tier === "low";
  if (!P || !D || !K.districtStreetProps) return;
  const poles = K.districtStreetProps.list.poles;
  const clear = (x, z) => P.free(K, x, z) && !K.roadAt(x, z);
  const bags = [], pots = [], solids = [];
  const BAG = ["#f4f1e6", "#eef0f2", "#f3e9b8", "#e6eef6", "#f6f6f2"];
  const bundle = [[0, 0, .32, .5], [.42, .1, .27, .42], [.15, .4, .25, .38]];
  // The walk mesh includes aprons and shoulders that roadAt misses.
  // Fit the whole group as one rigid instance. Keep its collision anchor,
  // yaw and scale. Steep discontinuities are not a continuous slope.
  function seat(item,planter){
    if(!K.walkHeightAt)return item;
    const c=Math.cos(item.yaw),s=Math.sin(item.yaw),scale=item.scale||1;
    const sample=(u,v)=>K.walkHeightAt(item.x+c*u+s*v,item.z-s*u+c*v);
    const y=sample(0,0);
    let sx,sz;
    if(planter){
      // Prioritise the long axis over crossfall on steep banks.
      sz=Math.max(-.20,Math.min(.20,(y-sample(0,-1.45))/1.45));
      const cross=(sample(.22,-.75)-sample(-.22,-.75))/.44;
      const allowance=Math.sqrt(Math.max(0,.20**2-sz**2));
      sx=Math.max(-allowance,Math.min(allowance,cross));
    }else{
      // Solve for the slopes through all three scaled bag centres.
      const [, [u,v], [a,b]]=bundle;
      const h=(sample(u*scale,v*scale)-y)/scale;
      const k=(sample(a*scale,b*scale)-y)/scale;
      sx=(b*h-v*k)/(u*b-v*a);
      sz=(u*k-a*h)/(u*b-v*a);
    }
    if(!Number.isFinite(y+sx+sz))return item;
    const limit=Math.max(1,Math.hypot(sx,sz)/.20);
    item.y=y;
    item.tilt=-Math.atan(sz/limit);
    item.roll=Math.atan(sx*Math.cos(item.tilt)/limit);
    return item;
  }
  poles.forEach((p, i) => {
    const ax = Math.sin(p.yaw), az = Math.cos(p.yaw), rnd = P.rng(p.x, p.z);
    if (i % 3 === 1) {
      const x = p.x + ax * .9, z = p.z + az * .9;
      const yaw=rnd()*6.28, scale=.85+rnd()*.35, cos=Math.cos(yaw), sin=Math.sin(yaw);
      const fits=bundle.every(([u,v,r])=>{
        const px=x+scale*(cos*u+sin*v), pz=z+scale*(cos*v-sin*u), d=r*scale;
        return clear(px,pz)&&clear(px+d,pz)&&clear(px-d,pz)&&clear(px,pz+d)&&clear(px,pz-d);
      });
      if (fits) bags.push(seat({ x, y: P.ground(K, x, z), z, yaw, scale, color: BAG[Math.floor(rnd() * BAG.length)] },false));
    }
    if (i % 4 === 2) {
      const x = p.x - ax * 1.6, z = p.z - az * 1.6;
      if ([0,.75,1.45].every(t=>[-.32,0,.32].every(w=>clear(x-ax*t+az*w,z-az*t-ax*w)))) {
        pots.push(seat({x,y:P.ground(K,x,z),z,yaw:p.yaw},true));
        solids.push({x:x-ax*.725,z:z-az*.725,yaw:p.yaw,hw:.33,hd:1.05});
      }
    }
  });
  // 봉투 더미: 묶은 봉투 셋(납작한 공 + 매듭)
  const bagGeo = P.build(add => {
    for (const [x, z, s, h] of bundle) {
      const body=new T.SphereGeometry(s, low ? 6 : 10, low ? 4 : 7);
      const pos=body.attributes.position;
      for(let i=0;i<pos.count;i++){
        const t=pos.getY(i)/s, a=Math.atan2(pos.getZ(i),pos.getX(i));
        const fold=low?.055:.085;
        const w=(1-.22*t)*( .92+fold*Math.cos(5*a+z*7+t));
        pos.setXYZ(i,pos.getX(i)*w,Math.max(0,(t+.84)*h/1.84),pos.getZ(i)*w);
      }
      body.computeVertexNormals();
      add(body.translate(x,0,z), "#ffffff",4);
      add(new T.CylinderGeometry(.08,.027,.095,5).translate(x,h+.03,z), "#edeae4",4);
      if(!low){
        // Gathered shoulders, a heat-sealed contact seam and two tied loops
        // keep the bags from reading as smooth spheres. All stay in the
        // existing plastic batch and do not add a draw call.
        add(new T.ConeGeometry(.088,.11,8,1,true).translate(x,h-.035,z),"#ffffff",4);
        add(new T.TorusGeometry(s*.48,.008,3,12).rotateX(Math.PI/2)
          .translate(x,.018,z),"#ffffff",4);
        for(const side of [-1,1])add(new T.TorusGeometry(.052,.009,3,8,Math.PI*1.55)
          .rotateZ(side*.48).translate(x+side*.035,h+.065,z),"#ffffff",4);
        add(new T.CylinderGeometry(.044,.043,.029,6).translate(x,h-.014,z),"#969794",1);
      }
    }
  },!low);
  // 고무 대야 셋: 검정, 빨강 대야와 흙, 잎
  const potGeo = P.build(add => {
    [[0, "#26282a", .32], [-.75, "#a8322c", .28], [-1.45, "#26282a", .3]].forEach(([z, c, r], k) => {
      add(new T.CylinderGeometry(r, r * .82, .36, low ? 8 : 12, 1, true).translate(0, .18, z), c,4);
      add(new T.CylinderGeometry(r * .95, r * .95, .02, low ? 8 : 12)
        .translate(0,low?.32:.3,z), "#5a3f2a");
      add(new T.CylinderGeometry(r+.014,r+.014,.04,low?8:12,1,true).translate(0,.349,z),c,4);
      if(!low){
        // The street basins have a rolled top lip and a reinforced foot.
        // Recess the soil behind an inner wall so the vessel reads as hollow.
        // Keep all three in the existing rubber batch: this adds silhouette
        // and wall thickness without another material or draw call.
        // The wall is visible from inside. Reverse both winding and
        // normals without making the whole batch double-sided.
        const inner=new T.CylinderGeometry(r-.019,r*.89,.068,12,1,true);
        const idx=inner.index.array;
        for(let i=0;i<idx.length;i+=3)[idx[i],idx[i+1]]=[idx[i+1],idx[i]];
        inner.attributes.normal.array.forEach((v,i,n)=>n[i]=-v);
        add(inner.translate(0,.334,z),k===1?"#812d24":"#211e1d",4);
        add(new T.TorusGeometry(r-.004,.019,4,12).rotateX(Math.PI/2)
          .translate(0,.366,z),c,4);
        // Raised moulding, grip lugs and an exterior rubber foot. The
        // previous narrow foot was entirely inside the tapered wall.
        const trim=k===1?"#c54839":"#41403c";
        for(const h of [.085,.274]){
          const radius=r*(.82+.18*h/.36)+.005;
          add(new T.CylinderGeometry(radius+.003,radius,.014,12,1,true)
            .translate(0,h,z),trim,4);
        }
        for(const side of [-1,1])P.box(add,.115,.036,.044,0,.322,z+side*r,trim,4);
        add(new T.CylinderGeometry(r*.845,r*.855,.045,12,1,true)
          .translate(0,.0225,z),"#373432",2);
      }
      const leaf=["#486533","#799542","#627d36","#8aa44c"];
      for(let j=0;j<(low?5:10);j++){
        const a=j*2.399+k*1.27, stem=.12+(j%3)*.036;
        const d=r*(.25+.085*(j%5));
        const lx=Math.cos(a)*d,lz=Math.sin(a)*d,cy=.36+stem*.49;
        if(!low)P.bar(add,[lx*.28,.307,z+lz*.28],[lx*.86,cy-stem*.31,z+lz*.86],
          .0065,"#3f642f",4);
        // High quality uses a softly curved, flattened leaf. Low quality
        // keeps the eight-face silhouette to protect the distance budget.
        const blade=(low?new T.OctahedronGeometry(1):new T.SphereGeometry(1,5,3))
          .scale(.056,stem,low?.022:.017);
        const orient=g=>low?g.rotateZ(-.55-.2*(j%4)).rotateY(-a):
          g.rotateX(-.55-.2*(j%4)).rotateY(-Math.PI/2-a);
        if(!low){
          // Cup the edges and turn the tip down. The midrib sits
          // on the upper face of each radial blade.
          const p=blade.attributes.position;
          for(let i=0;i<p.count;i++){
            const t=p.getY(i)/stem;
            p.setZ(i,p.getZ(i)+.014*(p.getX(i)/.056)**2-.037*Math.max(0,t)**2);
          }
          blade.computeVertexNormals();
          const rib=new T.CylinderGeometry(.0018,.0036,stem*1.32,4,1,true)
            .translate(0,-stem*.20,.013);
          add(orient(rib).translate(lx,cy,z+lz),"#9ba651");
        }
        add(orient(blade).translate(lx,cy,z+lz),leaf[(j+k)%4]);
      }
    });
  },!low);
  // 볼록거울: 길이 만나는 곳의 모서리
  const LANES = new Set(["residential", "unclassified", "living_street"]);
  const nodes = new Map();
  for (const r of D.r) if (r.p && LANES.has(r.t) && !r.tu) for (const [x, z] of r.p) {
    const k = Math.round(x / 3) + ":" + Math.round(z / 3), n = nodes.get(k);
    if (n) n.n++; else nodes.set(k, { x, z, n: 1 });
  }
  const mirrors = [];
  for (const n of nodes.values()) {
    if (n.n < 2 || P.onCampus(K, n.x, n.z) || mirrors.some(m => Math.hypot(m.cx - n.x, m.cz - n.z) < 25)) continue;
    if (n.x < D.bounds[0] + 20 || n.x > D.bounds[2] - 20 || n.z < D.bounds[1] + 20 || n.z > D.bounds[3] - 20) continue;
    let at = null;
    for (let d = 4; d <= 9 && !at; d += .5) for (let a = Math.PI / 4; a < 6.28; a += Math.PI / 2) {
      const x = n.x + Math.cos(a) * d, z = n.z + Math.sin(a) * d;
      if (clear(x, z) && clear(x + Math.cos(a) * .4, z + Math.sin(a) * .4)) { at = [x, z]; break; }
    }
    if (!at) continue;
    mirrors.push({ cx: n.x, cz: n.z, x: at[0], y: K.walkHeightAt?.(...at) ?? P.ground(K, ...at), z: at[1], yaw: Math.atan2(n.x - at[0], n.z - at[1]) });
  }
  const mirrorGeo = P.build(add => {
    if(!low){
      for(const y of [.65,.86,1.07,2.54])add(new T.CylinderGeometry(.054,.054,.088,8).translate(0,y,0),"#f5e5bd",1);
      add(new T.CylinderGeometry(.108,.152,.17,8).translate(0,.085,0),"#85827a",1);
      add(new T.CylinderGeometry(.1,.1,.014,8).translate(0,.177,0),"#585b58",1);
      for(const x of [-.055,.055])for(const z of [-.055,.055])
        add(new T.CylinderGeometry(.012,.012,.019,6).translate(x,.193,z),"#a8a9a4",1);
      add(new T.TorusGeometry(.374,.026,5,20).translate(0,2.75,.35),"#f18835",1);
      // A shallow upper hood keeps runoff off the lens. Twin diagonal stays
      // and capped bolts close the otherwise floating rear mount. These are
      // representative dimensions for unphotographed intersections.
      add(new T.TorusGeometry(.395,.038,4,20,Math.PI)
        .scale(1,1,1.8).translate(0,2.75,.365),"#e97c28",1);
      for(const side of [-1,1]){
        P.bar(add,[side*.025,2.43,.015],[side*.245,2.62,.265],.016,"#c76422",5,1);
        add(new T.CylinderGeometry(.024,.024,.027,6).rotateX(Math.PI/2)
          .translate(side*.205,2.63,.282),"#727674",1);
      }
    }
    add(new T.CylinderGeometry(.05, .05, 2.9, 6).translate(0, 1.45, 0), "#e2702a",1);
    P.box(add, .1, .1, .3, 0, 2.75, .12, "#e2702a",1);
    add(new T.CylinderGeometry(.4, .4, .08, low ? 10 : 16).rotateX(Math.PI / 2).translate(0, 2.75, .3), "#e2702a",1);
    if(low)add(new T.SphereGeometry(.37,10,4,0,Math.PI*2,0,.55).rotateX(Math.PI/2).translate(0,2.75,.02),"#c9d6de");
  },!low);
  // Give the convex lens its own smooth dielectric surface. The orange
  // housing remains in the shared rough prop batch. Curvature is estimated.
  const mirrorLensGeo=low?null:new T.SphereGeometry(.37,18,7,0,Math.PI*2,0,.55)
    .rotateX(Math.PI/2).translate(0,2.75,.02);
  const mirrorLensMat=low?null:new T.MeshPhysicalMaterial({color:"#bfd0d5",roughness:.13,
    metalness:.18,clearcoat:1,clearcoatRoughness:.045,ior:1.5});
  P.near(K, bagGeo, bags, { name: "district-alley-bags", range: 150, lowRange: 90,
    material:low?null:P.surfaceTintMaterial(T) });
  P.near(K, potGeo, pots, { name: "district-alley-pots", range: 150, lowRange: 90,
    material:low?null:P.surfaceMaterial(T) });
  P.near(K, mirrorGeo, mirrors, { name: "district-alley-mirrors", range: 200, lowRange: 120,
    material:low?null:P.surfaceMaterial(T) });
  if(!low)P.near(K, mirrorLensGeo, mirrors, { name: "district-alley-mirror-lenses",
    range:200,material:mirrorLensMat });
  for (const m of mirrors) solids.push({ x: m.x, z: m.z, yaw: m.yaw, hw: .12, hd: .12 });
  if (P.solid) P.solid(K, solids);
  K.districtAlleyProps = { bags, pots, mirrors };
});
