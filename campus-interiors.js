/* Doorways stay in campus coordinates. Public lobbies load their furnishings on approach. */
(function () {
  "use strict";
  const skin=.18, doorRange=2.6;
  const assetVersion=new URL(document.currentScript.src).searchParams.get("v");
  function assetUrl(path,attempt=0) {
    const url=new URL(path,document.baseURI);
    if(assetVersion)url.searchParams.set("v",assetVersion);
    if(attempt)url.searchParams.set("retry",attempt);
    return url.href;
  }
  const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
  const smooth=v=>v*v*(3-2*v);
  function local(entry,x,z) {
    const dx=x-entry.x,dz=z-entry.z;
    return {x:dx*entry.nz-dz*entry.nx,z:dx*entry.nx+dz*entry.nz};
  }
  const passage=(e,x)=>e.openings.find(o=>Math.abs(x-o.x)<=o.width/2-skin);
  const within=(x,a,b)=>x>=a && x<=b;
  // The threshold is the shared origin for the façade, the fitted floor and the hinges.
  function insetRing(points,margin=.32) {
    const ring=points.filter((p,i)=>Math.hypot(p[0]-points[(i+1)%points.length][0],p[1]-points[(i+1)%points.length][1])>.001);
    const next=i=>ring[(i+1)%ring.length];
    const sign=Math.sign(ring.reduce((area,[x,y],i)=>area+x*next(i)[1]-y*next(i)[0],0));
    const sides=ring.map(([x,y],i)=>{
      const [u,d]=next(i),len=Math.hypot(u-x,d-y);
      return {x:sign*(y-d)/len,y:sign*(u-x)/len,m:Math.abs(y)<.001&&Math.abs(d)<.001?0:margin};
    });
    return ring.map(([x,y],i)=>{
      const a=sides[(i+sides.length-1)%sides.length],b=sides[i],det=a.x*b.y-b.x*a.y;
      if(Math.abs(det)<.0001)return [x+b.x*b.m,y+b.y*b.m];
      return [x+(a.m*b.y-b.m*a.y)/det,y+(a.x*b.m-b.x*a.m)/det];
    });
  }
  // Split the perimeter at the door jambs once. Collision and the visible shell
  // then agree even when a wing extends to the street side of the entrance.
  function perimeter(e) {
    const edges=[];
    for(const ring of e.floorRings)for(let i=0;i<ring.length;i++){
      const [x,y]=ring[i],[u,d]=ring[(i+1)%ring.length];
      const sill=Math.abs(y)<.002 && Math.abs(d)<.002;
      const cuts=sill ? [e.room[0],e.room[1],...e.openings.flatMap(o=>[o.x-o.width/2,o.x+o.width/2])]
        .filter(v=>v>Math.min(x,u)&&v<Math.max(x,u)).sort((a,b)=>(a-b)*Math.sign(u-x)) : [];
      const waypoints=[[x,y],...cuts.map(v=>[v,0]),[u,d]];
      for(let j=1;j<waypoints.length;j++){
        const [a,b]=waypoints[j-1],[c,f]=waypoints[j],dx=c-a,dy=f-b,len2=dx*dx+dy*dy;
        if(len2<1e-8)continue;
        const mid=(a+c)/2;
        const opening=sill && e.openings.some(o=>Math.abs(mid-o.x)<o.width/2);
        edges.push({a,b,c,f,dx,dy,len2,opening,glazed:sill && e.frontWall===false && within(mid,e.room[0],e.room[1])});
      }
    }
    return edges;
  }
  function inPlan(e,u,d,clearance=0) {
    const [left,right,near,far]=e.extent;
    if(!within(u,left,right)||!within(d,near-.0001,far+.0001))return false;
    let inside=false;
    for(const edge of e.edges){
      const {a,b,c,f,dx,dy,len2}=edge;
      if((b>d)!==(f>d) && u<a+(d-b)*dx/dy)inside=!inside;
      if(clearance && !edge.opening){
        const t=clamp(((u-a)*dx+(d-b)*dy)/len2,0,1);
        if((a+t*dx-u)**2+(b+t*dy-d)**2<clearance**2)return false;
      }
    }
    return inside;
  }
  const inBounds=(e,x,z,pad=0)=>within(x,e.bounds[0]-pad,e.bounds[1]+pad) && within(z,e.bounds[2]-pad,e.bounds[3]+pad);
  const furniture=(e,u,d)=>(e.obstacles||[]).some(([a,b,c,f])=>within(u,a-skin,b+skin)&&within(d,c-skin,f+skin));

  window.KaistCampusInteriors=function(K) {
    const T=K.T, entries=[], owners=new WeakMap();
    // Only loaded, visible floors cut the terrain. Ground and paved parcels use
    // the same mask, while the surveyed outdoor height mesh stays intact.
    let activeCuts;
    function groundCut(shader) {
      if(!entries.length)return;
      activeCuts??=Float32Array.from(entries,e=>e.view?.visible?1:0);
      shader.uniforms.floorCuts={value:activeCuts};
      const decimal=n=>n.toFixed(5);
      const blocks=entries.map((e,i)=>{
        const crossings=[];
        for(const ring of e.floorRings)for(let j=0;j<ring.length;j++){
          let a=ring[j],b=ring[(j+1)%ring.length];
          if(a[1]>b[1])[a,b]=[b,a];
          const dy=b[1]-a[1];
          if(dy<.00001)continue;
          crossings.push(`if(p.y>=${decimal(a[1])} && p.y<${decimal(b[1])} &&
            (p.x - ${decimal(a[0])})*${decimal(dy)}<(p.y - ${decimal(a[1])})*${decimal(b[0]-a[0])}) insideFloor=!insideFloor;`);
        }
        const [x0,x1,z0,z1]=e.bounds.map(decimal);
        return `if(floorCuts[${i}]>.5 && groundXZ.x>=${x0} && groundXZ.x<=${x1} && groundXZ.y>=${z0} && groundXZ.y<=${z1}){
          vec2 delta=groundXZ-vec2(${decimal(e.x)},${decimal(e.z)});
          vec2 p=vec2(dot(delta,vec2(${decimal(e.nz)},${decimal(-e.nx)})),
                      dot(delta,vec2(${decimal(-e.nx)},${decimal(-e.nz)})));
          bool insideFloor=false;
          ${crossings.join("\n")}
          if(insideFloor)discard;
        }`;
      });
      shader.fragmentShader=`uniform float floorCuts[${entries.length}];\n`+shader.fragmentShader
        .replace("#include <clipping_planes_fragment>","#include <clipping_planes_fragment>\n"+blocks.join("\n"));
    }
    function add(building,spec,origin,outside) {
      const [x,y,z]=origin, nx=outside[0]-x,nz=outside[2]-z,len=Math.hypot(nx,nz);
      const group=new T.Group();group.name=spec.id+"-entry";group.position.set(x,y,z);
      group.rotation.y=Math.atan2(nx,nz);K.scene.add(group);
      const e={...spec,building,x,z,nx:nx/len,nz:nz/len,group,status:"cold",attempt:0,retryAt:0};
      const [lo,hi]=e.room;
      e.openings=(spec.openings||[{x:0,width:spec.width}]).map(o=>{
        const door=window.KaistPushDoors.create(T,group,{width:o.width,height:spec.height});
        door.group.position.x=o.x;return {...o,door};
      }).sort((a,b)=>a.x-b.x);
      if(!e.floorRings){
        const bands=spec.bands||[e.room],left=[],right=[];
        let near=0;
        for(const [a,b,far] of bands){
          left.push([a,near],[a,far]);right.push([b,near],[b,far]);near=far;
        }
        e.floorRings=[[...left,...right.reverse()]];
      }
      e.edges=perimeter(e);
      const vertices=e.floorRings.flat(),us=vertices.map(p=>p[0]),ds=vertices.map(p=>p[1]);
      e.extent=[Math.min(...us),Math.max(...us),Math.min(...ds),Math.max(...ds)];
      const reach=Math.max(e.rampLength||0,e.approach||0,doorRange);
      const corners=[...vertices,[lo,-reach],[hi,-reach]].map(([u,d])=>[x+e.nz*u-e.nx*d,z-e.nx*u-e.nz*d]);
      e.bounds=[Math.min(...corners.map(c=>c[0]))-.3,Math.max(...corners.map(c=>c[0]))+.3,
        Math.min(...corners.map(c=>c[1]))-.3,Math.max(...corners.map(c=>c[1]))+.3];
      e.containsFloor=(wx,wz)=>{
        const p=local(e,wx,wz);return inPlan(e,p.x,-p.z);
      };
      e.cutIndex=entries.length;
      e.frontRadius=Math.hypot(Math.max(-lo,hi)+skin,doorRange);
      // A dark back panel behind the closed entry stands in for the unrequested room at a distance.
      const [left,right,depth]=e.room;
      e.backdrop=new T.Mesh(new T.PlaneGeometry(right-left,e.ceiling),new T.MeshBasicMaterial({color:0x353a38,side:T.DoubleSide}));
      e.backdrop.position.set((left+right)/2,e.ceiling/2,-Math.min(1.7,depth));group.add(e.backdrop);
      entries.push(e);owners.set(building,e);
    }
    function load(e) {
      if(e.status==="ready")return Promise.resolve(true);
      if(e.loading)return e.loading;
      if(performance.now()<e.retryAt)return Promise.resolve(false);
      e.status="loading";e.startedAt=performance.now();e.notified=false;
      const attempt=e.attempt++;
      e.loading=Promise.all([
        import(assetUrl("./content/interior-mesh.js",attempt)),
        import(assetUrl("./content/interiors/"+e.id+".js",attempt))
      ]).then(([mesh,room])=>{
        e.view=mesh.default(T,e,room.default);e.group.add(e.view);e.backdrop.visible=false;e.status="ready";
        if(activeCuts)activeCuts[e.cutIndex]=1;
        return true;
      }).catch(error=>{
        console.warn("Unable to load campus lobby",e.id,error);
        e.status="cold";e.retryAt=performance.now()+5000;return false;
      }).finally(()=>{e.loading=null;});
      return e.loading;
    }
    function blocksFootprint(b,x,z) {
      const e=owners.get(b);if(!e)return null;
      const p=local(e,x,z), d=-p.z;
      if(p.z>0 && p.z<(e.approach||.35) && passage(e,p.x))return false;
      if(!inPlan(e,p.x,d))return null;
      if(e.status!=="ready" || !inPlan(e,p.x,d,skin) || furniture(e,p.x,d))return true;
      return false;
    }
    function roomAt(x,z,includeFurniture=false) {
      for(const e of entries){
        if(!inBounds(e,x,z))continue;
        const p=local(e,x,z);
        if(inPlan(e,p.x,-p.z,skin) && (includeFurniture || !furniture(e,p.x,-p.z)))return e;
      }
      return null;
    }
    function floorAt(x,z,terrain) {
      for(const e of entries){
        if(!inBounds(e,x,z))continue;
        const p=local(e,x,z);
        if(inPlan(e,p.x,-p.z))return e.group.position.y;
        if(e.rampLength && within(p.z,0,e.rampLength) && e.openings.some(o=>Math.abs(p.x-o.x)<o.width/2+.25))
          return terrain+(e.group.position.y-terrain)*(1-p.z/e.rampLength);
      }
      return terrain;
    }
    // Include a full running step outside the shell so a low frame rate cannot
    // carry a player from the pavement through the back of a narrow room.
    function nearRoom(x,z) {
      let first;
      for(const e of entries){
        if(!inBounds(e,x,z,1.6))continue;
        if(first){
          const p=local(e,x,z);
          if(inPlan(e,p.x,-p.z))return e;
          const door=nearDoor(x,z);if(door)return door;
        }else first=e;
      }
      return first;
    }
    function nearDoor(x,z) {
      return entries.find(e=>{
        if(Math.abs(x-e.x)>e.frontRadius || Math.abs(z-e.z)>e.frontRadius)return false;
        const p=local(e,x,z);
        return Math.abs(p.z)<doorRange && within(p.x,e.room[0]-skin,e.room[1]+skin);
      });
    }
    function doorAt(x,z,radius) {
      const e=nearDoor(x,z);if(!e)return false;
      const p=local(e,x,z);
      if(Math.abs(p.z)<(radius??skin)+.025 && within(p.x,e.room[0],e.room[1]) && !passage(e,p.x))return true;
      return e.openings.some(o=>o.door.blocks(p.x-o.x,p.z,radius));
    }
    // Test jambs and the closed space between pairs as well as the moving leaves. This
    // also works for a front door recessed behind its surveyed building footprint.
    function blockedMove(e,x,z,nx,nz) {
      const a=local(e,x,z),b=local(e,nx,nz);
      const wasInside=inPlan(e,a.x,-a.z),inside=inPlan(e,b.x,-b.z);
      if(wasInside!==inside){
        if(a.z*b.z>0 || a.z===b.z)return true;
        const crossing=a.x+(b.x-a.x)*a.z/(a.z-b.z);
        if(!passage(e,crossing) || e.status!=="ready")return true;
      }
      if(inside && (e.status!=="ready" || !inPlan(e,b.x,-b.z,skin) || furniture(e,b.x,-b.z)))return true;
      return Math.min(Math.abs(a.z),Math.abs(b.z))<doorRange &&
        e.openings.some(o=>o.door.blocksMove(a.x-o.x,a.z,b.x-o.x,b.z));
    }
    let clock=0, lastTouch;
    function push(e,x,z,nx,nz,dt) {
      const a=local(e,x,z),b=local(e,nx,nz);
      if(Math.abs(a.z)>doorRange && Math.abs(b.z)>doorRange)return;
      if(e.status!=="ready"){
        if(!e.notified && e.startedAt!=null && performance.now()-e.startedAt>500 &&
           a.z>0 && a.z<.48 && b.z<a.z && passage(e,a.x)) {
          e.notified=true;
          K.toast?.(I18N.L("로비를 불러오는 중입니다.","Loading the lobby."));
        }
        return;
      }
      for(const o of e.openings){
        if(!o.door.push(a.x-o.x,a.z,b.x-o.x,b.z,dt))continue;
        o.touched=clock;lastTouch={e,o};
        o.remote=null;
      }
    }
    function doorPose() {
      if(!lastTouch)return;
      const {e,o}=lastTouch,p=K.player.pos;
      if(clock-o.touched>1.6 || Math.hypot(p.x-e.x,p.z-e.z)>5)return;
      return [e.id,e.openings.indexOf(o),...o.door.leaves.flatMap(l=>[Math.round(l.angle*100),Math.round(l.omega*10)])];
    }
    function receiveDoor(peer,sample) {
      if(sample.length!==6 || !Number.isInteger(sample[1]) || !sample.slice(2).every(Number.isFinite))return;
      const e=nearDoor(peer.x,peer.z),o=e?.openings[sample[1]];
      if(!o || Math.hypot(K.player.pos.x-e.x,K.player.pos.z-e.z)>60 || e.id!==sample[0] || Math.abs(peer.y-e.group.position.y)>2.3 ||
          Math.abs(local(e,peer.x,peer.z).x-o.x)>o.width*.5+1.2)return;
      // The local player's contact responds immediately. One nearby visitor drives each remote leaf pair.
      if(clock-(o.touched??-10)<.24 || (o.remote && clock-o.remote.at<.25 && o.remote.id<peer.id))return;
      o.remote={id:peer.id,sample,at:clock};
    }
    function replayStep(peer,x,z,nx,nz,dt) {
      if(x===nx && z===nz)return;
      const e=nearDoor(x,z)||nearDoor(nx,nz);
      if(!e || Math.hypot(K.player.pos.x-e.x,K.player.pos.z-e.z)>60 || Math.abs(peer.position.y-e.group.position.y)>2.3 ||
         Math.hypot(x-nx,z-nz)>1.7){peer.crossing=null;return;}
      const a=local(e,x,z),b=local(e,nx,nz),dz=b.z-a.z;
      if(a.z*dz<0 && Math.abs(a.z)>.18 && Math.abs(dz)>.001)peer.crossing={e,direction:Math.sign(dz)};
      const trace=peer.crossing;
      if(!trace || trace.e!==e || trace.direction*dz<=.0003)return;
      const viewer=local(e,K.player.pos.x,K.player.pos.z);
      for(const o of e.openings){
        if(clock-(o.touched??-10)<.24 || (o.remote && clock-o.remote.at<.3))continue;
        o.door.replay(b.x-o.x,b.z,dz,trace.direction,dt,viewer.x-o.x,viewer.z);
      }
    }
    function eyeWeight(x,z) {
      for(const e of entries){
        if(e.status!=="ready" || !inBounds(e,x,z))continue;
        const p=local(e,x,z);
        if(inPlan(e,p.x,-p.z))return 1;
        // Shorten the chase arm on the walk under the lintel; restore it on the way out.
        if(p.z>0 && p.z<2.5) {
          const w=Math.max(...e.openings.map(o=>clamp(1-Math.max(0,Math.abs(p.x-o.x)-o.width*.5)/.8,0,1)));
          if(w>0)return w*smooth(1-p.z/2.5);
        }
      }
      return 0;
    }
    function update(dt) {
      clock+=dt;
      const player=K.player;if(!player)return;
      for(const e of entries){
        const x=player.pos.x,z=player.pos.z,dist2=(x-e.x)**2+(z-e.z)**2;
        if(dist2<18**2 && e.status==="cold")load(e);
        if(e.status==="ready"){
          const show=dist2<58**2 || inBounds(e,x,z);
          e.view.visible=show;e.backdrop.visible=!show;
          if(activeCuts)activeCuts[e.cutIndex]=show?1:0;
        }
        const nearby=dist2<60**2;
        if(!nearby && !e.openings.some(o=>o.remote || o.door.leaves.some(l=>l.angle || l.omega)))continue;
        const p=local(e,x,z);
        for(const o of e.openings){
          let bodies;
          if(nearby && K.net?.peers.size){
            for(const peer of K.net.peers.values()){
              const v=peer.position;
              if(peer.pose.vehicle||peer.hp<=0||Math.abs(v.y-e.group.position.y)>2.3||Math.abs(v.x-e.x)>4||Math.abs(v.z-e.z)>4)continue;
              const q=local(e,v.x,v.z);q.x-=o.x;
              if(Math.abs(q.z)<1.6&&Math.abs(q.x)<o.width*.5+.25)(bodies||=[]).push(q);
            }
          }
          o.door.tick(dt,p.x-o.x,p.z,bodies);
          if(o.remote){
            const age=clock-o.remote.at;
            if(age>.22)o.remote=null;
            else o.door.follow(o.remote.sample,age,dt,p.x-o.x,p.z,bodies);
          }
        }
      }
    }
    K.onFrame(update);
    return {entries,add,load,groundCut,nearRoom,blocksFootprint,roomAt,floorAt,nearDoor,doorAt,blockedMove,push,eyeWeight,doorPose,receiveDoor,replayStep};
  };
  window.KaistCampusInteriors.insetRing=insetRing;
})();
