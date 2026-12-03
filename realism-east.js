/* KAIST Daejeon east campus. Coordinates in plans are campus.json metres. */
(() => {
  const profiles = {};
  const hex = {
    tile: '#d3d3c9', slate: '#778084', clear: '#608487', white: '#dedfd6',
    mullion: '#8b979a', darkGlass: '#35505b', gray: '#aaaeb1', metal: '#677478'
  };
  function profile(style, wall, roof, glass, bay, front, floors, detail) {
    return {style, wall, roof, glass, bay, front, floors, ...(detail && {detail})};
  }
  function custom(floors, height, front, detail) {
    return {style: 'hall', wall: hex.tile, roof: hex.slate, glass: hex.clear, front, floors, height, custom: true, detail};
  }
  function worldPlan(c, points) { return points.map(([x,z]) => c.localPoint(x,z)); }
  function center(points) {
    return points.reduce(([x,z], p) => [x+p[0]/points.length,z+p[1]/points.length], [0,0]);
  }
  function scale(points, factor) {
    const [cx,cz] = center(points);
    return points.map(([x,z]) => [cx+(x-cx)*factor,cz+(z-cz)*factor]);
  }
  function tween(a,b,t) { return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]; }
  function side(c,a,b,lo,hi,color,finish) {
    c.face([[a[0],lo,a[1]],[b[0],lo,b[1]],[b[0],hi,b[1]],[a[0],hi,a[1]]],color,finish);
  }
  function triangulate(points) {
    return THREE.ShapeUtils.triangulateShape(points.map(([x,z]) => new THREE.Vector2(x,z)), []);
  }
  function cap(c,points,y,col) {
    for (const tri of triangulate(points)) c.face(tri.map(i => [points[i][0],y,points[i][1]]), col);
  }
  // Walls follow each return of the mapped footprint. Replace its own face with
  // the constituent pieces so glazing and spandrels never share a depth plane.
  function shell(c,points,lo,hi,wall,roof,glass,rows=0,pitch=3,vertical=.12,spandrel=.2,openEdge,overlook) {
    edges(c,points,e=>{
      if(e.a===openEdge)return;
      if (!rows || e.length<1.2) { e.rect(0,e.length,lo,hi,0,wall); return; }
      const count=Math.max(1,Math.round(e.length/pitch)), bay=e.length/count;
      const floor=(hi-lo)/rows, post=bay*vertical;
      // The continuous pane sits just behind the projecting mullions or stone piers.
      // Its shadowed head and sill are visible when walking along a curtain wall.
      const reveal=Math.min(.17,post*.46);
      for (let row=0;row<rows;row++) {
        const y=lo+row*floor, glassTop=y+floor*(1-spandrel);
        if(overlook?.has(e.a)){
          // World map rings are counter-clockwise. Reverse the usual double-
          // sided pane to keep just its outward reflection from the promenade.
          c.face([e.point(e.length,y,-reveal),e.point(0,y,-reveal),
            e.point(0,glassTop,-reveal),e.point(e.length,glassTop,-reveal)],glass,'exteriorGlass');
        }else e.rect(0,e.length,y,glassTop,-reveal,glass,'glass');
        e.rect(0,e.length,glassTop,y+floor,0,wall);
        for (const h of [y,glassTop])
          c.face([e.point(0,h),e.point(e.length,h),e.point(e.length,h,-reveal),e.point(0,h,-reveal)],wall);
        for (let n=0;n<count;n++) {
          const end=(n+1)*bay, start=end-post;
          e.rect(start,end,y,glassTop,0,wall);
          for (const u of [start,end])
            c.face([e.point(u,y),e.point(u,glassTop),e.point(u,glassTop,-reveal),e.point(u,y,-reveal)],wall);
        }
        c.face([e.point(0,y),e.point(0,glassTop),e.point(0,glassTop,-reveal),e.point(0,y,-reveal)],wall);
      }
    });
    cap(c,points,hi,roof);
  }
  function beam(c,a,b,r,color){
    const start=new THREE.Vector3(...a),end=new THREE.Vector3(...b);
    const dir=end.clone().sub(start).normalize();
    const across=dir.clone().cross(Math.abs(dir.y)<.9 ? new THREE.Vector3(0,1,0) : new THREE.Vector3(1,0,0)).normalize().multiplyScalar(r);
    const up=dir.clone().cross(across);
    const corner=(p,i)=>p.clone().addScaledVector(across,i===0||i===3?-1:1).addScaledVector(up,i<2?-1:1).toArray();
    for(let i=0;i<4;i++)c.face([corner(start,i),corner(start,(i+1)%4),corner(end,(i+1)%4),corner(end,i)],color);
  }
  function panel(c,x,z,w,y,h,color,barColor,bays,rows) {
    c.box(x,y,z,w,h,.18,color,'glass');
    for(let i=1;i<bays;i++) c.box(x+w*(i/bays-.5),y,z-.15,.12,h,.16,barColor);
    for(let i=1;i<rows;i++) c.box(x,y+h*i/rows,z-.15,w,.12,.16,barColor);
  }
  function canopy(c,x,w,projection,columns,color) {
    c.box(x,3.4,-projection/2,w,.38,projection,color);
    if (columns) for (const side of [-1,1]) c.box(x+side*(w/2-.27),0,-projection+.28,.33,3.4,.33,color);
  }
  // Distances along a facade are measured in metres. Positive depth is outside.
  function edges(c, polygon, visit) {
    const winding=Math.sign(polygon.reduce((sum,a,i)=>{
      const b=polygon[(i+1)%polygon.length];return sum+a[0]*b[1]-b[0]*a[1];
    },0));
    polygon.forEach((a,i)=>{
      const b=polygon[(i+1)%polygon.length], length=Math.hypot(b[0]-a[0],b[1]-a[1]);
      if(length<.05) return;
      const dx=(b[0]-a[0])/length, dz=(b[1]-a[1])/length;
      const point=(u,y,out=0)=>[a[0]+dx*u+dz*winding*out,y,a[1]+dz*u-dx*winding*out];
      const rect=(l,r,bottom,top,out,col,finish)=>{
        if(r-l>.008 && top-bottom>.008) c.face([point(l,bottom,out),point(r,bottom,out),point(r,top,out),point(l,top,out)],col,finish);
      };
      visit({length,point,rect,a,b},i);
    });
  }
  function ledge(c,e,l,r,y,h,out,col) {
    e.rect(l,r,y,y+h,out,col);
    for(const level of [y,y+h])
      c.face([e.point(l,level),e.point(r,level),e.point(r,level,out),e.point(l,level,out)],col);
    for(const u of [l,r])
      c.face([e.point(u,y),e.point(u,y+h),e.point(u,y+h,out),e.point(u,y,out)],col);
  }
  function windowRun(c,e,l,r,bottom,top,glass,pitch=1.55,depth=.15,transom=true,frame='#879396') {
    const n=Math.max(1,Math.round((r-l)/pitch)),back=-depth;
    const rim=Math.min(.057,(r-l)*.06,(top-bottom)*.06);
    const gasket=.013, front=back+.040;
    // A dark glazing seal sits behind the proud aluminium extrusion. Keep it and
    // the sill at their physical width even on a double-height shop window.
    e.rect(l,r,bottom,top,back,frame,'paint');
    e.rect(l+rim,r-rim,bottom+rim,top-rim,back+.007,'#384345','paint');
    e.rect(l+rim+gasket,r-rim-gasket,bottom+rim+gasket,top-rim-gasket,back+.014,glass,'glass');
    for(const u of [l,r])
      c.face([e.point(u,bottom),e.point(u,top),e.point(u,top,back),e.point(u,bottom,back)],'#818a86','paint');
    for(const y of [bottom,top])
      c.face([e.point(l,y),e.point(r,y),e.point(r,y,back),e.point(l,y,back)],'#979e99','paint');
    for(let k=1;k<n;k++) {
      const u=l+(r-l)*k/n;
      e.rect(u-.038,u+.038,bottom+rim,top-rim,front,frame,'paint');
      c.face([e.point(u+.038,bottom+rim,front),e.point(u+.038,top-rim,front),
        e.point(u+.038,top-rim,back),e.point(u+.038,bottom+rim,back)],'#586368','paint');
    }
    if(transom) {
      const y=bottom+(top-bottom)*(transom===true?.69:transom);
      e.rect(l+rim,r-rim,y-.033,y+.033,front+.008,frame,'paint');
    }
    // A sloped drip keeps the glass visually behind the masonry in a raking view.
    c.face([e.point(l,bottom+.025,back),e.point(r,bottom+.025,back),
      e.point(r,bottom-.014,.025),e.point(l,bottom-.014,.025)],frame,'paint');
  }
  function glazingRows(c,p,lo,hi,{rows,bay,opening,sill,head,wall,glass,finish,depth=.14,pane=1.4,transom=false,frame}) {
    edges(c,p,e=>{
      const n=Math.max(1,Math.round(e.length/bay)),width=e.length/n;
      for(let f=0;f<rows;f++) {
        const floor=(hi-lo)/rows,y=lo+f*floor,bottom=y+sill*floor,top=y+head*floor;
        e.rect(0,e.length,y,bottom,0,wall,finish);e.rect(0,e.length,top,y+floor,0,wall,finish);
        let last=0;
        for(let j=0;j<n;j++) {
          const l=width*(j+(1-opening)/2),r=width*(j+(1+opening)/2);
          e.rect(last,l,bottom,top,0,wall,finish);
          windowRun(c,e,l,r,bottom,top,glass,pane,depth,transom,frame);last=r;
        }
        e.rect(last,e.length,bottom,top,0,wall,finish);
      }
    });
  }
  // A tagged entrance can lie on a return wall. Project it onto its nearest
  // footprint segment and draw the leaves parallel to that segment.
  function entranceWall(c,worldX,worldZ,plan=c.polygon) {
    const [x,z]=c.localPoint(worldX,worldZ);
    let nearest,miss=Infinity;
    edges(c,plan,e=>{
      const u=Math.min(e.length,Math.max(0,((x-e.a[0])*(e.b[0]-e.a[0])+(z-e.a[1])*(e.b[1]-e.a[1]))/e.length));
      const p=e.point(u,0),d=Math.hypot(p[0]-x,p[2]-z);
      if(d<miss){nearest={e,u};miss=d;}
    });
    return nearest;
  }
  // Use the walking surface at both ends of the threshold. The sampled floor
  // keeps the retained terrain from poking through the furnished public room.
  function entranceFloorRing(plan,centre,normal,half) {
    // The facade frame has a reflected Z axis. Positive u points to the
    // pedestrian's right when they face into the building from this doorway.
    const local=plan.map(([x,z])=>[x-centre[0],z-centre[2]]).map(([x,z])=>
      [-x*normal[1]+z*normal[0],-x*normal[0]-z*normal[1]]);
    const ring=window.KaistCampusInteriors.insetRing(local,.32);
    // Extend just the existing glazed vestibule to its real threshold. The
    // adjacent floor edge follows the recessed facade, even on the pond slope.
    let best=-1,depth=Infinity;
    ring.forEach((a,i)=>{
      const b=ring[(i+1)%ring.length];
      if(Math.min(a[0],b[0])> -half || Math.max(a[0],b[0])<half)return;
      const d=a[1]-(b[1]-a[1])*a[0]/(b[0]-a[0]);
      if(Math.abs(d)<depth){best=i;depth=Math.abs(d);}
    });
    const a=ring[best],b=ring[(best+1)%ring.length],side=Math.sign(b[0]-a[0])*half;
    if(Math.abs(a[1])<.06&&Math.abs(b[1])<.06){a[1]=.32;b[1]=.32;}
    const at=u=>[u,a[1]+(b[1]-a[1])*(u-a[0])/(b[0]-a[0])];
    ring.splice(best+1,0,at(-side),[-side,0],[side,0],at(side));
    return ring;
  }
  function publicEntrance(c,e,mid,out,spec,entryDepth,plan=c.polygon) {
    const centre=e.point(mid,0,out),normal=e.point(mid,0,out+1);
    const depths=[0,entryDepth/2,entryDepth],floorSamples=[];
    for(const u of [spec.room[0],0,spec.room[1]])for(const d of depths){
      const [x,,z]=e.point(mid+u,0,out-d);floorSamples.push(c.groundAt(x,z));
    }
    const floor=Math.max(c.walkAt(centre[0],centre[2]),...floorSamples)+.045;
    const outside=[normal[0]-centre[0],normal[2]-centre[2]];
    c.portal?.({...spec,center:[centre[0],floor,centre[2]],outside,frontWall:false,
      floorRings:[entranceFloorRing(plan,centre,outside,spec.room[1])]});
    const near=[],far=[];
    for(const u of [mid-spec.width/2-.24,mid+spec.width/2+.24]){
      const a=e.point(u,floor,out),b=e.point(u,0,out+spec.rampLength);
      b[1]=c.walkAt(b[0],b[2])+.025;
      near.push(a);far.push(b);
      c.face([a,b,[b[0],b[1]-.10,b[2]],[a[0],c.groundAt(a[0],a[2])-.10,a[2]]],'#a5a498','stone');
    }
    c.face([near[0],near[1],far[1],far[0]],'#c1bfb3','stone');
    return floor;
  }
  function doorLeaves(c,worldX,worldZ,width=3.2,out=.14,top=2.85,service=false,plan=c.polygon) {
    const {e,u}=entranceWall(c,worldX,worldZ,plan),left=u-width/2,right=u+width/2;
    const at=(l,r,b,t,d,color,finish)=>e.rect(u+l,u+r,b,t,d,color,finish);
    const half=width/2,leaves=service?half:Math.min(.98,half-.045);
    const head=service?top:2.18,metal=service?'#8b969c':'#aeb6af';
    ledge(c,e,left-.045,right+.045,.03,top+.06,out,'#626966');
    at(-half,half,.05,top,out+.014,service?'#aab3bc':'#40595d',service?'paint':'glass');
    for(const k of [-half+.025,-leaves,leaves,half-.025])at(k-.027,k+.027,.05,top,out+.022,metal,'paint');
    const single=width<1.55;
    if(!single)at(-.025,.025,.05,head,out+.03,metal,'paint');
    for(const y of [.06,head-.045,top-.04])at(-half,half,y,y+.048,out+.035,metal,'paint');
    for(const sign of single?[1]:[-1,1]){
      const a=sign*(single?half-.14:.135);
      beam(c,e.point(u+a,.90,out+.08),e.point(u+a,1.20,out+.08),.018,'#d0d3cb');
      const mid=single?0:sign*leaves*.5,foot=single?leaves:leaves*.48;
      at(mid-foot,mid+foot,.07,.15,out+.027,metal,'paint');
    }
  }
  // A course can combine different opening widths without stretching the sashes.
  function course(c,e,l,r,lo,hi,{wall,glass='#35464f',finish='stone',weights=[1],pitch=4.1,gap=.57,sill=.27,head=.74}) {
    const w=r-l;
    if(w<1.7){e.rect(l,r,lo,hi,0,wall,finish);return;}
    const n=Math.max(1,Math.round(w/pitch)), units=Array.from({length:n},(_,j)=>weights[j%weights.length]);
    const total=units.reduce((a,b)=>a+b),bottom=lo+(hi-lo)*sill,top=lo+(hi-lo)*head;
    e.rect(l,r,lo,bottom,0,wall,finish);e.rect(l,r,top,hi,0,wall,finish);
    let last=l;
    for(const unit of units){
      const next=last+w*unit/total,margin=Math.min(gap/2,(next-last)*.23);
      e.rect(last,last+margin,bottom,top,0,wall,finish);
      windowRun(c,e,last+margin,next-margin,bottom,top,glass,1.35,.26,false);
      e.rect(next-margin,next,bottom,top,0,wall,finish);
      last=next;
    }
  }
  // Punched end walls have isolated slots separated by a broad expanse of stone.
  function pairedSlots(c,e,lo,hi,wall,two=true) {
    const mid=e.length/2,sw=Math.min(two?.75:1.47,e.length*.14);
    const centers=two?[mid-sw*.82,mid+sw*.82]:[mid],bottom=lo+(hi-lo)*.23,top=lo+(hi-lo)*.78;
    e.rect(0,e.length,lo,bottom,0,wall,'panel');e.rect(0,e.length,top,hi,0,wall,'panel');
    let last=0;
    for(const x of centers){
      e.rect(last,x-sw/2,bottom,top,0,wall,'panel');
      windowRun(c,e,x-sw/2,x+sw/2,bottom,top,'#374348',2,.22,false);last=x+sw/2;
    }
    e.rect(last,e.length,bottom,top,0,wall,'panel');
  }
  function lab(front,floors,height,detail) {
    const block=custom(floors,height,front,c=>{
      const facade='#b47962',story=c.height/floors;
      edges(c,c.polygon,e=>{
        if(floors>3){
          course(c,e,0,e.length,0,story,{wall:'#434442',glass:'#303c3f',sill:.12,head:.84,pitch:5.3,gap:.54});
        }
        for(let f=floors>3?1:0;f<floors;f++){
          const y=f*story;
          const opening={wall:facade,glass:'#2e404b',weights:[1.6,.85,.75,1.25],pitch:4.0,gap:.71,sill:.23,head:.72,finish:'panel'};
          // Long terracotta wings are broken by a narrow, dark full-height joint.
          if(e.length>43){
            const l=e.length*.62,r=l+1.52;
            course(c,e,0,l,y,y+story,opening);course(c,e,r,e.length,y,y+story,opening);
            e.rect(l,r,y,y+story,-.045,'#41454b','panel');
          }else course(c,e,0,e.length,y,y+story,opening);
          if(e.length>7)for(const fraction of [.08,.16,.83,.93]){
            const joint=y+fraction*story;
            e.rect(0,e.length,joint,joint+.032,.012,'#936652');
          }
        }
      });
      cap(c,c.polygon,c.height,'#92978f');detail(c);
    });
    block.wall='#505350';return block;
  }
  // The end stairs are tall grey metal shells after the 2022 terracotta refit.
  function stairEnd(c,worldX,worldZ,r,azimuth,label){
    const direction=azimuth*Math.PI/180, n=16;
    const ring=Array.from({length:n},(_,j)=>{
      const a=direction+(j-.5)*2*Math.PI/n;
      return c.localPoint(worldX+r*Math.sin(a),worldZ-r*Math.cos(a));
    });
    const foot=Math.min(0,...ring.map(q=>c.groundAt(...q)))-.10;
    const rim=c.height+.60;
    edges(c,ring,(e,i)=>{
      if(i!==0){e.rect(0,e.length,foot,rim,0,'#a8adb0','panel');return;}
      // Put glazing inside the opening in the curved stair tower. The slits
      // face distinct approaches on the east and west wings.
      const l=e.length*.14, right=e.length-l, sill=.80,head=rim-1.42;
      e.rect(0,e.length,foot,sill,0,'#a8adb0','panel');
      e.rect(0,l,sill,head,0,'#a8adb0','panel');e.rect(right,e.length,sill,head,0,'#a8adb0','panel');
      e.rect(0,e.length,head,rim,0,'#a8adb0','panel');
      windowRun(c,e,l,right,sill,head,'#627a82',2,.18,false);
      for(let k=1;k<c.floors*2;k++){
        const y=sill+(head-sill)*k/(c.floors*2);
        e.rect(l,right,y-.034,y+.034,-.102,'#535e64','paint');
      }
      if(label){
        const at=e.point(e.length/2,rim-.65,.08),out=e.point(e.length/2,rim-.65,1.08);
        c.sign(label,...at,2.45,.80,{ink:'#bd7657',paper:null},[out[0]-at[0],out[2]-at[2]]);
      }
    });
    cap(c,ring,rim,'#a9afb0');
  }

  profiles.E1 = profile('ribbon','#d4d3ca','#a5a9a4','#587071',2.05,148,1,c => {
    c.box(0,c.height-.63,c.depth/2,c.width+1,.71,c.depth+1,'#babdb7');
    // These paired portals stand beside the two carriageways, well south of the booth.
    for(const [cx,cz] of [[240.55,467.6],[260.0,455.1]]) {
      const base=c.groundOffset(cx,cz);
      // Scale the visible stonework to the 10.7 m height in the KAIST gate guide.
      const elevation=h=>base+h*(10.7/12.66);
      const rect=(s,t,halfWidth)=>worldPlan(c,[[s,-halfWidth],[t,-halfWidth],[t,halfWidth],[s,halfWidth]].map(
        ([along,across])=>[cx+.54*along+.842*across,cz+.842*along-.54*across]));
      for(const [s,t] of [[-2.8,-1.45],[1.45,2.8]]) {
        shell(c,rect(s-.15,t+.15,.98),base-.22,elevation(1.65),'#b6b2a8','#ccc8bd');
        const stone=rect(s,t,.84);
        for(let i=0;i<9;i++){
          const y=1.65+i*1.13;
          shell(c,stone,elevation(y),elevation(y+1.10),'#d2cec3','#ccc9c0');
          shell(c,stone,elevation(y+1.10),elevation(y+1.13),'#aba99f','#b4b1a7');
        }
      }
      shell(c,rect(-2.79,2.79,.84),elevation(8.02),elevation(9.08),'#c8c5b8','#ccc9bf');
      shell(c,rect(-2.8,2.8,.84),elevation(11.81),elevation(12.55),'#cccac0','#c4c5bb');
      shell(c,rect(-2.83,2.83,.87),elevation(12.55),elevation(12.66),'#666862','#6a6a62');
    }
    const [x,z]=c.localPoint(250.5,461.8), y=c.groundOffset(250.5,461.8);
    // Photo of the south entrance: a planted median runs out from the name stone.
    const bedLength=13.6, half=2.5, run=(d)=>z-d;
    for(let row=0;row<12;row++){
      const a=run(row*bedLength/12), b=run((row+1)*bedLength/12);
      const grade=(px,pz)=>c.groundAt(px,pz);
      for(const [l,r,tint,h] of [[-half,-half+.13,'#a5a499',.12],[-half+.13,-1.74,'#c7a83a',.33],
        [-1.74,1.74,'#4c6b37',.42],[1.74,half-.13,'#d6b23c',.33],[half-.13,half,'#a5a499',.12]]){
        const top=[[x+l,grade(x+l,a)+h,a],[x+r,grade(x+r,a)+h,a],[x+r,grade(x+r,b)+h,b],[x+l,grade(x+l,b)+h,b]];
        c.face(top,tint);
        for(const edge of [[0,3],[1,2],...(row===11?[[2,3]]:[])]) {
          const [u,v]=edge.map(i=>top[i]);c.face([u,v,[v[0],v[1]-h-.12,v[2]],[u[0],u[1]-h-.12,u[2]]],tint);
        }
      }
    }
    const letters=[
      [[0,0,0,1],[0,.45,.8,1],[.25,.62,.85,0]],[[0,0,.38,1],[.38,1,.79,0],[.15,.40,.63,.40]],
      [[.38,0,.38,1]],[[.77,1,.07,1],[.07,1,.07,.54],[.07,.54,.73,.54],[.73,.54,.73,0],[.73,0,0,0]],
      [[0,1,.85,1],[.425,1,.425,0]]
    ];
    const faceZ=run(bedLength-.62), soil=c.groundAt(x,faceZ)+.40;
    letters.forEach((strokes,i)=>strokes.forEach(([a,b,d,e])=>{
      const stem=(u,v)=>[x-1.97+i*.81+u*.74,soil+v*.70,faceZ+v*.26];
      beam(c,stem(a,b),stem(d,e),.10,'#547436');
    }));
    c.box(x,y-.12,z,5.15,1.55,.65,'#bbbab2');
    c.sign('KAIST  한국과학기술원',x,y+.87,z-.34,4.75,.55);
  });
  // Parking-court photographs show a two-storey grey link between taller white wings.
  profiles.E2=custom(2,8.2,147,c=>{
    const parking=c.localPoint(346,246), center=c.localPoint(298.8,295.6);
    const dx=parking[0]-center[0], dz=parking[1]-center[1], length=Math.hypot(dx,dz);
    edges(c,c.polygon,e=>{
      // From the north car park there are only two narrow slots in this grey wall.
      const outward=e.point(0,0,1);
      const facing=((outward[0]-e.a[0])*dx+(outward[2]-e.a[1])*dz)/length;
      for(let f=0;f<2;f++){
        const sill=f ? .39 : .05, head=f ? .64 : .56;
        course(c,e,0,e.length,f*4.1,(f+1)*4.1,{wall:'#84838a',glass:'#303941',
          pitch:f?7.8:9.8,gap:f?.68:1.6,sill:facing>.76?(f?.32:.11):sill,head:facing>.76?(f?.44:.26):head,finish:'panel'});
      }
    });cap(c,c.polygon,c.height,'#939395');
  });
  profiles['E2-1']=custom(4,15.8,147,c=>{
    edges(c,c.polygon,e=>{
      for(let f=0;f<4;f++){
        const y=f*3.95;
        course(c,e,0,e.length,y,y+3.95,{wall:'#d4d4cd',pitch:3.55,gap:.74,sill:f?.25:.12,head:f?.69:.79});
        if(f>0 && e.length>15 && e.point(0,0,1)[2]<e.point(0,0)[2]){
          for(let k=0;k<3;k++)ledge(c,e,0,e.length,y+2.63+k*.12,.053,.33,'#b6b8b4');
        }
      }
    });cap(c,c.polygon,c.height,'#989b95');
    c.sign('E2-1',c.width*.38,c.height-.75,-.08,2.1,.72);
  });
  profiles['E2-2']=custom(4,15.8,328,c=>{
    // The north-east nose is two storeys high. Its white upper end is set back.
    const upper=worldPlan(c,[[237.6,295.9],[271.5,274],[269.8,271.4],[284.7,261.9],
      [296.4,279.9],[251.9,309.1],[249.3,305.1],[242.1,309.6],[237.5,302.3],[240.5,300.3]]);
    const wing=worldPlan(c,[[284.7,261.9],[290.4,258.3],[295.2,260.7],[298,265.1],
      [300.1,263.8],[306.8,274.1],[296.4,279.9]]);
    const end=entranceWall(c,290.55,270.9,upper).e;
    edges(c,upper,e=>{
      const isEnd=Math.hypot(e.a[0]-end.a[0],e.a[1]-end.a[1])<.15;
      for(let f=0;f<4;f++){
        if(isEnd)pairedSlots(c,e,f*3.95,(f+1)*3.95,'#d2d1ca',false);
        else course(c,e,0,e.length,f*3.95,(f+1)*3.95,{wall:'#d2d1ca',pitch:3.65,gap:.77,sill:.26,head:.71});
      }
    });cap(c,upper,c.height,'#979993');
    edges(c,wing,e=>{for(let f=0;f<2;f++)course(c,e,0,e.length,f*4.2,(f+1)*4.2,{
      wall:'#86858a',glass:'#343d46',pitch:7,gap:.69,sill:.19,head:.61,finish:'panel'});});
    cap(c,wing,8.4,'#98999b');
    const core=worldPlan(c,[[237.6,295.9],[240.1,294.3],[249.6,308.9],[242.1,309.6],[237.5,302.3],[240.5,300.3]]);
    shell(c,core,0,16.45,'#757572','#8d8c86');
  });
  profiles.E3=profile('ribbon','#aaaead','#808783','#414d52',3.2,237,4,c=>{
    canopy(c,0,Math.min(c.width*.56,15),2.7,true,'#888b7d');
    edges(c,c.polygon,e=>{
      if(e.length<9) return;
      const n=Math.floor(e.length/.79);
      for(const [bottom,top] of [[c.height*.49,c.height*.65],[c.height*.78,c.height+.4]]) {
        for(let j=0;j<n;j++){
          const u=(j+.5)*e.length/n;
          c.face([e.point(u,bottom,.01),e.point(u,bottom,.38),e.point(u,top,.38),e.point(u,top,.01)],'#d1d3c8');
          e.rect(u-.055,u+.055,bottom,top,.38,'#c4c7bd');
        }
      }
    });
  });
  profiles.E3.openings={sill:.21,head:.79,sash:'pair'};
  // Surveyed E3 connectors share their neighbours' axes but have separate floor levels.
  profiles['osm:543304601']=custom(7,27.2,237,c=>{
    const story=c.height/7;
    edges(c,c.polygon,e=>{
      if(e.length<22){
        for(let f=0;f<7;f++)pairedSlots(c,e,f*story,(f+1)*story,'#cececa');
        return;
      }
      const piers=[[.07,.19],[.71,.84]];
      for(let f=0;f<7;f++){
        let left=0;
        for(const [low,high] of [...piers,[1,1]]){
          const a=e.length*low,b=e.length*high,y=f*story;
          if(a-left>.5){
            course(c,e,left,a,y,y+story,{wall:'#a3a4a4',pitch:3.7,gap:.56,sill:.22,head:.71});
            for(let k=0;k<3;k++)ledge(c,e,left,a,y+2.78+k*.12,.06,.46,'#aeb1af');
          }
          if(b>a){
            e.rect(a,b,y,y+story,.09,'#696b70','panel');
            const off=f%2?.25:.57;
            e.rect(a+(b-a)*off,a+(b-a)*(off+.23),y+1.30,y+1.67,.12,'#2b3338','glass');
          }
          left=b;
        }
      }
    });cap(c,c.polygon,c.height,'#909593');
  });
  profiles['osm:543304602']=profile('stone','#c7c7bd','#969a90','#576970',4.5,147,5,c=>{
    const w=Math.min(c.width*.67,6.4);
    doorLeaves(c,437.9,139.15,w,.25,2.93);
    // The department photograph shows lime frit fading up the lower glazing,
    // with smaller red markings at the top. Keep the door tracks and handles clear.
    const {e,u}=entranceWall(c,437.9,139.15);
    const panes=[-w/2,-.98,0,.98,w/2];
    for(let j=1;j<panes.length;j++){
      const left=panes[j-1]+.065, right=panes[j]-.065;
      const count=Math.max(1,Math.round((right-left)/.16)), pitch=(right-left)/count;
      for(let row=0;row<8;row++){
        const upper=row>=5, y=upper ? 2.67+(row-5)*.095 : .24+row*.15;
        const radius=upper ? .018+(row-5)*.004 : .059-row*.008;
        for(let k=0;k<count;k++){
          const x=u+left+(k+(row%2?.68:.40))*pitch;
          c.face([e.point(x-radius,y,.270),e.point(x,y-radius,.270),e.point(x+radius,y,.270),e.point(x,y+radius,.270)],
            upper?'#9c5750':'#b8c764','paint');
        }
      }
    }
    for(const side of [-1,1])c.box(side*(w/2+.28),.02,-.62,.55,3.28,1.3,'#c1c2b9','stone');
    c.box(0,3.01,-.65,w+.98,.29,1.36,'#b7b9b2','stone');
    for(let k=0;k<9;k++)c.box(0,2.985,-.12-.145*k,w,.028,.033,'#808781');
  });
  profiles['osm:543304602'].anchor=[438.43,140.0];
  profiles['osm:543304602'].openings={bay:4.3,width:.64,sill:.23,head:.83,sash:'pair'};
  profiles['osm:543304604']=profile('stone','#d1d2c9','#969e95','#546a72',4.7,147,4,c=>{
    doorLeaves(c,420.1,228.6,4.15,.19,2.88);
    // The entrance photograph shows light aluminium louvres spanning each row,
    // with narrow projecting brackets at the jambs of the classroom windows.
    edges(c,c.polygon,e=>{
      if(e.length<6)return;
      const n=Math.max(1,Math.round(e.length/4.3)),bay=e.length/n;
      for(let f=1;f<c.floors;f++){
        const upper=c.height*(f+.81)/c.floors;
        for(let j=0;j<n;j++){
          const a=j*bay+.04,b=(j+1)*bay-.04;
          for(let k=0;k<4;k++){
            const y=upper+k*.094-.17;
            c.face([e.point(a,y,.10),e.point(b,y,.10),e.point(b,y-.038,.39),e.point(a,y-.038,.39)],'#c1c7c3','paint');
            e.rect(a,b,y-.066,y-.034,.39,'#a4ada8','paint');
          }
          e.rect(a,a+.047,upper-.27,upper+.29,.40,'#c8cdc8','paint');
        }
      }
    });
  });
  profiles['osm:543304604'].anchor=[419.9,229.6];
  profiles['osm:543304604'].openings={bay:4.3,width:.79,sill:.29,head:.8,sash:'triple'};
  profiles['osm:543304600']=custom(2,8.4,327,c=>{
    edges(c,c.polygon,e=>{
      course(c,e,0,e.length,0,3.55,{wall:'#737479',pitch:4.8,gap:.64,sill:.04,head:.90});
      course(c,e,0,e.length,3.55,c.height,{wall:'#77777c',pitch:6,gap:.82,sill:.37,head:.63});
    });cap(c,c.polygon,c.height,'#85868a');
    const {e,u}=entranceWall(c,332.87,141.92),w=Math.min(e.length*.85,5.3);
    doorLeaves(c,332.87,141.92,w-.55,.27,2.89);
    ledge(c,e,u-w/2-.24,u+w/2+.24,2.91,1.02,.83,'#67504b');
    for(const t of [u-w/2,u+w/2])ledge(c,e,t-.24,t+.24,.02,2.89,.78,'#65504c');
    const corner=u<e.length/2?e.length:0, jamb=u+(corner>u?1:-1)*(w/2+.28);
    const left=Math.min(jamb,corner),right=Math.max(jamb,corner);
    if(right-left>1.2){
      const n=Math.max(3,Math.round((right-left)/.36));
      for(let j=0;j<n;j++){
        const x=left+(j+.5)*(right-left)/n;
        c.face([e.point(x,2.4,.11),e.point(x,2.4,.43),e.point(x,5.57,.43),e.point(x,5.57,.11)],'#9ba1a2','paint');
        e.rect(x-.033,x+.033,2.4,5.57,.43,'#adb1b0','paint');
      }
    }
  });
  profiles['osm:543304603']=custom(3,12,147,c=>{
    edges(c,c.polygon,e=>{for(let f=0;f<3;f++)course(c,e,0,e.length,f*4,(f+1)*4,{
      wall:'#777579',glass:'#323c43',pitch:3.8,gap:.83,sill:.23,head:.74,finish:'panel'});});
    cap(c,c.polygon,c.height,'#8b8a8a');
    doorLeaves(c,400.73,120.93,3.6,.12,2.65);
  });
  profiles['osm:543304606']=custom(2,8.0,147,c=>{
    const elbow=c.localPoint(431,185);
    edges(c,c.polygon,e=>{
      const mid=e.point(e.length*.5,0),end=Math.hypot(mid[0]-elbow[0],mid[2]-elbow[1])<10;
      for(let f=0;f<2;f++){
        if(end)pairedSlots(c,e,f*4,(f+1)*4,'#c8c9c8',false);
        else course(c,e,0,e.length,f*4,(f+1)*4,{wall:'#868386',glass:'#405051',pitch:6,gap:.92,sill:.35,head:.7});
      }
    });
    cap(c,c.polygon,c.height,'#959693');
    // A glazed ridge follows the narrow link visible above the parking-side parapet.
    const [a,b]=worldPlan(c,[[429.1,179.6],[412.3,153.7]]);
    hipped(c,a,b,3.3,c.height+.04,1.28,'#84a5a4');
    const len=Math.hypot(b[0]-a[0],b[1]-a[1]),nx=(b[1]-a[1])/len,nz=(a[0]-b[0])/len;
    for(let j=1;j<15;j++){const [x,z]=tween(a,b,j/15);
      for(const sign of [-1,1])beam(c,[x,c.height+1.31,z],[x+nx*sign*1.65,c.height+.06,z+nz*sign*1.65],.042,'#aeb9b4');
    }
  });
  profiles['E3-3']=profile('panel','#b3b9bc','#969da0','#4f7382',4.4,235,4,c=>{
    const w=Math.min(8,c.width*.31),[x,z]=c.localPoint(477.3,133.4);
    c.box(x,0,z-.66,w,c.height+1.05,1.47,'#bfc3c6');
    panel(c,x+w*.36,z-1.45,w*.20,1,c.height-.35,'#455660','#768489',1,5);
    c.box(x-.25,3.4,z-2,w*.71,.42,2.4,'#a0a9ab');
    c.box(x-.25,3.53,z-3.18,w*.7,.45,.10,'#52738b');
    doorLeaves(c,477.3,133.4,2.10,1.46,2.64);
    c.sign('E3-3',x,c.height+.03,z-1.49,w*.60,.75,{paper:null,ink:'#a77442'});
    const origin=c.localPoint(0,0),south=c.localPoint(0,1);
    edges(c,c.polygon,e=>{
      const on=e.point(0,0),out=e.point(0,0,1);
      if((out[0]-on[0])*(south[0]-origin[0])+(out[2]-on[2])*(south[1]-origin[1])<.71) return;
      e.rect(0,e.length,0,c.height,.032,'#b7bfc1','panel');
      const left=e.length*.035,right=e.length*.965;
      e.rect(left,right,c.height*.56,c.height*.76,.070,'#4b7183','glass');
      const count=Math.max(1,Math.round((right-left)/1.78));
      for(let i=1;i<count;i++) {
        const u=left+(right-left)*i/count;
        e.rect(u-.045,u+.045,c.height*.56,c.height*.76,.079,'#86959a');
      }
      ledge(c,e,left,right,c.height*.55,.12,.21,'#969fa1');
    });
  });
  profiles['E3-3'].anchor=[475.3,134.7];
  profiles['E3-3'].openings={width:.92,bay:3.2,sill:.39,head:.81,sash:'pair'};
  profiles['E3-3'].elevations={S:{blank:true},front:{width:.46,sill:.55,head:.82}};
  profiles['E3-4']=profile('utility','#c7ccc6','#929b96','#66808b',5.8,238,2,c=>{
    const body=worldPlan(c,[[469.4,60.9],[471.4,63.9],[476,60.9],[473.9,57.8],[481.2,53.1],[501.3,83.4],[493.6,88.5],[491.9,86],[488.1,88.5],[490,91.3],[473.2,102.3],[464.1,88.5],[460.1,82],[453.2,71.6]]);
    const bay=worldPlan(c,[[464.1,88.5],[452.3,96.3],[447.4,88.8],[450.7,86.7],[450.5,82.5],[453.8,80.4],[456.5,84.4],[460.1,82]]);
    glazingRows(c,body,0,c.height,{rows:2,bay:5.8,opening:.64,sill:.46,head:.78,wall:'#bfc2bb',glass:'#607682'});
    cap(c,body,c.height,'#929b96');
    shell(c,bay,0,4.98,'#c1c4bc','#a0a59d');
    const {e,u}=entranceWall(c,455.9,93.9,bay);
    edges(c,bay,edge=>{
      for(let h=.56;h<4.9;h+=1.15)for(let x=.45;x<edge.length;x+=.85)
        edge.rect(x,x+.041,h,h+.041,.016,'#878e88');
    });
    doorLeaves(c,455.9,93.9,3.0,.18,3.22,true,bay);
    ledge(c,e,0,e.length,3.69,1.29,.85,'#c6cbc4');
    const a=e.point(u-1.73,.12,.2),b=e.point(u+1.73,.12,.2);
    const l=e.point(u-1.73,0,2.65),r=e.point(u+1.73,0,2.65);
    l[1]=c.groundAt(l[0],l[2])+.055;r[1]=c.groundAt(r[0],r[2])+.055;
    c.face([a,b,r,l],'#a29f96','stone');
    for(let i=0,n=Math.ceil(e.length/2.2);i<=n;i++) {
      const f=e.point(e.length*i/n,4.98);beam(c,f,[f[0],f[1]+.74,f[2]],.029,'#7b8887');
    }
    beam(c,e.point(0,5.69),e.point(e.length,5.69),.035,'#7b8887');
  });
  profiles['E3-4'].anchor=[456.45,94.74];
  profiles['E3-4'].custom=true;
  profiles['E3-5'] = custom(6,23.8,78,c => {
    // The six-storey slab abuts the older E3 to the north. The long wing down
    // the street on the south is only two storeys tall in the completion photo.
    const tower=worldPlan(c,[[375.5,243.7],[381.0,216.7],[363.2,210.4],[356.8,239.8]]);
    const low=worldPlan(c,[[347.8,236.3],[375.7,281.8],[392.6,271.6],[375.5,243.7],[359.2,229.5]]);
    function glazing(a,b,lo,hi,rows,bays,ground=false){
      const width=Math.hypot(b[0]-a[0],b[1]-a[1]);
      for(let f=0;f<rows;f++){
        const y=lo+(hi-lo)*f/rows,top=lo+(hi-lo)*(f+1)/rows;
        const rail=top-Math.min(.74,(top-y)*.20);
        side(c,a,b,rail,top-.055,'#588393','glass');
        side(c,a,b,top-.055,top,'#a4b3b5','paint');
        for(let k=0;k<bays;k++){
          const l=tween(a,b,k/bays),m=tween(a,b,(k+1)/bays-.065/width),r=tween(a,b,(k+1)/bays);
          const tint=ground && f===0 && k>1 && k<bays-2?'#889b65':'#507d8a';
          side(c,l,m,y,rail,tint,'glass');side(c,m,r,y,rail,'#a4b3b5','paint');
        }
      }
    }
    const base=scale(low,.96);
    shell(c,base,0,3.7,'#8d8175','#888a82','#4d6567',1,2.4,.15,.1);
    doorLeaves(c,360.7,257.4,3.15,.16,2.8,false,base);
    for(let i=0;i<low.length;i++){
      const a=low[i],b=low[(i+1)%low.length];
      if(i===2) {glazing(a,b,3.7,6.25,1,9);side(c,a,b,6.25,9.2,'#d4d6cc');}
      else {
        const l=tween(a,b,.18),r=tween(a,b,.72);
        side(c,a,b,3.7,5.5,'#d1d2c8');side(c,a,b,6.8,9.2,'#d1d2c8');
        side(c,a,l,5.5,6.8,'#d1d2c8');glazing(l,r,5.5,6.8,1,7);side(c,r,b,5.5,6.8,'#d1d2c8');
      }
    }
    cap(c,low,9.2,'#a3a69e');cap(c,tower,c.height,'#a7aca7');
    for(let i=1;i<4;i++){
      const a=tower[i],b=tower[(i+1)%4];
      if(i===3)glazing(a,b,0,c.height,6,8);
      else {
        const l=tween(a,b,.13),r=tween(a,b,.76);
        side(c,a,l,0,c.height,'#cacec7');side(c,r,b,0,c.height,'#cacec7');
        side(c,l,r,0,4,'#cacec7');side(c,l,r,c.height-1.4,c.height,'#cacec7');
        glazing(l,r,4,c.height-1.4,5,6);
      }
    }
    const [a,b]=tower,left=tween(a,b,.245),right=tween(a,b,.952);
    glazing(a,left,0,c.height,6,4);
    glazing(left,right,0,7.3,2,11,true);
    side(c,right,b,0,c.height,'#d6d9d1');
    glazing(left,right,c.height-1.35,c.height,1,11);
    for(let row=0;row<4;row++){
      const y=7.3+row*(c.height-8.65)/4, step=(c.height-8.65)/4;
      side(c,left,right,y,y+.50,'#d1d5cb');side(c,left,right,y+step-.6,y+step,'#d1d5cb');
      const edgeA=tween(center(tower),left,1.012),edgeB=tween(center(tower),right,1.012);
      for(const band of [y+.07,y+.35]){
        side(c,edgeA,edgeB,band,band+.10,'#bdc6c5');
        c.face([[left[0],band+.1,left[1]],[right[0],band+.1,right[1]],[edgeB[0],band+.1,edgeB[1]],[edgeA[0],band+.1,edgeA[1]]],'#e0e3d9');
      }
      for(let k=0;k<8;k++){
        const l=tween(left,right,k/8),j=tween(left,right,(k+.25)/8),r=tween(left,right,(k+1)/8);
        side(c,l,j,y+.50,y+step-.6,'#d4d7cf');glazing(j,r,y+.50,y+step-.6,1,2);
      }
    }
    const upperPlant=worldPlan(c,[[363,225],[369,226],[372,213],[366,212]]);
    shell(c,upperPlant,c.height,c.height+1.35,'#c5c7bd','#bcc0b8');
  });
  profiles['E3-5'].anchor=[359.85,257.92];
  profiles.E4 = custom(5,23.8,235,c => {
    const outer=worldPlan(c,[[208,191],[247,250],[306,212],[268,153]]);
    const podium=scale(outer,.63);
    shell(c,podium,0,7.6,'#7e8b89','#9da5a1','#344849',2,3.3,.07,.085);
    // The pond-side corner and the two returns share one continuous raised white gallery.
    const deck=scale(outer,.91), inner=podium;
    for(let i=0;i<4;i++){
      const j=(i+1)%4, y=4.05;
      const runs=i===3?[[0,.5],[.83,1]]:[[0,1]];
      for(const [start,end] of runs){
        const a=tween(deck[i],deck[j],start),b=tween(deck[i],deck[j],end);
        const u=tween(inner[i],inner[j],start),v=tween(inner[i],inner[j],end);
        side(c,a,b,y-.49,y+.53,'#e0dfd2');
        c.face([[a[0],y,a[1]],[b[0],y,b[1]],[v[0],y,v[1]],[u[0],y,u[1]]],'#bdbeb7');
        c.face([[u[0],y-.49,u[1]],[v[0],y-.49,v[1]],[b[0],y-.49,b[1]],[a[0],y-.49,a[1]]],'#b6b8b2');
      }
      for(const t of [0,.34,.67]){
        const [x,z]=tween(deck[i],deck[j],t),base=c.groundAt(x,z)-.12;
        c.cylinder(x,base,z,.66,7.72-base,'#d9d9cf',12);
      }
    }
    // Broad steps run up the northwest side of the corner. Their solid cheeks meet
    // the terrace fascia, whose level does not follow the sloping earth.
    const stairPoint=(u,v)=>[outer[0][0]+(outer[3][0]-outer[0][0])*u+(outer[1][0]-outer[0][0])*v,
      outer[0][1]+(outer[3][1]-outer[0][1])*u+(outer[1][1]-outer[0][1])*v];
    const left=-.027,right=.102,nose=.45;
    const bottom=stairPoint(nose,left), toe=Math.min(3.8,c.walkAt(...bottom)+.035), rise=4.05-toe;
    const steps=Math.max(2,Math.ceil(rise/.17)), run=Math.min(.30,steps*.54/70), landU=nose-run;
    for(let j=0;j<steps;j++){
      const u=nose-j*run/steps,v=nose-(j+1)*run/steps,h=toe+rise*(j+1)/steps;
      const q=[stairPoint(u,left),stairPoint(u,right),stairPoint(v,right),stairPoint(v,left)];
      cap(c,q,h,'#7f817d');side(c,q[0],q[1],h-rise/steps-.025,h,'#9a9c94');
    }
    cap(c,[stairPoint(.055,left),stairPoint(landU,left),stairPoint(landU,right),stairPoint(.055,right)],4.05,'#b5b6ad');
    // The white parapet follows the access terrace down to the plaza without hiding the steps.
    for(const v of [left,right]){
      const q=(u,h,delta=0)=>{const t=stairPoint(u,v+delta);return [t[0],h,t[1]];};
      const stations=[[.055,4.05],[landU,4.05],[nose,toe]],inset=v===left?.006:-.006;
      for(let j=0;j<2;j++){
        const [u,y]=stations[j],[r,t]=stations[j+1];
        c.face([q(u,y-.35),q(r,t-.35),q(r,t+.74),q(u,y+.74)],'#e5e3d6');
        c.face([q(u,y+.74),q(r,t+.74),q(r,t+.74,inset),q(u,y+.74,inset)],'#eeeade');
        c.face([q(u,y+.74,inset),q(r,t+.74,inset),q(r,t,inset),q(u,y,inset)],'#d2d2c5');
      }
    }
    const center=(left+right)/2;
    const railAt=t=>{const q=stairPoint(nose-run*t,center);return [q[0],toe+rise*t+.85,q[1]];};
    beam(c,railAt(0),railAt(1),.032,'#777f7d');
    for(const t of [0,.33,.66,1]){const q=railAt(t);beam(c,[q[0],q[1]-.87,q[2]],q,.027,'#7b8580');}
    const skylight=worldPlan(c,[[238,214],[249,190],[268,176],[277,186],[274,189],[277,204],[244,223]]);
    const ridge=c.localPoint(258.6,189.5),peak=[ridge[0],c.height+3.68,ridge[1]];
    for(let i=0;i<skylight.length;i++){
      const a=skylight[i],b=skylight[(i+1)%skylight.length],height=c.height+.30;
      c.face([[a[0],height,a[1]],[b[0],height,b[1]],peak],i%3===0?'#46616b':'#5a7780','glass');
      for(let n=0;n<3;n++){const v=tween(a,b,n/3);beam(c,[v[0],height+.055,v[1]],peak,n===0?.085:.036,'#a0b2b4');}
    }
    for(const [wx,wz] of [[227,195],[233,188],[265,172],[279,192],[282,201],[270,214],[255,224],[248,228]]){
      const [x,z]=c.localPoint(wx,wz);
      c.box(x,c.height+.02,z,3.50,.90,1.80,'#b5bcb5','panel');
      for(const u of [-.82,.82])c.cylinder(x+u,c.height+.92,z,.48,.06,'#697574',10);
    }
    cap(c,outer,7.7,'#414c4c');
    cap(c,outer,c.height,'#79998a');
    edges(c,outer,e=>ledge(c,e,0,e.length,c.height-.06,.19,.11,'#b5c3ba'));
    const frontEdge=scale(outer,1.008);
    // The architect's corner detail alternates blue vision glass with narrower,
    // pale vertical strips. The same pattern crosses the spandrels between floors.
    const shades=['#40627c','#748c92','#476c86','#496b83','#788e91','#3f627b'];
    for(let i=0;i<4;i++) {
      const j=(i+1)%4, a=outer[i], b=outer[j], length=Math.hypot(a[0]-b[0],a[1]-b[1]);
      const bays=Math.round(length/1.46), story=(c.height-7.7)/3;
      for(let k=0;k<bays;k++){
        const start=tween(a,b,k/bays), stop=tween(a,b,(k+.93)/bays), end=tween(a,b,(k+1)/bays);
        for(let f=0;f<3;f++){
          const y=7.7+story*f, upper=y+story*.73;
          const shade=shades[(k+i)%shades.length];
          side(c,start,stop,y,upper,shade,'glass');
          side(c,start,stop,upper,upper+.1,'#77898d');
          side(c,start,stop,upper+.1,y+story-.53,shade,'glass');
          side(c,start,stop,y+story-.53,y+story-.28,(k+i)%3===1?'#9caaa9':'#5f7b89','panel');
          if((k+f*9+i*4)%21===0){
            const left=tween(frontEdge[i],frontEdge[j],k/bays),right=tween(frontEdge[i],frontEdge[j],(k+.93)/bays);
            c.face([[start[0],upper,start[1]],[stop[0],upper,stop[1]],[right[0],upper-.51,right[1]],[left[0],upper-.51,left[1]]],'#354c53','glass');
            side(c,left,right,upper-.55,upper-.51,'#8b9b9d');
          }
          side(c,start,stop,y+story-.28,y+story,'#738488');
        }
        side(c,stop,end,7.7,c.height,'#819398');
        const tip=tween(frontEdge[i],frontEdge[j],(k+.9)/bays), lip=tween(frontEdge[i],frontEdge[j],(k+1)/bays);
        const low=7.7, high=c.height;
        side(c,stop,tip,low,high,'#415560');
        side(c,tip,lip,low,high,k%3===0?'#91a2a7':'#687d83');
        side(c,lip,end,low,high,'#4a626b');
      }
    }
  });
  profiles.E5=custom(3,12.5,232,c=>{
    const long=worldPlan(c,[[188.2,55.5],[213.1,39.8],[222.9,55.2],[222,65],[229.1,75.1],
      [238,76.8],[222.5,93.5],[207.2,85.2]]);
    const dining=worldPlan(c,[[222.5,93.5],[238,76.8],[261.7,80.6],[260.5,88.1],[274.1,108.6],
      [261.4,116.9],[253.2,115.6],[246,118],[238.7,116.5],[233.2,111.7],[222,96.9]]);
    edges(c,long,(e,i)=>{
      const end=i===6?e.length*.47:e.length;
      for(let f=0;f<3;f++){
        const story=12.5/3;
        course(c,e,0,end,story*f,story*(f+1),{wall:'#c7c9c4',glass:'#568296',pitch:5.05,gap:1.85,sill:.24,head:.80,finish:'panel'});
      }
      if(i!==6)return;
      e.rect(end,e.length,0,.23,0,'#b7bdb8');
      windowRun(c,e,end,e.length,.23,12.07,'#628c94',1.38,.27,false);
      for(const y of [2.38,4.15,6.53,8.32,10.68])
        e.rect(end,e.length,y,y+.095,-.18,'#a8b5b2','paint');
      ledge(c,e,end,e.length,12.07,.43,.12,'#c3cbc5');
      ledge(c,e,end+.18,e.length-.18,3.02,.20,1.20,'#a6b2b0');
      const middle=(end+e.length)/2,metal='#bac3be';
      for(const u of [middle-1.01,middle,middle+1.01])e.rect(u-.043,u+.043,.04,2.38,-.10,metal,'paint');
      e.rect(middle-1.04,middle+1.04,2.31,2.38,-.10,metal,'paint');
      for(const u of [middle-.15,middle+.15])beam(c,e.point(u,.92,-.02),e.point(u,1.26,-.02),.025,metal);
    });
    cap(c,long,12.5,'#949f9b');
    const foot=scale(dining,.83);
    shell(c,foot,0,4.25,'#b9c1b8','#b2bab0','#447789',1,2.1,.12,.11);
    shell(c,dining,4.25,5.23,'#d4d7cb','#c1c8bf');
    shell(c,dining,5.23,10.2,'#98aeb3','#a2aeab','#3e8b9f',2,1.9,.08,.075);
    shell(c,dining,10.2,10.62,'#cdd1c8','#a2aba6');
    edges(c,dining,e=>{
      if(e.length<8)return;
      for(let j=0;j<Math.floor(e.length/5);j++){
        const [x,,z]=e.point((j+.5)*e.length/Math.floor(e.length/5),0,-.6);
        c.cylinder(x,0,z,.28,4.28,'#bbbfaf',8);
      }
    });
  });
  profiles.E6 = custom(3,11.9,100,c=>{
    edges(c,c.polygon,e=>{
      for(let f=0;f<3;f++){
        const y=f*c.height/3;
        course(c,e,0,e.length,y,y+c.height/3,{wall:'#b8babe',glass:'#394950',pitch:8.5,gap:.22,sill:.18,head:.68,finish:'panel'});
      }
    });cap(c,c.polygon,c.height,'#949b9a');
    const [x,z]=c.localPoint(321,30);
    c.cylinder(x,c.height,z,4.8,4.55,'#aaaeb3',18);
    doorLeaves(c,324.3,17.7,2.58,.18,2.75);
  });
  profiles.E6.anchor=[325.28,17.89];
  profiles['E6-1'] = lab(188,3,13.8,c => {
    stairEnd(c,338,64,4.05,103,'E6-1');
    const {e,u}=entranceWall(c,303.6,70.7);
    doorLeaves(c,303.6,70.7,4.3,.18,2.90);
    ledge(c,e,u-5.75,u+5.75,3.07,.55,2.75,'#555351');
    for(const delta of [-5.35,5.35])ledge(c,e,u+delta-.28,u+delta+.28,.02,3.05,1.42,'#896f65');
  });
  profiles['E6-1'].anchor=[303.4,71.7];
  profiles['E6-2'] = lab(280,5,19.1,c => {
    stairEnd(c,245.9,13.8,3.65,255);doorLeaves(c,246.9,7.4,2.24,.20,2.66);
  });
  profiles['E6-2'].anchor=[245.92,7.21];
  profiles['E6-3'] = lab(190,5,19.1,c => {
    stairEnd(c,393,11,4,111);doorLeaves(c,396.6,9.3,2.24,.20,2.66);
  });
  profiles['E6-3'].anchor=[397.58,9.49];
  profiles['E6-4'] = lab(282,5,19.1,c => {doorLeaves(c,258.6,-56.1,2.4,.20,2.72);});
  profiles['E6-4'].anchor=[257.62,-56.29];
  profiles['E6-5'] = custom(7,27.1,258,c => {
    const north=worldPlan(c,[[219,-58.6],[254.7,-51.4],[251.0,-33.8],[215.9,-40.2]]);
    shell(c,north,0,c.height,'#9baea9','#a2aba3','#739793',7,1.75,.065,.13);
    edges(c,north,(e,i)=>{
      if(i!==0 && i!==2)return;
      for(let row=1;row<7;row++){
        const y=row*c.height/7, h=c.height/7, bays=Math.round(e.length/1.75);
        e.rect(0,e.length,y,y+h*.22,.041,'#98b4a9','glass');
        ledge(c,e,0,e.length,y+h*.22,.105,.18,'#8eada2');
        for(let j=0;j<bays;j++){
          const l=j*e.length/bays+.07,r=(j+1)*e.length/bays-.07;
          e.rect(l,r,y+h*.29,y+h*.68,.047,j%4===1?'#809e9b':'#628684','glass');
          e.rect(l,r,y+h*.68,y+h*.68+.055,.079,'#4f6865','paint');
          e.rect(l+.46*(r-l),l+.46*(r-l)+.050,y+h*.29,y+h*.68,.083,'#596d68','paint');
        }
      }
      for(const [row,left,right] of [[2,.06,.57],[3,.44,.94],[4,.16,.72],[6,.52,.95]]) {
        const y=row*c.height/7;
        e.rect(e.length*left,e.length*right,y,y+.91,.08,'#b5c5b9');
        ledge(c,e,e.length*left,e.length*right,y+.91,.17,.42,'#c7d1c0');
      }
      ledge(c,e,0,e.length,c.height-.24,.24,.27,'#afbeb2');
    });
    const wing=worldPlan(c,[[240.6,-35.2],[255.1,-33],[247.8,2.4],[234.3,-4.5]]);
    // The shop underneath has a different terrain datum from the distant tower.
    const underpass=c.groundOffset(237.4,-19.9)+4.1;
    shell(c,wing,underpass,underpass+4.1,'#adb7ad','#9da69e','#6a918c',1,2.15,.08,.12);
    cap(c,wing,underpass,'#c8cebf');
    const storefront=c.localPoint(238.4,-19.65);
    for(const i of [0,1,2,3]){
      const a=wing[i],b=wing[(i+1)%4],count=Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/7);
      for(let k=0;k<count;k++) {
        const [x,z]=tween(a,b,k/count);
        if(i===3 && Math.hypot(x-storefront[0],z-storefront[1])<7.4)continue;
        const foot=c.groundAt(x,z)-.12;
        c.box(x,foot,z,.42,underpass-foot,.42,'#b8bfb2');
      }
    }
  });
  profiles['E6-6'] = profile('ribbon','#a8b1b5','#8e9b9d','#5b727d',2.9,0,6,c => {
    // The chemistry department and the north approach show two different solar screens.
    const origin=c.localPoint(0,0), north=c.localPoint(0,-1), east=c.localPoint(1,0);
    const end=c.localPoint(391,-85);
    edges(c,c.polygon,e=>{
      const mid=e.point(e.length/2,0), off=e.point(e.length/2,0,1);
      const nx=off[0]-mid[0], nz=off[2]-mid[2];
      const facing=q=>nx*(q[0]-origin[0])+nz*(q[1]-origin[1]);
      if(facing(east)>.75 && Math.hypot(mid[0]-end[0],mid[2]-end[1])<22){
        e.rect(0,e.length,.16,c.height+.1,.32,'#ad9187','stone');
        const x=e.length*.30;
        e.rect(x,x+.78,2.8,c.height-1.65,.34,'#405661','glass');
        for(let k=1;k<6;k++)e.rect(x,x+.78,k*c.height/6,k*c.height/6+.13,.36,'#a8a5a0');
      }else if((facing(north)>.55 || facing(east)<-.55) && e.length>3.5){
        const n=Math.ceil(e.length/.58),story=c.height/6;
        for(let f=1;f<6;f++){
          const y=f*story,top=Math.min(c.height,y+.86*story);
          for(let k=0;k<n;k++){
            const x=(k+.5)*e.length/n;
            e.rect(x-.065,x+.065,y-.23,top,.37,'#b6c0c4');
            c.face([e.point(x,y-.23),e.point(x,y-.23,.37),e.point(x,top,.37),e.point(x,top)],'#929fa5');
          }
        }
        e.rect(0,e.length,0,story-.21,.10,'#a7a8a6','stone');
        if(e.length>10){
          const a=e.length*.26,b=e.length*.69;
          if(facing(east)<-.55){
            e.rect(a,b,.06,2.85,.14,'#343b3c');
            ledge(c,e,a-.22,b+.22,2.85,.53,.48,'#c8cccc');
          }else for(let k=1;k<e.length/4;k++)e.rect(k*4,k*4+.35,.8,2.9,.14,'#3c4c51','glass');
        }
      }else if(facing(north)<-.55 && e.length>4){
        const story=c.height/6;
        for(let k=0;k<6;k++)for(let j=0;j<4;j++)
          ledge(c,e,0,e.length,k*story+.18+j*.43,.13,.35,'#587d98');
      }
    });
    const {e,u}=entranceWall(c,355.77,-73.08);
    const [px,,pz]=e.point(u,0),lower=Math.min(-.04,c.groundAt(px,pz));
    e.rect(u-4.3,u+4.3,lower,3.28,.41,'#414649','paint');
    for(const t of [-4.36,0,4.36])ledge(c,e,u+t-.16,u+t+.16,lower,3.32-lower,.62,'#c6c9c7');
    ledge(c,e,u-4.52,u+4.52,3.28,.29,.66,'#c4c8c8');
    const array=worldPlan(c,[[339,-104],[371,-97.4],[368,-84.4],[336,-91]]);
    for(let k=0;k<6;k++) {
      const l=(k+.06)/6,r=(k+.88)/6;
      const strip=[tween(array[0],array[1],l),tween(array[0],array[1],r),tween(array[3],array[2],r),tween(array[3],array[2],l)];
      cap(c,strip,c.height+.06,'#536871');
    }
  });
  profiles['E6-6'].openings={bay:3.1,width:.96,sill:.37,head:.70,sash:'single'};
  profiles.E7=custom(8,30.7,237,c=>{
    const tower=worldPlan(c,[[392.5,-44],[414.7,-58.1],[423.9,-43.9],[402.3,-30.6],[394.3,-34.3],[395.4,-39.4]]);
    const low=worldPlan(c,[[394.3,-34.3],[402.3,-30.6],[401.6,-26.4],[404.1,-21],[402.2,-17.1],
      [397.7,-13.5],[389.8,-12.6],[385.1,-15],[382,-17.9],[380,-23.6],[383.9,-28.7],[389.2,-30.8],[393.5,-30.4]]);
    glazingRows(c,low,0,9.7,{rows:2,bay:4.5,opening:.78,sill:.19,head:.83,wall:'#a59b91',glass:'#6c8e90',finish:'stone'});
    cap(c,low,9.7,'#9b9c94');
    shell(c,tower,0,7.5,'#8d8883','#a69f95','#667f82',2,3.5,.38,.36);
    const upper=tower.slice(0,4);
    // In the campus photograph the blind stair pier is on the viewer's left.
    // The short return to its right has small service lights across a mostly
    // solid wall. Keep the upper tower square above the irregular lower lobby.
    edges(c,upper,(e,i)=>{
      const w=e.length, reverse=i===0, glass='#70a1a9', wall='#d5d8d8';
      for(let f=0;f<5;f++){
        const y=7.5+f*3.78,lo=y+.74,hi=y+2.92;
        e.rect(0,w,y,lo,0,wall,'panel');e.rect(0,w,hi,y+3.78,0,wall,'panel');
        const slots=[];
        if(reverse) {
          for(let j=0;j<5;j++) slots.push([(j+.18)*w*.72/5,(j+.86)*w*.72/5]);
        } else if(i===3) {
          slots.push([w*.13,w*.20],[w*.82,w*.88]);
        } else {
          const n=Math.max(2,Math.round(w/3.8));
          for(let j=0;j<n;j++) slots.push([(j+.19)*w/n,(j+.81)*w/n]);
        }
        let last=0;
        for(const [a,b] of slots){
          e.rect(last,a,lo,hi,0,wall,'panel');
          windowRun(c,e,a,b,lo,hi,glass,(b-a)>.8?(b-a)*.52:1.5,.16,.18,'#94a2a4');
          last=b;
        }
        e.rect(last,w,lo,hi,0,wall,'panel');
      }
      if(i!==0)return;
      e.rect(w*.775,w,7.5,29.9,.10,'#c6c7bf','panel');
      e.rect(w*.72,w*.775,7.5,29.9,.12,'#6894a3','glass');
      for(let k=0;k<6;k++){
        const base=7.5+k*3.73;
        e.rect(w*.72,w*.775,base,base+1.30,.14,'#407aa2','paint');
        e.rect(w*.72,w*.775,base+1.30,base+1.39,.15,'#738289','paint');
      }
      const pt=e.point(w*.89,28.32,.135),n=e.point(w*.89,28.32,1.135);
      c.sign('E7',...pt,1.45,.77,{paper:null,ink:'#c77842'},[n[0]-pt[0],n[2]-pt[2]]);
    });
    shell(c,scale(upper,.978),26.4,29.9,'#7b8484','#919b97','#465d64',1,2.1,.075,.13);
    shell(c,scale(upper,1.035),29.9,30.6,'#77716b','#a6aaa3');
  });
  // A hipped roof with actual ridge and eaves. A dormer has a front, glazing,
  // paired roof pitches and side cheeks sunk into the main roof.
  function hipped(c,a,b,w,y,rise,roof,dormers=false,seams=false) {
    const length=Math.hypot(b[0]-a[0],b[1]-a[1]);
    const tx=(b[0]-a[0])/length, tz=(b[1]-a[1])/length;
    const v=(s,t,h)=>[a[0]+tx*s-tz*t,h,a[1]+tz*s+tx*t];
    const e=w/2,hip=Math.min(e*.72,length*.18),r0=v(hip,0,y+rise),r1=v(length-hip,0,y+rise);
    for (const s of [-1,1]) {
      c.face([v(0,s*e,y),v(length,s*e,y),r1,r0],roof);
      if(seams){
        const count=Math.ceil(length/.66);
        for(let k=1;k<count;k++){
          const u=length*k/count, slope=Math.min(1,u/hip,(length-u)/hip);
          beam(c,v(u,s*e,y+.025),v(u,s*e*(1-slope),y+rise*slope+.025),.024,'#434c50');
        }
        beam(c,v(0,s*e,y+.025),r0,.036,'#4d575a');
        beam(c,v(length,s*e,y+.025),r1,.036,'#4d575a');
      }
      if(!dormers) continue;
      const n=Math.max(0,Math.floor((length-4)/6));
      for(let i=0;i<n;i++){
        const u=(i+1)*length/(n+1), outer=s*e*.86,inner=s*e*.31;
        const front=[v(u-1.05,outer,y+.28),v(u+1.05,outer,y+.28),v(u+1.05,outer,y+1.95),v(u-1.05,outer,y+1.95)];
        c.face(front,'#dcd9c8');
        c.face([v(u-.75,outer+s*.025,y+.4),v(u+.75,outer+s*.025,y+.4),v(u+.75,outer+s*.025,y+1.8),v(u-.75,outer+s*.025,y+1.8)],'#567179');
        c.face([front[3],front[2],v(u,outer,y+2.85)],'#e0dcca');
        for(const sign of [-1,1]){
          c.face([v(u+sign*1.16,outer,y+1.94),v(u,outer,y+2.9),v(u,inner,y+2.9),v(u+sign*1.16,inner,y+1.94)],roof);
          c.face([v(u+sign*1.04,outer,y+.3),v(u+sign*1.04,inner,y+.3),v(u+sign*1.04,inner,y+1.92),v(u+sign*1.04,outer,y+1.92)],'#c1bfae');
        }
      }
    }
    c.face([v(0,-e,y),v(0,e,y),r0],roof);
    c.face([v(length,e,y),v(length,-e,y),r1],roof);
  }
  profiles.E8 = profile('dorm','#d6d1ba','#5c625e','#687877',3.9,147,3,c => {
    c.gambrel([
      [[411.0,-148.8,408.7,-137.1],[432.0,-144.7,432.9,-132.4],[449.4,-155.6,455.3,-146.4]],
      [[455.7,-154.3,461.9,-144.6],[475.9,-167.1,478.5,-155.1],[499.6,-162.9,497.7,-151.8]],
      [[470.9,-122.0,476.6,-113.0],[454.3,-111.3,455.5,-99.5],[432.4,-115.4,430.3,-104.2]],
      [[571.6,-152.1,581.1,-158.6],[557.2,-173.0,564.1,-183.2],[531.6,-177.6,533.6,-188.7]],
      [[511.0,-160.6,508.9,-149.4],[538.6,-155.4,527.7,-145.9],[550.6,-137.5,538.5,-129.3]],
      [[556.2,-133.7,546.1,-127.0],[568.0,-116.5,560.4,-106.2],[587.5,-112.5,585.1,-101.1]],
      [[524.7,-112.6,513.6,-105.0],[536.4,-95.4,527.4,-84.3],[555.8,-91.3,553.1,-78.8]]
    ],3.55,'#555d59','#d9d6c6');
    hipped(c,c.localPoint(457.1,-149.4),c.localPoint(479.4,-117.7),8.2,c.height+.03,3.05,'#555d59',true);
    // The low tiled porch crosses the courtyard in front of the fan-shaped lobby.
    const eaves=worldPlan(c,[[475.9,-103.9],[489.1,-107.8],[499.2,-105.7],[516.4,-100.0]]);
    const back=worldPlan(c,[[477.1,-111.0],[490.3,-114.9],[500.4,-112.8],[517.6,-107.1]]);
    const door=c.localPoint(495.5,-111.1),base=c.walkAt(...door),edgeY=base+3.08,ridge=base+5.54;
    for(let k=0;k<eaves.length-1;k++){
      const point=(u,v,h=0)=>{
        const front=tween(eaves[k],eaves[k+1],u),rear=tween(back[k],back[k+1],u),p=tween(front,rear,v);
        return [p[0],edgeY+(ridge-edgeY)*(1-Math.abs(1-2*v))+h,p[1]];
      };
      const patch=(l,r,near,far,h,col,finish)=>c.face([point(l,near,h),point(r,near,h),point(r,far,h),point(l,far,h)],col,finish);
      for(const end of [0,.5])patch(0,1,end,end+.5,0,'#625f62','paint');
      for(let n=1;n<7;n++)patch(0,1,n/14,n/14+.006,.009,'#535258','paint');
      const n=Math.round(Math.hypot(eaves[k+1][0]-eaves[k][0],eaves[k+1][1]-eaves[k][1])/1.15);
      for(let j=0;j<n;j++){
        const l=j/n,r=(j+1)/n;
        if(l>.06 && r<.94){
          const near=k===1 && l>.23 && r<.78?.19:.30;
          patch(l,r,near,.46,.028,'#aeb5af','paint');
          patch(l+.002,r-.002,near+.012,.448,.042,'#728f96','glass');
        }
      }
      beam(c,point(0,0),point(1,0),.092,'#576c78');
      beam(c,point(0,.5),point(1,.5),.068,'#838382');
      for(const u of (k===1?[.04,.96]:[.24,.79])){
        const pos=point(u,.065),foot=c.groundAt(pos[0],pos[2])-.10;
        c.pier(pos[0],foot,pos[2],.24,pos[1]-foot,.30,'#596f7a','paint');
      }
      if(k===0||k===eaves.length-2){
        const u=k===0?0:1;c.face([point(u,0),point(u,1),point(u,.5)],'#968776');
      }
    }
  });
  // Trace the two residential wings on the original counter-clockwise OSM ring.
  // Between them the same footprint contains only the porch, whose piers block walking.
  profiles.E8.wallSections=outline=>{
    const nearest=q=>outline.reduce((best,p,i)=>Math.hypot(p[0]-q[0],p[1]-q[1])<
      Math.hypot(outline[best][0]-q[0],outline[best][1]-q[1])?i:best,0);
    const span=(start,end)=>{
      const a=nearest(start),b=nearest(end),n=outline.length;
      return Array.from({length:(b-a+n)%n+1},(_,j)=>outline[(a+j)%n]);
    };
    return [
      [[483.0,-119.7],...span([476.2,-105.3],[464.7,-146.4])],
      [[515.0,-117.5],...span([536.6,-132.1],[515.8,-101.8])]
    ];
  };
  profiles.E8.height=11.1;
  profiles.E8.openings={width:.56,bay:3.65,sill:.24,head:.81,sash:'transom'};
  profiles.E9 = custom(5,24.2,148,c => {
    const p=c.polygon, ground=scale(p,.86),mezzanine=scale(p,.82);
    // The paved west footway terminates at the glazed street vestibule under
    // the broad window in the perforated screen. Its return walls extend from
    // the recessed ground storey and leave the vestibule clear throughout.
    const entryMap=[115.7,51.1],{e:entry,u:mid}=entranceWall(c,...entryMap);
    // Convex bays shrink inwards, but the re-entrant returns of a homothetic
    // plan can otherwise enter the museum or cross the street screen. Slide
    // those three returns behind their own cladding along the frontage.
    const direction=entry.point(mid,0,1),origin=entry.point(mid,0);
    const unitX=origin[2]-direction[2],unitZ=direction[0]-origin[0];
    const vertex=(x,z)=>{const q=c.localPoint(x,z);return p.findIndex(a=>Math.hypot(a[0]-q[0],a[1]-q[1])<.12);};
    for(const [x,z,shift] of [[164.8,40.8,-3.9],[155.8,46.7,-3.9],[163.6,58.5,2.45],[163.8,55.4,2.45],
      [153,135.6,3.5],[156.2,112.5,3.5]]){
      const corner=mezzanine[vertex(x,z)];
      if(corner){corner[0]+=shift*unitX;corner[1]+=shift*unitZ;}
    }
    const pondGlazing=new Set([[181.1,84.8],[203.8,118],[173.9,138.4]]
      .map(([x,z])=>mezzanine[vertex(x,z)]));
    const half=5.4,back=22.4,width=2.28,doorHeight=2.24;
    const entryFloor=publicEntrance(c,entry,mid,.16,{
      id:'library',venue:['도서관','Library'],width,height:doorHeight,room:[-half,half,back],ceiling:3.46,
      wallWindow:(u,d)=>(u>60&&u<90&&d>33.2&&d<35.2 || u>90&&d>5&&d<34 || u>84&&d> -6&&d<4)
        ?[1.15,2.99]:null,
      approach:.4,rampLength:2.2,colors:{floor:'#88877f',wall:'#eceae4',ceiling:'#f0eee8'},
      obstacles:[[-4.91,-3.01,3.12,5.82],[2.85,5.12,4.34,7.87],
        [-5.4,-1.55,8.10,8.24],[1.55,5.4,8.10,8.24],[-4.13,-2.07,12.1,15.9],[2.07,4.13,12.1,15.9],
        [-4.97,4.97,21.90,22.4]]},8.15,mezzanine);
    // The street door is on the pond-side mezzanine. Retain its glass perimeter
    // except at the entrance, and the terrace slab only between the two skins.
    const innerDoor=entranceWall(c,...entryMap,mezzanine),insetRing=mezzanine.slice();
    const station=(e,u)=>{const q=e.point(u,0);return [q[0],q[2]];};
    const jamb=half+.17,innerA=station(innerDoor.e,innerDoor.u-jamb),innerB=station(innerDoor.e,innerDoor.u+jamb);
    insetRing.splice(insetRing.indexOf(innerDoor.e.a)+1,0,innerA,innerB);
    shell(c,ground,0,3.85,'#a8aaa3','#abaaa0','#46595e',1,2.2,.055,.06);
    const terrace=(a,b,ia,ib)=>{
      side(c,a,b,3.85,4.68,'#e0ded3');
      c.face([a,b,ib,ia].map(([x,z])=>[x,4.68,z]),'#bfbfb7');
    };
    edges(c,p,(e,i)=>{
      const a=mezzanine[i],b=mezzanine[(i+1)%p.length];
      if(e.a!==entry.a){terrace(e.a,e.b,a,b);return;}
      terrace(e.a,station(e,mid-jamb),a,innerA);
      terrace(station(e,mid+jamb),e.b,innerB,b);
    });
    cap(c,p,3.85,'#837e74');
    shell(c,insetRing,4.68,8.1,'#b8bab1','#b2afa4','#435457',1,3.3,.075,.09,innerA,pondGlazing);
    const pond=c.localPoint(155,150);
    const street=worldPlan(c,[[98.6,25.4],[156.2,112.5]]), line=street[0],end=street[1];
    const dx=end[0]-line[0],dz=end[1]-line[1],span=Math.hypot(dx,dz);
    const along=v=>((v[0]-line[0])*dx+(v[1]-line[1])*dz)/span;
    const off=v=>Math.abs((v[0]-line[0])*dz-(v[1]-line[1])*dx)/span;
    edges(c,p,e=>{
      const middle=e.point(e.length/2,0),pondSide=Math.hypot(middle[0]-pond[0],middle[2]-pond[1])<82;
      if(pondSide){
        const count=Math.max(1,Math.round(e.length/6.7));
        for(let k=0;k<count;k++){
          const pos=e.point((k+.5)*e.length/count,0,-.69),base=c.groundAt(pos[0],pos[2])-.08;
          c.box(pos[0],base,pos[2],.74,8.12-base,.74,'#d4cfc1','panel');
        }
        e.rect(0,e.length,4.68,5.48,-.07,'#859194','glass');
        ledge(c,e,0,e.length,5.46,.065,.09,'#a9afaa');
      }
      // Three continuous sets of faces give the small square openings deep jambs
      // and undersides, without duplicating a mesh or a pane for each opening.
      const lo=pondSide?8.10:1.02,hi=17.35,rowCount=pondSide?11:19;
      const cols=Math.max(1,Math.round(e.length/1.05)),step=e.length/cols,depth=.39;
      const glazedEntry=e.a===entry.a;
      const entryTop=entryFloor+3.50,screenStart=mid-half-.16,screenEnd=mid+half+.16;
      if(glazedEntry) {
        e.rect(0,screenStart,lo,hi,-depth,'#384e54','glass');
        e.rect(screenEnd,e.length,lo,hi,-depth,'#384e54','glass');
        e.rect(screenStart,screenEnd,entryTop,hi,-depth,'#384e54','glass');
        ledge(c,e,screenStart-.15,screenEnd+.15,entryTop,.18,.65,'#d2d7ce');
        if(!c.portal)windowRun(c,e,screenStart,screenEnd,entryFloor,entryTop,'#668181',1.68,.02,.68);
      }else e.rect(0,e.length,lo,hi,-depth,'#384e54','glass');
      // Three windows cut through the white screen on the street elevation. Use
      // street stations so their spacing survives intermediate OSM vertices.
      const windows=[];
      if(off(e.a)<.35 && off(e.b)<.35){
        const a=along(e.a), sign=Math.sign(along(e.b)-a);
        for(const [start,finish] of [[.20,.228],[.263,.339],[.366,.403]]){
          const u=(start*span-a)*sign,v=(finish*span-a)*sign;
          const left=Math.max(0,Math.min(u,v)), right=Math.min(e.length,Math.max(u,v));
          if(right-left>.10)windows.push([left,right]);
        }
        windows.sort((a,b)=>a[0]-b[0]);
      }
      const rowH=(hi-lo)/rowCount, sill=lo+11*rowH,head=lo+15*rowH;
      function screen(l,r,bottom,top){
        if(glazedEntry && l<screenEnd && r>screenStart && bottom<entryTop){
          drawScreen(l,Math.min(r,screenStart),bottom,top);
          drawScreen(Math.max(l,screenStart),Math.min(r,screenEnd),entryTop,top);
          drawScreen(Math.max(l,screenEnd),r,bottom,top);
        }else drawScreen(l,r,bottom,top);
      }
      function drawScreen(l,r,bottom,top){
        if(r-l<.01 || top<=bottom)return;
        for(let k=Math.max(0,Math.ceil(l/step-.2));k<=Math.min(cols,Math.floor(r/step+.2));k++){
          const x0=Math.max(l,(k-.20)*step),x1=Math.min(r,(k+.20)*step);
          e.rect(x0,x1,bottom,top,.012,'#deded4','stone');
          for(const u of [x0,x1])c.face([e.point(u,bottom,.012),e.point(u,top,.012),
            e.point(u,top,-depth),e.point(u,bottom,-depth)],'#b5b9af');
        }
        for(let k=0;k<=rowCount;k++){
          const y=lo+rowH*k,bot=Math.max(bottom,y-.12),t=Math.min(top,y+.12);
          if(t<=bot)continue;
          e.rect(l,r,bot,t,0,'#e0e0d7','stone');
          for(const level of [bot,t])c.face([e.point(l,level),e.point(r,level),
            e.point(r,level,-depth),e.point(l,level,-depth)],'#bec1b8');
        }
      }
      let start=0;
      for(const [left,right] of windows){
        screen(start,left,lo,hi);screen(left,right,lo,sill);screen(left,right,head,hi);
        windowRun(c,e,left,right,sill,head,'#4e6d79',1.30,.26,.52);
        start=right;
      }
      screen(start,e.length,lo,hi);
      if(off(e.a)<.35 && off(e.b)<.35){
        const signU=(2.2-along(e.a))*Math.sign(along(e.b)-along(e.a));
        if(signU>0 && signU<e.length){
          const point=e.point(signU,hi-.48,.20),n=e.point(signU,hi-.48,1.20);
          c.sign('E9',...point,2.42,1.76,{ink:'#df701d',paper:null},[n[0]-point[0],n[2]-point[2]]);
        }
      }
    });
    cap(c,p,17.35,'#bcbcb1');
    const tip=worldPlan(c,[[148,141],[165,145],[184,64],[167,60]]);
    const heel=tip.slice();
    heel[0]=tween(tip[0],tip[3],.29);heel[1]=tween(tip[1],tip[2],.29);
    c.face([[tip[0][0],18.3,tip[0][1]],[tip[1][0],18.3,tip[1][1]],[heel[1][0],15.8,heel[1][1]],[heel[0][0],15.8,heel[0][1]]],'#a2876c');
    for(const [a,b] of [[0,3],[1,2]]) {
      c.face([[tip[a][0],18.3,tip[a][1]],[heel[a][0],15.8,heel[a][1]],[tip[b][0],15.8,tip[b][1]],[tip[b][0],18.3,tip[b][1]]],'#706355');
      side(c,tip[a],tip[b],18.3,c.height,'#675e55');
    }
    cap(c,[heel[0],heel[1],tip[2],tip[3]],15.8,'#836b57');
    cap(c,tip,c.height,'#4a4745');
    for(let j=0;j<25;j++){
      const a=(j+.65)/26,b=(j+1.12)/26,at=(t,u)=>tween(tween(tip[0],tip[3],t),tween(tip[1],tip[2],t),u);
      const row=[at(a,.045),at(a,.955),at(b,.955),at(b,.045)];
      const low=c.height+.06,high=c.height+.30;
      c.face([[row[0][0],high,row[0][1]],[row[1][0],high,row[1][1]],[row[2][0],low,row[2][1]],[row[3][0],low,row[3][1]]],'#b4b8b4','panel');
      side(c,row[0],row[1],low,high,'#7e8684');
    }
    edges(c,tip,(e,i)=>{
      if(i===2){
        const base=15.8, top=c.height;
        e.rect(0,e.length,base,top,-.19,'#39474a','glass');
        // Leave actual holes in the copper skin. Each unbroken span is a single face.
        const pattern=['00000000000000000','00100100100100100','01011011101101010','00101101101101100','00001001000100100','00000000000000000'];
        const h=(top-base)/9, w=e.length/17;
        let lastTop=top;
        pattern.forEach((row,j)=>{
          const head=top-(j+1.5)*h, sill=head-.53*h;
          e.rect(0,e.length,head,lastTop,0,'#a97f6e','panel');
          let l=0;
          for(let k=0;k<row.length;k++)if(row[k]==='1'){
            e.rect(l,(k+.23)*w,sill,head,0,'#a97f6e','panel');l=(k+.77)*w;
          }
          e.rect(l,e.length,sill,head,0,'#a97f6e','panel');lastTop=sill;
        });
        e.rect(0,e.length,base,lastTop,0,'#a97f6e','panel');
      }
      if(i!==0)return;
      const l=e.length*.05,r=e.length-l,lo=19.0,hi=c.height-.82;
      const bronze='#393735';
      e.rect(0,e.length,18.3,lo,0,bronze,'panel');e.rect(0,e.length,hi,c.height,0,bronze,'panel');
      e.rect(0,l,lo,hi,0,bronze,'panel');e.rect(r,e.length,lo,hi,0,bronze,'panel');
      windowRun(c,e,l,r,lo,hi,'#426474',1.75,.92,true);
      // The reading room is visible through the end window, below a deep, shaded lintel.
      for(let j=0;j<5;j++){
        const x=l+(r-l)*(j+.5)/5;
        e.rect(x-.65,x+.65,lo+1.26,lo+1.38,-.80,'#d8c6a3','paint');
      }
    });
  });
  function gable(c,a,b,width,y,rise) {
    const l=Math.hypot(b[0]-a[0],b[1]-a[1]),dx=(b[1]-a[1])*width/(2*l),dz=(a[0]-b[0])*width/(2*l);
    const end=(q,t)=>[q[0]+t*dx,y+(1-Math.abs(t))*rise,q[1]+t*dz];
    for(const q of [a,b])c.face([end(q,-1),end(q,0),end(q,1)],'#bebfc1','panel');
    for(const t of [-1,1])c.face([end(a,t),end(b,t),end(b,0),end(a,0)],'#b8b9bb','metal');
  }
  const warehouse=()=>custom(2,6.45,149,c=>{
    const metal='#bdbfc2';
    edges(c,c.polygon,e=>{
      e.rect(0,e.length,0,c.height,0,metal,'panel');
      for(let y=.22;y<c.height;y+=.31)e.rect(0,e.length,y,y+.028,.011,'#9ea3a5');
      ledge(c,e,0,e.length,c.height-.16,.18,.14,'#868b8b');
      if(e.length<5) return;
      const opening=(t,w,y,h)=>{
        const x=t*e.length,l=x-w/2,r=x+w/2;
        e.rect(l-.072,r+.072,y-.072,y+h+.072,.024,'#ecece4');
        e.rect(l,r,y,y+h,.037,'#405057','glass');
        e.rect(x-.032,x+.032,y,y+h,.052,'#cacdc8');
      };
      if(e.length>12){
        opening(.30,1.20,4.35,1.28);opening(.69,1.20,4.35,1.28);
        opening(.29,.75,1.02,.68);opening(.82,.61,2.55,1.25);
      }else opening(.42,.82,1.07,.92);
    });
    cap(c,c.polygon,c.height,metal);
    const roof=worldPlan(c,[[355.45,-176.8],[348.6,-188.3],[363.25,-197.0]]);
    gable(c,roof[0],roof[1],6.15,c.height,.94);gable(c,roof[1],roof[2],6.15,c.height,.94);
    for(const at of [[346.84,-185.2],[361.8,-192.6],[356,-189.1]]){
      const {e,u}=entranceWall(c,...at);
      doorLeaves(c,...at,1.33,.08,2.18,true);
      ledge(c,e,u-1.05,u+1.05,2.35,.17,.88,'#999c9d');
    }
  });
  profiles.E10=profile('brick','#865f50','#8b8980','#74827d',4.5,148,2,c=>{
    const w=c.width*.32;
    c.box(-c.width*.32,0,-.18,w,c.height,.51,'#deddd1');
    c.box(0,c.height-.82,-.08,c.width,.82,.35,'#d8d7c9');
    c.box(c.width*.18,3.01,-1.16,c.width*.50,.38,2.32,'#e1ded0');
    for(const t of [-.02,.37])c.box(c.width*t,0,-2.14,.34,3.01,.34,'#c9c6b7');
    c.sign('E10',c.width*.36,c.height-.51,-.27,1.48,.49,{paper:null,ink:'#36434b'});
    for(const x of [-.44,.445])c.box(x*c.width,c.height*.49,-.21,c.width*.068,c.height*.50,.47,'#d8d7ca');
    // The two banks of white sector antennas turn the roof corner, with
    // mast brackets and cable trays below the panels.
    for(const [dx,dz,along,count] of [[-.35,.58,true,6],[-.35,.58,false,5]]){
      for(let j=0;j<count;j++){
        const x=c.width*dx+(along?j*1.8:0),z=c.depth*dz+(along?0:j*1.55);
        c.cylinder(x,c.height,z,.065,2.95,'#959e9e',6);
        c.box(x,c.height+.64,z,along?.46:.19,1.75,along?.19:.46,'#c7cdc8','paint');
        c.box(x,c.height+.51,z,.31,.13,.36,'#687579');
      }
    }
  });
  profiles.E10.openings={bay:6.1,width:.82,sill:.29,head:.82,sash:'triple'};
  profiles['osm:1525077033']=warehouse();
  profiles.E11=custom(5,20.8,148,c=>{
    const p=c.polygon;
    const xmin=Math.min(...p.map(q=>q[0])),xmax=Math.max(...p.map(q=>q[0]));
    const strip=xmin+(xmax-xmin)*.21;
    const glazing='#629a97', stone='#cbbdac';
    shell(c,scale(p,.935),0,4.05,stone,'#a6aca1','#526f6c',1,2.3,.14,.19);
    shell(c,p,4.05,4.8,'#b6a395','#bbaba0');
    cap(c,p,4.05,'#897866');
    edges(c,p,e=>{
      // Split long elevations where the stone stair wing meets the curtain wall.
      const x0=e.a[0], dx=e.b[0]-x0;
      const cut=(strip-x0)/dx*e.length;
      const breaks=cut>0 && cut<e.length ? [0,cut,e.length] : [0,e.length];
      for(let i=1;i<breaks.length;i++){
        const l=breaks[i-1], r=breaks[i], width=r-l;
        if(x0+dx*(l+r)/(2*e.length)<strip){
          e.rect(l,r,4.8,c.height,0,stone,'stone');
          if(width<4.5)continue;
          const start=l+.19*width, end=l+.65*width;
          e.rect(start,end,4.8,c.height-1.75,.026,'#466369','glass');
          for(let row=0;row<4;row++){
            const y=5.2+row*3.52;
            ledge(c,e,start,end,y,.57,.53,'#355c87');
            e.rect(l+.76*width,l+.81*width,y+.65,y+1.4,.03,'#697471','glass');
          }
          continue;
        }
        for(let row=0;row<4;row++) {
          const y=4.8+row*4;
          // Opaque green spandrel glass wraps the corner below the vision panels.
          e.rect(l,r,y,y+.92,-.10,'#7daba1','glass');
          e.rect(l,r,y+.92,y+3.67,-.10,glazing,'glass');
          const panes=Math.max(1,Math.round(width/1.82));
          for(let j=0;j<=panes;j++){
            const x=l+j*width/panes;
            e.rect(Math.max(l,x-.043),Math.min(r,x+.043),y,y+3.67,-.045,'#536c69','paint');
          }
          // The corner photograph shows a projecting middle rail as well as
          // the beam over each storey. Both wrap across the corner glazing.
          ledge(c,e,l,r,y+.90,.13,.22,'#647773');
          e.rect(l,r,y+1.00,y+1.045,.225,'#abb9ae','paint');
          ledge(c,e,l,r,y+3.67,.33,.45,'#535953');
          e.rect(l,r,y+3.89,y+4,.46,'#c1c6b8','paint');
        }
        if(width>10){
          const n=Math.max(2,Math.round(width/7));
          for(let k=0;k<n;k++){
            const [x,,z]=e.point(l+(k+.5)*width/n,0,-.48);
            c.box(x,0,z,.91,4.08,.91,'#bdafa0','stone');
          }
        }
      }
    });
    cap(c,p,c.height,'#a1a79f');
  });
  profiles.E12=custom(2,7.4,148,c=>{
    const [x,z]=c.localPoint(307,-156);
    edges(c,c.polygon,e=>{
      e.rect(0,e.length,0,c.height,0,'#d9dbd7','paint');
      if(e.length<8)return;
      const l=.6,r=e.length-.55;
      e.rect(l,r,.42,3.71,.025,'#725a53','brick');
      e.rect(l,r,3.83,4.87,.025,'#3e494e','glass');
      for(let u=l+3.55;u<r;u+=3.55)e.rect(u-.048,u+.048,3.83,4.87,.043,'#999e98');
      ledge(c,e,l,r,3.71,.12,.13,'#dfe0da');
    });cap(c,c.polygon,c.height,'#a7aaa6');
    const [m,n]=worldPlan(c,[[309,-158],[330,-126]]);
    hipped(c,m,n,5,c.height+.08,1.43,'#bbbeb8');
    const mech=worldPlan(c,[[300,-154],[309,-159],[319,-143],[310,-138]]);
    shell(c,mech,c.height,c.height+2.05,'#949a9c','#acb2ae');
    edges(c,mech,e=>{for(let u=0;u<e.length;u+=.65)e.rect(u,u+.11,c.height+.19,c.height+1.98,.042,'#717c80');});
    // The parking-lot elevation resolves a flared, faceted shroud and a red cap.
    const ring=(r,y)=>Array.from({length:8},(_,k)=>[x+r*Math.cos(k*Math.PI/4),c.height+y,z+r*Math.sin(k*Math.PI/4)]);
    const bands=[[1.61,0],[1.61,14.0],[2.43,15.16],[2.43,16.35],[1.51,18.52],[1.51,20.2],[1.10,20.76]];
    for(let j=1;j<bands.length;j++){
      const lo=ring(...bands[j-1]),hi=ring(...bands[j]);
      for(let k=0;k<8;k++)c.face([lo[k],lo[(k+1)%8],hi[(k+1)%8],hi[k]],j>=5?'#98565c':j>1?'#747e86':'#a3a6a7');
    }
    c.face(ring(1.1,20.76),'#82474f');
    const ladder=c.localPoint(306,-157.38),offX=ladder[0]-x,offZ=ladder[1]-z;
    const tangX=offZ/Math.hypot(offX,offZ),tangZ=-offX/Math.hypot(offX,offZ);
    const at=(u,h)=>[ladder[0]+u*tangX,h,ladder[1]+u*tangZ];
    for(const u of [-.28,.28])beam(c,at(u,.35),at(u,c.height+13.75),.028,'#737b7c');
    for(let h=.61;h<c.height+13.68;h+=.36)beam(c,at(-.28,h),at(.28,h),.021,'#828988');
    for(const side of [-1,1]){
      const pos=c.localPoint(315+side*9,-143+side*5.8);
      c.box(pos[0],c.height,pos[1],4.25,2.32,3.4,'#b0b7b7','panel');
      c.box(pos[0],c.height+2.31,pos[1],4.42,.14,3.57,'#c1c6be','paint');
      for(const dir of [-1,1]){
        const faceZ=pos[1]+dir*1.72;
        c.box(pos[0],c.height+.27,faceZ,3.68,1.71,.052,'#505d60','paint');
        for(let k=0;k<9;k++)c.box(pos[0],c.height+.31+k*.19,faceZ+dir*.043,3.72,.074,.10,'#9aa4a4','paint');
      }
    }
  });
  profiles.E13=custom(3,13.9,0,c=>{
    const west=worldPlan(c,[[434.3,-289.7],[439.7,-289.8],[439.7,-295],[454.8,-295],[454.8,-269.1],[434.5,-269.1]]);
    const block=worldPlan(c,[[454.8,-295],[460.7,-295.1],[460.7,-291.9],[477.1,-292],[477.1,-269.5],[454.8,-269.1]]);
    const east=worldPlan(c,[[477.1,-292],[481.8,-293.5],[481.8,-297.2],[487.9,-297.3],[487.9,-301.9],[501.6,-302],
      [501.7,-294.4],[507.5,-294.4],[507.7,-269.7],[477.1,-269.5]]);
    for(const [part,high] of [[west,9.45],[block,13.9],[east,10.4]]) {
      const floors=part===block?3:2;
      glazingRows(c,part,0,high,{rows:floors,bay:11,opening:.965,sill:.33,head:.73,wall:'#c8c8bf',glass:'#4f788f',finish:'panel',pane:2.05,transom:.19,frame:'#586875'});
      cap(c,part,high,'#a3a9a0');
      edges(c,part,e=>{
        if(e.length<6) return;
        for(let j=1;j<floors;j++) e.rect(0,e.length,j*high/floors,j*high/floors+.047,.04,'#afb1aa');
      });
    }
    const stair=worldPlan(c,[[470.3,-292.4],[477.15,-292.5],[477.1,-291.6],[470.3,-291.5]]);
    shell(c,stair,0,13.9,'#697e8b','#98aaa9','#547a90',4,1.54,.06,.08);
    // The blue entrance canopy is on the low wing, left of the glass stair
    // in the parking photograph. The north face also has a mapped side door.
    doorLeaves(c,467.1,-291.9,2.35,.14,2.65,false,block);
    const entrance=entranceWall(c,484.85,-297.2,east);
    const e=entrance.e,mid=entrance.u,width=6.20;
    const floor=Math.max(0,c.walkAt(...c.localPoint(484.85,-298.2)));
    const head=floor+2.62;
    e.rect(mid-1.9,mid+1.9,floor+.035,head,.07,'#42555c','glass');
    for(const offset of [-1.9,-.91,0,.91,1.9])
      e.rect(mid+offset-.035,mid+offset+.035,floor+.035,head,.12,'#aab5b4','paint');
    e.rect(mid-1.9,mid+1.9,head-.44,head-.38,.13,'#aab5b4','paint');
    ledge(c,e,mid-width/2,mid+width/2,floor+2.94,.50,2.68,'#527789');
    for(const k of [-1,1]){
      const post=e.point(mid+k*(width*.5-.24),floor,2.36);
      c.cylinder(post[0],floor,post[2],.145,2.94,'#8c9291',10);
    }
    const plate=entranceWall(c,457.4,-295.1,block);
    const at=plate.e.point(plate.u,12.97,.10),out=plate.e.point(plate.u,12.97,1.10);
    c.sign('E13',...at,2.10,.83,{paper:null,ink:'#a76837'},[out[0]-at[0],out[2]-at[2]]);
    // SaTReC lists a 13 m X/S dish and a 3.7 m S-band dish. The north parking
    // photograph places the large reflector to the viewer's left (east), as
    // does the large circular outline in the aerial image.
    function groundStation(worldX,worldZ,base,r,post,tilt){
      const [x,z]=c.localPoint(worldX,worldZ),h=base+post,n=r>4?24:16;
      c.cylinder(x,base,z,r*.235,.55,'#babeb8',12);
      c.cylinder(x,base+.54,z,r*.15,post-.53,'#b1b7af',12);
      const dish=(i,j)=>{
        const angle=i*Math.PI*2/n,rad=r*j/3,lift=r*.29*(j/3)**2;
        const u=rad*Math.cos(angle),v=rad*Math.sin(angle);
        return [x+u,h+v*Math.sin(tilt)+lift*Math.cos(tilt),z+v*Math.cos(tilt)-lift*Math.sin(tilt)];
      };
      for(let i=0;i<n;i++){
        for(let j=0;j<3;j++){
          const face=[dish(i,j),dish(i,j+1),dish(i+1,j+1)];
          if(j>0)face.push(dish(i+1,j));
          c.face(face,(i+j)%2?'#dfdfd4':'#d5d7ca');
        }
        const rim=dish(i,3);
        beam(c,rim,dish(i+1,3),r*.013,'#afb4a5');
        beam(c,[x,h-r*.26,z],rim,r*.013,'#a4ab9b');
        if(i%(n/4)===0)beam(c,rim,[x,h+r*.63,z-r*.22],r*.012,'#b7bbaa');
      }
    }
    groundStation(496.4,-293.2,10.4,6.5,6.1,.25);
    groundStation(442.8,-280,9.45,1.85,2.2,.43);
  });
  profiles.E14=profile('stone','#d3d2c8','#a1a59e','#49575b',7.75,148,4,c=>{
    const w=Math.min(c.width*.47,18),h=c.height*.54;
    const [cx,z]=c.localPoint(30.9,-52.7);
    // The lobby has a pale glazed upper storey over a shaded entrance.
    const lobby=(l,r,b,t,d,color,finish)=>c.face([[cx+l,b,z-d],[cx+r,b,z-d],[cx+r,t,z-d],[cx+l,t,z-d]],color,finish);
    const {e:entry,u:mid}=entranceWall(c,30.9,-52.7),half=4.5,width=2.34;
    const floor=publicEntrance(c,entry,mid,.51,{
      id:'admin',width,height:2.24,room:[-half,half,17.8],ceiling:3.37,approach:.55,rampLength:2.8,
      colors:{floor:'#c6c1b2',wall:'#dbd9cd',ceiling:'#e4e3da'},
      obstacles:[[-4.28,-2.33,4.46,6.92],[3.65,4.26,2.48,4.6],
        [-4.5,-1.45,7.06,7.40],[1.45,4.5,7.06,7.40],[-4.36,-3.55,10.36,13.94],
        [3.55,4.36,10.36,13.94],[-4.24,-2.35,15.72,17.06]]},7.32);
    for(const [a,b] of [[-w/2,-half],[half,w/2]])lobby(a,b,0,3.6,.39,'#354647','glass');
    lobby(-half,half,floor+3.37,3.6,.39,'#586968','panel');
    if(!c.portal){
      lobby(-half,half,0,3.6,.39,'#354647','glass');
      doorLeaves(c,30.9,-52.7,4.45,.63,2.89);
    }
    lobby(-w/2,w/2,3.6,h,.39,'#91afa9','glass');
    for(let i=0;i<=6;i++){
      const x=w*(i/6-.5);lobby(x-.045,x+.045,Math.abs(x)<half?3.57:.08,h,.44,'#aebbb5','paint');
    }
    lobby(-w/2,w/2,3.55,3.73,.46,'#c3c6bc','paint');
    for(const side of [-1,1]) c.box(cx+side*(w/2+.32),0,z-.49,.72,h+.58,1.03,'#2f4d88');
    c.box(cx,h,z-.49,w+.98,.6,1.03,'#2f4d88');
    const cw=w*.76, projection=4.5;
    const slab=(x,depth,w,d)=>c.box(cx+x,3.65,z-depth,w,.34,d,'#dadacf');
    slab(0,.35,cw,.70);
    slab(0,projection-.27,cw,.54);
    for(const k of [-.5,-1/6,1/6,.5]){
      const width=Math.abs(k)===.5?.46:.36;
      slab(k*(cw-.46),(projection+.16)/2,width,projection-1.24);
    }
    for(const t of [-1/3,0,1/3])c.box(cx+t*(cw-.46),3.85,z-(projection+.16)/2,(cw-.46)/3-.34,.045,projection-1.23,'#839a9e','glass');
    for(const u of [-.42,-.2,.2,.42]) {
      beam(c,[cx+cw*u,h,z-.53],[cx+cw*u,3.98,z-projection+.19],.065,'#c4c6bf');
    }
    // This elevation includes a genuine cut behind the blue entrance surround.
    // Keep the same bay pitch and floor levels as the other three elevations.
    const facadeStory=(c.height-.35)/c.floors,count=Math.round(entry.length/7.25),bay=entry.length/count;
    for(let f=0;f<c.floors;f++){
      const y=f*facadeStory,sill=y+.28*facadeStory,head=y+.75*facadeStory,roof=y+facadeStory;
      const strip=(a,b,lo,hi,glazed=false)=>{
        for(const [l,r,bottom] of [[0,mid-w/2,lo],[mid-w/2,mid+w/2,Math.max(lo,h)],[mid+w/2,entry.length,lo]]){
          const left=Math.max(l,a),right=Math.min(r,b);
          if(right-left<.03 || hi<=bottom)continue;
          if(glazed)windowRun(c,entry,left,right,bottom,hi,'#383f40',(right-left)/3,.14,false);
          else entry.rect(left,right,bottom,hi,0,'#dfdcd3','stone');
        }
      };
      strip(0,entry.length,y,sill);strip(0,entry.length,head,roof);
      for(let i=0;i<count;i++){
        strip(i*bay,(i+.055)*bay,sill,head);strip((i+.055)*bay,(i+.945)*bay,sill,head,true);
        strip((i+.945)*bay,(i+1)*bay,sill,head);
      }
    }
    entry.rect(0,entry.length,c.height-.35,c.height,0,'#d4d3ca');
    for(const [l,r] of [[0,mid-half],[mid+half,entry.length]])entry.rect(l,r,-2,0,0,'#b0b1a8','stone');
    // The administration windows have dark lower transoms and individually lowered blinds.
    const story=(c.height-.35)/c.floors;
    edges(c,c.polygon,e=>{
      const count=Math.max(1,Math.round(e.length/7.25)),bay=e.length/count;
      for(let i=0;i<count;i++)for(let floor=0;floor<c.floors;floor++){
        const l=bay*(i+.055),r=bay*(i+.945);
        const sill=(floor+.28)*story,head=(floor+.75)*story;
        if(e.a===entry.a && sill<h && l<mid+w/2 && r>mid-w/2)continue;
        e.rect(l,r,sill+.34,sill+.40,-.10,'#242d31','paint');
        const shade=(i+3*floor)%5;
        if(shade!==0)e.rect(l+.055,l+(r-l)/3-.05,head-.12*shade,head-.03,-.13,'#70695f','paint');
      }
    });
    const roof=scale(c.polygon,.43);
    shell(c,roof,c.height,c.height+.67,'#bec3ba','#a8afa7');
    c.sign('E14',-c.width*.46,c.height-.62,-.08,2.05,.78,{ink:'#c68a39',paper:null});
  });
  profiles.E14.authoredWall=e=>Math.hypot(e.midX-29.35,e.midZ+51.8)<1;
  profiles.E14.anchor=[31.52,-51.8];
  profiles.E14.wall='#dfdcd3';
  profiles.E14.glass='#30383b';
  profiles.E14.openings={bay:7.25,width:.89,sill:.28,head:.75,sash:'triple'};
  profiles.E15=custom(2,8.1,0,c=>{
    const p=c.polygon, wall='#805b4b', roof='#a34332', fascia='#e0d8c8';
    const foyer=entranceWall(c,199.7,-226.5);
    const normals=[];
    edges(c,p,e=>{
      const q=e.point(0,0,1);normals.push([q[0]-e.a[0],q[2]-e.a[1]]);
    });
    // Meet adjoining eaves on their common mitre, including the foyer's inside corners.
    const rim=p.map(([x,z],i)=>{
      const a=normals[(i+p.length-1)%p.length],b=normals[i];
      const m=.94/Math.max(.25,1+a[0]*b[0]+a[1]*b[1]);
      return [x+(a[0]+b[0])*m,z+(a[1]+b[1])*m];
    });
    edges(c,p,(e,i)=>{
      const isFoyer=Math.hypot(e.a[0]-foyer.e.a[0],e.a[1]-foyer.e.a[1])<.05;
      if(isFoyer){
        windowRun(c,e,0,e.length,0,c.height-.34,'#405151',1.35,.72);
        ledge(c,e,0,e.length,3.23,.44,1.6,'#56524b');
        e.rect(0,e.length,3.67,4.25,-.52,'#827662','panel');
        const label=e.point(e.length*.5,3.84,1.64),normal=e.point(e.length*.5,3.84,2.64);
        e.rect(0,e.length,3.61,4.24,1.61,'#514d43','paint');
        c.sign('MAIN AUDITORIUM',...label,Math.min(5.2,e.length*.68),.44,{ink:'#c8b684',paper:null},
          [normal[0]-label[0],normal[2]-label[2]]);
        for(const u of [-.31,0,.31]){
          const at=(y)=>e.point(e.length*(.5+u),y,1.32);
          beam(c,at(4.28),at(7.52),.035,'#c5c6bc');
        }
        // The roof over the glazed entrance rises back towards the higher auditorium.
        c.face([e.point(0,c.height+.61),e.point(e.length,c.height+.61),
          e.point(e.length,c.height+2.28,-5.4),e.point(0,c.height+2.28,-5.4)],roof,'panel');
        for(const u of [0,e.length]){
          c.face([e.point(u,c.height+.61),e.point(u,c.height+.61,-5.4),e.point(u,c.height+2.28,-5.4)],wall,'brick');
        }
        for(const u of [.06,.94]){
          const x=e.length*u;
          ledge(c,e,x-.26,x+.26,0,3.23,.24,'#715445');
        }
      }else{
        e.rect(0,e.length,0,c.height,0,wall,'brick');
        const count=Math.floor(e.length/5.7);
        for(let i=0;i<count;i++){
          const x=(i+.5)*e.length/count;
          e.rect(x-.33,x+.33,c.height-2.48,c.height-1.46,.025,'#443f38','glass');
          if(i%2===0 && e.length>14){
            const u=x-1.65;
            ledge(c,e,u-.31,u+.31,0,c.height-.2,.34,'#866353');
            e.rect(x-.48,x+.48,.52,1.36,.025,'#413c37','glass');
          }
        }
      }
      e.rect(0,e.length,c.height-.34,c.height,0,'#685044','brick');
      const j=(i+1)%p.length, u=rim[i], v=rim[j], y=c.height;
      c.face([e.point(0,y-.17),e.point(e.length,y-.17),[v[0],y-.17,v[1]],[u[0],y-.17,u[1]]],'#705c4d');
      side(c,u,v,y-.17,y+.02,fascia);
      c.face([[u[0],y+.02,u[1]],[v[0],y+.02,v[1]],e.point(e.length,y+.60),e.point(0,y+.60)],roof,'panel');
    });
    cap(c,p,c.height+.60,roof);
    const hall=worldPlan(c,[[151,-252],[161,-262],[170,-254],[183,-254],[183,-231],[157,-231],[157,-248]]);
    const lower=scale(hall,1.46), upper=scale(hall,1.13);
    const y=c.height;
    shell(c,hall,y,y+3.82,'#745447','#756458');
    edges(c,lower,(e,i)=>{
      const j=(i+1)%lower.length;
      e.rect(0,e.length,y+.30,y+.47,0,fascia);
      c.face([e.point(0,y+.47),e.point(e.length,y+.47),
        [hall[j][0],y+2.28,hall[j][1]],[hall[i][0],y+2.28,hall[i][1]]],roof,'panel');
    });
    edges(c,upper,e=>e.rect(0,e.length,y+3.70,y+3.92,0,fascia));
    cap(c,upper,y+3.70,'#5c4d42');
    const deck=scale(hall,.55);
    edges(c,upper,(e,i)=>{
      const a=deck[i], b=deck[(i+1)%deck.length];
      c.face([e.point(0,y+3.92),e.point(e.length,y+3.92),[b[0],y+5.12,b[1]],[a[0],y+5.12,a[1]]],roof,'panel');
    });
    cap(c,deck,y+5.12,roof);
    hipped(c,c.localPoint(205,-223),c.localPoint(205,-189),33.4,y+.03,2.1,roof);
    c.sign('E15',c.width*.4,y*.7,-.06,1.9,.65,{ink:'#c5a17d',paper:null});
  });
  profiles.E16=custom(11,42.4,236,c=>{
    glazingRows(c,c.polygon,0,8.1,{rows:2,bay:4.25,opening:.73,sill:.14,head:.84,
      wall:'#bd9381',glass:'#5c8384',finish:'stone',transom:.19,frame:'#96a3a0'});
    cap(c,c.polygon,8.1,'#a8aca3');
    const tower=worldPlan(c,[[58,-178],[98,-207],[102,-195],[66,-169]]);
    edges(c,tower,(e,i)=>{
      if(i%2===1) {
        e.rect(0,e.length*.34,8.1,c.height,0,'#ddd6c9');
        e.rect(e.length*.51,e.length,8.1,c.height,0,'#ddd6c9');
        for(let n=0;n<9;n++){
          const base=8.1+n*(c.height-8.1)/9,step=(c.height-8.1)/9;
          e.rect(e.length*.34,e.length*.51,base,base+step*.25,0,'#ddd6c9');
          windowRun(c,e,e.length*.34,e.length*.51,base+step*.25,base+step*.81,'#48717b',1,.16,false);
          e.rect(e.length*.34,e.length*.51,base+step*.81,base+step,0,'#ddd6c9');
        }
      } else {
        // Full-width petrol-blue floor panels alternate with the vision
        // glazing; the transparent screen and horizontal blades continue above it.
        for(let n=0;n<9;n++){
          const step=(c.height-8.1)/9, y=8.1+n*step;
          e.rect(0,e.length,y,y+.88,-.09,'#447475','glass');
          windowRun(c,e,0,e.length,y+.88,y+step,'#537f87',1.8,.12,.22,'#4c7175');
          ledge(c,e,0,e.length,y,.17,.18,'#718e8d');
        }
        for(let j=0;j<3;j++)ledge(c,e,1.6,e.length-1.6,c.height-.74+j*.23,.080,.34,'#53696b');
        e.rect(1.25,e.length-1.25,c.height,c.height+.62,-.22,'#739e9e','glass');
      }
    });
    cap(c,tower,c.height,'#aeb9af');
  });
  profiles['E16-1']=custom(5,20.2,234,c=>{
    const p=c.polygon;
    // Map vertices 85,-144 to 147,-101 describe the bowed street elevation.
    const frontPanels=worldPlan(c,[[94,-134],[105,-123],[114,-117],[117,-115],[131,-108]]);
    const street=worldPlan(c,[[85.5,-144.1],[89.4,-139.2],[94,-133.6],[105.3,-123.2],[114.1,-117],[116.9,-115],[131.4,-108.1],[147.4,-101.2]]);
    const atStreet=q=>street.some(t=>Math.hypot(t[0]-q[0],t[1]-q[1])<1.45);
    function onAtrium(a) {return frontPanels.some(t=>Math.hypot(t[0]-a[0],t[1]-a[1])<1.4);}
    edges(c,p,e=>{
      const n=Math.max(1,Math.round(e.length/3.6)),w=e.length/n;
      e.rect(0,e.length,0,.36,0,'#a68977');
      for(let k=0;k<n;k++){
        const a=k*w,b=(k+1)*w;
        e.rect(a,a+.18*w,.36,4.25,0,'#b99782');
        windowRun(c,e,a+.18*w,b,.36,4.25,'#496771',1.5,.32);
      }
      const gallery=atStreet(e.a)&&atStreet(e.b);
      const nearLeft=q=>Math.hypot(q[0]-street[0][0],q[1]-street[0][1]);
      const stoneWing=gallery && (nearLeft(e.a)+nearLeft(e.b))/2<31;
      if(gallery && !stoneWing){
        // Recessed gallery, with round supports at the street edge.
        windowRun(c,e,0,e.length,4.25,8.0,'#4c676e',2.1,1.45);
        ledge(c,e,0,e.length,4.25,.49,.52,'#ba9c8d');
        ledge(c,e,0,e.length,5.47,.09,.32,'#b2b8b6');
        const count=Math.max(1,Math.round(e.length/5.5));
        for(let k=0;k<count;k++){
          const q=e.point((k+.5)*e.length/count,0,.06);
          c.cylinder(q[0],4.74,q[2],.21,3.2,'#d9d2c8',10);
        }
      }else e.rect(0,e.length,4.25,8.0,0,'#b7998d');
      ledge(c,e,0,e.length,7.94,.26,.17,'#ccb8a8');
      if(onAtrium(e.a)&&onAtrium(e.b)){
        windowRun(c,e,0,e.length,8.25,19.85,'#6297a2',1.45,.10,false);
        for(const y of [11.95,15.95]) ledge(c,e,0,e.length,y,.22,.09,'#99acac');
        e.rect(0,e.length,19.85,20.2,0,'#c8bdb0');
      } else {
        for(let f=0;f<3;f++){
          const base=8.18+4*f;
          e.rect(0,e.length,base,base+.92,0,'#d4c9be');e.rect(0,e.length,base+2.95,base+4.02,0,'#d4c9be');
          for(let k=0;k<n;k++){
            const a=k*w,b=(k+1)*w;
            e.rect(a,a+w*.35,base+.92,base+2.95,0,'#d4c9be');
            windowRun(c,e,a+w*.35,b,base+.92,base+2.95,'#688a91',1.2,.16,false);
          }
        }
      }
      if(stoneWing){
        // Punched windows in the projecting rose-stone panel flank the curved curtain wall.
        const count=Math.max(1,Math.round(e.length/4.55)),width=e.length/count;
        ledge(c,e,0,e.length,4.25,4.73,.56,'#ae8d7e');
        ledge(c,e,0,e.length,10.22,2.10,.56,'#b49687');
        for(let k=0;k<count;k++){
          const l=k*width,r=(k+1)*width,center=(l+r)/2,half=Math.min(.46,width*.18);
          ledge(c,e,l,center-half,8.98,1.24,.56,'#af9081');
          ledge(c,e,center+half,r,8.98,1.24,.56,'#af9081');
          e.rect(center-half,center+half,8.98,10.22,.09,'#455d61','glass');
        }
      }
    });
    cap(c,p,c.height,'#b0b2a8');
    // The department entrance has a blue steel grid supporting a shallow glazed canopy.
    const {e,u}=entranceWall(c,114.1,-117), half=3.65, projection=2.35;
    const canopyHeight=d=>3.44+.13*d/projection;
    for(let j=0;j<5;j++){
      const l=u-half+2*half*j/5, r=l+2*half/5;
      c.face([e.point(l,canopyHeight(0),0),e.point(r,canopyHeight(0),0),
        e.point(r,canopyHeight(projection),projection),e.point(l,canopyHeight(projection),projection)],'#72aeb1','glass');
    }
    for(let j=0;j<=5;j++){
      const pos=u+half*(2*j/5-1);
      beam(c,e.point(pos,canopyHeight(0)-.08,0),e.point(pos,canopyHeight(projection)-.08,projection),.074,'#344e79');
    }
    for(const d of [0,projection*.5,projection]){
      beam(c,e.point(u-half,canopyHeight(d)-.17,d),e.point(u+half,canopyHeight(d)-.17,d),.065,'#3e5986');
    }
    doorLeaves(c,114.1,-117,4.75,.13,2.86);
  });
  profiles['E16-1'].anchor=[113.52,-116.18];
  profiles.E18=custom(4,17.0,266,c=>{
    const rear=worldPlan(c,[[596.6,202],[684.6,151.4],[691,161.4],[664.2,178.4],[665.7,180.8],[636.7,199.3],[638.6,202.2],[608.6,221.3]]);
    const wing=worldPlan(c,[[615.9,171],[655.7,145.8],[665.1,160.2],[624.2,186.2]]);
    shell(c,rear,0,15.0,'#b5bfc4','#9da7a9','#42849d',4,2.2,.09,.22);
    edges(c,wing,(e,i)=>{
      const w=e.length, l=w*.12, r=w*.87;
      if(i===1||i===2) {
        e.rect(0,w,0,17,0,'#bec2bf');
        if(i===2)for(let f=1;f<=3;f++)
          e.rect(w*.13,w*.87,f*4+.36,f*4+1.60,.07,'#637983');
        return;
      }
      e.rect(0,w,0,4.3,0,'#949da0');e.rect(0,w,4.3,5.1,0,'#dadbd3');
      e.rect(0,w,15.1,17,0,'#e2e2db');
      e.rect(0,l,5.1,15.1,0,'#deded7');e.rect(r,w,5.1,15.1,0,'#deded7');
      e.rect(l,r,5.1,15.1,-.14,'#788087');
      const cols=Math.max(3,Math.round((r-l)/1.4));
      for(let j=0;j<=cols;j++){
        const s=l+(r-l)*j/cols;
        e.rect(s-.025,s+.025,5.1,15.1,-.09,'#9fa6a6');
      }
      for(let j=0;j<17;j++){
        const y=5.1+j*.59;e.rect(l,r,y,y+.055,-.08,'#aab0ad');
      }
      if(i===3) {
        windowRun(c,e,w*.17,w*.85,.45,3.75,'#547a80',1.5,-.07);
        ledge(c,e,w*.07,w*.93,3.85,.29,1.9,'#d1d4ce');
      }
    });
    cap(c,wing,17,'#b9c1be');
  });
  profiles.E19=custom(9,39,147,c=>{
    const tower=worldPlan(c,[[496,223],[507,239],[563,204],[552,188]]);
    const fab=worldPlan(c,[[470,185],[517,155],[540.9,193.2],[494,224]]);
    const fabGreen=worldPlan(c,[[470,185],[517,155],[532.2,179.1],[485.3,209.1]]);
    const plant=worldPlan(c,[[517,155],[540.2,141.6],[561.5,175.8],[539,190.7]]);
    shell(c,fab,0,11.5,'#b6bebd','#bcbdb4');
    cap(c,fabGreen,11.53,'#628c79');
    edges(c,fab,e=>{
      for(let x=2;x<e.length;x+=3.2)e.rect(x,x+.05,0,11.5,.025,'#929c9d');
      for(let y=1.8;y<11.5;y+=1.8)e.rect(0,e.length,y,y+.055,.03,'#9ca4a3');
    });
    shell(c,plant,0,17.1,'#8e979c','#a7aeaa');
    edges(c,plant,(e,i)=>{
      e.rect(0,e.length*.71,0,17.1,.05,i===2?'#59656f':'#839097');
      if(i===2)for(const h of [4.2,8.4,12.6]){
        e.rect(e.length*.21,e.length*.53,h,h+1.37,.11,'#49575f');
        ledge(c,e,e.length*.18,e.length*.57,h,.22,1.0,'#adb4b0');
      }
    });
    edges(c,tower,(e,i)=>{
      const w=e.length;
      if(i===1) {
        const split=w*.215;
        windowRun(c,e,0,split,0,39,'#306579',2.15,.08,false);
        windowRun(c,e,split,w,0,39,'#4b8191',2.3,.11,false);
        for(let f=0;f<9;f++) {
          const y=f*4.33;
          ledge(c,e,split,w,y+3.08,1.24,.075,'#dce0d8');
          e.rect(0,split,y,y+.10,.02,'#527884');
        }
        e.rect(0,split,38.7,39,.1,'#bfc9c7');
        const normal=e.point(0,0,1),origin=e.point(0,0);
        for(const [t,text,width,h,ink] of [[.112,'KAIST',5.35,1.35,'#f3f2e9'],[.45,'나노종합기술원',11.4,.87,'#414b50']]){
          const at=e.point(w*t,38.32,.14);
          c.sign(text,...at,width,h,{paper:null,ink},[normal[0]-origin[0],normal[2]-origin[2]]);
        }
      } else if(i===0) {
        windowRun(c,e,0,w,0,39,'#547d88',1.8,.16,false);
        for(let f=0;f<9;f++) e.rect(0,w*.73,f*4.33+3.2,f*4.33+4.32,.08,'#d7dcd5');
      } else {
        e.rect(0,w,0,39,0,'#bbc5c5');
        for(let f=0;f<9;f++)e.rect(0,w,f*4.33,f*4.33+.05,.045,'#9ea9a9');
      }
    });
    doorLeaves(c,536.4,222,3.66,.19,3.01,false,tower);
    cap(c,tower,39,'#75858b');
    // Cream projecting bay in front of the uninterrupted blue corner glazing.
    const bay=worldPlan(c,[[493.2,226.5],[496.9,232.5],[501.5,229.6],[497.8,223.6]]);
    shell(c,bay,0,24.6,'#d3d5c9','#b1bbb3');
    edges(c,bay,(e,i)=>{if(i===0)for(let f=0;f<6;f++)
      e.rect(e.length*.14,e.length*.84,f*4.06+.87,f*4.06+2.96,.05,'#536e79');});
    const core=worldPlan(c,[[493.2,222.5],[496.3,227.5],[500.7,224.7],[497.6,219.6]]);
    shell(c,core,0,39.85,'#d9ded8','#b8c5be');
    edges(c,core,(e,i)=>{if(i===1)e.rect(.38,e.length-.38,1,38.9,.06,'#567b88');});
  });
  profiles.E19.anchor=[536.93,222.85];
  profiles.E20=custom(2,7.9,180,c=>{
    const low=worldPlan(c,[[529.5,-287.8],[539.4,-287.8],[539.4,-275.4],[529.5,-275.4]]);
    const main=worldPlan(c,[[536,-291.5],[544.8,-293.2],[553.5,-290.5],[553.5,-280.8],[536,-280.9]]);
    // The west and east ends of the mapped house differ by ~7 m in the game DEM.
    // Each wing meets the slope independently, keeping the low roof and its doors visible.
    const pad=Math.max(0,c.groundOffset(542,-283.5));
    const lowPad=Math.max(0,c.groundOffset(530,-278));
    function footing(plan,level){
      edges(c,plan,e=>{
        const steps=Math.max(1,Math.ceil(e.length/2.2));
        for(let i=0;i<steps;i++) {
          const a=e.point(i*e.length/steps,0),b=e.point((i+1)*e.length/steps,0),grade=v=>c.groundAt(v[0],v[2])-.18;
          if(grade(a)>=level && grade(b)>=level)continue;
          c.face([[a[0],Math.min(grade(a),level),a[2]],[b[0],Math.min(grade(b),level),b[2]],
            [b[0],level,b[2]],[a[0],level,a[2]]],'#a89e8b','stone');
        }
      });
    }
    footing(low,lowPad);footing(main,pad);
    glazingRows(c,main,pad,pad+7.48,{rows:2,bay:4.6,opening:.74,sill:.10,head:.83,wall:'#bf9572',glass:'#919c90',finish:'brick',depth:.18,pane:1.08,transom:.84,frame:'#dfdfca'});
    shell(c,scale(main,1.065),pad+7.48,pad+7.81,'#b6a58d','#79796e');
    glazingRows(c,low,lowPad,lowPad+3.36,{rows:1,bay:4.7,opening:.78,sill:.08,head:.89,wall:'#ac7858',glass:'#91a099',finish:'brick',depth:.14,pane:1.05,transom:.85,frame:'#e4e1cf'});
    hipped(c,c.localPoint(528.9,-281.5),c.localPoint(540.1,-281.5),13.5,lowPad+3.36,1.15,'#646b6d',false,true);
    hipped(c,c.localPoint(535.45,-286.45),c.localPoint(554.1,-286.45),13.4,pad+7.81,.67,'#707674',false,true);
    edges(c,main,e=>{if(e.length>9)for(const u of [e.length*.08,e.length*.93]){
      const [x,,z]=e.point(u,0,.14);c.box(x,pad,z,.31,7.48,.31,'#e2d9bd');
    }});
  });
  profiles.E21=custom(3,14.6,235,c=>{
    const p=c.polygon;
    shell(c,scale(p,.94),0,4.1,'#bfc6bc','#bcc1b5','#568a96',1,2.05,.085,.06);
    shell(c,p,4.1,4.62,'#d9dbcd','#afb9af');
    const recess=entranceWall(c,772.5,53,p).e, facade=entranceWall(c,765.6,82.3,p).e;
    const same=(a,b)=>Math.hypot(a.a[0]-b.a[0],a.a[1]-b.a[1])<.05;
    edges(c,p,e=>{
      for(const [lo,hi] of [[4.62,9.06],[9.06,c.height-.85]]){
        if(same(e,recess) && lo===4.62) {
          // The field-side balcony on the north wing opens between four
          // posts. Set the corridor glass back behind the slab and guard.
          windowRun(c,e,0,e.length,lo,hi,'#435b60',1.35,1.55,false);
          ledge(c,e,0,e.length,lo,.30,.18,'#cfd3c9');
          for(let j=0;j<=4;j++) {
            const u=(.02+.96*j/4)*e.length, q=e.point(u,lo,.005);
            c.cylinder(q[0],lo,q[2],.22,hi-lo,'#b9c3b8',8);
          }
          for(const y of [lo+.68,lo+.95]) beam(c,e.point(0,y,.03),e.point(e.length,y,.03),.026,'#7b8b86');
        } else {
          const blue=same(e,facade)||same(e,recess);
          e.rect(0,e.length,lo,lo+.88,-.10,blue?'#59929d':'#7e9898','glass');
          windowRun(c,e,0,e.length,lo+.88,hi-.16,blue?'#467d8c':'#597f87',blue?1.08:2.05,.12,false,'#557278');
          e.rect(0,e.length,hi-.16,hi,.015,'#91aaa6','paint');
        }
      }
    });
    shell(c,p,c.height-.85,c.height,'#d7dace','#b7baaf');
    const ends=[[[757.9,88.1],[767.1,99.9]],[[761.3,40.4],[770.4,32.7]]];
    for(const [a,b] of ends.map(pair=>worldPlan(c,pair)))side(c,a,b,4.1,c.height,'#cccec1','panel');
    const [x,z]=c.localPoint(779.6,63.6);
    c.cylinder(x,0,z,2.65,c.height-.45,'#d6d6c7',24);
    for(const [ax,az,bx,bz] of [[763,40,781,64],[758,88,781,64]]) {
      const a=c.localPoint(ax,az),b=c.localPoint(bx,bz);
      side(c,a,b,c.height-.09,c.height+.72,'#dedfd2');
      for(const u of [.23,.49,.74]){
        const t=tween(a,b,u),inner=tween(t,center(p),.2);
        beam(c,[t[0],c.height+.48,t[1]],[inner[0],c.height+.23,inner[1]],.116,'#cbd3c7');
      }
    }
  });
  profiles.E22=custom(6,26.3,237,c=>{
    const left=worldPlan(c,[[493.7,25.2],[513,12.3],[536.7,51.9],[518,64.3]]);
    const right=worldPlan(c,[[533.7,85.2],[579.3,55.3],[596.4,72.5],[546.5,104.4]]);
    const spine=worldPlan(c,[[527.8,7.5],[563.5,-11.4],[596.4,72.5],[575.7,85.5]]);
    const atrium=worldPlan(c,[[517.1,49.7],[553.5,26.6],[577.8,64.6],[540.4,89.9]]);
    shell(c,atrium,0,23.7,'#788a8a','#a1afaa','#48696c',6,2.2,.045,.07);
    edges(c,atrium,(e,i)=>{
      if(i!==3)return;
      // The forward glass stair with a silver roofline steps out between the two research wings.
      const mid=e.length*.50;
      const plan=[[mid-4.55,2.95],[mid+4.55,2.95],[mid+4.55,-.12],[mid-4.55,-.12]]
        .map(([u,out])=>{const [x,,z]=e.point(u,0,out);return [x,z];});
      shell(c,plan,4.43,23.5,'#687c7c','#aebcb4','#4f6d71',6,1.55,.06,.09);
      shell(c,scale(plan,1.025),23.5,23.83,'#bac7bf','#899c94');
      ledge(c,e,mid-10,mid+10,4.12,.34,3.28,'#afbcb6');
    });
    shell(c,spine,0,26.3,'#b6beb8','#b5bab1','#728789',6,4.0,.13,.30);
    for(const [wing,top] of [[left,26.3],[right,22.2]]) {
      const under=scale(wing,.85),levels=wing===left?5:4;
      shell(c,under,0,4.3,'#c1c6bb','#b2b9ae','#718786',1,2.7,.07,.08);
      cap(c,wing,4.3,'#c1c8c1');
      edges(c,wing,(e,i)=>{
        const w=e.length,n=Math.max(1,Math.round(w/2.25));
        if(i===3 || (wing===left && i===0)) {
          e.rect(0,w,4.3,5.0,0,'#d2d7d0');e.rect(0,w,top-.45,top,0,'#d6d9d1');
          for(let k=0;k<n;k++){
            const a=w*k/n,b=w*(k+1)/n,glassStart=a+.42*(b-a);
            e.rect(a,glassStart,5,top-.45,0,'#d1d6cf');
            windowRun(c,e,glassStart,b,5,top-.45,'#576e76',5,.29,false);
            for(let j=1;j<levels;j++)e.rect(glassStart,b,5+j*(top-5)/levels,5+j*(top-5)/levels+.42,-.2,'#798c91');
          }
        } else if(wing===right && i===2) {
          // The parking-side return is a close-pitch sunscreen. The screen
          // projects clear of the glazing and turns the corner of the wing.
          e.rect(0,w,4.3,5.0,0,'#ccd4cb');e.rect(0,w,top-.47,top,0,'#d0d7cf');
          windowRun(c,e,0,w,5,top-.47,'#52686e',1.86,.34,false);
          for(let j=1;j<levels;j++){
            const y=5+j*(top-5)/levels;
            e.rect(0,w,y,y+.37,-.24,'#75888d','metal');
          }
          const count=Math.round(w/.82);
          for(let j=0;j<=count;j++){
            const x=j*(w-.10)/count;
            ledge(c,e,x,x+.10,5,top-5.47,.32,'#c8d0c7');
          }
        } else {
          e.rect(0,w,4.3,top,0,'#a8b4b1');
          for(let j=1;j<levels;j++)e.rect(0,w,4.3+j*(top-4.3)/levels,4.38+j*(top-4.3)/levels,.02,'#929f9f');
        }
        if(w>14)for(let k=0;k<Math.round(w/6.6);k++){
          const [x,,z]=e.point((k+.5)*w/Math.round(w/6.6),0,-.65);
          c.box(x,0,z,.59,4.3,.59,'#c3c9bf');
        }
      });
      cap(c,wing,top,'#adb7ae');
      shell(c,scale(wing,.63),top,top+2.9,'#c0c7be','#adb7ac');
    }
  });
  profiles['폐기물 처리장 및 냉각가스 보관소']=custom(1,3.6,327,c=>{
    edges(c,c.polygon,e=>{
      e.rect(0,e.length,0,2.96,0,'#d3d4d0','panel');
      ledge(c,e,0,e.length,2.96,.64,.11,'#51585c');
      if(e.length>8) e.rect(0,Math.min(1.2,e.length*.1),.02,2.98,.045,'#596166','metal');
    });cap(c,c.polygon,c.height,'#778081');
    for(const at of [[595.8,211.7],[593.4,219.5]]){
      const {e,u}=entranceWall(c,...at);
      doorLeaves(c,...at,1.92,.11,2.47,true);
      ledge(c,e,u-1.54,u+1.54,2.58,.38,.65,'#51585c');
    }
  });
  profiles['카이스트약국']=custom(1,4.03,235,c=>{
    const roof=worldPlan(c,[[757.1,103],[750.5,108.3],[754.5,113.2],[761.1,107.9]]);
    const room=[roof[0],tween(roof[1],roof[0],.205),tween(roof[2],roof[3],.205),roof[3]];
    // A thin wood-faced deck continues below the porch and its round columns.
    const deck=[roof[1],roof[2],room[2],room[1]];
    shell(c,deck,-.11,.035,'#837c70','#aea395');
    cap(c,roof,2.62,'#7c6754');
    shell(c,roof,2.62,c.height,'#c4bfb2','#929a91');
    edges(c,roof,(e,i)=>{
      for(let n=1,count=Math.round(e.length/1.6);n<count;n++){
        const u=e.length*n/count;
        e.rect(u-.009,u+.009,2.62,c.height,.014,'#9e9e95');
      }
      ledge(c,e,0,e.length,c.height-.08,.08,.035,'#cbcbc1');
      if(i!==2)return;
      const x=.8,y=3.30,pink='#c86578';
      e.rect(x-.39,x+.39,y-.38,y+.40,.027,'#e9e6d8','paint');
      const symbol=(pts,col)=>c.face(pts.map(([a,b])=>e.point(x+a,y+b,.040)),col,'paint');
      symbol([[-.30,.09],[.30,.09],[.19,-.16],[0,-.24],[-.19,-.16]],pink);
      symbol([[.03,.09],[.11,.09],[.27,.29],[.20,.33]],pink);
      e.rect(x-.16,x+.16,y-.28,y-.24,.046,pink,'paint');
      e.rect(x-.18,x+.17,y+.115,y+.15,.046,pink,'paint');
      e.rect(x-.077,x+.077,y-.06,y-.017,.049,'#ece9dc','paint');
      e.rect(x-.021,x+.021,y-.11,y+.035,.050,'#ece9dc','paint');
    });
    edges(c,room,(e,i)=>{
      e.rect(0,e.length,0,.27,0,'#b4b4a8');
      if(i===2) {
        const n=4;
        for(let j=0;j<n;j++){
          const a=e.length*j/n,b=e.length*(j+1)/n;
          windowRun(c,e,a,b,.28,1.03,'#4b5b5e',.82,.09,false,'#c8cac1');
          windowRun(c,e,a,b,1.03,2.62,'#566f73',3,.09,false,'#c8cac1');
        }
      } else if(i===1){
        const mid=e.length*.65;
        windowRun(c,e,0,mid-.48,.27,2.62,'#566567',1.05,.10,false,'#afbab5');
        windowRun(c,e,mid-.48,mid+.48,.08,2.25,'#435a60',1.2,.05,false,'#c3c8bf');
        windowRun(c,e,mid-.48,mid+.48,2.25,2.62,'#536567',1.2,.06,false,'#c3c8bf');
        windowRun(c,e,mid+.48,e.length,.27,2.62,'#566567',1.05,.10,false,'#afbab5');
        beam(c,e.point(mid+.30,.87,.025),e.point(mid+.30,1.17,.025),.019,'#c5c7be');
      } else e.rect(0,e.length,.27,2.62,0,'#cac8b9','panel');
    });
    for(const n of [1,2]){
      const pos=tween(roof[n],center(roof),.10);
      c.cylinder(pos[0],0,pos[1],.12,2.62,'#d4d8cb',12);
    }
    doorLeaves(c,758.9,105.2,1.06,.11,2.27,false,room);
  });
  profiles['카이스트약국'].anchor=[759.1,104.3];
  profiles['캘리포니아 베이커리&카페']=profile('glass','#d7d5c8','#adb3aa','#647c79',2.5,280,1,c=>{
    c.box(0,c.height-.96,-.18,c.width,.74,.44,'#ebe2d0');
    c.box(0,c.height-.24,-.23,c.width,.15,.5,'#aa4b2f');
    c.box(0,c.height-1.04,-.23,c.width,.12,.5,'#aa4b2f');
    const bay=c.width*.43;
    for(const side of [-1,1]){
      const x=side*c.width*.252;
      panel(c,x,-.17,bay,.22,c.height-1.42,'#414c50','#969d96',3,1);
      c.box(x,.09,-.32,bay,.15,.52,'#817969');
    }
    c.box(0,0,-.31,c.width*.076,c.height-1.04,.5,'#dddccc');
    doorLeaves(c,239.6,-12.1,1.78,.19,2.4);
    c.sign('California  bakery & cafe',0,c.height-.59,-.44,c.width*.75,.55,{ink:'#62534a',paper:null});
  });
  profiles['캘리포니아 베이커리&카페'].anchor=[237.4,-19.9];
  profiles['캘리포니아 베이커리&카페'].height=4.05;
  // The southeast approach footway ends at (176.3,45.7). The museum's ground-floor
  // entrance is under the short return of the upper floor, beside the parking arcade.
  const museumDoor=[176.3,45.7], museumOuter=[.52427,.85155];
  function museumGroundPlan(c,door,normal) {
    const points=c.polygon,ground=scale(points,.76);
    const ring=points.map((point,i)=>{
      const distance=(point[0]-door[0])*normal[0]+(point[1]-door[1])*normal[1];
      if(Math.abs(distance)>.18)return ground[i];
      const q=ground[i], inset=(door[0]-q[0])*normal[0]+(door[1]-q[1])*normal[1]-1.1;
      return [q[0]+inset*normal[0],q[1]+inset*normal[1]];
    });
    // The three party-wall edges are shared with E9. A concentric setback of a
    // concave outline moves its inside corners through the adjacent building.
    // Keep both returns on the mapped boundary and recess the other elevations.
    const shared=worldPlan(c,[[155.8,46.7],[164.8,40.8],[144.1,9.5],[134,16.2]]);
    shared.forEach((corner,i)=>{
      const k=points.findIndex(q=>Math.hypot(q[0]-corner[0],q[1]-corner[1])<.15);
      if(k<0)return;
      if(i===1||i===2){ring[k]=corner;return;}
      const other=shared[i===0?1:2],dx=other[0]-corner[0],dz=other[1]-corner[1];
      const t=((ring[k][0]-corner[0])*dx+(ring[k][1]-corner[1])*dz)/(dx*dx+dz*dz);
      ring[k]=[corner[0]+t*dx,corner[1]+t*dz];
    });
    return ring;
  }
  function museumEntrance(c) {
    const door=c.localPoint(...museumDoor),out=c.localPoint(museumDoor[0]+museumOuter[0],museumDoor[1]+museumOuter[1]);
    const normal=[out[0]-door[0],out[1]-door[1]];
    const ground=museumGroundPlan(c,door,normal);
    const {e:entry,u:mid}=entranceWall(c,...museumDoor,ground);
    const threshold=entry.point(mid,0),floorProbes=[[-4.6,.2],[4.6,.2],[-4.6,8.4],[4.6,8.4],[0,4.2]];
    // The coarse terrain rises slightly below the gallery. Keep it below the
    // finished floor and bridge the small difference to the surveyed approach.
    const floor=Math.max(...floorProbes.map(([u,d])=>{
      const [x,,z]=entry.point(mid+u,0,-d);return c.groundAt(x,z);
    }))+.06;
    const width=2.42,doorHeight=2.35,ceiling=3.05;
    c.portal?.({id:'museum',code:'E9-1',center:[threshold[0],floor,threshold[2]],outside:normal,width,height:doorHeight,
      room:[-4.6,4.6,19.4],floorRings:[entranceFloorRing(ground,threshold,normal,4.6)],ceiling,approach:1.65,rampLength:3.7,frontWall:false,
      colors:{floor:'#b6b1a5',wall:'#ebe8df',ceiling:'#585b59',trim:'#716f69'},
      obstacles:[[-3.15,-1.5,4.1,5.25],[1.88,3.88,5.75,6.38],
        [-4.6,-1.40,8.22,8.49],[1.40,4.6,8.22,8.49],[-3.49,-1.71,12.33,13.97],
        [2.07,3.83,15.04,15.60]]});
    edges(c,ground,e=>{
      const isEntry=Math.hypot(e.a[0]-entry.a[0],e.a[1]-entry.a[1])<.05;
      const glassRun=(a,b)=>{
        if(b-a<.12)return;
        windowRun(c,e,a,b,.03,3.51,'#516966',2.5,.1,.72,'#8e9690');
      };
      if(!isEntry){glassRun(0,e.length);e.rect(0,e.length,3.51,3.8,0,'#a7aaa2');return;}
      glassRun(0,mid-4.6);glassRun(mid+4.6,e.length);
      e.rect(0,e.length,3.51,3.8,0,'#989d97');
      e.rect(mid-4.6,mid+4.6,-.15,floor-.02,0,'#b9b8ac','stone');
      const top=floor+doorHeight;
      const metal='#97a29c';
      for(const u of [-4.6,-2.92,-width/2,width/2,2.92,4.6])
        e.rect(mid+u-.032,mid+u+.032,floor,3.51,.013,metal,'paint');
      e.rect(mid-4.6,mid+4.6,top,top+.068,.015,metal,'paint');
      for(const [a,b] of [[-4.6,-width/2],[width/2,4.6]])
        e.rect(mid+a,mid+b,floor,floor+.082,.012,metal,'paint');
      if(!c.portal)windowRun(c,e,mid-4.6,mid+4.6,floor,3.51,'#4f6665',1.64,.03,false);
      const n=e.point(mid,top+.27,.09),n1=e.point(mid,top+.27,1.09);
      c.sign('KAIST ART MUSEUM',...n,3.18,.19,{ink:'#eeeae1',paper:null},[n1[0]-n[0],n1[2]-n[2]]);
      // The apron tapers into the path. Its top mirrors the runtime's walking ramp.
      const apronWidth=width+.5, near=[],far=[];
      for(const s of [-apronWidth/2,apronWidth/2]){
        const a=e.point(mid+s,floor,0),b=e.point(mid+s,0,3.7);
        b[1]=c.walkAt(b[0],b[2])+.025;
        near.push(a);far.push(b);
        c.face([a,b,[b[0],b[1]-.10,b[2]],[a[0],c.groundAt(a[0],a[2])-.14,a[2]]],'#a6a397','stone');
      }
      c.face([near[0],near[1],far[1],far[0]],'#c6c2b7','stone');
    });
    cap(c,ground,3.8,'#bdbaae');
  }
  profiles['KAIST 미술관']=custom(3,13.6,56,c=>{
    const p=c.polygon;
    museumEntrance(c);
    const east=entranceWall(c,171.15,13.95,p).e;
    const left=c.localPoint(188.1,38.5);
    edges(c,p,e=>{
      const tile=(a,b,lo,hi)=>{
        e.rect(a,b,lo,hi,0,'#dfc9a6','paint');
        for(let u=Math.ceil((a+.01)/.78)*.78;u<b-.014;u+=.78)
          e.rect(u,u+.013,lo,hi,.010,'#d0bda0','paint');
        for(let y=Math.ceil((lo+.01)/.78)*.78;y<hi-.014;y+=.78)
          e.rect(a,b,y,y+.013,.011,'#cfbd9e','paint');
      };
      if(Math.hypot(e.a[0]-east.a[0],e.a[1]-east.a[1])>.05) {
        tile(0,e.length,3.8,c.height);return;
      }
      // In the opening photograph the display window is to the left
      // of two narrow high lights. Cut all three out of the same wall.
      const w=e.length;
      const sameEnd=Math.hypot(e.a[0]-left[0],e.a[1]-left[1])<1.1;
      const section=(a,b)=>sameEnd?[a*w,b*w]:[(1-b)*w,(1-a)*w];
      const openings=[[.285,.490,4.78,12.26],[.684,.696,9.20,10.76],[.852,.864,9.20,10.76]]
        .map(([a,b,lo,hi])=>[...section(a,b),lo,hi]).sort((a,b)=>a[0]-b[0]);
      let prev=0;
      for(const [a,b,lo,hi] of openings) {
        tile(prev,a,3.8,c.height);
        tile(a,b,3.8,lo);tile(a,b,hi,c.height);
        if(b-a>2) {
          windowRun(c,e,a,b,lo,hi,'#45615c',1.53,.20,.66,'#6a8079');
          const upper=lo+(hi-lo)*.67;
          const n=Math.max(1,Math.round((b-a)/1.53));
          for(let k=0;k<n;k++){
            const l=a+(b-a)*k/n,r=a+(b-a)*(k+1)/n;
            e.rect(l+.055,r-.055,upper,hi-.07,-.178,'#679b91','glass');
          }
        } else windowRun(c,e,a,b,lo,hi,'#414941',1.1,.27,false);
        prev=b;
      }
      tile(prev,w,3.8,c.height);
      for(let k=0;k<10;k++){
        const q=e.point((k+.30)*w/10,0,-.48);
        c.cylinder(q[0],0,q[2],.36,3.8,'#bcb9a9',10);
      }
      const text=e.point(section(.096,.096)[0],12.85,.048), outside=e.point(section(.096,.096)[0],12.85,1.048);
      c.sign('KAIST 미술관',...text,5.6,.55,{paper:null,ink:'#f0ece2'},[outside[0]-text[0],outside[2]-text[2]]);
    });
    cap(c,p,c.height,'#b8b2a6');cap(c,p,3.8,'#bab4a4');
  });
  (window.KAIST_REALISM ||= {}).east = profiles;
})();
