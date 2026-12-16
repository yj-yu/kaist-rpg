/* OSM 가로수 열과 생울타리. 차로나 건물 안에 나무가 생기지 않게 보행면을 함께 검사한다. */
(() => {
  "use strict";
  // Trees in each sector share a static instance buffer. A sector sphere
  // often intersects the camera even when every trunk is behind it.
  // Only shorten the suffix. Restore the full list for shadows and picking.
  function trimFoliage(T,near,far) {
    const count=near.count;
    if(!count)return;
    const clip=new T.Matrix4(),frustum=new T.Frustum(),box=new T.Box3();
    const local=new T.Box3();
    for(const mesh of far?[near,far]:[near]){
      const g=mesh.geometry;
      if(!g.boundingBox)g.computeBoundingBox();
      local.union(g.boundingBox);
    }
    // Include both LODs in one conservative bound. Never modify shared
    // instance matrices or colours when switching between cameras.
    const bounds=new Float32Array(count*6);
    for(let i=0;i<count;i++){
      near.getMatrixAt(i,clip);
      box.copy(local).applyMatrix4(clip).expandByScalar(.02);
      box.min.toArray(bounds,i*6);
      box.max.toArray(bounds,i*6+3);
    }
    function trim(renderer,scene,camera){
      clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(this.matrixWorld);
      frustum.setFromProjectionMatrix(clip);
      let n=count;
      while(n){
        const j=(n-1)*6;
        box.min.fromArray(bounds,j);
        box.max.fromArray(bounds,j+3);
        if(frustum.intersectsBox(box))break;
        n--;
      }
      this.count=n;
    }
    function restore(){this.count=count;}
    for(const mesh of far?[near,far]:[near]){
      mesh.onBeforeRender=trim;
      mesh.onAfterRender=restore;
    }
  }
  function leafMaterial(K) {
    const T = K.T,
      size = 256,
      canvas = document.createElement("canvas");
    canvas.width = canvas.height = size;
    const pen = canvas.getContext("2d");
    // Red retains the original lighting noise. Store fine leaf coverage
    // in green so a near crown needs neither another map nor a blend pass.
    pen.fillStyle = "#a80000";
    pen.fillRect(0, 0, size, size);
    let seed = 19;
    const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
    // 그늘진 가지와 잎 겹침부터 그린 뒤, 밝은 작은 잎을 겹쳐 2m짜리 반복 무늬를 만든다.
    for (const [count, radius] of [
      [470, 9],
      [2200, 2.2],
      [3700, 0.85]
    ]) {
      for (let i = 0; i < count; i++) {
        const x = random() * size,
          y = random() * size,
          r = radius * (0.42 + random()),
          angle = random() * Math.PI;
        const light = Math.round(139 + random() * 95);
        pen.fillStyle = "rgb(" + light + "," + (radius>3?58:255) + ",0)";
        // 텍스처의 양 끝에 걸친 잎은 반대쪽에도 그린다.
        const dx = x < r ? size : x > size - r ? -size : 0,
          dy = y < r ? size : y > size - r ? -size : 0;
        for (const u of dx ? [0, dx] : [0])
          for (const v of dy ? [0, dy] : [0]) {
            pen.beginPath();
            pen.ellipse(x + u, y + v, r, r * 0.48, angle, 0, Math.PI * 2);
            pen.fill();
          }
      }
    }
    const texture = new T.CanvasTexture(canvas);
    texture.wrapS = texture.wrapT = T.RepeatWrapping;
    const material = new T.MeshStandardMaterial({ vertexColors: true, roughness: 1 });
    const perforate=K.tier==="high" && !!K.D.districtStarts;
    material.onBeforeCompile = (shader) => {
      shader.uniforms.leafDetail = { value: texture };
      const mask=perforate?"varying float leafMask;\n":"";
      shader.vertexShader = mask+
        "varying vec3 foliagePosition;\n" +
        shader.vertexShader.replace(
          "#include <begin_vertex>",
          "#include <begin_vertex>\nfoliagePosition=(instanceMatrix*vec4(position,1.)).xyz;"+
          // Local colours are neutral on satellite crowns, green on
          // roadside foliage and red-dominant on the integrated stems.
          (perforate?"\nleafMask=step(color.r,color.g);":"")
        );
      shader.fragmentShader = mask+
        "varying vec3 foliagePosition; uniform sampler2D leafDetail;\n" +
        shader.fragmentShader.replace(
          "#include <color_fragment>",
          `#include <color_fragment>
        vec2 tile=(foliagePosition.xz+foliagePosition.y*vec2(.47,.71))*.55;
        vec2 detail=texture2D(leafDetail,tile).rg;
        float grain=detail.r;
        float patchiness=texture2D(leafDetail,tile*.27+vec2(.3,.6)).r;
        diffuseColor.rgb*=clamp(1.+(grain-.72)*1.72+(patchiness-.72)*.52,.48,1.46);
        vec2 locationXZ=foliagePosition.xz;
        if(locationXZ.x< -160. && locationXZ.x> -1520. && locationXZ.y>350. && locationXZ.y<1130.){
          ${perforate?`
          // Open small gaps between clumps without punching through
          // bark. Close them as the leaf texture minifies.
          float nearLeaf=leafMask*(1.-smoothstep(7.,24.,length(vViewPosition)));
          float cover=detail.g+.35*(patchiness-.68);
          if(nearLeaf>0. && cover<mix(-.1,.13,nearLeaf))discard;
          diffuseColor.rgb*=mix(1.,.82+.46*detail.g,nearLeaf);
          `:""}
          float sunlight=smoothstep(.45,.9,patchiness*.6+grain*.4);
          diffuseColor.rgb*=mix(vec3(.43,.62,.63),vec3(1.22,1.17,.92),sunlight);
        }`
        );
      // Thin leaves transmit warm sunlight through their shaded side.
      // Use the existing directional light in view space so the effect
      // follows the sun without another texture or per-tree light.
      shader.fragmentShader = shader.fragmentShader.replace(
        "#include <lights_fragment_begin>",
        `#include <lights_fragment_begin>
#if NUM_DIR_LIGHTS > 0
        float leafBacklight=pow(max(0.,-dot(geometryNormal,directionalLights[0].direction)),2.);
        reflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(.13,.19,.055)*leafBacklight;
#endif`
      );
    };
    material.customProgramCacheKey = () => perforate?
      "foliage-near-leaves-v2":"foliage-transmission-v1";
    return material;
  }
  // Irregular outer twigs for the mapped crowns by the two shopping streets.
  // One cutout texture and geometry are shared by all high-quality sectors.
  function districtTwigs(T) {
    const canvas=document.createElement("canvas");
    canvas.width=canvas.height=256;
    const pen=canvas.getContext("2d");
    let seed=173;
    const random=()=> (seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296;
    function stem(x,y,angle,length,level) {
      const u=x+Math.cos(angle)*length,v=y+Math.sin(angle)*length;
      pen.strokeStyle="#796841";
      pen.lineWidth=1+level*.7;
      pen.beginPath();pen.moveTo(x,y);pen.lineTo(u,v);pen.stroke();
      if (level) {
        for (const s of [-1,0,1]) stem(u,v,angle+s*.64+(random()-.5)*.45,length*(.58+.18*random()),level-1);
      } else {
        for(let i=0;i<10;i++) {
          const a=random()*Math.PI*2,d=Math.sqrt(random())*26;
          const light=49+random()*43;
          pen.fillStyle='hsl('+(65+random()*22)+',28%,'+light+'%)';
          pen.beginPath();
          pen.ellipse(u+d*Math.cos(a),v+d*Math.sin(a),2.5+random()*3.4,1.4+random()*1.5,a+random(),0,Math.PI*2);
          pen.fill();
        }
      }
    }
    for(const a of [-2.32,-1.63,-.92])stem(128,242,a,64,3);
    const map=new T.CanvasTexture(canvas);
    map.colorSpace=T.SRGBColorSpace;
    const material=new T.MeshStandardMaterial({map,roughness:.9,side:T.DoubleSide,vertexColors:true,alphaTest:.40});
    // The two sides of the same twig receive the same radial crown lighting.
    material.onBeforeCompile=shader=>{
      shader.fragmentShader=shader.fragmentShader.replace("#include <normal_fragment_begin>",
        "#include <normal_fragment_begin>\nnormal*=faceDirection;");
    };
    const positions=[],uv=[],colors=[],indices=[],normals=[];
    // Fan cards out over a sphere. Rotate each card around its own radial
    // axis so the same canopy has a broken silhouette from above and below.
    for(let i=0;i<144;i++) {
      const y=1-2*(i+.5)/144, radius=Math.sqrt(1-y*y), az=i*2.399963;
      const dir=new T.Vector3(radius*Math.cos(az),y,radius*Math.sin(az));
      const across=new T.Vector3(-Math.sin(az),0,Math.cos(az)).applyAxisAngle(dir,random()*Math.PI);
      const start=.48+random()*.16, end=1.02+random()*.23, width=.16+random()*.12;
      for(const [a,b] of [[0,0],[1,0],[1,1],[0,1]]) {
        const p=dir.clone().multiplyScalar(b?end:start).addScaledVector(across,width*(2*a-1));
        positions.push(p.x,p.y,p.z);uv.push(a,b);
        normals.push(dir.x,dir.y,dir.z);
        const light=(b?1.12:.53)*(1+.23*y);
        colors.push(light,light,light);
      }
      const q=i*4;
      indices.push(q,q+1,q+2,q,q+2,q+3);
    }
    const geometry=new T.BufferGeometry();
    geometry.setAttribute("position",new T.Float32BufferAttribute(positions,3));
    geometry.setAttribute("uv",new T.Float32BufferAttribute(uv,2));
    geometry.setAttribute("color",new T.Float32BufferAttribute(colors,3));
    geometry.setIndex(indices);
    geometry.setAttribute("normal",new T.Float32BufferAttribute(normals,3));
    return {geometry,material};
  }
  function crownGeometry(T, low, far = false) {
    const positions = [],
      normals = [],
      colors = [],
      v = new T.Vector3(),
      n = new T.Vector3();
    const lobes = far
      ? [
          [-0.23, 0.07, 0, 0.85, 0.93, 0.92],
          [0.26, -0.03, 0.05, 0.78, 0.83, 0.84]
        ]
      : [
          [0, 0.17, 0, 0.81, 0.85, 0.78],
          [-0.38, -0.12, 0.11, 0.64, 0.65, 0.72],
          [0.36, -0.16, 0.28, 0.65, 0.67, 0.69]
        ];
    if (!low) lobes.push([0.09, -0.17, -0.4, 0.65, 0.61, 0.64]);
    for (const [i, [cx, cy, cz, rx, ry, rz]] of lobes.entries()) {
      const geo =
        low && (i > 0 || far)
          ? new T.OctahedronGeometry(1, 0).rotateY(i * 0.81 + 0.32)
          : new T.IcosahedronGeometry(1, i === 0 && !low ? 1 : 0);
      const p = geo.attributes.position;
      for (let i = 0; i < p.count; i++) {
        v.fromBufferAttribute(p, i);
        const ripple = Math.sin(v.x * 12 + v.y * 7 + cx * 21) * Math.cos(v.z * 8 - v.y * 6 + cz * 13);
        v.multiplyScalar(1 + 0.085 * ripple);
        const y = v.y * ry + cy,
          shade = 0.8 + 0.18 * y + 0.115 * ripple;
        positions.push(v.x * rx + cx, y, v.z * rz + cz);
        colors.push(shade, shade, shade);
        n.set(v.x / rx, v.y / ry, v.z / rz).normalize();
        normals.push(n.x, n.y, n.z);
      }
      geo.dispose();
    }
    const geometry = new T.BufferGeometry();
    for (const [name, list] of [
      ["position", positions],
      ["normal", normals],
      ["color", colors]
    ])
      geometry.setAttribute(name, new T.Float32BufferAttribute(list, 3));
    return geometry;
  }
  function stemGeometry(T, low, far = false) {
    const positions = [],
      normals = [],
      up = new T.Vector3(0, 1, 0);
    // Reference trunk radius .18 m and clear stem 3 m; branch tips penetrate the lower crown.
    const stems = [
      [[0, 0, 0], [0.055, 4.65, -0.02], 0.075, 0.18],
      [[0.035, 1.98, -0.01], [-0.97, 4.56, 0.32], 0.043, 0.106],
      [[0.04, 2.24, 0], [0.91, 4.78, 0.56], 0.046, 0.098]
    ];
    if (!low) stems.push([[0.04, 2.55, -0.01], [0.25, 4.92, -0.97], 0.039, 0.091]);
    for (const [a, b, top, base] of far ? stems.slice(0, 1) : stems) {
      const start = new T.Vector3(...a),
        end = new T.Vector3(...b),
        axis = end.clone().sub(start);
      const geo = new T.CylinderGeometry(top, base, axis.length(), low ? 4 : 5, 1, true);
      geo.applyQuaternion(new T.Quaternion().setFromUnitVectors(up, axis.normalize()));
      start.lerp(end, 0.5);
      geo.translate(start.x, start.y, start.z);
      for (const i of geo.index.array) {
        const pos = geo.attributes.position,
          n = geo.attributes.normal;
        positions.push(pos.getX(i), pos.getY(i), pos.getZ(i));
        normals.push(n.getX(i), n.getY(i), n.getZ(i));
      }
      geo.dispose();
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
    geo.setAttribute("normal", new T.Float32BufferAttribute(normals, 3));
    return geo;
  }
  // 위성 수관의 꼭대기는 줄기 위치의 근사치다. 직접 확인한 관목과 가로수 열을 우선한다.
  window.KaistCampusCanopy = function (K) {
    const T = K.T,
      mapped = window.KaistRoadData,
      occupied = new Map(),
      blocks = new Map();
    const key = (x, z) => Math.floor(x / 16) + "," + Math.floor(z / 16);
    function reserve(x, z) {
      const k = key(x, z);
      if (!occupied.has(k)) occupied.set(k, []);
      occupied.get(k).push([x, z]);
    }
    for (const point of mapped.trees) reserve(...point);
    for (const row of [...mapped.treeRows, ...mapped.planting.filter((p) => p.kind !== "shrub").map((p) => p.p)]) {
      for (let i = 1; i < row.length; i++) {
        const a = row[i - 1],
          b = row[i],
          dx = b[0] - a[0],
          dz = b[1] - a[1],
          n = Math.ceil(Math.hypot(dx, dz) / 3);
        for (let j = 0; j <= n; j++) reserve(a[0] + (dx * j) / (n || 1), a[1] + (dz * j) / (n || 1));
      }
    }
    for (const p of mapped.planting.filter((p) => p.kind === "shrub")) for (const q of p.p) reserve(...q);
    function surveyed(x, z) {
      for (const dx of [-4, 0, 4])
        for (const dz of [-4, 0, 4]) {
          if (occupied.get(key(x + dx, z + dz))?.some((p) => Math.hypot(p[0] - x, p[1] - z) < 4)) return true;
        }
      return false;
    }
    // Satellite peaks are crown centres. Keep the inferred trunks clear of
    // mapped approaches, without moving individually surveyed rows or trees.
    const approaches=[];
    for(const {b,p} of K.buildings||[]){
      if(![0,1].includes(b.district) || !b.door || !p[b.front])continue;
      const [x,z]=p[b.front],end=p[(b.front+1)%p.length];
      const dx=end[0]-x,dz=end[1]-z,len=Math.hypot(dx,dz);
      if(len>.1)approaches.push([...b.door,dx/len,dz/len]);
    }
    function clearApproach(p) {
      const [x,z,h,w]=p;
      for(const [a,b,tx,tz] of approaches){
        const along=(x-a)*tx+(z-b)*tz,depth=(x-a)*tz-(z-b)*tx;
        if(depth<=0 || depth>5 || Math.abs(along)>=1.25)continue;
        // Stay within the detected crown and on the same side of the path.
        for(const offset of [2.5,2,1.5]){
          const shift=(along<0?-offset:offset)-along;
          if(Math.abs(shift)>w*.5)continue;
          const u=x+shift*tx,v=z+shift*tz;
          if(K.waterAt(u,v)===null && !surveyed(u,v) && !K.roadAt(u,v) && !K.buildingAt(u,v))
            return [u,v,h,w];
        }
      }
      return p;
    }
    for (const p of window.KaistCanopy) {
      const [x, z] = p;
      if (K.waterAt(x,z) !== null || surveyed(x, z) || K.roadAt(x, z) || K.buildingAt(x, z)) continue;
      const k = key(x, z);
      if (!blocks.has(k)) blocks.set(k, []);
      const inferred=clearApproach(p);
      if(K.coveredEntries?.some(inside=>inside(inferred[0],inferred[1])))continue;
      blocks.get(k).push(inferred);
    }
    const limit = K.tier === "low" ? 2 : K.tier === "mid" ? 4 : Infinity;
    const records = [];
    for (const inCell of blocks.values()) records.push(...inCell.sort((a, b) => b[2] - a[2]).slice(0, limit));
    const low = K.tier === "low",
      shade = K.renderer.shadowMap.enabled;
    const trunk = new T.InstancedMesh(
      stemGeometry(T, low),
      new T.MeshStandardMaterial({ color: "#655546", roughness: 1 }),
      records.length
    );
    const leaf = new T.InstancedMesh(crownGeometry(T, low), leafMaterial(K), records.length);
    // High keeps every surveyed tree but can simplify distant crowns.
    const distant = new Map([
      [trunk, stemGeometry(T, true, true)],
      [leaf, crownGeometry(T, true, true)]
    ]);
    const fullDetailDistance=low?110:K.tier==="high"?350:220;
    const points = [],
      sectors = new Map();
    for (const tree of records) {
      const key = Math.floor(tree[0] / 240) + "," + Math.floor(tree[1] / 240);
      if (!sectors.has(key)) sectors.set(key, []);
      sectors.get(key).push(tree);
    }
    const v = new T.Vector3(),
      matrix = new T.Matrix4(),
      q = new T.Quaternion(),
      up = new T.Vector3(0, 1, 0),
      scale = new T.Vector3();
    const hues = ["#607743", "#6e8050", "#718045", "#7a8652", "#647b4c", "#788450"].map((s) => new T.Color(s));
    trunk.name = "terrain-tree-trunks";
    leaf.name = "terrain-tree-crowns";
    // The public meshes retain all transforms and colours. Their sector children submit
    // contiguous views of the same buffers and each own a tight camera/shadow culling sphere.
    for (const tree of [trunk, leaf]) {
      tree.layers.disableAll();
      tree.castShadow = tree.receiveShadow = shade;
      K.scene.add(tree);
    }
    let twigs;
    for (const [key, sector] of sectors) {
      const offset = points.length;
      for (const [x, z, height, width] of sector) {
        const i = points.length,
          r = Math.abs(Math.sin(x * 18.31 + z * 71.73) * 613.39) % 1,
          y = K.hAt(x, z);
        const stem = height * (0.27 + 0.13 * r),
          radius = Math.min(width * 0.5, height * 0.76),
          thickness = Math.min(0.39, 0.054 + height * 0.016);
        q.setFromAxisAngle(up, r * 2 * Math.PI);
        trunk.setMatrixAt(
          i,
          matrix.compose(v.set(x, y - 0.035, z), q, scale.set(thickness / 0.18, stem / 3, thickness / 0.18))
        );
        leaf.setMatrixAt(
          i,
          matrix.compose(
            v.set(x, y + (height + stem) * 0.5, z),
            q,
            scale.set(radius, (height - stem) * 0.5, radius * (0.83 + 0.18 * r))
          )
        );
        leaf.setColorAt(i, hues[Math.floor(r * hues.length)]);
        points.push([x, z, height / 6.4, r]);
      }
      if (K.tier==="high" && K.D.districtStarts) {
        const nearby=[];
        sector.forEach(([x,z],i)=>{
          if(x>=-1520 && x<=-160 && z>=350 && z<=1130)nearby.push(i+offset);
        });
        if (nearby.length) {
          twigs ||= districtTwigs(T);
          const spray=new T.InstancedMesh(twigs.geometry,twigs.material,nearby.length);
          const tint=new T.Color();
          nearby.forEach((id,i)=>{
            leaf.getMatrixAt(id,matrix);spray.setMatrixAt(i,matrix);
            leaf.getColorAt(id,tint);spray.setColorAt(i,tint.multiplyScalar(1.6));
          });
          spray.name="district-twigs-"+key;
          spray.receiveShadow=shade;
          spray.computeBoundingSphere();
          trimFoliage(T,spray);
          const lod=new T.LOD();
          lod.position.copy(spray.boundingSphere.center);
          spray.position.copy(lod.position).negate();
          lod.addLevel(spray,0);
          lod.addLevel(new T.Group(),spray.boundingSphere.radius+95,.1);
          K.scene.add(lod);
        }
      }
      for (const tree of [trunk, leaf]) {
        const mesh = new T.InstancedMesh(tree.geometry, tree.material, 0);
        const view = (attribute) =>
          new T.InstancedBufferAttribute(
            attribute.array.subarray(offset * attribute.itemSize, points.length * attribute.itemSize),
            attribute.itemSize
          );
        mesh.count = sector.length;
        mesh.instanceMatrix = view(tree.instanceMatrix);
        if (tree.instanceColor) mesh.instanceColor = view(tree.instanceColor);
        mesh.name = tree.name + "-" + key;
        mesh.castShadow = mesh.receiveShadow = shade;
        mesh.computeBoundingSphere();
        // At long range a branching stem is subpixel. Both levels retain the same trees,
        // instance colours and transforms; switch using the distance to the near side of the sector.
        const lod = new T.LOD(),
          far = new T.InstancedMesh(distant.get(tree), tree.material, 0);
        far.count = mesh.count;
        far.instanceMatrix = mesh.instanceMatrix;
        far.instanceColor = mesh.instanceColor;
        far.name = mesh.name + "-distant";
        far.castShadow = far.receiveShadow = shade;
        far.computeBoundingSphere();
        lod.position.copy(mesh.boundingSphere.center);
        mesh.position.copy(lod.position).negate();
        far.position.copy(mesh.position);
        trimFoliage(T,mesh,far);
        lod.addLevel(mesh, 0);
        lod.addLevel(far, mesh.boundingSphere.radius + fullDetailDistance, 0.12);
        tree.add(lod);
      }
    }
    K.trees = { trunk, leaf, points };
  };

  // All ten natural grassland parcels in this extract follow Gapcheon. In the
  // aerial view the bars have long, low thickets interspersed with open reeds.
  function riverPlants(K, inside, free) {
    const T = K.T, low = K.tier === "low", step = low ? 10 : 7.4;
    const tufts = [], shrubs = [];
    let seed = 346911;
    const random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
    const [west, north, east, south] = K.bounds;
    for (const area of K.D.a.filter(a => a.t === "grassland")) {
      const xs = area.p.map(p => p[0]), zs = area.p.map(p => p[1]);
      const x0 = Math.max(west, Math.min(...xs)), x1 = Math.min(east, Math.max(...xs));
      const z0 = Math.max(north, Math.min(...zs)), z1 = Math.min(south, Math.max(...zs));
      for (let z = z0; z < z1; z += step) for (let x = x0; x < x1; x += step) {
        const px = x + random() * step, pz = z + random() * step;
        if (px > x1 || pz > z1 || !inside(px, pz, area.p) || !free(px, pz)) continue;
        const across = px * .54 + pz, along = px - pz * .54;
        const cover = Math.sin(across * .116 + Math.sin(along * .047)) * .46 +
          Math.cos(along * .035 + across * .058) * .34 + Math.sin(px * .047 - pz * .018) * .20;
        // Broken stands leave the narrow side channels and the park paths open.
        if (cover < -.5) continue;
        const woody = cover > .11 && random() < .73;
        const radius = woody ? 1.3 + random() * 2.3 : .72 + random() * 1.15;
        const height = woody ? .95 + random() * 2.85 : .73 + random() * .96;
        if (![[radius,0],[-radius,0],[0,radius],[0,-radius]].every(([dx,dz]) => free(px+dx,pz+dz))) continue;
        (woody ? shrubs : tufts).push([px, pz, radius, height, random(), random()]);
      }
    }

    // Thin two-segment grass blades retain a sloping silhouette at river level.
    const positions = [], colors = [];
    for (let i = 0; i < (low ? 8 : 15); i++) {
      const angle = random() * Math.PI * 2, reach = .38 + random() * .60;
      const dx = Math.cos(angle), dz = Math.sin(angle), width = .034 + .030 * random();
      const x = dx * reach * .55, z = dz * reach * .55, h = .56 + random() * .44;
      positions.push(x - dz * width, 0, z + dx * width, x + dz * width, 0, z - dx * width,
        x + dx * .17 + dz * width, h * .65, z + dz * .17 - dx * width,
        x - dz * width, 0, z + dx * width, x + dx * .17 + dz * width, h * .65, z + dz * .17 - dx * width,
        x + dx * .17 - dz * width, h * .65, z + dz * .17 + dx * width,
        x + dx * .17 - dz * width, h * .65, z + dz * .17 + dx * width,
        x + dx * .17 + dz * width, h * .65, z + dz * .17 - dx * width, dx * reach, h, dz * reach);
      for (const tone of [.54,.57,.88,.54,.88,.85,.85,.88,1.0]) colors.push(tone,tone,tone * .92);
    }
    const reeds = new T.BufferGeometry();
    reeds.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
    reeds.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
    const grassMaterial = low
      ? new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
      : new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:1,metalness:0});
    const matrix = new T.Object3D(), color = new T.Color();
    function submit(list, geometry, material, wooded) {
      // Sector spheres keep the off-campus floodplain out of ordinary campus views.
      const groups = new Map();
      for (const p of list) {
        const sector = Math.floor(p[0] / 340);
        if (!groups.has(sector)) groups.set(sector, []);
        groups.get(sector).push(p);
      }
      for (const group of groups.values()) {
        const mesh = new T.InstancedMesh(geometry, material, group.length);
        group.forEach(([x,z,radius,height,turn,tone], i) => {
          matrix.position.set(x, K.hAt(x,z) + (wooded ? height * .47 : -.035), z);
          matrix.rotation.y = turn * Math.PI;
          matrix.scale.set(radius, wooded ? height * .61 : height, radius * (.69 + .26 * turn));
          matrix.updateMatrix();
          mesh.setMatrixAt(i, matrix.matrix);
          color.set(wooded ? (tone > .54 ? "#455f35" : "#354e33") :
            (tone > .72 ? "#9c9c67" : "#78874d"));
          mesh.setColorAt(i, color.multiplyScalar(.90 + .19 * tone));
        });
        mesh.name = wooded ? "gapcheon-scrub" : "gapcheon-reed-grass";
        mesh.receiveShadow = wooded && K.renderer.shadowMap.enabled;
        mesh.computeBoundingSphere();
        K.scene.add(mesh);
      }
    }
    submit(shrubs, crownGeometry(T, true, true), K.trees.leaf.material, true);
    submit(tufts, reeds, grassMaterial, false);
  }

  // OSM barrier=hedge line geometry; widths/heights are visual estimates, not surveyed.
  // © OpenStreetMap contributors (ODbL): https://www.openstreetmap.org/copyright
  // Reuse the mapped centreline, not the separate photo-derived planting rows.
  function hedgeSections(points, free) {
    const result = [], width = .76, height = .91;
    for (let i = 1; i < points.length; i++) {
      const [ax, az] = points[i-1], [bx, bz] = points[i];
      const dx = bx-ax, dz = bz-az, length = Math.hypot(dx,dz);
      if (length < .05) continue;
      const ux = dx/length, uz = dz/length, nx = -uz, nz = ux;
      const count = Math.ceil(length / 1.35), span = length/count;
      for (let j=0; j<count; j++) {
        const t = (j+.5)*span, x=ax+ux*t, z=az+uz*t;
        // Probe the footprint as well as its centre; never place foliage across a road.
        const clear = [-.5,0,.5].every(a => [-.5,0,.5].every(b =>
          free(x+ux*a*span+nx*b*width, z+uz*a*span+nz*b*width)));
        if (clear) result.push({x,z,length:span,width,height,angle:-Math.atan2(dz,dx)});
      }
    }
    return result;
  }
  function linearHedges(K, data, free) {
    const T=K.T, sections=data.hedges.filter(h=>!h.area).flatMap(h=>hedgeSections(h.p,free));
    if (!sections.length) return;
    // A softly rounded, flat-topped volume replaces individual ball-shaped shrubs.
    // No additional textures: reuse the existing procedural leaf material.
    const geo=new T.BoxGeometry(1,1,1,4,4,4), p=geo.attributes.position;
    const colours=[], v=new T.Vector3(), core=new T.Vector3(), delta=new T.Vector3();
    for(let i=0;i<p.count;i++){
      v.fromBufferAttribute(p,i);
      core.set(Math.max(-.37,Math.min(.37,v.x)),Math.max(-.37,Math.min(.37,v.y)),Math.max(-.37,Math.min(.37,v.z)));
      delta.copy(v).sub(core).normalize().multiplyScalar(.13);
      v.copy(core).add(delta);
      const ripple=.012*Math.sin(v.x*37+v.z*23)*Math.cos(v.y*41);
      v.addScaledVector(delta,ripple/.13);
      p.setXYZ(i,v.x,v.y,v.z);
      const tone=.76+.16*(v.y+.5)+ripple*4;
      colours.push(tone*.72,tone*.88,tone*.53);
    }
    geo.setAttribute("color",new T.Float32BufferAttribute(colours,3));
    geo.computeVertexNormals(); geo.computeBoundingSphere();
    const mesh=new T.InstancedMesh(geo,K.trees.leaf.material,sections.length);
    const pose=new T.Object3D(), tint=new T.Color();
    sections.forEach((h,i)=>{
      pose.position.set(h.x,K.hAt(h.x,h.z)+h.height*.5-.035,h.z);
      pose.rotation.y=h.angle;
      pose.scale.set(h.length,h.height,h.width);
      pose.updateMatrix(); mesh.setMatrixAt(i,pose.matrix);
      mesh.setColorAt(i,tint.setScalar(.94+.06*Math.sin(h.x*2.7+h.z*1.3)));
    });
    mesh.name="osm-linear-hedges";
    mesh.castShadow=mesh.receiveShadow=K.renderer.shadowMap.enabled;
    mesh.computeBoundingSphere(); K.scene.add(mesh);
  }

  window.KRPG.onBuilt((K) => {
    const T = K.T,
      data = window.KaistRoadData,
      trees = [],
      shrubs = [];
    const up = new T.Vector3(0, 1, 0),
      m = new T.Matrix4(),
      spin = new T.Quaternion(),
      v = new T.Vector3(),
      scale = new T.Vector3();
    function walkLine(points, spacing, place) {
      if (points.length === 1) {
        place(...points[0], 0, 0);
        return;
      }
      let next = spacing * 0.5;
      for (let i = 1; i < points.length; i++) {
        const a = points[i - 1],
          b = points[i],
          dx = b[0] - a[0],
          dz = b[1] - a[1],
          len = Math.hypot(dx, dz);
        if (len < 0.01) continue;
        for (; next < len; next += spacing)
          place(a[0] + (next * dx) / len, a[1] + (next * dz) / len, -dz / len, dx / len);
        next -= len;
      }
    }
    const free = (x, z) => K.waterAt(x,z) === null && !K.buildingAt(x, z) && !K.roadAt(x, z);
    function place(kind, height, x, z, nx, nz, widthScale = 1) {
      // 도로 중심선 폭의 오차가 있을 때만 식재 띠 안에서 1m 안팎으로 옮긴다.
      for (const d of [0, 0.7, -0.7, 1.4, -1.4]) {
        const tx = x + d * nx,
          tz = z + d * nz;
        if (!free(tx, tz)) continue;
        (kind === "tree_row" ? trees : shrubs).push([tx, tz, height, widthScale]);
        return;
      }
    }
    const clippedRows = data.planting.filter((p) => p.kind === "clipped").map((p) => p.p);
    function isClippedRow(x, z) {
      return clippedRows.some((row) =>
        row.some((b, i) => {
          if (!i) return false;
          const a = row[i - 1],
            dx = b[0] - a[0],
            dz = b[1] - a[1];
          const u = Math.min(1, Math.max(0, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1)));
          return Math.hypot(x - a[0] - u * dx, z - a[1] - u * dz) < 1.8;
        })
      );
    }
    for (const row of data.treeRows)
      walkLine(row, 8.2, (x, z, nx, nz) => {
        if (!isClippedRow(x, z)) place("tree_row", 6.5, x, z, nx, nz);
      });
    for (const [x, z] of data.trees) place("tree_row", 7.2, x, z, 0, 0);
    for (const p of data.planting) {
      if (p.kind === "shrub") {
        for (const [x, z] of p.p) place("shrub", p.height, x, z, 0, 0);
      } else walkLine(p.p, p.spacing, (x, z, nx, nz) => place(p.kind, p.height, x, z, nx, nz, p.widthScale));
    }
    function inside(x, z, p) {
      let yes = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j],
          b = p[i];
        if (a[1] > z !== b[1] > z && x < ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1]) + a[0]) yes = !yes;
      }
      return yes;
    }
    for (const hedge of data.hedges) {
      if (!hedge.area) continue; // rendered by linearHedges, not round shrub instances
      walkLine(hedge.p, 0.92, (x, z) => {
        if (free(x, z)) shrubs.push([x, z, 0.91]);
      });
      if (!hedge.area) continue;
      const xs = hedge.p.map((p) => p[0]),
        zs = hedge.p.map((p) => p[1]);
      for (let z = Math.min(...zs) + 0.65; z < Math.max(...zs); z += 1.05)
        for (let x = Math.min(...xs) + 0.65; x < Math.max(...xs); x += 1.03)
          if (inside(x, z, hedge.p) && free(x, z)) shrubs.push([x, z, 0.92]);
    }
    function foliage(tree, distant = false) {
      const positions = [],
        normals = [],
        colors = [];
      // 같은 점에는 같은 변위를 써서 수관의 각 면 사이에 틈이 생기지 않게 한다.
      function add(geo, tr, tint, leaves) {
        const matrix = new T.Matrix3().getNormalMatrix(tr),
          color = new T.Color(tint);
        const pos = geo.attributes.position,
          normal = geo.attributes.normal,
          attribute = geo.index,
          count = attribute?.count || pos.count;
        for (let j = 0; j < count; j++) {
          const i = attribute ? attribute.getX(j) : j;
          v.fromBufferAttribute(pos, i);
          const rough = Math.sin(v.x * 12 + v.y * 4) * Math.cos(v.z * 9 - v.y * 8);
          if (leaves) v.multiplyScalar(1 + 0.091 * rough);
          v.applyMatrix4(tr);
          positions.push(v.x, v.y, v.z);
          const tintFactor = leaves
            ? 0.82 + 0.18 * Math.max(-0.6, Math.min(1, (v.y - (tree ? 3 : 0.38)) * 0.65)) + 0.13 * rough
            : 1;
          colors.push(color.r * tintFactor, color.g * tintFactor, color.b * tintFactor);
          v.fromBufferAttribute(normal, i).applyMatrix3(matrix).normalize();
          normals.push(v.x, v.y, v.z);
        }
        geo.dispose();
      }
      function lobe(x, y, z, rx, ry, rz, col) {
        m.compose(new T.Vector3(x, y, z), new T.Quaternion(), new T.Vector3(rx, ry, rz));
        add(new T.IcosahedronGeometry(1, distant ? 0 : 1), m, col, true);
      }
      if (tree) {
        const branches = [
          [[0, 0, 0], [0.04, 2.9, -0.02], 0.13, 0.19],
          [[0.03, 2.0, 0], [0.91, 3.92, 0.36], 0.045, 0.099],
          [[0.02, 2.4, 0], [-0.91, 4.2, 0.34], 0.044, 0.092],
          [[0.03, 2.6, -0.02], [0.14, 4.4, -0.97], 0.04, 0.084]
        ];
        for (const [lo, hi, tip, foot] of distant ? branches.slice(0,1) : branches) {
          const a = new T.Vector3(...lo),
            b = new T.Vector3(...hi),
            dir = b.clone().sub(a);
          m.compose(
            a.lerp(b, 0.5),
            new T.Quaternion().setFromUnitVectors(up, dir.clone().normalize()),
            new T.Vector3(1, 1, 1)
          );
          // Branch ends are buried in the trunk and crown. Preserve the
          // visible upper trunk cap in the simplified distant mesh.
          add(new T.CylinderGeometry(tip, foot, dir.length(), 7, 1, lo[1]>0), m, "#706455", false);
        }
        lobe(0.04, 4.92, 0, 1.72, 1.88, 1.55, "#637743");
        lobe(-0.9, 4.05, 0.23, 1.48, 1.51, 1.55, "#647943");
        lobe(0.96, 4.01, 0.47, 1.53, 1.7, 1.41, "#75874a");
        if(!distant)lobe(0.09, 4.1, -0.94, 1.55, 1.65, 1.44, "#627647");
      } else {
        lobe(0, 0.44, 0, 1.05, 0.57, 0.88, "#637743");
        lobe(-0.47, 0.35, 0.02, 0.67, 0.4, 0.71, "#566e40");
      }
      const geo = new T.BufferGeometry();
      for (const [name, list] of [
        ["position", positions],
        ["normal", normals],
        ["color", colors]
      ])
        geo.setAttribute(name, new T.Float32BufferAttribute(list, 3));
      return geo;
    }
    const material = K.trees.leaf.material;
    function batch(points, tree) {
      if (!points.length) return;
      const nearGeometry=foliage(tree), farGeometry=foliage(tree,true), tint=new T.Color();
      const sectors=new Map();
      for(const p of points){
        const key=Math.floor(p[0]/180)+","+Math.floor(p[1]/180);
        if(!sectors.has(key))sectors.set(key,[]);
        sectors.get(key).push(p);
      }
      for(const [key,group] of sectors){
        const mesh=new T.InstancedMesh(nearGeometry,material,group.length);
        group.forEach(([x, z, height, widthScale = 1], i) => {
          const rand = Math.abs(Math.sin(x * 37.1 + z * 8.2) * 2131.9) % 1,
            k = (height / (tree ? 6.8 : 1.0)) * (0.91 + 0.16 * rand);
          spin.setFromAxisAngle(up, rand * Math.PI * 2);
          // Trimmed street crowns share the same instance transform at both LODs.
          scale.set(k * widthScale, k * (0.96 + 0.1 * rand), k * widthScale);
          mesh.setMatrixAt(i, m.compose(v.set(x, K.hAt(x, z) - 0.045, z), spin, scale));
          mesh.setColorAt(i, tint.setRGB(0.9 + rand * 0.12, 0.93 + rand * 0.07, 1 - rand * 0.14));
        });
        mesh.computeBoundingSphere();
        const lod=new T.LOD(),far=new T.InstancedMesh(farGeometry,material,0);
        far.count=mesh.count;far.instanceMatrix=mesh.instanceMatrix;far.instanceColor=mesh.instanceColor;
        far.boundingSphere=mesh.boundingSphere.clone();
        lod.name=(tree?"roadside-trees-":"roadside-shrubs-")+key;
        lod.position.copy(mesh.boundingSphere.center);
        mesh.position.copy(lod.position).negate();far.position.copy(mesh.position);
        mesh.castShadow=mesh.receiveShadow=far.castShadow=far.receiveShadow=K.renderer.shadowMap.enabled;
        trimFoliage(T,mesh,far);
        lod.addLevel(mesh,0);lod.addLevel(far,mesh.boundingSphere.radius+(K.tier==="high"?165:85),.1);
        K.scene.add(lod);
      }
    }
    batch(trees, true);
    batch(shrubs, false);
    linearHedges(K, data, free);
    riverPlants(K, inside, free);
  });
})();
