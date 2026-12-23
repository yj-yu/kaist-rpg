/* 캠퍼스 외곽선에서 벽을 세우고, 반복 창호는 구역별로 같은 메시를 공유한다. 좌표 단위는 m. */
(function () {
  "use strict";
  const T = window.THREE;
  const compass = { N: 0, E: 90, S: 180, W: 270 };
  const paint = new Map();
  function color(value) {
    if (!paint.has(value)) paint.set(value, new T.Color(value));
    return paint.get(value);
  }
  function buffer() { return { pos: [], col: [], norm: [], uv: [], kind: [], idx: [] }; }
  function face(buf, points, tint, kind = 0) {
    const [a, b, c] = points;
    const bx = b[0]-a[0], by = b[1]-a[1], bz = b[2]-a[2];
    const cx = c[0]-a[0], cy = c[1]-a[1], cz = c[2]-a[2];
    const nx = by*cz-bz*cy, ny = bz*cx-bx*cz, nz = bx*cy-by*cx;
    const length = Math.hypot(nx, ny, nz);
    if (length < 1e-7) return;
    const start = buf.pos.length / 3, rgb = color(tint);
    const horizontal = Math.abs(ny) > length * .8;
    const wallLength = Math.hypot(nx,nz) || 1;
    // Custom glazing is often authored as one quad behind real mullions.
    // Measure its head and jamb in metres to shade the recess at those edges.
    const glazing = kind >= 4 && kind < 4.5;
    const pane = glazing && points.length === 4 && Math.abs(ny) < .02 * length;
    const jamb = pane ? Math.min(...points.map(([x,,z])=>(x*nz-z*nx)/wallLength)) : 0;
    const head = pane ? Math.max(...points.map(v=>v[1])) : 0;
    for (const [x,y,z] of points) {
      buf.pos.push(x,y,z); buf.norm.push(nx/length,ny/length,nz/length); buf.col.push(rgb.r,rgb.g,rgb.b);
      const u = horizontal ? x : (x*nz-z*nx)/wallLength;
      if (glazing) buf.uv.push(pane ? u-jamb : 1, pane ? head-y : 1);
      else buf.uv.push(u,horizontal ? z : y);
      buf.kind.push(kind);
    }
    for (let i = 1; i < points.length-1; i++) buf.idx.push(start,start+i,start+i+1);
  }
  // Bake local shelter from the building's own slabs and canopies. This runs once
  // while building the sector buffer, with no shadow texture or per-frame pass.
  function shadeBuilding(buf, firstIndex, firstVertex, windows, firstWindow, ground, height, district) {
    if(firstIndex===buf.idx.length)return;
    const {pos,idx,norm,col}=buf;
    let xmin=Infinity,xmax=-Infinity,ymin=Infinity,ymax=-Infinity,zmin=Infinity,zmax=-Infinity;
    for(let k=firstVertex;k<pos.length;k+=3){
      xmin=Math.min(xmin,pos[k]);xmax=Math.max(xmax,pos[k]);
      ymin=Math.min(ymin,pos[k+1]);ymax=Math.max(ymax,pos[k+1]);
      zmin=Math.min(zmin,pos[k+2]);zmax=Math.max(zmax,pos[k+2]);
    }
    const cell=1.15, layer=Math.max(1.25,(height+7)/30);
    const w=Math.ceil((xmax-xmin)/cell)+1,h=Math.ceil((zmax-zmin)/cell)+1;
    const cover=new Uint32Array(w*h);
    for(let j=firstIndex;j<idx.length;j+=3){
      const a=3*idx[j],b=3*idx[j+1],c=3*idx[j+2];
      if(Math.abs(norm[a+1])<.88 || pos[a+1]<ground+1.8)continue;
      const ax=(pos[a]-xmin)/cell,az=(pos[a+2]-zmin)/cell;
      const bx=(pos[b]-xmin)/cell,bz=(pos[b+2]-zmin)/cell;
      const cx=(pos[c]-xmin)/cell,cz=(pos[c+2]-zmin)/cell;
      const det=(bx-ax)*(cz-az)-(bz-az)*(cx-ax);
      if(Math.abs(det)<.45)continue;
      const lastX=Math.floor(Math.max(ax,bx,cx)-.5),lastZ=Math.floor(Math.max(az,bz,cz)-.5);
      for(let z=Math.ceil(Math.min(az,bz,cz)-.5);z<=lastZ;z++)for(let x=Math.ceil(Math.min(ax,bx,cx)-.5);x<=lastX;x++){
        const dx=x+.5-ax,dz=z+.5-az;
        const u=(dx*(cz-az)-dz*(cx-ax))/det,v=((bx-ax)*dz-(bz-az)*dx)/det;
        if(u<0 || v<0 || u+v>1)continue;
        const y=pos[a+1]+u*(pos[b+1]-pos[a+1])+v*(pos[c+1]-pos[a+1]);
        cover[z*w+x]|=1<<Math.min(31,Math.floor((y-ground)/layer));
      }
    }
    function ceiling(x,z,level){
      const i=Math.floor((x-xmin)/cell),j=Math.floor((z-zmin)/cell);
      if(i<0 || j<0 || i>=w || j>=h || level>31)return 0;
      const bits=cover[j*w+i]>>>level;
      return bits&1 ? .21 : bits&2 ? .14 : bits&4 ? .07 : 0;
    }
    function light(x,y,z,nx,nz){
      const level=Math.max(0,Math.ceil((y-ground+.25)/layer));
      const dx=nx*.94,dz=nz*.94;
      // Double-sided authored walls have mixed winding; a wall exposed on either
      // side should not pick up the roof on the inside of its own building.
      return 1-Math.min(ceiling(x+dx,z+dz,level),ceiling(x-dx,z-dz,level))
        -.105*Math.max(0,1-Math.max(0,y-ground)/2.4);
    }
    for(let k=firstVertex;k<pos.length;k+=3){
      if(Math.abs(norm[k+1])>.82)continue;
      // Align vertical district stone courses across reveals using the
      // entrance datum. Keep horizontal stone in world coordinates.
      const vertex=k/3;
      if(district && buf.kind[vertex]===2 && Math.abs(norm[k+1])<.08){
        buf.kind[vertex]=2.125;
        buf.uv[2*vertex+1]=pos[k+1]-ground;
      }
      const f=light(pos[k],pos[k+1],pos[k+2],norm[k],norm[k+2]);
      // Street-level splash and contact shading. Only vertical faces of
      // district meshes receive it. Leave campus surfaces and roofs unchanged.
      const base=district?Math.max(0,1-Math.max(0,pos[k+1]-ground)/.86):0;
      col[k]*=f*(1-.21*base);col[k+1]*=f*(1-.23*base);col[k+2]*=f*(1-.26*base);
    }
    for(let i=firstWindow;i<windows.length;i++){
      const v=windows[i];v[8]*=light(v[0],v[1],v[2],v[3],v[4]);
    }
    // Include projected signs, awnings and rooftop equipment in the bounds.
    return new T.Box3(new T.Vector3(xmin,ymin,zmin),new T.Vector3(xmax,ymax,zmax)).expandByScalar(.05);
  }
  // Keep a single indexed draw. Hidden buildings between visible ones stay
  // in the range, preserving order without copying or splitting the batch.
  // Share all vertex attributes. Only sectors with tagged sill returns get
  // a second, compact index run. Keep contiguous building spans for both.
  function shellRanges(shell,ranges) {
    const full=shell.idx.length;
    if(!shell.returns?.length)return Infinity;
    let skip=0;
    for(const range of ranges){
      range.farStart=shell.idx.length;
      for(let i=range.start;i<range.end;){
        const hidden=shell.returns[skip];
        if(hidden && i===hidden[0]){
          i=hidden[1];
          skip++;
        } else shell.idx.push(shell.idx[i++]);
      }
      range.farEnd=shell.idx.length;
    }
    return full;
  }
  function trimShell(geometry,ranges,frustum,eye,cutoff) {
    let left=0,right=ranges.length-1;
    while(left<=right && !frustum.intersectsBox(ranges[left].bounds))left++;
    if(left>right)return geometry.setDrawRange(0,0);
    while(right>left && !frustum.intersectsBox(ranges[right].bounds))right--;
    if(ranges[left].farStart!==undefined){
      // Local-space boxes include projecting geometry. Always draw the
      // complete span if any potentially visible building is close.
      let distant=true;
      for(let i=left;i<=right;i++){
        const bounds=ranges[i].bounds;
        if(bounds.distanceToPoint(eye)<=cutoff && frustum.intersectsBox(bounds)){
          distant=false;
          break;
        }
      }
      if(distant)return geometry.setDrawRange(ranges[left].farStart,ranges[right].farEnd-ranges[left].farStart);
    }
    const start=ranges[left].start;
    geometry.setDrawRange(start,ranges[right].end-start);
  }
  // Tight runs for thin glass and sign sheets. Only trim whole triangles
  // from the ends so overlapping panes retain their original blend order.
  function sheetRanges(g) {
    const ranges=[],p=g.attributes.position,idx=g.index.array,v=new T.Vector3();
    for(let start=0;start<idx.length;start+=24){
      const end=Math.min(idx.length,start+24),bounds=new T.Box3();
      for(let i=start;i<end;i++)bounds.expandByPoint(v.fromBufferAttribute(p,idx[i]));
      ranges.push({start,end,bounds:bounds.expandByScalar(.01)});
    }
    return ranges;
  }
  // Instance draws always start at zero. Drop only the invisible suffix.
  // Groups of adjacent windows tend to belong to the same building.
  const paneBatchSize=8;
  // On dense residential blocks a single nearby window otherwise forces
  // close-up geometry on thousands of distant panes. Partition only the
  // window instances, leaving opaque walls and shop glazing in their draws.
  function windowGroups(key,chunk) {
    const {windows}=chunk;
    if(!chunk.shell.returns || windows.length<=1024)return [[key,chunk]];
    let left=Infinity,right=-Infinity,back=Infinity,front=-Infinity;
    for(const [x,,z] of windows){
      left=Math.min(left,x);right=Math.max(right,x);
      back=Math.min(back,z);front=Math.max(front,z);
    }
    const cx=(left+right)*.5,cz=(front+back)*.5;
    const cells=Array.from({length:4},(_,i)=>[key+"-"+i,{windows:[],district:chunk.district}]);
    for(const pane of windows){
      const cell=(pane[0]>=cx?1:0)+(pane[2]>=cz?2:0);
      cells[cell][1].windows.push(pane);
    }
    return cells.filter(([,cell])=>cell.windows.length);
  }
  function geometry(buf) {
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(buf.pos,3));
    g.setAttribute("normal", new T.Float32BufferAttribute(buf.norm,3));
    g.setAttribute("color", new T.Float32BufferAttribute(buf.col,3));
    g.setAttribute("uv", new T.Float32BufferAttribute(buf.uv,2));
    g.setAttribute("surfaceKind", new T.Float32BufferAttribute(buf.kind,1));
    g.setIndex(buf.idx); g.computeBoundingSphere(); return g;
  }
  // A plan of the actual modeled roof surfaces gives nearby glass its own skyline.
  // One static texel holds the highest surface in a 2 m square and its linear colour.
  function reflectionRoofMap(K, groups) {
    const sites=K.buildings?.filter(site=>site.b.in || (K.tier==="high" && site.b.district!=null));
    if(!sites?.length)return null;
    const cell=2;
    const left=Math.floor(Math.min(...sites.map(b=>b.box[0]))/cell)*cell-cell;
    const back=Math.floor(Math.min(...sites.map(b=>b.box[1]))/cell)*cell-cell;
    const width=Math.ceil((Math.max(...sites.map(b=>b.box[2]))-left)/cell)+1;
    const height=Math.ceil((Math.max(...sites.map(b=>b.box[3]))-back)/cell)+1;
    const bottom=Math.floor(Math.min(...sites.map(b=>b.y0)))-1;
    const span=Math.max(1,Math.ceil(Math.max(...sites.map(b=>b.top)))+24-bottom);
    const layer=width*height*4,pixels=new Uint8Array(layer*2);
    function rasterize({pos,norm,col,idx,start=0,end=idx.length}){
      for(let i=start;i<end;i+=3){
        const a=idx[i]*3,b=idx[i+1]*3,c=idx[i+2]*3;
        if(norm && Math.abs(norm[a+1])<.4)continue;
        const ax=(pos[a]-left)/cell,az=(pos[a+2]-back)/cell;
        const bx=(pos[b]-left)/cell,bz=(pos[b+2]-back)/cell;
        const cx=(pos[c]-left)/cell,cz=(pos[c+2]-back)/cell;
        const det=(bx-ax)*(cz-az)-(bz-az)*(cx-ax);
        if(Math.abs(det)<.15)continue;
        const x0=Math.max(0,Math.ceil(Math.min(ax,bx,cx)-.5)),x1=Math.min(width-1,Math.floor(Math.max(ax,bx,cx)-.5));
        const z0=Math.max(0,Math.ceil(Math.min(az,bz,cz)-.5)),z1=Math.min(height-1,Math.floor(Math.max(az,bz,cz)-.5));
        for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++){
          const dx=x+.5-ax,dz=z+.5-az;
          const u=(dx*(cz-az)-dz*(cx-ax))/det, v=((bx-ax)*dz-(bz-az)*dx)/det;
          if(u<0||v<0||u+v>1)continue;
          const y=pos[a+1]+u*(pos[b+1]-pos[a+1])+v*(pos[c+1]-pos[a+1]);
          const roof=Math.max(1,Math.min(255,Math.round((y-bottom)/span*254)+1)),k=4*(z*width+x);
          if(roof<=pixels[k+3])continue;
          for(let j=0;j<3;j++)pixels[k+j]=Math.round(255*Math.min(1,col[a+j]));
          pixels[k+3]=roof;
        }
      }
    }
    for(const {shell} of groups.values())rasterize(shell);
    for(const run of K.districtRoofRanges||[])rasterize(run);
    // The lower half records where the opposite façade actually has windows.
    // Its four bytes mark one-metre height intervals below the roof in that cell.
    for(const {windows} of groups.values())for(const [x,y,z,nx,nz,w,h] of windows){
      const n=Math.ceil(w/cell*2);
      for(let j=0;j<n;j++)for(const inset of [.6,1.8,3.0]){
        const u=((j+.5)/n-.5)*w;
        const col=Math.floor((x+nz*u-nx*inset-left)/cell),row=Math.floor((z-nx*u-nz*inset-back)/cell);
        if(col<0||col>=width||row<0||row>=height)continue;
        const k=4*(row*width+col);
        if(!pixels[k+3])continue;
        const roofY=bottom+(pixels[k+3]-1)*span/254;
        const first=Math.max(0,Math.ceil(roofY-y-h*.5-.5)), last=Math.min(31,Math.floor(roofY-y+h*.5-.5));
        for(let bit=first;bit<=last;bit++)pixels[layer+k+(bit>>3)]|=1<<(bit&7);
      }
    }
    // Bake a small angular view only after the camera has moved several metres.
    // Filtering this view keeps a slightly rough pane from showing the grid cells.
    const columns=256,rows=128,data=new Uint8Array(columns*rows*4);
    const texture=new T.DataTexture(data,columns,rows,T.RGBAFormat);
    texture.name="campus-local-reflection";
    texture.wrapS=T.RepeatWrapping;texture.magFilter=texture.minFilter=T.LinearFilter;
    const origin=new T.Vector3(Infinity,0,0);
    const slope=Array.from({length:rows},(_,i)=>Math.tan(((i+.5)/rows-.5)*Math.PI));
    const elevationRow=(dy,dist)=>Math.floor((Math.atan2(dy,dist)/Math.PI+.5)*rows-.5);
    function update(camera){
      // Weather changes even when the camera stays within one probe cell.
      K.districtSky?.update(camera);
      const eye=camera.position;
      if(origin.distanceToSquared(eye)<16)return;
      origin.copy(eye);data.fill(0);
      const eyeCol=Math.floor((eye.x-left)/cell),eyeRow=Math.floor((eye.z-back)/cell);
      const atEye=eyeCol>=0 && eyeCol<width && eyeRow>=0 && eyeRow<height
        ? pixels[4*(eyeRow*width+eyeCol)+3] : 0;
      for(let i=0;i<columns;i++){
        const heading=(i+.5)/columns*2*Math.PI;
        const dx=Math.sin(heading),dz=Math.cos(heading);
        // If the camera straddles a roof cell, begin after it clears the façade.
        let inside=atEye>0 && bottom+(atEye-1)*span/254>=eye.y,occluded=0;
        for(let dist=1.5;dist<=92;dist+=1.5){
          const wx=eye.x+dist*dx,wz=eye.z+dist*dz;
          const col=Math.floor((wx-left)/cell),row=Math.floor((wz-back)/cell);
          if(col<0||col>=width||row<0||row>=height)break;
          occluded=Math.max(occluded,elevationRow(K.hAt(wx,wz)-eye.y,dist)+1);
          const k=4*(row*width+col),e=pixels[k+3];
          const top=bottom+(e-1)*span/254;
          if(!e||top<eye.y)inside=false;
          if(!e||inside)continue;
          const last=elevationRow(top-eye.y,dist);
          const opacity=(215-55*dist/92)/255;
          for(let j=occluded;j<=last;j++){
            const dst=4*(j*columns+i),bit=Math.floor(top-eye.y-dist*slope[j]);
            const glass=bit>=0 && bit<32 && (pixels[layer+k+(bit>>3)] & (1<<(bit&7)));
            const shade=glass ? .63 : 1;
            // Premultiply before filtering so clear sky does not leave a black rim.
            for(let c=0;c<3;c++)data[dst+c]=Math.round((59+pixels[k+c]*.58)*shade*opacity);
            data[dst+3]=Math.round(255*opacity);
          }
          occluded=Math.max(occluded,last+1);
        }
      }
      texture.needsUpdate=true;
    }
    return {texture,origin,update,get sky(){return K.districtSky;}};
  }
  function glazing(shader, sky, coverage, roofs, transparent=false) {
    const field=roofs?.sky;
    if(field){
      Object.assign(shader.uniforms,field.weather);
      shader.fragmentShader=field.fieldShader+"\n"+shader.fragmentShader;
    }
    if(roofs){
      shader.uniforms.campusReflection={value:roofs.texture};
      shader.uniforms.campusProbe={value:roofs.origin};
      shader.fragmentShader="uniform sampler2D campusReflection; uniform vec3 campusProbe;\n"+shader.fragmentShader;
    }
    shader.uniforms.campusSky = {value:sky};
    shader.fragmentShader = "uniform vec3 campusSky;\n" + shader.fragmentShader;
    shader.fragmentShader = shader.fragmentShader.replace("#include <opaque_fragment>", `float glassCoverage = ${coverage};
      if (glassCoverage > 0.) {
        vec3 viewRay = normalize(vViewPosition);
        vec3 reflected = inverseTransformDirection(reflect(-viewRay,normal),viewMatrix);
        // An uneven distant tree line breaks up the sky at pedestrian eye level.
        // Using the scene sky keeps both glass paths in step with weather and dusk.
        float horizon = .055 + .037*sin(13.*reflected.x + 5.*reflected.z)
                              + .019*sin(27.*reflected.z - 11.*reflected.x);
        float openSky = smoothstep(horizon-.055,horizon+.085,reflected.y);
        vec3 environment = campusSky * mix(vec3(.085,.14,.095),vec3(.88,.94,1.),openSky);
        ${field ? `// Only the exposed sky changes. Local buildings still occlude it below.
        if(openSky>0. && districtAmount>.001){
          vec3 radiance=districtSkyColor(reflected,campusSky,1.5);
          environment+=(radiance-campusSky)*vec3(.88,.94,1.)*openSky;
        }` : ""}
        ${roofs ? `float cameraDistance=length(vViewPosition);
        if(cameraDistance<50. && abs(reflected.y)<.92){
          vec3 origin=cameraPosition-cameraDistance*inverseTransformDirection(viewRay,viewMatrix);
          // Reproject the local panorama from the pane, not from the observer's head.
          vec3 dir=normalize(origin-campusProbe+reflected*38.);
          vec2 uv=vec2(atan(dir.x,dir.z)*.15915494,asin(clamp(dir.y,-1.,1.))*.31830989+.5);
          vec4 local=texture2D(campusReflection,uv);
          environment=mix(environment,campusSky*local.rgb/max(local.a,.004),local.a*(1.-smoothstep(20.,50.,cameraDistance)));
        }` : ""}
        // Unpolarized air/glass Fresnel, n=1.50. Approximate a thin
        // parallel sheet with two interfaces and incoherent internal bounces.
        float cosI=clamp(abs(dot(normal,viewRay)),0.,1.);
        float cosT=sqrt(1.-(1.-cosI*cosI)/2.25);
        float rs=(cosI-1.5*cosT)/(cosI+1.5*cosT);
        float rp=(1.5*cosI-cosT)/(1.5*cosI+cosT);
        float f=.5*(rs*rs+rp*rp);
        float reflection=glassCoverage*2.*f/(1.+f);
        ${transparent ? `
        // Let the framebuffer supply the transmitted indoor radiance.
        // Normalize straight alpha once, avoiding a second attenuation of
        // the reflection when blending over an opaque shop interior.
        float tint=1.-pow(max(1.-opacity,.001),1./cosT);
        float scatter=(1.-reflection)*tint;
        diffuseColor.a=reflection+scatter;
        outgoingLight=(environment*reflection+outgoingLight*scatter)/max(diffuseColor.a,.001);
        ` : `
        outgoingLight=mix(outgoingLight,environment,reflection);
        `}
      }
      #include <opaque_fragment>`);
  }
  // Shared scan channels are brick luminance, mortar coverage and granite grain.
  // Keep the procedural finish while the optional close-up map is in flight.
  const masonryScan = {value:null}, masonryReady = {value:0};
  let masonryPromise;
  function loadMasonry(renderer) {
    if(masonryPromise)return masonryPromise;
    // Offline walks install an embedded image via the loading manager.
    // Never attempt a relative file fetch in an unpacked file:// page.
    const src="content/facades/masonry.jpg";
    if(!/^https?:/.test(document.baseURI) &&
      !T.DefaultLoadingManager.resolveURL(src).startsWith("data:image/"))return Promise.resolve(false);
    // Gameplay can use the procedural fallback immediately. A fixed-camera
    // survey instead waits for the same texture before its very first frame.
    masonryPromise=new Promise(resolve=>{
      const load=()=>new T.TextureLoader().load(src,texture=>{
        texture.wrapS=texture.wrapT=T.RepeatWrapping;
        texture.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
        masonryScan.value=texture;
        masonryReady.value=1;
        resolve(true);
      },undefined,()=>resolve(false));
      if(window.requestIdleCallback)window.requestIdleCallback(load,{timeout:1200});
      else setTimeout(load,0);
    });
    return masonryPromise;
  }
  const wallNight = { get value() { return window.KRPG?.liveEnvironment?.night ? 1 : 0; } };
  function wallMaterial(tier, sky, roofs) {
    const WallMaterial = tier === "low" ? T.MeshLambertMaterial : T.MeshStandardMaterial;
    const mat = new WallMaterial({ vertexColors: true, side: T.DoubleSide });
    if (mat.isMeshStandardMaterial) mat.roughness = .86;
    mat.onBeforeRender=loadMasonry;
    mat.onBeforeCompile = s => {
      s.uniforms.masonryScan=masonryScan;
      s.uniforms.masonryReady=masonryReady;
      s.vertexShader = "attribute float surfaceKind; varying float finish; varying vec2 metres;\n" + s.vertexShader;
      s.vertexShader = s.vertexShader.replace("#include <uv_vertex>", "#include <uv_vertex>\nfinish=surfaceKind; metres=uv;");
      s.fragmentShader = `uniform sampler2D masonryScan;
        uniform float masonryReady;
        varying float finish; varying vec2 metres;
        float mineralGrain(vec2 uv) {
          vec2 cell = floor(uv), f = fract(uv);
          f = f*f*(3.-2.*f);
          // Four neighbouring grain values, blended in wall metres so the
          // mottling stays on the surface as the camera moves.
          vec4 n = fract(dot(cell,vec2(.1031,.1137)) + vec4(0.,.1031,.1137,.2168));
          n = fract(n*(n+19.19)*(n+7.13));
          return mix(mix(n.x,n.y,f.x),mix(n.z,n.w,f.x),f.y)-.5;
        }
      \n` + s.fragmentShader;
      if (mat.isMeshStandardMaterial) {
        s.fragmentShader = s.fragmentShader.replace("#include <roughnessmap_fragment>", `#include <roughnessmap_fragment>
          if (finish > 5.5) roughnessFactor = .48;
          else if (finish > 3.5 && finish < 4.5) roughnessFactor = .31;
          else if (finish > 2.5) roughnessFactor = .57;
          else if (finish > 2.06) roughnessFactor=clamp(.79+stoneWear,.65,.96);`);
        // Mixed painted and exposed metal on street hardware. Keep it in
        // the opaque shell, separate from the glass probe and sheet ribs.
        s.fragmentShader=s.fragmentShader.replace("#include <metalnessmap_fragment>",`#include <metalnessmap_fragment>
          if (finish > 6.5) metalnessFactor = 0.;
          else if (finish > 5.5) metalnessFactor = .22;`);
      }
      s.fragmentShader = s.fragmentShader.replace("#include <color_fragment>", `#include <color_fragment>
        float wallRelief=0.;
        float stoneWear=0.;
        vec3 authoredTint=diffuseColor.rgb;
        vec2 pixelMetres = max(fwidth(metres),vec2(.0001));
        if (finish < 2.5) {
          float pixelWidth = max(pixelMetres.x,pixelMetres.y);
          float grain = mineralGrain(metres*.9) * .062 * (1.-smoothstep(.3,1.1,pixelWidth));
          grain += mineralGrain(metres*19.) * .13 * (1.-smoothstep(.012,.055,pixelWidth));
          diffuseColor.rgb *= 1. + grain;
        }
        if (finish > 0.5 && finish < 3.5) {
          bool brick = finish < 1.5;
          vec2 tile = metres / (brick ? vec2(.255,.09) : (finish < 2.5 ? vec2(1.15,.66) : vec2(2.4,1.2)));
          vec2 aa = max(fwidth(tile), vec2(.001));
          if (brick) tile.x += .5 * mod(floor(tile.y),2.);
          vec2 cell=floor(tile);
          float variation=fract(sin(dot(mod(cell,235.), vec2(12.99,78.23)))*4375.9)-.5;
          diffuseColor.rgb *= 1. + variation*(brick ? .13 : .033)*(1.-smoothstep(.18,.9,max(aa.x,aa.y)));
          vec2 seam = abs(fract(tile+.5)-.5);
          vec2 coverage = 1.-smoothstep(vec2(0.), (brick ? vec2(.037,.075) : vec2(.008,.014)) + aa*.5, seam);
          float amount = max(coverage.x,coverage.y) * (1.-smoothstep(.18,.9,max(aa.x,aa.y)));
          float scanWeight=masonryReady*(1.-smoothstep(.012,.048,max(pixelMetres.x,pixelMetres.y)));
          // Mortar stays mineral-grey between fired bricks. Stone and metal
          // panels have narrower, darker recessed joints in their own colour.
          if(brick){
            diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.29,.26,.22),amount*.78);
            if(scanWeight>0.) {
              vec2 sampleRG=texture2D(masonryScan,metres/2.01).rg;
              vec3 clay=authoredTint*(.54+.92*sampleRG.r);
              vec3 mortar=mix(authoredTint,vec3(.34,.30,.26),.74);
              diffuseColor.rgb=mix(diffuseColor.rgb,mix(clay,mortar,sampleRG.g),scanWeight);
              wallRelief=scanWeight*(.0011*sampleRG.r-.0042*sampleRG.g);
            }
            // Pale pointing remains visible between the darker clay faces.
            if(finish>1.125) diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.68,.64,.58),amount*.43);
          }else{
            if(finish<2.5 && scanWeight>0.) {
              float grains=texture2D(masonryScan,metres/.90).b-.5;
              diffuseColor.rgb*=1.+.90*grains*scanWeight;
              wallRelief=scanWeight*(.0008*grains-.0020*amount);
            }
            ${tier==="high"?`
            if(finish>2.06 && finish<2.5){
              // Estimated splash at the plinth and mineral streaks below joints.
              float visibleStone=1.-smoothstep(.055,.23,max(aa.x,aa.y));
              float wash=mineralGrain(metres*vec2(8.,1.3));
              float foot=1.-smoothstep(.025,.48+.17*wash,metres.y);
              float streak=(1.-smoothstep(.012,.067+.033*wash,seam.x))
                *(1.-smoothstep(.14,.96,1.-fract(tile.y)));
              float deposit=visibleStone*(foot*(.15+.16*wash)+streak*.096);
              diffuseColor.rgb*=1.-deposit*vec3(.84,.94,1.12);
              stoneWear=visibleStone*(.045*variation+.05*amount)+deposit*.52;
            }`:""}
            // A narrow bevel catches light at the lip of each recessed joint.
            vec2 bevel = smoothstep(vec2(.006),vec2(.017)+aa*.5,fract(tile));
            bevel *= 1.-smoothstep(vec2(.017),vec2(.033)+aa*.5,fract(tile));
            diffuseColor.rgb*=1.-amount*(finish<2.5?.32:.43)
              +max(bevel.x,bevel.y)*.10*(1.-smoothstep(.035,.25,max(aa.x,aa.y)));
          }
        } else if (finish > 4.5 && finish < 5.5) {
          float angle=metres.x*81.;
          diffuseColor.rgb *= 1.+.085*cos(angle)*(1.-smoothstep(.3,2.8,fwidth(angle)));
        }`);
      if(tier!=="low") {
        // Convert the millimetre relief into a lighting normal in view space.
        s.fragmentShader=s.fragmentShader.replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
          if(finish>.5 && finish<2.5 && masonryReady>.5 && max(pixelMetres.x,pixelMetres.y)<.048) {
            vec3 dx=dFdx(-vViewPosition), dy=dFdy(-vViewPosition);
            vec3 axisX=cross(dy,normal),axisY=cross(normal,dx);
            float det=dot(dx,axisX);
            vec3 slope=(axisX*dFdx(wallRelief)+axisY*dFdy(wallRelief))*sign(det)/max(abs(det),1e-8);
            normal=normalize(normal-slope);
          }`);
      }
      s.fragmentShader = s.fragmentShader.replace("#include <color_fragment>", `#include <color_fragment>
        if (finish > 3.5 && finish < 4.5) {
          vec2 aa = max(fwidth(metres),vec2(.001));
          vec2 inset = 1. - smoothstep(vec2(0.),vec2(.11,.18)+aa*.5,metres);
          vec2 visible = clamp(vec2(.11,.18)/aa,0.,1.);
          diffuseColor.rgb *= 1. - .36*max(inset.x*visible.x,inset.y*visible.y);
        }`);
      // Beneath a deep canopy less of the sky is visible in the glazing.
      glazing(s,sky,"float(finish > 3.5 && finish < 4.5) * (finish > 4.125 ? .36 : 1.)",roofs);
      // 밤: 통유리, 맞춤 건물(E9 등) 유리면도 칸마다 일부 불을 켠다(면 가로 3.2m, 층 높이 3.8m 칸, 약 1/3, 처마 밑 유리는 빼고).
      s.uniforms.kaistWallNight=wallNight;
      s.vertexShader = "varying vec3 kaistWorld;\n" + s.vertexShader.replace("#include <uv_vertex>", "#include <uv_vertex>\nkaistWorld=(modelMatrix*vec4(position,1.)).xyz;");
      s.fragmentShader = "uniform float kaistWallNight; varying vec3 kaistWorld;\n" + s.fragmentShader.replace("#include <opaque_fragment>", `if (finish > 6.5) {
          // Frosted shades are emissive only after dusk. Keep the housing
          // opaque and leave the light out of the random room selection.
          outgoingLight += vec3(1.,.64,.31) * kaistWallNight * .82;
        } else if (kaistWallNight > .5 && finish > 3.5 && finish < 4.5) {
          vec3 cell = mod(vec3(floor(metres.x / 3.2), floor(kaistWorld.y / 3.8), dot(floor(kaistWorld.xz / 40.), vec2(7., 13.))), 97.); // 면 따라 칸, 면마다 다른 무늬
          float h = fract(sin(dot(cell, vec3(12.9898, 78.233, 37.719))) * 437.5453);
          float lit = step(.66, h) * (finish > 4.125 ? 0. : 1.);
          // 칸 안에서 위가 조금 밝은 천장 조명 느낌
          float fy = fract(kaistWorld.y / 3.8);
          outgoingLight += vec3(1., .7, .38) * lit * (.05 + .15 * (h - .66)) * (.75 + .25 * fy);
        }
        #include <opaque_fragment>`);
    };
    return mat;
  }
  // 벽에서 약 15cm 들어간 유리면과 벽 앞으로 10cm 돌출한 창턱.
  const sashIndex = { pair: 0, transom: 1, single: 2, triple: 3 };
  function windowGeometry(detailed=false) {
    const b = buffer();
    const quad = (x0,y0,x1,y1,z,tint,glass=0) => face(b,[[x0,y0,z],[x1,y0,z],[x1,y1,z],[x0,y1,z]],tint,glass);
    const ring = (x0,y0,x1,y1,z0,z1,tint,kind=0) => {
      const outer=[[-.5,-.5], [.5,-.5], [.5,.5], [-.5,.5]];
      const inner=[[x0,y0],[x1,y0],[x1,y1],[x0,y1]];
      for(let i=0;i<4;i++) {
        const j=(i+1)%4;
        face(b,[[...outer[i],z0],[...outer[j],z0],[...inner[j],z1],[...inner[i],z1]],
          Array.isArray(tint)?tint[i]:tint,kind);
      }
    };
    // An estimated mitred glazing bead slopes back to the 40 mm gasket.
    // Only the nearest street sectors draw it. The jamb, sill and lintel
    // use distinct finishes to retain the overhang shadow in diffuse light.
    if(detailed)ring(-.46,-.46,.46,.46,-.082,-.146,
      ["#c0c3be","#899092","#616b6e","#899092"],6);
    const mullionStart=b.idx.length;
    // Close profiles use lateral coordinates in metres. In the vertex shader only
    // their span stretches with the opening, preserving a 46 mm face on a wide bay.
    function mullion(kind) {
      const back=-.143, lip=-.087;
      const surface=(left,right,z0,z1,tint)=>face(b,[
        [left,-.5,z0],[right,-.5,z1],[right,.5,z1],[left,.5,z0]
      ],tint,kind);
      surface(-.023,-.023,back,lip,"#697476");
      surface(-.023,.023,lip,lip,"#b4bcbc");
      surface(.023,.023,lip,back,"#647074");
    }
    mullion(2); // Centred upright, or the first upright of a three-light sash.
    mullion(3); // The second section is either another upright or a horizontal rail.
    const revealStart=b.idx.length;
    // Finish at the glass plane. A gap between the frame and glass was
    // visible as a sliver of sky along the jamb at grazing angles.
    ring(-.498,-.498,.498,.498,.004,detailed?-.146:-.142,"#90958e");
    face(b,[[-.5,-.50,.10],[.5,-.50,.10],[.5,-.47,-.13],[-.5,-.47,-.13]],"#b2b7b0");
    face(b,[[-.5,-.032,.10],[.5,-.032,.10],[.5,0,.10],[-.5,0,.10]],"#89918c",5);
    const glassStart=b.idx.length;
    quad(-.5,-.5,.5,.5,-.146,"#eff6fc",1);
    const g=geometry(b);
    g.userData.mullionStart=mullionStart;
    g.userData.revealStart=revealStart; g.userData.glassStart=glassStart;
    return g;
  }
  function frame(a,b) {
    const dx=b[0]-a[0], dz=b[1]-a[1], len=Math.hypot(dx,dz);
    const nx=dz/len, nz=-dx/len, midX=(a[0]+b[0])/2, midZ=(a[1]+b[1])/2;
    return { len,nx,nz,midX,midZ,
      world(x,y,z) { return [midX + nz*x - nx*z, y, midZ - nx*x - nz*z]; },
      local(x,z) {return [(x-midX)*nz-(z-midZ)*nx,-(x-midX)*nx-(z-midZ)*nz];} };
  }
  // Only tint upper panes facing the scanned edge. The colour class is
  // observed, the mixing weight and plane tolerance are estimates. Keep
  // authored glass on shop doors, setbacks, side walls and courtyards.
  function tintStreetPanes(b,ground,windows,first){
    const scan=b.elevation;
    if(b.district==null || !Number.isInteger(scan?.glazing) || !b.p?.[scan.edge])return;
    const tone=window.KaistDistrictBuildings?.glassColors?.[scan.glazing];
    if(!tone)return;
    const p=b.p,a=p[scan.edge],end=p[(scan.edge+1)%p.length];
    const length=Math.hypot(end[0]-a[0],end[1]-a[1]);
    if(length<.5)return;
    // Survey indices predate winding normalization and collinear merging.
    const ccw=p.reduce((sum,[x,z],i)=>{
      const [u,v]=p[(i+1)%p.length];
      return sum+x*v-z*u;
    },0)>0;
    const edge=ccw?frame(a,end):frame(end,a);
    const target=color(tone),mixed=new T.Color();
    for(let i=first;i<windows.length;i++){
      const pane=windows[i],[x,y,z,nx,nz,w,h,glass]=pane;
      if(y-h/2<ground+2.5 || nx*edge.nx+nz*edge.nz<.995)continue;
      const dx=x-edge.midX,dz=z-edge.midZ;
      if(Math.abs(dx*edge.nx+dz*edge.nz)>.25 ||
         Math.abs(dx*edge.nz-dz*edge.nx)+w/2>length/2+.02)continue;
      pane[7]=mixed.copy(color(glass)).lerp(target,.35).getHex();
    }
  }
  function compactOutline(points) {
    const p = points.filter((a,i) => Math.hypot(a[0]-points[(i+1)%points.length][0],a[1]-points[(i+1)%points.length][1])>.02);
    for (let i=p.length-1;i>=0 && p.length>3;i--) {
      const a=p[(i+p.length-1)%p.length], b=p[i], c=p[(i+1)%p.length], dx=c[0]-a[0], dz=c[1]-a[1];
      if ((b[0]-a[0])*(c[0]-b[0])+(b[1]-a[1])*(c[1]-b[1])>=0 &&
          Math.abs((b[0]-a[0])*dz-(b[1]-a[1])*dx)<.09*Math.hypot(dx,dz)) p.splice(i,1);
    }
    return p;
  }
  function chooseFront(edges, direction) {
    const heading = compass[direction] ?? direction;
    if (!Number.isFinite(heading)) return edges.reduce((a,b) => b.len>a.len ? b:a);
    const angle=heading*Math.PI/180, sx=Math.sin(angle), sz=-Math.cos(angle);
    const facing=e=>e.nx*sx+e.nz*sz;
    const aligned=edges.filter(e=>facing(e)>.76);
    const candidates=aligned.length?aligned:edges;
    const outward=Math.max(...candidates.map(e=>e.midX*sx+e.midZ*sz));
    const score=e=>e.len*(.1+Math.max(0,facing(e))**3)/(1+Math.max(0,outward-e.midX*sx-e.midZ*sz)*.035);
    return candidates.reduce((a,b)=>score(b)>score(a)?b:a);
  }
  const formats = { // 유리 폭/베이, 창 하단/층고, 창 상단/층고, 마감
    brick:[.57,.24,.82,1], stone:[.62,.22,.82,2], panel:[.66,.21,.82,3],
    ribbon:[.94,.24,.79,3], glass:[.965,.075,.96,0], dorm:[.54,.25,.79,1],
    hall:[.50,.39,.84,2], utility:[.42,.50,.78,3] };
  const finishes = { paint:0, brick:1, limeJointBrick:1.25, stone:2, panel:3, glass:4, shelteredGlass:4.25, corrugated:5, diffuser:7 };
  const survey = window.KAIST_REALISM || {};
  // 캠퍼스 네 구역 다음에 캠퍼스 밖 구역(궁동, 어은동 등)의 건물별 기록을 붙인다. 밖 건물은 "osm:<id>" 키만 쓴다.
  const campusAreas = ["annex","east","north","west"];
  const profiles = Object.assign({},...campusAreas.map(k=>survey[k]),
    ...Object.keys(survey).filter(k=>!campusAreas.includes(k)).map(k=>survey[k]));
  window.KaistRealismProfile = b => profiles["osm:"+b.osm] || null;
  function profile(b) { return profiles["osm:"+b.osm] || (b.in && (profiles[b.n] || profiles[b.d])); }
  function anonymous(b, area) {
    // 무명 부속동에는 지도의 층수 근거가 있을 때만 반복 창을 낸다.
    return { style:"utility", wall:"#bbb9ad", roof:"#93978f", trim:"#abada4", glass:"#748387",
      bay:4.4, plain:b.hs!=="levels" || area<95 };
  }
  // OSM entrance nodes on solid, previously blank wall spans. Values are map
  // position, outward normal and the measured clearance in front of the mesh.
  const sideDoors={
    49931562: [[341.44,64.91,0.979,0.204,0.52]], // E6-1
    49931915: [[19.06,-68.6,-0.54,-0.842,0.07]], // E14
    78058703: [[-29.17,-618.23,0,-1,0.09]], // N27
    78058710: [[215.94,-605.24,0,-1,0.02]], // N24
    78058711: [[118.94,-602.78,-1,0.008,0.11]], // N28
    78058731: [[319.11,-54.75,0.208,-0.978,0.09]], // E6-4
    78058739: [[184.73,-470.76,-1,0,0.09]], // N5
    78058743: [[93.94,-454.96,0,1,0.1]], // N9
    78058751: [[189.27,-257.03,1,0,0.09],[191.11,-247.92,-0.03,-1,0.09],[221.25,-198.5,1,-0.012,0.06],[150.44,-224.79,-1,0,0.1]], // E15
    78058774: [[-46.28,-485.61,0,-1,0.08]], // N10
    223633833: [[-145.56,-310.28,1,0,0.08]], // N7-3
    223633896: [[-308.18,-366.31,0,-1,0.05]], // N7-5
    476920766: [[346.64,-106.89,0.209,-0.978,0.16],[327.64,-93.61,-0.963,-0.269,0.21]], // E6-6
    504247907: [[-264.41,-238.09,-1,0,0.05]], // N7-2
    504247908: [[-146.14,-212.64,1,0,0.06]], // N7-1
    504247911: [[-272.74,-418.58,1,0.023,0.06]], // 카이라운지
    687286872: [[289,185.44,0.835,-0.55,0.08]], // E4
  };
  window.KaistCampusFacades = function (K) {
    const groups=new Map(), signs=[], treadCells=new Map();
    const treadCell=value=>Math.floor(value/12);
    const treadKey=(i,j)=>i*100000+j;
    function registerSurface(step,x0,z0,x1,z1) {
      for(let i=treadCell(x0-1e-6);i<=treadCell(x1+1e-6);i++){
        for(let j=treadCell(z0-1e-6);j<=treadCell(z1+1e-6);j++){
          const key=treadKey(i,j);
          if(!treadCells.has(key))treadCells.set(key,[]);
          treadCells.get(key).push(step);
        }
      }
    }
    function registerTread(step) {
      const rx=Math.abs(step.nz)*step.halfWidth+Math.abs(step.nx)*step.halfDepth;
      const rz=Math.abs(step.nx)*step.halfWidth+Math.abs(step.nz)*step.halfDepth;
      registerSurface(step,step.x-rx,step.z-rz,step.x+rx,step.z+rz);
    }
    // Store only the local plane and inverse horizontal basis. Retaining
    // the mesh arrays here would keep entire sector buffers alive.
    K.registerApronTriangle=(pos,i,j,k)=>{
      i*=3;j*=3;k*=3;
      const x=pos[i],z=pos[i+2],top=pos[i+1];
      const ax=pos[j]-x,az=pos[j+2]-z,bx=pos[k]-x,bz=pos[k+2]-z;
      const det=ax*bz-az*bx;
      if(Math.abs(det)<1e-9)return;
      registerSurface({x,z,top,apron:true,ux:bz/det,uz:-bx/det,vx:-az/det,vz:ax/det,
        ay:pos[j+1]-top,by:pos[k+1]-top},
        x+Math.min(0,ax,bx),z+Math.min(0,az,bz),x+Math.max(0,ax,bx),z+Math.max(0,az,bz));
    };
    const pavingAt=(x,z,previousGroundY)=>K.roadAt?.(x,z,previousGroundY)?.surfaceY ?? K.hAt(x,z);
    function walkHeightAt(x,z,previousGroundY) {
      let y=pavingAt(x,z,previousGroundY);
      const nearby=treadCells.get(treadKey(treadCell(x),treadCell(z)));
      if (nearby) for (const step of nearby) {
        const dx=x-step.x, dz=z-step.z;
        if(step.apron){
          const u=dx*step.ux+dz*step.uz,v=dx*step.vx+dz*step.vz;
          if(u>=-1e-8 && v>=-1e-8 && u+v<=1+1e-8)
            y=Math.max(y,step.top+step.ay*u+step.by*v);
          continue;
        }
        if (Math.abs(dx*step.nz-dz*step.nx)<=step.halfWidth+1e-6 &&
            Math.abs(dx*step.nx+dz*step.nz)<=step.halfDepth+1e-6) y=Math.max(y,step.top);
      }
      return K.interiors ? K.interiors.floorAt(x,z,y) : y;
    }
    // Open porticos occupy a map footprint, but only the piers block pedestrians.
    const passages=new WeakMap();
    function blocksWalk(b,x,z) {
      const interior=K.interiors?.blocksFootprint(b,x,z);
      if(interior!=null)return interior;
      const passage=passages.get(b);
      if(!passage)return true;
      if(passage.sections?.some(ring=>{
        let inside=false;
        for(let i=0,j=ring.length-1;i<ring.length;j=i++){
          const a=ring[i],b=ring[j];
          if((a[1]>z)!==(b[1]>z) && x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])inside=!inside;
        }
        return inside;
      }))return true;
      const [u,v]=passage.local(x,z);
      return passage.piers.some(p=>Math.abs(u-p.x)<=p.w/2 && Math.abs(v-p.z)<=p.d/2);
    }
    function add(b,p,base,holes,display) {
      const shape=compactOutline(p);
      const area=Math.abs(shape.reduce((s,q,i)=>{const r=shape[(i+1)%shape.length];return s+q[0]*r[1]-r[0]*q[1];},0))/2;
      const baseSpec=profile(b) || anonymous(b,area);
      const spec=window.KaistFacadeObservation?.(b,baseSpec) || baseSpec;
      const height=spec.height || (spec.floors && spec.floors!==b.fl ? spec.floors*(spec.style==="dorm"?3.1:3.7)+.7 : b.h) || 8;
      const floors=spec.floors || b.fl || Math.max(1,Math.round(height/3.8));
      const key=Math.floor(b.c[0]/165)+","+Math.floor(b.c[1]/165);
      if(!groups.has(key)) groups.set(key,{shell:buffer(),windows:[],ranges:[]});
      if(b.district!=null)groups.get(key).district=true;
      const {shell,windows}=groups.get(key), edges=shape.map((a,i)=>frame(a,shape[(i+1)%shape.length]));
      const firstIndex=shell.idx.length,firstVertex=shell.pos.length,firstWindow=windows.length;
      const front=chooseFront(edges,spec.front), polygon=shape.map(q=>front.local(...q));
      const inner=holes.map(compactOutline);
      // Some mapped buildings join two solid wings with a single-storey open colonnade.
      const sections=spec.wallSections?.(shape);
      // Some upper wings step back over an enclosed, still solid ground-floor lobby.
      const walkSections=spec.walkSections?.(shape) || sections;
      if(spec.openPassage || (walkSections && !spec.solidFootprint))
        passages.set(b,{local:front.local,piers:[],sections:walkSections});
      // DEM에는 지붕과 수목 높이가 일부 섞인다. 입면 둘레와 보행로 쪽 지표에 1층을 맞춘다.
      const grades=[];
      for(const e of edges) {
        const samples=Math.max(1,Math.ceil(e.len/6));
        for(let i=0;i<samples;i++){
          const [x,,z]=e.world(e.len*((i+.5)/samples-.5),0,-1);
          grades.push(K.hAt(x,z));
        }
      }
      grades.sort((a,b)=>a-b);
      const frontGrade=K.hAt(front.midX+front.nx,front.midZ+front.nz);
      const ground=Array.isArray(spec.anchor) ? pavingAt(...spec.anchor) :
        spec.anchor==="center" ? K.hAt(...b.c) : spec.anchor==="front" ? frontGrade :
        Math.max(grades[0],Math.min(frontGrade,grades[Math.floor(grades.length*.32)]));
      const world=(x,y,z)=>front.world(x,y+ground,z);
      const draw=(pts,c,finish)=>{
        const rgb=color(c);
        const glazed=c===spec.glass || (rgb.g>rgb.r*1.23 && rgb.b>rgb.r*1.22 && rgb.r<.39);
        // District metal has an explicit finish even when its blue-grey
        // paint would otherwise match the fallback glazing heuristic.
        const kind=b.district!=null && finish==="metal" ? 6 : finishes[finish] ?? (c===spec.glass ? 4 :
          c===spec.wall ? (finishes[spec.finish] ?? formats[spec.style]?.[3] ?? 0) :
          c===spec.roof || c===spec.trim ? 0 : glazed ? 4 : 0);
        face(shell,pts.map(v=>world(...v)),c,kind);
      };
      const ctx={
        elevation:b.elevation,
        // Project two perpendicular edges of an entrance roof into the
        // planting pass. The covered floor remains walkable.
        coveredEntry(origin,end,outer) {
          const [x,,z]=world(...origin),[u,,v]=world(...end),[a,,b]=world(...outer);
          const dx=u-x,dz=v-z,px=a-x,pz=b-z;
          const width2=dx*dx+dz*dz,depth2=px*px+pz*pz;
          if(!width2||!depth2)return;
          (K.coveredEntries??=[]).push((cx,cz)=>{
            const along=(cx-x)*dx+(cz-z)*dz,across=(cx-x)*px+(cz-z)*pz;
            return along>=0 && along<=width2 && across>=0 && across<=depth2;
          });
        },
        shopGlass(points) {
          if (K.tier==="low") return;
          const group=groups.get(key);
          face(group.shopGlass ||= buffer(),points.map(p=>world(...p)),"#ffffff");
        },
        display:display && ((points,name,tint)=>display(points.map(p=>world(...p)),name,tint)),
        width:front.len, depth:Math.max(...polygon.map(q=>q[1])), height,floors,polygon,holes:inner.map(h=>h.map(q=>front.local(...q))),localPoint:front.local,
        portal: K.interiors && (spec=>{
          const [x,y,z]=spec.center,[dx,dz]=spec.outside;
          K.interiors.add(b,spec,world(x,y,z),world(x+dx,y,z+dz));
        }),
        groundAt(x,z) { const [wx,,wz]=world(x,0,z); return K.hAt(wx,wz)-ground; },
        groundOffset(x,z) { return K.hAt(x,z)-ground; },
        walkAt(x,z) { const [wx,,wz]=world(x,0,z); return pavingAt(wx,wz)-ground; },
        // Query finished paving only after the frontage has been built.
        // Floor anchors still use the unmodified road/terrain datum.
        apronAt(x,z) { const [wx,,wz]=world(x,0,z); return walkHeightAt(wx,wz)-ground; },
        walkFace(points,tint,finish){
          const first=shell.pos.length/3;
          draw(points,tint,finish);
          for(let i=first+2;i<shell.pos.length/3;i++)
            K.registerApronTriangle(shell.pos,first,i-1,i);
        },
        tread(x,z,width,depth,top,c,finish="stone") {
          const halfWidth=width/2, halfDepth=depth/2;
          // Use the lowest corner so the end of a broad landing still meets a sloping site.
          let bottom=Math.min(top,this.groundAt(x,z));
          for (const dx of [-halfWidth,halfWidth]) for (const dz of [-halfDepth,halfDepth])
            bottom=Math.min(bottom,this.groundAt(x+dx,z+dz));
          bottom-=.12;
          this.box(x,bottom,z,width,top-bottom,depth,c,finish);
          const [wx,y,wz]=world(x,top,z);
          registerTread({x:wx,z:wz,top:y,halfWidth,halfDepth,nx:front.nx,nz:front.nz});
        },
        face:draw,
        sillReturn(points,tint,finish) {
          const start=shell.idx.length;
          draw(points,tint,finish);
          if(shell.idx.length>start)(shell.returns ||= []).push([start,shell.idx.length]);
        },
        pier(x,y,z,w,h,d,c,finish) {
          passages.get(b).piers.push({x,z,w,d});
          this.box(x,y,z,w,h,d,c,finish);
        },
        box(x,y,z,w,h,d,c,finish) {
          if (w<=0||h<=0||d<=0) return;
          const a=x-w/2,b=x+w/2,l=z-d/2,r=z+d/2,t=y+h;
          draw([[a,y,l],[b,y,l],[b,t,l],[a,t,l]],c,finish); draw([[b,y,r],[a,y,r],[a,t,r],[b,t,r]],c,finish);
          draw([[b,y,l],[b,y,r],[b,t,r],[b,t,l]],c,finish); draw([[a,y,r],[a,y,l],[a,t,l],[a,t,r]],c,finish);
          draw([[a,t,l],[b,t,l],[b,t,r],[a,t,r]],c,finish); draw([[a,y,r],[b,y,r],[b,y,l],[a,y,l]],c,finish);
        },
        // Surveyed pairs of eave points across each OSM building part. Each bend
        // shares its section with the next span, including the continuous upper pitch.
        gambrel(wings,rise,roof,end) {
          const section=(row,t,dy)=>{
            const [ax,az,bx,bz]=row;
            const [x,z]=front.local(ax+(bx-ax)*t,az+(bz-az)*t);
            return [x,height+dy,z];
          };
          const profile=[[0,0],[.145,.69],[.5,1],[.855,.69],[1,0]];
          for(const wing of wings){
            for(const row of [wing[0],wing.at(-1)]){
              const vertices=profile.map(([t,h])=>section(row,t,h*rise));
              draw(vertices,end,"paint");
            }
            for(let i=1;i<wing.length;i++){
              const a=wing[i-1],b=wing[i];
              for(let j=1;j<profile.length;j++){
                const [l,h]=profile[j-1],[r,k]=profile[j];
                draw([section(a,l,h*rise),section(b,l,h*rise),section(b,r,k*rise),section(a,r,k*rise)],roof,"panel");
              }
              for(const edge of [0,1]){
                const A=section(a,edge,0),B=section(b,edge,0), outer=edge?1.012:-.012,inner=edge?.88:.12;
                const count=Math.max(1,Math.round(Math.hypot(A[0]-B[0],A[2]-B[2])/3.9));
                for(let j=0;j<count;j++){
                  const t=(j+.5)/count,row=a.map((v,k)=>v+(b[k]-v)*t);
                  const at=(shift,inset,y)=>{
                    const pt=section(row,inset,y), len=Math.hypot(B[0]-A[0],B[2]-A[2]);
                    return [pt[0]+shift*(B[0]-A[0])/len,pt[1],pt[2]+shift*(B[2]-A[2])/len];
                  };
                  draw([at(-.73,outer,.12),at(.73,outer,.12),at(.73,outer,1.26),at(0,outer,1.80),at(-.73,outer,1.26)],end,"paint");
                  draw([at(-.53,outer+(edge?.001:-.001),.21),at(.53,outer+(edge?.001:-.001),.21),
                    at(.53,outer+(edge?.001:-.001),1.13),at(-.53,outer+(edge?.001:-.001),1.13)],"#4e6169","glass");
                  for(const sign of [-1,1])
                    draw([at(sign*.79,outer,1.26),at(0,outer,1.80),at(0,inner,2.08),at(sign*.79,inner,1.78)],roof,"paint");
                }
              }
            }
          }
        },
        cylinder(x,y,z,r,h,c,sides=16) {
          let a=[x+r,z];
          for(let i=1;i<=sides;i++) { const ang=i*2*Math.PI/sides,b=[x+Math.cos(ang)*r,z+Math.sin(ang)*r];
            draw([[a[0],y,a[1]],[b[0],y,b[1]],[b[0],y+h,b[1]],[a[0],y+h,a[1]]],c);
            draw([[x,y+h,z],[a[0],y+h,a[1]],[b[0],y+h,b[1]]],c); a=b; }
        },
        // 공용 창 메시(유리 셰이더, 밤 불빛)에 창 하나를 더한다. (x,y,z)는 벽면에 놓인 창 가운데,
        // normal은 이 좌표계에서 바깥 방향(정면은 [0,-1]). sash: pair|transom|single|triple.
        glazing(x,y,z,w,h,glass=spec.glass||"#60838b",sash="pair",normal=[0,-1],blinds=false) {
          if(!(w>.05&&h>.05))return;
          const [lx,lz]=normal,l=Math.hypot(lx,lz)||1;
          const wn=[(front.nz*lx-front.nx*lz)/l,(-front.nx*lx-front.nz*lz)/l];
          const [wx,wy,wz]=world(x,y,z);
          windows.push([wx,wy,wz,wn[0],wn[1],w,h,glass,1,sashIndex[sash]??0,blinds]);
        },
        sign(text,x,y,z,maxWidth,h,colors={},normal=[0,-1]) {if(text && h>0 && maxWidth>0) signs.push({text,world,x,y,z,maxWidth,h,colors,normal});} };
      if (!spec.custom) {
        const format=formats[spec.style] || formats.stone;
        const kind=finishes[spec.finish] ?? format[3];
        const wall=spec.wall||"#c7c4b8",trim=spec.trim||wall,roof=spec.roof||"#838b87", glass=spec.glass||"#60838b";
        const hasBlinds=["dorm","lab","lecture","admin","library"].includes(b.k);
        const cap=Math.min(.35,height*.035), story=(height-cap)/floors;
        const courtyardEdges=inner.flatMap(h=>h.map((a,i)=>frame(a,h[(i+1)%h.length])));
        const outerEdges=sections?sections.flatMap(ring=>ring.map((a,i)=>frame(a,ring[(i+1)%ring.length]))):edges;
        for(const e of outerEdges.concat(courtyardEdges)) {
          if(spec.authoredWall?.(e))continue;
          const {len}=e, left=-len/2,right=len/2;
          const rect=(a,b,y,t,c,k=0,z=0)=>{ if(b>a+.002 && t>y+.002) face(shell,[e.world(a,y,z),e.world(b,y,z),e.world(b,t,z),e.world(a,t,z)],c,k); };
          // Some brick facades carry the same bond down to the sloping lawn.
          if(spec.continuousCladding)rect(left,right,base,ground,wall,kind);
          else rect(left,right,base,ground,trim);
          const dir=Math.abs(e.nx)>Math.abs(e.nz)?(e.nx>0?"E":"W"):(e.nz>0?"S":"N");
          const opening=Object.assign({},spec.openings,spec.elevations?.[dir],e===front && spec.elevations?.front);
          if (spec.plain || opening.blank || len<1.55 || (spec.blank||[]).includes(dir)) rect(left,right,ground,ground+height-cap,wall,kind);
          else {
            const bays=Math.max(1,Math.round(len/(opening.bay || spec.bay || 3.4))), bay=len/bays;
            const widthRatio=opening.width ?? format[0], lin=opening.sill ?? format[1], head=opening.head ?? format[2];
            const sash=sashIndex[opening.sash] ?? sashIndex.pair;
            for(let f=0;f<floors;f++) {
              const y=ground+f*story, sill=y+lin*story, lintel=y+head*story;
              rect(left,right,y,sill,wall,kind); rect(left,right,lintel,y+story,wall,kind);
              let last=left;
              for(let j=0;j<bays;j++) {
                const x=left+bay*(j+.5),w=bay*widthRatio;
                rect(last,x-w/2,sill,lintel,wall,kind); last=x+w/2;
                const [wx,wy,wz]=e.world(x,(sill+lintel)/2,0);
                windows.push([wx,wy,wz,e.nx,e.nz,w,lintel-sill,glass,1-.10*((j+f*7)%5)/4,sash,hasBlinds]);
              }
              rect(last,right,sill,lintel,wall,kind);
            }
          }
          rect(left,right,ground+height-cap,ground+height,trim);
        }
        const ringVectors=ring=>ring.map(q=>new T.Vector2(...q));
        for(const ring of sections || [shape]){
          const voids=sections?[]:inner,points=ring.concat(...voids);
          for(const tri of T.ShapeUtils.triangulateShape(ringVectors(ring),voids.map(ringVectors)))
            face(shell,tri.slice().reverse().map(i=>[points[i][0],ground+height,points[i][1]]),roof);
        }
      }
      if(spec.custom && spec.skirt!==false && ground-base>.55) {
        for(const e of edges) face(shell,[e.world(-e.len/2,base,0),e.world(e.len/2,base,0),e.world(e.len/2,ground,0),e.world(-e.len/2,ground,0)],spec.wall||"#999991");
      }
      if(spec.detail) spec.detail(ctx);
      for(const [x,z,nx,nz,out] of sideDoors[b.osm] || []){
        const sill=pavingAt(x+1.2*nx,z+1.2*nz);
        const plate=(l,r,lo,hi,depth,tint,finish)=>{
          const point=(u,v)=>[x+nz*u+nx*(out+depth),sill+v,z-nx*u+nz*(out+depth)];
          face(shell,[point(l,lo),point(r,lo),point(r,hi),point(l,hi)],tint,finish);
        };
        plate(-.67,.67,.015,2.23,0,"#8c9695",0);
        plate(-.60,.60,.055,2.16,.012,"#525d5e",0);
        plate(-.48,.48,1.05,1.99,.020,"#4a666b",4);
        plate(.46,.51,.88,1.13,.032,"#b8bcaf",0);
        plate(-.60,.60,.07,.21,.026,"#99a3a0",0);
      }
      if(windows.length>firstWindow)tintStreetPanes(b,ground,windows,firstWindow);
      const bounds=shadeBuilding(shell,firstIndex,firstVertex,windows,firstWindow,ground,height,b.district!=null);
      if(b.district!=null)K.districtLightRanges?.push({b,pos:shell.pos,col:shell.col,norm:shell.norm,
        start:firstVertex,end:shell.pos.length,ground});
      if(bounds)groups.get(key).ranges.push({start:firstIndex,end:shell.idx.length,bounds});
      return ground+height;
    }
    function finish() {
      K.prepareMasonry=()=>loadMasonry(K.renderer);
      const roofs=reflectionRoofMap(K,groups);
      // District meshes may render before the first visible campus shell.
      // All consumers share the same four-metre refresh threshold.
      if(K.tier==="high" && roofs)K.refreshDistrictProbe=roofs.update;
      // The procedural facade atlas uses the same sky and local probe.
      K.glazeDistrictWall=shader=>glazing(shader,K.scene.background,"paneMask",roofs);
      // Share the local skyline with transparent storefront panes. Keep the
      // opaque fittings in their original batches and skip this pass on low.
      const storefront = new T.MeshStandardMaterial({
        roughness:.16, metalness:0, color:0x52676b, transparent:true, opacity:.14, depthWrite:false, side:T.DoubleSide
      });
      storefront.forceSinglePass=true;
      const glazePane=shader=>glazing(shader,K.scene.background,"1.",roofs,true);
      storefront.onBeforeCompile=glazePane;
      // Use the same optical model for a closed door and an open leaf.
      for(const e of K.interiors?.entries || []) {
        e.glaze=material=>{material.onBeforeCompile=glazePane;};
        for(const {door} of e.openings)door.group.traverse(o=>{if(o.name==="door-glass")e.glaze(o.material);});
      }
      const meshes=[], solid=wallMaterial(K.tier,K.scene.background,roofs), sharedWindow=windowGeometry();
      const streetWindow=K.tier==="high" ? windowGeometry(true) : sharedWindow;
      const glassMat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.48,metalness:0});
      const nightWindow={value:0};
      K.onFrame(()=>{nightWindow.value=K.liveEnvironment?.night?1:0;});
      glassMat.onBeforeCompile=s=>{
        K.districtGlazing?.(s);
        s.uniforms.kaistNightWindow=nightWindow;
        const interfaces = `varying vec4 opening; varying vec2 paneSize; varying vec3 room;
          varying float pane; varying vec2 insideOffset; varying float streetWindow;\n`;
        s.vertexShader = "attribute float surfaceKind; attribute float sash; attribute vec3 roomState;\n" + interfaces + s.vertexShader;
        s.fragmentShader = "uniform float kaistNightWindow;\n" + interfaces + s.fragmentShader;
        s.vertexShader=s.vertexShader.replace("#include <beginnormal_vertex>",`#include <beginnormal_vertex>
          if (surfaceKind == 3. && sash == 1.) objectNormal.xy = vec2(-normal.y,normal.x);`);
        s.vertexShader=s.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
          paneSize = vec2(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz));
          if (surfaceKind == 3. && sash == 1.) {
            transformed.xy = vec2(-position.y, .214 + position.x/paneSize.y);
            transformed.z += .004; // The toplight rail laps the vertical section.
          } else if (surfaceKind == 2. || surfaceKind == 3.) {
            bool triple = sash == 3.;
            bool visible = surfaceKind == 2. ? sash != 2. : triple;
            float centre = triple ? (surfaceKind == 2. ? -1./6. : 1./6.) : 0.;
            transformed.x = centre + position.x/paneSize.x;
            if (!visible) transformed=vec3(0.,0.,-.146);
          } else if (surfaceKind == 6.) {
            // Preserve the 40 mm profile on wide windows, limiting the
            // inset to a fifth of the span on small ventilation lights.
            vec2 inset = min(vec2(.2),.04/paneSize);
            transformed.xy=sign(position.xy)*(.5-inset*(1.-step(vec2(.49),abs(position.xy))));
          } else if (surfaceKind == 5.) {
            transformed.y = -.5 + position.y/paneSize.y;
          }
          opening = vec4(position.xy * paneSize, sash, position.y + .5);
          room = roomState;
          vec2 pXZ=instanceMatrix[3].xz;
          streetWindow=float(pXZ.x>-1510. && pXZ.x< -170. && pXZ.y>510. && pXZ.y<1150.);
          // Project the line of sight another 18 cm into the room, to the blind.
          vec3 cameraRay = cameraPosition - (instanceMatrix * vec4(position,1.)).xyz;
          vec2 tangent = vec2(dot(cameraRay,instanceMatrix[0].xyz)/paneSize.x,cameraRay.y);
          insideOffset = -.18 * clamp(tangent/max(.1,dot(cameraRay,instanceMatrix[2].xyz)),vec2(-4.),vec2(4.));`);
        s.fragmentShader=s.fragmentShader.replace("#include <color_fragment>",`#include <color_fragment>
          float frameCover = 0.;
          float interiorLight = .95;
          float shadeCover = 0.;
          if(pane>.5){
            // Work in metres so a wide ribbon window has the same gasket and
            // aluminium section as a narrow dormitory window. Integrate subpixel bars.
            vec2 aa = max(fwidth(opening.xy),vec2(.0005));
            vec2 edge = .5*paneSize - abs(opening.xy);
            bool single = opening.z > 1.5 && opening.z < 2.5;
            float barX = opening.z > 2.5 ? abs(abs(opening.x)-paneSize.x/6.) : abs(opening.x);
            float jointX = single ? edge.x : min(edge.x,barX);
            float jointY = opening.z > .5 && opening.z < 1.5
              ? min(edge.y,abs(opening.y-.214*paneSize.y)) : edge.y;
            vec2 dist = vec2(jointX,jointY);
            vec2 gasket = clamp((.040-dist)/aa+.5,0.,1.) * min(vec2(1.),.080/aa);
            vec2 metal = clamp((.026-dist)/aa+.5,0.,1.) * min(vec2(1.),.052/aa);
            frameCover = max(gasket.x,gasket.y);
            // Roller blinds remain fixed to their room when walking past.
            float shadeBottom = (.5-room.y)*paneSize.y;
            float behindY = opening.y+insideOffset.y;
            if(room.y > 0. && room.y < 1.){
              shadeCover = smoothstep(shadeBottom-aa.y*.5,shadeBottom+aa.y*.5,behindY)
                * smoothstep(-aa.x,aa.x,paneSize.x*.5-abs(opening.x+insideOffset.x));
            }
            // The wall return and lintel shade the edge of the room through
            // the glazing. Their projected edge changes as the observer walks.
            vec2 roomEdge = .5*paneSize - abs(opening.xy+insideOffset);
            float headShadow = smoothstep(-aa.y,.14+aa.y,.5*paneSize.y-behindY);
            float jambShadow = smoothstep(-aa.x,.09+aa.x,roomEdge.x);
            diffuseColor.rgb *= (.61 + .29*opening.w) * (.72+.28*headShadow*jambShadow);
            // Occlude light at the head and jambs and retain the warm
            // blind silhouette. Avoid a flat white quad after dark.
            if(streetWindow>.5 && kaistNightWindow>.5){
              float level=smoothstep(-.5,.42,opening.y/paneSize.y);
              interiorLight=(.31+.37*level)*(.48+.52*headShadow*jambShadow);
            }
            // Intersect the sightline with a shallow room behind occupied windows.
            // Floor, back wall and ceiling share a fixed enclosure as the camera moves.
            if(room.z>0. && length(vViewPosition)<35.) {
              vec2 slope=insideOffset/.18;
              vec2 lo=vec2(-paneSize.x*.5-.48,-paneSize.y*.5-.78);
              vec2 hi=vec2(paneSize.x*.5+.48,paneSize.y*.5+.34);
              vec2 walls=mix(lo,hi,step(vec2(0.),slope));
              vec2 travel=abs(walls-opening.xy)/max(abs(slope),vec2(.0001));
              float depth=1.65+1.3*room.z;
              float along=min(depth,min(travel.x,travel.y));
              vec2 hit=opening.xy+slope*along;
              float ontoBack=smoothstep(depth-.08,depth,along);
              float floorLevel=(hit.y-lo.y)/(hi.y-lo.y);
              float side=step(travel.x,travel.y);
              vec3 roomTint=mix(vec3(.08,.083,.081),vec3(.25,.25,.23),step(0.,slope.y));
              roomTint=mix(roomTint,vec3(.18,.17,.15),side);
              roomTint=mix(roomTint,vec3(.13,.145,.154)*(.75+.35*room.z),ontoBack);
              float lightFalloff=mix(1.,.70,along/depth)*mix(.79,1.05,floorLevel);
              roomTint*=lightFalloff*(.70+.30*smoothstep(0.,.07,floorLevel));
              // The ceiling meets the back and side walls at a darker seam.
              // Anchor it in room coordinates so it stays put when walking.
              if(streetWindow>.5) {
                // Only count the other plane, never the hit plane itself.
                float adjacent=travel.y < min(depth,travel.x)
                  ? min(depth-along,min(hit.x-lo.x,hi.x-hit.x))
                  : min(hi.y-hit.y,hit.y-lo.y);
                roomTint*=.69+.31*smoothstep(0.,.19,max(0.,adjacent));
              }
              // A recessed ceiling light in the same shallow room.
              // Shade the ceiling hit only, with a softer wall wash.
              // The fixture stays fixed behind the glass as the eye moves.
              if(streetWindow>.5 && kaistNightWindow>.5 && room.x>0.){
                float nearRoom=1.-smoothstep(16.,35.,length(vViewPosition));
                vec2 lightUV=vec2(hit.x,along-depth*.53);
                float ceiling=step(.999,floorLevel)*(1.-ontoBack)*(1.-side);
                vec2 edgeLight=abs(lightUV)-vec2(min(.54,paneSize.x*.37),.105);
                float blur=max(.02,max(aa.x,aa.y)*2.);
                float lamp=1.-smoothstep(-blur,blur,max(edgeLight.x,edgeLight.y));
                float wash=.24*floorLevel/(1.+dot(lightUV,lightUV));
                interiorLight+=nearRoom*(wash+ceiling*lamp*1.1);
              }
              diffuseColor.rgb=mix(diffuseColor.rgb,roomTint,.72*(1.-smoothstep(18.,35.,length(vViewPosition))));
            }
            ${K.districtGlazing?`if(streetWindow>.5){
              vec2 st=opening.xy/paneSize+.5;
              // Crop for narrow panes instead of stretching a whole bank of windows.
              st.x=.5+(st.x-.5)*clamp(.48*paneSize.x/paneSize.y,.3,1.);
              float seed=room.z>0.?room.z:fract(room.x*13.71);
              float paneWeight=mix(.28,.54,fract(seed*7.39));
              diffuseColor.rgb=districtPane(diffuseColor.rgb,st,seed,paneWeight*(1.-kaistNightWindow));
              // Keep the daylight tint tied to the room, even across LOD changes.
              float warm=smoothstep(.32,.78,seed);
              diffuseColor.rgb*=mix(vec3(.93,.98,1.04),vec3(1.05,1.,.93),warm);
            }`:""}
            vec3 fabric=vec3(.39,.39,.33);
            if(streetWindow>.5 && room.y>0.){
              // Estimated roller shade. Include the projected head and jamb
              // shadows after the room and sky tint, with a filtered 24 mm hem.
              float hem=clamp((.024-(behindY-shadeBottom))/aa.y+.5,0.,1.)
                * min(1.,.024/aa.y);
              float sideLight=.72+.28*headShadow*jambShadow;
              // Alternate flat shades with slats on the existing
              // blind plane. Fade before the 50 mm pitch aliases.
              float detail=1.-smoothstep(.009,.025,aa.y);
              if(room.z>.53 && detail>0.){
                float slat=cos((behindY-shadeBottom)*125.663706);
                float relief=detail*slat*(1.-hem);
                fabric*=1.+.21*relief;
                interiorLight*=1.-.24*relief*shadeCover;
              }
              fabric*=sideLight*(1.-.32*hem);
              fabric*=mix(vec3(.96,.99,1.06),vec3(1.06,1.,.95),room.z);
            }
            diffuseColor.rgb = mix(diffuseColor.rgb,fabric,.69*shadeCover);
            diffuseColor.rgb = mix(diffuseColor.rgb,vec3(.042,.052,.054),frameCover);
            diffuseColor.rgb = mix(diffuseColor.rgb,vec3(.27,.30,.30),max(metal.x,metal.y));
          }`);
        s.fragmentShader=s.fragmentShader.replace("#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
          if(pane>.5)roughnessFactor=mix(.19,.49,frameCover);`);
        glazing(s,K.scene.background,"pane * (1.-frameCover)",roofs);
        s.fragmentShader=s.fragmentShader.replace("#include <opaque_fragment>",`if(pane>.5) outgoingLight+=vec3(1.0,.63,.28)*room.x*kaistNightWindow*(1.-frameCover)*(1.-.65*shadeCover)*interiorLight;
          #include <opaque_fragment>`);
        s.vertexShader=s.vertexShader.replace("#include <color_vertex>",`#include <color_vertex>
          pane=float(surfaceKind == 1.);
          #ifdef USE_INSTANCING_COLOR
            vColor.xyz = color.xyz * mix(vec3(1.), instanceColor.xyz, pane);
          #endif`);
      };
      // Long street sectors often pass the sphere test even behind the
      // viewer. Check their existing bounds before submitting window instances.
      const frustum=new T.Frustum(),clip=new T.Matrix4();
      const windowDraws=[];
      for(const [key,chunk] of groups) {
        const ranges=chunk.ranges,fullCount=shellRanges(chunk.shell,ranges);
        const mesh=new T.Mesh(geometry(chunk.shell),solid);
        const restore=()=>mesh.geometry.setDrawRange(0,fullCount);
        restore();
        const eye=new T.Vector3();
        mesh.onBeforeRender=(renderer,scene,camera)=>{
          clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(mesh.matrixWorld);
          frustum.setFromProjectionMatrix(clip);
          let cutoff=Infinity;
          if(fullCount!==Infinity && camera.isPerspectiveCamera){
            eye.setFromMatrixPosition(camera.matrixWorld);
            mesh.worldToLocal(eye);
            // Keep a 10 cm return until it projects below roughly one pixel.
            cutoff=Math.max(50,.05*renderer.domElement.height*camera.projectionMatrix.elements[5]);
          }
          trimShell(mesh.geometry,ranges,frustum,eye,cutoff);
          if(roofs)roofs.update(camera);
        };
        // Other cameras and shadow passes must see the original index range.
        mesh.onAfterRender=restore;
        mesh.name="campus-walls-"+key;mesh.receiveShadow=true;mesh.castShadow=K.renderer.shadowMap.enabled;meshes.push(mesh);
        if(chunk.shopGlass) {
          const glass=new T.Mesh(geometry(chunk.shopGlass),storefront);
          glass.name="district-glass-"+key;
          const runs=sheetRanges(glass.geometry);
          glass.onBeforeRender=(_renderer,_scene,camera)=>{
            clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(glass.matrixWorld);
            frustum.setFromProjectionMatrix(clip);
            trimShell(glass.geometry,runs,frustum);
            if(roofs && glass.geometry.drawRange.count)roofs.update(camera);
          };
          glass.onAfterRender=()=>glass.geometry.setDrawRange(0,Infinity);
          meshes.push(glass);
        }
        if(chunk.windows.length)windowDraws.push(...windowGroups(key,chunk));
      }
      for(const [key,chunk] of windowDraws){
        const eye=new T.Vector3();
        // Sector draw ranges and instance state are independent. Reuse
        // immutable frame buffers rather than uploading a copy per sector.
        const model=chunk.district?streetWindow:sharedWindow;
        const windowFrame=new T.BufferGeometry(),sashes=new Uint8Array(chunk.windows.length);
        windowFrame.setIndex(model.index);
        for(const [name,attribute] of Object.entries(model.attributes))
          windowFrame.setAttribute(name,attribute);
        windowFrame.userData={...model.userData};
        windowFrame.setAttribute("sash",new T.InstancedBufferAttribute(sashes,1));
        const rooms=new Float32Array(chunk.windows.length*3);
        windowFrame.setAttribute("roomState",new T.InstancedBufferAttribute(rooms,3));
        const panes=new T.InstancedMesh(windowFrame,glassMat,chunk.windows.length), m=new T.Matrix4(), c=new T.Color();
        chunk.windows.forEach(([x,y,z,nx,nz,w,h,glass,shade,sash,hasBlinds],i)=>{
          sashes[i]=sash;
          const n=Math.sin(x*12.9898+y*78.233+z*37.719)*43758.5453;
          const seed=n-Math.floor(n);
          rooms[3*i]=seed<.34? .65+.35*(Math.sin(y*.9)*.5+.5):0;
          const blind=(seed*17.31)%1;
          rooms[3*i+1]=hasBlinds && blind>.64 ? .18+.68*(blind-.64)/.36 : 0;
          rooms[3*i+2]=hasBlinds ? .1+.9*seed : 0;
          m.set(nz*w,0,nx,x, 0,h,0,y, -nx*w,0,nz,z, 0,0,0,1); panes.setMatrixAt(i,m);
          panes.setColorAt(i,c.copy(color(glass)).multiplyScalar(shade));
        });
        // Keep the projected sash in the glass shader at every distance. The
        // separate aluminium sections matter only within a few dozen metres.
        // A sector shares one draw call for all three levels of detail.
        const paneBoxes=[],tmpBox=new T.Box3();
        windowFrame.computeBoundingBox();
        panes.boundingBox=new T.Box3();
        for(let i=0;i<panes.count;i++){
          if(i%paneBatchSize===0)paneBoxes.push(new T.Box3());
          panes.getMatrixAt(i,m);
          // Pad for fixed-width sections moved by the vertex shader.
          tmpBox.copy(windowFrame.boundingBox).applyMatrix4(m);
          panes.boundingBox.union(tmpBox);
          paneBoxes[paneBoxes.length-1].union(tmpBox.expandByScalar(.05));
        }
        const totalPanes=panes.count;
        panes.onBeforeRender=(renderer,scene,camera)=>{
          clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(panes.matrixWorld);
          frustum.setFromProjectionMatrix(clip);
          if(!frustum.intersectsBox(panes.boundingBox)){
            windowFrame.setDrawRange(0,0);
            return;
          }
          const focalPixels=renderer.domElement.height*camera.projectionMatrix.elements[5]*.5;
          eye.setFromMatrixPosition(camera.matrixWorld);
          panes.worldToLocal(eye);
          const far=Math.max(100,.24*focalPixels);
          const near=Math.max(22,.050*focalPixels);
          const bead=windowFrame.userData.mullionStart ? Math.max(8,.019*focalPixels) : near;
          // A batch may straddle a street or the camera. Refine only the
          // trailing batch and batches that could require a finer profile.
          // Work backwards so the first visible pane fixes the draw count.
          let count=0,cutoff=far,start=windowFrame.userData.glassStart;
          for(let i=paneBoxes.length-1;i>=0 && cutoff>0;i--){
            const box=paneBoxes[i];
            if(count && box.distanceToPoint(eye)>cutoff)continue;
            if(!frustum.intersectsBox(box))continue;
            const first=i*paneBatchSize,end=Math.min(totalPanes,first+paneBatchSize);
            for(let j=end-1;j>=first && cutoff>0;j--){
              panes.getMatrixAt(j,m);
              tmpBox.copy(windowFrame.boundingBox).applyMatrix4(m).expandByScalar(.05);
              if(!frustum.intersectsBox(tmpBox))continue;
              if(!count)count=j+1;
              const range=tmpBox.distanceToPoint(eye);
              if(range>cutoff)continue;
              if(range<=bead){start=0;cutoff=0;}
              else if(range<=near){start=windowFrame.userData.mullionStart;cutoff=bead;}
              else {start=windowFrame.userData.revealStart;cutoff=near;}
            }
          }
          panes.count=count;
          if(!count){windowFrame.setDrawRange(0,0);return;}
          if(roofs)roofs.update(camera);
          windowFrame.setDrawRange(start,windowFrame.index.count-start);
        };
        panes.onAfterRender=()=>{
          panes.count=totalPanes;
          windowFrame.setDrawRange(0,Infinity);
        };
        panes.name="campus-windows-"+key;panes.receiveShadow=true;panes.computeBoundingSphere();
        meshes.push(panes);
      }
      drawSigns(meshes,signs,K.signMaterial,K.tier==="high");K.scene.add(...meshes);groups.clear();signs.length=0;
      return meshes;
    }
    return { floors:b=>profile(b)?.floors || b.fl, footprint:b=>profile(b)?.footprint, applies:b=>b.in || Boolean(profiles["osm:"+b.osm]), add,finish,walkHeightAt,blocksWalk };
  };
  // 글자는 실제 글꼴 너비로 패킹하고 같은 비율로 월드에 배치한다.
  function drawSigns(meshes,signs,signMaterial,high) {
    const size=1024, font='600 42px "Apple SD Gothic Neo","Malgun Gothic",sans-serif';
    // Keep street signs on neighbouring buildings in the same texture.
    // Interleave the coordinates of 64 m blocks so a page need not span
    // the full map. Equal cells retain insertion order (layered lettering).
    function spread(n){
      n=(n|(n<<4))&0x0f0f;
      n=(n|(n<<2))&0x3333;
      return (n|(n<<1))&0x5555;
    }
    for(const s of signs){
      const [x,,z]=s.world(s.x,s.y,s.z);
      s.cell=spread(128+Math.floor(x/64))+2*spread(128+Math.floor(z/64));
    }
    signs.sort((a,b)=>a.cell-b.cell);
    const clip=new T.Matrix4(),frustum=new T.Frustum();
    let atlas,pen,buf,x,y;
    function reset() {
      atlas=document.createElement("canvas");atlas.width=atlas.height=size;pen=atlas.getContext("2d");
      pen.font=font;pen.textBaseline="middle";buf=buffer();x=2;y=2;
    }
    function flush() {
      if(!buf.idx.length) return;
      const map=new T.CanvasTexture(atlas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
      const params={map,side:T.DoubleSide,alphaTest:.3};
      const mesh=new T.Mesh(geometry(buf),signMaterial?signMaterial(params):new T.MeshBasicMaterial(params));
      mesh.name="campus-signs";
      // The HDR target can lose MSAA on resize. Retain the original
      // cutout on single-sample targets and when drawing directly.
      const mat=mesh.material,coverage=high && mat.isMeshStandardMaterial ? {value:false} : null;
      if(coverage){
        mat.onBeforeCompile=shader=>{
          shader.uniforms.signCoverage=coverage;
          shader.fragmentShader="uniform bool signCoverage;\n"+shader.fragmentShader
            .replace("#include <alphatest_fragment>",`
              if (signCoverage) {
                // Preserve fine strokes while discarding empty atlas gutters.
                if (diffuseColor.a < .1) discard;
                diffuseColor.a = smoothstep(.08, .72, diffuseColor.a);
              } else {
                #include <alphatest_fragment>
              }`)
            // Three r160 forces alpha to one on opaque materials.
            .replace("#include <opaque_fragment>",`
              float inkCoverage = diffuseColor.a;
              #include <opaque_fragment>
              if (signCoverage) gl_FragColor.a = inkCoverage;`);
        };
      }
      // Label sheets are often flat, so the bounding sphere can extend
      // far past a street corner. Test runs of four printed quads.
      const runs=sheetRanges(mesh.geometry);
      mesh.onBeforeRender=(_renderer,_scene,camera)=>{
        if(coverage)mat.alphaToCoverage=coverage.value=_renderer.getRenderTarget()?.samples>1;
        clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(mesh.matrixWorld);
        frustum.setFromProjectionMatrix(clip);
        trimShell(mesh.geometry,runs,frustum);
      };
      mesh.onAfterRender=()=>mesh.geometry.setDrawRange(0,Infinity);
      meshes.push(mesh);
    }
    reset();
    for(const s of signs) {
      const w=Math.ceil(pen.measureText(s.text).width)+12,h=56;
      if(w>size-4) continue;
      if(x+w>size-2){x=2;y+=h+4;}
      if(y+h>size-2){flush();reset();}
      if(s.colors.paper!==null){pen.fillStyle=s.colors.paper || "#253538";pen.fillRect(x,y,w,h);}
      // Estimated depth cue on selected raised letters. Keep the relief
      // within the existing six-pixel gutter and leave printed copy flat.
      if(high && s.colors.reliefInk && s.colors.paper===null){
        pen.fillStyle=s.colors.reliefInk;
        pen.fillText(s.text,x+7,y+h/2+2);
      }
      pen.fillStyle=s.colors.ink || "#f9f8ed";pen.fillText(s.text,x+6,y+h/2);
      const scale=Math.min(s.maxWidth/w,s.h/h), half=w*scale/2, b=s.y-h*scale/2,t=s.y+h*scale/2;
      const [nx,nz]=s.normal;
      face(buf,[[-half,b],[half,b],[half,t],[-half,t]].map(([u,v])=>
        s.world(s.x-u*nz+.008*nx,v,s.z+u*nx+.008*nz)),"#fff");
      buf.uv.splice(-8,8,x/size,1-(y+h)/size,(x+w)/size,1-(y+h)/size,(x+w)/size,1-y/size,x/size,1-y/size);
      x+=w+4;
    }
    flush();
  }
})();
