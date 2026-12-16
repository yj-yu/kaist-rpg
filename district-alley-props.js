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
  const bags = [], pots = [], basins = [], solids = [];
  const BAG = ["#f4f1e6", "#eef0f2", "#f3e9b8", "#e6eef6", "#f6f6f2"];
  const bundle = [[0, 0, .32, .5], [.42, .1, .27, .42], [.15, .4, .25, .38]];
  // The walk mesh includes aprons and shoulders that roadAt misses.
  // Fit each candidate as a rigid instance. Cap the angle on steps.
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
  // A single tilted row cannot follow a step between two basins. Try
  // nearby clear patches only for the few estimates straddling a seam.
  // Recheck the rotated centres, keep all three and move the solid too.
  const planterFeet=[[0,0],[0,-.75],[0,-1.45]];
  // Share a local unit circle across candidates and rotate only once.
  const ring=Array.from({length:16},(_,i)=>[Math.cos(i*Math.PI/8),Math.sin(i*Math.PI/8)]);
  function placeBasins(row){
    const items=[];
    let gap=0;
    const rises=new Float64Array(16);
    const rotation=new T.Euler(row.tilt||0,row.yaw,row.roll||0,"YXZ");
    for(const [j,[u,v]] of planterFeet.entries()){
      const offset=new T.Vector3(u,0,v).applyEuler(rotation);
      const x=row.x+offset.x,z=row.z+offset.z;
      const y=K.walkHeightAt?.(x,z)??P.ground(K,x,z);
      const scale=[1,.875,.9375][j];
      const item={x,y,z,scale,color:j===1?"#a8322c":"#26282a",
        yaw:row.yaw+[0,Math.PI+.28,-.22][j]};
      // A short cross misses kerbs under the foot. Fit a plane through
      // the centre to a ring just inside the base. For 16 evenly spaced
      // directions the cross terms cancel and each squared axis sums to 8.
      const d=.32*.8*scale;
      let sx=0,sz=0;
      const cos=Math.cos(item.yaw),sin=Math.sin(item.yaw);
      for(let k=0;k<ring.length;k++){
        const [c,s]=ring[k],wx=x+d*(c*cos+s*sin),wz=z+d*(s*cos-c*sin);
        const rise=(K.walkHeightAt?.(wx,wz)??P.ground(K,wx,wz))-y;
        rises[k]=rise;
        sx+=c*rise;
        sz+=s*rise;
      }
      const residual=divisor=>{
        let worst=0;
        for(let k=0;k<ring.length;k++){
          const [c,s]=ring[k];
          worst=Math.max(worst,Math.abs(d*(sx*c+sz*s)/divisor-rises[k]));
        }
        return worst;
      };
      // The common 20% limit protects against kerbs, but lifted opposite
      // sides of the foot on continuous banks. Accept steeper planes only
      // when every sample agrees within 2 mm. Never tilt beyond 1 in 2.
      const grade=Math.hypot(sx,sz)/(8*d);
      const limit=grade>.2 && residual(8*d)<=.002 ? .50 : .20;
      const divisor=8*d*Math.max(1,grade/limit);
      item.tilt=-Math.atan(sz/divisor);
      item.roll=Math.atan(sx/divisor*Math.cos(item.tilt));
      gap=Math.max(gap,residual(divisor));
      items.push(item);
    }
    return {row,items,gap};
  }
  // A level centre does not catch the edge of a raised apron. Move only
  // inferred rows that straddle a step, retaining their yaw and spacing.
  function supportedRow(origin,fits){
    let best=placeBasins(fit(origin,true,fits));
    if(!K.walkHeightAt||best.gap<=.001)return best;
    const {row}=best;
    function consider(x,z,yaw,threshold,limit=.46){
      if(Math.hypot(x-origin.x,z-origin.z)+1.45*Math.abs(yaw-origin.yaw)>limit)return;
      if(!fits(x,z,yaw))return;
      const next=placeBasins(seat({...row,x,z,yaw},true));
      if(next.gap>=best.gap-threshold)return;
      if(!next.items.every(p=>clear(p.x,p.z)&&poles.every(q=>
        (p.x-q.x)**2+(p.z-q.z)**2>.51**2)))return;
      best=next;
    }
    // On shallow creases, stay close to the existing row. The coarse
    // search below is reserved for steps over 4 mm.
    if(best.gap<=.004){
      for(const d of [.02,.04,.06,.08]){
        for(const [c,s] of ring){
          consider(row.x+d*c,row.z+d*s,row.yaw,.00015);
          if(best.gap<=.0006)return best;
        }
      }
      return best;
    }
    for(const d of [.06,.12,.18,.24,.30,.36]){
      for(let i=0;i<8;i++){
        const a=row.yaw+i*Math.PI/4;
        consider(row.x+d*Math.cos(a),row.z+d*Math.sin(a),row.yaw,.0005);
        if(best.gap<=.001)return best;
      }
    }
    // A diagonal pavement joint sometimes runs between the coarse
    // directions. Refine only unresolved rows within the same envelope.
    // Keep the original heading so radial clearance probes stay aligned.
    if(best.gap>.004){
      for(const step of [.09,.03,.01]){
        const pivot=best.row;
        for(const [c,s] of ring){
          consider(pivot.x+step*c,pivot.z+step*s,row.yaw,.00005);
          if(best.gap<=.001)return best;
        }
      }
    }
    // A triangle crease on bare ground can span the entire local search.
    // Look up to one pot spacing away only there. Keep shop rows on
    // their aprons and never accept a shift onto the road or a step.
    const onGround=p=>Math.abs(p.y-K.hAt(p.x,p.z))<1e-6;
    if(best.gap>.004 && best.items.every(onGround)){
      const pivot=origin;
      for(const d of [.48,.60,.68]){
        for(const [c,s] of ring){
          const x=pivot.x+d*c,z=pivot.z+d*s;
          if(Math.abs(K.walkHeightAt(x,z)-K.hAt(x,z))>1e-6)continue;
          const prev=best;
          consider(x,z,row.yaw,.0005,.84);
          if(best!==prev&&!best.items.every(onGround))best=prev;
          if(best.gap<=.001)return best;
        }
      }
    }
    return best;
  }
  function fit(item,planter,fits){
    seat(item,planter);
    if(!K.walkHeightAt)return item;
    const feet=planter?planterFeet:bundle;
    const gap=v=>{
      const rot=new T.Euler(v.tilt||0,v.yaw,v.roll||0,"YXZ");
      let worst=0;
      for(const [u,w] of feet){
        const pt=new T.Vector3(u,0,w).multiplyScalar(v.scale||1).applyEuler(rot);
        worst=Math.max(worst,Math.abs(v.y+pt.y-K.walkHeightAt(v.x+pt.x,v.z+pt.z)));
      }
      return worst;
    };
    let best=item,error=gap(item);
    if(error<=.001)return item;
    const initial=error;
    // A slight turn can keep the middle basin off a pavement joint.
    // Limit the far end to 46 cm from its original footprint.
    const turns=planter?[0,.05,-.05,.10,-.10,.15,-.15,.22,-.22,.30,-.30]:[0];
    for(const turn of turns)for(let step=turn?0:1;step<=8;step++)for(let j=0;j<(step?12:1);j++){
      const angle=item.yaw+j*Math.PI/6;
      const x=item.x+.03*step*Math.cos(angle),z=item.z-.03*step*Math.sin(angle);
      const yaw=item.yaw+turn;
      if(step*.03+1.45*Math.abs(turn)>.46||!fits(x,z,yaw))continue;
      const next=seat({...item,x,z,yaw},planter),d=gap(next);
      if(d<error){
        best=next;
        error=d;
        if(d<=.0005)return best;
      }
    }
    return error<initial*.95?best:item;
  }
  // Eoeun-ro 48beon-gil 23. The paired door in the recorded front
  // occupies 3.03..4.85 m from the last vertex of edge 3. The usual
  // pole offset put two basins and their solid across both leaves.
  // Estimate the row under the adjoining dining window instead.
  const restaurant=K.buildings?.find(o=>o.b.osm===476615327);
  function clearDiningDoor(origin,fits){
    if(!restaurant)return origin;
    const [[x,z],,,[endX,endZ]]=restaurant.p;
    const length=Math.hypot(endX-x,endZ-z);
    const tx=(endX-x)/length,tz=(endZ-z)/length;
    const dx=origin.x-x,dz=origin.z-z;
    const along=dx*tx+dz*tz,out=dz*tx-dx*tz;
    if(along<2.7||along>5.18||out<0||out>1.1)return origin;
    const yaw=Math.atan2(-tx,-tz);
    for(const u of [5.78,6.22,6.66,7.1]){
      const a=x+tx*u-tz*.35,b=z+tz*u+tx*.35;
      if(fits(a,b,yaw))return {x:a,y:P.ground(K,a,b),z:b,yaw};
    }
    return origin;
  }
  poles.forEach((p, i) => {
    const ax = Math.sin(p.yaw), az = Math.cos(p.yaw), rnd = P.rng(p.x, p.z);
    if (i % 3 === 1) {
      const x = p.x + ax * .9, z = p.z + az * .9;
      const yaw=rnd()*6.28, scale=.85+rnd()*.35, cos=Math.cos(yaw), sin=Math.sin(yaw);
      const fits=(x,z)=>bundle.every(([u,v,r])=>{
        const px=x+scale*(cos*u+sin*v), pz=z+scale*(cos*v-sin*u), d=r*scale;
        return clear(px,pz)&&clear(px+d,pz)&&clear(px-d,pz)&&clear(px,pz+d)&&clear(px,pz-d);
      });
      if (fits(x,z)) bags.push(fit({ x, y: P.ground(K, x, z), z, yaw, scale, color: BAG[Math.floor(rnd() * BAG.length)] },false,fits));
    }
    if (i % 4 === 2) {
      const x = p.x - ax * 1.6, z = p.z - az * 1.6;
      const fits=(x,z,yaw)=>{
        const c=Math.cos(yaw),s=Math.sin(yaw);
        return planterFeet.every(([,v])=>[-.32,0,.32].every(w=>clear(x+s*v+c*w,z+c*v-s*w)));
      };
      if (fits(x,z,p.yaw)) {
        const origin=clearDiningDoor({x,y:P.ground(K,x,z),z,yaw:p.yaw},fits);
        const {row,items}=supportedRow(origin,fits);
        pots.push(row);
        basins.push(...items);
        solids.push({x:row.x-Math.sin(row.yaw)*.725,z:row.z-Math.cos(row.yaw)*.725,yaw:row.yaw,hw:.33,hd:1.05});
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
    // One shared indexed vessel. Tint only the white polymer per instance.
    const r=.32,c="#ffffff";
    add(new T.CylinderGeometry(r, r * .82, .36, low ? 8 : 12, 1, true).translate(0, .18, 0), c,4);
    add(new T.CylinderGeometry(r * .95, r * .95, .02, low ? 8 : 12)
      .translate(0,low?.32:.3,0), "#5a3f2a");
    add(new T.CylinderGeometry(r+.014,r+.014,.04,low?8:12,1,true).translate(0,.349,0),c,4);
    if(!low){
      // The street basins have a rolled top lip and a reinforced foot.
      // Recess the soil behind an inner wall so the vessel reads as hollow.
      // The wall is visible from inside. Reverse both winding and
      // normals without making the whole batch double-sided.
      const inner=new T.CylinderGeometry(r-.019,r*.89,.068,12,1,true);
      const idx=inner.index.array;
      for(let i=0;i<idx.length;i+=3)[idx[i],idx[i+1]]=[idx[i+1],idx[i]];
      inner.attributes.normal.array.forEach((v,i,n)=>n[i]=-v);
      add(inner.translate(0,.334,0),"#322a25",4);
      add(new T.TorusGeometry(r-.004,.019,4,12).rotateX(Math.PI/2)
        .translate(0,.366,0),c,4);
      // Raised moulding, grip lugs and an exterior rubber foot. The
      // previous narrow foot was entirely inside the tapered wall.
      const trim="#ffffff";
      for(const h of [.085,.274]){
        const radius=r*(.82+.18*h/.36)+.005;
        add(new T.CylinderGeometry(radius+.003,radius,.014,12,1,true)
          .translate(0,h,0),trim,4);
      }
      for(const side of [-1,1])P.box(add,.115,.036,.044,0,.322,side*r,trim,4);
      add(new T.CylinderGeometry(r*.845,r*.855,.045,12,1,true)
        .translate(0,.0225,0),"#373432",2);
    }
    const leaf=["#486533","#799542","#627d36","#8aa44c"];
    for(let j=0;j<(low?5:10);j++){
      const a=j*2.399, stem=.12+(j%3)*.036;
      const d=r*(.25+.085*(j%5));
      const lx=Math.cos(a)*d,lz=Math.sin(a)*d,cy=.36+stem*.49;
      if(low){
        add(new T.OctahedronGeometry(1).scale(.056,stem,.022)
          .rotateZ(-.55-.2*(j%4)).rotateY(-a).translate(lx,cy,lz),leaf[j%4]);
        continue;
      }
      // The old ellipsoids had detached ribs and pointy, straight tips.
      // Each pair of margins now shares a curved spine with its stem.
      const c=Math.cos(a),s=Math.sin(a),outer=j%3===0;
      const reach=outer?.236:.15+.02*(j%5),rise=outer?.095:stem+.012;
      const blade=new T.BufferGeometry(),pos=[],indices=[];
      const point=(t,w)=>{
        const radial=.025+d*.30+t*reach;
        const twist=Math.sin(t*3+j)*.42;
        const lateral=w+.027*Math.sin(j*5)*t*t;
        const y=.369+rise*t+.062*Math.sin(t*Math.PI)-.055*t*t
          +w*twist+.24*Math.abs(w);
        return [c*radial-s*lateral,y,s*radial+c*lateral];
      };
      const base=point(0,0);
      P.bar(add,[base[0]*.55,.303,base[2]*.55],base,.005,"#587235",4);
      for(const [t,width] of [[0,.007],[.37,.054],[.74,.046]]){
        const w=width*(.9+.14*Math.cos(j));
        for(const offset of [-w,0,w])pos.push(...point(t,offset));
      }
      pos.push(...point(1,0));
      for(let n=0;n<6;n+=3)for(const i of [n,n+1])
        indices.push(i,i+1,i+3,i+3,i+1,i+4);
      indices.push(6,7,9,7,8,9);
      // Preserve back-face culling on the pot. Separate the underside
      // normals so that light does not cancel along the shared vein.
      const back=indices.slice().reverse().map(i=>i+10);
      blade.setAttribute("position",new T.Float32BufferAttribute(pos.concat(pos),3));
      blade.setIndex(indices.concat(back));
      blade.computeVertexNormals();
      add(blade,leaf[j%4]);
    }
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
  P.near(K, potGeo, basins, { name: "district-alley-pots", range: 150, lowRange: 90,
    material:low?null:P.surfaceTintMaterial(T) });
  P.near(K, mirrorGeo, mirrors, { name: "district-alley-mirrors", range: 200, lowRange: 120,
    material:low?null:P.surfaceMaterial(T) });
  if(!low)P.near(K, mirrorLensGeo, mirrors, { name: "district-alley-mirror-lenses",
    range:200,material:mirrorLensMat });
  if(K.tier==="high" && K.scene){
    // One soft contact patch per base, tilted with the fitted local
    // plane. Fade before the near batch clips, also in diffuse shade.
    const patches=[];
    function contact(item,u,v,r){
      const at=new T.Vector3(u,0,v).applyMatrix4(item.m);
      patches.push({x:at.x,y:at.y+.006,z:at.z,yaw:item.yaw,tilt:item.tilt,
        roll:item.roll,scale:r*3.4*(item.scale||1)});
    }
    for(const i of basins)contact(i,0,0,.274);
    for(const i of bags)for(const [u,v,r] of bundle)contact(i,u,v,r*.62);
    for(const i of mirrors)contact(i,0,0,.152);
    const material=new T.ShaderMaterial({
      transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2,
      vertexShader:`
        varying vec2 xy;
        varying float fade;
        void main(){
          vec4 p=modelViewMatrix*instanceMatrix*vec4(position,1.);
          xy=position.xz*2.;
          fade=1.-smoothstep(15.,31.,length(p.xyz));
          gl_Position=projectionMatrix*p;
        }`,
      fragmentShader:`
        varying vec2 xy;
        varying float fade;
        void main(){
          float r=length(xy);
          float tight=1.-smoothstep(.5,.68,r);
          float soft=1.-smoothstep(.42,1.,r);
          gl_FragColor=vec4(0.,0.,0.,fade*(.30*tight+.27*soft*soft));
        }`
    });
    P.near(K,new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),patches,
      {name:"district-alley-contacts",material,range:41,shadow:false});
  }
  for (const m of mirrors) solids.push({ x: m.x, z: m.z, yaw: m.yaw, hw: .12, hd: .12 });
  if (P.solid) P.solid(K, solids);
  K.districtAlleyProps = { bags, pots, basins, mirrors };
});
