(async()=>{
  'use strict';
  const $=id=>document.getElementById(id);
  const {assets,views,base,town,credits}=walkData;
  $('sources').textContent='KAIST RPG / https://github.com/yj-yu/kaist-rpg\n'+credits;
  THREE.DefaultLoadingManager.setURLModifier(url=>assets[url]||url);
  const D=KaistDistrictMap(base,town),canvas=$('view');
  const K=KRPG.buildWorld(D,canvas),camera=K.camera;
  camera.near=.12;
  camera.far=1450;
  K.scene.fog.near=175;K.scene.fog.far=840;
  $('progress').textContent='거리의 빛과 재질을 준비하는 중';
  await Promise.all([K.ground.userData.ready,K.districtPaneReady,K.districtSkyReady,
    K.districtSurfaceReady,K.districtPhotosReady,K.prepareMasonry()]);
  const rad=Math.PI/180,keys=new Set(),held=new Map(),catalog=[];
  const stops=Object.entries(KaistDistrictRoadSurvey.streets).flatMap(([road,path])=>
    path.map(([x,z,bearing])=>({x,z,road,bearing,eye:1.62,pitch:1,fov:60})));
  const sites=K.buildings.filter(B=>B.b.district===0||B.b.district===1);
  const usable=(x,z)=>!K.buildingAt(x,z,true)&&K.waterAt(x,z)==null;
  const routes=stops.filter(p=>usable(p.x,p.z));
  const route=$('route'),streets=new Map();
  for(const v of routes){
    if(!streets.has(v.road))streets.set(v.road,[]);
    streets.get(v.road).push(v);
  }
  for(const [road,section] of streets)
    route.add(new Option(road+' ('+section.length+')',road));
  const select=$('place');
  views.forEach((v,i)=>select.add(new Option((v.district==='gung'?'궁동':'어은동')+' / '+v.road+(v.entrance?' (출입구)':v.photoWall?' (사진 외벽)':v.name.endsWith('-walk')?' (보행)':''),i)));
  const placeholder=new Option('기준 시점 선택','');
  placeholder.disabled=true;select.add(placeholder);
  for(const B of sites){
    const b=B.b, landmark=views.find(v=>(v.photoWall||v.entrance)&&v.osm===b.osm);
    const label=(landmark?.road||b.address||b.n||b.shops?.[0]||'건물')+' / '+b.osm;
    catalog.push({B,label,match:[label,...(b.shops||[]),b.n].join(' ').toLowerCase()});
    $('names').append(new Option(label,label));
  }
  let x,z,yaw,pitch,height,origin,fixed,sky=false,evening=false,dirty=true,mapScale;
  const clamp=(v,a,b)=>Math.max(a,Math.min(v,b));
  const map=$('map'),ctx=map.getContext('2d');
  function minimap(){
    const w=map.width,h=map.height;
    mapScale=sky?1.1:3.4;
    ctx.fillStyle='#192f35';ctx.fillRect(0,0,w,h);
    ctx.save();ctx.translate(w/2,h/2);ctx.scale(mapScale,mapScale);ctx.translate(-x,-z);
    ctx.lineCap='round';ctx.strokeStyle='#50646a';
    for(const r of town.r){
      ctx.lineWidth=['primary','secondary'].includes(r.t)?9:4;
      ctx.beginPath();for(const p of r.p)ctx.lineTo(...p);ctx.stroke();
    }
    for(const B of sites){
      const [a,b]=B.b.c;
      if(Math.abs(a-x)>w/2/mapScale+120 || Math.abs(b-z)>h/2/mapScale+120)continue;
      ctx.fillStyle=B.b.osm===origin.osm?'#f0c880':'#829697';
      ctx.beginPath();for(const p of B.p)ctx.lineTo(...p);ctx.fill();
    }
    ctx.fillStyle='#ffd479';
    for(const v of streets.get(route.value)||[]){
      ctx.beginPath();ctx.arc(v.x,v.z,5/mapScale,0,Math.PI*2);ctx.fill();
    }
    ctx.restore();ctx.save();ctx.translate(w/2,h/2);ctx.rotate(yaw);
    ctx.fillStyle='#a5fbd2';ctx.strokeStyle='#0d3a34';ctx.lineWidth=3;
    ctx.beginPath();ctx.moveTo(0,-22);ctx.lineTo(14,14);ctx.lineTo(0,8);ctx.lineTo(-14,14);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();
    ctx.fillStyle='white';ctx.font='bold 20px system-ui';ctx.fillText('N ↑',14,29);
  }
  function locate(v){
    fixed=true;origin=v;x=v.x;z=v.z;yaw=v.bearing*rad;pitch=v.pitch*rad;height=v.eye;
    sky=false;camera.fov=v.fov;camera.updateProjectionMatrix();
    $('heading').textContent=v.road||'거리 산책';
    $('notice').textContent='지도 기반 추정  /  '+sites.length.toLocaleString('ko-KR')+'채  /  지도를 눌러 이동';
    if(v.entrance)$('notice').textContent='지도에 기록된 출입구  /  문 폭, 마감과 시점은 추정';
    if(v.photoWall)$('notice').textContent='공개 사진 기반 외벽  /  깊이와 시점은 추정';
    const index=views.indexOf(v);
    select.selectedIndex=index<0?views.length:index;
    const section=streets.get(v.road),i=section?.indexOf(v)??-1;
    route.value=i<0?'':v.road;
    if(i>=0)$('notice').textContent='조사점 '+(i+1)+' / '+section.length+'　지도 기반 추정';
    if(v.osm==null)$('search').value='';
    dirty=true;
  }
  function nearest(a,b){
    let best,distance=Infinity;
    for(const v of routes){
      const d=(v.x-a)**2+(v.z-b)**2;
      if(d<distance){best=v;distance=d;}
    }
    return best;
  }
  function overhead(){
    sky=true;height=95;pitch=-1.32;
    camera.fov=61;camera.updateProjectionMatrix();dirty=true;
  }
  function search(){
    const q=$('search').value.trim().toLowerCase();
    if(!q)return;
    const hit=catalog.find(b=>String(b.B.b.osm).toLowerCase()===q)||catalog.find(b=>b.match.includes(q));
    if(!hit){$('notice').textContent='주소나 건물 ID를 다시 확인하세요.';return;}
    const b=hit.B.b,[a,c]=b.c;
    const ref=views.find(v=>v.osm===b.osm);
    if(ref)locate(ref);
    else{
      const stop=nearest(a,c),distance=Math.hypot(stop.x-a,stop.z-c);
      const v={...stop,osm:b.osm,road:b.address||b.n||'선택한 건물',bearing:Math.atan2(a-stop.x,stop.z-c)/rad,
        pitch:Math.atan2(Math.min(9,b.h*.35),distance)/rad};
      locate(v);
      // Inspect off-road and occluded parcels from above.
      if(distance>30){x=a;z=c;overhead();pitch=-1.56;}
    }
    if(!ref?.photoWall && !ref?.entrance)$('notice').textContent='지도에서 선택한 건물은 금색입니다.';
    $('search').blur();
  }
  $('search').onkeydown=e=>{if(e.key==='Enter')search();};
  $('go').onclick=search;
  select.onchange=()=>{locate(views[select.selectedIndex]);select.blur();};
  route.onchange=()=>{locate(streets.get(route.value)[0]);route.blur();};
  for(const [id,delta] of [['backStop',-1],['nextStop',1]])$(id).onclick=()=>{
    const current=route.value?origin:nearest(x,z),list=streets.get(current.road);
    locate(list[(list.indexOf(current)+delta+list.length)%list.length]);
  };
  for(const [id,road] of [['gung','농대로'],['eoeun','어은로48번길']]){
    const section=streets.get(road);
    let i=0;
    $(id).onclick=()=>{locate(section[i]);i=(i+1)%section.length;};
  }
  for(const [id,delta] of [['next',1],['prev',-1]])$(id).onclick=()=>locate(views[(select.selectedIndex+delta+views.length)%views.length]);
  $('reset').onclick=()=>locate(origin);
  $('walk').onclick=()=>{
    if(sky&&!usable(x,z)){locate(nearest(x,z));return;}
    fixed=false;sky=false;height=1.62;pitch=0;dirty=true;
  };
  $('aerial').onclick=overhead;
  $('toggle').onclick=()=>{
    $('controls').hidden=!$('controls').hidden;
    $('toggle').textContent=$('controls').hidden?'펼치기':'접기';
  };
  $('light').onclick=()=>{
    evening=!evening;
    K.liveEnvironment={night:evening};
    K.sun.intensity=evening?.18:2.2;K.hemi.intensity=evening?.42:1.1;
    K.scene.background.set(evening?'#465375':'#bcd7ee');
    K.scene.fog.color.copy(K.scene.background);
    $('light').textContent=evening?'낮':'저녁';dirty=true;
  };
  $('help').onclick=$('credit').onclick=()=>$('info').showModal();
  $('close').onclick=()=>$('info').close();
  map.onclick=e=>{
    const rect=map.getBoundingClientRect();
    const a=x+((e.clientX-rect.left)/rect.width-.5)*map.width/mapScale;
    const b=z+((e.clientY-rect.top)/rect.height-.5)*map.height/mapScale;
    const hit=streets.get(route.value)?.find(v=>Math.hypot(v.x-a,v.z-b)*mapScale<=7);
    locate(hit||nearest(a,b));
  };
  let drag;
  canvas.onpointerdown=e=>{drag=e;canvas.setPointerCapture(e.pointerId);};
  canvas.onpointermove=e=>{
    if(drag?.pointerId!==e.pointerId)return;
    yaw-=(e.clientX-drag.clientX)*.004;
    pitch=clamp(pitch+(e.clientY-drag.clientY)*.004,-1.56,1.43);
    drag=e;dirty=true;
  };
  canvas.onlostpointercapture=()=>drag=null;
  canvas.onwheel=e=>{camera.fov=clamp(camera.fov+e.deltaY*.026,24,88);camera.updateProjectionMatrix();dirty=true;};
  for(const button of document.querySelectorAll('[data-code]')){
    button.onpointerdown=e=>{button.setPointerCapture(e.pointerId);held.set(e.pointerId,button.dataset.code);};
    button.onlostpointercapture=e=>held.delete(e.pointerId);
  }
  addEventListener('keydown',e=>{
    if($('info').open||e.target.matches('input,select')||e.metaKey||e.ctrlKey||e.altKey)return;
    keys.add(e.code);
  });
  addEventListener('keyup',e=>keys.delete(e.code));
  addEventListener('blur',()=>{keys.clear();held.clear();drag=null;});
  addEventListener('resize',()=>dirty=true);
  const down=(a,b)=>Number(keys.has(a)||keys.has(b)||[...held.values()].includes(a));
  let last=performance.now();
  function frame(now){
    const dt=clamp((now-last)/1000,0,.1);last=now;
    const f=down('KeyW','ArrowUp')-down('KeyS','ArrowDown');
    const side=down('KeyD','ArrowRight')-down('KeyA','ArrowLeft');
    if((f||side)&&!$('info').open){
      const step=dt*(sky?46:keys.has('ShiftLeft')?5:2.3)/Math.hypot(f,side);
      const a=clamp(x+step*(f*Math.sin(yaw)+side*Math.cos(yaw)),D.bounds[0]+5,D.bounds[2]-5);
      const b=clamp(z+step*(side*Math.sin(yaw)-f*Math.cos(yaw)),D.bounds[1]+5,D.bounds[3]-5);
      if(sky||usable(a,z))x=a;
      if(sky||usable(x,b))z=b;
      fixed=false;if(!sky)height=1.62;
      dirty=true;
    }
    if(dirty){
      const y=K.roadAt(x,z)?.surfaceY??K.hAt(x,z);
      camera.position.set(x,(fixed&&!sky?K.hAt(x,z):y)+height,z);
      camera.rotation.set(pitch,-yaw,0,'YXZ');
      K.followShadow(x,z);
      for(const fn of K.frameHooks)fn(dt,now,dt,true);
      K.scene.traverse(o=>o.userData.refreshForCamera?.(camera));
      K.renderer.render(K.scene,camera);
      minimap();$('aerial').setAttribute('aria-pressed',String(sky));
      dirty=false;
    }
    requestAnimationFrame(frame);
  }
  if(K.mobile)$('toggle').click();
  locate(views[17]);frame(performance.now());$('load').hidden=true;
})().catch(e=>{console.error(e);document.getElementById('progress').textContent='불러오지 못했습니다. '+e.message;});
