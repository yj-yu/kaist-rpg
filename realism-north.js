// KAIST 북측 캠퍼스. 사진 번호와 관찰 방향은 docs/realism-north.md 참조.
(() => {
  const north = (window.KAIST_REALISM ||= {}).north = {};
  const stone = '#c9c6b8', silver = '#bbc0bc', charcoal = '#454c4c';
  const copper = '#734b44', blue = '#47626c';
  const limits = (c, axis) => {
    const values = c.polygon.map(p => p[axis]);
    return [Math.min(...values), Math.max(...values)];
  };
  function pane(c, x, y, z, width, height, cols, rows, glass = blue, frame = silver) {
    // The frame has a visible return; its narrow gasket nests behind the aluminium face.
    const rim=Math.min(.062,width*.075,height*.075), plane=z-.105;
    const rect=(l,r,b,t,d,tint,finish)=>c.face([[l,b,d],[r,b,d],[r,t,d],[l,t,d]],tint,finish);
    const left=x-width/2, right=x+width/2, top=y+height;
    // Four extrusion sections keep the pane recessed even in an oblique view.
    for (const xx of [left+rim/2,right-rim/2]) c.box(xx,y,z,rim,height,.21,frame,'paint');
    for (const yy of [y,top-rim]) c.box(x,yy,z,width-2*rim,rim,.21,frame,'paint');
    rect(left+rim,right-rim,y+rim,top-rim,plane+.045,'#303a3c','paint');
    // Give each insulated unit its own glass edge. On the large curtain walls
    // the recess highlight now starts at every mullion rather than only at the jamb.
    for (let row=0;row<rows;row++) for (let col=0;col<cols;col++) {
      const l=col ? left+width*col/cols : left+rim+.018;
      const r=col+1<cols ? left+width*(col+1)/cols : right-rim-.018;
      const b=row ? y+height*row/rows : y+rim+.018;
      const t=row+1<rows ? y+height*(row+1)/rows : top-rim-.018;
      rect(l,r,b,t,plane+.032,glass,'glass');
    }
    for (let i=1;i<cols;i++) {
      const center=left+width*i/cols;
      rect(center-.050,center+.050,y+rim,top-rim,plane+.023,'#3e494a','paint');
      c.box(center,y+rim,plane+.006,.060,height-2*rim,.042,frame,'paint');
    }
    for (let i=1;i<rows;i++) {
      const h=y+height*i/rows;
      rect(left+rim,right-rim,h-.05,h+.05,plane-.019,'#3e494a','paint');
      c.box(x,h-.030,plane-.033,width-2*rim,.060,.044,frame,'paint');
    }
  }
  // Fit the operable leaves inside the lobby glazing, with separate side lights and a fanlight.
  function entryGlazing(c, x, y, z, width, height, glass, leaves = 2, safetyBand = false) {
    const frame = '#a8b1ac', depth = .13, plane = z - depth / 2;
    const doorHeight = Math.min(2.14, height - .12);
    const leafWidth = Math.min(.93, (width - .14) / leaves);
    const halfSpan = leafWidth * leaves / 2;
    c.box(x,y,z,width,height,depth,'#424b4b','paint');
    const lite=(a,b,bottom,top)=>{
      const d=plane-.010;
      if(b-a>.06 && top-bottom>.07) c.face([[x+a,bottom+y,d],[x+b,bottom+y,d],
        [x+b,top+y,d],[x+a,top+y,d]],glass,'glass');
    };
    const jamb = (offset, bottom, h, w = .062) =>
      c.box(x + offset, y + bottom, plane - .035, w, h, .07, frame, 'paint');
    const rail = (bottom, h = .062) =>
      c.box(x, y + bottom, plane - .035, width, h, .07, frame, 'paint');

    jamb(-width / 2, 0, height);
    jamb(width / 2, 0, height);
    rail(0, .045);
    rail(doorHeight);
    rail(height - .065);
    for (let i = 0; i <= leaves; i++) {
      const outside = i === 0 || i === leaves;
      jamb(-halfSpan + i * leafWidth, 0, doorHeight, outside ? .08 : .055);
    }
    for (const side of [-1, 1]) {
      const sideWidth = width / 2 - halfSpan, bays = Math.ceil(sideWidth / 1.45);
      for (let j = 1; j < bays; j++) jamb(side * (halfSpan + sideWidth * j / bays), 0, height);
      for (let j=0;j<bays;j++) {
        const a=side*(halfSpan+sideWidth*j/bays),b=side*(halfSpan+sideWidth*(j+1)/bays);
        lite(Math.min(a,b)+.026,Math.max(a,b)-.026,.042,doorHeight);
        lite(Math.min(a,b)+.026,Math.max(a,b)-.026,doorHeight+.056,height-.062);
      }
      if (height - doorHeight > .32) jamb(side * halfSpan, doorHeight, height - doorHeight);
    }
    for (let i = 0; i < leaves; i++) {
      const jambX=-halfSpan+i*leafWidth;
      lite(jambX+.031,jambX+leafWidth-.031,.065,doorHeight-.031);
      lite(jambX,jambX+leafWidth,doorHeight+.055,height-.062);
      const handle = x - halfSpan + (i + (i % 2 ? .18 : .82)) * leafWidth;
      c.box(handle, y + .82, plane - .094, .035, .41, .08, '#3d4e51', 'paint');
    }
    if (safetyBand) c.box(x, y + 1.02, plane - .087, width - .14, .044, .025, '#597687', 'paint');
  }
  function canopy(c, x, w, projection, color = stone, y = 3.4) {
    c.box(x, y, -projection / 2, w, .38, projection + .14, color);
    for (const side of [-1, 1]) {
      c.box(x + side * (w / 2 - .38), 0, -projection + .45, .4, y, .48, color);
    }
  }
  function eaves(c, color, overhang = .65) {
    // Each strip follows its own footprint edge, including the re-entrant courtyard.
    const p = c.polygon;
    let twiceArea = 0;
    for (let i = 0; i < p.length; i++) {
      const [x,z] = p[i], [xx,zz] = p[(i+1)%p.length];
      twiceArea += x * zz - xx * z;
    }
    const outward = Math.sign(twiceArea);
    const sides=p.map(([x,z],i)=>{
      const [xx,zz]=p[(i+1)%p.length],len=Math.hypot(xx-x,zz-z);
      return [outward*(zz-z)/len,outward*(x-xx)/len];
    });
    // The soffit, fascia and cap share their mitered corner, including at inward notches.
    const outer=p.map(([x,z],i)=>{
      const a=sides[(i+sides.length-1)%sides.length],b=sides[i];
      const m=overhang/Math.max(.45,1+a[0]*b[0]+a[1]*b[1]);
      return [x+(a[0]+b[0])*m,z+(a[1]+b[1])*m];
    });
    const point=(v,y)=>[v[0],y,v[1]],h=c.height;
    for(let i=0;i<p.length;i++){
      const j=(i+1)%p.length,a=p[i],b=p[j],u=outer[i],v=outer[j];
      c.face([point(a,h),point(b,h),point(v,h+.11),point(u,h+.11)],color);
      c.face([point(u,h+.11),point(v,h+.11),point(v,h-.23),point(u,h-.23)],color);
      c.face([point(a,h-.23),point(b,h-.23),point(v,h-.23),point(u,h-.23)],'#ad9a84');
    }
  }
  function portico(c, w, shade, capColor, label, safetyBand=false) {
    w = Math.min(w, c.width * .88);
    entryGlazing(c,0,.06,-.65,w*.82,3.05,shade,4,safetyBand);
    canopy(c, 0, w, 2.25, capColor);
    if (label) c.sign(label, 0, 3.64, -2.36, w * .84, .57);
  }
  function floorBeam(c, x, y, z, w, color) { c.box(x, y, z, w, .22, .37, color); }

  // Displaced pairs of two-storey brise-soleil frames leave the office glazing visible behind them.
  function itBuilding(c) {
    const [xmin,xmax] = limits(c,0), [front,back] = limits(c,1);
    const w = xmax-xmin, mid=(xmin+xmax)/2, d=back-front, h=c.height, level=h/10;
    // The west end of the surveyed footprint steps back behind the lawn.
    const notch = w*.175, west=xmin+notch, westSetback=d*.23;
    function glazedBlock(x,z,width,depth,height,color) {
      c.box(x,0,z,width,height,depth,color,'glass');
      for (let i=1;i<Math.round(height/level);i++) {
        c.box(x,i*level-.32,z,width+.13,.48,depth+.13,'#a5aaa6');
      }
      const nx=Math.max(2,Math.round(width/3.4)), nz=Math.max(2,Math.round(depth/3.4));
      for (let i=0;i<=nx;i++) {
        for (const side of [-1,1]) c.box(x+width*(i/nx-.5),0,z+side*depth/2,.115,height,.17,silver);
      }
      const elevation=z-depth/2-.10, bay=width/nx, stories=Math.round(height/level);
      for(let f=1;f<stories;f++){
        const base=f*level, head=Math.min(base+level*.87,height-.06);
        for(let j=0;j<nx;j++){
          const l=x-width/2+j*bay+.07,r=l+bay-.14;
          c.face([[l,base,elevation],[r,base,elevation],[r,base+level*.38,elevation],[l,base+level*.38,elevation]],'#a3aba9','panel');
          c.face([[l,base+level*.38,elevation],[r,base+level*.38,elevation],[r,head,elevation],[l,head,elevation]],color,'glass');
        }
      }
      for (let i=0;i<=nz;i++) {
        for (const side of [-1,1]) c.box(x+side*width/2,0,z+depth*(i/nz-.5),.17,height,.115,silver);
      }
      c.box(x,height,z,width+.18,.22,depth+.18,'#b8b8b1');
    }
    glazedBlock((xmin+west)/2, (back+front+westSetback)/2, notch, d-westSetback, h*.97, '#68808a');
    const gapLeft = mid-w*.08, gapRight = mid+w*.045;
    glazedBlock((west+gapLeft)/2,(front+back)/2,gapLeft-west,d,h,'#677f89');
    glazedBlock((gapRight+xmax)/2,(front+back)/2,xmax-gapRight,d,h,'#677f89');
    glazedBlock((gapLeft+gapRight)/2,(front+2.0+back-1.8)/2,gapRight-gapLeft,d-3.8,h*.86,'#789097');
    // The aerial separates the roof plant of the two towers from the lower glazed link.
    for(const [l,r,z,depth] of [[west,gapLeft,.62,.34],[gapRight,xmax,.54,.43]]){
      const x=(l+r)/2, width=(r-l)*.53, roofZ=front+d*z;
      c.box(x,h+.22,roofZ,width,1.34,d*depth,'#b8b9ae');
      c.box(x,h+1.56,roofZ,width+.22,.16,d*depth+.22,'#adafa6');
      for(let k=-1;k<=1;k++){
        const ventX=x+k*width*.27;
        c.box(ventX,h+1.72,roofZ,width*.19,.22,d*.12,'#898f8c');
        c.box(ventX,h+1.94,roofZ,width*.14,.05,d*.085,'#707d7c');
      }
    }
    for (let i=1;i<=4;i++) {
      const y=level*(2*i-.02), screenH=level*1.94;
      for (const [sideMin,sideMax,shift] of [[xmin,gapLeft,-1],[gapRight,xmax,1]]) {
        const stagger=(i%2?.075:.015)*w, left=sideMin+(shift<0?stagger:0);
        const right=sideMax-(shift>0?stagger:0), width=right-left, x=(left+right)/2;
        const z=front-1.36;
        for (const yy of [y,y+screenH]) c.box(x,yy,z+.58,width,.26,1.86,'#a0a59f');
        for (const end of [left,right]) c.box(end,y,z+.58,.19,screenH,1.86,'#969c96');
        const pitch=Math.ceil(width/1.22);
        for (let k=1;k<pitch;k++) c.box(left+width*k/pitch,y,z,.09,screenH,.7,'#959e9a');
        for (let k=1;k<4;k++) floorBeam(c,x,y+screenH*k/4,z-.13,width,'#a5aba6');
        for(let k=0;k<=pitch;k+=2){
          const xx=left+width*k/pitch;
          c.face([[xx-.07,y+screenH,z-.42],[xx+.07,y+screenH,z-.42],[xx+.07,y+screenH+.57,z+.96],[xx-.07,y+screenH+.57,z+.96]],'#899188');
        }
      }
    }
    const doorX=gapLeft+(gapRight-gapLeft)*.5, roadZ=front-4.4;
    pane(c,doorX,.06,front+1.79,gapRight-gapLeft-1.1,level*.86,4,1,'#698084');
    // A diagonal paved approach climbs the lawn to the central glazed lobby.
    const landW=Math.min(7,gapRight-gapLeft), rampW=2.9, startX=doorX-w*.25;
    const streetHeight=c.groundAt(startX,roadZ-2)+.12;
    c.box(doorX,-.20,(roadZ+front+1.7)/2,landW,.24,front+1.7-roadZ,'#b3b5a7');
    for(const edgeZ of [roadZ,roadZ+rampW]) {
      c.face([[startX,streetHeight-.23,edgeZ],[doorX,-.20,edgeZ],[doorX,.04,edgeZ],[startX,streetHeight,edgeZ]],'#9faba4');
    }
    c.face([[startX,streetHeight,roadZ],[doorX,.04,roadZ],[doorX,.04,roadZ+rampW],[startX,streetHeight,roadZ+rampW]],'#b4b5aa');
    // The exposed end bays are pale metal, with the red number on the upper right.
    const endWidth=Math.min((xmax-gapRight)*.17,6.2), endX=xmax-endWidth/2;
    c.box(endX,h-level*1.92,front-.08,endWidth,level*1.92,.22,'#c6c9c4','panel');
    pane(c,endX,h-level*1.60,front-.25,endWidth*.59,level*.68,2,1,'#66848e','#909d9e');
    c.sign('N1',endX,h-.84,front-.29,2.30,.85,{paper:null,ink:'#af202c'});
  }

  // The finished public floor clears the sampled hillside at the back and both sides.
  function publicFloor(c,x,z,half,depth) {
    let high=c.walkAt(x,z);
    for(const u of [-half,0,half])for(const d of [0,depth/2,depth])
      high=Math.max(high,c.groundAt(x+u,z+d));
    return high+.08;
  }

  // The tread mesh and walking surface share the same elevation along the whole entry.
  function publicStairs(c,x,z,width,floor,landing,pathEnd) {
    c.tread(x,z-landing/2,width,landing+.02,floor-.008,'#a9a69b');
    let drop=floor-c.walkAt(x,z-landing);
    for(let i=0;i<5;i++)drop=Math.max(.15,floor-c.walkAt(x,z-landing-drop*1.85));
    const count=Math.ceil(drop/.17),rise=drop/count,run=1.85*rise;
    for(let i=0;i<count;i++)c.tread(x,z-landing-(i+.5)*run,width,run+.008,
      floor-(i+1)*rise,'#ada99e');
    // Join the foot of the staircase to the mapped pedestrian route across the lawn.
    const toe=z-landing-count*run, length=Math.hypot(pathEnd[0]-x,pathEnd[1]-toe);
    const spans=Math.max(1,Math.ceil(length/1.4));
    const paved=(u,v)=>[u,c.walkAt(u,v)+.055,v];
    // The rising side of the crossfall meets the stair a few treads earlier.
    // Continue the paving underneath those treads so no raw terrain cuts across the apron.
    for(let i=0;i<count;i++)for(const side of [-1,0]){
      const u=x+side*width/2,v=toe+i*run;
      c.face([paved(u,v),paved(u+width/2,v),paved(u+width/2,v+run),paved(u,v+run)],'#aaa69a','stone');
    }
    const point=(t,side)=>paved(x+(pathEnd[0]-x)*t+side*(width/2+(1.5-width/2)*t),
      toe+(pathEnd[1]-toe)*t);
    for(let i=0;i<spans;i++)for(const side of [-1,0]){
      const t=i/spans,next=(i+1)/spans;
      c.face([point(t,side),point(t,side+1),point(next,side+1),point(next,side)],'#aaa69a','stone');
    }
  }

  function entryFrames(c,x,z,floor,half,opening,height,ceiling) {
    const metal='#9ea8a4';
    for(const u of [-half,-opening/2,opening/2,half])
      c.box(x+u,floor,z,.07,ceiling,.11,metal);
    c.box(x,floor+height,z,2*half,.07,.12,metal);
    c.box(x,floor+ceiling-.08,z,2*half,.08,.13,metal);
    for(const side of [-1,1]){
      const w=half-opening/2;
      c.box(x+side*(half-w/2),floor,z,w,.07,.11,metal);
      c.box(x+side*(half-w/2),floor+.94,z,w,.039,.10,metal);
    }
  }

  // The arena has a broad straight west wall and a curved east wall. Split the surveyed
  // sides into glazing bays, then sweep the shoulder and diagonal spandrel around that outline.
  function arena(c) {
    const p=c.polygon, [xmin,xmax]=limits(c,0), [zmin,zmax]=limits(c,1);
    const cx=(xmin+xmax)/2, cz=(zmin+zmax)/2, h=c.height;
    const point=(p,y,scale=1)=>[cx+(p[0]-cx)*scale,y,cz+(p[1]-cz)*scale];
    const shellScale=y=>.94+.06*Math.max(0,y/h-.34)/.66;
    const onWall=(p,y,scale)=>point(p,y,scale<.8?scale:scale*shellScale(y));
    const band=(a,b,y1,y2,y3,y4,scale,color,finish)=>c.face([onWall(a,y1,scale),onWall(b,y2,scale),onWall(b,y3,scale),onWall(a,y4,scale)],color,finish);
    // Enter below the field-side overhang, at the recessed lower concourse wall.
    // KAIST's 1F facility plan identifies the main arena on this level.
    const entryX=cx+(xmax-xmin)*.165,entryZ=cz*.25;
    const half=4.95,depth=31.8,width=2.32,doorHeight=2.26,ceiling=3.00;
    // Retain the established porch elevation as the court extends into the hillside.
    const floor=publicFloor(c,entryX,entryZ,half,9.1);
    c.portal?.({id:'sports',center:[entryX,floor,entryZ],outside:[0,-1],width,height:doorHeight,
      // The cladding overhangs an outdoor concourse. Follow the recessed .75-scale
      // lower wall, whose straight west edge runs through the doorway.
      floorRings:[window.KaistCampusInteriors.insetRing(p.map(q=>{
        const [x,,z]=point(q,0,.75);return [x-entryX,Math.abs(z-entryZ)<.06?0:z-entryZ];
      }))],room:[-half,half,depth],bands:[[-half,half,4.30],[-29,7.3,depth]],ceiling:9.2,
      approach:entryZ+2,frontWall:false,
      colors:{floor:'#adb3ae',wall:'#ced3ce',ceiling:'#929b98',trim:'#8d9691'},
      obstacles:[[-4.87,-3.98,2.3,4.76],[-25.1,2.25,6.17,6.31],
        [-25.26,-6.04,4.3,4.88],[-27.15,-26.43,15.42,16.48],
        [4.84,5.56,15.42,16.48],[-26.3,4.2,26.45,31.8]]});
    publicStairs(c,entryX,entryZ,5.0,floor,1.8,c.localPoint(16.2,-253.7));
    entryFrames(c,entryX,entryZ,floor,half,width,doorHeight,ceiling);
    c.sign('류근철 스포츠컴플렉스',entryX,floor+ceiling+.21,entryZ-.05,4.7,.33,{paper:'#65716e',ink:'#edece5'});
    // The reference roof is a shallow metal vault. The bearings follow the existing plan.
    for (let i=0;i<p.length;i++) {
      const a=p[i], b=p[(i+1)%p.length], len=Math.hypot(a[0]-b[0],a[1]-b[1]);
      if (len < .08) continue;
      const divisions=Math.max(1,Math.ceil(len/1.05));
      c.face([point(a,h),point(b,h),[cx,h+1.05,cz]],'#a3a9a7');
      c.face([onWall(a,h*.34,1),onWall(b,h*.34,1),point(b,h*.34,.75),point(a,h*.34,.75)],'#8e918a');
      if(Math.abs(a[1])<.04 && Math.abs(b[1])<.04){
        const limits=[onWall(a,0,.75)[0],onWall(b,0,.75)[0]].sort((l,r)=>l-r);
        const fill=(l,r,y,top)=>{if(r>l && top>y)c.face([[l,y,entryZ],[r,y,entryZ],
          [r,top,entryZ],[l,top,entryZ]],'#34484a');};
        fill(limits[0],entryX-half,0,h*.35);fill(entryX+half,limits[1],0,h*.35);
        fill(entryX-half,entryX+half,0,floor-.02);
        fill(entryX-half,entryX+half,floor+ceiling,h*.35);
      }else band(a,b,0,0,h*.35,h*.35,.75,'#34484a');
      if((a[0]+b[0])/2>cx+(xmax-xmin)*.24){
        // The south concourse is visible under the bowl; the raised balcony turns the corner.
        band(a,b,h*.145,h*.145,h*.173,h*.173,.80,'#a7a394');
        band(a,b,h*.210,h*.210,h*.216,h*.216,.80,'#aeb6ac');
        for(let j=0;j<divisions;j++){
          const edge=t=>[a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])];
          band(edge(j/divisions),edge((j+.065)/divisions),h*.173,h*.173,h*.212,h*.212,.80,'#9da5a1');
        }
      }
      for (let j=0;j<divisions;j++) {
        const mix=t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
        const u=mix(j/divisions), v=mix((j+1)/divisions), mull=mix((j+.065)/divisions);
        // The plaza skirt is solid. On the field side the metal ribbon crosses the glass diagonally.
        const along=(u[0]+v[0])/2, cross=(u[1]+v[1])/2;
        const solidFlank=along<cx-(xmax-xmin)*.39 || (along<cx-(xmax-xmin)*.09 && cross>cz);
        const lower=solidFlank?h*.875:h*.44;
        band(u,v,h*.34,h*.34,lower,lower,1,solidFlank?'#8b8c81':'#b3ac97','panel');
        band(u,v,lower,lower,h*.88,h*.88,1,'#3c5966');
        band(u,v,h*.88,h*.88,h,h,1,'#a9a595');
        band(u,mull,lower,lower,h*.88,h*.88,1.002,'#cad0c7');
        if(solidFlank){
          band(u,v,0,0,h*.34,h*.34,1,'#8b8c81','panel');
        }else{
          band(u,v,h*.69,h*.69,h*.696,h*.696,1.001,'#a5b5b3');
          const field=(u[1]+v[1])/2<cz, southEnd=(u[0]+v[0])/2>cx+(xmax-xmin)*.27;
          if(field || southEnd){
            const rise=q=>{
              const run=southEnd?(q[1]-cz)/(zmax-zmin):(q[0]-cx)/(xmax-xmin);
              const t=Math.min(1,Math.max(0,(run-(southEnd?-.045:.13))/(southEnd?.36:.28)));
              return h*(.36+.52*t*t*(3-2*t));
            };
            band(u,v,rise(u),rise(v),rise(v)+h*.079,rise(u)+h*.079,1.006,'#b8b19e');
          }
        }
        if (j%10===0 && (j>0 || len>5)) {
          const base=point(u,0,.91);
          const pier=(u[1]<cz && u[0]>cx && j%20===0);
          const foot=Math.min(0,c.groundAt(base[0],base[2])-.10);
          if(pier){
            for(let k=0;k<12;k++){
              const pt=(s,y,r)=>[base[0]+Math.cos(s*Math.PI/6)*r,y,base[2]+Math.sin(s*Math.PI/6)*r];
              c.face([pt(k,foot,.83),pt(k+1,foot,.83),pt(k+1,h*.35,1.72),pt(k,h*.35,1.72)],'#aba99c');
            }
          } else c.cylinder(base[0],foot,base[2],.45,h*.35-foot,'#b2ac9d',8);
        }
      }
    }
  }

  function entranceSteps(c,width,landing) {
    // Attach the landing to the door at y=0 and run down to the local DEM at the foot.
    const localGround=distance=>c.groundAt(0,-distance), footSlope=1.8;
    let drop=Math.max(.15,-localGround(landing));
    for(let i=0;i<3;i++)drop=Math.max(.15,-localGround(landing+drop*footSlope));
    const count=Math.max(1,Math.min(55,Math.ceil(drop/.18))), tread=drop*footSlope/count;
    const landingBottom=Math.min(-.12,localGround(landing)-.12);
    c.box(0,landingBottom,-landing/2,width,-landingBottom+.04,landing+.06,'#bdb8aa');
    for(let i=0;i<count;i++){
      const z=-landing-(i+.5)*tread, top=-drop*i/count;
      const bottom=Math.min(c.groundAt(0,z)-.12,top-.16);
      c.box(0,bottom,z,width,top-bottom,tread+.015,i%2===0?'#afa99e':'#b9b3a7');
    }
  }
  // Per-edge coordinates keep masonry projections attached around setback wings.
  function wallRuns(c, draw) {
    const p=c.polygon;
    const winding=Math.sign(p.reduce((sum,a,i)=>{const b=p[(i+1)%p.length];return sum+a[0]*b[1]-a[1]*b[0];},0));
    for (let i=0;i<p.length;i++){
      const a=p[i],b=p[(i+1)%p.length],length=Math.hypot(b[0]-a[0],b[1]-a[1]);
      if(length<1.55)continue;
      const tx=(b[0]-a[0])/length,tz=(b[1]-a[1])/length,nx=tz*winding,nz=-tx*winding;
      const point=(x,y,offset)=>[a[0]+tx*x+nx*offset,y,a[1]+tz*x+nz*offset];
      function ledge(l,r,y,top,depth,color){
        const lo=.015;
        for(const [x,v] of [[l,r],[r,l]]) {
          const level=x===l?top:y;
          c.face([point(x,level,lo),point(v,level,lo),point(v,level,depth),point(x,level,depth)],color);
        }
        c.face([point(l,y,depth),point(r,y,depth),point(r,top,depth),point(l,top,depth)],color);
        for(const x of [l,r]) c.face([point(x,y,lo),point(x,y,depth),point(x,top,depth),point(x,top,lo)],color);
      }
      draw({length,nx,nz,midX:(a[0]+b[0])/2,ledge});
    }
  }
  function roomLintels(c,bay,width,head,color,blindEnd=false){
    const story=(c.height-Math.min(.35,c.height*.035))/c.floors;
    const end=blindEnd?limits(c,0)[1]:Infinity;
    wallRuns(c,({length,midX,ledge})=>{
      if(Math.abs(midX-end)<.10)return;
      const n=Math.max(1,Math.round(length/bay)), span=length/n;
      for(let i=0;i<n;i++){
        const x=(i+.5)*span, half=Math.min(span*.47,span*width/2+.14);
        for(let f=0;f<c.floors;f++){
          const y=(f+head)*story;
          ledge(x-half,x+half,y,y+.15,.30,color);
        }
      }
    });
  }
  function dormHall(c,label,color,open) {
    const w=Math.min(9.4,c.width*.85), floor=c.height/c.floors;
    for (let f=1;f<c.floors;f++) {
      const y=f*floor;
      if(open){
        // The coloured parapets sit in front of two window groups divided by brick.
        const opening=(w-.91)/2;
        for(const side of [-1,1])pane(c,side*(w-.25)/4,y+.19,-.31,opening,floor*.79,3,1,'#668491','#657475');
        c.box(0,y,-.19,.46,floor,.40,'#8c7366','brick');
      }else{
        // N20/21: four broad upper lights and small opening lights below each one.
        const sill=y+floor*.40, meeting=y+floor*.57, clear=w-.48;
        pane(c,0,sill,-.46,clear,meeting-sill,8,1,'#6d828c','#65747d');
        pane(c,0,meeting,-.45,clear,y+floor*.92-meeting,4,1,'#91a5aa','#627079');
      }
      if (open && f>1) {
        c.box(0,y-.17,-1.20,w,.25,2.4,'#a29f91');
        // N17 and N18 have deep coloured balcony fronts with rounded returns.
        if(label==='성실관' || label==='진리관'){
          const half=w/2,r=.62, outline=[[-half,-.30],[-half,-1.82]];
          for(let i=0;i<=4;i++){
            const a=i*Math.PI/8;
            outline.push([-half+r-r*Math.cos(a),-1.82-r*Math.sin(a)]);
          }
          for(let i=4;i>=0;i--){
            const a=i*Math.PI/8;
            outline.push([half-r+r*Math.cos(a),-1.82-r*Math.sin(a)]);
          }
          outline.push([half,-.30]);
          for(let i=1;i<outline.length;i++){
            const [a,b]=[outline[i-1],outline[i]];
            const at=(q,h)=>[q[0],y+h,q[1]];
            const inset=q=>[q[0]*.976,q[1]+.15];
            c.face([at(a,.08),at(b,.08),at(b,1.19),at(a,1.19)],color,'paint');
            c.face([at(a,1.19),at(b,1.19),at(inset(b),1.19),at(inset(a),1.19)],'#d0c6b2','paint');
            c.face([at(inset(a),1.19),at(inset(b),1.19),at(inset(b),.08),at(inset(a),.08)],color,'paint');
          }
        }else{
          c.box(0,y+.08,-2.28,w,.97,.26,color);
          for (const side of [-1,1]) c.box(side*(w/2-.13),y+.08,-1.20,.26,.97,2.18,color);
        }
      } else if(!open) {
        c.box(0,y-.12,-.69,w,floor*.41,.70,label==='지혜관'?'#9cb5a9':'#b5c1af','panel');
        c.box(0,y+floor*.37,-1.05,w,.105,.06,'#525d61','paint');
      }
    }
    const frame=open?'#967d6b':'#a38169';
    for(const sign of [-1,1])c.box(sign*(w/2+.26),0,-.53,.55,c.height+.39,1.40,frame);
    c.box(0,c.height,-.64,w+1.45,.45,1.62,frame);
    if(label==='성실관'){
      const x=w/2+1.68;
      c.box(x,0,-.28,3.28,c.height+2.6,2.10,'#d0a93f');
      c.box(x-.54,3.7,-1.39,.93,c.height-2.55,.20,'#526b7e');
      c.box(x,c.height+2.60,-.28,3.4,.24,2.23,'#c1a452');
    }
    portico(c,w+1.52,'#516a70',open?'#cbc8b7':color,null,true);
    const fascia=w+1.52;
    c.box(0,3.31,-2.28,fascia+.18,.55,.24,open?'#cecabb':color,'panel');
    for(let i=1;i<=4;i++) c.box(fascia*(i/5-.5),3.32,-2.408,.019,.53,.014,'#a19d90','paint');
    c.sign(label,0,3.59,-2.43,w*.48,.48,{paper:null,ink:open?'#666c65':'#e3dece'});
    entranceSteps(c,w+1.5,2.52);
  }
  function archedHall(c) {
    const w=Math.min(c.width*.84,12), r=w*.36, base=4.1, crown=c.height+.75, spring=crown-r-1.05;
    // Recessed semicircle cut out of the brickwork, with radial fanlight mullions.
    const front=-1.16, glassZ=-.79, light='#67919b', frame='#47585c', archBrick='#9b6255';
    for (const sign of [-1,1]) c.box(sign*(w/2+r)/2,0,front,(w/2-r),crown,.77,archBrick,'brick');
    pane(c,0,base,glassZ,r*2,spring-base,4,7,light,frame);
    for (let i=0;i<16;i++) {
      const onArc=t=>[r*Math.cos(t),spring+r*Math.sin(t)];
      const a=onArc(Math.PI*i/16), b=onArc(Math.PI*(i+1)/16);
      c.face([[0,spring,glassZ],[a[0],a[1],glassZ],[b[0],b[1],glassZ]],light);
      c.face([[a[0],a[1],front-.39],[b[0],b[1],front-.39],[b[0],crown,front-.39],[a[0],crown,front-.39]],archBrick,'brick');
      c.face([[a[0],a[1],front-.39],[b[0],b[1],front-.39],[b[0],b[1],glassZ],[a[0],a[1],glassZ]],'#754c46');
      const ring=(q,rad)=>[rad*Math.cos(q),spring+rad*Math.sin(q),glassZ-.043];
      for(const rr of [r*.49,r*.87]){
        c.face([ring(i*Math.PI/16,rr-.037),ring((i+1)*Math.PI/16,rr-.037),
                ring((i+1)*Math.PI/16,rr+.037),ring(i*Math.PI/16,rr+.037)],frame,'paint');
      }
      if(i%2===0) c.face([[-.055,spring,glassZ-.035],[.055,spring,glassZ-.035],[a[0]+.055,a[1],glassZ-.035],[a[0]-.055,a[1],glassZ-.035]],frame);
    }
    for(const zz of [front-.39,front+.39]){
      c.face([[-w/2,crown,zz],[0,crown+.92,zz],[w/2,crown,zz]],archBrick);
    }
    for(const side of [-1,1]) c.face([[side*w/2,crown,front-.39],[0,crown+.92,front-.39],[0,crown+.92,front+.39],[side*w/2,crown,front+.39]],'#826357');
    entryGlazing(c,0,.06,-.25,w*.83,3.15,'#526d72',4,true);
    c.box(0,3.17,-.85,w,.98,1.6,archBrick);
    c.sign('아름관',0,3.66,-1.73,w*.52,.58,{paper:null,ink:'#dbdbca'});
    entranceSteps(c,w,1.95);
  }
  // Anchor a motif at the actual outer wall even if the facade is split over several OSM edges.
  function atFront(c, fraction, fn) {
    const [left,right]=limits(c,0), x=left+(right-left)*fraction, intersections=[];
    for (let i=0;i<c.polygon.length;i++) {
      const a=c.polygon[i], b=c.polygon[(i+1)%c.polygon.length];
      if ((a[0]<=x && b[0]>x) || (b[0]<=x && a[0]>x)) {
        intersections.push(a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0]));
      }
    }
    if (!intersections.length) return;
    const z=Math.min(...intersections);
    fn({...c,width:right-left,
      groundAt:(xx,zz)=>c.groundAt(x+xx,z+zz),
      walkAt:(xx,zz)=>c.walkAt(x+xx,z+zz),
      tread:(xx,zz,...rest)=>c.tread(x+xx,z+zz,...rest),
      box:(xx,y,zz,...rest)=>c.box(x+xx,y,z+zz,...rest),
      cylinder:(xx,y,zz,...rest)=>c.cylinder(x+xx,y,z+zz,...rest),
      face:(pts,...rest)=>c.face(pts.map(([xx,y,zz])=>[x+xx,y,z+zz]),...rest),
      sign:(label,xx,y,zz,...rest)=>c.sign(label,x+xx,y,z+zz,...rest)
    });
  }
  // Surveyed side elevations use world anchors rather than the designated main entrance.
  // Local x runs to the observer's right and positive z runs into the wall.
  function sideFrame(c,wx,wz,nx,nz) {
    const point=(x,y,z)=>{
      const [u,v]=c.localPoint(wx+nz*x-nx*z,wz-nx*x-nz*z);
      return [u,y,v];
    };
    const face=(pts,color,finish)=>c.face(pts.map(v=>point(...v)),color,finish);
    const box=(x,y,z,width,height,depth,color,finish='paint')=>{
      const l=x-width/2,r=x+width/2,f=z-depth/2,b=z+depth/2,top=y+height;
      face([[l,y,f],[r,y,f],[r,top,f],[l,top,f]],color,finish);
      face([[r,y,b],[l,y,b],[l,top,b],[r,top,b]],color,finish);
      face([[l,y,b],[l,y,f],[l,top,f],[l,top,b]],color,finish);
      face([[r,y,f],[r,y,b],[r,top,b],[r,top,f]],color,finish);
      face([[l,top,f],[r,top,f],[r,top,b],[l,top,b]],color,finish);
      face([[l,y,b],[r,y,b],[r,y,f],[l,y,f]],color,finish);
    };
    return {face,box,cylinder(x,y,z,...args){const [u,,v]=point(x,y,z);c.cylinder(u,y,v,...args);}};
  }

  function escapeStair(d,levels,story,hand,color,baseY) {
    const run=3.60,landing=1.12,width=.97,count=10;
    for(let level=0;level<levels;level++){
      for(const lane of [0,1]){
        // The near flight returns to the door of the next floor.
        const direction=lane?hand:-hand, base=baseY+(level+lane/2)*story;
        const z=lane?-1.60:-.57, start=-direction*run/2, end=-start;
        for(let j=0;j<count;j++){
          const x0=start+(end-start)*j/count,x1=start+(end-start)*(j+1)/count;
          const rise=story/(2*count),y=base+(j+1)*rise,near=z-width/2,back=z+width/2;
          d.face([[x0,y,near],[x1,y,near],[x1,y,back],[x0,y,back]],color,'paint');
          d.face([[x0,y-rise,near],[x0,y,near],[x0,y,back],[x0,y-rise,back]],color,'paint');
        }
        const near=z-width/2, far=near+.125;
        d.face([[start,base-.15,near],[end,base+story/2-.15,near],
          [end,base+story/2-.15,z+width/2],[start,base-.15,z+width/2]],color,'paint');
        // The inner run is screened by the near flight. Its thin stringer leaves the
        // opening above the lower landing visible through the outer balustrade.
        const curb=lane?.93:.13;
        const profile=[[start,base-.15],[end,base+story/2-.15],[end,base+story/2+curb],[start,base+curb]];
        for(const side of [near,far])d.face(profile.map(([x,y])=>[x,y,side]),color,'paint');
        for(const [a,b] of [[0,1],[1,2],[2,3],[3,0]]){
          d.face([[...profile[a],near],[...profile[b],near],[...profile[b],far],[...profile[a],far]],color,'paint');
        }
        const land=end+direction*landing/2,top=base+story/2;
        d.box(land,top-.17,-1.10,landing,.17,width*2+.09,color);
        d.box(land,top,-2.07,landing, .93,.13,color);
        d.box(end+direction*(landing-.065),top,-1.10,.13,.93,width*2+.09,color);
      }
    }
  }

  function pitchedRoof(c,color,rise=1.25,overhang=.72) {
    const poly=c.polygon, h=c.height, T=window.THREE;
    let area=0;
    for(let i=0;i<poly.length;i++){
      const a=poly[i],b=poly[(i+1)%poly.length];
      area+=a[0]*b[1]-b[0]*a[1];
    }
    const sign=Math.sign(area), setback=Math.min(3.5,c.depth*.31,c.width*.31);
    const edges=poly.map((a,i)=>{
      const b=poly[(i+1)%poly.length], dx=b[0]-a[0], dz=b[1]-a[1], len=Math.hypot(dx,dz);
      return {nx:-sign*dz/len,nz:sign*dx/len,len};
    });
    // Intersect adjoining offset eaves. Shared vertices close the hips and valleys at each bend.
    const ridge=poly.map(([x,z],i)=>{
      const a=edges[(i+poly.length-1)%poly.length], b=edges[i], dot=a.nx*b.nx+a.nz*b.nz;
      const move=Math.min(setback,Math.min(a.len,b.len)*.36)/Math.max(.25,1+dot);
      return [x+(a.nx+b.nx)*move,z+(a.nz+b.nz)*move];
    });
    for(let i=0;i<poly.length;i++){
      const j=(i+1)%poly.length, a=poly[i],b=poly[j],r=ridge[i],q=ridge[j];
      c.face([[a[0],h+.07,a[1]],[b[0],h+.07,b[1]],[q[0],h+rise,q[1]],[r[0],h+rise,r[1]]],color);
    }
    for(const t of T.ShapeUtils.triangulateShape(ridge.map(q=>new T.Vector2(...q)),[])) {
      c.face(t.map(i=>[ridge[i][0],h+rise,ridge[i][1]]),color);
    }
    eaves(c,color,overhang);
  }
  function dorm(code,label,front,color,open,frac,anchor){
    const bay=open?3.72:3.92, width=open?.62:.67, head=.81;
    const masonry={N17:'#8d7b71',N18:'#857870',N20:'#998278',N21:'#977869'};
    north[code]={anchor,style:'dorm',wall:masonry[code] || '#88685c',roof:'#8c887b',glass:'#62737b',trim:'#b2a28f',bay,floors:5,height:16.9,front,
      openings:{width,head,sill:.30},
      detail(c){eaves(c,'#a39984',.55);roomLintels(c,bay,width,head,open?'#ae9985':'#9f8276',code==='N17'||code==='N18');atFront(c,frac,d=>dormHall(d,label,color,open));}};
  }
  // The lower two floors project under the pale four-storey research bar on the north elevation.
  function mechanicalNorthWing(c) {
    const [l,r]=limits(c,0), level=c.height/6, width=r-l;
    const [left,z]=c.localPoint(-304.8,-319.9);
    const [right]=c.localPoint(-239.9,-320.1);
    const span=right-left, start=left, bays=8;
    for(let k=0;k<bays;k++){
      const bay=span/bays, x=start+(k+.5)*bay, face=z+1.29;
      c.box(x,0,z+.54,bay,2*level,1.53,'#a2a2aa','panel');
      const tier=(y,h,half)=>{
        const w=bay*(half?.414:.83);
        for(const offset of (half?[-bay*.225,bay*.225]:[0])){
          c.box(x+offset,y,face+.03,w,h,.12,'#487087','glass');
          c.box(x+offset,y+h*.72,face+.12,w,.086,.085,silver);
          for(const edge of [-1,0,1])c.box(x+offset+edge*w*.49,y,face+.13,.085,h,.08,silver);
        }
      };
      tier(level*1.29,level*.49,true);
      if(k===2 || k===3){
        c.box(x,.04,face+.04,bay*.75,level*.95,.12,'#a5a6a6','corrugated');
      } else tier(level*.35,level*.44,false);
      c.box(x-bay*.48,0,face+.10,.35,2*level,.35,'#a4a5aa');
      c.box(x,level-.17,face+.12,bay,.28,.34,'#92949c');
    }
    for(const k of [0,1]) {
      const x=l+width*(k?.95:.055);
      c.box(x,level*2,z-.12,width*.076,level*4.26,.67,'#81838a','panel');
    }
    const [,f]=limits(c,1);
    for(let j=0;j<12;j++)c.box(l+width*(.09+j*.075),c.height+.13,f*.53,.16,1.22,.19,'#768480');
    c.box((l+r)/2,c.height+1.35,f*.53,width*.89,.18,.30,'#768480');
  }
  function lab(code,front,floors,entry,anchor){
    const aeronautics=code==='N7-2', mechanical=code==='N7-3';
    const bay=mechanical?5.1:aeronautics?4.7:3.95;
    north[code]={anchor,style:'panel',wall:'#c8caca',roof:'#939a98',glass:'#58758a',trim:'#a4aaa9',bay,floors,front,
      openings:{width:mechanical?.82:.78,sill:mechanical?.35:.32,head:.78,sash:mechanical?'transom':'pair'},
      detail(c){
        if(code==='N7'){
          const [x,z]=c.localPoint(-209.35,-320);
          c.box(x,.12,z,.33,6.02,1.27,'#636a6c');
          for(let j=0;j<16;j++)c.box(x+.21,.39+j*.34,z,.12,.10,1.21,'#929797');
          return;
        }
        const [left,right]=limits(c,0), length=right-left, [zf,zb]=limits(c,1), z=(zf+zb)/2;
        const depth=(zb-zf)*.54,bays=Math.max(2,Math.round(length/5.8));
        for (const zz of [z-depth/2,z+depth/2]) {
          c.box((left+right)/2,c.height+1.55,zz,length*.88,.23,.24,'#7e8988');
          for(let i=0;i<=bays;i++) c.box(left+length*(.06+.88*i/bays),c.height,zz,.18,1.55,.22,'#959f9e');
        }
        if(aeronautics){
          for(let i=0;i<=bays;i++) c.box(left+length*(.06+.88*i/bays),c.height+1.55,z,.22,.24,depth,'#859090');
        }
        if(aeronautics)wallRuns(c,({length,ledge})=>{
          if(length<18)return;
          for(let f=1;f<floors;f++)ledge(0,length,c.height*f/floors-.17,c.height*f/floors+.14,.48,'#a9b1b1');
        });
        if(entry) atFront(c,.51,d=>{
          const span=code==='N7-1'?7.3:6.8;
          d.box(0,.04,-.46,span,3.14,.8,code==='N7-1'?'#d1d4c8':'#727f7d');
          // N7-1 has one double door between broad pale panels. N7-3 has
          // paired glass leaves across the shaded porch in the departmental photograph.
          const glazing=code==='N7-1'?2.13:span*.79;
          entryGlazing(d,0,.10,-.96,glazing,2.83,'#526567',code==='N7-1'?2:6);
          if(mechanical){
            const width=span+.80;
            d.box(0,3.04,-1.82,width,.38,.23,'#779294','panel');
            for(const side of [-1,1])d.box(side*span*.50,0,-.93,.56,3.57,1.70,side<0?'#73817e':'#c6c6be','stone');
            for(let i=0;i<24;i++)d.box((i/23-.5)*span*.90,3.00,-1.26,.07,.09,1.18,'#786054','paint');
            for(let j=0;j<5;j++){
              const l=width*(j/5-.5),r=l+width/5;
              d.face([[l,3.50,-.24],[r,3.50,-.24],[r,3.43,-2.17],[l,3.43,-2.17]],'#85b0b8','glass');
              d.box(l,3.43,-1.22,.040,.075,1.94,'#adbfbd','paint');
            }
            d.sign(entry,-span*.28,3.25,-1.95,span*.35,.31,{paper:null,ink:'#e6d7a6'});
            d.sign('MECHANICAL ENGINEERING',span*.16,3.25,-1.95,span*.49,.29,{paper:null,ink:'#e6d7a6'});
            // Tall ventilation bank on the observer's right of the entry surround.
            const sideX=span*.68;
            d.box(sideX,.44,-.13,1.33,5.92,.27,'#485451','paint');
            for(let j=0;j<23;j++)d.box(sideX,.55+j*.246,-.32,1.27,.064,.14,'#a5aeab','paint');
          } else {
            d.sign('NQe',span*.26,1.56,-.91,1.07,.37,{paper:null,ink:'#894343'});
            d.box(0,3.05,-.94,span+.80,.49,2.08,'#3c4343','panel');
            for(const side of [-1,1])d.box(side*span*.49,0,-.91,.34,3.1,.55,'#4d5756','panel');
            d.sign(entry,0,3.30,-2.01,span*.83,.38,{paper:null});
          }
        });
      }};
  }
  const redLetters={paper:null,ink:'#c62632'};
  function eastGate(c){
    pitchedRoof(c,'#714c49',.77);
    wallRuns(c,({length,ledge})=>{ledge(.31,length-.31,1.10,2.55,.10,'#405b63');ledge(.20,length-.20,1.04,1.15,.22,'#ad9a89');});
    // Centres located from opposite approaches to the gate. X/Z are metres on the game survey.
    for(const [wx,wz,w,h,d,marked] of [[515.5,-359.7,3.3,6.0,2.2],[516.6,-366.8,4.1,7.8,2.7],
      [515.7,-372.6,1.47,5.35,2.75],[518.4,-388.7,1.47,5.35,2.75],[519.3,-394.2,4.25,8.9,2.75,true],[520.4,-401.4,3.8,7.0,2.45]]) {
      const [x,z]=c.localPoint(wx,wz),bottom=c.groundOffset(wx,wz)-.15,cut=Math.min(.42,w*.21);
      const oct=[[-w/2+cut,-d/2],[w/2-cut,-d/2],[w/2,-d/2+cut],[w/2,d/2-cut],[w/2-cut,d/2],[-w/2+cut,d/2],[-w/2,d/2-cut],[-w/2,-d/2+cut]];
      for(let i=0;i<oct.length;i++){
        const a=oct[i],b=oct[(i+1)%oct.length],pt=(v,y)=>[x+v[0],bottom+y,z+v[1]];
        c.face([pt(a,0),pt(b,0),pt(b,h),pt(a,h)],'#7b4c46','brick');
        c.face([[x,bottom+h,z],pt(a,h),pt(b,h)],'#795e54');
      }
      if(marked)c.sign('KAIST',x,bottom+h*.73,z-d/2-.03,w*.87,.72,{paper:null,ink:'#deded0'});
    }
  }
  north.N0={style:'brick',wall:'#76574c',roof:'#765048',glass:'#56676c',plain:true,floors:1,height:3.15,front:'E',detail:eastGate};
  north.N1={style:'glass',custom:true,wall:'#c0c2bd',roof:'#aaaead',glass:'#667f88',floors:10,front:'S',detail:itBuilding};
  north.N2={anchor:[239.9,-316.8],style:'brick',wall:'#945e4e',roof:'#805650',glass:'#5a7377',trim:'#9b9183',bay:5.9,floors:3,front:'S',openings:{width:.89,sill:.40,head:.82,sash:'triple'},detail(c){
    pitchedRoof(c,'#805248',.95,1.64);
    wallRuns(c,({length,ledge})=>{if(length>30){const bays=Math.round(length/5.9);for(let j=1;j<bays;j++){const x=length*j/bays;ledge(x-.16,x+.16,0,c.height,.39,'#835849');}}});
    atFront(c,.5,d=>{
      portico(d,11.3,'#486367','#885849');
      // Warm metal casements around the central vestibule, behind the brick portal.
      d.box(0,2.98,-.82,8.92,.13,.15,'#b08d54','paint');
      for(const side of [-1,1])d.box(side*4.42,.08,-.82,.14,2.94,.15,'#a28550','paint');
      entranceSteps(d,11.3,2.4);
    });
    atFront(c,.87,d=>d.sign('N2',0,c.height*.67,-.16,2.8,1.08,redLetters));
  }};
  north.N3={style:'glass',custom:true,wall:'#a6aaa4',roof:'#a7afab',glass:'#3e5c68',floors:3,height:19,front:'W',detail:arena};
  north.N4={anchor:[104.3,-360.8],style:'brick',wall:'#98654e',roof:'#78504d',glass:'#567d7d',trim:'#b1a99c',bay:4.65,openings:{width:.61,sill:.31,head:.76},floors:4,front:'W',detail(c){
    pitchedRoof(c,copper);
    atFront(c,.53,d=>{
      // The lift projects from the office glazing; its dark plant cap rises above the brick eave.
      const w=5.35,h=c.height*.97,z=-.96;
      pane(d,0,.18,z,w,h,3,6,'#63969f','#79959a');
      d.box(0,h+.18,z+.36,w+.25,.80,.94,'#52616a','panel');
      d.box(0,h+.98,z+.36,w+.44,.10,1.13,'#a1a6a2');
      for(const side of [-1,1])d.box(side*(w+.09)/2,.18,z+.33,.13,h,.84,'#6d898e','paint');
      portico(d,9.3,'#47727a','#966751',null,true);
      d.sign('인문사회과학부',0,3.55,-2.36,4.1,.36,{paper:null,ink:'#d8d4c7'});
    });
  }};
  north.N5={anchor:[180.2,-423.0],style:'brick',wall:'#9c6b56',roof:'#87594d',glass:'#596b67',trim:'#a69179',bay:4.9,openings:{width:.86,sill:.36,head:.81,sash:'triple'},floors:3,front:'W',detail(c){
    pitchedRoof(c,'#8a5e4e');wallRuns(c,({length,ledge})=>{if(length<13)return;const n=Math.round(length/4.9);for(let i=0;i<=n;i+=2){const x=length*i/n;ledge(Math.max(0,x-.22),Math.min(length,x+.22),0,c.height,.37,'#805949');}});
    atFront(c,.77,d=>{
      entryGlazing(d,0,.06,-.28,5.8,2.81,'#4b5f5d',4);
      d.box(0,3.27,-1.59,9.30,.30,3.42,'#d0c3a8','paint');
      d.box(0,3.55,-1.59,9.47,.15,3.59,'#82584b','paint');
      for(const side of [-1,1])d.box(side*3.79,0,-2.72,.71,3.27,.76,'#8f614d','brick');
      entranceSteps(d,7.1,3.34);
      d.box(-4.04,3.71,-.12,2.74,3.10,.26,'#9d6b56','brick');
      d.sign('N5',-4.04,5.46,-.29,1.64,.71,{paper:null,ink:'#cfb884'});
    });
  }};
  north.N6={anchor:[339.7,-502.7],style:'brick',wall:'#9c715e',roof:'#98816e',glass:'#668b95',trim:'#baa991',bay:5.25,floors:3,front:'S',
    openings:{width:.72,sill:.32,head:.81,sash:'triple'},blank:['S'],detail(c){
    const w=c.width,h=c.height;
    eaves(c,'#d8d2bd',1.72);
    pane(c,w*.002,h*.365,-.21,w*.296,h*.564,3,3,'#759ca6','#748a88');
    entryGlazing(c,w*.002,.08,-.26,w*.278,h*.318,'#466b73',2,true);
    for(let f=0;f<3;f++){
      pane(c,w*.327,h*(f/3+.112),-.19,w*.235,h*.183,3,1,'#6c929e','#a7b1ac');
      for (const frac of [-.392,-.26]){
        const sill=h*(f/3+.163);
        pane(c,w*frac,sill,-.16,w*.048,h*.074,2,1,'#627e85','#6c675e');
        c.box(w*(frac+.041),sill+h*.03,-.09,.28,.26,.12,'#57483e','paint');
      }
    }
    const hood=w*.358;
    // The projecting glass canopy pitches down toward the drive, with slim
    // transverse bars visible across it in the southern elevation.
    for(let j=0;j<6;j++){
      const l=hood*(j/6-.5),r=hood*((j+1)/6-.5);
      c.face([[l,h*.365,-.18],[r,h*.365,-.18],[r,h*.312,-2.5],[l,h*.312,-2.5]],'#87aaa9','glass');
      c.face([[l,h*.365+.055,-.18],[l+.066,h*.365+.055,-.18],[l+.066,h*.312+.055,-2.5],[l,h*.312+.055,-2.5]],'#d0d1c4');
    }
    for(const t of [.12,.48,.82,1])c.box(0,h*(.365-.053*t),-.18-2.32*t,hood+.12,.10,.11,'#bdc6bb');
    c.box(0,h*.312-.13,-2.47,hood+.20,.19,.17,'#c1c7b9');
    for(const side of [-1,1])c.box(side*(hood/2-.13),.04,-2.23,.17,h*.312-.04,.18,'#9ca7a0');
    entranceSteps(c,hood,2.48);
    c.sign('N6',-w*.439,h*.66,-.18,w*.109,1.34,redLetters);
  }};
  lab('N7','E',4,null); lab('N7-1','S',4,'원자력 및 양자공학과',[-181.5,-201.5]);
  lab('N7-2','S',4,null); lab('N7-3','S',5,'기계공학과',[-171.8,-294.1]); north['N7-4']={style:'panel',wall:'#c7c8cb',roof:'#959b9a',glass:'#53738c',trim:'#b7bfc1',
    bay:3.35,floors:6,height:23.25,front:'S',anchor:[-266.3,-321.1],
    openings:{width:.84,sill:.33,head:.81,sash:'transom'},detail:mechanicalNorthWing};
  north['N7-5']={style:'panel',wall:'#a2a5a2',roof:'#778477',glass:'#627b86',trim:'#949994',bay:4.65,openings:{width:.76,sill:.31,head:.76},floors:4,front:'S',detail(c){
    const [a,b]=limits(c,0),[f,r]=limits(c,1),x=(a+b)/2,z=(f+r)/2;
    atFront(c,.157,d=>{
      const w=d.width*.156,top=c.height*.965;
      pane(d,0,.07,-.48,w,top,4,6,'#3d7685','#82939a');
      for(const side of [-1,1])d.box(side*(w/2+.27),0,-.69,.54,top+.62,1.54,'#71747d','panel');
      d.box(0,top,-.69,w+1.08,.69,1.54,'#767781','panel');
      entryGlazing(d,0,.05,-.68,w*.75,2.77,'#38585e',2);
    });
    atFront(c,.65,d=>{
      const w=d.width*.56,level=c.height/4;
      pane(d,0,.11,-.33,w,level*.9,8,1,'#5f7d82');
      for(let j=0;j<3;j++){
        const y=(1+j)*level,colors=['#9bada9','#81888c','#82888f'];
        d.box(0,y,-.46,w,level*.53,.59,colors[j]);
        pane(d,0,y+level*.53,-.57,w,level*.42,Math.round(w/2.3),1,'#7097a4');
      }
    });
    c.box(x,c.height,z,(b-a)*.7,.31,(r-f)*.67,'#486752');
    for(let i=1;i<6;i++)c.box(a+(b-a)*(.15+i*.7/6),c.height+.31,z,.13,.095,(r-f)*.67,'#748377');
  }};
  north.N9={style:'utility',wall:'#976d58',roof:'#a79e90',glass:'#586966',bay:5.5,floors:1,front:'S',detail(c){
    const [left,right]=limits(c,0),[f,b]=limits(c,1),x=(left+right)/2,z=(f+b)/2;
    for(let i=0;i<5;i++){
      const xx=x+(right-left)*(i-2)*.175, half=(right-left)*.034,far=z+(b-f)*.35,near=z-(b-f)*.35,y=c.height+.05;
      c.face([[xx-half,y,near],[xx+half,y+.62,near],[xx+half,y+.62,far],[xx-half,y,far]],'#a1a7a6','corrugated');
      c.face([[xx+half,y,near],[xx+half,y,far],[xx+half,y+.62,far],[xx+half,y+.62,near]],'#71878b');
    }
    for(let i=0;i<3;i++){
      const xx=x+(right-left)*(.13+i*.095),zz=f+(b-f)*.83,y=c.height-.44;
      c.cylinder(xx,y,zz,.28,1.82,'#a7b1af',12);
      c.box(xx,y+1.52,zz+.34,.57,.49,1.04,'#a7b1af');
      c.box(xx,y+1.31,zz+.78,.47,.22,.15,'#59686b');
    }
    atFront(c,.5,d=>portico(d,7.3,'#415050','#7d796b'));
  }};
  north.N10={anchor:[-80.3,-463.1],style:'brick',wall:'#9a6451',roof:'#604b48',glass:'#6e786e',trim:'#b9a487',bay:5.4,openings:{width:.81,sill:.36,head:.79,sash:'triple'},floors:2,front:'N',detail(c){
    pitchedRoof(c,'#604b48',1.25,1.50);
    atFront(c,.49,d=>{
      const w=d.width*.82;
      pane(d,0,.09,-.26,w,3.18,18,1,'#324a4a','#596867');
      pane(d,0,c.height*.61,-.25,w,c.height*.25,15,2,'#486569','#575e5c');
      for(let i=0;i<7;i++){
        const sx=(i/6-.5)*w;
        d.box(sx,c.height*.59,-.44,1.20,c.height*.30,.20,'#91604f','brick');
        d.cylinder(sx,0,-1.95,.30,c.height-.22,'#dad3bd',12);
      }
      d.box(0,c.height-.33,-1.09,w+2.25,.35,2.62,'#5c4e47');
      d.box(0,c.height*.44,-1.10,w+1.40,.65,2.28,'#d6ccb6');
      d.sign('N10',-w*.488,c.height*.80,-.44,2.15,.85,redLetters);
    });
    // The lawn and east footpath both look into another deep two-storey gallery.
    for(const [x,z,nx,nz,w] of [[-54.4,-439.32,0,1,44.6],[-29.8,-462.3,1,0,41.3]]){
      const d=sideFrame(c,x,z,nx,nz),h=c.height, bays=6;
      const foot=Math.min(0,c.walkAt(...c.localPoint(x+nx*1.9,z+nz*1.9)));
      pane(d,0,foot+.15,-.20,w,h*.37-foot,18,1,'#33494d','#646d6c');
      pane(d,0,h*.58,-.20,w,h*.30,18,2,'#48666e','#536565');
      for(let n=0;n<=bays;n++){
        const u=w*(n/bays-.5);
        d.box(u,h*.55,-.20,1.04,h*.36,.34,'#935d4c','brick');
        d.box(u,foot,-1.72,.50,h-.27-foot,.49,'#cfc7b5','stone');
      }
      d.box(0,h*.43,-1.01,w+.6,.65,2.20,'#c9c2ae');
      d.box(0,h-.33,-1.04,w+.72,.39,2.36,'#705344');
    }
    const [l,r]=limits(c,0),[f,b]=limits(c,1);
    c.box((l+r)/2,c.height+1.26,(f+b)/2,(r-l)*.39,.16,(b-f)*.42,'#6d927d');
    c.box((l+r)/2,c.height+1.45,(f+b)/2,(r-l)*.20,.11,(b-f)*.22,'#79989e');
  }};
  north.N11={style:'brick',wall:'#9d705b',roof:'#966753',glass:'#617b7e',trim:'#ad9e8a',bay:5.3,openings:{width:.83,sill:.17,head:.88,sash:'transom'},floors:2,front:'E',
    // The short street-facing edge encloses the cafeteria vestibule.
    authoredWall:e=>Math.hypot(e.midX+96.45,e.midZ+424)<.75,
    detail(c){
      eaves(c,'#986c55');
      const half=c.width/2,wide=3.36,z=.04,ceiling=3.03,height=2.14;
      const depth=32.6,left=-5.55,right=5.55,floor=publicFloor(c,0,z,right,6.7);
      const seats=[];
      for(const x of [-3.35,3.35])for(const d of [2.75,6.15])seats.push([x-.90,x+.90,d-.79,d+.79]);
      for(const x of [3.40,6.24,10.61,13.45])for(const d of [15.9,19.3,22.7,26.1])seats.push([x-.90,x+.90,d-.79,d+.79]);
      const width=1.84,openings=[{x:-.96,width},{x:.96,width}];
      c.portal?.({id:'kaimaru',venue:['카이마루','Kaimaru'],center:[0,floor,z],outside:[0,-1],width,height,openings,
        floorRings:[window.KaistCampusInteriors.insetRing(c.polygon.map(([u,v])=>[u,Math.abs(v-z)<.06?0:v-z]))],
        room:[left,right,depth],bands:[[left,right,8.65],[left,15.25,13.25],[1.6,15.25,depth]],
        ceiling,frontWall:false,approach:1.2,
        colors:{floor:'#b7b0a1',wall:'#dfd6c3',ceiling:'#c5c5b9',trim:'#8d8271'},
        obstacles:[...seats,[-5.45,-4.44,9.3,12.2],[2.1,14.76,30.2,depth]]});
      const brick='#9d705b',frame='#a6ada4';
      for(const side of [-1,1]){
        const span=half-wide,mid=side*(half-span/2);
        c.box(mid,floor-.56,0,span,ceiling+.56,.16,brick,'brick');
        pane(c,side*(half+4.27)/2,floor+.22,-.16,half-4.49,2.60,2,2,'#597b83');
        c.box(side*4.0,floor,-.99,.64,ceiling,2.04,'#a1765d','brick');
        c.box(side*3.53,floor,-.46,.19,ceiling,.24,'#b39160','paint');
      }
      c.box(0,floor+ceiling,0,c.width,c.height-floor-ceiling,.18,brick,'brick');
      for(const x of [-4.5,0,4.5])pane(c,x,c.height*.63,-.15,3.85,c.height*.23,3,1,'#677d7c');
      c.box(0,floor+ceiling,-1.03,8.65,.78,2.14,'#9b6e56','brick');
      c.sign('카이마루',0,floor+ceiling+.39,-2.13,2.19,.44,{paper:null,ink:'#e8e2c5'});
      entryFrames(c,0,z,floor,wide,3.76,height,ceiling);
      c.box(0,floor,z,.08,height,.12,frame);
      publicStairs(c,0,z,8.45,floor,2.1,c.localPoint(-81.3,-420.4));
    }};
  north.N12={style:'brick',wall:'#995f50',roof:'#84594c',glass:'#657b81',trim:'#b4a998',bay:4.4,openings:{width:.70,sill:.35,head:.80,sash:'transom'},floors:3,front:'N',detail(c){
    pitchedRoof(c,'#85594c');
    atFront(c,.71,d=>{
      const w=d.width*.42,h=c.height*.87;
      // Open ground-floor portal between brick jambs; the glass doors are behind the returns.
      const clear=w*.66;
      d.box(0,2.90,-1.14,w,h-2.90,2.30,'#956455','brick');
      for(const side of [-1,1])d.box(side*(w+clear)/4,0,-1.14,(w-clear)/2,2.90,2.30,'#956455','brick');
      entryGlazing(d,0,.06,-.30,clear,2.84,'#4d6770',4,true);
      d.box(0,.015,-1.28,clear,.045,2.15,'#a19f94','stone');
      pane(d,0,h*.46,-2.39,w*.82,h*.19,6,1,'#6f858a','#bec5be');
      d.sign('N12',w*.13,h*.84,-2.36,w*.43,h*.18,redLetters);
    });
  }};
  north['N12-1']={style:'panel',wall:'#c4c1b6',roof:'#bbb8a9',glass:'#668186',bay:3.15,floors:1,front:315,detail(c){
    const w=c.width*.93;
    pane(c,0,.09,-.16,w,c.height*.79,7,2,'#4e7886');
    c.box(0,c.height*.84,-.24,w+.18,.38,.63,'#494e50');
    const door=Math.min(4.1,w*.45);
    entryGlazing(c,0,.04,-.76,door,2.52,'#426575',2,true);
    for(const side of [-1,1])c.box(side*door/2,0,-.61,.28,2.65,1.1,'#454c50');
    c.box(0,2.59,-.67,door+.59,.43,1.27,'#464b4e');
    c.sign('통합생활지원실',0,2.81,-1.33,door*.95,.35,{paper:null});
  }};
  north.N13={anchor:[-67.3,-360.8],footprint:{outer:[[-103.9,-324.7],[-95.2,-324.7],[-95.2,-328.1],[-68.9,-328.0],[-68.8,-331.1],[-63.9,-332.7],[-63.7,-344.2],[-68.5,-344.2],[-68.4,-347.3],[-68.4,-364.5],[-71.6,-364.5],[-71.5,-382.3],[-77.7,-382.4],[-80.7,-382.4],[-80.7,-372.1],[-89.3,-372.1],[-95.1,-372.1],[-95.1,-375.2],[-100.2,-375.2],[-104.7,-375.2],[-109.4,-375.3],[-109.5,-346.3],[-109.7,-339.1],[-109.6,-328.4],[-103.9,-328.4]],holes:[[[-80.8,-365.0],[-80.9,-347.5],[-80.9,-346.1],[-89.4,-346.1],[-90.7,-346.1],[-90.7,-350.6],[-95.2,-350.6],[-95.1,-364.9],[-89.4,-365.0]]]},
    style:'brick',wall:'#986555',roof:'#85978a',glass:'#63818a',trim:'#b0a89a',bay:4.95,
    openings:{width:.69,sill:.35,head:.79},floors:4,front:'W',detail(c){
    atFront(c,.75,d=>{
      const w=Math.min(10,d.width*.27),h=c.height/4;
      pane(d,0,h*1.17,-.19,w,h*2.39,3,3,'#445760');
      for(const row of [1,2,3]){
        d.box(0,row*h,-.97,w,.28,1.97,'#bcbcb1');
        if(row<3)for(const x of [-w*.49,0,w*.49])d.box(x,row*h,-1.72,.38,h,.42,'#d2d1c4');
      }
    });
    const [x,z]=c.localPoint(-68.4,-360.8),w=10.1;
    c.box(x,0,z+.23,w,4.7,.51,'#4a6268');
    for(let j=0;j<6;j++)c.box(x+w*(j/5-.5),0,z+.55,.12,4.7,.16,'#919f9f');
    // This is the east-facing lobby, opposite the facade coordinate system.
    const east={box:(dx,y,dz,...rest)=>c.box(x-dx,y,z-dz,...rest),
      face:(pts,...rest)=>c.face(pts.map(([dx,y,dz])=>[x-dx,y,z-dz]),...rest)};
    entryGlazing(east,0,.06,-.70,5.1,2.82,'#476069',4);
    c.box(x,3.0,z+1.29,w+.62,.36,2.66,'#96998d');
    for(const side of [-1,1])c.box(x+side*w*.47,0,z+2.30,.50,3.0,.48,'#996957','brick');
    atFront(c,.39,d=>d.sign('N13',0,c.height-.89,-.20,2.8,.97,redLetters));
  }};
  north['N13-1']={style:'panel',wall:'#ad6047',roof:'#989c97',glass:'#68858a',trim:'#aaa99b',bay:4.2,openings:{width:.50,sill:.29,head:.85,sash:'transom'},floors:3,front:'S',detail(c){
    atFront(c,.52,d=>{
      const w=d.width*.91,h=c.height,top=h*.60,doorWidth=3.84;
      // The lower two levels share one long curtain wall. Leave its central door clear.
      const cols=Math.max(3,Math.round((w-doorWidth)/2/1.6));
      for(const side of [-1,1]){
        const x=side*(w+doorWidth)/4,span=(w-doorWidth)/2;
        pane(d,x,.12,-.43,span,top-.12,cols,2,'#698483','#a4aaa0');
        d.box(x,top*.42,-.57,span,.33,.18,'#839895','panel');
      }
      entryGlazing(d,0,.075,-.43,doorWidth,2.64,'#56716f',4);
      pane(d,0,2.72,-.43,doorWidth,Math.max(.5,top-2.72),3,2,'#698483','#a4aaa0');
      for(const f of [.61,.65,.69,.92,.96])d.box(0,h*f,-.10,w,.10,.27,'#934d38','paint');
      const n=Math.max(2,Math.ceil(w/1.64));
      for(let i=0;i<=n;i++)d.box(w*(i/n-.5),h,-.08,.048,.85,.05,'#a2aca5','paint');
      for(const y of [.26,.54,.84])d.box(0,h+y,-.08,w,.045,.06,'#b2b9ad','paint');
      d.sign('N13-1',w*.40,h*.91,-.41,w*.15,.91,redLetters);
    });
  }};
  dorm('N14','사랑관','S','#d6d9c8',true,.49,[-238.8,-406.3]);
  north.N15={anchor:[-102.4,-532.4],continuousCladding:true,style:'brick',wall:'#8c6358',roof:'#9d9390',glass:'#65777e',bay:4.0,openings:{width:.71,sill:.26,head:.86},elevations:{W:{blank:true}},floors:2,height:6.7,front:'S',detail(c){
    const end=sideFrame(c,-117.91,-540.60,-1,-.014);
    pane(end,0,2.48,-.039,1.08,.59,2,1,'#4f5d61','#a79e8c');
    pane(end,0,5.62,-.039,1.01,.86,2,1,'#4f5d61','#a79e8c');
    pitchedRoof(c,'#cccac0',.43);atFront(c,.54,copperRoofEntrance);
    // The two street-facing windows next to the door have grilles on the ground floor.
    const bays=Math.max(1,Math.round(c.width/4)), bay=c.width/bays, story=(c.height-.35)/2;
    const centerBay=Math.floor(bays/2);
    for(const j of [centerBay-1,centerBay+1]){
      const x=(j+.5)*bay-c.width/2, width=bay*.71-.12;
      const bottom=story*.26+.045, top=story*.86-.045;
      for(let i=1;i<10;i++) c.box(x+(i/10-.5)*width,bottom,-.02,.036,top-bottom,.045,'#a8aba4','paint');
      c.box(x,bottom+.25,-.032,width,.042,.045,'#9b9f99','paint');
    }
    atFront(c,.84,d=>d.sign('N15',0,c.height*.57,-.21,2.35,.91,redLetters));
  }};
  function copperRoofEntrance(c) {
    entryGlazing(c,0,.05,-.2,2.3,2.45,'#556d70');c.box(0,2.5,-.52,3.45,.40,1.05,'#c4bdb0');
  }
  dorm('N16','소망관','S','#d6d8c8',true,.50,[-313.4,-410.4]);
  dorm('N17','성실관','S','#d7b362',true,.48,[-188.5,-463.8]);
  dorm('N18','진리관','S','#80a5b9',true,.50);
  // Both eastern end elevations show a white open switchback against a blind brick wall.
  for(const [code,wx,wz,width] of [['N17',-157.1,-481.35,12.48],['N18',-134.30,-524.85,10.50]]){
    const spec=north[code],entrance=spec.detail;
    spec.detail=c=>{
      entrance(c);
      const wall=sideFrame(c,wx,wz,1,0);
      const centre=wz-1.65;
      const toe=c.localPoint(wx+.77,centre+1.8),foot=c.walkAt(...toe)-.05;
      const story=(c.height-foot)/c.floors;
      wall.box(0,Math.min(0,foot)-.13,-.095,width,c.height-Math.min(0,foot)+.13,.24,spec.wall,'brick');
      const stair=sideFrame(c,wx+.20,centre,1,0);
      for(let k=0;k<c.floors;k++){
        pane(stair,-1.75,foot+k*story+.06,-.093,.98,2.14,1,1,'#395151','#6a7878');
      }
      escapeStair(stair,c.floors-1,story,-1,'#e1ded6',foot);
    };
  }
  north.N19={anchor:[-385.6,-412.3],footprint:{outer:[[-356.7,-459.5],[-357.0,-434.0],[-357.5,-412.9],[-378.8,-413.2],[-383.7,-413.3],[-390.2,-413.4],[-396.0,-413.5],[-397.5,-413.6],[-413.8,-413.8],[-413.0,-460.5]],holes:[[[-403.7,-450.2],[-368.6,-449.6],[-368.9,-425.0],[-404.1,-425.5]]]},
    style:'brick',wall:'#9d6759',roof:'#8c998e',glass:'#627780',trim:'#c4beae',bay:3.85,openings:{width:.64,sill:.25,head:.82},floors:4,front:'S',detail(c){
    roomLintels(c,3.85,.64,.82,'#b7a995');eaves(c,'#b6b3a0',.48);atFront(c,.50,archedHall);
  }};
  dorm('N20','신뢰관','E','#b0b3aa',false,.51,[-171.2,-581.1]);
  dorm('N21','지혜관','S','#7194a9',false,.49,[-217.7,-635.5]);
  north.N22={anchor:[304.8,-551.3],style:'ribbon',wall:'#c3bfb1',roof:'#aaa99f',glass:'#526d78',trim:'#a8aba4',bay:3.35,openings:{width:.955,sill:.37,head:.83,sash:'single'},floors:6,front:'N',detail(c){
    atFront(c,.31,d=>{const w=Math.min(11.2,d.width*.45),h=c.height*.53;
      pane(d,0,.1,-.40,w,h,4,4,'#5f8190');
      entryGlazing(d,0,.06,-.72,w*.76,2.93,'#506b78',4,true);
      for(const s of [-1,1])d.box(s*w/2,0,-.8,.66,h,1.8,stone);
      d.box(0,h,-1.72,w+1.2,.98,3.82,stone);canopy(d,0,w*.82,1.86,'#8a8173');
      d.sign('동문창업관',0,3.62,-2.02,w*.48,.36,{paper:null,ink:'#eee2c6'});
      for(const side of [-1,1])d.box(side*w*.51,0,-2.93,.88,h,.89,stone);
      // The stone gateway rises on the left and drops towards its junction with the offices.
      const l=-w*.55,r=w*.54,high=h+3.2,low=h+.3,lip=.92;
      for(const z of [-3.52,-1.16])d.face([[l,high-lip,z],[r,low-lip,z],[r,low,z],[l,high,z]],'#c8c8be','stone');
      d.face([[l,high,-3.52],[r,low,-3.52],[r,low,-1.16],[l,high,-1.16]],'#c3c3b7','stone');
      d.face([[l,high-lip,-3.52],[r,low-lip,-3.52],[r,low-lip,-1.16],[l,high-lip,-1.16]],'#aba382','paint');
      d.box(l+.39,0,-2.34,.78,high,2.39,'#cbc9bc','stone');
      d.box(r-.39,0,-2.34,.78,low,2.39,'#cbc9bc','stone');
    });
    atFront(c,.89,d=>{const w=d.width*.125;d.box(0,0,-.6,w,c.height+.22,1.28,'#c6c3b7','stone');});
  }};
  north.N23={anchor:'front',style:'stone',wall:'#c8c2ae',roof:'#b4b4a8',glass:'#607779',trim:'#afa995',bay:4.1,floors:1,height:5.3,front:'S',detail(c){
    atFront(c,.56,d=>{
      const r=Math.min(5.15,d.width*.37),z=r*.24,h=c.height+.70;
      const point=(i,y)=>[r*Math.sin(i*Math.PI/18),y,z-r*Math.cos(i*Math.PI/18)];
      for(let i=0;i<36;i++){
        const a=point(i,0),b=point(i+1,0);
        a[1]=Math.min(0,d.groundAt(a[0],a[2])-.16);b[1]=Math.min(0,d.groundAt(b[0],b[2])-.16);
        d.face([a,b,point(i+1,h),point(i,h)],'#995a46','stone');
        d.face([[0,h,z],point(i,h),point(i+1,h)],'#9d6852');
      }
      for(const angle of [-.75,0,.75]){
        const pt=(across,y,rad)=>[rad*Math.sin(angle)+across*Math.cos(angle),y,z-rad*Math.cos(angle)+across*Math.sin(angle)];
        const rect=(l,rw,base,top,rad,col)=>d.face([pt(l,base,rad),pt(rw,base,rad),pt(rw,top,rad),pt(l,top,rad)],col);
        // The sill and both jambs follow the tangent of each opening on the drum.
        const rough=3.53, lip=r+.16, recess=r+.050;
        for(const side of [-1,1]){
          const x=side*.46;
          d.face([pt(x,1.23,lip),pt(x,rough,lip),pt(x,rough,recess),pt(x,1.23,recess)],'#8b6151','stone');
        }
        d.face([pt(-.51,1.22,lip),pt(.51,1.22,lip),pt(.51,1.31,recess),pt(-.51,1.31,recess)],'#b39178','stone');
        rect(-.51,.51,1.19,3.53,r+.042,'#694d42');
        rect(-.40,.40,1.34,3.41,r+.081,'#63838c');
        rect(-.41,.41,2.18,2.24,r+.091,'#bec7b9');
      }
      d.sign('N23',r*.12,h*.81,z-r-.10,r*1.45,2.08,redLetters);
    });
  }};
  north.N24={anchor:[217.1,-582.3],style:'stone',wall:'#b9b8b0',roof:'#a5a69d',glass:'#516875',trim:'#8c9594',bay:4.6,floors:4,front:'S',
    openings:{width:.70,sill:.28,head:.79,sash:'pair'},detail(c){
    const h=c.height;
    atFront(c,.109,d=>{
      const w=d.width*.203,levels=h/4;
      d.box(0,0,-.40,w,h+1.9,.94,'#a6a69f','stone');
      for(let f=0;f<4;f++)for(let i=0;i<3;i++)pane(d,(i-1)*w*.315,f*levels+.32,-.98,w*.253,levels*.78,2,1,'#4c6679','#879494');
      for(let i=0;i<3;i++) {
        const xx=(i-1)*w*.31;
        d.box(xx,h+.14,-.92,w*.24,1.36,.12,'#747b79');
        for(let j=0;j<5;j++)d.box(xx,h+.26+j*.23,-1.02,w*.25,.08,.14,'#a4aaa4');
      }
      d.box(w*.39,h+1.92,1.58,1.64,1.98,1.53,'#a39e94','stone');
    });
    atFront(c,.645,d=>{
      const w=d.width*.387;d.box(0,0,-.28,w,h+.15,.68,'#bcbcb4','stone');
      for(let row=0;row<4;row++)pane(d,0,(row+.35)*h/4,-.71,w*.86,h*(row===0?.147:.105),Math.round(w/2.2),1,'#536979','#87908e');
    });
    atFront(c,.33,d=>{
      const w=d.width*.18;
      d.box(0,h*.49,.15,w,h*.39,3.8,'#a1a5a0','stone');
      pane(d,0,h*.495,-1.89,w*.982,h*.373,5,3,'#526c79');
    });
    atFront(c,.37,d=>{
      const w=d.width*.32,base=h*.13,top=h*.51,z=-2.61;
      pane(d,0,.04,-.48,w*.87,base+.45,6,1,'#465e62');
      d.box(0,base,.18,w,top-base,5.49,'#aa6652','stone');
      const pts=[[-w*.16,base+(top-base)*.20,z],[w*.14,base+(top-base)*.20,z],[-w*.066,base+(top-base)*.81,z]];
      d.face(pts,'#445c68');
      for(let i=0;i<3;i++){
        const a=pts[i],b=pts[(i+1)%3];
        d.face([[a[0]-.065,a[1]-.06,z-.027],[b[0]-.065,b[1]-.06,z-.027],[b[0]+.065,b[1]+.06,z-.027],[a[0]+.065,a[1]+.06,z-.027]],'#c5cbc1');
      }
      d.box(0,base+(top-base)*.12,z-.12,w*.49,.26,.35,'#919e9b');
    });
    atFront(c,.851,d=>{const w=d.width*.101;
      d.box(0,0,2.5,w,c.height+.56,5.38,'#bcbcb3','stone');
      for(const s of [.38,.63]){
        d.box(0,c.height*s,-1.03,w,c.height*.12,2.16,'#a46c59','brick');
        pane(d,0,c.height*(s+.12),-.38,w*.89,c.height*.095,3,1,'#455b67');
      }
      d.sign('N24',0,c.height*.93,-.28,w*.76,1.05,redLetters);
    });
  }};
  north.N25={style:'brick',wall:'#a16856',roof:'#8f6255',glass:'#6c8582',trim:'#b0a897',bay:5.2,openings:{width:.91,sill:.32,head:.81,sash:'triple'},elevations:{front:{bay:3.7,width:.85,sill:.39,head:.79,sash:'pair'}},floors:4,front:'S',detail(c){
    pitchedRoof(c,'#906051',.92,1.34);
    // The parking-court elevation has pairs of shallow upper windows separated by
    // full-height brick piers, with broad display windows down to the ground.
    const count=Math.max(2,Math.round(c.width/3.7)), bay=c.width/count;
    const [doorX,doorZ]=c.localPoint(99.5,-403.1);
    // Cover the first row of classroom openings behind this continuous shopfront.
    c.box(0,0,-.041,c.width,c.height/4,.072,'#a16856','brick');
    for(let i=0;i<count;i+=2){
      const left=bay*i-c.width/2, span=Math.min(2,count-i)*bay;
      c.box(left+.13,0,-.12,.28,c.height-.34,.38,'#965f4f','brick');
      const display=(l,r)=>{
        if(r-l>.55) pane(c,(l+r)/2,.15,-.24,r-l,2.70,Math.ceil((r-l)/1.85),1,'#536762','#a9aca4');
      };
      const l=left+.32,r=left+span-.18;
      display(l,Math.min(r,doorX-2.20));
      display(Math.max(l,doorX+2.20),r);
    }
    entryGlazing(c,doorX,.06,doorZ-.22,4.4,2.76,'#536762',4);
    c.sign('N25',c.width*.27,c.height*.80,-.23,3.20,1.07,redLetters);
  }};
  // Deep brick screen around tall arched openings. The glazing is set back behind the perforations.
  function designCentre(c) {
    const poly=c.polygon, [left,right]=limits(c,0), [front,back]=limits(c,1);
    const cx=(left+right)*.5, cz=(front+back)*.5;
    const signedArea=poly.reduce((area,[x,z],i)=>{
      const [xx,zz]=poly[(i+1)%poly.length];return area+x*zz-xx*z;
    },0);
    const normals=poly.map(([x,z],i)=>{
      const [xx,zz]=poly[(i+1)%poly.length],scale=Math.sign(signedArea)/Math.hypot(xx-x,zz-z);
      return [(zz-z)*scale,(x-xx)*scale];
    });
    for(let i=0;i<poly.length;i++){
      const a=poly[i], b=poly[(i+1)%poly.length], dx=b[0]-a[0], dz=b[1]-a[1], length=Math.hypot(dx,dz);
      if(length<6)continue;
      const midX=(a[0]+b[0])*.5, midZ=(a[1]+b[1])*.5;
      if(midZ>cz && midX<cx)continue;
      const [nx,nz]=normals[i],ux=dx/length,uz=dz/length;
      const tangentOffset=([ox,oz])=>(ux*ox+uz*oz)/Math.max(.3,1+ox*nx+oz*nz);
      const start=tangentOffset(normals[(i+poly.length-1)%poly.length]);
      const end=tangentOffset(normals[(i+1)%poly.length]);
      // Adjacent screens meet on the miter even where the set-back glass turns the corner.
      const project=(x,y,offset)=>{
        const along=x+offset*(start+(end-start)*x/length);
        return [a[0]+ux*along+nx*offset,y,a[1]+uz*along+nz*offset];
      };
      const openingCount=Math.max(1,Math.round(length/11.0)), span=length/openingCount;
      // The ID+IM design views show full-height curtain glazing behind a separate
      // arcade. The parked-car view shows the screen continuing overhead as an open soffit.
      const glassZ=.17, screen=1.34, brickBack=screen-.23, radius=span*.405;
      const spring=c.height*.43, rows=Math.ceil(c.height/.255), rowH=c.height/rows;
      const grid=Math.max(2,Math.round(length/1.82)), glazingRows=6;
      for(let j=0;j<grid;j++)for(let k=0;k<glazingRows;k++){
        const l=j*length/grid,r=(j+1)*length/grid,y=k*c.height/glazingRows,t=(k+1)*c.height/glazingRows;
        c.face([project(l,y,glassZ),project(r,y,glassZ),project(r,t,glassZ),project(l,t,glassZ)],k===2?'#43535f':'#536579','glass');
        c.face([project(l,y,glassZ+.02),project(l+.061,y,glassZ+.02),project(l+.061,t,glassZ+.02),project(l,t,glassZ+.02)],'#384852','paint');
        c.face([project(l,y,glassZ+.022),project(r,y,glassZ+.022),project(r,y+.065,glassZ+.022),project(l,y+.065,glassZ+.022)],'#43515a','paint');
      }
      for(let j=0;j<grid*4;j++){
        const x=j*length/(grid*4);
        c.face([project(x,c.height,glassZ),project(x+.11,c.height,glassZ),
          project(x+.11,c.height,screen),project(x,c.height,screen)],'#66493d','paint');
      }
      function overOpening(x,y) {
        const offset=Math.abs(x%span-span/2);
        return offset<radius && y<spring+Math.sqrt(radius*radius-offset*offset);
      }
      for(let j=0;j<=grid*2;j++){
        const x=j*length/(grid*2),radial=Math.abs(x%span-span/2);
        const low=radial>=radius?0:spring+Math.sqrt(radius*radius-radial*radial);
        const rod=screen-.12,l=Math.max(0,x-.024),r=Math.min(length,x+.024);
        c.face([project(l,low,rod),project(r,low,rod),project(r,c.height,rod),project(l,c.height,rod)],'#514842','paint');
      }
      for(let row=0;row<rows;row++) {
        const y=row*rowH, module=.62, shift=(row%2)*module*.5;
        for(let col=-1;col*module+shift<length;col++) {
          const l=Math.max(0,col*module+shift),r=Math.min(length,(col+1)*module+shift-.085);
          if(r<=l+.035||overOpening((l+r)*.5,y+rowH*.34))continue;
          const t=y+rowH*.66,offset=screen,shade=row%4===0?'#795449':'#67493e';
          c.face([project(l,y,offset),project(r,y,offset),project(r,t,offset),project(l,t,offset)],shade);
          c.face([project(l,t,offset),project(r,t,offset),project(r,t,brickBack),project(l,t,brickBack)],'#714d45');
        }
      }
      for(let aBay=0;aBay<openingCount;aBay++){
        const center=(aBay+.5)*span;
        for(let j=0;j<20;j++){
          const t=j*Math.PI/20,u=(j+1)*Math.PI/20;
          const arc=(angle,rad,z)=>project(center+rad*Math.cos(angle),spring+rad*Math.sin(angle),z);
          c.face([arc(t,radius-.055,screen+.03),arc(u,radius-.055,screen+.03),arc(u,radius+.085,screen+.03),arc(t,radius+.085,screen+.03)],'#816155','paint');
          c.face([arc(t,radius-.055,screen+.03),arc(u,radius-.055,screen+.03),arc(u,radius-.055,brickBack),arc(t,radius-.055,brickBack)],'#513e36','paint');
        }
        for(const side of [-1,1]){
          const edge=center+side*radius;
          c.face([project(edge,0,screen+.03),project(edge,spring,screen+.03),
            project(edge,spring,brickBack),project(edge,0,brickBack)],'#573f37','paint');
        }
      }
    }
  }
  north['N25-1']={style:'glass',wall:'#654d46',roof:'#8b766d',glass:'#45545e',trim:'#727b7a',bay:3.4,floors:3,front:'W',detail:designCentre};
  north.N26={anchor:[54.8,-589.3],style:'ribbon',wall:'#c6c2b6',roof:'#b2b1a8',glass:'#497783',trim:'#a7a9a0',bay:3.6,openings:{width:.976,sill:.27,head:.84,sash:'single'},floors:4,front:'S',detail(c){
    atFront(c,.51,d=>{
      const w=Math.min(15.8,d.width*.56), level=c.height/4;
      for(let i=0;i<3;i++){
        const x=(i-1)*w/3,z=i===1 ? -.85 : -.49;
        pane(d,x,.20,z,w/3-.16,c.height*.92,3,7,'#4e8093','#708991');
        d.box(x+w/6-.10,.20,z-.08,.18,c.height*.92,.46,'#58727a','panel');
        d.box(x,c.height*.92+.17,z+.20,w/3-.04,.18,.84,'#b9b9aa','panel');
        d.box(x,c.height*.92+.35,z+.24,.17,level*.18,.19,'#a1a59b','paint');
      }
      d.box(0,c.height*.92+.35+level*.18,-.10,w+1.18,.28,1.96,'#c5c3b7','panel');
    });
    atFront(c,.79,d=>d.sign('N26',0,c.height-.64,-.21,3.10,.98,redLetters));
    atFront(c,.52,d=>{entryGlazing(d,0,.05,-.65,6.6,2.95,'#506a71',4);canopy(d,0,12.5,3.1,'#aeada8');d.box(0,3.25,-2.85,12.75,.15,.61,'#b2b4aa','panel');});
  }};
  north.N27={anchor:[-42.1,-588.5],style:'ribbon',wall:'#d7d6d1',roof:'#849a91',glass:'#4b7185',trim:'#a8b5b3',bay:4.1,openings:{width:.987,sill:.36,head:.73,sash:'single'},elevations:{E:{blank:true}},floors:6,front:'S',detail(c){
    atFront(c,.125,d=>{const w=d.width*.12;
      d.box(0,.10,-.41,w,c.height,.86,'#666d6d');d.box(0,c.height*.83,-.79,w+1.15,c.height*.21,1.68,'#b3b5ae');
      for(let i=1;i<5;i++)floorBeam(d,0,c.height*i/6,-.88,w,stone);
    });
    atFront(c,.185,d=>{
      const w=Math.min(8.25,d.width*.187), depth=8.17;
      entryGlazing(d,0,.05,-.98,w*.77,3.06,'#3e5968',4);
      d.box(0,4.23,-depth/2,w,.54,depth,'#939ba0','panel');
      for(const end of [-1,1]){
        d.box(end*w*.375,.02,-depth*.59,.43,4.21,.49,'#d1d4d1');
        for(let k=0;k<3;k++)d.box(end*w*.28,4.185,-1.03-k*2.34,.18,.06,.18,'#e1dfd1');
      }
      entranceSteps(d,w,depth+.35);
    });
    const [ex,ez]=c.localPoint(-3.96,-609.1);
    const approach=c.walkAt(ex+2.3,ez), sill=approach+1.19;
    c.box(ex+.09,sill,ez,.19,2.64,1.97,'#3b5662','glass');
    c.box(ex+.21,sill+2.10,ez,.08,.09,1.97,'#96a6a5');
    c.box(ex+.17,sill+.04,ez,.09,2.08,.06,'#96a6a5');
    c.box(ex+.32,sill+2.84,ez,.80,.32,2.65,'#b3b8b7','panel');
    const stairWidth=2.22;
    for(let k=0;k<7;k++){
      const tx=ex+.22+k*.30, floor=c.groundAt(tx,ez)-.09, top=approach+1.19*(1-k/7);
      c.box(tx,floor,ez,.315,Math.max(.095,top-floor),stairWidth,'#a4a9a5');
    }
    for(const side of [-1,1]){
      const railZ=ez+side*stairWidth*.48;
      const topY=sill+.92, bottomY=approach+1.07;
      c.face([[ex+.17,topY,railZ],[ex+2.09,bottomY,railZ],[ex+2.09,bottomY+.06,railZ],[ex+.17,topY+.06,railZ]],'#aab2af');
      for(const fraction of [.08,.91])c.box(ex+.17+1.92*fraction,approach+1.19*(1-fraction),railZ,.055,.97,.055,'#aab2af');
    }
    atFront(c,.91,d=>{d.box(0,0,-.15,d.width*.14,c.height,.34,'#d5d5cf','panel');d.sign('N27',0,c.height-.94,-.38,2.67,.92,redLetters);
    });
  }};
  north.N28={anchor:[145.6,-589.5],style:'stone',wall:'#bebdb1',roof:'#a7a89d',glass:'#566e7c',trim:'#979f9d',bay:4.25,openings:{width:.78,sill:.32,head:.81,sash:'transom'},floors:4,front:'S',detail(c){
    atFront(c,.67,d=>{const w=Math.min(10,d.width*.23),h=c.height*.86,z=-.72;
      pane(d,0,.1,z,w,h,4,5,'#4b788a','#738181');
      d.face([[-w/2,h,z-.11],[w/2,h,z-.11],[0,c.height+.24,z-.11]],'#547b89');
      d.box(0,h,z-.23,w,.16,.18,silver);
      for(const frac of [-.25,0,.25])d.box(w*frac,h,z-.22,.10,(c.height+.24-h)*(1-Math.abs(frac*2)),.15,silver);
      entryGlazing(d,0,.05,-1.01,w*.69,2.94,'#41565e',4);
      const aw=w*1.47;d.box(0,3.05,-1.63,aw,.79,3.38,'#afa999','stone');
      d.sign('에너지환경연구센터',0,3.46,-3.36,aw*.55,.43,{paper:null,ink:'#494e4b'});
      for(const side of [-1,1])d.box(side*(aw/2-.55),0,-2.63,.84,3.05,.94,'#b4afa1','stone');
    });
    atFront(c,.46,d=>{
      const span=d.width*.23,h=c.height;
      pane(d,0,h*.56,-.27,span,h*.30,Math.max(4,Math.round(span/1.30)),3,'#506e80','#788c95');
      d.box(0,h*.855,-.28,span+.26,.18,.51,'#a9aea7','panel');
    });
    const northWall=sideFrame(c,140.4,-614.72,0,-1);
    const lawn=c.groundAt(...c.localPoint(140.4,-615.5))-.08;
    northWall.box(0,lawn,-.11,5.90,c.height-lawn,.32,'#b8b4a9','stone');
    pane(northWall,0,lawn+.31,-.31,2.95,c.height-lawn-.53,2,9,'#496277','#4a5459');
    const service=sideFrame(c,118.86,-606.37,-1,0);
    const foot=c.walkAt(...c.localPoint(118.29,-604.57))-.06,story=(c.height-foot)/c.floors;
    const shutter=c.walkAt(...c.localPoint(118.5,-610.27))-.02;
    service.box(-3.90,shutter,-.17,5.6,story+ .21,.22,'#b8b4ab','stone');
    service.box(-3.90,shutter+.08,-.32,4.25,2.72,.25,'#84969a','panel');
    for(let l=0;l<12;l++)service.box(-3.90,shutter+.19+l*.208,-.455,4.16,.037,.046,'#74858b');
    service.box(0,foot,-.45,2.30,c.height-foot,.85,'#cac1a8','paint');
    for(let k=0;k<c.floors;k++)pane(service,1.72,foot+k*story+.08,-.12,1.25,2.36,1,1,'#435159','#687273');
    escapeStair(service,c.floors-1,story,1,'#d3c9a9',foot);
    atFront(c,.15,d=>d.sign('에너지환경연구센터',0,c.height-.56,-.27,d.width*.28,.77,{paper:null,ink:'#525853'}));
    atFront(c,.87,d=>d.sign('N28',0,c.height-.91,-.23,2.40,.94,redLetters));
  }};
  // N29 viewed from the west plaza: glazed podium, lower full-width laboratory wing,
  // and a setback, predominantly white upper block. Nine floors in the construction brief.
  north['osm:1501660296']={style:'glass',custom:true,wall:'#c3c6c3',roof:'#b1b6b1',glass:'#667f84',floors:9,height:39.5,front:'S',
    // West, south and east street cameras show a deeper completed block than the construction outline.
    footprint:{outer:[[-136.5,-613.2],[-94.5,-608.1],[-90.6,-640.4],[-132.6,-645.5]]},
    detail(c){
    const [l,r]=limits(c,0),[f,b]=limits(c,1),w=r-l,d=b-f,h=c.height,level=h/9;
    const center=(l+r)/2,z=(f+b)/2,upperFront=f+1.18,podium=level*2.86;
    const green='#315f65', mullion='#768d8d',edge='#d8dbd6';
    // The west plaza approaches an open terrace above the ground-level glazed lobby.
    const terraceTop=podium-4.18,westRecess=l+3.8,plazaW=w*.27;
    c.box(center+2.46,0,z+.69,w-5.62,terraceTop-1.18,d-2.05,'#4e6264','glass');
    for(const k of [.08,.34,.64,.94])c.cylinder(l+.89,-.12,f+d*k,.34,terraceTop-.99,'#c0c4c0',12);
    c.box(l+plazaW*.50,terraceTop-1.21,z,plazaW,1.21,d-.12,edge,'panel');
    c.box(l+plazaW*.50,terraceTop-1.19,f+.17,plazaW+.22,1.19,1.16,edge,'panel');
    c.box(westRecess+.28,terraceTop,z,.58,podium-terraceTop,d-.64,'#4c6260','glass');
    // Recess the western backing behind the piers; do not fill the open terrace back up.
    const pierZ=[.055,.34,.65,.95];
    for(const k of pierZ)c.cylinder(l+.49,terraceTop,f+d*k,.33,podium-terraceTop,'#c5c9c4',12);
    for(let j=0;j<=12;j++){
      const zz=f+.42+(d-.84)*j/12;
      c.cylinder(l+.16,terraceTop,zz,.034,.77,'#938d7c',6);
    }
    c.box(l+.16,terraceTop+.76,z,.065,.056,d-.84,'#9c9788');
    // Keep the back and most of the occupied podium behind the terrace.
    c.box(center+2.04,.04,z,w-4.43,podium-.04,d-1.22,green,'glass');
    const start=l+w*.24, end=r;
    // This white fascia bends down the long south elevation and rises again above the eastern portal.
    const stations=[[0,podium-.16,1.16],[.19,podium-.28,1.72],[.38,podium-.83,2.24],
                    [.57,podium-2.16,2.72],[.72,podium-2.48,2.66],[.87,podium-1.94,2.24],[1,podium-.64,1.70]];
    const frontPoint=(x,y,depth)=>[x,y,f-depth];
    for(let k=0;k<stations.length-1;k++){
      const [u,ay,az]=stations[k],[v,by,bz]=stations[k+1],x0=start+(end-start)*u,x1=start+(end-start)*v;
      const P=(t,y,out=0)=>frontPoint(x0+(x1-x0)*t,y,az+(bz-az)*t+out);
      const Y=t=>ay+(by-ay)*t;
      const bays=Math.max(1,Math.round((x1-x0)/1.58));
      for(let j=0;j<bays;j++){
        const lo=j/bays,hi=(j+1)/bays;
        c.face([P(lo,.04),P(hi,.04),P(hi,Y(hi)),P(lo,Y(lo))],j%4===1?'#38666a':green,'glass');
        c.face([P(lo,.04,.058),P(lo+.015,.04,.058),P(lo+.015,Y(lo+.015),.058),P(lo,Y(lo),.058)],mullion);
        for(const yy of [2.46,5.36,8.08]){
          const top=yy+.60;
          c.face([P(lo,yy,.049),P(hi,yy,.049),P(hi,top,.049),P(lo,top,.049)],j%3===0?'#31545a':'#395b61','glass');
          c.face([P(lo,top,.067),P(hi,top,.067),P(hi,top+.074,.067),P(lo,top+.074,.067)],mullion);
        }
      }
      c.face([P(0,ay,.27),P(1,by,.27),P(1,by+.48,.27),P(0,ay+.48,.27)],edge,'panel');
      c.face([P(0,ay+.48,.27),P(1,by+.48,.27),[x1,by+.48,upperFront+.09],[x0,ay+.48,upperFront+.09]],'#bbc3bf');
    }
    for(const fraction of [.35,.72]){
      const x=start+(end-start)*fraction;
      const segment=stations.findIndex((s,i)=>i<stations.length-1 && s[0]<=fraction && stations[i+1][0]>=fraction);
      const [u,,depth]=stations[segment],[v,,nextDepth]=stations[segment+1];
      const plane=f-depth-(nextDepth-depth)*(fraction-u)/(v-u)-.18;
      const sill=Math.max(c.walkAt(x-1.92,plane-.60),c.walkAt(x+1.92,plane-.60))+.025;
      c.tread(x,plane-.58,4.12,1.20,sill,'#a6aaa7','stone');
      entryGlazing(c,x,sill,plane,3.84,2.64,'#365359',4);
    }
    // East end: full-height glazing at the south corner, three dark slots between the white piers beyond it.
    const pierStart=f+d*.41,plane=r+.07;
    c.box(plane-.16,.02,(pierStart+b)/2,.36,podium,b-pierStart,edge,'panel');
    for(const fraction of [.15,.49,.83]){
      const slot=pierStart+(b-pierStart)*fraction;
      c.box(plane+.065,.09,slot,.13,podium-.20,1.04,'#3b5861','glass');
      c.box(plane+.17,level,slot,.05,.074,1.04,mullion);
    }
    const corner=f-1.70, span=pierStart-corner;
    c.box(plane-.36,.01,corner+span*.5,.78,podium-.11,span,green,'glass');
    for(let j=0;j<7;j++){
      const zz=corner+(j+.5)*span/7;
      c.box(plane+.06,podium*.64,zz,.06,podium*.30,span/7-.075,j%3===0?'#54727c':'#466974','glass');
      c.box(plane+.11,.09,zz-span/14,.10,podium-.13,.079,mullion);
    }
    for(const yy of [2.66,5.96,podium*.64,podium*.82])c.box(plane+.11,yy,corner+span*.5,.11,.075,span,mullion);
    c.box(plane+.22,podium-.63,z-.65,1.61,.90,d+1.66,edge,'panel');
    c.box(plane+.31,podium-.70,corner+span*.5,1.42,.095,span,'#677a79');
    c.box(plane+.76,.01,corner+.09,.30,podium-.60,.27,'#d9dfd8','panel');

    // The four upper laboratory tiers have paired projecting lips. The short elevations are continuous glass.
    const roofY=level*6.34, bodyZ=(upperFront+b)/2, bodyDepth=b-upperFront;
    const storey=(roofY-podium)/4;
    c.box(center,podium,bodyZ,w,roofY-podium,bodyDepth,'#63828e','glass');
    for(const faceZ of [upperFront,b]){
      for(let floor=0;floor<4;floor++){
        const y=podium+storey*floor;
        c.box(center,y+.16,faceZ,w,1.55,.34,'#d6d7d3','panel');
        for(const off of [.20,1.26])c.box(center,y+off,faceZ,w+.16,.18,.76,edge);
      }
      for(let i=0;i<=Math.ceil(w/1.52);i++)c.box(l+w*i/Math.ceil(w/1.52),podium,faceZ,.078,roofY-podium,.24,'#8d9da1');
      c.box(l+w*.55,podium,faceZ,.85,roofY-podium,.47,'#949b9c');
    }
    for(const side of [-1,1]){
      const sideX=center+side*w/2,bays=Math.ceil(bodyDepth/1.42),pitch=bodyDepth/bays;
      for(let j=0;j<bays;j++){
        const zz=upperFront+(j+.5)*pitch;
        c.box(sideX+side*.08,podium,zz,.19,roofY-podium,pitch-.095,j%4===1?'#4f707c':'#436b70','glass');
        for(let row=0;row<4;row++){
          const y=podium+storey*row;
          c.box(sideX+side*.205,y+.08,zz,.085,storey*.39,pitch-.15,j%6===1?'#71868c':'#43656a','glass');
          if((j+row*2)%7===2)c.box(sideX+side*.21,y+storey*.43,zz,.089,storey*.48,pitch*.78,'#859297','panel');
        }
        c.box(sideX+side*.23,podium,zz-pitch*.49,.23,roofY-podium,.076,'#98a9aa');
      }
      for(let row=1;row<=3;row++)c.box(sideX+side*.23,podium+storey*row,bodyZ,.11,.080,bodyDepth,'#789295');
    }
    c.box(center,roofY,bodyZ,w+.24,.21,bodyDepth+.22,'#cad0ca');
    const upperHeight=h-roofY;
    const tw=w*.83, td=d*.77, tx=r-tw/2-.22, tz=b-td/2-.22;
    c.box(tx,roofY,tz,tw,upperHeight,td,'#c1c8c4');
    for(const side of [-1,1]){
      for(let i=0;i<Math.round(tw/2.1);i++){
        const x=tx-tw/2+i*2.1+.48;
        c.box(x,roofY,tz+side*td/2,i%6<2?.92:.18,upperHeight,.21,i%6<2?'#617e87':'#9daaad');
      }
      for(let i=0;i<Math.round(td/1.9);i++){
        const zz=tz-td/2+i*1.9+.45;
        c.box(tx+side*tw/2,roofY,zz,.2,upperHeight,i%6<3?.84:.16,i%6<3?'#5f7f85':'#a4aeae');
      }
    }
    c.sign('N29',tx-tw*.44,h-.94,tz-td/2-.17,2.5,.95);
  }};
  north['북문 경비실']={style:'stone',custom:true,wall:'#b7b5a8',roof:'#aaa99e',glass:'#617675',floors:1,height:3.45,front:135,detail(c){
    const [l,r]=limits(c,0),[f,b]=limits(c,1),w=r-l,depth=b-f,x=(l+r)/2,back=(f+b)/2+depth*.12;
    c.box(x,0,back,w*.91,c.height-.4,depth*.68,'#a7a79c','stone');
    pane(c,x,.93,back-depth*.34-.13,w*.74,1.65,4,1,'#48646c');
    c.box(x,.74,back-depth*.34-.39,w*.77,.23,.74,'#82867e');
    c.box(x,c.height-.39,(f+b)/2,w+.44,.56,depth+.38,'#bdbbae','stone');
    for(const side of [-1,1])c.box(x+side*(w*.45),0,f+.35,.54,c.height-.38,.61,'#a6a498','stone');
  }};
  north['자전거 매장']={custom:true,style:'utility',floors:1,height:3.0,front:'S',detail(c){
    const [l,r]=limits(c,0), [f,b]=limits(c,1), x=(l+r)/2, z=(b+f)/2, w=r-l;
    const rim=3.05, ridge=4.23, end='#c6c9c4', roof='#839ca9';
    c.box(x,0,b-.12,w,rim,.24,end);
    for(const side of [l,r]){
      c.box(side,0,z,.19,rim,b-f,end);
      c.face([[side,rim,f],[side,rim,b],[side,ridge,z]],end);
    }
    // Open service bays look into the shed from the parking lot.
    c.box(x,0,f+2.48,w-.31,rim,.17,'#4b5253');
    for(const fraction of [0,.24,.51,.77,1])c.box(l+w*fraction,0,f,.21,rim,.23,end);
    c.box(x,rim-.27,f,w,.28,.28,'#c5c9c4');
    for(const edge of [f-.65,b+.35]){
      c.face([[l-.38,rim,edge],[r+.38,rim,edge],[r+.38,ridge,z],[l-.38,ridge,z]],roof,'corrugated');
      c.box(x,rim-.08,edge,w+.78,.12,.14,'#6e8790');
    }
  }};
  north['카이라운지']={style:'brick',wall:'#92604e',roof:'#95624f',glass:'#688484',plain:true,floors:1,height:3.45,front:'S',detail(c){
    pitchedRoof(c,'#905e4d',.72);
    const w=c.width*.86;
    pane(c,0,.23,-.15,w,2.77,5,1,'#9baea5','#778680');
    c.box(0,.43,-.29,w,.44,.11,'#536766','glass');
    c.box(0,.88,-.34,w,.067,.08,'#a2aea4');
  }};
})();
