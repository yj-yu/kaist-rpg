/* district-shopfronts.js: 캠퍼스 밖 식당 앞 생활 소품. koreaworld-rpg 거리 생활 소품 생각을 KAIST 동네(어은동, 궁동 쪽)에 맞게 새로 만들었다.
   - 배달 오토바이: 식당, 패스트푸드 가게 앞 입간판(district-street-props.js의 boards) 옆에 한 대씩, 뒤에 배달통. 상표 없음.
   - 플라스틱 탁자: 술집, 식당 앞에 탁자 하나와 둥근 의자 넷. 게임 시각 18시부터 새벽 1시까지만 나와 있다.
   가게 종류는 입간판에서 25m 안 가장 가까운 OSM 점(© OpenStreetMap contributors, ODbL)으로 정한다. 자리는 지어낸 것.
   그리기 호출: 오토바이 1, 야간 탁자와 의자 각 1, 고화질 접촉 음영 1. 카메라 주변만(KaistProps.near). 보행 충돌 없음(길을 막지 않게). */
window.KRPG.onBuilt(K => {
  "use strict";
  const T = window.THREE, P = window.KaistProps, D = K.D, low = K.tier === "low";
  if (!P || !D || !K.districtStreetProps) return;
  const boards = K.districtStreetProps.list.boards || [];
  const CAR = new Set(["primary", "secondary", "tertiary", "residential", "unclassified", "living_street", "primary_link", "secondary_link", "tertiary_link"]);
  const ok = (x, z) => { const r = K.roadAt(x, z); return P.free(K, x, z) && !(r && CAR.has(r.type)); };
  const shops = (D.poi || []).filter(p => ["restaurant", "fast_food", "bar", "bbq"].includes(p.t));
  const bikes = [], tables = [];
  const BOX = ["#d8343c", "#2f6fc0", "#f2c230", "#2f9b55", "#f4f4f2"];
  for (const board of boards) {
    const b=board.shopAnchor||board;
    let shop = b.food ? {t:"restaurant"} : null, bd = b.estimatedFor ? 0 : 625;
    for (const p of shops) { const d = (p.c[0] - b.x) ** 2 + (p.c[1] - b.z) ** 2; if (d < bd) { bd = d; shop = p; } }
    if (!shop) continue;
    // 입간판 yaw: 로컬 +x가 길 쪽. 길을 따라가는 방향은 (sin, cos)
    const ax = Math.sin(b.yaw), az = Math.cos(b.yaw), rnd = P.rng(b.x, b.z);
    if (shop.t !== "bar") {
      const x = b.x + ax * 2.2, z = b.z + az * 2.2;
      // Wheels run along the frontage. Test both ends and the delivery box.
      const yaw=b.yaw+(rnd()-.5)*.22, sx=Math.sin(yaw), sz=Math.cos(yaw);
      const free=[-.88,0,.88].every(l=>[-.31,0,.31].every(w=>
        ok(x+l*sx+w*sz,z+l*sz-w*sx)));
      if(free && !bikes.some(i=>Math.hypot(x-i.x,z-i.z)<2.1)
          && !boards.some(i=>Math.hypot(x-i.x,z-i.z)<1.3))
        bikes.push({x,y:P.ground(K,x,z),z,yaw,color:BOX[Math.floor(rnd()*BOX.length)]});
    }
    if (shop.t === "bar" || shop.t === "bbq" || rnd() < .45) {
      const x = b.x - ax * 2.6, z = b.z - az * 2.6;
      if ([[0, 0], [.9, 0], [-.9, 0], [0, .9], [0, -.9]].every(([u, v]) => ok(x + u, z + v))) tables.push({ x, y: P.ground(K, x, z), z, yaw: b.yaw + (rnd() - .5) * .5 });
    }
  }
  for(const bike of bikes)P.seatOnWalk(K,bike,0,.62);
  // A single rigid group would bury the chairs on the uphill side.
  // Fit each stool independently. If it straddles a step, try small
  // offsets around its place at the table, keeping clear of traffic.
  const stools=[];
  function fitStool(seat,table){
    P.seatOnWalk(K,seat,.124,.124);
    if(!K.walkHeightAt)return seat;
    const flat=item=>Math.hypot(item.tilt,item.roll)<.10 &&
      Math.abs(item.y-K.walkHeightAt(item.x,item.z))<.006;
    if(flat(seat))return seat;
    for(let step=1;step<=6;step++)for(let i=0;i<12;i++){
      const a=seat.yaw+i*Math.PI/6;
      const x=seat.x+step*.04*Math.cos(a),z=seat.z-step*.04*Math.sin(a);
      const reach=Math.hypot(x-table.x,z-table.z);
      if(reach<.64||reach>.94||!ok(x,z)||
        boards.some(b=>Math.hypot(x-b.x,z-b.z)<.52)||
        bikes.some(b=>Math.hypot(x-b.x,z-b.z)<1.12)||
        stools.some(b=>Math.hypot(x-b.x,z-b.z)<.43))continue;
      const next={...seat,x,z};
      P.seatOnWalk(K,next,.124,.124);
      if(flat(next)&&[-.19,.19].every(u=>[-.19,.19].every(v=>ok(x+u,z+v))))return next;
    }
    return seat;
  }
  // A level top needs all four feet on the same side of a step.
  // Move the estimated group as a whole, before fitting individual seats.
  function fitTable(table){
    P.seatOnWalk(K,table,.34,.34);
    if(!K.walkHeightAt)return;
    function stable(item){
      const rot=new T.Euler(item.tilt,item.yaw,item.roll,"YXZ");
      for(const x of [-.34,.34])for(const z of [-.34,.34]){
        const foot=new T.Vector3(x,0,z).applyEuler(rot);
        if(Math.abs(item.y+foot.y-K.walkHeightAt(item.x+foot.x,item.z+foot.z))>.004)return false;
      }
      return true;
    }
    if(stable(table))return;
    for(let step=1;step<=6;step++)for(let i=0;i<12;i++){
      const a=table.yaw+i*Math.PI/6;
      const x=table.x+.04*step*Math.cos(a),z=table.z-.04*step*Math.sin(a);
      if(!ok(x,z)||boards.some(b=>Math.hypot(x-b.x,z-b.z)<1.28)||
         bikes.some(b=>Math.hypot(x-b.x,z-b.z)<1.9)||
         tables.some(t=>t!==table&&Math.hypot(x-t.x,z-t.z)<2.1))continue;
      const next={x,z,yaw:table.yaw};
      P.seatOnWalk(K,next,.34,.34);
      if(!stable(next)||Math.hypot(next.tilt,next.roll)>.08)continue;
      const clear=[0,1,2,3].every(j=>{
        const angle=table.yaw+j*Math.PI/2;
        const cx=x+.75*Math.cos(angle),cz=z-.75*Math.sin(angle);
        return [-.2,.2].every(dx=>[-.2,.2].every(dz=>ok(cx+dx,cz+dz)));
      });
      if(clear){Object.assign(table,next);return;}
    }
  }
  for(const table of tables){
    fitTable(table);
    const {x,z,yaw}=table,c=Math.cos(yaw),s=Math.sin(yaw);
    for(const [u,v,color] of [[0,-.75,"#d8343c"],[0,.75,"#2f6fc0"],[-.75,0,"#d8343c"],[.75,0,"#2f6fc0"]]){
      const seat={x:x+c*u+s*v,z:z-s*u+c*v,y:table.y,yaw,color};
      stools.push(fitStool(seat,table));
    }
  }
  const seg = low ? 8 : 12;
  // 배달 오토바이: 회색 차체, 검은 바퀴, 뒤 배달통(흰 정점색이라 인스턴스 색)
  const bikeGeo = P.build(add => {
    // Close the tyre at ground level. Spend fewer segments on its
    // cross section so the side fairings still fit this instance batch.
    for (const z of [-.62, .62]) add(new T.TorusGeometry(.22, .07, 4, seg).rotateY(Math.PI / 2).translate(0, .29, z), "#1e2022",2);
    // Estimated step-through scooter outline, in longitudinal metres
    // and height above the pavement. The shared extrusion runs across x.
    function shell(points,w,tint){
      const shape=new T.Shape(points.map(([z,y])=>new T.Vector2(-z,y)));
      const geo=new T.ExtrudeGeometry(shape,{depth:w,bevelEnabled:false});
      add(geo.translate(0,0,-w/2).rotateY(Math.PI/2),tint,4);
    }
    shell([[-.7,.61],[-.47,.36],[-.26,.29],[.29,.29],[.43,.43],[.36,.47],
      [.24,.39],[-.06,.39],[-.16,.625],[-.41,.68]],.31,"#505960");
    shell([[-.51,.66],[-.47,.74],[-.29,.76],[.055,.72],[.09,.64],[-.14,.606]],.34,"#2a292a");
    shell([[.23,.38],[.45,.93],[.55,.92],[.62,.72],[.41,.515],[.34,.38]],.29,"#838c91");
    P.box(add,.4,.045,.49,0,.729,-.45,"#46494a",2);
    P.bar(add, [0, .9, .5], [0, 1.05, .55], .025, "#2a2c2e",6,1);
    P.bar(add, [-.3, 1.05, .55], [.3, 1.05, .55], .02, "#2a2c2e",6,1);
    if(!low){
      for(const z of [-.62,.62]){
        add(new T.CylinderGeometry(.145,.145,.093,10).rotateZ(Math.PI/2).translate(0,.29,z),"#828987",1);
        for(const side of [-1,1]){
          P.bar(add,[side*.082,.29,z],[side*.082,.65,z*.72],.03,"#373c41",5,1);
          add(new T.CircleGeometry(.066,8).rotateY(side*Math.PI/2).translate(side*.05,.29,z),"#373b40",1);
        }
      }
      // Side panels, reflectors, fender and stand. Keep all rigid
      // additions within the existing wheel and handlebar envelope.
      shell([[.415,.53],[.56,.61],[.71,.603],[.836,.535],[.736,.627],[.558,.646]],.184,"#616970");
      P.bar(add,[-.11,.34,-.17],[-.235,.016,-.26],.016,"#393535",4,1);
      P.box(add,.078,.03,.106,-.235,.015,-.26,"#36383a",1);
      // Close-range mechanical cues: a rear muffler with a separate outlet,
      // one visible front brake rotor and caliper, and a rear damper. Their
      // dimensions are representative estimates for unphotographed bikes.
      add(new T.CylinderGeometry(.055,.065,.42,8).rotateX(Math.PI/2)
        .translate(.245,.35,-.49),"#6b7072",1);
      add(new T.CylinderGeometry(.03,.03,.06,8).rotateX(Math.PI/2)
        .translate(.245,.35,-.73),"#313638",1);
      P.bar(add,[.235,.38,-.32],[.16,.54,-.27],.014,"#565b5d",5,1);
      add(new T.RingGeometry(.055,.118,12).rotateY(Math.PI/2)
        .translate(.061,.29,.62),"#aeb3b4",1);
      P.box(add,.032,.105,.045,.085,.355,.62,"#3e4344",1);
      P.bar(add,[.17,.43,-.54],[.17,.68,-.37],.028,"#c5c8c4",6,1);
      for(const s of [-1,1]){
        add(new T.BoxGeometry(.018,.108,.423).rotateX(-.14).translate(s*.157,.526,-.331),"#949995",1);
        P.box(add,.018,.063,.395,s*.232,.92,-.45,"#e5dfc9");
        P.box(add,.019,.043,.078,s*.233,.92,-.604,"#b33732");
        P.box(add,.022,.083,.046,s*.233,1.116,-.44,"#393d40");
        P.bar(add,[s*.22,1.04,.55],[s*.245,1.25,.58],.014,"#515656",4,1);
        add(new T.SphereGeometry(.061,6,3).scale(1.04,.82,.41).translate(s*.245,1.25,.58),"#9daeb2",3);
        P.box(add,.052,.042,.04,s*.16,.84,.56,"#de9130");
      }
      P.box(add,.19,.11,.069,0,.87,.573,"#ece3c6",3);
      P.box(add,.34,.06,.024,0,.85,-.68,"#b63c32");
      P.box(add,.15,.054,.025,0,1.04,-.68,"#494949");
    }
    P.box(add, .46, .4, .44, 0, .95, -.45, "#ffffff",4);
    P.box(add, .48, .04, .46, 0, 1.17, -.45, "#2a2c2e",2);
  },!low);
  // 플라스틱 탁자와 둥근 의자
  const tableGeo = P.build(add => {
    P.box(add, .8, .04, .8, 0, .7, 0, "#e9e9e4",4);
    for (const [x, z] of [[-.34, -.34], [.34, -.34], [-.34, .34], [.34, .34]]) P.bar(add, [x, 0, z], [x * .9, .7, z * .9], .025, "#e9e9e4", 5,1);
    if(low){
      P.box(add,.1,.2,.1,.15,.82,.1,"#3d8a3a");
      P.box(add,.1,.2,.1,-.1,.82,-.12,"#3d8a3a");
    }else{
      // Molded apron and diagonal braces keep the thin tabletop from floating.
      P.box(add,.8,.085,.035,0,.647,-.382,"#dfdfda",4);
      P.box(add,.8,.085,.035,0,.647,.382,"#dfdfda",4);
      P.box(add,.035,.085,.73,-.382,.647,0,"#dfdfda",4);
      P.box(add,.035,.085,.73,.382,.647,0,"#dfdfda",4);
      P.bar(add,[-.31,.36,-.31],[.31,.36,.31],.012,"#d7d7d2",5,1);
      P.bar(add,[-.31,.36,.31],[.31,.36,-.31],.012,"#d7d7d2",5,1);
      // Two unbranded squeeze bottles replace the former solid green cubes.
      for(const [x,z,c] of [[.15,.1,"#b94739"],[-.1,-.12,"#d3a72c"]]){
        add(new T.CylinderGeometry(.038,.044,.11,8).translate(x,.78,z),c,4);
        add(new T.ConeGeometry(.023,.052,8).translate(x,.861,z),"#eee7d4",4);
        add(new T.CylinderGeometry(.024,.024,.018,8).translate(x,.895,z),"#eee7d4",4);
      }
      // Korean alley tables usually carry more than two floating condiment
      // bottles. A weighted tissue dispenser, its exposed sheet and a slim
      // utensil cup give the tabletop recognisable scale at walking distance.
      // These are representative estimates because the placement has no
      // redistributable street photograph.
      P.box(add,.19,.105,.115,.205,.777,-.17,"#d7d4cc",1);
      P.box(add,.082,.006,.016,.205,.833,-.17,"#4b4a47",1);
      add(new T.BoxGeometry(.095,.045,.008).rotateZ(-.18)
        .translate(.205,.864,-.17),"#f4f1e9",4);
      add(new T.CylinderGeometry(.047,.052,.115,10,1,true)
        .translate(-.215,.778,.145),"#a9afb0",1);
      add(new T.TorusGeometry(.049,.007,3,10).rotateX(Math.PI/2)
        .translate(-.215,.838,.145),"#9ca2a3",1);
      for(const x of [-.235,-.222,-.207,-.192])
        P.bar(add,[x,.792,.145],[x+.014,.952,.145],.0045,"#b89463",4,1);
    }
  },!low);
  // Estimated stackable stools. The open underside and four splayed legs
  // replace a solid drum. Share one tinted mesh across both colours.
  const stoolGeo=P.build(add=>{
    const plastic="#ffffff";
    add(new T.CylinderGeometry(.174,.181,.048,seg).translate(0,.396,0),plastic,4);
    for(const i of [-1,1])for(const j of [-1,1]){
      const x=.124*i,z=.124*j;
      P.bar(add,[x,low?0:.012,z],[.097*i,.38,.097*j],.027,plastic,low?4:6,4);
      if(!low){
        add(new T.CylinderGeometry(.028,.029,.019,6,1,true).translate(x,.0095,z),"#383633",2);
        P.bar(add,[.112*i,.164,.112*j],[.112*j,.164,-.112*i],.013,plastic,4,4);
      }
    }
    if(!low){
      add(new T.TorusGeometry(.174,.009,3,12).rotateX(Math.PI/2).translate(0,.417,0),plastic,4);
      add(new T.CylinderGeometry(.023,.023,.002,8).translate(0,.42,0),"#493e39",2);
    }
  },!low);
  const nb = bikes.length ? P.near(K, bikeGeo, bikes, { name: "district-delivery-bikes", range: 140, lowRange: 80,
    material:low?null:P.surfaceTintMaterial(T) }) : null;
  const nt = tables.length ? P.near(K, tableGeo, tables, { name: "district-street-tables", range: 120, lowRange: 70,
    material:low?null:P.surfaceMaterial(T) }) : null;
  if(nt){
    const seats=P.near(K,stoolGeo,stools,{name:"district-street-stools",range:120,lowRange:70,
      material:low?null:P.surfaceTintMaterial(T)});
    // One soft patch per fitted frame. Use the same plane as its feet,
    // even when neighbouring seats stand at different sidewalk heights.
    let shade;
    if(K.tier==="high"){
      const patch=({x,y,z,yaw,tilt,roll},scale)=>({x,y:y+.006,z,yaw,tilt,roll,scale});
      const material=new T.ShaderMaterial({
        transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2,
        vertexShader:`
          varying vec2 local;
          varying float reach,leg;
          void main(){
            float span=length(instanceMatrix[0].xyz);
            leg=mix(.124,.34,step(.8,span));
            local=position.xz*span;
            vec4 v=modelViewMatrix*instanceMatrix*vec4(position,1.);
            reach=1.-smoothstep(16.,30.,length(v.xyz));
            gl_Position=projectionMatrix*v;
          }`,
        fragmentShader:`
          varying vec2 local;
          varying float reach,leg;
          void main(){
            vec2 q=abs(local)-leg;
            float spot=1.-smoothstep(.018,.085,length(q));
            float body=1.-smoothstep(.28,1.55,length(local)/leg);
            gl_FragColor=vec4(0.,0.,0.,reach*(.38*spot+.31*body*body));
          }`
      });
      shade=P.near(K,new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),
        tables.map(i=>patch(i,1.12)).concat(stools.map(i=>patch(i,.5))),
        {name:"district-table-contacts",range:40,material,shadow:false});
    }
    function updateStreetTables(){
      const h=K.clock?K.clock.hour:12;
      nt.mesh.visible=seats.mesh.visible=h>=18 || h<1;
      if(shade)shade.mesh.visible=nt.mesh.visible;
    }
    updateStreetTables();
    K.onFrame(updateStreetTables);
  }
  if(K.tier==="high" && boards.length){
    // One instanced pass for close contact shading, independent of the
    // directional shadow map. Follow the fitted plane, including crossfall.
    // The uniform instance scale is the length of the patch in metres.
    const patch=({x,y,z,yaw,tilt,roll},scale)=>({x,y:y+.009,z,yaw,tilt,roll,scale});
    const patches=boards.map(i=>patch(i,.92)).concat(bikes.map(i=>patch(i,2.14)));
    const contact=new T.ShaderMaterial({
      transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-3,
      vertexShader:`
        varying vec2 local;
        varying float reach,bike;
        void main(){
          float span=length(instanceMatrix[2].xyz);
          bike=step(1.5,span);
          // Keep both patches one metre wide, including the longer scooter.
          local=vec2(position.x,position.z*span);
          vec4 view=modelViewMatrix*instanceMatrix*vec4(local.x/span,0.,position.z,1.);
          reach=1.-smoothstep(19.,32.,length(view.xyz));
          gl_Position=projectionMatrix*view;
        }`,
      fragmentShader:`
        varying vec2 local;
        varying float reach,bike;
        void main(){
          vec2 p=abs(local);
          vec2 foot=mix(vec2(.21,.17),vec2(0.,.62),bike);
          vec2 support=(p-foot)/mix(vec2(.109,.067),vec2(.145,.19),bike);
          vec2 body=max(p-mix(vec2(.17,.105),vec2(.045,.42),bike),0.)
                   /mix(vec2(.31,.30),vec2(.445,.62),bike);
          float spot=1.-smoothstep(0.,1.,dot(support,support));
          float soft=1.-smoothstep(0.,1.,dot(body,body));
          gl_FragColor=vec4(0.,0.,0.,reach*(.29*spot+.26*soft*soft));
        }`
    });
    P.near(K,new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),patches,
      {name:"district-shop-contacts",material:contact,range:42,shadow:false});
  }
  K.districtShopfronts = { bikes, tables, stools };
});
