// Bounded loader for the 500 m city tile manifest. Creating a stream is opt-in.
(() => {
  "use strict";

  const CELL = 32;
  const WINDOW_CROSSING_METRES = 24;
  const NEAR_ENTER_METRES = 180, NEAR_LEAVE_METRES = 220;
  // These adjoining Giseong-dong road faces dip below the rendered DEM at its triangle edges.
  const terrainFittedRoads = new Set(["kr:r:62:304:0","kr:r:63:304:0"]);
  // KoreaWorld SKRB roof IDs are inferred from use, height and position.
  const roofPalette = [null,0x4a7866,0x5c8775,0x8a8d8f,0xa6a8aa,0x5c6066,0x8c5542,0xa89982,
    0x32363c,0x4d6073,0x9aa3ad,0x3b6998,0x4f6f55,0x736e68,0xb5b0a7,0x61443a];
  const roofColors = {housing:0xb39c89, apartment:0xc1c4ba, shop:0xbaafa1, civic:0xa9bac1, utility:0x9ba6ab};
  const cellKey = (x,z) => Math.floor(x/CELL)+","+Math.floor(z/CELL);
  function contains(ring,x,z) {
    let inside=false;
    for(let i=0,j=ring.length-1;i<ring.length;j=i++){
      const a=ring[i],b=ring[j];
      if((a[1]>z)!==(b[1]>z) && x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])inside=!inside;
    }
    return inside;
  }

  const roadVisible = (road, fine) => fine || ["motorway","primary","secondary"].includes(road.t);

  // Source polylines often end at the same surveyed vertex in adjacent tiles.
  // A butt-ended ribbon leaves one wedge on the outside of a turn. Fill it only
  // when both visible source roads touch exactly and have the same grade flags.
  function roadJoins(T, tiles, heightAt, mask, material, terrain) {
    const ends=new Map();
    for(const tile of tiles){
      if(!tile.mesh)continue;
      for(const road of tile.chunk.r){
        if(!roadVisible(road,tile.lod==="near") || road.p.length<2)continue;
        const half=road.tags.width/2;
        if(!(half>0))continue;
        const fitTerrain=terrain?.drapeTriangle && terrainFittedRoads.has(road.sourceId || road.id);
        for(const [i,j] of [[0,1],[road.p.length-1,road.p.length-2]]){
          const at=road.p[i],next=road.p[j],dx=next[0]-at[0],dz=next[1]-at[1];
          if((dx===0 && dz===0) || mask.coversPoint?.(at))continue;
          const key=at[0]+","+at[1]+":"+(road.sourceFlags||0);
          if(!ends.has(key))ends.set(key,{at,arms:[],fitTerrain:false});
          const end=ends.get(key);
          end.arms.push({angle:Math.atan2(dz,dx),half});
          if(fitTerrain)end.fitTerrain=true;
        }
      }
    }
    const positions=[],colors=[],color=new T.Color(0x656b70);
    function emit(x,y,z){positions.push(x,y+.07,z);colors.push(color.r,color.g,color.b);}
    for(const {at,arms,fitTerrain} of ends.values()){
      if(arms.length<2)continue;
      arms.sort((a,b)=>a.angle-b.angle);
      for(let i=0;i<arms.length;i++){
        const a=arms[i],b=arms[(i+1)%arms.length];
        const arc=b.angle-a.angle+(i===arms.length-1?2*Math.PI:0);
        if(arc<=Math.PI+1e-6 || arc>=2*Math.PI-1e-6)continue;
        // Other sectors are already covered by a road strip. The two points
        // below are precisely the existing outside corners of those strips.
        const left=[at[0]-Math.sin(a.angle)*a.half,at[1]+Math.cos(a.angle)*a.half];
        const right=[at[0]+Math.sin(b.angle)*b.half,at[1]-Math.cos(b.angle)*b.half];
        const triangle=[at,right,left].map(([x,z])=>[x,heightAt(x,z),z]);
        if(!triangle.every(v=>Number.isFinite(v[1])))continue;
        if(fitTerrain && terrain?.drapeTriangle)terrain.drapeTriangle(triangle,heightAt,emit);
        else for(const [x,y,z] of triangle)emit(x,y,z);
      }
    }
    if(!positions.length)return null;
    const geometry=new T.BufferGeometry();
    geometry.setAttribute("position",new T.Float32BufferAttribute(positions,3));
    geometry.setAttribute("color",new T.Float32BufferAttribute(colors,3));
    geometry.computeVertexNormals();
    const mesh=new T.Mesh(geometry,material);
    mesh.name="daejeon-road-joins";mesh.receiveShadow=true;
    return mesh;
  }

  // Keep terrain-relative walls and roofs in a single draw. Near roofs use their source contours.
  function tileMesh(K, chunk, fine, heightAt, material, facades, deck, terrain) {
    const T=K.T, reviewed=[];
    const positions=[],colors=[];
    const walls=facades?[]:null;
    const wall=new T.Color(),roof=new T.Color(),roadColor=new T.Color(0x656b70);
    function vertex(x,y,z,c){positions.push(x,y,z);colors.push(c.r,c.g,c.b);}
    for(const building of chunk.b){
      const p=building.p,h=building.h;
      if(p.length<3 || !(h>0) || (!fine && h<12))continue;
      const base=p.map(([x,z])=>heightAt(x,z));
      if(!base.every(Number.isFinite))continue;
      if (fine && window.KaistDaejeonBuildings && window.KaistDaejeonFronts?.review(building)) {
        reviewed.push(building);
        continue;
      }
      const top=Math.max(...base)+h;
      roof.setHex(roofColors[building.style] || roofColors.housing);
      wall.copy(roof).multiplyScalar(.8);
      if (roofPalette[building.roofIndex]) roof.setHex(roofPalette[building.roofIndex]);
      if(walls)walls.push({first:positions.length/3,building,top});
      // The importer normalizes footprints to counterclockwise in the x,z plane.
      for(let i=0;i<p.length;i++){
        const j=(i+1)%p.length,[x,z]=p[i],[u,v]=p[j];
        vertex(x,base[i]-.15,z,wall);vertex(x,top,z,wall);vertex(u,top,v,wall);
        vertex(x,base[i]-.15,z,wall);vertex(u,top,v,wall);vertex(u,base[j]-.15,v,wall);
      }
      const contour=p.map(([x,z])=>new T.Vector2(x,z));
      for(const [i,j,k] of T.ShapeUtils.triangulateShape(contour,[])){
        vertex(p[i][0],top,p[i][1],roof);vertex(p[k][0],top,p[k][1],roof);vertex(p[j][0],top,p[j][1],roof);
      }
    }
    const roadStart=positions.length/3;
    for(const road of chunk.r){
      if(!roadVisible(road,fine) || (deck && deck.ids.has(road.id)))continue;
      const half=road.tags.width/2;
      if(!(half>0))continue;
      const pts=road.p;
      const fitTerrain=terrain?.drapeTriangle && terrainFittedRoads.has(road.sourceId || road.id);
      const roadVertex=(x,y,z)=>vertex(x,y+.07,z,roadColor);
      const left=[],right=[];
      // Miter neighbouring segments so bends meet at their actual measured centreline.
      for(let i=0;i<pts.length;i++){
        const a=pts[Math.max(0,i-1)],b=pts[i],c=pts[Math.min(pts.length-1,i+1)];
        const incoming=Math.hypot(b[0]-a[0],b[1]-a[1]),outgoing=Math.hypot(c[0]-b[0],c[1]-b[1]);
        let nx=0,nz=0;
        if(incoming){nx-=(b[1]-a[1])/incoming;nz+=(b[0]-a[0])/incoming;}
        if(outgoing){nx-=(c[1]-b[1])/outgoing;nz+=(c[0]-b[0])/outgoing;}
        const len=Math.hypot(nx,nz);
        if(len<.0001){nx=outgoing?-(c[1]-b[1])/outgoing:0;nz=outgoing?(c[0]-b[0])/outgoing:1;}
        else {nx/=len;nz/=len;}
        const projection=outgoing?(-nx*(c[1]-b[1])+nz*(c[0]-b[0]))/outgoing:1;
        const width=half/Math.max(.5,projection);
        left.push([b[0]+nx*width,b[1]+nz*width]);
        right.push([b[0]-nx*width,b[1]-nz*width]);
      }
      function onTerrain(x,z){
        const y=heightAt(x,z);
        return [x,Number.isFinite(y)?y+.07:NaN,z];
      }
      function section(edge,i,j,n){
        if(j===n)return onTerrain(edge[i][0],edge[i][1]);
        const [x,z]=edge[i-1],t=j/n;
        return onTerrain(x+(edge[i][0]-x)*t,z+(edge[i][1]-z)*t);
      }
      if(pts.length<2)continue;
      let a=onTerrain(left[0][0],left[0][1]),b=onTerrain(right[0][0],right[0][1]);
      for(let i=1;i<pts.length;i++){
        // Drape long source segments at intermediate terrain samples rather than cutting across a hill.
        const span=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);
        const n=Math.max(1,Math.ceil(span/(fine?12:36)));
        for(let j=1;j<=n;j++){
          const c=section(left,i,j,n),d=section(right,i,j,n);
          if(Number.isFinite(a[1]) && Number.isFinite(b[1]) && Number.isFinite(c[1]) && Number.isFinite(d[1])){
            if(fitTerrain){
              terrain.drapeTriangle([a,c,b],heightAt,roadVertex);
              terrain.drapeTriangle([b,c,d],heightAt,roadVertex);
            }else{
              positions.push(a[0],a[1],a[2],c[0],c[1],c[2],b[0],b[1],b[2],
                           b[0],b[1],b[2],c[0],c[1],c[2],d[0],d[1],d[2]);
              for(let k=0;k<6;k++)colors.push(roadColor.r,roadColor.g,roadColor.b);
            }
          }
          a=c;b=d;
        }
      }
    }
    const roadEnd=positions.length/3;
    if(deck){
      for(const value of deck.positions)positions.push(value);
      for(const value of deck.colors)colors.push(value);
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute("position",new T.Float32BufferAttribute(positions,3));
    geo.setAttribute("color",new T.Float32BufferAttribute(colors,3));
    if(walls)facades.attach(T,geo,walls,roadStart,roadEnd);
    geo.computeVertexNormals();
    const mesh=new T.Mesh(geo,material);
    if (reviewed.length) mesh.add(window.KaistDaejeonBuildings(K,reviewed,heightAt,false).mesh);
    mesh.visible=positions.length>0 || reviewed.length>0;
    mesh.castShadow=fine && K.tier==="high" && chunk.b.length>0;
    mesh.receiveShadow=true;
    return mesh;
  }

  async function create(K, {manifestURL,mask,heightAt,terrain,facades}) {
    if(typeof heightAt!=="function" || typeof mask?.filterChunk!=="function")throw Error("City terrain and footprint mask required");
    if(terrain && (typeof terrain.createGround!=="function" || typeof terrain.disposeGround!=="function"))throw Error("Invalid city terrain renderer");
    if(mask.withLegacyBuildings)mask=mask.withLegacyBuildings(K.buildings || []);
    const base=new URL(manifestURL,document.baseURI);
    const response=await fetch(base);
    if(!response.ok)throw Error("City manifest: HTTP "+response.status);
    const manifest=await response.json();
    if(manifest.schema!==1 || !Array.isArray(manifest.regions))throw Error("Unsupported city manifest");
    const records=manifest.regions.flatMap(zone=>zone.chunks);
    if(!records.length)throw Error("No city chunks in manifest");
    const byKey=new Map(records.map(r=>[r.tx+","+r.tz,r]));
    const first=records[0], [x0,z0,x1,z1]=first.bounds;
    // Index in *projected local metres*. Rounding individual manifest bounds can vary by 0.1 m.
    // Binary searching the actual edges avoids accumulating that rounding across the city.
    const xEdges=[...new Map(records.map(r=>[r.tx,[r.bounds[0],r.bounds[2],r.tx]])).values()].sort((a,b)=>a[0]-b[0]);
    const zEdges=[...new Map(records.map(r=>[r.tz,[r.bounds[1],r.bounds[3],r.tz]])).values()].sort((a,b)=>a[0]-b[0]);
    if(!(x1>x0 && z1>z0))throw Error("Invalid city tile bounds");
    function axisCell(edges,p){
      let lo=0,hi=edges.length;
      while(lo<hi){const i=(lo+hi)>>1;if(p<edges[i][0])hi=i;else lo=i+1;}
      const v=edges[lo-1];
      return v && p<v[1]?v[2]:null;
    }
    function cellAt(x,z){
      const tx=axisCell(xEdges,x),tz=axisCell(zEdges,z);
      return tx==null || tz==null ? null : {tx,tz};
    }
    const radius=K.tier==="low"?1:2, concurrent=2;
    const group=new K.T.Group();group.name="daejeon-city-stream";K.scene.add(group);
    const material=new K.T.MeshLambertMaterial({vertexColors:true,side:K.T.DoubleSide});
    const near=facades?.create(K.T,material,K);
    const jointMaterial=K.citySurfaces && K.tier!=="low"
      ? new K.T.MeshStandardMaterial({vertexColors:true,side:K.T.DoubleSide,roughness:.9}) : material;
    if(jointMaterial!==material){
      jointMaterial.onBeforeCompile=s=>K.citySurfaces.finish(s,{road:"1.",contact:true,water:true});
    }
    const resident=new Map(),loading=new Map(),errors=new Map(),cells=new Map();
    const waiters=[];
    let desired=new Map(),lastX=NaN,lastZ=NaN,lastCell,stopped=false,building=false;
    let retryAt=Infinity, downloads=0, builds=0, releases=0;
    let joins=null,joinsDirty=false,joinBuildMs=0;
    function clearJoins(){if(joins){group.remove(joins);joins.geometry.dispose();joins=null;}}

    const roadCells=new Map(),roadEnds=new Map(),deckTiles=new Set();
    const roads=window.KaistDaejeonRoads;
    function walkHeightAt(x,z,previous){
      const ground=heightAt(x,z);
      for(const tile of deckTiles){
        if(tile.lod!=="near")continue;
        const hit=tile.deck.at(x,z);
        if(hit)return roads.walkHeight(ground,hit.surfaceY,previous);
      }
      return ground;
    }
    function indexRoads(tile,add){
      if(add){
        tile.driveSegments=[];
        const bridges=roads?.auditedBridge ? tile.chunk.r.filter(roads.auditedBridge) : [];
        if(bridges.length && roads?.roadData){
          tile.deck=roads.roadData(K.T,bridges,heightAt,false);
          tile.deck.ids=new Set(bridges.map(road=>road.id));
          deckTiles.add(tile);
        }
        for(const road of tile.chunk.r){
          const bridge=!!tile.deck && tile.deck.ids.has(road.id);
          if((road.sourceFlags!==0 && !bridge) || !(road.tags?.width>=3))continue;
          for(let i=1;i<road.p.length;i++){
            const [ax,az]=road.p[i-1],[bx,bz]=road.p[i],dx=bx-ax,dz=bz-az,len2=dx*dx+dz*dz;
            if(len2)tile.driveSegments.push({tile,bridge,ax,az,dx,dz,len2,half:road.tags.width/2,
              type:road.t,id:road.id,a:ax+","+az,b:bx+","+bz});
          }
        }
      }
      if(!add)deckTiles.delete(tile);
      for(const seg of tile.driveSegments){
        const {ax,az,dx,dz,half}=seg;
        for(const end of [seg.a,seg.b]){
          const count=(roadEnds.get(end)||0)+(add?1:-1);
          if(count)roadEnds.set(end,count);else roadEnds.delete(end);
        }
        const left=Math.floor((Math.min(ax,ax+dx)-half)/CELL),right=Math.floor((Math.max(ax,ax+dx)+half)/CELL);
        const top=Math.floor((Math.min(az,az+dz)-half)/CELL),bottom=Math.floor((Math.max(az,az+dz)+half)/CELL);
        for(let iz=top;iz<=bottom;iz++)for(let ix=left;ix<=right;ix++){
          const key=ix+","+iz;
          if(add){
            if(!roadCells.has(key))roadCells.set(key,new Set());
            roadCells.get(key).add(seg);
          }else{
            const bucket=roadCells.get(key);bucket.delete(seg);if(!bucket.size)roadCells.delete(key);
          }
        }
      }
    }
    function driveRoadAt(x,z,preferredId,previous){
      const candidates=roadCells.get(cellKey(x,z));
      if(!candidates)return null;
      let best=null,distance=Infinity;
      for(const seg of candidates){
        if(seg.tile.lod!=="near")continue;
        if(seg.bridge){
          const hit=seg.tile.deck.at(x,z);
          if(!hit || roads.walkHeight(heightAt(x,z),hit.surfaceY,previous)!==hit.surfaceY)continue;
        }
        const {ax,az,dx,dz,len2,half}=seg;
        let t=((x-ax)*dx+(z-az)*dz)/len2;
        // Join adjoining source segments across bends and tile boundaries.
        // Isolated ends stop at the surveyed cross-section.
        if(t<0){if(roadEnds.get(seg.a)<2)continue;t=0;}
        if(t>1){if(roadEnds.get(seg.b)<2)continue;t=1;}
        const d=(x-ax-t*dx)**2+(z-az-t*dz)**2;
        if(d>half*half || (preferredId && best?.id===preferredId && seg.id!==preferredId))continue;
        if(d<distance || (preferredId && seg.id===preferredId && best?.id!==preferredId)){best=seg;distance=d;}
      }
      return best;
    }
    function index(record,add){
      indexRoads(record,add);
      for(const b of record.chunk.b){
        const xs=b.p.map(p=>p[0]),zs=b.p.map(p=>p[1]);
        const minX=Math.floor(Math.min(...xs)/CELL),maxX=Math.floor(Math.max(...xs)/CELL);
        const minZ=Math.floor(Math.min(...zs)/CELL),maxZ=Math.floor(Math.max(...zs)/CELL);
        for(let iz=minZ;iz<=maxZ;iz++)for(let ix=minX;ix<=maxX;ix++){
          const key=ix+","+iz;
          if(add){
            if(!cells.has(key))cells.set(key,new Set());
            cells.get(key).add(b);
          }else{
            const bucket=cells.get(key);bucket.delete(b);if(!bucket.size)cells.delete(key);
          }
        }
      }
    }
    function footprintBuildingAt(x,z,yaw,halfWidth,halfLength){
      const c=Math.cos(yaw),s=Math.sin(yaw);
      const rx=Math.abs(c)*halfWidth+Math.abs(s)*halfLength,rz=Math.abs(s)*halfWidth+Math.abs(c)*halfLength;
      for(let iz=Math.floor((z-rz)/CELL);iz<=Math.floor((z+rz)/CELL);iz++){
        for(let ix=Math.floor((x-rx)/CELL);ix<=Math.floor((x+rx)/CELL);ix++){
          const bucket=cells.get(ix+","+iz);
          if(!bucket)continue;
          for(const b of bucket){
            if(contains(b.p,x,z))return b;
            // Segment vs. oriented box, including narrow corners between wheel probes.
            for(let i=0,j=b.p.length-1;i<b.p.length;j=i++){
              const a=b.p[j],d=b.p[i],ex=(d[0]-a[0])/2,ez=(d[1]-a[1])/2;
              const mx=a[0]+ex-x,mz=a[1]+ez-z;
              const side=c*mx-s*mz,along=s*mx+c*mz,ds=c*ex-s*ez,da=s*ex+c*ez;
              if(Math.abs(side)<=halfWidth+Math.abs(ds) && Math.abs(along)<=halfLength+Math.abs(da) &&
                  Math.abs(side*da-along*ds)<=halfWidth*Math.abs(da)+halfLength*Math.abs(ds))return b;
            }
          }
        }
      }
      return null;
    }
    function releaseMesh(mesh) {
      group.remove(mesh);
      // The atlas and building materials are shared by the game instance.
      mesh.traverse(child => child.geometry?.dispose());
      releases++;
    }
    function release(id,tile){
      if(tile.mesh)releaseMesh(tile.mesh);
      if(tile.ground)terrain.disposeGround(tile.ground);
      joinsDirty=true;
      index(tile,false);resident.delete(id);
    }
    function failed(id,err){
      const retry=performance.now()+5000;
      errors.set(id,retry);retryAt=Math.min(retryAt,retry);
      console.warn(byKey.get(id).file,err);
    }
    function needsBuild(){
      for(const [id,lod] of desired){const tile=resident.get(id);if(tile && tile.lod!==lod)return [tile,lod];}
    }
    function signalIdle(){
      if(loading.size || building || needsBuild() || (!stopped && joinsDirty))return;
      while(waiters.length)waiters.pop()();
    }
    function scheduleBuild(){
      if(stopped || building || (!needsBuild() && (!joinsDirty || loading.size)))return;
      building=true;
      requestAnimationFrame(()=>{
        building=false;
        if(stopped){signalIdle();return;}
        const next=needsBuild();
        if(next){
          const [tile,lod]=next;
          try{
            if(!tile.mesh && terrain){
              tile.ground=terrain.createGround(K,byKey.get(tile.id).bounds,heightAt);
              if(tile.ground)group.add(tile.ground);
            }
            const fine=lod==="near";
            const mesh=tileMesh(K,tile.chunk,fine,heightAt,fine && near ? near.material : material, fine && facades,tile.deck,terrain);
            mesh.name="daejeon-"+tile.id+"-"+lod;
            if(tile.mesh)releaseMesh(tile.mesh);
            tile.mesh=mesh;tile.lod=lod;group.add(mesh);builds++;joinsDirty=true;
          }catch(err){
            release(tile.id,tile);failed(tile.id,err);
          }
        }
        if(!next && !loading.size && joinsDirty){
          const since=performance.now();
          clearJoins();
          try{
            joins=roadJoins(K.T,resident.values(),heightAt,mask,jointMaterial,terrain);
            K.citySurfaces?.invalidate();
            if(joins)group.add(joins);
          }catch(err){console.warn("City road joins",err);}
          joinBuildMs=performance.now()-since;joinsDirty=false;
        }
        scheduleBuild();signalIdle();
      });
    }
    function pump(){
      if(stopped)return;
      for(const [id] of desired){
        if(loading.size>=concurrent)break;
        if(resident.has(id)||loading.has(id)||(errors.get(id)||0)>performance.now())continue;
        const controller=new AbortController();loading.set(id,controller);
        const rec=byKey.get(id);
        fetch(new URL(rec.file,base),{signal:controller.signal}).then(async r=>{
          if(!r.ok)throw Error("City chunk HTTP "+r.status);
          const chunk=mask.filterChunk(await r.json());
          if(!stopped && desired.has(id) && !controller.signal.aborted){
            const tile={id,chunk,lod:null,mesh:null};index(tile,true);resident.set(id,tile);downloads++;errors.delete(id);
          }
        }).catch(err=>{
          if(!controller.signal.aborted && !stopped){
            failed(id,err);
          }
        }).finally(()=>{loading.delete(id);scheduleBuild();pump();signalIdle();});
      }
      scheduleBuild();signalIdle();
    }
    function update(x,z){
      if(stopped || !Number.isFinite(x+z))return;
      const now=performance.now();
      let center=cellAt(x,z);
      // The adjacent tile is already resident and promoted near this boundary.
      // Retain the window until the player moves into it, avoiding strip eviction on a turn.
      if(center && lastCell && (center.tx!==lastCell.tx || center.tz!==lastCell.tz)){
        const b=byKey.get(lastCell.tx+","+lastCell.tz)?.bounds;
        if(b && byKey.has(center.tx+","+center.tz) &&
           x>=b[0]-WINDOW_CROSSING_METRES && x<b[2]+WINDOW_CROSSING_METRES &&
           z>=b[1]-WINDOW_CROSSING_METRES && z<b[3]+WINDOW_CROSSING_METRES)center=lastCell;
      }
      if(center?.tx===lastCell?.tx && center?.tz===lastCell?.tz && Math.hypot(x-lastX,z-lastZ)<20 && now<retryAt)return;
      lastCell=center;lastX=x;lastZ=z;retryAt=Infinity;
      const candidates=[];
      if(center){
        for(let dz=-radius;dz<=radius;dz++)for(let dx=-radius;dx<=radius;dx++){
          const id=(center.tx+dx)+","+(center.tz+dz),r=byKey.get(id);if(!r)continue;
          const b=r.bounds,d=Math.hypot(Math.max(b[0]-x,0,x-b[2]),Math.max(b[1]-z,0,z-b[3]));
          // Retain a promoted tile through small reversals at the LOD boundary.
          // Crossing the outer threshold still frees its detailed geometry.
          const threshold=desired.get(id)==="near"?NEAR_LEAVE_METRES:NEAR_ENTER_METRES;
          candidates.push({id,d,lod:d<threshold?"near":"far"});
        }
      }
      candidates.sort((a,b)=>a.d-b.d);
      desired=new Map(candidates.map(v=>[v.id,v.lod]));
      for(const [id,tile] of resident)if(!desired.has(id))release(id,tile);
      for(const [id,ctrl] of loading)if(!desired.has(id))ctrl.abort();
      for(const [id,retry] of errors){if(!desired.has(id))errors.delete(id);else if(retry>now)retryAt=Math.min(retryAt,retry);}
      pump();
    }
    return {
      manifest,update,walkHeightAt,driveRoadAt,footprintBuildingAt,overlapsLegacyBuilding:mask.overlapsBuilding,whenIdle:()=>new Promise(resolve=>{waiters.push(resolve);signalIdle();}),
      readyAt(x,z){const c=cellAt(x,z);return !!c && resident.get(c.tx+","+c.tz)?.lod==="near";},
      buildingAt(x,z){
        for(const b of cells.get(cellKey(x,z))||[])if(contains(b.p,x,z))return b;
        return null;
      },
      forNearbyBuildings(x,z,record){
        for(const tile of resident.values()){
          if(tile.lod!=="near")continue;
          for(const building of tile.chunk.b){
            const {p,h,holes}=building;
            if(!p.length || Math.abs(p[0][0]-x)>230 || Math.abs(p[0][1]-z)>230)continue;
            const base=Math.max(...p.map(point=>heightAt(...point)));
            record(p,holes,base,base+h,building);
          }
        }
      },
      updatePaint(x,z,version){near?.paint?.update(x,z,this.forNearbyStreets,version);},
      get paintStats(){return near?.paint?.stats;},
      forNearbyStreets(x,z,visit){
        for(const tile of resident.values()){
          if(tile.lod!=="near")continue;
          for(const segment of tile.driveSegments){
            const {ax,az,dx,dz,len2,half,bridge}=segment;
            if(bridge || half<3 || half>14)continue;
            const t=Math.min(1,Math.max(0,((x-ax)*dx+(z-az)*dz)/len2));
            if(Math.hypot(x-ax-t*dx,z-az-t*dz)<105)visit(segment);
          }
        }
      },
      get stats(){
        return {resident:resident.size,loading:loading.size,near:[...resident.values()].filter(t=>t.lod==="near").length,
          geometry:group.children.length,joinBuildMs,junctionTriangles:joins?joins.geometry.getAttribute("position").count/3:0,downloads,builds,releases,failed:errors.size,limit:(radius*2+1)**2};
      },
      dispose(){
        if(stopped)return;
        stopped=true;desired.clear();errors.clear();
        for(const c of loading.values())c.abort();
        for(const [id,tile] of resident)release(id,tile);
        if(jointMaterial!==material)jointMaterial.dispose();
        K.citySurfaces?.invalidate();
        clearJoins();K.scene.remove(group);near?.dispose();material.dispose();signalIdle();
      }
    };
  }
  window.KaistCityStream={create};
})();
