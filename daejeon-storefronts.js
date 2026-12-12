/* Nearby street-facing signs from the public commercial district snapshot.
   shops 레이어: 소상공인시장진흥공단 상가(상권)정보 대전 전체(tools/build_daejeon_shops.py, content/daejeon/shops).
   1층 간판은 가게 띠에, 2~8층 가게는 그 층 창 띠에 밝은 창문 시트처럼 붙인다. ?shops=off 는 옛 KoreaWorld 목록. */
(() => {
  "use strict";

  const ink = ["#6d302a","#25514d","#30577c","#484264","#77472e","#3a494b"];
  const cellWidth = 256, cellHeight = 64, columns = 4;
  const interval = 230;

  function create(K, parent, fontURL) {
    // 데스크톱은 가까운 실제 상호 128개(반경 130 m), 휴대폰은 24개(82 m)
    const T = K.T, capacity = K.mobile ? 24 : 128, radius = K.mobile ? 82 : 130, rows = Math.ceil(capacity / columns);
    const canvas = Object.assign(document.createElement("canvas"), {
      width: columns * cellWidth, height: rows * cellHeight
    });
    const ctx = canvas.getContext("2d");
    const texture = new T.CanvasTexture(canvas);
    texture.colorSpace = T.SRGBColorSpace;
    texture.generateMipmaps = true;
    texture.minFilter = T.LinearMipmapLinearFilter;
    const geometry = new T.BufferGeometry();
    const xyz = new Float32Array(capacity * 12), uv = new Float32Array(capacity * 8);
    const triangles = new Uint16Array(capacity * 6);
    for (let i=0; i<capacity; i++) {
      const start = i * 4;
      triangles.set([start,start+2,start+1,start,start+3,start+2],i*6);
    }
    geometry.setAttribute("position",new T.BufferAttribute(xyz,3).setUsage(T.DynamicDrawUsage));
    geometry.setAttribute("uv",new T.BufferAttribute(uv,2).setUsage(T.DynamicDrawUsage));
    geometry.setIndex(new T.BufferAttribute(triangles,1));
    const material = new T.MeshBasicMaterial({map:texture,alphaTest:.35});
    const mesh = new T.Mesh(geometry,material);
    mesh.name = "daejeon-street-signs";
    mesh.frustumCulled = false;
    mesh.visible = false;
    mesh.userData.names = [];
    parent.add(mesh);
    let current = "", nextUpdate = 0, loadedFont = "";
    // 칸 다시 쓰기를 줄이려고 간판 id → 칸 번호를 기억한다.
    let slotOf = new Map();
    if (fontURL && typeof FontFace === "function") {
      new FontFace("DaejeonSigns", "url(" + fontURL + ")", {weight:"700"}).load().then(font => {
        document.fonts.add(font);
        loadedFont = "DaejeonSigns, ";
        current = null;
        slotOf = new Map();
      }).catch(() => {});
    }

    // i: 사각형 번호, cell: 글자 그림 칸 번호
    function writeBoard({sign,y},i,cell,draw) {
      const {p,n,w,name,c,f} = sign;
      const [nx,nz] = n, dx = -nz * w/2, dz = nx * w/2;
      const depth = sign.label ? .24 : .18;
      const x = p[0] + nx*depth, z = p[1] + nz*depth;
      const half = sign.height ? sign.height / 2 : f > 1 ? Math.max(.22,Math.min(.36,w*.15)) : Math.max(.25,Math.min(.45,w*.185));
      xyz.set([
        x-dx,y-half,z-dz, x+dx,y-half,z+dz,
        x+dx,y+half,z+dz, x-dx,y+half,z-dz
      ],i*12);
      const col = cell % columns, row = Math.floor(cell / columns);
      const left = col * cellWidth, top = row * cellHeight;
      // Inset each UV a pixel to keep adjacent cards from bleeding together.
      const crop = sign.vertical ? 120 : 1;
      const u = (left+crop)/canvas.width, v = 1-(top+1)/canvas.height;
      const right = (left+cellWidth-crop)/canvas.width, bottom = 1-(top+cellHeight-1)/canvas.height;
      uv.set([right,bottom,u,bottom,u,v,right,v],i*8);
      if (!draw) return;
      if (sign.label) {
        ctx.clearRect(left,top,cellWidth,cellHeight);
        if (!sign.lettering || sign.background) {
          ctx.fillStyle = "#222628";
          ctx.fillRect(left,top,cellWidth,cellHeight);
          ctx.fillStyle = sign.background || ink[c] || ink[5];
          ctx.fillRect(left+3,top+3,cellWidth-6,cellHeight-6);
        }
        ctx.fillStyle = sign.lettering || "#f4eee0";
        ctx.textBaseline = "middle";
        ctx.textAlign = "center";
        ctx.font = (sign.vertical ? "bold 8px " : sign.ink ? "bold 48px " : "bold 32px ") + loadedFont +
          "'Malgun Gothic', 'Noto Sans CJK KR', 'Apple SD Gothic Neo', sans-serif";
        if (sign.vertical) {
          const letters=Array.from(sign.label);
          for (const [line,letter] of letters.entries())
            ctx.fillText(letter,left+cellWidth/2,top+(line+.5)*cellHeight/letters.length,cellWidth-2*crop);
        } else if (sign.lines) {
          ctx.font="bold 18px "+loadedFont+"'Malgun Gothic', 'Noto Sans CJK KR', sans-serif";
          for (const [line,label] of sign.lines.entries())
            ctx.fillText(label,left+cellWidth/2,top+(line+.5)*cellHeight/sign.lines.length,cellWidth-18);
        } else if (sign.colors) {
          const segments=sign.colors.map(([text,color])=>({text,color,width:ctx.measureText(text).width}));
          const total=segments.reduce((sum,part)=>sum+part.width,0);
          const scale=Math.min(1,(cellWidth-18)/total);
          let x=left+(cellWidth-total*scale)/2;
          ctx.textAlign="left";
          for (const {text,color,width} of segments) {
            ctx.fillStyle=color;
            ctx.fillText(text,x,top+cellHeight/2+1,width*scale);
            x+=width*scale;
          }
        } else ctx.fillText(sign.label || name,left+cellWidth/2,top+cellHeight/2+1,cellWidth-18);
        return;
      }

      if (f > 1) {
        // 위층 창문 시트: 밝은 바탕에 업종 색 글자
        ctx.fillStyle = ink[c] || ink[5];
        ctx.fillRect(left,top,cellWidth,cellHeight);
        ctx.fillStyle = "#f3f0e7";
        ctx.fillRect(left+4,top+4,cellWidth-8,cellHeight-8);
        ctx.fillStyle = ink[c] || ink[5];
      } else {
        ctx.fillStyle = "#222628";
        ctx.fillRect(left,top,cellWidth,cellHeight);
        ctx.fillStyle = ink[c] || ink[5];
        ctx.fillRect(left+3,top+3,cellWidth-6,cellHeight-6);
        ctx.fillStyle = "#f4eee0";
      }
      ctx.textBaseline = "middle";
      ctx.textAlign = "center";
      ctx.font = "bold 32px " + loadedFont + "'Malgun Gothic', 'Noto Sans CJK KR', 'Apple SD Gothic Neo', sans-serif";
      ctx.fillText(name,left+cellWidth/2,top+cellHeight/2+1,cellWidth-18);
    }

    function update(pos, tiles, now) {
      if (now < nextUpdate) return;
      nextUpdate = now + interval;
      const nearby = [];
      for (const tile of tiles.values()) for (const board of tile.storefronts || []) {
        const dx = board.sign.p[0]-pos.x, dz = board.sign.p[1]-pos.z;
        const distance = dx*dx+dz*dz;
        if (distance <= (board.sign.landmark ? 160*160 : radius*radius)) nearby.push({board,distance});
      }
      nearby.sort((a,b) => a.distance-b.distance || a.board.sign.id.localeCompare(b.board.sign.id));
      const chosen = nearby.slice(0,capacity).map(o => o.board);
      const token = chosen.map(o => o.sign.id).sort().join("|");
      if (token === current) return;
      current = token;
      // 이미 그려 둔 간판은 같은 칸을 쓰고, 새 간판만 빈 칸에 그린다.
      const keep = new Map(), free = [];
      for (const o of chosen) if (slotOf.has(o.sign.id)) keep.set(o.sign.id, slotOf.get(o.sign.id));
      const used = new Set(keep.values());
      for (let i = 0; i < capacity; i++) if (!used.has(i)) free.push(i);
      const order = [];
      let fresh = 0;
      for (const o of chosen) {
        const old = keep.get(o.sign.id);
        order.push({o, cell: old ?? free[fresh++], draw: old === undefined});
      }
      slotOf = new Map(order.map(({o, cell}) => [o.sign.id, cell]));
      order.forEach(({o, cell, draw}, i) => writeBoard(o, i, cell, draw));
      geometry.getAttribute("position").needsUpdate = true;
      geometry.getAttribute("uv").needsUpdate = true;
      geometry.setDrawRange(0,chosen.length*6);
      texture.needsUpdate = true;
      mesh.userData.names = chosen.map(o => o.sign.name);
      mesh.visible = chosen.length > 0;
    }
    return {update};
  }

  function attach(signs, buildings, hAt) {
    const byId = new Map(buildings.map(b => [b.b.id,b]));
    const result = [];
    for (const sign of signs) {
      const building = byId.get(sign.b);
      // Hand-built models (daejeon-dunsan.js) carry their own signage.
      if (!building || building.model) continue;
      const review = building.review;
      if (review) {
        if (review.board?.id === sign.id || review.profile.hiddenSigns?.includes(sign.id)) continue;
        // New shop data can carry different IDs. Do not paint over a measured elevation.
        if (review.faces.some(({edge:e}) => Math.abs((sign.p[0]-e.x)*e.nx+(sign.p[1]-e.z)*e.nz)<.3 &&
            sign.n[0]*e.nx+sign.n[1]*e.nz>.95)) continue;
      }
      const ground = hAt(...sign.p);
      const floors = Math.max(1,building.floors || building.b.fl || Math.round(building.b.h/3.3));
      const floorHeight = building.groundH || building.b.h/floors;
      let y;
      if (sign.f > 1) {
        // 위층 가게: 그 층 창 띠 가운데쯤
        if (sign.f > floors) continue;
        const upper = (building.top - ground - floorHeight) / Math.max(1, floors - 1);
        y = ground + floorHeight + (sign.f - 2 + .45) * upper;
        if (!(upper > 2.2) || y > building.top - .9) continue;
      } else y = Math.min(building.top-.52,ground+Math.max(2.55,floorHeight*.815));
      if (Number.isFinite(y) && y >= ground+1.9) result.push({sign,y});
    }
    for (const building of buildings) {
      const review = building.review, board = review?.board;
      if (!board) continue;
      const front = review.faces[0].edge;
      const along = front.length*(board.position ?? .5);
      const p = [front.x+front.ux*along,front.z+front.uz*along];
      const y = Math.min(building.top-.1,(building.grade ?? building.top-building.b.h)+board.aboveGround);
      if (Number.isFinite(y)) result.push({sign:{...board,b:building.b.id,name:board.label,w:board.width,
        p,n:[front.nx,front.nz]},y});
    }
    return result;
  }

  // 상가정보 전체판 타일 레이어. 타일 로드가 건물을 짓기 전에 기다린다(daejeon-city.js).
  let shopIndex = null;
  if (new URLSearchParams(location.search).get("shops") !== "off") (window.KaistDaejeonLayers = window.KaistDaejeonLayers || []).push({
    name: "shops",
    async load({key, root}) {
      if (!shopIndex) shopIndex = fetch(new URL("shops/index.json", root)).then(r => r.ok ? r.json() : null)
        .then(i => i && {...i, set: new Set(i.keys)}).catch(() => null);
      const index = await shopIndex;
      // 자료 없는 타일은 빈 목록(옛 목록으로 돌아가지 않게)
      if (!index) return null;
      if (!index.set.has(key)) return {s: []};
      return fetch(new URL("shops/" + key + ".json?v=" + index.version, root)).then(r => r.ok ? r.json() : null);
    },
    build() { return null; }
  });

  window.KaistDaejeonStorefronts = {create,attach};
})();
