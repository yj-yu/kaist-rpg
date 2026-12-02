/* Real Korean time and model-based local weather; visual effects only. */
(function(){
"use strict";
const K=window.KRPG,L=(a,b)=>I18N.L(a,b);
K.onBuilt(()=>{
 const T=K.T, P=K.player, scene=K.scene;
 const fmt=new Intl.DateTimeFormat("en-GB",{timeZone:"Asia/Seoul",hour:"2-digit",minute:"2-digit",hourCycle:"h23"});
 let offset=0, synced=false, weather=null, received=0, sunrise=6.5,sunset=18.5;
 const clock=()=>Date.now()+offset;
 // Seoul observes UTC+09:00 year-round. Avoid locale formatting on each frame.
 const hour=()=>((Math.floor(clock()/60000)+540)%1440)/60;
 const daylight=()=>Math.max(0,Math.min(1,(hour()-sunrise+.35)/.7,(sunset+.35-hour())/.7));
 K.liveEnvironment={clock,hour,get night(){return hour()>=sunset||hour()<sunrise;},get synced(){return synced;},get weather(){return weather;}};
 const panel=document.createElement("div");panel.style.cssText="position:fixed;left:12px;bottom:38px;z-index:4;color:white;background:#13243ccc;padding:5px 9px;border-radius:8px;font:12px system-ui;pointer-events:auto";
 const label=document.createElement("span");const credit=document.createElement("a");credit.href="https://open-meteo.com/";credit.target="_blank";credit.rel="noopener";credit.textContent=" Open-Meteo";credit.style.color="#c8e3ff";credit.title="Weather data CC BY 4.0; visual adaptation";panel.append(label,credit);document.getElementById("hud").append(panel);
 const parseHour=s=>{const m=/T(\d\d):(\d\d)/.exec(s||"");return m?+m[1]+ +m[2]/60:NaN;};
 async function refresh(){
   try{
     // Same-origin HTTP Date works on static hosting too; the Node server also provides /time.
     const start=Date.now(), r=await fetch("config.js?clock="+start,{method:"HEAD",cache:"no-store",signal:AbortSignal.timeout(8000)});
     const date=Date.parse(r.headers.get("Date")||"");if(r.ok&&Number.isFinite(date)){offset=date-(start+Date.now())/2;synced=true;}
   }catch{}
   try{
     const q=new URLSearchParams({latitude:"36.37",longitude:"127.361",current:"temperature_2m,weather_code,cloud_cover,precipitation,rain,snowfall",daily:"sunrise,sunset",timezone:"Asia/Seoul",forecast_days:"1"});
     const r=await fetch("https://api.open-meteo.com/v1/forecast?"+q,{signal:AbortSignal.timeout(10000)});if(!r.ok)throw Error("weather");
     const d=await r.json();if(!Number.isFinite(d.current?.weather_code)||!Number.isFinite(d.current?.temperature_2m))throw Error("weather data");
     weather=d.current;received=Date.now();const a=parseHour(d.daily?.sunrise?.[0]),b=parseHour(d.daily?.sunset?.[0]);if(Number.isFinite(a)&&Number.isFinite(b)){sunrise=a; sunset=b;}
   }catch{}
 }
 refresh();setInterval(refresh,15*60*1000);
 const day=new T.Color("#bcd7ee"),night=new T.Color("#17243e"),cloud=new T.Color("#8998a6"),sky=new T.Color();
 const ambient=scene.children.find(x=>x.isAmbientLight);
 const baseFog=scene.fog.far, baseNear=scene.fog.near;
 const count=K.mobile?160:420, arr=new Float32Array(count*3);
 for(let i=0;i<count;i++){arr[i*3]=(Math.random()-.5)*34;arr[i*3+1]=Math.random()*22;arr[i*3+2]=(Math.random()-.5)*34;}
 const geo=new T.BufferGeometry();geo.setAttribute("position",new T.BufferAttribute(arr,3));
 const mat=new T.PointsMaterial({color:0xbad9ff,size:.07,transparent:true,opacity:.65,depthWrite:false});
 const particles=new T.Points(geo,mat);particles.frustumCulled=false;particles.visible=false;scene.add(particles);
 let elapsed=1;
 K.onFrame(dt=>{
   elapsed+=dt;const w=weather&&Date.now()-received<3600000?weather:null, code=w?.weather_code??-1;
   const snow=[71,73,75,77,85,86].includes(code),rain=[51,53,55,56,57,61,63,65,66,67,80,81,82,95,96,99].includes(code);
   particles.visible=!!(snow||rain);
   if(particles.visible){particles.position.set(P.pos.x,P.pos.y-3,P.pos.z);mat.size=snow?.13:.045;mat.color.set(snow?0xffffff:0xbad9ff);for(let i=0;i<count;i++){arr[i*3+1]-=(snow?1.5:14)*dt;if(arr[i*3+1]<0)arr[i*3+1]+=22;}geo.attributes.position.needsUpdate=true;}
   if(elapsed<1)return;elapsed=0;
   const light=daylight(), cover=Math.max(0,Math.min(1,(w?.cloud_cover||0)/100));
   sky.copy(day).lerp(cloud,cover*.7).lerp(night,1-light);scene.background.copy(sky);scene.fog.color.copy(sky);
   const fog=[45,48].includes(code);scene.fog.near=fog?35:baseNear;scene.fog.far=fog?180:baseFog*(.65+.35*light);
   K.sun.intensity=.045+2.155*light*(1-cover*.55);const districtEdge=Math.min(P.pos.x+1570,-100-P.pos.x,P.pos.z-485,1130-P.pos.z);
   const streetFill=(1-light)*Math.max(0,Math.min(1,districtEdge/65));
   K.hemi.intensity=.24+.86*light+.52*streetFill;
   if(ambient)ambient.intensity=.12+.33*light+.23*streetFill;
   K.renderer.toneMappingExposure=.88+.17*light;
   const condition=!w?L("날씨 미확인","Weather unavailable"):snow?L("눈","Snow"):rain?L("비","Rain"):fog?L("안개","Fog"):cover>.65?L("흐림","Cloudy"):cover>.25?L("구름","Partly cloudy"):L("맑음","Clear");
   label.textContent=fmt.format(new Date(clock()))+" KST · "+(light<.1?L("밤","Night"):L("낮/황혼","Day/twilight"))+" · "+condition+(w?" "+Math.round(w.temperature_2m)+"°C":"")+(synced?"":" · "+L("기기 시간","device clock"));
 });
});
})();
