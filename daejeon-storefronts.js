/* Nearby street-facing signs from the public commercial district snapshot. */
(() => {
  "use strict";

  const ink = ["#6d302a","#25514d","#30577c","#484264","#77472e","#3a494b"];
  const cellWidth = 256, cellHeight = 64, columns = 4;
  const radius = 82, interval = 230;

  function create(K, parent, fontURL) {
    const T = K.T, capacity = K.mobile ? 16 : 32, rows = Math.ceil(capacity / columns);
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
    if (fontURL && typeof FontFace === "function") {
      new FontFace("DaejeonSigns", "url(" + fontURL + ")", {weight:"700"}).load().then(font => {
        document.fonts.add(font);
        loadedFont = "DaejeonSigns, ";
        current = null;
      }).catch(() => {});
    }

    function writeBoard({sign,y},i) {
      const {p,n,w,name,c} = sign;
      const [nx,nz] = n, dx = -nz * w/2, dz = nx * w/2;
      const offset = sign.label ? .23 : .18;
      const x = p[0] + nx*offset, z = p[1] + nz*offset;
      const half = (sign.height ? sign.height/2 : Math.max(.25,Math.min(.45,w*.185)));
      xyz.set([
        x-dx,y-half,z-dz, x+dx,y-half,z+dz,
        x+dx,y+half,z+dz, x-dx,y+half,z-dz
      ],i*12);
      const col = i % columns, row = Math.floor(i / columns);
      const left = col * cellWidth, top = row * cellHeight;
      // Inset each UV a pixel to keep adjacent cards from bleeding together.
      const crop=sign.vertical ? 120 : 1;
      const u = (left+crop)/canvas.width, v = 1-(top+1)/canvas.height;
      const right = (left+cellWidth-crop)/canvas.width, bottom = 1-(top+cellHeight-1)/canvas.height;
      uv.set([right,bottom,u,bottom,u,v,right,v],i*8);

      ctx.clearRect(left,top,cellWidth,cellHeight);
      if (!sign.lettering) {
        ctx.fillStyle = "#222628";
        ctx.fillRect(left,top,cellWidth,cellHeight);
        ctx.fillStyle = sign.background || ink[c] || ink[5];
        ctx.fillRect(left+3,top+3,cellWidth-6,cellHeight-6);
      }
      ctx.fillStyle = sign.lettering || "#f4eee0";
      ctx.textBaseline = "middle";
      ctx.textAlign = "center";
      ctx.font = (sign.vertical ? "bold 8px " : "bold 32px ") + loadedFont +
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
    }

    function update(pos, tiles, now) {
      if (now < nextUpdate) return;
      nextUpdate = now + interval;
      const nearby = [];
      for (const tile of tiles.values()) for (const board of tile.storefronts || []) {
        const dx = board.sign.p[0]-pos.x, dz = board.sign.p[1]-pos.z;
        const distance = dx*dx+dz*dz;
        const visibleRadius = board.sign.landmark ? 160 : radius;
        if (distance <= visibleRadius*visibleRadius) nearby.push({board,distance});
      }
      nearby.sort((a,b) => a.distance-b.distance || a.board.sign.id.localeCompare(b.board.sign.id));
      const chosen = nearby.slice(0,capacity).map(o => o.board);
      const token = chosen.map(o => o.sign.id).sort().join("|");
      if (token === current) return;
      current = token;
      chosen.forEach(writeBoard);
      geometry.getAttribute("position").needsUpdate = true;
      geometry.getAttribute("uv").needsUpdate = true;
      geometry.setDrawRange(0,chosen.length*6);
      texture.needsUpdate = true;
      mesh.userData.names = chosen.map(o => o.sign.name);
      mesh.visible = chosen.length > 0;
    }
    return {update};
  }

  function attach(signs = [], buildings, hAt) {
    const byId = new Map(buildings.map(b => [b.b.id,b]));
    const result = [];
    const choices = [...signs];
    for (const building of buildings) {
      const landmark = window.KaistDaejeonPhotoFacades?.[building.b.id]?.sign;
      if (landmark?.landmark) choices.push({id:landmark.id,b:building.b.id,
        name:landmark.label,p:building.b.c,n:[0,0],w:landmark.width,c:5});
    }
    for (let sign of choices) {
      const building = byId.get(sign.b);
      if (!building) continue;
      const photo = window.KaistDaejeonPhotoFacades?.[sign.b];
      if (photo?.hiddenSigns?.includes(sign.id)) continue;
      const reviewed = photo?.sign;
      const front = reviewed?.id===sign.id && window.KaistDaejeonPhotoFront(building.b.p,photo);
      if (front) {
        const along = front.length*(reviewed.position ?? .5);
        sign = {...sign,...reviewed,w:reviewed.width,
          p:[front.x+front.ux*along,front.z+front.uz*along],n:[front.nx,front.nz]};
      } else if (reviewed?.landmark && sign.id===reviewed.id) continue;
      const ground = hAt(...sign.p);
      const floorHeight = building.b.h/Math.max(1,building.floors || building.b.fl || 1);
      const y = Math.min(building.top-.52,(front ? (building.grade ?? building.top-building.b.h)+reviewed.aboveGround :
        ground+Math.max(2.55,floorHeight*.815)));
      if (Number.isFinite(y) && y >= ground+1.9) result.push({sign,y});
    }
    return result;
  }

  window.KaistDaejeonStorefronts = {create,attach};
})();
