/* Gwanak-style simulated campus clock. Independent of device/server wall time.
   At x1 one game minute takes 10 real seconds, matching Gwanak solo mode. */
(function(){
"use strict";
const K=window.KRPG,L=(a,b)=>I18N.L(a,b),KEY="kaist.worldclock.v1";
const DAY=1440,START=8*60+20,START_DATE=[2026,2,2],SPEEDS=[0,.5,1,2,4,8];
let minute=START,speed=1,lastSpeed=1,dirty=0,elapsed=0;
try{const v=JSON.parse(localStorage.getItem(KEY)||"null");if(v&&Number.isFinite(v.minute)&&v.minute>=0)minute=v.minute;}catch(_){}
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const hour=()=>((minute%DAY)+DAY)%DAY/60;
const night=()=>hour()>=20.5||hour()<5.5;
function setSpeed(v){const next=SPEEDS.reduce((best,x)=>Math.abs(x-v)<Math.abs(best-v)?x:best,1);if(next>0)lastSpeed=next;speed=next;return speed;}
function stepSpeed(dir){const i=SPEEDS.indexOf(speed);return setSpeed(SPEEDS[clamp(i+dir,0,SPEEDS.length-1)]);}
function dateLabel(){const d=new Date(START_DATE[0],START_DATE[1],START_DATE[2]+Math.floor(minute/DAY));return L((d.getMonth()+1)+"월 "+d.getDate()+"일 "+["일","월","화","수","목","금","토"][d.getDay()],["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"][d.getMonth()]+" "+d.getDate()+" ("+["Sun","Mon","Tue","Wed","Thu","Fri","Sat"][d.getDay()]+")");}
function timeLabel(){const m=Math.floor(minute%DAY),h=Math.floor(m/60),mm=m%60;return String(h).padStart(2,"0")+":"+String(mm).padStart(2,"0");}
function save(){try{localStorage.setItem(KEY,JSON.stringify({minute:Math.floor(minute*10)/10}));}catch(_){}dirty=0;}
K.clock={
 get minutes(){return minute;},get hour(){return hour();},get day(){return Math.floor(minute/DAY);},
 get speed(){return speed;},get night(){return night();},get date(){return dateLabel();},get label(){return timeLabel();},
 setSpeed,stepSpeed,pause(){setSpeed(0);},resume(){setSpeed(lastSpeed);},
 advance(n){if(Number.isFinite(n)&&n>=0)minute+=n;},
 setTime(h,m=0){if(Number.isFinite(h)&&Number.isFinite(m))minute=Math.floor(minute/DAY)*DAY+clamp(h,0,23)*60+clamp(m,0,59);},
 save
};
K.onBuilt(()=>{
 const T=K.T,scene=K.scene,day=new T.Color("#b9d8ef"),dusk=new T.Color("#df9c78"),nightSky=new T.Color("#14213b"),sky=new T.Color();
 const sunDay=new T.Color("#fff1d8"),sunDusk=new T.Color("#f5a66b"),sunNight=new T.Color("#7789aa");
 const ambient=scene.children.find(o=>o.isAmbientLight);
 let lastNight=null,lastLabel="";
 const panel=document.createElement("div");panel.id="gk-time";panel.className="gk-panel";
 const stamp=document.createElement("div");stamp.className="gk-time-stamp";
 const date=document.createElement("span"),clock=document.createElement("strong");date.className="gk-date";clock.className="gk-clock";stamp.append(date,clock);
 const controls=document.createElement("div");controls.className="gk-time-controls";
 const pause=document.createElement("button"),down=document.createElement("button"),rate=document.createElement("button"),up=document.createElement("button");
 for(const b of [pause,down,rate,up]){b.type="button";controls.appendChild(b);}
 pause.setAttribute("aria-label",L("일시정지 또는 재생","Pause or resume"));down.textContent="−";up.textContent="+";
 pause.onclick=()=>{setSpeed(speed===0?lastSpeed:0);renderControls();};
 down.onclick=()=>{stepSpeed(-1);renderControls();};up.onclick=()=>{stepSpeed(1);renderControls();};
 rate.onclick=()=>{setSpeed(1);renderControls();};
 panel.append(stamp,controls);document.getElementById("hud").append(panel);
 function renderControls(){pause.textContent=speed===0?"▶":"Ⅱ";rate.textContent="×"+speed;}
 renderControls();
 const lightAcc=0;
 K.onFrame(dt=>{
   if(speed>0){minute+=dt*speed/10;dirty+=dt;}
   elapsed+=dt;
   if(dirty>=20)save();
   if(elapsed<.25)return;elapsed=0;
   const h=hour(),dawn=clamp((h-5.5)/1.6,0,1),duskFactor=clamp((20.5-h)/1.7,0,1),light=Math.min(dawn,duskFactor);
   const warm=Math.max(0,1-Math.abs(h-7.1)/1.5,1-Math.abs(h-18.7)/1.8);
   sky.copy(nightSky).lerp(day,light).lerp(dusk,clamp(warm,0,1)*.72);
   scene.background.copy(sky);if(scene.fog?.color)scene.fog.color.copy(sky);
   K.sun.intensity=.055+2.15*light;
   K.sun.color.copy(sunNight).lerp(sunDay,light).lerp(sunDusk,clamp(warm,0,1)*.65);
   K.hemi.intensity=.22+.92*light;if(ambient)ambient.intensity=.1+.35*light;
   K.renderer.toneMappingExposure=.86+.2*light;
   if(lastNight!==night()){lastNight=night();K.emit("worldtime",{minute,hour:h,night:lastNight,day:Math.floor(minute/DAY)});}
   const label=dateLabel()+"  "+timeLabel();if(label!==lastLabel){date.textContent=dateLabel();clock.textContent=timeLabel();lastLabel=label;}
   renderControls();
 });
 document.addEventListener("visibilitychange",()=>{if(document.hidden)save();});
 addEventListener("pagehide",save);
});
})();
