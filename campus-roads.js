/* Mapped road surfaces in metres. Terrain, road paint and walking heights share the same triangles. */
(function () {
  "use strict";
  const width = {
    motorway: 14,
    trunk: 12,
    primary: 11,
    secondary: 9,
    tertiary: 7,
    unclassified: 6.4,
    residential: 5.7,
    living_street: 4.8,
    service: 4.2,
    footway: 2.1,
    pedestrian: 4,
    path: 1.4,
    cycleway: 2.8,
    track: 3,
    steps: 1.8
  };
  const motor = new Set([
    "motorway",
    "trunk",
    "primary",
    "secondary",
    "tertiary",
    "unclassified",
    "residential",
    "living_street",
    "service"
  ]);
  const kind = {
    asphalt: 0,
    block: 1,
    granite: 2,
    concrete: 3,
    cycle: 4,
    dirt: 5,
    wood: 6,
    curb: 7,
    white: 8,
    yellow: 9,
    tactile: 10,
    green: 11,
    step: 12,
    steel: 13,
    stone: 14,
    clay: 15,
    mosaic: 16,
    redAsphalt: 17,
    hedge: 18,
    flowers: 19,
    speedPaint: 20,
    approachAsphalt: 21,
    forecourtAsphalt: 22,
    cream: 23,
    drain: 24,
    joint: 25,
    travelled: 26,
    rodeoPaving: 27,
    grassPaver: 28,
    promenade: 29, setts: 30, rose: 31, pale: 32, redWalk: 33, blueWalk: 34,
    localRoad: 35, schoolRoad: 36, plaza: 37, stencil: 38, rings: 39
  };
  const palette = [
    "#64666b",
    "#aaa4a1",
    "#aaa6a0",
    "#b7b4aa",
    "#955e55",
    "#a39170",
    "#857561",
    "#b5b3a8",
    "#ebe8db",
    "#e2ab40",
    "#d8ae51",
    "#85906a",
    "#a5a39a",
    "#737e7c",
    "#aaa8a1",
    "#a37873",
    "#aaa6ac",
    "#865f61",
    "#647847",
    "#627144",
    "#dbbd58",
    "#907f73",
    "#705f64",
    "#deca96",
    "#615f60",
    "#484349",
    "#64666b",
    "#a3a2a0",
    "#a3a19a",
    "#787783", "#99959a", "#af8578", "#aaa3a1", "#9f6661", "#958e95",
    "#78777c", "#b27370", "#b49c95", "#ffffff", "#aaa3a1"
  ];
  function surveyedLidRings(at, top, drape, material) {
    const segments = 16,
      rings = [[0.345, 0.298], [0.225, 0.205]];
    let emitted = 0;
    for (const [outer, inner] of rings) {
      for (let i = 0; i < segments; i++) {
        const a = i * Math.PI * 2 / segments,
          b = (i + 1) * Math.PI * 2 / segments,
          point = (radius, angle) => at(radius * Math.cos(angle), radius * Math.sin(angle));
        drape([point(outer, a), point(outer, b), point(inner, b), point(inner, a)], top, material);
        emitted++;
      }
    }
    return emitted;
  }
  function surveyedGrate(at, top, drape, material) {
    const panel = (u0, v0, u1, v1, height, finish) => {
      drape([at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1)], height, finish);
    };
    const recess = q => top(q) - .006,
      casting = q => top(q) + .004;
    let emitted = 0;
    panel(-.18, -.29, .18, .29, recess, material.recess); emitted++;
    for (const u of [-.18, 0, .18]) {
      panel(u - .013, -.29, u + .013, .29, casting, material.steel); emitted++;
    }
    for (const v of [-.29, .29]) {
      panel(-.193, v - .013, .193, v + .013, casting, material.steel); emitted++;
    }
    for (const v of [-.2175, -.145, -.0725, 0, .0725, .145, .2175]) {
      panel(-.167, v - .008, .167, v + .008, casting, material.steel); emitted++;
    }
    return emitted;
  }
  function surveyedStoneStop(at, top, drape, wall, material) {
    const outer = [at(-.215, -.67), at(.215, -.67), at(.215, .67), at(-.215, .67)],
      inner = [at(-.185, -.62), at(.185, -.62), at(.185, .62), at(-.185, .62)],
      base = q => top(q), shoulder = q => top(q) + .06, cap = q => top(q) + .34;
    drape(inner, cap, material);
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4, a = outer[i], b = outer[j], c = inner[j], d = inner[i],
        step = [d[0] - a[0], d[1] - a[1]], den = step[0] * step[0] + step[1] * step[1],
        slope = q => top(q) + .06 + .28 * Math.max(0, Math.min(1,
          ((q[0] - a[0]) * step[0] + (q[1] - a[1]) * step[1]) / den));
      wall(a, b, base, shoulder, material);
      drape([a, b, c, d], slope, material);
    }
    return 9;
  }
  function surveyedBayCaps(at, paint, material, top) {
    // Surveyed dividers terminate in short T-caps; the 0.36 m cap length is estimated.
    for (const u of [-1.04, 1.5]) paint(at(u, -.18), at(u, .18), .095, material, top);
    return 2;
  }
  function surveyedBoundaryJoints(outlines, paint, material, top) {
    const key = p => `${p[0].toFixed(3)},${p[1].toFixed(3)}`, edges = new Map();
    for (const outline of outlines) for (let i = 0; i < outline.length; i++) {
      const a = outline[i], b = outline[(i + 1) % outline.length],
        id = [key(a), key(b)].sort().join("|");
      if (edges.has(id)) edges.get(id).count++;
      else edges.set(id, { a, b, count: 1 });
    }
    let emitted = 0;
    for (const { a, b, count } of edges.values()) if (count === 1) {
      paint(a, b, .035, material, top); emitted++;
    }
    return emitted;
  }
  const dot = (p, q) => p[0] * q[0] + p[1] * q[1];
  const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const length = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
  const cross = (a, b, p) => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]);
  const bounds = (p) => [
    Math.min(...p.map((q) => q[0])),
    Math.min(...p.map((q) => q[1])),
    Math.max(...p.map((q) => q[0])),
    Math.max(...p.map((q) => q[1]))
  ];
  const overlaps = (a, b) => a[2] >= b[0] && b[2] >= a[0] && a[3] >= b[1] && b[3] >= a[1];
  function spatial(cell) {
    const cells = new Map();
    function visit(box, fn) {
      for (let z = Math.floor(box[1] / cell); z <= Math.floor(box[3] / cell); z++)
        for (let x = Math.floor(box[0] / cell); x <= Math.floor(box[2] / cell); x++) fn(x + "," + z);
    }
    return {
      add(obj) {
        visit(obj.box, (k) => {
          if (!cells.has(k)) cells.set(k, []);
          cells.get(k).push(obj);
        });
      },
      near(box) {
        const found = new Set();
        visit(box, (k) => {
          for (const q of cells.get(k) || []) if (overlaps(box, q.box)) found.add(q);
        });
        return found;
      }
    };
  }
  const clip = window.KaistSurfaceMesh.clip;
  function ccw(p) {
    let area = 0;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) area += p[j][0] * p[i][1] - p[i][0] * p[j][1];
    return area < 0 ? p.reverse() : p;
  }
  function contains(p, x, z) {
    return p.every((b, i) => cross(p[(i + p.length - 1) % p.length], b, [x, z]) >= -1e-6);
  }
  // Return the convex pieces of p outside q. Both are in the x/z plane.
  function subtract(p, q) {
    let inside = p;
    const pieces = [];
    for (let i = 0; i < q.length; i++) {
      const a = q[i],
        b = q[(i + 1) % q.length],
        distance = (v) => cross(a, b, v);
      if (inside.every((v) => distance(v) <= 0.00001)) return [p];
      if (inside.some((v) => distance(v) < 0)) pieces.push(clip(inside, (v) => -distance(v)));
      inside = clip(inside, distance);
    }
    return pieces.filter((v) => v.length >= 3);
  }
  function intervals(a, b, polys, inset = 0) {
    let runs = [[0, 1]];
    for (const p of polys) {
      let low = 0,
        high = 1;
      for (let i = 0; i < p.length; i++) {
        const q = p[i],
          r = p[(i + 1) % p.length],
          margin = inset * length(q, r),
          u = cross(q, r, a) - margin,
          v = cross(q, r, b) - margin;
        if (u < 0 && v < 0) {
          high = -1;
          break;
        }
        if (u < 0) low = Math.max(low, u / (u - v));
        else if (v < 0) high = Math.min(high, u / (u - v));
      }
      if (low >= high - 0.0001) continue;
      const next = [];
      for (const [start, end] of runs) {
        if (end <= low || start >= high) next.push([start, end]);
        else {
          if (start < low) next.push([start, low]);
          if (end > high) next.push([high, end]);
        }
      }
      runs = next;
      if (!runs.length) break;
    }
    return runs;
  }

  function pavementMaterial(T, renderer, tier) {
    // Seamless aggregate, with mipmaps for long, shallow views of the road.
    const size = 256,
      bytes = new Uint8Array(size * size * 4);
    let state = 0x31415926;
    const random = () => {
      state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
      return state / 4294967296;
    };
    for (let i = 0; i < bytes.length; i += 4) {
      const v = random(),
        g = 81 + 90 * (random() + random()) * 0.5 + (v > 0.94 ? 45 : v < 0.08 ? -32 : 0);
      bytes[i] = g;
      bytes[i + 1] = random() * 255;
      bytes[i + 2] = random() * 255;
      bytes[i + 3] = 255;
    }
    // A few repaired hairline cracks per tile, fading to the original aggregate at their ends.
    for (let n = 0; n < 7; n++) {
      let x = 25 + random() * 204,
        y = 25 + random() * 204,
        angle = random() * Math.PI * 2;
      for (let i = 0; i < 29; i++) {
        angle += (random() - 0.5) * 0.83;
        for (let j = 0; j < 3; j++) {
          x += Math.cos(angle) * 0.37;
          y += Math.sin(angle) * 0.37;
          const px = Math.floor(x),
            py = Math.floor(y);
          if (px > 1 && px < size - 2 && py > 1 && py < size - 2)
            bytes[(py * size + px) * 4 + 3] = 255 - Math.min(i, 29 - i, 6) * 21;
        }
      }
    }
    const grain = new T.DataTexture(bytes, size, size);
    grain.wrapS = grain.wrapT = T.RepeatWrapping;
    grain.minFilter = T.LinearMipmapLinearFilter;
    grain.magFilter = T.LinearFilter;
    grain.generateMipmaps = true;
    grain.anisotropy = Math.min(tier === "low" ? 1 : 8, renderer.capabilities.getMaxAnisotropy());
    grain.needsUpdate = true;
    const RoadMaterial = tier === "low" ? T.MeshLambertMaterial : T.MeshStandardMaterial;
    const mat = new RoadMaterial({
      vertexColors: true,
      side: T.DoubleSide,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -2
    });
    if (mat.isMeshStandardMaterial) mat.roughness = 0.96;
    mat.customProgramCacheKey = () => mat.isMeshStandardMaterial ? "campus-pavement-pbr-v6" : "campus-pavement-flat-v5";
    // Grayscale aggregate keeps the measured texture while retaining each road's mapped colour.
    const asphalt = { value: grain };
    mat.userData.asphalt = asphalt;
    mat.userData.asphaltReady = new T.TextureLoader().loadAsync("content/ground/asphalt.jpg").then((texture) => {
      texture.wrapS = texture.wrapT = T.RepeatWrapping;
      texture.anisotropy = grain.anisotropy;
      asphalt.value = texture;
    });
    const stencils = { value: grain };
    mat.userData.stencilsReady = new T.TextureLoader().loadAsync("content/districts/road-stencils.png").then(texture => {
      texture.anisotropy = grain.anisotropy;
      stencils.value = texture;
    });
    mat.onBeforeCompile = (s) => {
      s.uniforms.roadStencils = stencils;
      if(mat.isMeshStandardMaterial){
        // Keep paint, paving, granite, steel and asphalt in the same
        // batch. The surface code is constant across each triangle.
        s.fragmentShader=s.fragmentShader.replace("#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
          bool surveyedLid=abs(surface-38.)<.5 && alongRoad.x>.25 && alongRoad.x<.5 && alongRoad.y<.5;
          bool asphaltFamily=surface<.5 || abs(surface-4.)<.5 || abs(surface-17.)<.5 ||
            (surface>20.5 && surface<22.5) || abs(surface-26.)<.5 ||
            abs(surface-35.)<.5 || abs(surface-36.)<.5;
          bool pavingFamily=abs(surface-1.)<.5 || abs(surface-15.)<.5 || abs(surface-16.)<.5 ||
            abs(surface-27.)<.5 || (surface>28.5 && surface<34.5) ||
            abs(surface-37.)<.5 || abs(surface-39.)<.5;
          if(abs(surface-13.)<.5 || abs(surface-24.)<.5 || surveyedLid)
            roughnessFactor=clamp(.43+grit*.08+mottling*.06+finishWear,.32,.57);
          else if((surface>7.5 && surface<9.5) || abs(surface-20.)<.5 || abs(surface-38.)<.5)
            roughnessFactor=clamp(.57+grit*.09+mottling*.06+finishWear,.46,.71);
          else if(abs(surface-2.)<.5 || abs(surface-7.)<.5 || abs(surface-14.)<.5)
            roughnessFactor=clamp(.72+grit*.08+mottling*.05+finishWear,.62,.90);
          else if(pavingFamily)
            roughnessFactor=clamp(.82+grit*.08+mottling*.07+finishWear,.65,.96);
          else if(asphaltFamily)
            roughnessFactor=clamp(.88+grit*.10+mottling*.07+finishWear,.61,.98);
          else if(abs(surface-10.)<.5)
            roughnessFactor=clamp(.76+grit*.07,.67,.86);
          else if(abs(surface-3.)<.5 || abs(surface-6.)<.5 || abs(surface-12.)<.5)
            roughnessFactor=clamp(.84+grit*.07+mottling*.04,.72,.94);`);
        s.fragmentShader=s.fragmentShader.replace("#include <metalnessmap_fragment>",`#include <metalnessmap_fragment>
          if(abs(surface-13.)<.5 || abs(surface-24.)<.5 || surveyedLid)
            metalnessFactor=.62;`);
        // Height and view position are both in metres. Reuse the filtered
        // joints and grain above, without another map or a second draw.
        s.fragmentShader=s.fragmentShader.replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
          #ifdef DISTRICT_ROAD
          bool reliefSurface=surface>28.5;
          #else
          bool reliefSurface=abs(surface-7.)<.5 || abs(surface-10.)<.5 ||
            abs(surface-1.)<.5 || abs(surface-2.)<.5 || abs(surface-14.)<.5 ||
            abs(surface-15.)<.5 || abs(surface-16.)<.5 || abs(surface-27.)<.5;
          #endif
          if(reliefSurface){
            vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);
            vec3 ru=cross(dy,normal),rv=cross(normal,dx);
            float det=dot(dx,ru);
            vec3 slope=sign(det)*(ru*dFdx(roadHeight)+rv*dFdy(roadHeight))/max(abs(det),1e-9);
            // Bound the tilt even at the edge of a chipped block.
            normal=normalize(normal-slope*inversesqrt(1.+6.25*dot(slope,slope)));
          }`);
      }
      s.uniforms.roadGrain = { value: grain };
      s.uniforms.asphaltPhoto = asphalt;
      s.vertexShader =
        "attribute float pavement; attribute vec2 course; varying vec2 alongRoad; varying vec2 groundXZ; varying float surface;\n" +
        s.vertexShader;
      s.vertexShader = s.vertexShader.replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\n alongRoad=course; groundXZ=position.xz; surface=pavement;"
      );
      s.fragmentShader =
        "uniform sampler2D roadGrain, asphaltPhoto, roadStencils; varying vec2 alongRoad; varying vec2 groundXZ; varying float surface;\n" +
        s.fragmentShader;
      s.fragmentShader = s.fragmentShader.replace(
        "#include <color_fragment>",
        `#include <color_fragment>
        vec3 fleck=texture2D(roadGrain,groundXZ/2.15).rgb-.5;
        float grit=fleck.r;
        float mottling=texture2D(roadGrain,groundXZ/59.).g-.5;
        float roadHeight=0.;
        float finishWear=0.;
        #ifdef DISTRICT_ROAD
        if (abs(surface-38.)<.5) {
          float nearPaint=1.-smoothstep(.008,.052,length(fwidth(groundXZ)));
          vec4 paint=texture2D(roadStencils,alongRoad);
          if(paint.a<.49) discard;
          bool lidStencil=alongRoad.x>.25 && alongRoad.x<.5 && alongRoad.y<.5;
          if(lidStencil){
            // The lid tile is cast iron, not white traffic paint. Preserve
            // its atlas relief while matching the raised surveyed rings.
            float casting=dot(pow(paint.rgb,vec3(2.2)),vec3(.299,.587,.114));
            // Raised parts of the casting polish first. Leave clearance
            // under the 4 mm ring and use the existing filtered lid tile.
            roadHeight=nearPaint*(.0028*casting+.00035*grit);
            finishWear=nearPaint*(.09-.18*casting);
            diffuseColor.rgb=vec3(.205,.215,.218)*(.74+.42*casting+.18*grit);
          }else{
            // Estimated paint abrasion. Erode only the atlas boundary in
            // StandardMaterial; low quality keeps the original silhouette.
            #ifdef STANDARD
            vec2 stencilTexel=vec2(.001953125);
            float neighborAlpha=min(min(texture2D(roadStencils,alongRoad+vec2(stencilTexel.x,0.)).a,
              texture2D(roadStencils,alongRoad-vec2(stencilTexel.x,0.)).a),
              min(texture2D(roadStencils,alongRoad+vec2(0.,stencilTexel.y)).a,
              texture2D(roadStencils,alongRoad-vec2(0.,stencilTexel.y)).a));
            float paintRim=1.-smoothstep(.49,.92,neighborAlpha);
            float edgeLoss=paintRim*smoothstep(.10,.38,fleck.g+.31*mottling);
            if(edgeLoss>.62) discard;
            #endif
            float chips=smoothstep(.19,.42,fleck.b+.33*mottling);
            diffuseColor.rgb=pow(paint.rgb,vec3(2.2))*(.96+grit*.35);
            diffuseColor.rgb*=1.-.53*nearPaint*chips;
            // A worn patch exposes coarser asphalt. Carry the same chip
            // mask through the paint thickness and specular response.
            roadHeight=nearPaint*(.0011*(1.-chips)+.00035*grit);
            finishWear=nearPaint*(.13*chips-.035);
          }
        } else if(surface>36.5) {
          float r=length(alongRoad);
          vec2 weave=mat2(.707,-.707,.707,.707)*alongRoad/vec2(.20,.33);
          vec2 footprint=fwidth(weave)*vec2(.20,.33);
          float pixel=max(footprint.x,footprint.y);
          weave.y+=.5*mod(floor(weave.x),2.);
          vec2 cell=floor(weave);
          float check=mix(mod(cell.x+floor(cell.y*.5),2.),.5,smoothstep(.08,.27,pixel));
          vec2 seam=abs(fract(weave+.5)-.5)*vec2(.20,.33);
          float gap=min(seam.x,seam.y);
          float fade=1.-smoothstep(.018,.095,pixel);
          // Keep the surveyed centres and colour bands. Estimate a narrow
          // mortar bed between circular courses and staggered outer blocks.
          float radial=abs(fract(r/.65+.5)-.5)*.65;
          float joint=1.-smoothstep(.001,.007+.42*pixel,surface>38.5?radial:gap);
          if(surface<38.5)joint*=smoothstep(3.13,3.24,r);
          joint*=fade;
          float band=1.-smoothstep(.04,.12,abs(r-3.24));
          diffuseColor.rgb=mix(diffuseColor.rgb*(.84+.24*check),vec3(.37,.355,.36),1.-smoothstep(3.13,3.24,r));
          if(surface>38.5) {
            float courses=fract(r/.65);
            diffuseColor.rgb=mix(vec3(.45,.415,.41),vec3(.34,.29,.28),1.-smoothstep(.09,.19,abs(courses-.5)));
          }
          diffuseColor.rgb*=1.-band*.42;
          roadHeight=.0009*grit*fade-.004*joint;
          finishWear=.095*joint-.065*fade;
          diffuseColor.rgb*=1.+grit*.27-.36*joint;
        } else if(surface>34.5) {
          // Orthogonal samples avoid a single repeating grain direction.
          vec2 rot=mat2(.6,-.8,.8,.6)*groundXZ;
          vec2 aggregate=mix(texture2D(asphaltPhoto,groundXZ/2.55).rg,
                             texture2D(asphaltPhoto,rot/3.71).rg,
                             smoothstep(-.19,.19,mottling))-.5;
          float seal=texture2D(roadGrain,rot/11.4).a;
          diffuseColor.rgb*=(1.+aggregate.r*.92+aggregate.g*.29+grit*.29+mottling*.27)*(.8+.2*seal);
          float fromEdge=alongRoad.y-abs(alongRoad.x);
          float wear=1.-smoothstep(.04,.38,abs(fromEdge-.93+aggregate.g*.13));
          diffuseColor.rgb*=1.-wear*.078;
          // The two rolling bands vary across the surveyed road width.
          // Fade fine pitting in the distance without moving the kerb.
          float nearRoad=1.-smoothstep(.012,.083,length(fwidth(groundXZ)));
          float pits=smoothstep(.23,.48,fleck.g-.41*aggregate.r+.21*mottling);
          float gritLight=smoothstep(.29,.48,fleck.b+aggregate.r*.35);
          diffuseColor.rgb*=1.+nearRoad*(gritLight*.17-pits*.32)*(1.-wear*.54);
          // Fines settle between light chips on the less travelled
          // shoulder. Retain mapped paint and fade out below pixel scale.
          float shoulderDust=(1.-smoothstep(.4,1.55,fromEdge))*(1.-wear);
          float gritPocket=smoothstep(.09,.37,fleck.g-grit*.35);
          vec3 mineral=mix(vec3(.052,.043,.04),vec3(.26,.24,.20),gritLight);
          diffuseColor.rgb=mix(diffuseColor.rgb,mineral,nearRoad*shoulderDust*gritPocket*.31);
          float dust=1.-smoothstep(.18,.52,fromEdge+.13*grit);
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.24,.205,.17),dust*.21);
          // Use the mapped carriageway edge. Estimate exposed aggregate
          // and worn cement without adding another layer of road geometry.
          float footprint=max(.001,fwidth(fromEdge));
          float detail=1.-smoothstep(.025,.14,footprint);
          float edgeDistance=fromEdge+detail*(aggregate.g*.021+grit*.013);
          float channel=1.-smoothstep(.14,.19,edgeDistance);
          float joint=1.-smoothstep(.008,.023+.45*footprint,abs(edgeDistance-.17));
          vec3 concrete=vec3(.34,.325,.31)*(1.+grit*.26+aggregate.r*.31);
          diffuseColor.rgb=mix(diffuseColor.rgb,concrete,channel);
          // Leaching and dirt collect beside the mapped asphalt edge.
          float deposits=smoothstep(-.12,.34,mottling+aggregate.g*.42+fleck.b*.13);
          diffuseColor.rgb*=1.-channel*nearRoad*(deposits*.17+pits*.23);
          float lip=1.-smoothstep(.0,.013+.35*footprint,abs(edgeDistance-.145));
          diffuseColor.rgb*=1.+detail*(lip*.11-joint*.46);
          diffuseColor.rgb*=1.-channel*(.07+.13*smoothstep(-.18,.22,aggregate.r+mottling));
          // Small chips break the concrete lip where the two existing
          // aggregate fields coincide. Keep the surveyed channel width.
          float brokenLip=smoothstep(.18,.42,fleck.r-.32*aggregate.g+.35*mottling)
            *(1.-smoothstep(.003,.024,abs(edgeDistance-.155)))*nearRoad;
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.126,.115,.102),brokenLip*.52);
          // Irregular sediment at the estimated gutter seam. Keep paint,
          // intersections without a mapped edge and travel lanes intact.
          float residue=1.-smoothstep(.01,.068,abs(edgeDistance-.178+aggregate.g*.032));
          diffuseColor.rgb*=1.-residue*detail*(.07+.18*smoothstep(-.2,.17,mottling+grit));
          // Estimated asphalt repairs along the concrete edge. Vary the
          // width with world grain and fade the cut at grazing angles.
          float repair=smoothstep(-.04,.12,mottling+.29*aggregate.g);
          float cut=edgeDistance-.34-.075*mottling-.021*aggregate.r;
          float asphaltPatch=repair*(1.-channel)*(1.-smoothstep(-.02,.03+footprint,cut));
          float tar=1.-smoothstep(.003,.016+.48*footprint,abs(cut));
          diffuseColor.rgb*=1.-detail*(asphaltPatch*.16+repair*tar*.29);
          // A shallow channel inside the surveyed concrete strip. The
          // runoff and sediment are estimates. Reuse the existing samples
          // and fade the two lips when the channel is narrower than a pixel.
          // Granular accumulation breaks up the continuous dark line.
          // Estimate small pockets in the channel, not in the lane paint.
          float fines=channel*nearRoad*smoothstep(.08,.42,mottling+.48*aggregate.r+.28*grit)
            *smoothstep(.028,.075,abs(edgeDistance-.082));
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.145,.112,.078),.47*fines);
          float bed=edgeDistance-.082+.009*aggregate.g;
          float groove=1.-smoothstep(.012,.033,abs(bed));
          float ridge=1.-smoothstep(.001,.009,abs(bed-.027));
          float gritBand=smoothstep(-.12,.20,mottling+.41*aggregate.r);
          // Estimate smoother wheel paths and rough aggregate on the shoulder.
          // Share the colour masks so highlights never drift across the road.
          finishWear=nearRoad*(.06*shoulderDust+.045*pits-.19*wear)+.065*channel*detail+.08*fines;
          diffuseColor.rgb*=1.+channel*(ridge*.13-groove*(.12+.20*gritBand))
            *(1.-smoothstep(.009,.055,footprint));
          roadHeight=nearRoad*(.0018*aggregate.r+.0008*grit-.001*pits)*(1.-.65*wear)
            -detail*(.003*joint+.004*groove*channel+.002*brokenLip);
          #ifdef STANDARD
          // Estimated compacted lip beside the drain. Fade the narrow
          // crest before it becomes a subpixel specular line.
          float crest=ridge*channel*(1.-smoothstep(.004,.018,footprint));
          roadHeight+=.0015*crest;
          finishWear-=.09*crest;
          // A filled crack has a smoother centre and a chipped shoulder.
          // Use the same mip-filtered seal as the colour pass. Confine it
          // to asphalt and blend out before individual texels disappear.
          float fill=nearRoad*(1.-channel)*smoothstep(.055,.39,1.-seal);
          float fringe=fill*(1.-fill)*nearRoad;
          diffuseColor.rgb*=1.-.27*fill-.31*fringe;
          roadHeight+=.0014*fill-.0026*fringe;
          finishWear+=.07*fringe-.15*fill;
          #endif
        } else if(surface>28.5) {
          // Bearings and widths are in metres. Derivatives suppress sub-pixel joints in distant streets.
          float u=abs(alongRoad.x),v=alongRoad.y;
          bool red=abs(surface-33.)<.5, blue=surface>33.5, promenade=surface<29.5;
          float halfLane=red?1.86:(blue?1.62:1.55);
          bool shoulder=u>halfLane && (red||blue||promenade);
          vec2 size=red&&!shoulder?vec2(.205,.10):surface<29.5||blue||shoulder?vec2(.19,.30):vec2(.19,.17);
          vec2 t=alongRoad/size, aa=max(fwidth(t),vec2(.0001));
          t.x+=.5*mod(floor(t.y),2.);
          // Estimate a small corner radius on each sett. Resolve the
          // mortar in metres and fade its relief at grazing angles.
          vec2 seam=abs(fract(t+.5)-.5)*size;
          float pixel=max(aa.x*size.x,aa.y*size.y);
          float corner=.012-length(max(vec2(.012)-seam,vec2(0.)));
          float distanceToJoint=corner+max(0.,min(seam.x,seam.y)-.012);
          // Worn corners expose mortar. Break up just the outer 16 mm
          // using the existing noise field, with no extra texture fetch.
          float chipped=(1.-smoothstep(.004,.016,max(seam.x,seam.y)))
            *smoothstep(-.1,.36,fleck.b+mottling)*(1.-smoothstep(.004,.025,pixel));
          distanceToJoint-=.008*chipped;
          float recess=1.-smoothstep(.0005,.006+.45*pixel,distanceToJoint+.003*grit);
          float fade=1.-smoothstep(.25,1.,max(aa.x,aa.y));
          float tone=texture2D(roadGrain,(mod(floor(t),251.)+.5)/256.).b-.5;
          if(surface>29.5 && surface<30.5){
            // Pale granite courses in the shop alleys. Vary joint darkness
            // with local wear and break up the repeated aggregate samples.
            vec2 rot=mat2(.8,-.6,.6,.8)*groundXZ;
            float aggregate=mix(texture2D(asphaltPhoto,groundXZ/2.2).r,
              texture2D(asphaltPhoto,rot/3.7).r,smoothstep(-.2,.2,mottling));
            diffuseColor.rgb=vec3(.52,.50,.49)*(1.+(aggregate-.5)*.53);
          }
          if(shoulder) diffuseColor.rgb=blue?vec3(.13,.36,.51):vec3(.345,.34,.337);
          float edge=1.-smoothstep(.055,.095,abs(u-halfLane));
          if(red||blue||promenade) diffuseColor.rgb=mix(diffuseColor.rgb,red?vec3(.59,.56,.52):vec3(.61,.435,.12),edge*.82);
          // Estimated tracked-in fines at the shoulder. Use the street
          // edge coordinate and existing noise, leaving paint unchanged.
          if(red||blue||promenade){
            float fines=(1.-smoothstep(.025,.31,abs(u-halfLane)+grit*.035))
              *smoothstep(-.31,.24,mottling+fleck.g*.37)*fade;
            diffuseColor.rgb*=1.-fines*(.065+.21*recess);
          }
          // A light-catching bevel on one edge and dirt in the recess.
          // The strongest edge may be in shade. Taking max of signed
          // weights used to discard that shadow against the other axis.
          float phase=seam.x<seam.y ? fract(t.x) : fract(t.y);
          float bevel=(phase<.5 ? 1. : -1.)*(1.-smoothstep(.002,.01,distanceToJoint));
          float rim=(1.-recess)*bevel*(1.-smoothstep(.006,.035,pixel));
          // Estimated mortar staining widens locally between neighbouring
          // blocks. Reuse continuous grain rather than tiling a new decal.
          float soilBand=(1.-smoothstep(.004,.024+.008*grit,distanceToJoint))
            *smoothstep(.02,.42,mottling+.27*fleck.r)*fade;
          diffuseColor.rgb*=1.-vec3(.26,.19,.24)*soilBand;
          // Paver shoulders catch the light over an estimated 9 mm
          // bevel on either side. Filter at oblique viewing angles.
          #ifdef STANDARD
          float paverBevel=(1.-smoothstep(.003,.012,distanceToJoint))
            *(1.-smoothstep(.004,.028,pixel));
          roadHeight=fade*(.0009*grit-.0025*recess-.001*chipped-.001*paverBevel);
          #else
          roadHeight=fade*(.0009*grit-.0035*recess-.001*chipped);
          #endif
          finishWear=.08*soilBand+fade*(.11*recess+.05*chipped-.08*smoothstep(-.32,.26,tone+grit*.3));
          diffuseColor.rgb*=1.+grit*.24+mottling*.19+fade*(tone*.38-recess*.42+rim*.15);
          diffuseColor.rgb*=mix(vec3(.95,.935,.915),vec3(1.03,1.035,1.045),
            smoothstep(-.23,.21,mottling+tone*.22*fade));
        }
        #else
        if (abs(surface-28.)<.5) {
          // OSM grass_paver: original procedural open-cell paving; pattern size is an estimate.
          vec2 tile=groundXZ/vec2(.28,.40);
          vec2 aa=max(fwidth(tile),vec2(.001));
          vec2 cell=abs(fract(tile)-.5);
          vec2 hole=1.-smoothstep(vec2(.26,.31)-aa*.5,vec2(.26,.31)+aa*.5,cell);
          float detail=1.-smoothstep(.18,.85,max(aa.x,aa.y));
          float grass=mix(.3224,hole.x*hole.y,detail);
          vec3 concrete=diffuseColor.rgb*(1.+grit*.32+mottling*.12);
          vec3 infill=vec3(.14,.20,.065)*(1.+grit*.50+mottling*.22);
          diffuseColor.rgb=mix(concrete,infill,grass);
        } else if (surface>26.5) {
          // Gung-dong Rodeo Street: grey rectangular pavers, narrow cream borders and darker centre.
          vec2 tile=alongRoad/vec2(.22,.44);vec2 fw=max(fwidth(tile),vec2(.001));
          tile.y+=.5*mod(floor(tile.x),2.);
          float tone=texture2D(roadGrain,(mod(floor(tile),251.)+.5)/256.).b-.5;
          vec2 seam=abs(fract(tile+.5)-.5);
          vec2 joint=1.-smoothstep(vec2(0.),vec2(.022,.013)+fw*.5,seam);
          float near=1.-smoothstep(.25,1.,max(fw.x,fw.y));
          float side=abs(alongRoad.x);
          diffuseColor.rgb*=1.+grit*.15+near*(tone*.28-max(joint.x,joint.y)*.3);
          // A shallow bevel follows the alternating bond on Rodeo Street.
          // Resolve the two edge directions before the cream strip is drawn.
          vec2 inset=seam*vec2(.22,.44);
          float depth=min(inset.x,inset.y);
          float phase=inset.x<inset.y?fract(tile.x):fract(tile.y);
          float lip=(1.-max(joint.x,joint.y))*(1.-smoothstep(.004,.015,depth));
          float fade=1.-smoothstep(.004,.025,max(fw.x*.22,fw.y*.44));
          roadHeight=fade*(.0008*grit-.0035*max(joint.x,joint.y));
          diffuseColor.rgb*=1.+fade*(lip*(phase<.5?.22:-.19)-.18*max(joint.x,joint.y)*smoothstep(-.16,.23,mottling+grit*.26));
          diffuseColor.rgb*=mix(.86,1.13,smoothstep(1.55,1.76,side));
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.61,.48,.26),.78*(1.-smoothstep(.07,.10,abs(side-1.68))));
        } else if (surface>25.5 || surface<.5 || abs(surface-4.)<.5 || abs(surface-17.)<.5 || (surface>20.5 && surface<22.5)) {
          float seal=texture2D(roadGrain,groundXZ/9.8).a;
          vec2 rotated=mat2(.8,-.6,.6,.8)*groundXZ;
          float blend=smoothstep(-.55,.55,sin(groundXZ.x*.17+groundXZ.y*.41));
          float photo=mix(texture2D(asphaltPhoto,groundXZ/2.5).r,texture2D(asphaltPhoto,rotated/2.72).r,blend);
          diffuseColor.rgb *= (1. + (photo-.5)*1.52 + grit*.34 + mottling*.14) * (.70+.30*seal);
          if(surface>25.5){
            // One unit crosses one lane. Map granularity breaks up the two worn wheel paths.
            float wheel=abs(abs(fract(alongRoad.x)-.5)-.245);
            float tread=1.-smoothstep(.035,.18,wheel+grit*.10);
            float shoulder=1.-smoothstep(.015,.12,min(alongRoad.x,alongRoad.y-alongRoad.x));
            float aggregate=texture2D(asphaltPhoto,rotated/6.8).g-.5;
            // Coarse chips and the finer wheel-polished strip share
            // the same mapped lane UV and fade before the distant LOD.
            float detail=1.-smoothstep(.014,.08,length(fwidth(groundXZ)));
            float chips=smoothstep(.19,.44,fleck.g-aggregate*.45);
            diffuseColor.rgb*=1.+detail*(chips*(.22-.15*tread)-.14*shoulder*smoothstep(.04,.35,fleck.b+mottling));
            float wornMix=smoothstep(.02,.19,aggregate+mottling*.32);
            diffuseColor.rgb *= 1.-tread*(.13+.08*mottling)-shoulder*.24+aggregate*.72;
            diffuseColor.rgb *= mix(vec3(.91,.94,.97),vec3(1.06,1.02,.96),wornMix);
            diffuseColor.rgb += vec3(.023,.016,.009)*shoulder*smoothstep(-.2,.2,grit);
          }
        } else if(abs(surface-7.)<.5) {
          // Estimated dressed granite. Fade joints by their longitudinal
          // footprint, independent of foreshortening across the narrow cap.
          float station=alongRoad.y/.93;
          float width=max(.0001,fwidth(station));
          float fade=1.-smoothstep(.08,.48,width);
          float phase=fract(station+.5)-.5;
          float dist=abs(phase+.003*grit);
          float joint=1.-smoothstep(.002,.009+.45*width,dist);
          float bevel=(1.-joint)*(1.-smoothstep(.007,.019+.35*width,dist));
          float slab=texture2D(roadGrain,vec2((mod(floor(station),251.)+.5)/256.,.5)).b-.5;
          roadHeight=fade*(.0009*grit-.004*joint-.001*bevel);
          // Coarse grout and the worn arris of the kerb share the relief mask.
          finishWear=fade*(.15*joint-.075*bevel+.045*slab);
          diffuseColor.rgb*=1.+grit*.36+mottling*.24+
            fade*(slab*.20-joint*.48+bevel*(phase<0.?-.08:.13));
        } else if(abs(surface-1.)<.5 || abs(surface-2.)<.5 || abs(surface-15.)<.5 || abs(surface-16.)<.5 || abs(surface-3.)<.5 || abs(surface-6.)<.5 || abs(surface-12.)<.5 || abs(surface-14.)<.5) {
          bool block=abs(surface-1.)<.5 || surface>14.5;
          vec2 metres=abs(surface-16.)<.5?vec2(.22):block?vec2(.20,.105):(surface<2.5?vec2(.57,.32):(surface<3.5?vec2(1.6,2.1):(surface<6.5?vec2(.14,3.1):vec2(.64,.34))));
          vec2 tile=alongRoad/metres;
          vec2 fw=max(fwidth(tile),vec2(.0001));
          if((block && surface<15.5) || abs(surface-2.)<.5 || abs(surface-14.)<.5)tile.x+=.5*mod(floor(tile.y),2.);
          vec2 c=floor(tile),seam=abs(fract(tile+.5)-.5);
          vec2 mortar=1.-smoothstep(vec2(0.),vec2(.003)/metres+fw*.55,seam);
          float fade=1.-smoothstep(.20,.98,max(fw.x,fw.y));
          float shade=texture2D(roadGrain,(mod(c,251.)+.5)/256.).b-.5;
          if (abs(surface-16.)<.5) shade=shade>.20?.64:(shade<-.17?-.34:shade*.44);
          diffuseColor.rgb*=1.+grit*.37+fade*(shade*(block?.26:.16)-max(mortar.x,mortar.y)*.35);
          if(block || abs(surface-2.)<.5 || abs(surface-14.)<.5) {
            // Carry the existing staggered joint into the normal and finish
            // of paving slabs. Avoid a permanently painted light direction.
            vec2 gap=seam*metres;
            float nearest=min(gap.x,gap.y);

            float bevel=(1.-smoothstep(.002,.008,nearest))*(1.-max(mortar.x,mortar.y));
            float grout=max(mortar.x,mortar.y);
            roadHeight=fade*(.001*grit-.003*grout-.0013*bevel);
            finishWear=fade*(.14*grout-.075*bevel+.05*shade);
            if(abs(surface-1.)<.5)diffuseColor.rgb*=1.+mottling*.26;
          }
        } else if(abs(surface-18.)<.5 || abs(surface-19.)<.5){
          float leaf=texture2D(roadGrain,groundXZ/8.).b;
          diffuseColor.rgb*=.75+leaf*.48;
          if(surface>18.5)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.61,.40,.045),smoothstep(.33,.63,leaf));
        } else if(abs(surface-20.)<.5){
          float span=alongRoad.x+alongRoad.y*.46;
          float band=smoothstep(-.07,.07,sin(span*6.4));
          diffuseColor.rgb=mix(vec3(.68,.47,.085),vec3(.79,.77,.68),band)*(1.+grit*.7);
        } else if(abs(surface-24.)<.5) {
          float slot=alongRoad.y/.08,aa=fwidth(slot);
          float phase=fract(slot)-.5;
          float grooves=smoothstep(.11,.29,abs(phase));
          float edge=1.-smoothstep(.015,.083,abs(phase+.17));
          float closeUp=1.-smoothstep(.2,1.,aa);
          // Raised casting lip and slight oxide variation on drain bars.
          diffuseColor.rgb*=1.+closeUp*(.19*edge-.59*grooves+grit*.27);
          diffuseColor.rgb*=mix(vec3(1.),vec3(1.,.87,.76),
            closeUp*smoothstep(.04,.26,mottling+.35*fleck.g));
        } else if(abs(surface-25.)<.5) {
          vec2 pin=mod(alongRoad+vec2(.04,.22),vec2(.135,.44))-vec2(.0675,.22);
          float fade=1.-smoothstep(.01,.04,fwidth(alongRoad.y));
          diffuseColor.rgb+=vec3(.23)*(1.-smoothstep(.012,.021,length(pin)))*fade;
        } else if(abs(surface-10.)<.5) {
          vec2 q=alongRoad/.059,aa=fwidth(q);float bump=1.-smoothstep(.18,.29,length(fract(q)-.5));
          float raised=bump*(1.-smoothstep(.15,1.,max(aa.x,aa.y)));
          roadHeight=.0045*raised;
          diffuseColor.rgb*=1.+raised*.23+grit*.23;
        } else if(surface>7.5 && surface<9.5){
          // Paint wears over the high points of the aggregate. Keep
          // every mapped line in place and filter the chips at distance.
          float fade=1.-smoothstep(.008,.052,length(fwidth(groundXZ)));
          float loss=smoothstep(.215,.46,fleck.b+.37*mottling-.19*grit);
          diffuseColor.rgb*=1.+grit*.42+mottling*.10;
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.151,.146,.143),loss*.64*fade);
        } else diffuseColor.rgb*=1.+grit*.64+mottling*.12;
        #endif
      `
      );
    };
    return mat;
  }

  window.KaistCampusRoads = function (K, D) {
    const T = K.T,
      map = window.KaistRoadData,
      material = pavementMaterial(T, K.renderer, K.tier),
      colors = palette.map((c) => new T.Color(c));
    const districtMaterial = new material.constructor({
      vertexColors:true, side:T.DoubleSide, polygonOffset:true, polygonOffsetFactor:-1, polygonOffsetUnits:-2
    });
    if (districtMaterial.isMeshStandardMaterial) districtMaterial.roughness = material.roughness;
    districtMaterial.defines = { DISTRICT_ROAD: 1 };
    districtMaterial.customProgramCacheKey = () => districtMaterial.isMeshStandardMaterial ? "district-pavement-pbr-v11" : "district-pavement-flat-v5";
    districtMaterial.onBeforeCompile = shader => {
      material.onBeforeCompile(shader);
      K.districtShade?.(shader);
    };
    K.ground.userData.asphalt = material.userData.asphalt;
    K.ground.userData.ready = Promise.all([
      K.ground.userData.ready,
      Promise.allSettled([material.userData.asphaltReady, material.userData.stencilsReady])
    ]).then((parts) => parts.flat());
    const grid = spatial(24),
      crossingGrid = spatial(20),
      pieces = [],
      chunks = new Map(),
      bridges = [];
    const flat = (p) => K.hAt(p[0], p[1]);
    const uvWorld = (p) => p;
    const pad = 0.032;
    function bucket(p, k) {
      const key = (k >= kind.promenade ? "district-" : "") + Math.floor(p[0] / 360) + "," + Math.floor(p[1] / 360);
      if (!chunks.has(key))
        chunks.set(key, { position: [], normal: [], color: [], pavement: [], course: [], index: [] });
      return chunks.get(key);
    }
    function write(poly, yAt, k, uv, walkable) {
      if (poly.length < 3) return;
      // Triangle fans can begin with duplicate clipped vertices on exact cell boundaries.
      const p = poly.filter((v, i) => length(v, poly[(i + poly.length - 1) % poly.length]) > 1e-5);
      if (p.length < 3) return;
      const heights = p.map(yAt),
        dest = bucket(p[0], k);
      let n;
      for (let i = 1; i < p.length - 1; i++) {
        const a = p[0],
          b = p[i],
          c = p[i + 1],
          area = cross(a, b, c);
        if (Math.abs(area) < 1e-7) continue;
        const dx = b[0] - a[0],
          dz = b[1] - a[1],
          ex = c[0] - a[0],
          ez = c[1] - a[1];
        const t = heights[i] - heights[0],
          u = heights[i + 1] - heights[0],
          sign = area > 0 ? 1 : -1;
        const nn = [(dz * u - t * ez) * sign, Math.abs(area), (t * ex - dx * u) * sign],
          mag = Math.hypot(...nn);
        n = nn.map((z) => z / mag);
        break;
      }
      if (!n) return;
      const start = dest.pavement.length,
        c = colors[k];
      for (let i = 0; i < p.length; i++) {
        dest.position.push(p[i][0], heights[i], p[i][1]);
        dest.normal.push(...n);
        dest.color.push(c.r, c.g, c.b);
        dest.pavement.push(k);
        dest.course.push(...uv(p[i]));
      }
      // ccw in map coordinates faces down in three.js, hence the reversed triangle order.
      for (let j = 1; j < p.length - 1; j++) {
        if (Math.abs(cross(p[0], p[j], p[j + 1])) <= 1e-7) continue;
        dest.index.push(start, start + j + 1, start + j);
        if (walkable) K.registerApronTriangle?.(dest.position, start, start+j+1, start+j);
      }
    }
    function drape(poly, yAt, k, uv = uvWorld, walkable = false) {
      K.drapeGround(ccw(poly), (piece) => write(piece, yAt, k, uv, walkable));
    }
    function wall(a, b, lower, upper, k, course) {
      // Split along the terrain to keep the exposed edge attached on a convex grade.
      const dist = length(a, b);
      if (dist < 0.001) return;
      const parts = Math.max(1, Math.ceil(dist / 1.7));
      const dx = (b[0] - a[0]) / dist,
        dz = (b[1] - a[1]) / dist;
      for (let j = 0; j < parts; j++) {
        const q = mix(a, b, j / parts),
          r = mix(a, b, (j + 1) / parts),
          lo = lower(q),
          hi = lower(r),
          u = upper(q),
          v = upper(r);
        if (Math.max(u - lo, v - hi) < 0.012 || !overlaps(bounds([q, r]), D.bounds)) continue;
        const dest = bucket(q, k),
          start = dest.pavement.length,
          col = colors[k];
        for (const [pt, y] of [
          [q, lo],
          [r, hi],
          [r, v],
          [q, u]
        ]) {
          dest.position.push(pt[0], y, pt[1]);
          dest.normal.push(-dz, 0, dx);
          dest.color.push(col.r, col.g, col.b);
          // Continue the cap's longitudinal station down the riser,
          // including clipped intervals and terrain subdivisions.
          dest.course.push(y, course ? course(pt)[1] : dot(pt, [dx, dz]));
          dest.pavement.push(k);
        }
        dest.index.push(start, start + 1, start + 2, start, start + 2, start + 3);
      }
    }
    const survey = window.KaistDistrictRoadSurvey;
    const roadSkins = {
      gold: kind.setts, promenade: kind.promenade, setts: kind.setts, rose: kind.rose, pale: kind.pale,
      redWalk: kind.redWalk, blueWalk: kind.blueWalk, redZone: kind.schoolRoad
    };
    const apronHalf = {promenade: 4.05, redWalk: 3.3, blueWalk: 3.1};
    function observedProfile(rows, pt, axis) {
      let result = null, best = Infinity;
      for (const sample of rows) {
        const [x,z] = sample, dx = x-pt[0], dz = z-pt[1];
        const distance = dx*dx + dz*dz;
        if (distance > 29*29 || distance >= best || Math.abs(dx*axis[1]-dz*axis[0]) > 7) continue;
        if (Math.abs(dot(sample.axis,axis)) < .79) continue;
        result = sample[3];
        best = distance;
      }
      return result;
    }
    const observationRows = new Map();
    for (const [name, rows] of Object.entries(survey?.streets || {})) {
      observationRows.set(name, rows.map(row => {
        const sample = row.slice(0,4), angle = sample[2]*Math.PI/180;
        sample.axis = [Math.sin(angle),-Math.cos(angle)];
        return sample;
      }));
    }
    let nextWayId = 0;
    function register(feat, p, axis, uv, left, right, profile = null) {
      const obj = { feat, p: ccw(p), axis, uv, left, right, profile, rank:(left ? 4 : 0) + (profile ? 2 : 0), box: bounds(p) };
      if (!overlaps(obj.box, D.bounds)) return;
      (feat.crossing ? crossingGrid : grid).add(obj);
      pieces.push(obj);
    }
    function makeWay(r, tag, synthetic = false) {
      if(r.n==="궁동로18번길" || r.n==="대학로151번길")
        tag={...tag,rodeoEastWest:r.n==="궁동로18번길",rodeoNorthSouth:r.n==="대학로151번길"};
      const type = r.t.replace(/_link$/, ""),
        drive = motor.has(type);
      if (r.tu || tag.indoor || typeof width[type] !== "number") return;
      const rows = drive && !tag.bridge && !tag.area && observationRows.get(r.n);
      const p = r.p.filter((q, i, a) => !i || length(q, a[i - 1]) > 0.04).map(q => {
        const shift = !synthetic && survey?.adjustments[q];
        return shift ? [q[0]+shift[0],q[1]+shift[1]] : q;
      });
      if (p.length < 2) return;
      const crossWay = tag.footway === "crossing" || tag.cycleway === "crossing";
      const geeseCrossing = crossWay && r.n === "거위들의 횡단보도";
      let w = tag.width || width[type],
        k = drive ? kind.asphalt : kind.block;
      if (!tag.width) {
        if (drive && tag.lanes) w = tag.lanes * (tag.lanes > 2 ? 3.12 : 3.05) + 0.4;
        else if (r.t.endsWith("_link")) w = 3.7;
        else if (tag.oneway && drive) w = 4.0;
        else if (tag.service === "driveway") w = 3.35;
        else if (tag.service === "parking_aisle") w = 4.5;
        else if (tag.footway === "sidewalk") w = tag.segregated === "yes" ? 3.5 : 2.35;
      }
      if (tag.ford === "stepping_stones") w = tag.waterway === "weir" ? 1.76 : 1.18;
      if (!tag.width && geeseCrossing) w = 4.5;
      if (!tag.width && tag.appearance?.width) w = tag.appearance.width;
      if (type === "path" || type === "track") k = kind.dirt;
      if (type === "cycleway") k = kind.cycle;
      const paved = {
        asphalt: kind.asphalt,
        concrete: kind.concrete,
        "concrete:plates": kind.concrete,
        paving_stones: kind.block,
        wood: kind.wood,
        dirt: kind.dirt,
        gravel: kind.dirt,
        unpaved: kind.dirt,
        grass: kind.green,
        grass_paver: kind.green,
        cobblestone: kind.stone,
        rock: kind.stone,
        unhewn_cobblestone: kind.stone,
        stepping_stones: kind.stone,
        tartan: kind.cycle
      };
      if (tag.surface in paved) k = paved[tag.surface];
      if (tag.appearance?.surface === "red_asphalt") k = kind.redAsphalt;
      if (tag.appearance?.surface === "red_blocks") k = kind.clay;
      if (["forecourt_lane", "approach_asphalt"].includes(tag.appearance?.surface)) k = kind.approachAsphalt;
      if (type === "steps") k = kind.step;
      if (tag.bridge && type === "footway" && tag.surface == null) k = kind.concrete;
      const elevated = !drive && !crossWay && ![kind.dirt, kind.green, kind.stone].includes(k);
      const lift = elevated ? (tag.footway === "sidewalk" || synthetic ? 0.15 : 0.082) : pad;
      const f = {
        type,
        tag,
        drive,
        crossing: crossWay,
        geeseCrossing,
        wayId: nextWayId++,
        bridge: !!tag.bridge,
        layer: tag.layer || 0,
        half: w / 2,
        k,
        lift,
        p,
        synthetic,
        height: null
      };
      const first = p[0],
        last = p[p.length - 1],
        l = length(first, last);
      f.deck = flat;
      if (f.bridge && l > 0.3) {
        const dir = [(last[0] - first[0]) / l, (last[1] - first[1]) / l],
          start = flat(first),
          end = flat(last);
        f.deck = (v) =>
          start +
          (end - start) * Math.max(0, Math.min(1, ((v[0] - first[0]) * dir[0] + (v[1] - first[1]) * dir[1]) / l));
        if (drive) bridges.push(f);
      }
      f.height = (v) => f.deck(v) + f.lift;
      if (tag.area && p.length >= 4 && length(first, last) < 0.25) {
        const outline = p.slice(0, -1);
        for (const tri of T.ShapeUtils.triangulateShape(
          outline.map((v) => new T.Vector2(...v)),
          []
        ))
          register(
            f,
            tri.map((i) => outline[i]),
            [1, 0],
            uvWorld
          );
        return f;
      }
      const axes = p.slice(1).map((v, i) => [(v[0] - p[i][0]) / length(v, p[i]), (v[1] - p[i][1]) / length(v, p[i])]);
      const joins = p.map((v, i) => {
        const a = axes[Math.max(0, i - 1)],
          b = axes[Math.min(axes.length - 1, i)],
          sum = [-a[1] - b[1], a[0] + b[0]],
          n = Math.hypot(...sum);
        if (n < 0.02) return [-b[1], b[0]];
        const unit = [sum[0] / n, sum[1] / n],
          scale = Math.min(1.85, 1 / Math.max(0.01, -unit[0] * b[1] + unit[1] * b[0]));
        return [unit[0] * scale, unit[1] * scale];
      });
      const edge = (i, offset) => [p[i][0] + joins[i][0] * offset, p[i][1] + joins[i][1] * offset];
      let station = 0;
      for (let i = 0; i < axes.length; i++) {
        const axis = axes[i],
          a = p[i],
          b = p[i + 1],
          len = length(a, b),
          at = station;
        const uv = (q) => [
          (q[0] - a[0]) * -axis[1] + (q[1] - a[1]) * axis[0],
          at + (q[0] - a[0]) * axis[0] + (q[1] - a[1]) * axis[1]
        ];
        const left = [edge(i, -f.half), edge(i + 1, -f.half)],
          right = [edge(i, f.half), edge(i + 1, f.half)];
        // The spatial lookup stays local even for very long diagonal OSM segments.
        const parts = Math.max(1, Math.ceil(len / 24));
        for (let j = 0; j < parts; j++) {
          const ls = [mix(...left, j / parts), mix(...left, (j + 1) / parts)],
            rs = [mix(...right, j / parts), mix(...right, (j + 1) / parts)];
          if (!rows) {
            register(f, [ls[0], ls[1], rs[1], rs[0]], axis, uv, ls, rs);
            continue;
          }
          // Find material boundaries at three-metre intervals, then coalesce identical runs.
          const probes = Math.max(1,Math.ceil(len / parts / 3));
          let first = 0, previous = null;
          for (let n = 0; n <= probes; n++) {
            const at = (n+.5)/probes;
            const profile = n === probes ? null : observedProfile(rows,mix(mix(...ls,at),mix(...rs,at),.5),axis);
            if (n && (profile !== previous || n === probes)) {
              const l = [mix(...ls,first/probes),mix(...ls,n/probes)];
              const r = [mix(...rs,first/probes),mix(...rs,n/probes)];
              register(f,[l[0],l[1],r[1],r[0]],axis,uv,l,r,previous);
              first = n;
            }
            previous = profile;
          }
        }
        station += len;
      }
      // A short fan at a vehicular terminus closes the wedge where independently mapped ways turn.
      if (drive)
        for (const v of [first, last]) {
          const cap = [];
          for (let i = 0; i < 12; i++) {
            const angle = (i * Math.PI) / 6;
            cap.push([v[0] + Math.cos(angle) * f.half, v[1] + Math.sin(angle) * f.half]);
          }
          const axis = v === first ? axes[0] : axes[axes.length-1];
          const profile = rows && observedProfile(rows,v,axis);
          const capUV = q => [(q[1]-v[1])*axis[0]-(q[0]-v[0])*axis[1],dot([q[0]-v[0],q[1]-v[1]],axis)];
          register(f, cap, axis, capUV, null, null, profile);
        }
      f.edge = edge;
      f.length = station;
      return f;
    }
    const ways = [];
    for (const r of D.r) {
      const f = makeWay(r, map.forRoad(r));
      if (f) ways.push(f);
    }
    // OSM identifies each ford, independently of the river bank geometry.
    // Keep the stride across narrow joints traversable. Only mapped paths
    // that actually meet a ford receive its short bank approach.
    const abutments = new Map();
    for (const f of ways) {
      if (f.tag.pondPromenade) {
        const pond = K.waterBodies.find((b) => b.name === "오리연못");
        f.waterCrossing = !!pond;
        if (pond) f.deck = (p) => Math.max(flat(p), pond.levelAt(...p) + 0.19 - f.lift);
      }
      const stones = f.tag.ford === "stepping_stones";
      if (!stones && !f.bridge) continue;
      let body,
        lowest = Infinity;
      for (let i = 1; i < f.p.length; i++) {
        const start = f.p[i - 1],
          end = f.p[i],
          run = length(start, end);
        const count = Math.ceil(run * 2),
          nx = -(end[1] - start[1]) / run,
          nz = (end[0] - start[0]) / run;
        for (let j = i === 1 ? -2 : 0; j <= count + (i === f.p.length - 1 ? 2 : 0); j++) {
          const point = mix(start, end, j / count);
          const wet = K.waterBodyAt(...point);
          if (wet) {
            body ??= wet;
            lowest = Math.min(lowest, f.height(point) - wet.levelAt(...point));
          }
          // A bridge passing above an island only gives access at a landing.
          const landing = (i === 1 && j <= 3) || (i === f.p.length - 1 && j >= count - 3);
          if (stones || landing)
            for (const side of [-f.half, 0, f.half]) {
              const island = K.waterIslandAt(point[0] + side * nx, point[1] + side * nz);
              if (island) K.accessibleWaterIslands.add(island);
            }
        }
      }
      if (!body) continue;
      let reach;
      if (stones) {
        const clearance = f.tag.waterway === "weir" ? 0.28 : 0.22;
        f.waterCrossing = true;
        f.waterBody = body;
        f.deck = (p) => Math.max(flat(p), body.levelAt(...p) + clearance - f.lift);
        reach = 4.5;
      } else {
        // Some bridge endpoints fall on bed cells rather than the crest of
        // the banks. Keep the mapped deck slope and raise it as one piece.
        if (body.name === "오리연못" || lowest >= 0.3) continue;
        const original = f.deck,
          rise = (f.drive ? 1.45 : 1.12) - lowest;
        f.deck = (p) => original(p) + rise;
        f.riverDeck = body;
        reach = 14;
      }
      for (const end of [f.p[0], f.p[f.p.length - 1]]) abutments.set(end.join(","), { end, crossing: f, reach });
    }
    for (const f of ways) {
      if (f.waterCrossing || f.bridge || f.tag.area) continue;
      const joins = f.p.map((p) => abutments.get(p.join(","))).filter(Boolean);
      if (!joins.length) continue;
      f.waterCrossingAt = (p) => joins.some((j) => length(p, j.end) < 3);
      f.deck = (p) => {
        const terrain = flat(p);
        let deck = terrain;
        for (const j of joins) {
          const t = Math.max(0, 1 - length(p, j.end) / j.reach);
          deck = Math.max(deck, terrain + (j.crossing.height(j.end) - f.lift - terrain) * t);
        }
        return deck;
      };
    }
    for (const a of map.areas) {
      if (a.p.length < 3) continue;
      const p = a.p.slice();
      if (length(p[0], p[p.length - 1]) < 0.05) p.pop();
      const island = a.t === "traffic_island" || a.t === "grass_median",
        apron = a.t === "red_apron";
      const lo = apron ? pad : island ? 0.14 : 0.085;
      const k = apron ? kind.redAsphalt : a.t === "grass_median" ? kind.green : island ? kind.granite : kind.block;
      const f = {
        type: a.t,
        tag: { area: true },
        k,
        half: 0,
        drive: apron,
        island,
        deck: flat,
        height: (v) => flat(v) + lo,
        lift: lo,
        layer: 0,
        p
      };
      for (const tri of T.ShapeUtils.triangulateShape(
        p.map((v) => new T.Vector2(...v)),
        []
      ))
        register(
          f,
          tri.map((i) => p[i]),
          [0, 0],
          uvWorld
        );
      if (island) for (let i = 0; i < p.length; i++) wall(p[i], p[(i + 1) % p.length], flat, f.height, kind.curb);
    }
    for (const f of ways) {
      if (!f.drive || !f.edge) continue;
      for (const [side, key] of [
        [-1, "sidewalkLeft"],
        [1, "sidewalkRight"]
      ]) {
        const mode = f.tag[key] ?? f.tag.sidewalkBoth ?? f.tag.sidewalk;
        if (!(mode === "yes" || mode === "both" || mode === (side < 0 ? "left" : "right"))) continue;
        // A separate sidewalk often parallels only part of a tagged way. Clip a duplicate per segment.
        const pts = f.p.map((v, i) => f.edge(i, side * (f.half + 1.04)));
        let current = [pts[0]];
        const emit = () => {
          if (current.length > 1)
            makeWay(
              { t: "footway", p: current },
              {
                footway: "sidewalk",
                width: 2.08,
                surface: f.tag[key + "Surface"] || "paving_stones",
                layer: f.layer,
                bridge: f.bridge
              },
              true
            );
        };
        for (let j = 1; j < pts.length; j++) {
          const a = pts[j - 1],
            b = pts[j],
            len = length(a, b),
            n = Math.max(1, Math.ceil(len / 8));
          for (let i = 0; i < n; i++) {
            const m = mix(a, b, (i + 0.5) / n),
              next = mix(a, b, (i + 1) / n),
              radius = 3.0;
            const mapped = [...grid.near([m[0] - radius, m[1] - radius, m[0] + radius, m[1] + radius])].some(
              (o) =>
                !o.feat.synthetic &&
                o.feat.tag.footway === "sidewalk" &&
                o.feat.layer === f.layer &&
                Math.abs((b[0] - a[0]) * o.axis[0] + (b[1] - a[1]) * o.axis[1]) > len * 0.83
            );
            if (mapped) {
              emit();
              current = [next];
            } else current.push(next);
          }
        }
        emit();
      }
    }
    // Parallel walkways on a bridge share the deck plane, including over the duck pond.
    for (const p of pieces) {
      const f = p.feat;
      if (!f.bridge || f.drive || f.deckMatched) continue;
      f.deckMatched = true;
      const a = f.p[0],
        b = f.p[f.p.length - 1];
      const adjacent = bridges
        .filter((g) => g.layer === f.layer)
        .map((g) => {
          const c = g.p[0],
            d = g.p[g.p.length - 1];
          return { g, distance: Math.min(length(a, c) + length(b, d), length(a, d) + length(b, c)) };
        })
        .sort((a, b) => a.distance - b.distance)[0];
      if (adjacent && adjacent.distance < 25) {
        f.deck = adjacent.g.deck;
        f.adjacentBridge = adjacent.g;
      }
    }
    // Duck Pond lies under a four-lane bridge and its two separately surveyed sidewalks.
    // Their OSM endpoints sit on the shoreline. Carry the deck across the bank and tie into
    // the road beyond the water-level DEM cells on either side.
    const pondBridge = bridges.find(
      (f) => f.p.some((p) => length(p, [110.4, 230.8]) < 1) && f.p.some((p) => length(p, [136.9, 284.3]) < 1)
    );
    if (pondBridge) {
      const north = [92, 193],
        south = [155, 321],
        run = length(north, south),
        along = [(south[0] - north[0]) / run, (south[1] - north[1]) / run];
      const tAt = (p) => (p[0] - north[0]) * along[0] + (p[1] - north[1]) * along[1];
      const endN = tAt([110.4, 230.8]),
        endS = tAt([136.9, 284.3]),
        water = K.waterAt(117, 249) ?? flat([117, 249]);
      const shoreN = Math.max(flat(north), water + 1.85),
        shoreS = Math.max(flat(south), water + 1.56);
      const approach = 12;
      const profile = (t) => {
        if (t < endN) {
          const u = Math.min(1, (endN - t) / approach);
          const foot = endN - approach;
          return shoreN * (1 - u) + flat([north[0] + along[0] * foot, north[1] + along[1] * foot]) * u;
        }
        if (t > endS) {
          const u = Math.min(1, (t - endS) / approach);
          const foot = endS + approach;
          return shoreS * (1 - u) + flat([north[0] + along[0] * foot, north[1] + along[1] * foot]) * u;
        }
        return shoreN + ((shoreS - shoreN) * (t - endN)) / (endS - endN);
      };
      const apron = [80, 181, 169, 334],
        seen = new Set();
      for (const o of grid.near(apron)) {
        const f = o.feat;
        if (seen.has(f) || !f.edge) continue;
        seen.add(f);
        const inBridge = f === pondBridge || f.adjacentBridge === pondBridge;
        if (
          !inBridge &&
          !f.p.some((p) => tAt(p) >= -8 && tAt(p) <= run + 8 && Math.abs(cross(north, south, p)) / run < 11)
        )
          continue;
        const previous = f.deck;
        f.deck = (p) => {
          const t = tAt(p),
            lateral = Math.abs(cross(north, south, p)) / run,
            ground = previous(p);
          if (inBridge) return profile(t);
          const fade = Math.max(0, Math.min(1, (11.7 - lateral) / 1.5, (t - endN + approach) / 6, (endS + approach - t) / 6));
          return ground + Math.max(0, profile(t) - ground) * fade;
        };
      }
    }
    // OSM tags distinguish a flush crossing from the adjacent raised kerb. Only
    // three nodes in this extract explicitly identify a tactile warning surface.
    const ramps = spatial(16),
      tactiles = [];
    for (const node of map.kerbNodes) {
      const { x, z } = node;
      if (node.kerb === "raised") continue;
      const ramp = { x, z, y: node.kerb === "flush" ? pad : pad + 0.022, box: [x - 2.1, z - 2.1, x + 2.1, z + 2.1] };
      ramps.add(ramp);
      if (node.tactile === "yes") tactiles.push(ramp);
    }
    for (const obj of pieces) {
      const f = obj.feat;
      if (f.drive || f.bridge || f.crossing || !f.edge || f.type === "steps" || f.lift < 0.07) continue;
      const close = ramps.near(obj.box);
      if (!close.size) continue;
      if (!f.ramps) {
        f.ramps = new Set();
        f.height = (p) => {
          let lift = f.lift;
          for (const r of f.ramps) {
            const dist = Math.hypot(p[0] - r.x, p[1] - r.z);
            if (dist < 2.1) lift = Math.min(lift, r.y + (f.lift - r.y) * Math.max(0, (dist - 0.75) / 1.35));
          }
          return f.deck(p) + lift;
        };
      }
      obj.ramps = [...close];
      for (const r of close) f.ramps.add(r);
    }
    // Subdivide only the short pavement patch where the kerb descends. This keeps
    // the bottom of a ramp in the rendered mesh as well as in the walk-height query.
    function rampPatches(poly, ramps) {
      let patches = [poly];
      for (const r of ramps || [])
        for (const [axis, value] of [
          [0, r.x],
          [1, r.z]
        ]) {
          for (const offset of [-1.65, -0.64, 0.64, 1.65]) {
            const dist = (p) => p[axis] - value - offset;
            patches = patches.flatMap((q) =>
              q.some((p) => dist(p) < -0.001) && q.some((p) => dist(p) > 0.001)
                ? [clip(q, dist), clip(q, (p) => -dist(p))]
                : [q]
            );
          }
        }
      return patches;
    }
    const marked = (tag) =>
      tag.markings ? tag.markings !== "no" : tag.crossing === "marked" || tag.crossing === "zebra";
    for (const crossing of map.extraCrossings || [])
      makeWay(
        { t: "footway", p: crossing.p },
        { footway: "crossing", markings: crossing.markings, width: crossing.width, paintOnly: true }
      );
    const nodeGrid = spatial(20);
    for (const node of map.crossings) {
      const { x, z } = node;
      node.box = [x - 0.7, z - 0.7, x + 0.7, z + 0.7];
      nodeGrid.add(node);
      if (!marked(node) || crossingGrid.near(node.box).size) continue;
      const nearby = [...grid.near(node.box)].filter((o) => o.feat.drive && o.left && contains(o.p, x, z));
      if (!nearby.length) continue;
      const host = nearby.sort((a, b) => b.feat.half - a.feat.half)[0],
        n = [-host.axis[1], host.axis[0]],
        w = host.feat.half + 0.6;
      makeWay(
        {
          t: "footway",
          p: [
            [x - n[0] * w, z - n[1] * w],
            [x + n[0] * w, z + n[1] * w]
          ]
        },
        { footway: "crossing", markings: node.markings || "zebra", layer: host.feat.layer, width: 3.05 }
      );
    }
    function band(a, b, left, right) {
      const len = length(a, b),
        x = -(b[1] - a[1]) / len,
        z = (b[0] - a[0]) / len;
      return [
        [a[0] + x * left, a[1] + z * left],
        [b[0] + x * left, b[1] + z * left],
        [b[0] + x * right, b[1] + z * right],
        [a[0] + x * right, a[1] + z * right]
      ];
    }
    function intersection(poly, boundary) {
      let q = poly;
      for (let i = 0; i < boundary.length && q.length; i++)
        q = clip(q, (v) => cross(boundary[i], boundary[(i + 1) % boundary.length], v));
      return q;
    }
    function cut(p, obstacles) {
      let remaining = [p];
      for (const q of obstacles) {
        remaining = remaining.flatMap((v) => subtract(v, q.p));
        if (!remaining.length) break;
      }
      return remaining;
    }
    function paint(a, b, width, shade, height, uv = uvWorld) {
      if (length(a, b) > 0.025) drape(band(a, b, -width / 2, width / 2), (v) => height(v) + 0.015, shade, uv);
    }
    function stairs(piece, blockers) {
      const f = piece.feat,
        uv = piece.uv,
        axis = piece.axis;
      const a = mix(piece.left[0], piece.right[0], 0.5),
        b = mix(piece.left[1], piece.right[1], 0.5);
      const start = uv(a)[1],
        end = uv(b)[1],
        span = end - start;
      if (span < 0.025) return;
      // A surveyed count covers the entire way, including long treads and landings.
      const pitch = f.tag.stepCount > 0 ? f.length / f.tag.stepCount : 0.34;
      const stepTop = (p, t) => {
        // Keep the two height samples on the mapped flight, even at an exact endpoint.
        const y = uv(p)[1],
          l = Math.max(0, Math.min(f.length, t)) - y,
          r = Math.max(0, Math.min(f.length, t + pitch)) - y;
        return Math.max(
          f.height([p[0] + axis[0] * l, p[1] + axis[1] * l]),
          f.height([p[0] + axis[0] * r, p[1] + axis[1] * r])
        );
      };
      piece.stepHeight = (p) => {
        const station = Math.max(0, Math.min(f.length - 1e-7, uv(p)[1]));
        return stepTop(p, Math.floor(station / pitch) * pitch);
      };
      for (let t = Math.floor(start / pitch) * pitch; t < end - 0.0001; t += pitch) {
        const lo = (Math.max(start, t) - start) / span,
          hi = (Math.min(end, t + pitch) - start) / span;
        const l = mix(...piece.left, lo),
          r = mix(...piece.right, lo),
          tread = [l, mix(...piece.left, hi), mix(...piece.right, hi), r],
          top = (p) => stepTop(p, t);
        for (const q of cut(tread, blockers)) drape(q, top, f.k, uv);
        if (t < start - 0.001) continue;
        const last = (p) => stepTop(p, t - pitch);
        for (const [a, b] of intervals(
          l,
          r,
          blockers.map((o) => o.p)
        )) {
          const x = mix(l, r, a),
            z = mix(l, r, b);
          wall(
            x,
            z,
            (p) => Math.min(last(p), top(p)),
            (p) => Math.max(last(p), top(p)),
            kind.curb
          );
          paint(x, z, 0.035, kind.concrete, top);
        }
      }
    }
    const humps = spatial(18),
      humpList = [];
    const observedHumps = (survey?.marks || []).filter(([type]) => type === "hump");
    const allHumps = [...map.humps];
    for (const [,x,z] of observedHumps) {
      if (!allHumps.some(n => Math.hypot(n.x-x,n.z-z)<4)) allHumps.push({x,z,kind:"hump"});
    }
    for (const node of allHumps) {
      const { x, z } = node,
        pt = [x, z],
        near = grid.near([x - 0.25, z - 0.25, x + 0.25, z + 0.25]);
      const o = [...near]
        .filter((o) => o.left && o.feat.drive && contains(o.p, x, z))
        .sort((a, b) => Math.abs(a.uv(pt)[0]) - Math.abs(b.uv(pt)[0]))[0];
      if (!o) continue;
      const axis = o.axis,
        across = [-axis[1], axis[0]],
        side = o.uv(pt)[0],
        c = [x - across[0] * side, z - across[1] * side];
      if ([...humps.near([x - 1, z - 1, x + 1, z + 1])].some((h) => length(h.c, c) < 1.3)) continue;
      const half = node.kind === "hump" ? 1.65 : 0.68,
        height = node.kind === "hump" ? 0.095 : 0.066;
      const corner = (t, w) => [c[0] + axis[0] * t + across[0] * w, c[1] + axis[1] * t + across[1] * w];
      const w = o.feat.half - 0.16,
        p = [corner(-half, -w), corner(half, -w), corner(half, w), corner(-half, w)];
      const uv = (q) => [
        (q[0] - c[0]) * across[0] + (q[1] - c[1]) * across[1],
        (q[0] - c[0]) * axis[0] + (q[1] - c[1]) * axis[1]
      ];
      const lift = (q) => height * (0.5 + 0.5 * Math.cos(Math.PI * Math.min(1, Math.abs(uv(q)[1]) / half)));
      const painted = [
        [246.5, 447.2],
        [-321.3, 398.2],
        [151.5, 317.7],
        [156.1, 315.2]
      ].some((q) => length(q, pt) < 1.5) || observedHumps.some(([,x,z]) => length([x,z],pt)<4);
      const h = { p: ccw(p), box: bounds(p), c, corner, w, half, uv, lift, painted, feat: o.feat };
      humps.add(h);
      humpList.push(h);
    }
    K.surveyedCarriageway = (x,z) => {
      for (const o of grid.near([x,z,x,z])) {
        if (!o.profile || !contains(o.p,x,z)) continue;
        const clearance = o.profile === "redWalk" ? 2.05 : apronHalf[o.profile] ? 1.8 : o.feat.half;
        if (!o.left || Math.abs(o.uv([x,z])[0]) <= clearance) return true;
      }
      return false;
    };
    // A walker on a mapped lower path can pass underneath a high bridge. Unhinted
    // queries keep the upper surface for vehicles, map tools and spawn selection.
    K.roadAt = (x, z, previousGroundY = Infinity) => {
      const ceiling = previousGroundY + .8;
      let reachable = false, owner = null,
        high = -Infinity,
        priority = -Infinity;
      for (const o of grid.near([x, z, x, z])) {
        const f = o.feat,
          order = f.layer * 5 + (f.island ? 3 : f.drive ? 2 : f.tag.area ? 1 : 0);
        if ((reachable && order < priority) || !contains(o.p, x, z)) continue;
        const y = o.stepHeight ? o.stepHeight([x, z]) : f.height([x, z]);
        const candidateReachable = !f.bridge || y <= ceiling;
        if (reachable && !candidateReachable) continue;
        if (candidateReachable === reachable && (order < priority || (order === priority && y <= high))) continue;
        reachable = candidateReachable;
        priority = order;
        high = y;
        owner = f;
      }
      if (owner?.drive)
        for (const h of humps.near([x, z, x, z])) {
          if (h.feat.layer === owner.layer && contains(h.p, x, z)) high += h.lift([x, z]);
        }
      return owner ? {
        type: owner.type, surfaceY: high, bridge: !!owner.bridge,
        waterCrossing: !!(owner.waterCrossing || owner.waterCrossingAt?.([x, z]))
      } : null;
    };
    function border(piece, edge, blockers, rail) {
      const f = piece.feat,
        inset = 0.145,
        uv = piece.uv;
      for (const [s, e] of intervals(
        ...edge,
        blockers.map((q) => q.p),
        0.035
      )) {
        const a = mix(...edge, s),
          b = mix(...edge, e);
        if (length(a, b) < 0.04) continue;
        const inside = edge === piece.left ? 1 : -1;
        // Shop signs straddle the inset kerbstone and the apron. Register
        // its actual top, never a bridge deck or a raised planter.
        const streetEdge=!f.bridge && !f.waterCrossing && f.layer===0 &&
          a[0]>-1570 && a[0]<-100 && a[1]>485 && a[1]<1130;
        drape(band(a, b, 0, inset * inside), (v) => f.height(v) + 0.006, kind.curb, uv, streetEdge);
        const bottom = f.bridge ? (v) => f.deck(v) - 0.26 : flat;
        wall(a, b, bottom, f.height, kind.curb, uv);
        if (rail && pondBridge && f.adjacentBridge === pondBridge) {
          const planterHeight = (v) => f.height(v) + 0.98;
          drape(band(a, b, -0.15, 0.15), planterHeight, kind.curb);
          wall(a, b, (v) => planterHeight(v) - 0.19, planterHeight, kind.curb);
          const foliage = (v) => planterHeight(v) + 0.11;
          drape(band(a, b, -0.127, 0.127), foliage, kind.flowers);
        }
        if (rail) {
          // The outside of the bridge carries two continuous rails; stations run through way vertices.
          const lo = (v) => f.height(v) + 0.48,
            hi = (v) => f.height(v) + 1.08;
          wall(a, b, lo, (v) => lo(v) + 0.055, kind.steel);
          wall(a, b, hi, (v) => hi(v) + 0.085, kind.steel);
          drape(band(a, b, -0.043, 0.043), (v) => hi(v) + 0.085, kind.steel);
          const start = uv(a)[1],
            end = uv(b)[1];
          for (let j = Math.ceil(start / 2.35) * 2.35; j < end; j += 2.35) {
            const u = (j - start) / (end - start),
              p = mix(a, b, u),
              q = [p[0] + piece.axis[0] * 0.07, p[1] + piece.axis[1] * 0.07];
            wall(p, q, f.height, (v) => hi(v) + 0.03, kind.steel);
          }
        }
      }
    }
    const pondStripes = spatial(1), stripeLift = 0.021;
    K.pondMarkingLiftAt = (x, z) => {
      for (const stripe of pondStripes.near([x, z, x, z])) if (contains(stripe.p, x, z)) return stripeLift;
      return 0;
    };
    function crossing(piece, near) {
      const f = piece.feat;
      if (!piece.left) return;
      const nodes = [...nodeGrid.near(piece.box)].filter((n) => contains(piece.p, n.x, n.z));
      const visible = marked(f.tag) || (!f.tag.markings && f.tag.crossing !== "unmarked" && nodes.some(marked));
      if (!visible) return;
      // OSM ways sometimes only say markings=yes. Their shared carriageway node
      // can identify the actual pattern on both adjoining crossing segments.
      const wayMarkings = f.tag.markings;
      const markings = wayMarkings && wayMarkings !== "yes" ? wayMarkings :
        nodes.find(n => ["zebra:double", "ladder", "lines", "surface"].includes(n.markings))?.markings;
      const a = mix(piece.left[0], piece.right[0], 0.5),
        b = mix(piece.left[1], piece.right[1], 0.5);
      const start = piece.uv(a)[1],
        end = piece.uv(b)[1],
        half = f.tag.width ? f.half : Math.max(1.25, Math.min(2.4, f.half * 1.32));
      const roadSurfaces = near.filter(
        (o) => o.feat.drive && (o.feat.k === kind.redAsphalt || o.feat.k === kind.asphalt || o.feat.type === "service")
      );
      const marking = (p, material = kind.white, uv = uvWorld) => {
        for (const o of roadSurfaces) {
          const q = intersection(p, o.p);
          if (q.length < 3) continue;
          drape(q, (v) => o.feat.height(v) + stripeLift, material, uv);
          if (f.geeseCrossing) pondStripes.add({ p: ccw(q), box: bounds(q) });
        }
      };
      // A surface-marked crossing continues the mapped paving across the carriageway.
      if (markings === "surface") {
        if (f.tag.surface) marking(piece.p, f.k, piece.uv);
        return;
      }
      // Across the north approach the two pedestrian directions are marked
      // by staggered bars. Keep their phase across the OSM node at the median.
      if (f.geeseCrossing) {
        const period = 0.94;
        for (const side of [-1, 1]) {
          const phase = side < 0 ? 0 : period / 2;
          for (let j = Math.floor((start - phase) / period); j * period + phase < end; j++) {
            const l = Math.max(start, j * period + phase), r = Math.min(end, j * period + phase + period / 2);
            if (r <= l) continue;
            const from = mix(a, b, (l - start) / (end - start)), to = mix(a, b, (r - start) / (end - start));
            marking(band(from, to, side * 0.18, side * (half - 0.05)));
          }
        }
        return;
      }
      if (markings === "lines" || markings === "ladder") {
        for (const side of [-1, 1]) marking(band(a, b, side * half - 0.065, side * half + 0.065));
        if (markings === "lines") return;
      }
      // Surveyed endpoints include the unpainted half-gaps at the two kerbs.
      const period = f.tag.paintOnly ? (end - start) / Math.max(1, Math.round((end - start) / 0.89)) : 0.89;
      const first = f.tag.paintOnly ? start + period * 0.25 : Math.floor(start / period) * period;
      for (let station = first; station < end; station += period) {
        const l = Math.max(station, start),
          r = Math.min(station + period * 0.5, end);
        if (r - l < 0.02) continue;
        const q = mix(a, b, (l - start) / (end - start)),
          v = mix(a, b, (r - start) / (end - start));
        if (markings === "zebra:double") {
          marking(band(q, v, -half, -0.18));
          marking(band(q, v, 0.18, half));
        } else marking(band(q, v, -half, half));
      }
    }
    // The mapped junction at the west end of E14's set-down area is also a change of pavement.
    function insideForecourt(piece) {
      const f = piece.feat;
      const end = f.tag.appearance?.forecourtEnd;
      if (!end) return false;
      const mid = mix(piece.p[0], piece.p[Math.floor(piece.p.length / 2)], 0.5);
      return (mid[0] - end[0]) * (f.p[0][0] - end[0]) + (mid[1] - end[1]) * (f.p[0][1] - end[1]) > 0;
    }
    function pavementPriority(f) {
      if (f.k === kind.approachAsphalt) return 2;
      return f.k === kind.redAsphalt ? 1 : 0;
    }
    function laneLines(piece, near) {
      const f = piece.feat;
      if (
        !piece.left ||
        (!piece.profile && !f.tag.appearance?.edge && (f.tag.laneMarkings === "no" || f.type === "service" || f.type === "living_street"))
      )
        return;
      const major = ["primary", "secondary", "tertiary", "trunk", "motorway"].includes(f.type);
      const appearance = f.tag.appearance || {};
      const count = f.tag.lanes || (appearance.center || (major && !f.tag.oneway) ? 2 : 0);
      if (count < 2 && !appearance.edge && !piece.profile) return;
      const sameLayer = [...crossingGrid.near(piece.box)].filter((o) => o.feat.layer === f.layer);
      const conflict = near.filter(
        (o) =>
          o.feat !== f &&
          (o.feat.island ||
            (o.feat.drive &&
              (o.left
                ? Math.abs(dot(o.axis, piece.axis)) < 0.9
                : (!o.feat.tag.oneway || !f.tag.oneway) && o.feat.type === "service")))
      );
      const blockers = [...conflict, ...sameLayer, ...humps.near(piece.box)].map((o) => o.p);
      const line = (fraction, tint, dash, w, gaps = blockers) => {
        const a = mix(piece.left[0], piece.right[0], fraction),
          b = mix(piece.left[1], piece.right[1], fraction),
          len = length(a, b);
        if (len < 0.02) return;
        for (const [lo, hi] of intervals(a, b, gaps)) {
          if (!dash) {
            paint(mix(a, b, lo), mix(a, b, hi), w, tint, f.height, piece.uv);
            continue;
          }
          const start = piece.uv(a)[1],
            end = piece.uv(b)[1],
            span = end - start;
          if (span < 0.02) continue;
          const [period, length] = dash === "alley" ? [5.2,3.7] : dash === "short" ? [2.25, 1.16] : [7.5, 3.3];
          for (let y = Math.floor((start + lo * span) / period) * period; y < start + hi * span; y += period) {
            const s = Math.max(lo, (y - start) / span),
              e = Math.min(hi, (y + length - start) / span);
            if (s < e) paint(mix(a, b, s), mix(a, b, e), w, tint, f.height);
          }
        }
      };
      if (piece.profile) {
        const profile = piece.profile;
        const broken = profile === "whiteBroken";
        const white = broken || profile === "white", main = profile === "main" || profile === "redZone";
        if (white || main || ["yellow","gold","rose","pale"].includes(profile)) {
          const margin = .22/(2*f.half);
          const color = white ? kind.white : kind.yellow;
          line(margin,color,broken ? "alley" : false,.095);
          line(1-margin,color,broken ? "alley" : false,.095);
          if (main || profile === "pale") line(.5,kind.yellow,false,.105);
        }
        return;
      }
      if (appearance.edge === "cream") {
        const apron = insideForecourt(piece);
        const inset = 0.17 / (f.half * 2);
        // The broken edge markings continue either side of the twin zebra bars.
        const gaps = apron ? [] : blockers;
        line(inset, kind.cream, apron ? "short" : false, 0.105, gaps);
        line(1 - inset, kind.cream, apron ? "short" : false, 0.105, gaps);
        if (apron) {
          const [a, b] = piece.right;
          paint(a, b, 0.19, kind.drain, f.height, piece.uv);
        } else if (appearance.forecourtEnd) {
          line(0.565, kind.joint, false, 0.23);
        }
        return;
      }
      for (let l = 1; l < count; l++) {
        const centre = !f.tag.oneway && l === Math.floor(count / 2);
        if (centre && appearance.center === "double") {
          line(l / count - 0.14 / (f.half * 2), kind.yellow, false, 0.13);
          line(l / count + 0.14 / (f.half * 2), kind.yellow, false, 0.13);
        } else if (!centre || appearance.center !== "none")
          line(
            l / count,
            centre ? kind.yellow : kind.white,
            !centre,
            centre && f.tag.appearance?.center === "single" ? 0.105 : 0.13
          );
      }
      if (appearance.edge || count >= 4 || ["primary", "secondary"].includes(f.type)) {
        const margin = 0.23 / (f.half * 2);
        const shade = appearance.edge === "yellow" ? kind.yellow : kind.white;
        line(margin, shade, false, 0.125);
        line(1 - margin, shade, false, 0.125);
      }
    }
    function fordStones(piece) {
      const f = piece.feat,
        weir = f.tag.waterway === "weir";
      const mid = mix(piece.left[0], piece.right[0], 0.5),
        end = mix(piece.left[1], piece.right[1], 0.5);
      const start = piece.uv(mid)[1],
        finish = piece.uv(end)[1],
        span = finish - start;
      if (span <= 0.01) return;
      const at = (station, offset) => {
        const t = (station - start) / span,
          fraction = (offset / f.half + 1) * 0.5;
        return mix(mix(...piece.left, t), mix(...piece.right, t), fraction);
      };
      if (weir) {
        // Low broad crest on the downstream side of the Gapcheon crossing.
        const lower = (p) => f.waterBody.levelAt(...p) - 0.15;
        const top = (p) => f.waterBody.levelAt(...p) + 0.042;
        const sill = [at(start, -0.68), at(finish, -0.68), at(finish, 1.22), at(start, 1.22)];
        write(ccw(sill), top, kind.granite, uvWorld);
        wall(at(start, 1.22), at(finish, 1.22), lower, top, kind.granite);
      }
      const pitch = f.length / Math.max(1, Math.round(f.length / (weir ? 1.1 : 0.9)));
      for (let n = Math.floor(start / pitch); n * pitch < finish - 0.0001; n++) {
        const lo = Math.max(start, n * pitch + 0.065),
          hi = Math.min(finish, (n + 1) * pitch - 0.065);
        if (hi <= lo + 0.004) continue;
        const bevel = Math.min(0.075, (hi - lo) * 0.25),
          half = f.half;
        const ring = ccw([
          at(lo, -half + bevel),
          at(lo + bevel, -half),
          at(hi - bevel, -half),
          at(hi, -half + bevel),
          at(hi, half - bevel),
          at(hi - bevel, half),
          at(lo + bevel, half),
          at(lo, half - bevel)
        ]);
        const top = f.height;
        const low = (p) => Math.min(top(p) - 0.05, Math.max(flat(p) - 0.04, f.waterBody.levelAt(...p) - 0.29));
        write(ring, top, n % 5 === 0 ? kind.granite : kind.concrete, uvWorld);
        for (let i = 0; i < ring.length; i++) wall(ring[(i + 1) % ring.length], ring[i], low, top, kind.granite);
      }
    }
    // Only marked OSM approaches have lane arrows. Positive lateral offset is the
    // driver's right in east/south map coordinates, including on the reversed way.
    function turnArrows(f, lanes, backward) {
      if(!lanes)return;
      const directions=lanes.split("|"), road=backward ? [...f.p].reverse() : f.p;
      const laneWidth=2*f.half/f.tag.lanes;
      let endDistance=0;
      for(let j=road.length-1;j>0;j--){
        const a=road[j-1], b=road[j], len=length(a,b);
        const station=Math.max(3,10-endDistance);
        endDistance+=len;
        if(len<station+2.5)continue;
        const ux=(b[0]-a[0])/len, uz=(b[1]-a[1])/len;
        const at=(d,t)=>[b[0]+ux*(t-station)-uz*d,b[1]+uz*(t-station)+ux*d];
        const envelope=ccw([at(-f.half,-2.1),at(f.half,-2.1),at(f.half,2.1),at(-f.half,2.1)]);
        const box=bounds(envelope);
        const conflicts=[...crossingGrid.near(box),...humps.near(box),...grid.near(box)].some(o=>
          o.feat!==f && o.feat.layer===f.layer && (o.feat.drive || o.feat.crossing || o.lift) && intersection(envelope,o.p).length>=3);
        if(conflicts)continue;
        directions.forEach((turn,i)=>{
          if(!["left","right","through"].includes(turn))return;
          const center=f.half-(directions.length-i-.5)*laneWidth;
          const point=(x,z)=>at(x+center,z), y=q=>f.height(q)+.017;
          const bend=turn==="left"?-1:1;
          const tip=turn==="through" ? [[-.47,.61],[0,1.66],[.47,.61]] :
            [[bend*.31,.01],[bend*1.02,.60],[bend*.31,1.16]];
          paint(point(0,-1.55),point(0,turn==="through"?.82:.60),.24,kind.white,f.height);
          if(turn!=="through")paint(point(0,.60),point(bend*.50,.60),.25,kind.white,f.height);
          drape(tip.map(q=>point(...q)),y,kind.white);
        });
        return;
      }
    }
    for(const way of ways){
      turnArrows(way,way.tag.turnForward || (way.tag.oneway && way.tag.turnLanes),false);
      turnArrows(way,way.tag.turnBackward,true);
    }
    for (const piece of pieces) {
      const f = piece.feat,
        near = [...grid.near(piece.box)].filter((o) => o.feat !== f && o.feat.layer === f.layer);
      if (f.crossing) {
        crossing(piece, near);
        if (f.tag.paintOnly) continue;
      }
      const blockers = near.filter(
        (o) =>
          (o.feat.drive && !f.drive && !f.island) ||
          (f.drive && o.feat.drive && pavementPriority(o.feat) > pavementPriority(f)) ||
          (f.synthetic && !o.feat.synthetic && !o.feat.drive) ||
          (!f.drive && !f.island && o.feat.tag.area && !f.tag.area)
      );
      if (f.waterBody && piece.left) {
        fordStones(piece);
        continue;
      }
      if (f.type === "steps" && piece.left) {
        stairs(piece, blockers);
        continue;
      }
      const surface = f.crossing
        ? kind.block
        : f.tag.appearance?.band === "red" || (pondBridge && f.adjacentBridge === pondBridge)
          ? kind.mosaic
          : insideForecourt(piece)
            ? kind.forecourtAsphalt
            : f.k;
      // Source: campus-road-data.js (© OpenStreetMap contributors, ODbL 1.0).
      // https://www.openstreetmap.org/copyright
      // https://wiki.openstreetmap.org/wiki/Tag:surface=grass_paver
      // Mapped fact: grass_paver on three parking aisles in campus.json (W5 and E14 vicinity).
      // Cell dimensions, colours and orientation are illustrative; no photographic texture.
      // Select the visual material only: f.k, lift, roadAt and collision remain unchanged.
      const visualSurface = surface === kind.green && f.tag.surface === "grass_paver"
        ? kind.grassPaver : surface;
      const centre=piece.p[0];
      const rodeo=!piece.profile && piece.left && !f.crossing && (
        (f.tag.rodeoEastWest && centre[0]>-1120 && centre[0]<-912) ||
        (f.tag.rodeoNorthSouth && centre[1]>779 && centre[1]<923));
      const travelled = !rodeo && surface===kind.asphalt && f.drive && piece.left;
      const laneCount=f.tag.lanes || (f.tag.oneway || f.half<2.65 ? 1 : 2);
      const pavementUV=travelled ? q=>[(piece.uv(q)[0]/(2*f.half)+.5)*laneCount,laneCount] : piece.uv;
      // Hide the endpoint fan under its adjoining strips so junctions have one continuous finish.
      if (f.drive) {
        for (const other of near) {
          if (!other.feat.drive || (!piece.profile && !other.profile) ||
              pavementPriority(other.feat) !== pavementPriority(f)) continue;
          // Resolve coplanar overlaps at a side street before triangulation. The surveyed through
          // surface wins over endpoint fans and over side streets lacking a photograph here.
          if (other.rank>piece.rank || (other.rank===piece.rank && other.feat.wayId>f.wayId)) blockers.push(other);
        }
      }
      if (piece.profile && !piece.left) {
        for (const strip of grid.near(piece.box)) {
          if (strip.left && strip.feat.drive && strip.feat.layer === f.layer) blockers.push(strip);
        }
      }
      const finish = roadSkins[piece.profile] ?? kind.localRoad;
      const gutterUV = finish === kind.localRoad || finish === kind.schoolRoad ? q => {
        return [piece.uv(q)[0],f.half];
      } : piece.uv;
      for (const poly of cut(piece.p, blockers)) {
        for (const patch of rampPatches(poly, piece.ramps)) {
          if (piece.profile) drape(patch, f.height, finish, gutterUV);
          // Crossing polygons live outside the vehicle lookup grid.
          else drape(patch, f.height, rodeo?kind.rodeoPaving:travelled?kind.travelled:visualSurface,
            pavementUV, f.crossing && !f.bridge && !f.waterCrossing && f.layer===0);
        }
      }
      if (f.drive) {
        if (f.riverDeck && piece.left) for (const edge of [piece.left,piece.right]) border(piece,edge,[],true);
        const extraWidth = apronHalf[piece.profile] || (rodeo ? 4.05 : 0);
        if(piece.left && extraWidth>f.half){
          // Paving continues past the vehicle lane to the narrow shop aprons.
          const obstructions=near.filter(o=>o.feat!==f && (o.feat.drive || o.feat.crossing));
          for(const side of [-1,1]){
            const edge=side<0?piece.left:piece.right, offset=(extraWidth-f.half)*side;
            if(offset*side<=0)continue;
            const apron=[...edge, ...edge.slice().reverse().map(q=>[q[0]-piece.axis[1]*offset,q[1]+piece.axis[0]*offset])];
            // These strips lie outside roadAt. Register only the clipped
            // ground-level shoulders, leaving bridge clearance and lanes alone.
            for(const part of cut(ccw(apron),obstructions))
              drape(part,f.height,piece.profile ? finish : kind.rodeoPaving,piece.uv,
                !f.bridge && !f.waterCrossing && f.layer===0);
          }
        }else laneLines(piece, near);
        continue;
      }
      if (!piece.left || f.crossing) continue;
      if (f.tag.footway === "sidewalk" || f.bridge || f.type === "pedestrian") {
        const hidden = near.filter((o) => o.feat.drive || (!o.feat.drive && !o.feat.synthetic && !o.feat.crossing));
        for (const edge of [piece.left, piece.right]) {
          let rail = f.bridge && f.length > 7;
          if (rail && f.adjacentBridge) {
            const g = f.adjacentBridge,
              a = g.p[0],
              b = g.p[g.p.length - 1],
              q = mix(...edge, 0.5);
            const side = Math.abs(cross(a, b, q)) / length(a, b);
            rail = side > g.half + f.half * 0.85;
          }
          border(piece, edge, hidden, rail);
        }
      }
      if (f.tag.appearance?.band === "red" || (f.adjacentBridge === pondBridge && pondBridge)) {
        const innerSide = f.tag.cyclewayLeft === "lane" ? piece.left : piece.right;
        const other = innerSide === piece.left ? piece.right : piece.left;
        const edge = [mix(innerSide[0], other[0], 0.43), mix(innerSide[1], other[1], 0.43)];
        const strip = [innerSide[0], innerSide[1], edge[1], edge[0]];
        for (const q of cut(strip, blockers)) drape(q, (v) => f.height(v) + 0.008, kind.clay, piece.uv);
      }
      if (f.tag.segregated === "yes" && f.tag.cycleway) {
        const s = f.tag.cyclewayLeft === "lane" ? 0.44 : 0.56;
        const a = mix(piece.left[0], piece.right[0], s),
          b = mix(piece.left[1], piece.right[1], s);
        for (const [l, r] of intervals(
          a,
          b,
          blockers.map((q) => q.p)
        ))
          paint(mix(a, b, l), mix(a, b, r), 0.09, kind.white, f.height);
      }
    }
    if (pondBridge) {
      // Two pairs of advance crossing diamonds are offset on the opposing carriageways.
      const south = [136.9, 284.3],
        north = [110.4, 230.8],
        l = length(south, north);
      const d = [(north[0] - south[0]) / l, (north[1] - south[1]) / l],
        side = [-d[1], d[0]];
      for (const lane of [-1.5, -0.5, 0.5, 1.5]) {
        const station = lane < 0 ? 15.3 : 23.8,
          offset = lane * pondBridge.half * 0.5;
        const at = (t, u) => [
          south[0] + d[0] * (station + t) + side[0] * (offset + u),
          south[1] + d[1] * (station + t) + side[1] * (offset + u)
        ];
        const lozenge = [at(-1.55, 0), at(0, 0.45), at(1.55, 0), at(0, -0.45)];
        for (let j = 0; j < 4; j++) paint(lozenge[j], lozenge[(j + 1) % 4], 0.13, kind.white, pondBridge.height);
      }
    }
    // Close exposed terrain only where independent road and sidewalk
    // outlines leave a gap. Include these ground-level fills in the walk
    // mesh so the feet of street fixtures sit on the submitted pavement.
    for(const strip of survey?.vergeStrips || []){
      const box=bounds(strip);
      if(!overlaps(box,D.bounds))continue;
      const surfaces=[...grid.near(box),...crossingGrid.near(box)].filter(o=>o.feat.layer===0);
      if(!surfaces.some(o=>o.profile==="main") ||
         !surfaces.some(o=>o.feat.tag.footway==="sidewalk" && !o.feat.synthetic))continue;
      for(const patch of cut(ccw(strip.slice()),surfaces))
        drape(patch,q=>flat(q)+pad,kind.localRoad,()=>[0,3],true);
    }
    // Original stencil atlas, shared by every road sector. Source positions and bearings are
    // estimated on the ground plane of each panorama; only the surveyed spots receive decals.
    const surveyedCorners = [];
    for (const [surface, outline] of survey?.corners || []) {
      const finish = surface === "asphalt" ? kind.localRoad : kind.setts;
      const uv = surface === "asphalt" ? () => [0,3] : uvWorld;
      drape(outline,q=>flat(q)+pad+.011,finish,uv);
      surveyedCorners.push(outline);
    }
    if(K.tier!=="low")surveyedBoundaryJoints(surveyedCorners,paint,kind.joint,q=>flat(q)+pad+.012);
    const stencils = {
      "30": [0,1.45,2.7], outline30: [1,1.55,2.8], elder: [2,2.12,4.0],
      child: [3,2.12,4.0], hatch: [4,3.05,2.8], lid: [5,.69,.69], arrow: [6,.85,2.5]
    };
    for (const [type,x,z,bearing] of survey?.marks || []) {
      if (type === "hump") continue;
      const angle=bearing*Math.PI/180, forward=[Math.sin(angle),-Math.cos(angle)], right=[-forward[1],forward[0]];
      const at=(u,v)=>[x+right[0]*u+forward[0]*v,z+right[1]*u+forward[1]*v];
      const rect=(w,l)=>[at(-w/2,-l/2),at(w/2,-l/2),at(w/2,l/2),at(-w/2,l/2)];
      const top=q=>flat(q)+pad+.023;
      if (type === "lid") {
        const [tile,w,l]=stencils[type];
        drape(rect(w,l),top,kind.stencil,q=>{
          const d=[q[0]-x,q[1]-z];
          return [(tile%4+.5+dot(d,right)/w)/4,
            1-(Math.floor(tile/4)*256+128-dot(d,forward)/l*192)/512];
        });
        if(K.tier!=="low")surveyedLidRings(at,q=>top(q)+.004,drape,kind.steel);
      } else if (type === "stone") {
        if(K.tier==="low"){
          const shape=rect(.43,1.34), stoneTop=q=>top(q)+.34;
          drape(shape,stoneTop,kind.steel);
          shape.forEach((q,i)=>wall(q,shape[(i+1)%4],top,stoneTop,kind.steel));
        }else surveyedStoneStop(at,top,drape,wall,kind.stone);
      } else if (type === "bay") {
        // The ends of the transverse parking dividers meet the painted edge of the alley.
        paint(at(-1.04,0),at(1.5,0),.095,kind.white,top);
        if(K.tier!=="low")surveyedBayCaps(at,paint,kind.white,top);
      } else if (type === "grate") {
        if(K.tier==="low"){
          drape(rect(.36,.58),top,kind.drain,q=>[0,(q[0]-x)*forward[0]+(q[1]-z)*forward[1]]);
          const rim=q=>top(q)+.004;
          for(const u of [-.18,0,.18])
            drape([at(u-.013,-.29),at(u+.013,-.29),at(u+.013,.29),at(u-.013,.29)],rim,kind.steel);
          for(const v of [-.29,.29])
            drape([at(-.193,v-.013),at(.193,v-.013),at(.193,v+.013),at(-.193,v+.013)],rim,kind.steel);
        }else surveyedGrate(at,top,drape,{recess:kind.asphalt,steel:kind.steel});
      } else {
        const [tile,w,l]=stencils[type];
        drape(rect(w,l),top,kind.stencil,q=>{
          const d=[q[0]-x,q[1]-z];
          return [(tile%4+.5+dot(d,right)/w)/4,
            1-(Math.floor(tile/4)*256+128-dot(d,forward)/l*192)/512];
        });
      }
    }
    const surveyedJunctions = [];
    for (const [pattern,x,z,r] of survey?.junctions || []) {
      const brick = pattern === "brick";
      const outline = brick ? [[x-r,z-r],[x+r,z-r],[x+r,z+r],[x-r,z+r]] :
        Array.from({length:32},(_,i)=>{
          const angle=i*Math.PI/16;return [x+r*Math.cos(angle),z+r*Math.sin(angle)];
        });
      drape(outline,q=>flat(q)+pad+.019,brick ? kind.rose : pattern === "rings" ? kind.rings : kind.plaza,q=>[q[0]-x,q[1]-z]);
      surveyedJunctions.push(outline);
    }
    if(K.tier!=="low")surveyedBoundaryJoints(surveyedJunctions,paint,kind.joint,q=>flat(q)+pad+.020);
    for (const h of humpList) {
      const { half, w, corner } = h;
      for (let i = 0; i < 8; i++) {
        const l = half * (i / 4 - 1),
          r = half * ((i + 1) / 4 - 1);
        drape(
          [corner(l, -w), corner(r, -w), corner(r, w), corner(l, w)],
          (p) => h.feat.height(p) + h.lift(p) + 0.018,
          h.painted ? kind.speedPaint : h.feat.k,
          h.uv
        );
      }
    }
    // OSM tactile_paving=yes on lowered kerb nodes (campus-road-data.js).
    // © OpenStreetMap contributors, ODbL 1.0: https://www.openstreetmap.org/copyright
    // https://wiki.openstreetmap.org/wiki/Key:tactile_paving
    // The 1.7 x 0.52 m yellow warning strip is an illustrative size and colour,
    // not a measured campus detail. Clip it to the existing raised pavement.
    // No changes to ramp height, roadAt, collision or walk-height calculations.
    function tactileFootprint(node, near) {
      const pt = [node.x, node.z];
      const candidates = near.filter(o => o.left && o.ramps?.includes(node) &&
        !o.feat.drive && !o.feat.bridge && !o.feat.crossing &&
        o.feat.type !== "steps" && o.feat.lift > 0.07);
      // A segment's bounding box can be near the kerb without its actual
      // pavement being near it. Rank only strips with a real polygon overlap.
      const options = [];
      for (const o of candidates) {
        const a = [pt[0] - o.axis[0] * 0.85, pt[1] - o.axis[1] * 0.85],
          b = [pt[0] + o.axis[0] * 0.85, pt[1] + o.axis[1] * 0.85];
        const strip = ccw(band(a, b, -0.26, 0.26));
        const overlap = intersection(strip, o.p);
        if (overlap.length < 3 || !overlap.some((p, i) =>
          i > 1 && Math.abs(cross(overlap[0], overlap[i - 1], p)) > 1e-7)) continue;
        options.push({ o, strip, score: (contains(o.p, ...pt) ? 0 : 10) + Math.abs(o.uv(pt)[0]) });
      }
      options.sort((a, b) => a.score - b.score);
      if (!options.length) return [];
      const { o, strip } = options[0], f = o.feat;
      const blockers = near.filter(q => q.feat !== f && q.feat.layer === f.layer &&
        (q.feat.drive || (f.synthetic && !q.feat.synthetic && !q.feat.drive) ||
         (!f.island && q.feat.tag.area && !f.tag.area)));
      const patches = [];
      // A warning strip can cross a bend or a mesh seam. Use the same feature's
      // adjacent pieces, but subtract previous patches to avoid double paint.
      for (const host of candidates.filter(q => q.feat === f)) {
        const part = intersection(strip, host.p);
        if (part.length < 3) continue;
        for (const p of cut(ccw(part), blockers.concat(patches.map(q => ({ p: q.poly }))))) {
          if (!p.some((v, i) => i > 1 && Math.abs(cross(p[0], p[i - 1], v)) > 1e-7)) continue;
          patches.push({ poly: ccw(p), host, uv: o.uv });
        }
      }
      return patches;
    }
    for (const node of tactiles) {
      for (const { poly, host, uv } of tactileFootprint(node, [...grid.near(node.box)]))
        for (const patch of rampPatches(poly, host.ramps))
          drape(patch, (p) => host.feat.height(p) + 0.014, kind.tactile, uv);
    }
    // The west access road continues around the woods. Only the surveyed straight has this cross section.
    for (const road of ways) {
      const path = road.tag.yellowKerbedSection;
      if (!path) continue;
      for (let i = 1; i < path.length; i++) {
        const a = path[i - 1],
          b = path[i];
        paint(a, b, 0.105, kind.yellow, road.height);
        for (const side of [-1, 1]) {
          const edge = side * (road.half - 0.22);
          drape(band(a, b, edge - 0.06, edge + 0.06), (p) => road.height(p) + 0.014, kind.yellow);
          const kerb = band(a, b, side * road.half, side * (road.half + 0.18));
          const top = (p) => flat(p) + 0.15;
          drape(kerb, top, kind.curb);
          wall(kerb[0], kerb[1], flat, top, kind.curb);
        }
      }
    }
    for (const k of map.kerbs) {
      const elevated = k.kerb === "raised",
        lift = elevated ? 0.145 : pad + 0.005;
      for (let i = 1; i < k.p.length; i++) {
        const a = k.p[i - 1],
          b = k.p[i];
        if (length(a, b) < 0.05) continue;
        const y = (p) => flat(p) + lift,
          outline = band(a, b, -0.075, 0.075);
        drape(outline, y, kind.curb);
        if (elevated) wall(outline[0], outline[1], flat, y, kind.curb);
      }
    }
    // The main gate has two separate, rounded hedges along the planted end of the island.
    function gardenHedge({ p: [a, b], width, height }) {
      const len = length(a, b),
        dx = (b[0] - a[0]) / len,
        dz = (b[1] - a[1]) / len;
      const radius = width / 2;
      function ring(scale) {
        const points = [];
        for (const end of [0, 1])
          for (let j = 0; j <= 7; j++) {
            const angle = (end - 0.5) * Math.PI + (j * Math.PI) / 7,
              along = Math.cos(angle) * radius * scale;
            const across = Math.sin(angle) * radius * scale,
              origin = end === 0 ? b : a;
            points.push([origin[0] + dx * along - dz * across, origin[1] + dz * along + dx * across]);
          }
        return points;
      }
      let lower = ring(0.77),
        base = 0.17;
      for (const [size, rise] of [
        [0.99, 0.36],
        [1, 0.61],
        [0.89, 0.84],
        [0.65, 0.96]
      ]) {
        const upper = ring(size),
          top = 0.17 + height * rise;
        for (let i = 0; i < upper.length; i++) {
          const j = (i + 1) % upper.length,
            face = [lower[i], lower[j], upper[j], upper[i]];
          write(ccw(face), (p) => flat(p) + (p === upper[i] || p === upper[j] ? top : base), kind.hedge, uvWorld);
        }
        lower = upper;
        base = top;
      }
      drape(lower, (p) => flat(p) + base, kind.hedge);
    }
    // At the gate the kerb of the mapped island curves into the carriageway.
    // Follow that kerb on the two yellow-edged approaches wherever it covers the nominal road edge.
    for (const a of map.areas.filter((a) => a.t === "traffic_island")) {
      const outline = ccw(a.p.slice());
      if (a.garden) {
        const lawn = ccw(a.garden.p.slice());
        drape(lawn, (p) => flat(p) + 0.165, kind.green);
        for (let i = 0; i < lawn.length; i++) {
          drape(band(lawn[i], lawn[(i + 1) % lawn.length], -0.095, 0.045), (p) => flat(p) + 0.18, kind.curb);
        }
        for (const hedge of a.garden.hedges) gardenHedge(hedge);
      }
      for (let i = 0; i < outline.length; i++) {
        const u = outline[i],
          v = outline[(i + 1) % outline.length];
        if (length(u, v) < 0.08) continue;
        const stripe = band(u, v, -0.31, -0.17);
        for (const o of grid.near(bounds(stripe))) {
          if (!o.left || o.feat.tag.appearance?.edge !== "yellow") continue;
          const q = intersection(stripe, o.p);
          if (q.length > 2) drape(q, (p) => o.feat.height(p) + 0.018, kind.yellow);
        }
      }
    }
    for (const a of map.areas.filter((a) => a.t === "grass_median")) {
      const outline = ccw(a.p.slice()),
        inset = (amount) => {
          let q = outline;
          for (let i = 0; i < outline.length; i++) {
            const u = outline[i],
              v = outline[(i + 1) % outline.length];
            q = clip(q, (p) => cross(u, v, p) - amount * length(u, v));
          }
          return q;
        };
      for (let i = 0; i < outline.length; i++) {
        const u = outline[i],
          v = outline[(i + 1) % outline.length];
        drape(band(u, v, -0.04, 0.12), (p) => flat(p) + 0.155, kind.curb);
        drape(band(u, v, -0.28, -0.16), (p) => flat(p) + 0.057, kind.yellow);
      }
      const top = inset(0.175);
      if (top.length > 2) {
        const y = (p) => flat(p) + 0.36;
        drape(top, y, kind.hedge);
        for (let i = 0; i < top.length; i++)
          wall(top[i], top[(i + 1) % top.length], (p) => flat(p) + 0.14, y, kind.hedge);
      }
    }
    const finePaint = new Set([kind.curb, kind.white, kind.yellow, kind.cream, kind.tactile,
      kind.drain, kind.joint, kind.steel, kind.stencil]);
    for (const [sector, b] of chunks) {
      if (!b.index.length) continue;
      const g = new T.BufferGeometry();
      g.setAttribute("position", new T.Float32BufferAttribute(b.position, 3));
      g.setAttribute("course", new T.Float32BufferAttribute(b.course, 2));
      g.setAttribute("pavement", new T.Uint8BufferAttribute(b.pavement, 1));
      g.setAttribute(
        "normal",
        new T.Int8BufferAttribute(
          Int8Array.from(b.normal, (n) => Math.round(n * 127)),
          3,
          true
        )
      );
      g.setAttribute(
        "color",
        new T.Uint8BufferAttribute(
          Uint8Array.from(b.color, (v) => Math.round(v * 255)),
          3,
          true
        )
      );
      let coarseCount = b.index.length;
      if (K.tier === "low") {
        // Keep broad road surfaces first in the same index buffer. Subpixel paint and kerb
        // details can then be skipped on distant sectors without a second mesh or draw.
        const base = [], fine = [];
        for (let i=0;i<b.index.length;i+=3) {
          const dst = finePaint.has(b.pavement[b.index[i]]) ? fine : base;
          dst.push(b.index[i],b.index[i+1],b.index[i+2]);
        }
        coarseCount = base.length;
        g.setIndex(base.concat(fine));
      } else g.setIndex(b.index);
      g.computeBoundingBox();
      g.computeBoundingSphere();
      const mesh = new T.Mesh(g, sector.startsWith("district-") ? districtMaterial : material);
      if (coarseCount < b.index.length) {
        mesh.onBeforeRender = (renderer,scene,camera) => {
          const limit = Math.max(140,renderer.domElement.height*camera.projectionMatrix.elements[5]*.13);
          if (g.boundingBox.distanceToPoint(camera.position)>limit) g.setDrawRange(0,coarseCount);
        };
        // Spatial queries outside the render pass still see the entire mapped surface.
        mesh.onAfterRender = () => g.setDrawRange(0,Infinity);
      }
      mesh.name = "road-surface-" + sector;
      mesh.receiveShadow = true;
      K.scene.add(mesh);
    }
  };
})();
