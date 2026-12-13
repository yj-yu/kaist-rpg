// Camera-local architectural relief. The underlying footprints, shop signs,
// road graph and walkable area stay authoritative. All extra details are inferred.
(() => {
  "use strict";

  function grille(T) {
    const c=document.createElement("canvas");
    c.width=c.height=128;
    const ctx=c.getContext("2d");
    ctx.translate(64,64);
    ctx.fillStyle="#273237";
    ctx.beginPath();ctx.arc(0,0,62,0,Math.PI*2);ctx.fill();
    ctx.fillStyle="#657174";
    for(let i=0;i<5;i++){
      ctx.rotate(Math.PI*.4);
      ctx.beginPath();ctx.moveTo(3,0);ctx.bezierCurveTo(25,-9,55,-22,54,7);
      ctx.quadraticCurveTo(50,38,3,0);ctx.fill();
    }
    ctx.strokeStyle="#b2bab8";ctx.lineWidth=2;
    for(let r=11;r<=62;r+=6){
      ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.stroke();
    }
    for(let i=0;i<6;i++){ctx.rotate(Math.PI/3);ctx.fillRect(0,-1,62,2);}
    const map=new T.CanvasTexture(c);
    map.colorSpace=T.SRGBColorSpace;
    return new T.MeshLambertMaterial({map,alphaTest:.5});
  }

  // Fractions measured on the game's own 128 px facade cells (top down).
  function windows(C) {
    return new Map([
      [C.shopPair,[[10,20,46,64],[72,20,46,64]]],
      [C.shopRibbon,[[6,16,116,72]]], [C.stoneGrid,[[18,14,92,80]]],
      [C.villaWin,[[24,30,80,58]]], [C.villaSmall,[[42,26,44,40]]],
      [C.houseWin,[[30,30,68,54]]], [C.school,[[16,18,104,70]]],
      [C.officetel,[[12,16,42,58],[74,16,42,58]]],
      [C.aptFront,[[5,6,118,86]]], [C.aptFrontOld,[[6,10,116,58]]],
      [C.aptBack,[[10,22,48,54],[76,22,26,30]]],
      [C.oldUp,[[14,26,40,50],[74,26,40,50]]],
      [C.curtain,[[0,0,128,100]]], [C.curtainFin,[[0,0,128,104]]],
      [C.ribbon,[[0,8,128,80]]]
    ]);
  }

  window.KaistStreetDetail=function(K) {
    const T=K.T,high=K.tier==="high",range=high?91:62;
    const clutter=new URLSearchParams(location.search).get("clutter")!=="off";
    const green=new URLSearchParams(location.search).get("green")!=="off";
    const batches=[],faces=[],matrix=new T.Matrix4(),color=new T.Color();
    const group=new T.Group();
    const contacts=[];
    group.name="daejeon-street-detail";
    K.scene.add(group);
    function batch(name,geometry,material,capacity,cast=true) {
      const m=new T.InstancedMesh(geometry,material,capacity);
      m.name="daejeon-"+name;
      m.count=0;
      m.instanceMatrix.setUsage(T.DynamicDrawUsage);
      m.castShadow=cast && high;m.receiveShadow=true;
      group.add(m);batches.push(m);
      return m;
    }
    const enamel=new T.MeshStandardMaterial({roughness:.69,metalness:.14});
    const boxes=batch("relief",new T.BoxGeometry(),enamel,high?6000:1750);
    const pipes=batch("hardware",new T.CylinderGeometry(.5,.5,1,8),enamel,high?720:240);
    const fans=batch("fans",new T.PlaneGeometry(),grille(T),high?160:48,false);
    const kit=clutter && window.KaistCityHardware(T);
    const units=kit && batch("condensers",kit.condenser,kit.material,high?52:14);
    const canopies=kit && batch("canopies",kit.canopy,kit.material,high?40:12);
    const rails=kit && batch("rails",kit.barrier,kit.material,high?110:30);
    const fixtures=new WeakMap();
    function mount(building,type,where,ux,uz,width) {
      if(!kit)return;
      if(!fixtures.has(building))fixtures.set(building,[]);
      fixtures.get(building).push({type,where,ux,uz,width});
    }
    const twigs=green && window.KaistCrownTwigs?.(T);
    const crowns=twigs && batch("greenery",twigs.geometry,twigs.material,high?135:48,false);
    const leaves=high && twigs && batch("terrain-twigs",twigs.geometry,twigs.material,225,false);
    let core;
    const stats={};
    let x,z,layouts;
    const close=(a,b,c)=>Math.hypot(x-a,(K.player?.pos.y||0)+1.65-b,z-c)<(high?42:23);
    // Local +Z is the outside normal. Local +X runs opposite the outline.
    function put(mesh,X,Y,Z,ux,uz,w,h,d,tint) {
      if(!mesh || mesh.count>=mesh.instanceMatrix.count || !(w>0 && h>0 && d>0))return;
      matrix.set(-ux*w,0,uz*d,X, 0,h,0,Y, -uz*w,0,-ux*d,Z, 0,0,0,1);
      mesh.setMatrixAt(mesh.count,matrix);
      mesh.setColorAt(mesh.count++,color.setHex(tint));
    }
    function reset(px,pz) {
      x=px;z=pz;faces.length=contacts.length=0;
      for(const m of batches)m.count=0;
      Object.assign(stats,{walls:0,units:0,awnings:0,planters:0,streetTrees:0,lamps:0,
        detailedUnits:0,detailedAwnings:0,rails:0});
    }
    function consider(f) {
      const {e,eg,eG,eU,floors,bays}=f;
      if(!(eG>1.8 && eU>1.8 && e.length>=3 && bays>0 && floors>=1 && Number.isFinite(eg+eU+eG)))return;
      const dx=x-e.x,dz=z-e.z,along=dx*e.ux+dz*e.uz,front=dx*e.nx+dz*e.nz;
      const distance=Math.hypot(front,Math.max(0,-along,along-e.length));
      if(front>=-32 && distance<range)faces.push({...f,along,distance,priority:distance+(front<0?24:0)});
    }
    function collect(b,base,top) {
      // District survey coordinates keep their original elevation and bay alignment.
      for(const f of fixtures.get(b.b)||[]){
        const [a,y,c]=f.where;
        if(!close(a,y,c))continue;
        if(f.type==="ac"){
          put(units,a,y,c,f.ux,f.uz,.92,.93,.95,0xffffff);
          stats.units++;
        }else put(rails,a,y,c,f.ux,f.uz,f.width,1,1,0xffffff);
      }
      if(b.detailFaces){
        for(const face of b.detailFaces)consider(face);
        return;
      }
      // Surveyed facades, authored campus meshes and special models own their trim.
      if(b.b || !b.style || !b.fl || window.KaistDaejeonFronts?.review(b))return;
      const width=window.KaistCityFacades?.baySize(b.style);
      if(!width || b.style==="utility")return;
      const lengths=b.p.map(([a,c],i)=>{
        const [u,v]=b.p[(i+1)%b.p.length];return Math.hypot(u-a,v-c);
      });
      const front=lengths.indexOf(Math.max(...lengths));
      for(let i=0;i<b.p.length;i++){
        const [a,c]=b.p[i],[u,v]=b.p[(i+1)%b.p.length],length=lengths[i];
        if(length<3)continue;
        const ux=(u-a)/length,uz=(v-c)/length,fh=(top-base)/b.fl;
        consider({e:{x:a,z:c,ux,uz,nx:uz,nz:-ux,length},eg:base,eG:fh,eU:fh,
          bays:Math.max(1,Math.round(length/width)),floors:b.fl,style:b.style,
          entrance:i===front,seed:Math.abs(Math.round(a*137+c*731))});
      }
    }

    const dark=0x41474a,alloy=0x9da3a3,pale=0xd6d5ca;
    const cloth=[0x355b55,0x653d38,0x4d5353,0x344357,0xb38a58];
    function decorate(f,C) {
      const {e,eg,eG,eU,bays,floors,upper,lower,style,seed,distance,along}=f;
      const pitch=e.length/bays,shop=style?style==="shop"&&f.entrance:
        lower===C.store || lower===C.store2 || lower===C.shutter;
      const tall=style==="tower" || style==="civic";
      const continuous=upper===C.curtain || upper===C.curtainFin || upper===C.ribbon;
      const fine=distance<(high?52:28);
      const trim=continuous||tall?0x868f94:seed%3===0?0xb8b3a6:0xd2d0c4;
      const levelCount=Math.min(floors,high?11:6);
      const height=eG+(levelCount-1)*eU;
      const X=(s,d)=>e.x+e.ux*s+e.nx*d, Z=(s,d)=>e.z+e.uz*s+e.nz*d;
      const piece=(s,y,d,w,h,depth,tint,m=boxes)=>
        put(m,X(s,d),y,Z(s,d),e.ux,e.uz,w,h,depth,tint);
      const start=Math.max(0,Math.floor((along-range)/pitch));
      const end=Math.min(bays,Math.ceil((along+range)/pitch));
      if(end<=start || pitch<1.4)return;
      stats.walls++;
      if(clutter && fine && e.length>4 && !continuous && !tall && floors<=11) {
        const s=seed%2 ? .16 : e.length-.16;
        piece(s,eg+height*.5,.093,.092,height,.092,alloy,pipes);
        for(let k=0;k<levelCount;k++){
          const y=eg+(k?eG+(k-1)*eU:0)+.65;
          piece(s,y,.09,.14,.055,.14,dark,pipes);
        }
      }
      // Limit the number of touched bays even on long industrial footprints.
      for(let j=start;j<end && boxes.count<boxes.instanceMatrix.count-24;j++){
        const s=j*pitch,mid=s+pitch*.5,r=(seed+Math.imul(j+1,2654435761))>>>0;
        if(shop) {
          const y=eg+eG*.697;
          piece(s+.055,eg+eG*.38,.066,.105,eG*.76,.15,dark);
          piece(mid,y,.102,pitch,.105,.22,dark);
          if(clutter && fine && y>eg+2.39 && (r>>>8)%5<2){
            const tint=cloth[(seed>>>4)%cloth.length];
            if(canopies.count<canopies.instanceMatrix.count && close(X(mid,0),y,Z(mid,0))){
              piece(mid,y,.02,pitch-.08,1,1,tint,canopies);
            }else{
              piece(mid,y-.075,.51,pitch-.08,.095,1.04,tint);
              piece(mid,y-.18,1.01,pitch-.08,.17,.055,tint);
              piece(mid,y-.251,1.044,pitch-.08,.025,.012,0xe0d6b9);
              for(const side of [-1,1])piece(mid+side*pitch*.39,y-.147,.48,.048,.06,.86,dark);
            }
            stats.awnings++;
          }
          if(green && clutter && fine && (r>>>12)%4===0 && pitch>2.4){
            const p=s+.29,px=X(p,.32),pz=Z(p,.32);
            const ground=K.cityWalk?K.cityWalk.heightAt(px,pz):K.walkHeightAt(px,pz);
            const blocked=K.cityWalk ? K.cityWalk.blocked(px,pz)||K.cityWalk.stream.driveRoadAt(px,pz)
              : K.buildingAt(px,pz)||K.roadAt(px,pz);
            if(!blocked && Number.isFinite(ground) && Math.abs(ground-eg)<.48) {
              piece(p,ground+.20,.32,.47,.50,.47,0x65594d);
              piece(p,ground+.455,.32,.50,.06,.50,0xaa9882);
              piece(p,ground+.49,.32,.435,.02,.435,0x332923);
              contacts.push([px,pz,.85]);
              piece(p,ground+.72,.32,.265,.32,.25,0x435931,core);
              if(crowns)piece(p,ground+.72,.32,.35,.41,.33,0x86a94c,crowns);
              stats.planters++;
            }
          }
        }
        for(let k=0;k<levelCount;k++){
          if(shop && !k)continue;
          const h=k?eU:eG,y=eg+(k?eG+(k-1)*eU:0);
          const cell=k?upper:lower;
          let panes=layouts?.get(cell);
          if(style)panes=tall?[[8,k?17:26,112,k?77:90]]:
            [[17,k?26:34,style==="shop"?94:68,k?60:56]];
          if(!panes)continue;
          const edge=continuous || tall;
          const room=style==="housing" || style==="apartment" ||
            cell===C.villaWin || cell===C.aptFront || cell===C.aptFrontOld;
          const bare=!e.signLevels?.has(k) && !f.signed?.has(k+1);
          const unit=clutter && fine && !edge && k && k<6 && h>=2.55 && (r+13*k)%7===0 && bare;
          for(const [a,b,w,l] of panes){
            const m=s+pitch*(a+w*.5)/128,span=pitch*w/128;
            const head=y+h*(1-b/128),sill=y+h*(1-(b+l)/128);
            piece(m,sill-.038,.092,span+(continuous?0:.13),.084,.21,trim);
            if(!fine)continue;
            if(clutter && room && k && bare && !unit && span>1.2 && span<4.7 &&
                (seed%3 || style==="apartment") && close(X(m,0),sill,Z(m,0))){
              piece(m,sill-.04,.035,span+.07,1,1,0xffffff,rails);
            }
            piece(m,head-.008,.067,span+(continuous?0:.1),.07,.16,edge?alloy:trim);
            if(k<5 || edge){
              piece(m-span/2+.019,(head+sill)/2,.05,.062,head-sill,.113,edge?dark:trim);
              if(!continuous)piece(m+span/2-.019,(head+sill)/2,.05,.062,head-sill,.113,trim);
            }
          }
          if(unit){
            const m=s+pitch*.69;
            if(units.count<units.instanceMatrix.count && close(X(m,0),y,Z(m,0))){
              piece(m,y,.005,1,1,1,0xffffff,units);
            }else{
              piece(m,y+.065,.23,1.01,.067,.48,dark);
              piece(m,y+.403,.235,.91,.60,.375,pale);
              piece(m+.116,y+.403,.427,.515,.515,1,0xffffff,fans);
              for(let row=0;row<5;row++)piece(m-.303,y+.30+row*.051,.427,.155,.018,.014,alloy);
            }
            stats.units++;
          }
        }
      }
    }
    // The alternate loader has only road ribbons. Place fixtures at a setback from
    // measured centre lines. Test adjacent roads, intersections and footprint infill.
    function streets(city) {
      const occupied=[],candidates=[];
      city.stream.forNearbyStreets(x,z,({ax,az,dx,dz,len2,half})=>{
        const length=Math.sqrt(len2),ux=dx/length,uz=dz/length;
        const projection=(x-ax)*ux+(z-az)*uz;
        const first=Math.max(0,Math.ceil((projection-range-6)/11));
        for(let i=first;6+i*11<Math.min(length-4,projection+range);i++){
          const s=6+i*11;
          for(const side of [-1,1]){
            const lamp=(i+(side===1?0:2))%4===0;
            if(lamp?!clutter:!green)continue;
            const offset=(half+(lamp ? .76 : 1.36))*side;
            const a=ax+s*ux+uz*offset,b=az+s*uz-ux*offset;
            const d=Math.hypot(x-a,z-b);
            if(d<range)candidates.push({a,b,ux:ux*side,uz:uz*side,d,lamp});
          }
        }
      });
      candidates.sort((a,b)=>a.d-b.d);
      for(const {a,b,ux,uz,lamp} of candidates){
        if(occupied.length>=(high?44:17))break;
        if(occupied.some(([u,v])=>Math.hypot(u-a,v-b)<7))continue;
        const y=city.heightAt(a,b);
        if(!Number.isFinite(y))continue;
        const radius=lamp ? .47 : 1.12;
        const blocked=([dx,dz])=>{
          const px=a+radius*dx,pz=b+radius*dz;
          return city.blocked(px,pz)||city.stream.driveRoadAt(px,pz)||
            !(Math.abs(city.heightAt(px,pz)-y)<.35);
        };
        if([[0,0],[-1,0],[1,0],[0,-1],[0,1]].some(blocked))continue;
        occupied.push([a,b]);
        const part=(s,h,d,w,H,D,tint,m=boxes)=>
          put(m,a+ux*s+uz*d,y+h,b+uz*s-ux*d,ux,uz,w,H,D,tint);
        contacts.push([a,b,lamp?1:2.75]);
        if(lamp){
          part(0,3.57,0,.126,7.46,.126,0x717879,pipes);
          part(0,.47,0,.24,1.15,.24,dark,pipes);
          part(0,7.21,-1.06,.11,.117,2.22,alloy);
          part(0,7.19,-2.26,.37,.145,.78,dark);
          part(0,7.111,-2.26,.31,.03,.67,0xe6e6d4);
          part(0,.33,0,.28,.055,.28,0xd4b453,pipes);
          stats.lamps++;
        }else if(crowns){
          // Vary the silhouette in road coordinates so the same tree keeps
          // its proportions when the camera moves or a tile is reloaded.
          const shape=Math.sin(a*7+b*3),h=5.15+shape*.67;
          const spread=1.21+.30*Math.sin(a*1.3-b*1.74);
          part(0,h*.43,0,.205,h*.91,.205,0x594e40,pipes);
          part(0,-.04,0,1.24,.124,1.24,0x48443b);
          for(let i=-4;i<=4;i++)part(i*.126,.026,0,.061,.012,1.17,0x242625);
          for(let j=0;j<3;j++){
            const s=(j-1)*spread,d=Math.sin(a+j*2.1)*.69;
            const cy=j===1?h+.67+.34*shape:h-.47+.32*Math.cos(a+j*2.31);
            const start=y+h*.52,dx=ux*s+uz*d,dz=uz*s-ux*d;
            const span=new T.Vector3(dx,y+cy-start,dz);
            const q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),span.clone().normalize());
            matrix.compose(new T.Vector3(a,start,b).addScaledVector(span,.5),q,new T.Vector3(.104,span.length(),.104));
            pipes.setMatrixAt(pipes.count,matrix);
            pipes.setColorAt(pipes.count++,color.setHex(0x594e40));
            const radius=1.08+.18*Math.sin(b*.71+2*j);
            part(s,cy,d,radius,radius*1.10,radius*1.16,j===1?0x708d44:0x57773a,core);
            part(s,cy,d,radius*1.25,radius*1.35,radius*1.40,j===1?0x94b95f:0x7fa357,crowns);
          }
          stats.streetTrees++;
        }
      }
    }
    let stamp;
    function contactStamps(ctx) {
      if(!stamp){
        stamp=document.createElement("canvas");stamp.width=stamp.height=32;
        const pen=stamp.getContext("2d"),shade=pen.createRadialGradient(16,16,0,16,16,16);
        shade.addColorStop(0,"rgba(34,0,0,.90)");
        shade.addColorStop(.26,"rgba(94,0,0,.56)");
        shade.addColorStop(1,"rgba(180,0,0,0)");
        pen.fillStyle=shade;pen.fillRect(0,0,32,32);
      }
      function root(px,pz,r) {
        ctx.drawImage(stamp,px-r,pz-r,r*2,r*2);
      }
      for(const [px,pz,r] of contacts)root(px,pz,r);
      if(green && !K.cityWalk){
        window.KaistDaejeonTrees?.nearbyRoots?.(x,z,range,root);
        for(const [px,pz,size] of K.trees?.points||[]){
          if(Math.abs(px-x)<range && Math.abs(pz-z)<range)root(px,pz,Math.min(3.7,1.6*size));
        }
      }
    }
    function flush(ctx) {
      const C=window.KaistDaejeonBuildingKit.CELL;
      // Planting is built after the materials. Share its irregular lobes and
      // leaf cutout texture instead of uploading another copy for city trees.
      if(green && !core){
        const tree=K.trees?.leaf;
        core=batch("shrub-core",tree?.geometry || new T.IcosahedronGeometry(1,1),
          tree?.material || new T.MeshLambertMaterial(),high?135:48);
      }
      // Select the nearest mapped canopies across sector boundaries. Never draw
      // all the high-detail branches in an entire 240 m square for one tree.
      if(leaves && K.trees?.leaf){
        const {points,leaf}=K.trees,candidates=[];
        for(let i=0;i<points.length;i++){
          const [a,b]=points[i],d=(a-x)**2+(b-z)**2;
          if(d<range*range)candidates.push({i,d});
        }
        candidates.sort((a,b)=>a.d-b.d);
        for(const {i} of candidates){
          if(leaves.count>=leaves.instanceMatrix.count)break;
          leaf.getMatrixAt(i,matrix);leaves.setMatrixAt(leaves.count,matrix);
          leaf.getColorAt(i,color);leaves.setColorAt(leaves.count++,color.multiplyScalar(1.6));
        }
      }
      stats.canopies=leaves?.count||0;
      if(C.shopPair!==undefined)layouts ||= windows(C);
      if(K.cityWalk?.stream.forNearbyStreets)streets(K.cityWalk);
      faces.sort((a,b)=>a.priority-b.priority||a.seed-b.seed);
      for(const f of faces){
        if(boxes.count>=boxes.instanceMatrix.count-24)break;
        decorate(f,C);
      }
      // Red is ground visibility. Draw before the plan records roof heights.
      if(ctx)contactStamps(ctx);
      stats.detailedUnits=units?.count||0;
      stats.detailedAwnings=canopies?.count||0;
      stats.rails=rails?.count||0;
      for(const m of batches){
        m.visible=m.count>0;
        if(m.visible){
          m.computeBoundingSphere();
          m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true;
        }
      }
    }
    return {reset,collect,flush,stats,mount};
  };
})();
