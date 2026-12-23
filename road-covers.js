/* road-covers.js: 차도 위 맨홀 뚜껑과 연석 쪽 빗물받이 덮개. 관악 RPG roads.js의 도로 디테일을 KAIST 판으로 옮긴 것.
   - 자리는 지도 차도(campus.json r)의 가운데선을 따라 걷고, 실제 통행면 K.roadAt으로 차도 가장자리(연석)를 찾아 정한다.
     그래서 도로 폭 표를 따로 두지 않고, 횡단보도나 교차로 한가운데(폭이 갑자기 넓은 곳)는 건너뛴다.
   - 빗물받이: 연석에서 35cm 안쪽, 양쪽 대략 30m마다(서비스 도로는 빼고). 맨홀: 차로 가운데쯤 60m마다.
   - 기울기는 통행면 높이 차로 맞춰 땅에 붙인다. 캔버스 무늬 두 장(128px), InstancedMesh 두 개(그리기 호출 +2).
   - 충돌, 저장 없음. ?roadcovers=0 끄기.  API: KRPG.roadCovers = { grates, manholes, stats } */
(function () {
  "use strict";
  const K = window.KRPG;
  // 첫 화면을 늦추지 않게 부팅 뒤 잠시 있다가 놓는다(자리 찾기 약 0.1초)
  K.onBuilt(() => setTimeout(build, 1200));
  function build() {
    if (/[?&]roadcovers=0\b/.test(location.search) || !K.roadAt || !K.D) return;
    const T = K.T, t0 = performance.now();
    const DRIVE = new Set(["primary", "secondary", "tertiary", "residential", "unclassified", "service", "living_street", "trunk",
      "primary_link", "secondary_link", "tertiary_link", "trunk_link"]);
    const drive = (x, z) => { const r = K.roadAt(x, z); return r && DRIVE.has(r.type) && !r.bridge ? r : null; };
    const rng = window.KaistBuildKit ? window.KaistBuildKit.rng(20261211) : Math.random;

    // 차도 가장자리까지 거리: 0.5m 걸음으로 나가다 벗어나면 반씩 좁힌다
    function edge(x, z, nx, nz) {
      let d = 0;
      for (; d < 14; d += .5) if (!drive(x + nx * (d + .5), z + nz * (d + .5))) break;
      if (d >= 14) return null;
      let lo = d, hi = d + .5;
      for (let i = 0; i < 4; i++) { const m = (lo + hi) / 2; if (drive(x + nx * m, z + nz * m)) lo = m; else hi = m; }
      return lo;
    }
    const grates = [], manholes = [];
    // 거리뷰로 조사한 덮개(district-road-survey.js의 lid, grate)가 있는 골목에는 지어낸 것을 겹쳐 놓지 않는다
    const surveyed = ((window.KaistDistrictRoadSurvey && window.KaistDistrictRoadSurvey.marks) || [])
      .filter(m => m[0] === "lid" || m[0] === "grate").map(m => [m[1], 0, m[2]]);
    const near = (list, x, z, r) => list.some(q => Math.abs(q[0] - x) < r && Math.abs(q[2] - z) < r && Math.hypot(q[0] - x, q[2] - z) < r);
    for (const r of K.D.r) {
      if (!DRIVE.has(r.t) || r.tu || !r.p || r.p.length < 2) continue;
      const service = r.t === "service" || r.t === "living_street";
      let carry = 8 + rng() * 10, carryM = 20 + rng() * 30;
      for (let i = 0; i + 1 < r.p.length; i++) {
        const a = r.p[i], b = r.p[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
        if (L < .5) continue;
        const tx = (b[0] - a[0]) / L, tz = (b[1] - a[1]) / L, nx = -tz, nz = tx;
        // 빗물받이
        for (let s = carry; s < L; s += 30) {
          if (service) break;
          const x = a[0] + tx * s, z = a[1] + tz * s;
          if (!drive(x, z)) continue;
          for (const side of [1, -1]) {
            const e = edge(x, z, nx * side, nz * side);
            if (e === null || e < 2.4 || e > 9.5) continue; // 교차로, 넓은 광장 같은 곳
            // 앞뒤 2m도 같은 폭의 차도라야(횡단보도 띠, 갈림길 모서리 피하기)
            const ok = [-2, 2].every(k => { const e2 = edge(x + tx * k, z + tz * k, nx * side, nz * side); return e2 !== null && Math.abs(e2 - e) < .45; });
            if (!ok) continue;
            const gx = x + nx * side * (e - .35), gz = z + nz * side * (e - .35);
            if (!drive(gx, gz) || near(grates, gx, gz, 6) || near(surveyed, gx, gz, 25)) continue;
            grates.push([gx, 0, gz, Math.atan2(tx, tz)]);
          }
        }
        carry = ((carry - L) % 30 + 30) % 30;
        // 맨홀
        for (let s = carryM; s < L; s += 60) {
          const x = a[0] + tx * s, z = a[1] + tz * s;
          if (!drive(x, z)) continue;
          const e1 = edge(x, z, nx, nz), e2 = edge(x, z, -nx, -nz);
          if (e1 === null || e2 === null || e1 + e2 < 3.5 || e1 + e2 > 16) continue;
          const side = rng() < .5 ? 1 : -1, w = side > 0 ? e1 : e2;
          const off = side * w * (.35 + rng() * .25);
          const mx = x + nx * off, mz = z + nz * off;
          if (!drive(mx, mz) || near(manholes, mx, mz, 15) || near(surveyed, mx, mz, 25)) continue;
          manholes.push([mx, 0, mz, rng() * Math.PI * 2]);
        }
        carryM = ((carryM - L) % 60 + 60) % 60;
      }
    }

    function canvas(w, h, draw) { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; }
    // 빗물받이 덮개: 쇠틀과 세로 살(길 방향으로 김)
    const grateTex = canvas(64, 128, (g, w, h) => {
      g.fillStyle = "#5c5d5a"; g.fillRect(0, 0, w, h);
      g.fillStyle = "#2a2b2a"; g.fillRect(6, 6, w - 12, h - 12);
      g.fillStyle = "#6d6e6a"; for (let x = 10; x < w - 10; x += 8) g.fillRect(x, 8, 3, h - 16);
      g.fillStyle = "#5f605c"; g.fillRect(6, h / 2 - 2, w - 12, 4);
      // Cast lips, slot shadows and two pairs of recessed fasteners.
      for(let x=10;x<w-10;x+=8){
        g.fillStyle="#a19d90";g.fillRect(x,8,1,h-16);
        g.fillStyle="#171917";g.fillRect(x+3,8,2,h-16);
      }
      for(const y of [5,61,120]){
        g.fillStyle="#484743";g.fillRect(5,y,54,5);
        g.fillStyle="#918e82";g.fillRect(5,y,54,2);
      }
      for(const x of [1,58])for(const y of [11,112]){
        g.fillStyle="#262522";g.fillRect(x,y,4,5);
        g.fillStyle="#99968b";g.fillRect(x+1,y+1,2,2);
      }
    });
    // 맨홀 뚜껑: 둥근 쇠 뚜껑, 바깥 테와 격자 무늬. 원 밖은 투명
    const holeTex = canvas(128, 128, (g, w) => {
      const c = w / 2;
      g.clearRect(0, 0, w, w);
      g.fillStyle = "#4b4a46"; g.beginPath(); g.arc(c, c, c - 1, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#34332f"; g.beginPath(); g.arc(c, c, c - 9, 0, Math.PI * 2); g.fill();
      g.save(); g.beginPath(); g.arc(c, c, c - 13, 0, Math.PI * 2); g.clip();
      g.strokeStyle = "#5b5a55"; g.lineWidth = 3;
      for (let k = -c; k < c * 2; k += 12) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k + w, w); g.stroke(); g.beginPath(); g.moveTo(k + w, 0); g.lineTo(k, w); g.stroke(); }
      g.restore();
      g.strokeStyle = "#5e5d57"; g.lineWidth = 4; g.beginPath(); g.arc(c, c, c - 24, 0, Math.PI * 2); g.stroke();
      // Estimated seating ring and opposing key recesses, no city seal.
      for(const [radius,stroke] of [[60,"#858174"],[56,"#282928"],[52,"#76756d"]]){
        g.strokeStyle=stroke;g.lineWidth=2;g.beginPath();g.arc(c,c,radius,0,2*Math.PI);g.stroke();
      }
      for(const y of [18,110]){
        g.fillStyle="#99978b";g.fillRect(53,y-4,22,9);
        g.fillStyle="#202221";g.fillRect(54,y-4,20,7);
        g.fillStyle="#69685f";g.fillRect(59,y-3,10,2);
      }
    });
    function mat(map, alpha, bumpScale) {
      const base = { map, alphaTest: alpha ? .5 : 0, transparent: false,
        polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 };
      if (K.tier === "low") {
        const m = new T.MeshLambertMaterial(base);
        m.userData.coverSurface = "flat-low";
        return m;
      }
      // Reuse the procedural casting image as non-colour height data. This
      // adds recessed bars and a raised manhole grid without another image,
      // mesh or draw call. The relief is an estimated millimetre-scale cue.
      const bump = map.clone();
      bump.colorSpace = T.NoColorSpace;
      bump.needsUpdate = true;
      const m = new T.MeshStandardMaterial({ ...base, roughness: .48, metalness: .62,
        bumpMap: bump, bumpScale });
      m.userData.coverSurface = "cast-iron-relief";
      return m;
    }
    const quat = new T.Quaternion(), up = new T.Vector3(0, 1, 0), nrm = new T.Vector3(), q2 = new T.Quaternion(), m4 = new T.Matrix4(), one = new T.Vector3(1, 1, 1), pos = new T.Vector3();
    function instanced(list, geo, material, name) {
      if (!list.length) return null;
      const mesh = new T.InstancedMesh(geo, material, list.length);
      let n = 0;
      for (const [x, , z, yaw] of list) {
        const c = K.roadAt(x, z); if (!c) continue;
        const hx = (K.roadAt(x + .6, z)?.surfaceY ?? c.surfaceY) - (K.roadAt(x - .6, z)?.surfaceY ?? c.surfaceY);
        const hz = (K.roadAt(x, z + .6)?.surfaceY ?? c.surfaceY) - (K.roadAt(x, z - .6)?.surfaceY ?? c.surfaceY);
        if (Math.abs(hx) > .25 || Math.abs(hz) > .25) continue; // 턱, 방지턱 경계
        nrm.set(-hx / 1.2, 1, -hz / 1.2).normalize();
        quat.setFromUnitVectors(up, nrm).multiply(q2.setFromAxisAngle(up, yaw));
        pos.set(x, c.surfaceY + .012, z);
        mesh.setMatrixAt(n++, m4.compose(pos, quat, one));
      }
      mesh.count = n; mesh.instanceMatrix.needsUpdate = true;
      mesh.computeBoundingSphere?.();
      mesh.name = name; mesh.receiveShadow = true; mesh.frustumCulled = false;
      K.scene.add(mesh);
      return mesh;
    }
    const gg = new T.PlaneGeometry(.42, .95).rotateX(-Math.PI / 2);
    const hg = new T.CircleGeometry(.36, 16).rotateX(-Math.PI / 2);
    const gm = instanced(grates, gg, mat(grateTex, false, .045), "road-grates");
    const hm = instanced(manholes, hg, mat(holeTex, true, .026), "road-manholes");
    K.roadCovers = { grates: gm, manholes: hm, stats: { ms: Math.round(performance.now() - t0), grates: gm ? gm.count : 0, manholes: hm ? hm.count : 0, sample: grates.slice(0, 20).concat(manholes.slice(0, 10)) } };
    // Keep the two draws, but only submit cells intersecting this camera.
    // Scene.onBeforeRender runs before Three uploads the instance buffers.
    // No distance cut: a long lens can still see a distant cover.
    const clip=new T.Matrix4(),frustum=new T.Frustum();
    function cellsFor(mesh){
      const cells=new Map(),source=mesh.instanceMatrix.array.slice(0,16*mesh.count);
      for(let i=0;i<mesh.count;i++){
        pos.fromArray(source,16*i+12);
        const key=Math.floor(pos.x/48)+","+Math.floor(pos.z/48);
        if(!cells.has(key))cells.set(key,{box:new T.Box3(),offsets:[],visible:true});
        const cell=cells.get(key);
        cell.box.expandByPoint(pos);
        cell.offsets.push(i*16);
      }
      mesh.geometry.computeBoundingSphere();
      for(const cell of cells.values())cell.box.expandByScalar(mesh.geometry.boundingSphere.radius+.01);
      mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
      return ()=>{
        let dirty=false;
        for(const cell of cells.values()){
          const visible=frustum.intersectsBox(cell.box);
          if(visible!==cell.visible){dirty=true;cell.visible=visible;}
        }
        if(!dirty)return;
        const attr=mesh.instanceMatrix;
        let n=0;
        for(const cell of cells.values())if(cell.visible)for(const offset of cell.offsets){
          for(let j=0;j<16;j++)attr.array[n++]=source[offset+j];
        }
        mesh.count=n/16;
        if(n){
          attr.clearUpdateRanges();
          attr.addUpdateRange(0,n);
          attr.needsUpdate=true;
        }
      };
    }
    const batches=[gm,hm].filter(Boolean).map(cellsFor);
    const previous=K.scene.onBeforeRender;
    K.scene.onBeforeRender=function(renderer,scene,camera,...args){
      previous.call(this,renderer,scene,camera,...args);
      clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
      frustum.setFromProjectionMatrix(clip);
      for(const update of batches)update();
    };
  }
})();
