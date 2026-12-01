/* Endless Road: a fictional exploration quest on existing western campus road. */
(function(){
"use strict";
const K=window.KRPG,L=(a,b)=>I18N.L(a,b);
K.onBuilt(()=>{
 const T=K.T,P=K.player;
 // Existing mapped road: university road 291-beonga-gil. Endpoint is provisional.
 const start=[-507.2,-162.3],finish=[-309.3,420.6],middle=[-453.5,150];
 const dist=(p,q)=>Math.hypot(p.x-q[0],p.z-q[1]);
 const SAVE="kaist.endless.v1";let state={walked:false,helped:false};
 try{const s=JSON.parse(localStorage.getItem(SAVE)||"{}");state.walked=s.walked===true;state.helped=s.helped===true;}catch{}
 const save=()=>{try{localStorage.setItem(SAVE,JSON.stringify(state));}catch{}};
 let stage=0,help=0,acc=0,inside=false;
 function marker(point,text){
   const c=document.createElement("canvas");c.width=512;c.height=128;
   const ctx=c.getContext("2d");ctx.fillStyle="#153c58";ctx.fillRect(0,0,512,128);ctx.strokeStyle="#c4e3ff";ctx.lineWidth=8;ctx.strokeRect(4,4,504,120);ctx.fillStyle="white";ctx.font="bold 35px sans-serif";ctx.textAlign="center";ctx.fillText(text,256,77);
   const texture=new T.CanvasTexture(c);texture.colorSpace=T.SRGBColorSpace;
   const s=new T.Sprite(new T.SpriteMaterial({map:texture,depthWrite:false}));s.scale.set(5,1.25,1);s.position.set(point[0],K.walkHeightAt(...point)+3.1,point[1]);K.scene.add(s);return s;
 }
 marker(start,L("엔들리스 로드 · 시작","ENDLESS ROAD · START"));marker(finish,L("엔들리스 로드 · 끝","ENDLESS ROAD · END"));
 const npc=K.makeStudent("#866641");npc.visible=false;K.scene.add(npc);
 // Stand on the mapped pedestrian path next to the road, not on the carriageway.
 const spot=[-512.5,-95.8];
 const home=[-512.7,-59.8];
 npc.position.set(spot[0],K.walkHeightAt(...spot),spot[1]);
 const label=marker(spot,L("길 잃은 취객 (창작)","Lost student (fiction)"));label.visible=false;
 K.endlessRoad={state,get stage(){return stage;},get helping(){return help>0;},start,finish};
 K.onFrame(dt=>{
   acc+=dt;if(acc<.2)return;const step=acc;acc=0;
   const p=P.pos, onFoot=!K.vehicles.active&&!K.vehicles.transition&&!K.combat.down&&!K.waterbirds?.possessed;
   const near=dist(p,start)<18;
   if(onFoot&&near&&!inside&&!state.walked){stage=1;K.toast?.(L("엔들리스 로드: 끝까지 걸어 보자!","Endless Road: walk to the end!"),true);}
   inside=near;
   if(stage===1&&onFoot&&dist(p,middle)<20)stage=2;
   if(stage===2&&onFoot&&dist(p,finish)<18&&!state.walked){state.walked=true;save();K.rpg.addXP(100,L("엔들리스 로드 완주","Endless Road completed"));K.toast?.(L("업적: 끝없는 길의 끝","Achievement: End of the Endless Road"),true);stage=0;}
   const night=K.liveEnvironment?.night===true;
   npc.visible=label.visible=night&&!state.helped&&dist(p,spot)<90;
   if(!npc.visible||!onFoot){help=0;return;}
   if(dist(p,spot)<5&&help===0){help=0.01;K.toast?.(L("취객: 기숙사가 어디더라…? 옆에서 잠깐 기다려 주세요.","Lost student: Where is my dorm? Stay nearby for a moment."));}
   if(help>0){
     if(dist(p,spot)>8){help=0;return;}
     help+=step;npc.rotation.z=Math.sin(help*3)*.11;
     if(help>=5){state.helped=true;save();K.rpg.addXP(40,L("심야 귀가 도우미","Late-night helper"));K.toast?.(L("취객: 고마워요! 이제 길을 찾겠어요.","Lost student: Thanks! I know the way now."),true);npc.visible=label.visible=false;help=0;}
   }
 });
});
})();
