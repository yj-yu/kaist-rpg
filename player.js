/* player.js: 내 캐릭터, 걷기/달리기, 건물 충돌, 추적, 보행 눈높이 카메라, 키보드/마우스/터치 입력.
   API: KRPG.player {pos, yaw, speed, setLook(obj3d)} . 캐릭터 모양은 KRPG.player.setLook 으로 바꿀 수 있다. */
(function () {
  "use strict";
  const K = window.KRPG;
  K.onBuilt(function () {
    const T = K.T, scene = K.scene, camera = K.camera, campusHeight = K.walkHeightAt;
    const [X0, Z0, X1, Z1] = K.bounds;
    const inLegacyTerrain = (x,z) => x>=X0 && x<=X1 && z>=Z0 && z<=Z1;
    // The city DEM supplies bare ground. The original shared area also has decks,
    // paths below decks, entrance steps and indoor floors at different heights.
    const cityFloor = (x,z,previousGroundY) => inLegacyTerrain(x,z)
      ? campusHeight(x,z,previousGroundY) : K.cityWalk.heightAt(x,z,previousGroundY);
    let cityOrigin = null;
    function hAt(x,z,previousGroundY){
      if (!cityOrigin) return campusHeight(x,z,previousGroundY);
      const city=K.cityWalk;
      const y=city?.readyAt(x,z) ? cityFloor(x,z,previousGroundY) : null;
      if (Number.isFinite(y)) return y;
      return Number.isFinite(previousGroundY) ? previousGroundY : P.pos.y;
    }
    function streamBlocked(x,z){
      const city=K.cityWalk;
      return !city?.readyAt(x,z) || city.blocked(x,z);
    }

    // Original procedural character meshes: elliptical cross sections with sculpted profiles.
    // All geometry is generated locally, with no downloaded assets.
    function sculpt(rings, segments=24, colorize=null) {
      const positions=[],colors=[],indices=[];
      for(let j=0;j<rings.length;j++){
        const [y,rx,rz,cz=0]=rings[j];
        for(let i=0;i<=segments;i++){
          const a=2*Math.PI*i/segments, x=rx*Math.sin(a),z=cz+rz*Math.cos(a);
          positions.push(x,y,z);
          if(colorize){const rgb=colorize(x,y,z,a,j);colors.push(...rgb);}
        }
      }
      for(let j=0;j<rings.length-1;j++)for(let i=0;i<segments;i++){
        const a=j*(segments+1)+i,b=a+segments+1;
        indices.push(a,a+1,b,a+1,b+1,b);
      }
      const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(positions,3));
      if(colors.length)g.setAttribute("color",new T.Float32BufferAttribute(colors,3));
      g.setIndex(indices);g.computeVertexNormals();g.computeBoundingSphere();return g;
    }
    const cloth=(x,y,z,a,j)=>{const k=.94+.035*Math.sin(a*5+j*1.8)+.025*Math.cos(a*11-j);return [k,k,k];};
    const shapes = {
      body: sculpt([[-.32,.01,.01],[-.30,.175,.115],[-.22,.18,.125],[-.10,.175,.125],[.03,.19,.135],[.18,.222,.15],[.31,.239,.137],[.39,.20,.11],[.43,.09,.075],[.45,.001,.001]],28,cloth),
      head: sculpt([[-.17,.001,.001,.025],[-.145,.065,.075,.025],[-.105,.098,.096,.015],[-.045,.119,.116,.004],[.025,.124,.122,-.005],[.095,.119,.112,-.013],[.145,.09,.088,-.014],[.174,.001,.001,-.015]],32),
      hair: sculpt([[-.075,.108,.105,-.025],[-.035,.126,.125,-.014],[.04,.132,.131,-.009],[.105,.123,.115,-.013],[.153,.087,.085,-.02],[.18,.001,.001,-.022]],32),
      legSegment: sculpt([[-.24,.001,.001],[-.21,.068,.073],[-.14,.082,.085],[0,.085,.094],[.12,.094,.103],[.20,.089,.09],[.24,.001,.001]],20,cloth),
      sleeve: sculpt([[-.235,.001,.001],[-.21,.071,.075],[-.12,.076,.082],[.02,.085,.088],[.12,.094,.092],[.19,.079,.079],[.23,.001,.001]],20,cloth),
      cuff: sculpt([[-.205,.001,.001],[-.18,.053,.055],[-.11,.059,.063],[.015,.07,.07],[.12,.071,.071],[.17,.001,.001]],20,cloth),
      bag: sculpt([[-.23,.001,.001],[-.215,.145,.075],[-.16,.176,.095],[.12,.176,.10],[.20,.145,.082],[.235,.001,.001]],24,cloth),
      shoe: sculpt([[-.058,.001,.001,.04],[-.052,.082,.145,.035],[-.015,.084,.15,.035],[.025,.078,.132,.021],[.065,.062,.085,-.01],[.082,.001,.001,-.02]],20),
      hand: sculpt([[-.085,.001,.001],[-.07,.043,.029,.01],[-.035,.051,.035,.005],[.03,.046,.035],[.07,.037,.032],[.085,.001,.001]],16),
      detail: new T.SphereGeometry(1,12,8)
    };
    for(const g of Object.values(shapes)){if(!g.getAttribute("color")){const col=new Float32Array(g.getAttribute("position").count*3).fill(1);g.setAttribute("color",new T.BufferAttribute(col,3));}}
    shapes.shoe.computeBoundingBox();
    const hp=shapes.hair.getAttribute("position");
    for(let i=0;i<hp.count;i++){const z=hp.getZ(i),y=hp.getY(i);if(z>.025&&y<.045)hp.setY(i,y+(.045-y)*Math.min(1,(z-.025)/.075));}
    hp.needsUpdate=true;shapes.hair.computeVertexNormals();shapes.hair.computeBoundingSphere();
    const fabrics = new Map();
    function fabric(color) {
      if (!fabrics.has(color)) fabrics.set(color, new T.MeshStandardMaterial({ color, roughness: .85, vertexColors:true }));
      return fabrics.get(color);
    }
    function part(shape, color) {
      return new T.Mesh(shapes[shape], fabric(color));
    }
    function makeStudent(jacket = "#1a5fb4") {
      const g = new T.Group();
      const body = part("body", jacket); body.position.y = 1.0; body.scale.set(1, 1.18, 1);
      const head = part("head", "#f1c9a5"); head.position.y = 1.65; head.scale.set(1,1,1);
      const hair = part("hair", "#1d1d22"); hair.position.y = 1.69; hair.scale.set(1,1,1);
      const legL = new T.Group();
      const hip = new T.Group(); hip.name = "hip"; hip.position.y = .39;
      const thigh = part("legSegment", "#2b3240"); thigh.position.y = -.175;
      const knee = new T.Group(); knee.name = "knee"; knee.position.y = -.35;
      // Keep the tapered shin inside the shoe and put the actual sole on the walk surface.
      const shin=thigh.clone(); shin.scale.set(.86,.90,.86); knee.add(shin);
      const shoe=part("shoe","#26292e");shoe.position.set(0,-.35,.035);knee.add(shoe);
      legL.position.set(-.115, -(hip.position.y + knee.position.y + shoe.position.y + shapes.shoe.boundingBox.min.y), 0);
      hip.add(thigh, knee); legL.add(hip);
      const legR = legL.clone(); legR.position.x = .115;
      const bag = part("bag", "#e8e3d5"); bag.position.set(0, 1.08, -.23);
      const armL = new T.Group();
      armL.position.set(-.245, 1.39, 0); armL.rotation.order = "YXZ";
      const sleeve = part("sleeve", jacket); sleeve.position.y = -.19;
      const elbow = new T.Group(); elbow.name = "elbow"; elbow.position.y = -.38;
      const cuff = part("cuff", jacket); cuff.position.y = -.14;
      const hand = part("hand", "#f1c9a5"); hand.name = "fist"; hand.position.y = -.36;
      elbow.add(cuff, hand); armL.add(sleeve, elbow);
      const armR = armL.clone(); armR.position.x = -armL.position.x;
      // 미터 단위 지도에서 발바닥이 y=0이고 머리카락 끝까지 1.75m인 기본 학생.
      g.scale.setScalar(1.75 / (hair.position.y + .18));
      const torso = new T.Group();
      const neck = new T.Mesh(new T.CylinderGeometry(.065,.075,.16,8),fabric("#f1c9a5")); neck.position.y=1.50;neck.geometry.setAttribute("color",new T.BufferAttribute(new Float32Array(neck.geometry.getAttribute("position").count*3).fill(1),3));
      torso.add(body, neck, head, hair, bag, armL, armR);
      function detail(parent,color,x,y,z,sx,sy,sz){
        const mesh=part("detail",color);mesh.position.set(x,y,z);mesh.scale.set(sx,sy,sz);parent.add(mesh);return mesh;
      }
      // Face: eyes, brows, nose bridge, mouth, ears and jaw silhouette.
      for(const side of [-1,1]){
        detail(torso,"#e2b592",side*.12,1.65,-.002,.025,.047,.022);
        detail(torso,"#eee6db",side*.048,1.666,.108,.026,.011,.009);
        detail(torso,"#302923",side*.048,1.666,.116,.011,.010,.005);
        detail(torso,"#292329",side*.048,1.692,.109,.031,.007,.007);
      }
      detail(torso,"#e6b895",0,1.63,.124,.023,.035,.025);
      detail(torso,"#99645c",0,1.586,.105,.033,.007,.006);
      // Jacket zipper, collar, belt and bag straps remain readable from chase camera.
      detail(torso,"#c4cbd0",0,1.10,.145,.008,.245,.009);
      for(const side of [-1,1]){
        const strap=detail(torso,"#353b40",side*.155,1.13,.116,.026,.265,.018);
        strap.rotation.z=-side*.07;
        detail(torso,"#25384d",side*.115,.94,.128,.050,.014,.009);
      }
      detail(torso,"#252c34",0,.755,.015,.177,.052,.118);
      detail(torso,"#d4d8d9",-.10,1.28,.139,.035,.023,.010);
      const figure = new T.Group(); figure.add(torso, legL, legR); g.add(figure);
      g.userData = { legL, legR, body, bag, armL, armR, torso, figure,
        hips: [hip, legR.getObjectByName("hip")], knees: [knee, legR.getObjectByName("knee")], hipRestY:.39, legLink:.35,
        elbowL: elbow, elbowR: armR.getObjectByName("elbow") };
      g.traverse(o => { if (o.isMesh) o.castShadow = true; });
      return g;
    }
    K.makeStudent = makeStudent;
    // Visual animation only; preserve collision root and vehicle choreography.
    K.humanGait = (mesh, phase, run, air, amount) => {
      const r=mesh.userData;if(!r?.hips||!r?.knees)return;
      const m=Math.max(0,Math.min(1,amount)),s=Math.sin(phase),c=Math.cos(phase);
      const a=(run?.78:.48)*m;
      r.legL.rotation.x=-s*a;r.legR.rotation.x=s*a;
      for(let i=0;i<2;i++){const wave=i?s:-s;r.knees[i].rotation.x=(.10+Math.max(0,wave)*(.62+(run?.35:0)))*m;}
      r.torso.rotation.x=(run?.19:.045)*m;
      r.torso.rotation.y=.075*s*m;
      r.torso.position.y=(.012+.020*Math.abs(c))*m + (1-m)*.006*Math.sin(performance.now()*.0025);
      r.armL.rotation.x=s*a*.85;r.armR.rotation.x=-s*a*.85;
      r.elbowL.rotation.x=-(run?.95:.25)*m;r.elbowR.rotation.x=-(run?.95:.25)*m;
      r.armL.rotation.z=.055;r.armR.rotation.z=-.055;
      if(air){r.legL.rotation.x=-.55;r.legR.rotation.x=-.28;r.knees[0].rotation.x=.85;r.knees[1].rotation.x=.55;r.torso.rotation.x=.13;r.torso.rotation.y=0;r.torso.position.y=0;r.armL.rotation.x=-.42;r.armR.rotation.x=-.30;r.elbowL.rotation.x=-.65;r.elbowR.rotation.x=-.65;}
    };
    K.setStudentJacket = (mesh, color) => {
      const previous = mesh.userData.body?.material;
      if (!previous) return null;
      const next = color.isMaterial ? color : fabric(color);
      mesh.traverse(part => { if (part.material === previous) part.material = next; });
      return previous;
    };

    // 시작 위치: 본관(E14) 앞, 없으면 캠퍼스 중심
    const start = K.buildings.find(B => B.b.d === "E14") || K.buildings.find(B => B.b.in) || { c: [0, 0] };
    const P = K.player = { pos: new T.Vector3(start.c[0], 0, start.c[1] + 40), yaw: Math.PI, speed: 0, run: false, mesh: null, cam: { yaw: 0, pitch: .32, dist: 14 } };
    const minChaseDistance = 4, chaseNear = camera.near;
    const motion=window.KaistMotion, stride=P.stride=motion.stride();
    const useSway=new URLSearchParams(location.search).get("bob")!=="off";
    const reduceMotion=matchMedia("(prefers-reduced-motion: reduce)");
    let eyeLevel = false, eyePitch = 0, lobbyEye = 0;
    const chasePosition=new T.Vector3(),chaseRotation=new T.Quaternion();
    // Reuse static campus footprints when orbiting or walking within a 20 m grid cell.
    let orbitCellX,orbitCellZ,orbitRadius,orbitBuildings=[];
    const orbitStart=new T.Vector3(NaN,NaN,NaN),orbitEnd=new T.Vector3();
    let orbitFraction=1;
    function unobstructedOrbit(x,y,z,cx,cy,cz) {
      if (orbitStart.x===x && orbitStart.y===y && orbitStart.z===z &&
          orbitEnd.x===cx && orbitEnd.y===cy && orbitEnd.z===cz) return orbitFraction;
      orbitStart.set(x,y,z);orbitEnd.set(cx,cy,cz);
      const dx=cx-x,dz=cz-z,dy=cy-y,horizontal=Math.hypot(dx,dz);
      if (horizontal<.01) return orbitFraction=1;
      const ix=Math.floor(x/20),iz=Math.floor(z/20),radius=Math.ceil(horizontal/20);
      if (ix!==orbitCellX || iz!==orbitCellZ || radius!==orbitRadius) {
        orbitBuildings=K.buildingsNear(ix*20+10,iz*20+10,radius*20+10);
        orbitCellX=ix;orbitCellZ=iz;orbitRadius=radius;
      }
      let limit=1;
      for (const B of orbitBuildings) {
        const [left,top,right,bottom]=B.box;
        if (Math.max(x,cx)<left || Math.min(x,cx)>right || Math.max(z,cz)<top ||
            Math.min(z,cz)>bottom || Math.min(y,cy)>B.top || Math.max(y,cy)<B.y0) continue;
        function clipRing(ring) {
          for (let i=0,j=ring.length-1;i<ring.length;j=i++) {
            const [ax,az]=ring[j],[bx,bz]=ring[i],ex=bx-ax,ez=bz-az;
            const cross=dx*ez-dz*ex;
            if (Math.abs(cross)<1e-9) continue;
            const t=((ax-x)*ez-(az-z)*ex)/cross;
            if (t<0 || t>=limit || y+t*dy<B.y0 || y+t*dy>B.top) continue;
            const u=((ax-x)*dz-(az-z)*dx)/cross;
            if (u<0 || u>1) continue;
            // Probe just inside to retain courtyards and authored walk-through openings.
            const after=t+.015/horizontal;
            if (K.buildingAt(x+dx*after,z+dz*after,true)!==B) continue;
            limit=Math.max(0,t-.30/horizontal);
          }
        }
        clipRing(B.p);
        for(const hole of B.holes) clipRing(hole);
      }
      orbitFraction=limit;
      return limit;
    }
    function canUseEyeLevel() {
      return !(K.vehicles?.active || K.vehicles?.transition || K.waterbirds?.possessed ||
        K.gooseCinema?.active || K.combat?.down || K.combat?.recovering || K.combat?.reacting);
    }
    function zoom(factor) {
      if (eyeLevel) {
        if (factor > 1) eyeLevel = false;
        return;
      }
      if (P.cam.dist === minChaseDistance && factor < 1 && canUseEyeLevel()) {
        eyeLevel = true; eyePitch = 0;
        return;
      }
      P.cam.dist = Math.max(minChaseDistance, Math.min(120, P.cam.dist * factor));
    }
    function tilt(dy) {
      if (eyeLevel || lobbyEye>.5) eyePitch = Math.max(-1.25, Math.min(1.48, eyePitch - dy * .004));
      else P.cam.pitch = Math.max(.05, Math.min(1.35, P.cam.pitch + dy * .004));
    }
    P.setLook = obj => { if (P.mesh) scene.remove(P.mesh); P.mesh = obj; scene.add(obj); };
    P.setLook(makeStudent());
    function openWater(x, z, previousGroundY) {
      if (K.waterAt(x, z) == null) return false;
      const path = K.roadAt(x, z, previousGroundY);
      return !(path?.bridge || path?.waterCrossing);
    }
    const strandedIsland = (x, z) => {
      const island = K.waterIslandAt(x, z);
      if (!island || K.accessibleWaterIslands.has(island)) return false;
      const path = K.roadAt(x, z);
      return !(path?.bridge || path?.waterCrossing);
    };
    const insideWorld = (x,z) => K.daejeon ? K.daejeon.canEnter(x,z) : x >= X0 + 2 && x <= X1 - 2 && z >= Z0 + 2 && z <= Z1 - 2;
    const legacyBlocked = (x,z,allowWater,previousGroundY) => !!K.buildingAt(x,z,true) ||
      K.interiors.doorAt(x,z) || (!allowWater && openWater(x,z,previousGroundY));
    function cityBlocked(x,z,allowWater,previousGroundY) {
      if (streamBlocked(x,z)) return true;
      // Complete legacy building outlines can extend past their extraction bounds.
      return inLegacyTerrain(x,z) ? legacyBlocked(x,z,allowWater,previousGroundY) : !!K.buildingAt(x,z,true);
    }
    const campusBlocked = (x,z,allowWater=false,previousGroundY) => !insideWorld(x,z) ||
      legacyBlocked(x,z,allowWater,previousGroundY);
    const blocked = (x,z,allowWater=false,previousGroundY) => cityOrigin ? cityBlocked(x,z,allowWater,previousGroundY)
      : campusBlocked(x,z,allowWater,previousGroundY);
    P.campusBlocked=campusBlocked;
    P.blocked = blocked;
    function findLanding(x0, z0, obstruction = blocked) {
      if (!obstruction(x0, z0) && !strandedIsland(x0, z0)) return [x0, z0];
      let landing;
      for (let radius = 2; radius <= 250 && !landing; radius += 2) {
        for (let i = 0; i < 32; i++) {
          const angle = i * Math.PI / 16;
          const x = x0 + radius * Math.cos(angle), z = z0 + radius * Math.sin(angle);
          if (!obstruction(x, z) && !strandedIsland(x, z)) { landing = [x, z]; break; }
        }
      }
      return landing;
    }
    const spawn = findLanding(P.pos.x, P.pos.z) || [P.pos.x, P.pos.z];
    let checkSpawn = true;
    let pendingIndoorRestore = null, pendingCityRestore = null;
    const canRestoreIndoor = ({x,z}) => Math.hypot(P.pos.x-x,P.pos.z-z)<.08 &&
      !P.jumping && !K.vehicles?.active && !K.vehicles?.transition &&
      !K.combat?.down && !K.combat?.recovering && !K.waterbirds?.possessed;
    let jumpHeight = 0, jumpVelocity = 0;
    const resetJump = () => { jumpHeight = 0; jumpVelocity = 0; };
    Object.defineProperty(P, "jumping", { get: () => jumpHeight > 0 || jumpVelocity > 0 });
    P.respawn = () => {
      if(P.inCity){
        // A streamed-out starting tile must not send a recovering player back to campus.
        if(!P.enterCity(cityOrigin.x,cityOrigin.z)){
          P.clearInput();resetJump();P.speed=0;
        }
        return;
      }
      pendingIndoorRestore = pendingCityRestore = null;
      K.waterbirds?.releaseGoose?.();
      eyeLevel = false;
      resetJump();
      P.pos.set(spawn[0], hAt(...spawn), spawn[1]);
      P.yaw = Math.PI; P.cam.yaw = 0; P.speed = 0;
      checkSpawn = true;
    };
    P.respawn();
    try {
      const area=new URLSearchParams(location.search).get("area");
      // 새로 들어올 때는 캠퍼스에서 시작한다. 캠퍼스 밖(동네, 대전 시내) 저장 위치는 15분 안에 다시 연 경우에만 이어 간다.
      const saved = JSON.parse(localStorage.getItem("kaist.pos"));
      const onCampus = p => p && Number.isFinite(p.x) && Number.isFinite(p.z) && K.buildings.some(B => B.b.in && B.c &&
        Math.abs(B.c[0]-p.x) < 150 && Math.abs(B.c[1]-p.z) < 150 && Math.hypot(B.c[0]-p.x,B.c[1]-p.z) < 150);
      const fresh = p => p && Number.isFinite(p.t) && Date.now()-p.t < 15*60*1000;
      const s = (area && Object.hasOwn(K.D.districtStarts||{},area) && K.D.districtStarts[area])
        || (onCampus(saved) || fresh(saved) ? saved : null);
      if (s && s.x > X0 && s.x < X1 && s.z > Z0 && s.z < Z1) {
        const room=K.interiors.roomAt(s.x,s.z,true);
        const mouth=room?.openings[0];
        const entryX=room ? room.x+mouth.x*room.nz+.8*room.nx : s.x;
        const entryZ=room ? room.z-mouth.x*room.nx+.8*room.nz : s.z;
        const [x,z]=findLanding(entryX,entryZ) || spawn;
        // Keep the indoor save until loading finishes or the player leaves the fallback.
        if(room){
          const restore = pendingIndoorRestore = {x,z};
          K.interiors.load(room).then(ready=>{
            if(pendingIndoorRestore!==restore)return;
            pendingIndoorRestore=null;
            if(!ready || !canRestoreIndoor(restore))return;
            // A furnishing may now occupy a spot saved in an older floor plan.
            const landing=findLanding(s.x,s.z,(px,pz)=>K.interiors.roomAt(px,pz)!==room || blocked(px,pz));
            if(landing)P.pos.set(landing[0],hAt(...landing),landing[1]);
          },()=>{if(pendingIndoorRestore===restore)pendingIndoorRestore=null;});
        }
        const groundHint = !room && x===s.x && z===s.z && Number.isFinite(s.groundY) ? s.groundY : undefined;
        P.pos.set(x, hAt(x, z, groundHint), z);
        P.yaw = P.cam.yaw = Number.isFinite(s.yaw) ? s.yaw : 0;
      } else if (K.daejeon && Number.isFinite(s?.x) && Number.isFinite(s?.z)) {
        const pos = pendingCityRestore = s;
        K.daejeon.prepare(pos.x,pos.z).then(ready => {
          if (pendingCityRestore !== pos) return;
          pendingCityRestore = null;
          if (!ready) return;
          const landing = findLanding(pos.x,pos.z);
          if (!landing) return;
          const [x,z] = landing;
          P.pos.set(x,hAt(x,z,pos.groundY),z);
          P.yaw = P.cam.yaw = Number.isFinite(pos.yaw) ? pos.yaw : 0;
        });
      }
    } catch (e) {}

    /* 입력 */
    const keys = {};
    // Retain direction changes between rendered frames, including a complete tap.
    let footInput = { x: 0, z: 0, run: false };
    const changes = [];
    function readInput() {
      return {
        x: (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0) + sv.x,
        z: (keys.KeyS || keys.ArrowDown ? 1 : 0) - (keys.KeyW || keys.ArrowUp ? 1 : 0) + sv.y,
        run: !!(keys.ShiftLeft || keys.ShiftRight || Math.hypot(sv.x, sv.y) > .95)
      };
    }
    function recordInput(time) {
      const input = readInput(), last = changes[changes.length - 1] || footInput;
      if (last.x !== input.x || last.z !== input.z || last.run !== input.run) changes.push({ ...input, time });
    }
    const card = document.getElementById("card");
    const fleetKeys = {Space:"lift", ControlLeft:"boost", ControlRight:"boost", KeyR:"roof"};
    const fleetKeyVehicles = {}, fleetTouch = new Map();
    const heldFleetCodes = {lift:["Space"], boost:["ControlLeft", "ControlRight"]};
    function fleetKeyHeld(control, vehicle) {
      return !!vehicle && (control === "lift" ? fleetKeyVehicles.Space === vehicle :
        control === "boost" && (fleetKeyVehicles.ControlLeft === vehicle || fleetKeyVehicles.ControlRight === vehicle));
    }
    function syncFleetSpecials(vehicle, transition) {
      for (const control in heldFleetCodes) {
        let changed = false;
        const owner = fleetTouch.get(control);
        if (owner && (transition || !vehicle || owner.vehicle !== vehicle)) {
          fleetTouch.delete(control); changed = true;
        }
        for (const code of heldFleetCodes[control]) {
          if (fleetKeyVehicles[code] && (transition || fleetKeyVehicles[code] !== vehicle)) {
            delete fleetKeyVehicles[code]; changed = true;
          }
        }
        if (changed && !fleetTouch.has(control) && !fleetKeyHeld(control, vehicle)) K.vehicles.setSpecial(control,false);
      }
    }
    function punch() { if (!K.gooseCinema?.active && card.hidden && !document.querySelector("dialog[open]") && !K.waterbirds?.honk()) K.combat.punch(); }
    function interact() {
      if(P.jumping || K.gooseCinema?.active || document.querySelector("dialog[open]")) return;
      if(K.waterbirds?.possessed){ if(card.hidden) K.waterbirds.beginSiege(); else K.emit("close"); }
      else K.emit("act");
    }
    function toggleGoose(){ if(card.hidden && !document.querySelector("dialog[open]")) K.waterbirds?.toggleGoose(); }
    function tryJump() {
      if (card.hidden && !document.querySelector("dialog[open]") && !P.jumping &&
          !K.vehicles.active && !K.vehicles.transition && !K.combat.down && !K.combat.recovering &&
          !K.waterbirds?.possessed && !K.gooseCinema?.active) jumpVelocity = 5.2;
    }
    addEventListener("keydown", e => {
      if (e.target.matches?.("input, textarea, select, [contenteditable=true]") || document.querySelector("dialog[open]")) return;
      if (e.code === "Escape") return K.emit("close");
      // Focused controls must receive their native keyboard activation before game actions.
      if ((e.code === "Enter" || e.code === "Space") && e.target.closest?.("button, a")) return;
      if (e.code === "Space" && card.hidden && K.vehicles.active) e.preventDefault();
      else if (e.code === "Space" && card.hidden && !document.querySelector("dialog[open]")) {
        e.preventDefault();
        if (!e.repeat) tryJump();
        return;
      }
      // A held key must not restart movement after focus or visibility cleared input.
      if (e.repeat) return;
      keys[e.code] = true;
      if (card.hidden && K.vehicles.active && !K.vehicles.transition && fleetKeys[e.code]) {
        const control = fleetKeys[e.code];
        if (control !== "roof") fleetKeyVehicles[e.code] = K.vehicles.active;
        K.vehicles.setSpecial(control,true);
      }
      recordInput(e.timeStamp);
      if (e.code === "KeyG") toggleGoose();
      if (e.code === "KeyE" || e.code === "Enter") interact();
      if (e.code === "KeyF") punch();
    });
    addEventListener("keyup", e => {
      keys[e.code] = false;
      const control = fleetKeys[e.code];
      delete fleetKeyVehicles[e.code];
      if (control && !fleetTouch.has(control) && !fleetKeyHeld(control, K.vehicles.active)) K.vehicles.setSpecial(control,false);
      recordInput(e.timeStamp);
    });
    const cv = K.renderer.domElement; let drag = null, freeLook = 0;
    cv.addEventListener("pointerdown", e => {
      if (e.pointerType === "touch" || e.button !== 0 || drag !== null) return;
      drag = { x: e.clientX, y: e.clientY, distance: 0, id: e.pointerId };
      try { cv.setPointerCapture(e.pointerId); } catch (_) { drag = null; }
    });
    cv.addEventListener("pointermove", e => {
      if (drag?.id !== e.pointerId) return;
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      drag.distance += Math.hypot(dx, dy); drag.x = e.clientX; drag.y = e.clientY;
      P.cam.yaw -= dx * .005; tilt(dy);
      if (drag.distance > 5) freeLook = 2;
    });
    cv.addEventListener("pointerup", e => {
      if (drag?.id !== e.pointerId) return;
      if (drag.distance <= 5) punch();
      drag = null;
    });
    // Only the active camera pointer can end a drag, including cancellation.
    function cancelCameraDrag(e) { if (drag?.id === e.pointerId) drag = null; }
    for (const event of ["pointercancel", "lostpointercapture"]) cv.addEventListener(event, cancelCameraDrag);
    cv.addEventListener("wheel", e => {
      // Preserve a mouse notch while allowing high-resolution trackpads to move proportionally.
      const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? cv.clientHeight : 1;
      if (e.deltaY) zoom(Math.pow(.9, -e.deltaY * unit / 100));
    }, { passive: true });
    // 터치: 왼쪽 막대로 걷기, 화면 오른쪽 끌기로 시점, 두 손가락 벌리기로 확대
    const stick = document.getElementById("stick"), knob = stick.firstElementChild; let sv = { x: 0, y: 0 }, sid = null;
    const touchy = matchMedia("(pointer:coarse)").matches || K.mobile;
    const strike = document.getElementById("b-punch");
    let touchBrake = false, brakePointer = null, brakeVehicle = null;
    function resetBrake() { touchBrake = false; brakePointer = null; brakeVehicle = null; }
    function syncTouchBrake(vehicle, transition) {
      if (transition || !vehicle || brakeVehicle !== vehicle) resetBrake();
    }
    if (touchy) { stick.hidden = false; document.getElementById("b-act").hidden = false; strike.hidden = false; }
    strike.addEventListener("pointerdown", e => {
      const vehicle = K.vehicles.active, transition = K.vehicles.transition;
      syncTouchBrake(vehicle, transition);
      if (!vehicle || transition || brakePointer !== null || e.button !== 0) return;
      try { strike.setPointerCapture(e.pointerId); } catch (_) { return; }
      touchBrake = true; brakePointer = e.pointerId; brakeVehicle = vehicle;
    });
    function releaseBrake(e) { if (e.pointerId === brakePointer) resetBrake(); }
    for (const event of ["pointerup", "pointercancel", "lostpointercapture"]) strike.addEventListener(event, releaseBrake);
    // A pointer click may arrive after a mode change has cleared gameplay input.
    // Keep native keyboard/assistive activation (detail 0), but require a fresh
    // completed pointer press for a physical click.
    const actionPresses = new Map();
    // Mouse/pen presses do not always capture the pointer. Releasing outside
    // the button must cancel its pending action instead of locking its owner.
    function cancelOutsideAction(e) {
      for (const [button, owner] of actionPresses) {
        if (owner.id === e.pointerId &&
            (e.type === "pointercancel" || !button.contains(e.target))) actionPresses.delete(button);
      }
    }
    document.addEventListener("pointerup", cancelOutsideAction, true);
    document.addEventListener("pointercancel", cancelOutsideAction, true);
    function bindAction(button, action, context = () => true) {
      button.addEventListener("pointerdown", e => {
        if (e.button != null && e.button !== 0) return;
        const owner = actionPresses.get(button);
        const current = context();
        if (current && (!owner || owner.released)) actionPresses.set(button, {id:e.pointerId, released:false, context:current});
      });
      button.addEventListener("pointerup", e => {
        const owner = actionPresses.get(button);
        if (owner?.id === e.pointerId) owner.released = true;
      });
      button.addEventListener("pointercancel", e => {
        if (actionPresses.get(button)?.id === e.pointerId) actionPresses.delete(button);
      });
      button.addEventListener("lostpointercapture", e => {
        const owner = actionPresses.get(button);
        // Implicit capture normally ends between pointerup and click.
        if (owner?.id === e.pointerId && !owner.released) actionPresses.delete(button);
      });
      button.addEventListener("click", e => {
        if (e.detail === 0) { if (context()) action(); return; }
        const owner = actionPresses.get(button);
        if (!owner?.released || (e.pointerId > 0 && owner.id !== e.pointerId)) return;
        actionPresses.delete(button);
        if (owner.context === context()) action();
      });
    }
    // The brake and punch share a button. A press in one mode must not fire in another.
    const footActionContext = () => K.waterbirds?.possessed ? "goose" : "foot";
    bindAction(strike, punch, () => K.vehicles.active || K.vehicles.transition ? null : footActionContext());
    const jumpButton = document.getElementById("b-jump");
    // The second finger does not generate a compatibility click while the first holds the stick.
    jumpButton.addEventListener("pointerdown", e => { if (e.button === 0) tryJump(); });
    jumpButton.addEventListener("click", e => { if (e.detail === 0) tryJump(); });
    for (const button of document.querySelectorAll("[data-fleet]")) {
      const control = button.dataset.fleet;
      if (control === "roof") {
        // A late click must not toggle a different car after input was cleared.
        bindAction(button, () => K.vehicles.setSpecial(control,true), () => {
          const vehicle = K.vehicles.active;
          return !K.vehicles.transition && vehicle?.modelId === "sl63" ? vehicle : null;
        });
      } else {
        button.addEventListener("pointerdown", e => {
          const vehicle = K.vehicles.active, transition = K.vehicles.transition;
          syncFleetSpecials(vehicle, transition);
          if (!vehicle || transition || fleetTouch.has(control) || e.button !== 0) return;
          try { button.setPointerCapture(e.pointerId); } catch (_) { return; }
          fleetTouch.set(control, {id:e.pointerId, vehicle});
          K.vehicles.setSpecial(control,true);
        });
        function releaseSpecial(e) {
          const owner = fleetTouch.get(control);
          if (!owner || owner.id !== e.pointerId) return;
          fleetTouch.delete(control);
          if (!fleetKeyHeld(control, K.vehicles.active)) K.vehicles.setSpecial(control,false);
        }
        for (const event of ["pointerup", "pointercancel", "lostpointercapture"]) button.addEventListener(event, releaseSpecial);
      }
    }
    bindAction(document.getElementById("b-act"), interact, () =>
      K.vehicles.transition ? null : K.vehicles.active || footActionContext());
    stick.addEventListener("pointerdown", e => {
      if (sid !== null || e.button !== 0) return;
      // Do not claim the joystick until capture succeeds. An inactive pointer
      // can throw here and otherwise leave a permanent owner without a release.
      try { stick.setPointerCapture(e.pointerId); } catch (_) { return; }
      sid = e.pointerId; mv(e);
    });
    stick.addEventListener("pointermove", e => { if (e.pointerId === sid) mv(e); });
    function resetStick() { sid = null; sv = { x: 0, y: 0 }; knob.style.transform = ""; }
    function releaseStick(e) {
      if (e.pointerId !== sid) return;
      resetStick(); recordInput(e.timeStamp);
    }
    for (const event of ["pointerup", "pointercancel", "lostpointercapture"]) stick.addEventListener(event, releaseStick);
    function mv(e) { const r = stick.getBoundingClientRect(); let x = (e.clientX - r.left - r.width / 2) / (r.width / 2), y = (e.clientY - r.top - r.height / 2) / (r.height / 2); const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } sv = { x, y }; recordInput(e.timeStamp); knob.style.transform = `translate(${x * 40}px,${y * 40}px)`; }
    const tp = new Map(); let pinch = 0;
    function resetPinch() {
      pinch = 0;
      if (tp.size === 2) {
        const [a,b] = [...tp.values()];
        pinch = Math.hypot(a.x-b.x, a.y-b.y);
      }
    }
    cv.addEventListener("touchstart", e => {
      for (const t of e.changedTouches) tp.set(t.identifier, { x: t.clientX, y: t.clientY });
      resetPinch();
    }, { passive: true });
    cv.addEventListener("touchmove", e => {
      // A touch held across clearInput (e.g. goose possession) no longer owns the camera.
      const moved = Array.from(e.changedTouches).filter(t => tp.has(t.identifier));
      if (!moved.length) return;
      // Suspend gestures with extra fingers; keep positions current for a smooth return to two or one.
      if (tp.size >= 2) {
        for (const t of moved) tp.set(t.identifier, { x: t.clientX, y: t.clientY });
        if (tp.size !== 2) return;
        const [a,b] = [...tp.values()], distance = Math.hypot(a.x-b.x, a.y-b.y);
        if (distance === 0) { pinch = 0; return; }
        if (!pinch || Math.abs(distance-pinch) >= 2) {
          if (pinch) zoom(pinch/distance);
          pinch = distance;
        }
        return;
      }
      freeLook = 2;
      for (const t of moved) { const o = tp.get(t.identifier); P.cam.yaw -= (t.clientX - o.x) * .006; tilt(t.clientY - o.y); tp.set(t.identifier, { x: t.clientX, y: t.clientY }); }
    }, { passive: true });
    function endTouch(e) {
      let ended = false;
      for (const t of e.changedTouches) if (tp.delete(t.identifier)) ended = true;
      if (ended) resetPinch();
    }
    cv.addEventListener("touchend", endTouch, { passive: true });
    cv.addEventListener("touchcancel", endTouch, { passive: true });
    function clearInput() {
      K.player?.stride?.reset();
      // Cancel a queued takeoff, but let a jump already in the air land normally.
      if (jumpHeight === 0 && jumpVelocity > 0) jumpVelocity = 0;
      for (const code of Object.keys(keys)) delete keys[code];
      fleetTouch.clear();
      for (const code of Object.keys(fleetKeyVehicles)) delete fleetKeyVehicles[code];
      K.vehicles?.setSpecial("lift",false); K.vehicles?.setSpecial("boost",false);
      resetStick(); resetBrake(); actionPresses.clear(); tp.clear(); pinch = 0; drag = null;
      changes.length = 0; footInput = readInput();
    }
    P.clearInput=clearInput;
    Object.defineProperty(P,"inCity",{get:()=>!!cityOrigin});
    P.setCityEntryPending=pending=>{P.cityEntryPending=!!pending;};
    P.enterCity=(x,z)=>{
      if(!Number.isFinite(x) || !Number.isFinite(z) || cityBlocked(x,z) ||
          K.vehicles?.active || K.vehicles?.transition || K.waterbirds?.possessed)return false;
      const y=cityFloor(x,z);
      if(!Number.isFinite(y))return false;
      clearInput();resetJump();
      pendingIndoorRestore=pendingCityRestore=null;checkSpawn=false;
      cityOrigin={x,z};P.cityEntryPending=false;saveT=0;
      eyeLevel=false;lobbyEye=0;P.speed=0;
      P.pos.set(x,y,z);
      return true;
    };
    // Held movement or camera controls are active even when collision prevents displacement.
    Object.defineProperty(P, "hasControlInput", { get: () =>
      !!(keys.KeyW || keys.KeyA || keys.KeyS || keys.KeyD || keys.ArrowUp || keys.ArrowLeft ||
         keys.ArrowDown || keys.ArrowRight || sid !== null || drag !== null || tp.size)
    });
    // Chat and other non-modal editors also take ownership of gameplay input.
    document.addEventListener("focusin", e => {
      if (e.target.closest?.("input, textarea, select, [contenteditable=true], dialog[open]")) clearInput();
    }, true);
    addEventListener("blur", clearInput);
    // Rotation can move the touch controls without blurring the page or ending a pointer.
    // Use physical screen orientation, not viewport resize (the mobile keyboard resizes it).
    if (typeof screen !== "undefined" && screen.orientation?.addEventListener) {
      screen.orientation.addEventListener("change", clearInput);
    } else {
      addEventListener("orientationchange", clearInput);
    }
    document.addEventListener("visibilitychange", () => { if (document.hidden) clearInput(); });

    /* 이동 + 충돌(건물 바닥 다각형 안으로 못 들어감, 축별로 미끄러지기) */
    let walkT = 0, gaitAmount = 0, saveT = 0, doorView = 0, doorDistance = 5;
    function savePosition() {
      // Do not replace an indoor save with its temporary entrance or save a transient spawn/mode.
      if (P.inCity || P.cityEntryPending || saveT <= 0 || checkSpawn || pendingIndoorRestore || pendingCityRestore || K.vehicles.transition ||
          K.combat.down || K.waterbirds?.possessed) return;
      saveT = 0;
      try {
        const saved = {x:+P.pos.x.toFixed(1), z:+P.pos.z.toFixed(1), yaw:+P.yaw.toFixed(2), t:Date.now()};
        // Old saves and upper-deck spawns need no extra field. Only a lower
        // surface under a bridge needs a height hint to restore the same path.
        const top = K.roadAt?.(saved.x,saved.z);
        if (top?.bridge && !K.vehicles.active) {
          const ground = P.pos.y-jumpHeight;
          if (top.surfaceY-ground>.8) saved.groundY=+ground.toFixed(2);
        }
        localStorage.setItem("kaist.pos", JSON.stringify(saved));
      } catch (e) {}
    }
    // A mobile background transition may stop animation frames immediately.
    addEventListener("pagehide", savePosition);
    document.addEventListener("visibilitychange", () => { if (document.hidden) savePosition(); });
    const footBlocked = (x,z) => blocked(x,z,!!K.waterbirds?.possessed,P.pos.y-jumpHeight) ||
      (cityOrigin && K.vehicles.cityOccupiedAt?.(x,z)) ||
      ((!cityOrigin || inLegacyTerrain(x,z)) && K.vehicles.occupiedAt(x,z));
    const wallAt=(x,z)=>(cityOrigin && K.cityWalk?.stream?.buildingAt?.(x,z)) || K.buildingAt(x,z,true);
    function walk(input, seconds) {
      const length = Math.hypot(input.x, input.z);
      if (seconds <= 0 || (!eyeLevel && length <= .05)) return;
      const c = Math.cos(P.cam.yaw), s = Math.sin(P.cam.yaw);
      const norm=length>.05 ? 1/Math.max(1,length) : 0;
      const dx = (input.x * c + input.z * s) * norm;
      const dz = (-input.x * s + input.z * c) * norm;
      // Tokyo walking pace at eye level. Preserve normal RPG traversal speeds.
      const speed = (K.waterbirds?.possessed ? (openWater(P.pos.x,P.pos.z) ? 3.5 : input.run ? 7 : 4) :
        eyeLevel ? (input.run ? 3.12 : 1.69) : input.run ? 14 : 7.5) * (K.speedMul || 1);
      const [mx,mz]=eyeLevel ? stride.advance(dx*speed,dz*speed,seconds) : [dx*speed*seconds,dz*speed*seconds];
      const travel=Math.hypot(mx,mz);
      if(travel<1e-8)return;
      const oldX = P.pos.x, oldZ = P.pos.z;
      const campusWalk=!cityOrigin || inLegacyTerrain(oldX,oldZ);
      const entry=campusWalk && K.interiors.nearRoom(oldX,oldZ);
      const steps=Math.max(1,Math.ceil(travel/.12));
      for(let i=0;i<steps;i++) {
        const x=P.pos.x,z=P.pos.z;
        const [nx,nz]=entry || K.waterbirds?.possessed ? [x+mx/steps,z+mz/steps]
          : motion.slide(x,z,mx/steps,mz/steps,wallAt);
        if(entry && !K.waterbirds?.possessed)K.interiors.push(entry,x,z,nx,nz,seconds/steps);
        const free=(a,b)=>!footBlocked(a,b) && (!campusWalk || !K.propBlocksStep?.(x,z,a,b)) &&
          (!entry || !K.interiors.blockedMove(entry,x,z,a,b));
        if(free(nx,nz)){P.pos.x=nx;P.pos.z=nz;}
        else if(nx!==x && free(nx,z))P.pos.x=nx;
        else if(nz!==z && free(x,nz))P.pos.z=nz;
      }
      const angle = Math.atan2(mx, mz) - P.yaw;
      P.yaw += Math.atan2(Math.sin(angle), Math.cos(angle)) * Math.min(1, seconds * 12);
      const distance = Math.hypot(P.pos.x - oldX, P.pos.z - oldZ);
      if(distance>1e-6)pendingIndoorRestore=pendingCityRestore=null;
      P.speed = distance / seconds; walkT += distance * 1.6;
    }
    function walkFrame(dt, end, wallDt) {
      if (wallDt <= 0) return;
      // A long stall caps simulation time. Keep each input's share of the interval.
      const secondsPerMs = dt / (wallDt * 1000);
      let from = end - wallDt * 1000, used = 0;
      for (const change of changes) {
        if (change.time > end) break;
        const until = Math.max(from, change.time);
        walk(footInput, (until - from) * secondsPerMs);
        from = until; footInput = change; used++;
      }
      if (used) changes.splice(0, used);
      walk(footInput, (end - from) * secondsPerMs);
    }
    // Give the eye and its near plane clearance even when
    // the player stops directly against a door or in a concave corner of a pedestrian footprint.
    const eyeRadius = .43;
    const eyeProbes = Array.from({length:8}, (_,i) => [Math.cos(i*Math.PI/4), Math.sin(i*Math.PI/4)]);
    const eyeObstructed=(x,z)=>(cityOrigin && streamBlocked(x,z)) || K.buildingAt(x,z,true) ||
      ((!cityOrigin || inLegacyTerrain(x,z)) && K.interiors.doorAt(x,z,0));
    function placeEye(dt) {
      const {x,y,z} = P.pos;
      let shiftX = 0, shiftZ = 0;
      for (const [dx,dz] of eyeProbes) {
        if (!eyeObstructed(x+dx*eyeRadius,z+dz*eyeRadius)) continue;
        let clear = 0, solid = eyeRadius;
        for (let i=0; i<3; i++) {
          const mid = (clear+solid)/2;
          if (eyeObstructed(x+dx*mid,z+dz*mid)) solid = mid;
          else clear = mid;
        }
        shiftX -= dx*(eyeRadius-solid); shiftZ -= dz*(eyeRadius-solid);
      }
      const scale = Math.min(1, eyeRadius/(Math.hypot(shiftX,shiftZ) || 1));
      const cx = x+shiftX*scale, cz = z+shiftZ*scale;
      camera.position.set(x,y+1.62,z);
      if ((shiftX || shiftZ) && !eyeObstructed(cx,cz)) { camera.position.x = cx; camera.position.z = cz; }
      const pose=eyeLevel && useSway && !reduceMotion.matches && !P.jumping && stride.pose(P.speed*dt,dt);
      if(pose){
        const a=camera.position.x+Math.cos(P.cam.yaw)*pose.side;
        const b=camera.position.z-Math.sin(P.cam.yaw)*pose.side;
        if(!eyeObstructed(a,b))camera.position.set(a,y+1.62+pose.up,b);
      }
      camera.rotation.set(eyePitch+(pose?.pitch||0),P.cam.yaw,pose?.roll||0,"YXZ");
    }
    K.onFrame((dt, end = performance.now(), wallDt = dt) => {
      if (checkSpawn) {
        checkSpawn = false;
        if (K.vehicles.occupiedAt(P.pos.x, P.pos.z)) {
          const [x, z] = findLanding(P.pos.x, P.pos.z, footBlocked) || spawn;
          P.pos.set(x, hAt(x, z), z);
        }
      }
      const input = readInput();
      P.run = input.run;
      const entry = K.vehicles.transition;
      const vehicle = K.vehicles.active, driving = !!vehicle;
      syncTouchBrake(vehicle, entry);
      syncFleetSpecials(vehicle, entry);
      freeLook = Math.max(0, freeLook - dt);
      K.vehicles.update(dt);
      if (eyeLevel && !canUseEyeLevel()) eyeLevel = false;
      if (!eyeLevel || entry || driving || K.gooseCinema?.active) stride.reset();
      if (entry || driving || K.combat.down || K.combat.recovering || K.waterbirds?.possessed) resetJump();
      if (entry || driving || K.combat.down || K.combat.recovering) {
        changes.length = 0; footInput = input;
      }
      if (entry) {
        walkT = 0;
      } else if (driving) {
        const clamp = v => Math.max(-1, Math.min(1, v));
        // Space belongs to the vehicle that received its fresh keydown, not the next vehicle.
        K.vehicles.drive(dt, clamp(input.x), clamp(-input.z), (fleetKeyVehicles.Space === vehicle && vehicle.modelId !== "roadster") || touchBrake);
        if (!freeLook && !drag && Math.abs(P.speed) > 1) {
          const delta = P.yaw + Math.PI - P.cam.yaw;
          P.cam.yaw += Math.atan2(Math.sin(delta), Math.cos(delta)) * Math.min(1, dt * 3);
        }
      } else {
        P.speed = 0;
        if (K.gooseCinema?.active) { changes.length=0;footInput=input; } else if (!K.combat.down && !K.combat.recovering) walkFrame(dt, end, wallDt);
        gaitAmount += ((P.speed>.1?1:0)-gaitAmount)*(1-Math.exp(-dt*12));
      }
      if (!entry) {
        if (!driving) {
          const previousGroundY = P.pos.y - jumpHeight;
          if (P.jumping) {
            jumpHeight += jumpVelocity * dt - 0.5 * 12.5 * dt * dt;
            jumpVelocity -= 12.5 * dt;
            if (jumpHeight <= 0 && jumpVelocity <= 0) resetJump();
          }
          P.pos.y = K.waterbirds?.possessed && openWater(P.pos.x,P.pos.z,previousGroundY) ? K.waterAt(P.pos.x,P.pos.z) : hAt(P.pos.x, P.pos.z, previousGroundY) + jumpHeight;
        }
        const m = P.mesh;
        m.visible = !eyeLevel && !K.vehicles.active && !K.waterbirds?.possessed; m.position.copy(P.pos); m.rotation.y = P.yaw;
        P.gaitPhase=walkT;P.gaitAmount=gaitAmount;
      }
      // Frame the open doorway and both characters, then ease back to the chase camera.
      const cp = P.cam, subject = entry?.vehicle || vehicle;
      doorView += ((entry ? 1 : 0) - doorView) * Math.min(1, dt * 4);
      if (entry && !drag && !tp.size && !freeLook) {
        const delta = subject.yaw + entry.side * 1.0 - cp.yaw;
        cp.yaw += Math.atan2(Math.sin(delta), Math.cos(delta)) * Math.min(1, dt * 5);
      }
      const blend = doorView;
      lobbyEye=cityOrigin || driving || entry || K.waterbirds?.possessed ? 0 : K.interiors.eyeWeight(P.pos.x,P.pos.z);
      if(lobbyEye>0 && cp.dist*(1-lobbyEye)<1.55)P.mesh.visible=false;
      const near = eyeLevel || lobbyEye>0 ? .04 : chaseNear;
      if (camera.near !== near) { camera.near = near; camera.updateProjectionMatrix(); }
      if (eyeLevel || lobbyEye===1) {
        placeEye(dt);
      } else {
        const wide = driving ? Math.max(cp.dist, vehicle.spec.length + 4) : cp.dist;
        if (entry) doorDistance = subject.spec.width + (entry.exiting ? 6.8 : 3.2);
        const dist = wide + (doorDistance - wide) * blend;
        const pitch = cp.pitch + (.24 - cp.pitch) * blend;
        const focusX = P.pos.x + ((subject?.x ?? P.pos.x) - P.pos.x) * .35 * blend;
        const focusZ = P.pos.z + ((subject?.z ?? P.pos.z) - P.pos.z) * .35 * blend;
        const focusY = P.pos.y + (driving ? vehicle.spec.height * .8 : K.waterbirds?.possessed ? .65 : 1.5) - .48 * blend;
        const hd = Math.cos(pitch) * dist;
        const cx = focusX + Math.sin(cp.yaw) * hd, cz = focusZ + Math.cos(cp.yaw) * hd;
        let cyy = focusY + .1 + Math.sin(pitch) * dist;
        cyy = Math.max(cyy, hAt(cx, cz) + 1.2);
        camera.position.set(cx, cyy, cz); camera.lookAt(focusX, focusY, focusZ);
        if (!cityOrigin && !driving && !entry && !lobbyEye && !K.waterbirds?.possessed) {
          const fraction=unobstructedOrbit(focusX,focusY,focusZ,cx,cyy,cz);
          if (fraction<1) {
            camera.position.set(focusX+(cx-focusX)*fraction,focusY+(cyy-focusY)*fraction,focusZ+(cz-focusZ)*fraction);
            if(dist*fraction<1.1) P.mesh.visible=false;
          }
        }
        if(lobbyEye>0) {
          chasePosition.copy(camera.position);chaseRotation.copy(camera.quaternion);
          placeEye(dt);
          camera.position.lerp(chasePosition,1-lobbyEye);
          camera.quaternion.slerp(chaseRotation,1-lobbyEye);
        }
      }
      K.followShadow(P.pos.x, P.pos.z);
      if(pendingIndoorRestore && !canRestoreIndoor(pendingIndoorRestore))pendingIndoorRestore=null;
      if (!P.inCity && !P.cityEntryPending && !pendingIndoorRestore && !entry && !K.combat.down && !K.waterbirds?.possessed && (saveT += dt) > 3) savePosition();
    });
  });

  /* 아주 작은 이벤트 버스 */
  const L = {};
  K.on = (n, f) => (L[n] = L[n] || []).push(f);
  K.emit = (n, a) => (L[n] || []).forEach(f => { try { f(a); } catch (e) { console.error(e); } });
})();
