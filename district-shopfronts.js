/* district-shopfronts.js: 캠퍼스 밖 식당 앞 생활 소품. koreaworld-rpg 거리 생활 소품 생각을 KAIST 동네(어은동, 궁동 쪽)에 맞게 새로 만들었다.
   - 배달 오토바이: 식당, 패스트푸드 가게 앞 입간판(district-street-props.js의 boards) 옆에 한 대씩, 뒤에 배달통. 상표 없음.
   - 플라스틱 탁자: 술집, 식당 앞에 탁자 하나와 둥근 의자 넷. 게임 시각 18시부터 새벽 1시까지만 나와 있다.
   가게 종류는 입간판에서 25m 안 가장 가까운 OSM 점(© OpenStreetMap contributors, ODbL)으로 정한다. 자리는 지어낸 것.
   그리기 호출: 오토바이 1, 탁자 1(밤에만 보임). 카메라 주변만(KaistProps.near). 보행 충돌 없음(길을 막지 않게). */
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
  for (const b of boards) {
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
  const seg = low ? 8 : 12;
  // 배달 오토바이: 회색 차체, 검은 바퀴, 뒤 배달통(흰 정점색이라 인스턴스 색)
  const bikeGeo = P.build(add => {
    for (const z of [-.62, .62]) add(new T.TorusGeometry(.22, .07, 6, seg).rotateY(Math.PI / 2).translate(0, .29, z), "#1e2022");
    P.box(add, .3, .25, 1.0, 0, .45, 0, "#6c7378");
    P.box(add, .34, .14, .55, 0, .66, -.15, "#2a2c2e");
    P.box(add, .26, .45, .1, 0, .7, .45, "#6c7378");
    P.bar(add, [0, .9, .5], [0, 1.05, .55], .025, "#2a2c2e");
    P.bar(add, [-.3, 1.05, .55], [.3, 1.05, .55], .02, "#2a2c2e");
    if(!low){
      for(const z of [-.62,.62]){
        add(new T.CylinderGeometry(.145,.145,.093,10).rotateZ(Math.PI/2).translate(0,.29,z),"#828987");
        for(const side of [-1,1])P.bar(add,[side*.082,.29,z],[side*.082,.65,z*.72],.03,"#373c41",5);
      }
      for(const s of [-1,1]){
        P.bar(add,[s*.22,1.04,.55],[s*.31,1.25,.58],.014,"#515656",4);
        add(new T.SphereGeometry(.063,7,4).scale(1.25,.82,.41).translate(s*.31,1.25,.58),"#9daeb2");
        P.box(add,.052,.042,.04,s*.16,.84,.56,"#de9130");
      }
      P.box(add,.19,.11,.065,0,.87,.53,"#ece3c6");
      P.box(add,.34,.06,.024,0,.85,-.68,"#b63c32");
      P.box(add,.15,.054,.025,0,1.04,-.68,"#494949");
    }
    P.box(add, .46, .4, .44, 0, .95, -.45, "#ffffff");
    P.box(add, .48, .04, .46, 0, 1.17, -.45, "#2a2c2e");
  });
  // 플라스틱 탁자와 둥근 의자
  const tableGeo = P.build(add => {
    P.box(add, .8, .04, .8, 0, .7, 0, "#e9e9e4");
    for (const [x, z] of [[-.34, -.34], [.34, -.34], [-.34, .34], [.34, .34]]) P.bar(add, [x, 0, z], [x * .9, .7, z * .9], .025, "#e9e9e4", 5);
    [[0, -.75, "#d8343c"], [0, .75, "#2f6fc0"], [-.75, 0, "#d8343c"], [.75, 0, "#2f6fc0"]].forEach(([x, z, c]) => {
      add(new T.CylinderGeometry(.17, .2, .42, seg).translate(x, .21, z), c);
    });
    P.box(add, .1, .2, .1, .15, .82, .1, "#3d8a3a"); P.box(add, .1, .2, .1, -.1, .82, -.12, "#3d8a3a");
  });
  const nb = bikes.length ? P.near(K, bikeGeo, bikes, { name: "district-delivery-bikes", range: 140, lowRange: 80 }) : null;
  const nt = tables.length ? P.near(K, tableGeo, tables, { name: "district-street-tables", range: 120, lowRange: 70 }) : null;
  if (nt) K.onFrame(() => { const h = K.clock ? K.clock.hour : 12; nt.mesh.visible = h >= 18 || h < 1; });
  K.districtShopfronts = { bikes, tables };
});
